"""Builds the vacancies page's scene out of parts the site already has (the riders, the scooters and the pin) and a
notice board, ground and trees made here, without Blender. Usage: python3 vacancies.py (needs numpy and pillow)
Writes public/scenes/vacancies.bin in the same packed form as pack.py. The picture is drawn afterwards, as README.md says."""
import gzip, io, json, math, os, random, struct
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.environ.get('SITE') or os.path.normpath(os.path.join(HERE, '../..'))
SCENES = os.path.join(ROOT, 'public/scenes')
KIND = {5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32}
SIZE = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}


def unpack(name):
    """A packed scene back to its JSON, pictures and columns (the reverse of pack.py, as model.js does it)."""
    d = gzip.decompress(open(f'{SCENES}/{name}.bin', 'rb').read())
    at = 4 + struct.unpack('<I', d[:4])[0]
    j = json.loads(d[4:at])
    images = []
    for im in j.get('images', []):
        images.append(d[at:at + im['size']]); at += im['size']
    cols = []
    for a in j['accessors']:
        K = KIND[a['componentType']]; w = np.dtype(K).itemsize; n = a['count']; out = []
        for _ in range(SIZE[a['type']]):
            b = np.frombuffer(d, np.uint8, w * n, at).reshape(w, n).astype(np.int64); at += w * n
            z = sum(b[e] << (8 * e) for e in range(w))
            out.append(np.cumsum(np.where(z % 2, -(z + 1) // 2, z // 2)).astype(K))
        cols.append(np.stack(out))
    return j, images, cols


class Book:
    """The new file: nodes, materials and columns, gathered from several places."""
    def __init__(self):
        self.j = {'asset': {'version': '2.0'}, 'scene': 0, 'scenes': [{'nodes': [], 'extras': {}}], 'nodes': [], 'meshes': [], 'materials': [], 'textures': [], 'images': [], 'accessors': []}
        self.images, self.cols, self.paint = [], [], {}

    def col(self, data, ctype, kind, normalized=False, **more):
        self.j['accessors'].append({'componentType': ctype, 'count': data.shape[1], 'type': kind, **({'normalized': True} if normalized else {}), **more})
        self.cols.append(data); return len(self.cols) - 1

    def material(self, name, picture=None, clear=False):
        if name in self.paint: return self.paint[name]
        m = {'name': name, 'pbrMetallicRoughness': {}}
        if clear: m['alphaMode'] = 'BLEND'
        if picture is not None:
            self.j['images'].append({'name': name, 'mimeType': 'image/webp', 'size': len(picture)}); self.images.append(picture)
            self.j['textures'].append({'extensions': {'EXT_texture_webp': {'source': len(self.images) - 1}}})
            m['pbrMetallicRoughness']['baseColorTexture'] = {'index': len(self.j['textures']) - 1}
        self.j['materials'].append(m); self.paint[name] = len(self.j['materials']) - 1
        return self.paint[name]

    def group(self, name, at=(0, 0, 0)):
        self.j['nodes'].append({'name': name, 'translation': list(at), 'children': []})
        i = len(self.j['nodes']) - 1; self.j['scenes'][0]['nodes'].append(i); return i

    def borrow(self, scene, part, name, at, turn=0.0, warm=(1, 1, 1)):
        """A named part of another scene, set down somewhere else."""
        j, images, cols = scene
        i = next(k for k, n in enumerate(j['nodes']) if n.get('name') == part)
        g = self.group(name, at); self.j['nodes'][g]['rotation'] = [0, math.sin(turn / 2), 0, math.cos(turn / 2)]
        got = {}
        def column(a):
            if a not in got:
                s = j['accessors'][a]; got[a] = self.col(cols[a], s['componentType'], s['type'], s.get('normalized', False), **{k: s[k] for k in ('min', 'max') if k in s})
            return got[a]
        for c in j['nodes'][i].get('children', []):
            n = j['nodes'][c]; p = j['meshes'][n['mesh']]['primitives'][0]; m = j['materials'][p['material']]
            t = m['pbrMetallicRoughness'].get('baseColorTexture')
            pic = images[j['textures'][t['index']]['extensions']['EXT_texture_webp']['source']] if t else None
            at_ = {k: column(v) for k, v in p['attributes'].items()}
            if 'COLOR_0' in at_ and warm != (1, 1, 1):
                k = at_['COLOR_0']; self.cols[k] = np.clip(self.cols[k] * np.array(warm)[:, None], 0, 255).astype(np.uint8)
            self.j['meshes'].append({'primitives': [{'attributes': at_, 'indices': column(p['indices']), 'material': self.material(m['name'], pic, m.get('alphaMode') == 'BLEND')}]})
            self.j['nodes'].append({'mesh': len(self.j['meshes']) - 1, **{k: n[k] for k in ('translation', 'rotation', 'scale') if k in n}})
            self.j['nodes'][g]['children'].append(len(self.j['nodes']) - 1)
        return g

    def add(self, parent, tris, material):
        """tris: list of (three points, three colours, three uv or None)."""
        P = np.array([p for t in tris for p in t[0]], float).T
        big = np.abs(P).max() or 1
        ints = np.round(P / big * 32767).astype(np.int16)
        a = {'POSITION': self.col(ints, 5122, 'VEC3', True, min=[float(v) / 32767 for v in ints.min(1)], max=[float(v) / 32767 for v in ints.max(1)])}
        a['COLOR_0'] = self.col(np.array([c for t in tris for c in t[1]]).T.clip(0, 255).astype(np.uint8), 5121, 'VEC3', True)
        if tris[0][2] is not None: a['TEXCOORD_0'] = self.col(np.round(np.array([u for t in tris for u in t[2]]).T.clip(0, 1) * 65535).astype(np.uint16), 5123, 'VEC2', True)
        n = P.shape[1]; idx = self.col(np.arange(n, dtype=np.uint16)[None], 5123, 'SCALAR')
        self.j['meshes'].append({'primitives': [{'attributes': a, 'indices': idx, 'material': material}]})
        self.j['nodes'].append({'mesh': len(self.j['meshes']) - 1, 'scale': [float(big)] * 3}); self.j['nodes'][parent]['children'].append(len(self.j['nodes']) - 1)

    def save(self, path, **extras):
        self.j['scenes'][0]['extras'] = extras; out = list(self.images)
        for d, a in zip(self.cols, self.j['accessors']):
            K = d.dtype.type; U = {np.int16: np.uint16}.get(K, K); w = np.dtype(K).itemsize; bits = 8 * w; t = d.astype(U)
            s = np.diff(t, axis=1, prepend=np.zeros((len(t), 1), U)).astype(U).astype(np.int64)
            s = np.where(s >= 1 << (bits - 1), s - (1 << bits), s); z = np.where(s >= 0, s * 2, -s * 2 - 1).astype(U)
            for row in z:
                b = np.frombuffer(row.astype('<u%d' % w).tobytes(), np.uint8).reshape(-1, w)
                out += [b[:, e].tobytes() for e in range(w)]
        J = json.dumps(self.j, separators=(',', ':')).encode()
        open(path, 'wb').write(gzip.compress(struct.pack('<I', len(J)) + J + b''.join(out), 9, mtime=0))
        return sum(a['count'] // 3 for m in self.j['meshes'] for a in [self.j['accessors'][m['primitives'][0]['indices']]])


SUN = np.array([-.42, .78, .46]) / np.linalg.norm([-.42, .78, .46])
def shade(normal, color, y=9.0):
    """One sun and a soft sky, as the other scenes have them."""
    n = np.asarray(normal); lit = max(0, float(n @ SUN)); sky = .5 + .5 * n[1]
    k = (.52 + .2 * sky + .42 * lit) * min(1, .8 + y * .25)
    return [min(255, c * k * t) for c, t in zip(color, (1.0, .985, .97))]

def rgb(h): return [int(h[i:i + 2], 16) for i in (1, 3, 5)]

def quad(a, b, c, d, color, uv=None, flat=False):
    a, b, c, d = map(np.array, (a, b, c, d)); n = np.cross(b - a, d - a); n = n / (np.linalg.norm(n) or 1)
    s = lambda p: list(color) if flat else shade(n, color, p[1]); u = uv or [None] * 4
    return [([a, b, c], [s(a), s(b), s(c)], [u[0], u[1], u[2]] if uv else None), ([a, c, d], [s(a), s(c), s(d)], [u[0], u[2], u[3]] if uv else None)]

def box(size, at, color):
    w, h, d = (v / 2 for v in size); x, y, z = at
    p = lambda i, j, k: (x + i * w, y + j * h, z + k * d)
    return (quad(p(-1, -1, 1), p(1, -1, 1), p(1, 1, 1), p(-1, 1, 1), color) + quad(p(1, -1, -1), p(-1, -1, -1), p(-1, 1, -1), p(1, 1, -1), color)
            + quad(p(1, -1, 1), p(1, -1, -1), p(1, 1, -1), p(1, 1, 1), color) + quad(p(-1, -1, -1), p(-1, -1, 1), p(-1, 1, 1), p(-1, 1, -1), color)
            + quad(p(-1, 1, 1), p(1, 1, 1), p(1, 1, -1), p(-1, 1, -1), color) + quad(p(-1, -1, -1), p(1, -1, -1), p(1, -1, 1), p(-1, -1, 1), color))

def rod(r, h, at, color, sides=10, top=None):
    top = r if top is None else top; x, y, z = at; ring = [(math.cos(2 * math.pi * i / sides), math.sin(2 * math.pi * i / sides)) for i in range(sides)]; out = []
    for i in range(sides):
        (a, b), (c, d) = ring[i], ring[(i + 1) % sides]
        out += quad((x + c * r, y, z + d * r), (x + a * r, y, z + b * r), (x + a * top, y + h, z + b * top), (x + c * top, y + h, z + d * top), color)
    return out

def leaf(r, at, color, seed):
    """A faceted ball, like the trees of the other scenes."""
    g = (1 + 5 ** .5) / 2
    V = [np.array(v) / math.hypot(1, g) for v in ((-1, g, 0), (1, g, 0), (-1, -g, 0), (1, -g, 0), (0, -1, g), (0, 1, g), (0, -1, -g), (0, 1, -g), (g, 0, -1), (g, 0, 1), (-g, 0, -1), (-g, 0, 1))]
    F = [(0, 11, 5), (0, 5, 1), (0, 1, 7), (0, 7, 10), (0, 10, 11), (1, 5, 9), (5, 11, 4), (11, 10, 2), (10, 7, 6), (7, 1, 8), (3, 9, 4), (3, 4, 2), (3, 2, 6), (3, 6, 8), (3, 8, 9), (4, 9, 5), (2, 4, 11), (6, 2, 10), (8, 6, 7), (9, 8, 1)]
    R = random.Random(seed); wob = {}; out = []
    def put(v):
        v = v / np.linalg.norm(v); k = tuple(np.round(v, 3)); wob.setdefault(k, R.uniform(.9, 1.06)); return v * wob[k]
    for a, b, c in F:
        a, b, c = V[a], V[b], V[c]; ab, bc, ca = (a + b) / 2, (b + c) / 2, (c + a) / 2
        for t in ((a, ab, ca), (ab, b, bc), (ca, bc, c), (ab, bc, ca)):
            p = [put(v) for v in t]; n = np.cross(p[1] - p[0], p[2] - p[0]); n = n / np.linalg.norm(n)
            k = shade(n, color); q = [np.array(at) + v * r * np.array([1, .95, 1]) for v in p]; out.append((q, [[c * (.8 + .2 * (v[1] + 1) / 2) for c in k] for v in p], None))
    return out

def tree(at, s, seed):
    x, y, z = at
    return rod(.15 * s, 1.1 * s, at, rgb('#8a6244'), 8, .1 * s) + leaf(.86 * s, (x, y + 1.75 * s, z), rgb('#5fa84e'), seed) + leaf(.56 * s, (x + .5 * s, y + 1.3 * s, z + .25 * s), rgb('#6bb457'), seed + 1)

def webp(im, q=86):
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6, alpha_quality=90); return b.getvalue()

def font(size, weight=800):
    f = ImageFont.truetype(os.environ.get('ANEK') or f'{HERE}/art/anek.ttf', size)
    try: f.set_variation_by_axes([112, weight] if f.get_variation_axes()[0]['maximum'] < 200 else [weight, 112])
    except Exception: pass
    return f

def heading():
    """The board's top: the logo on navy and the word on a yellow plate."""
    W, H = 1320, 300; I = Image.new('RGB', (W, H), '#0f2347'); logo = Image.open(f'{ROOT}/public/packrs-logo.png').convert('RGBA')
    h = 200; logo = logo.resize((round(logo.width * h / logo.height), h), Image.LANCZOS); I.paste(logo, (44, 50), logo)
    D = ImageDraw.Draw(I); x = 44 + logo.width + 44; D.rounded_rectangle((x, 46, W - 44, H - 46), 34, '#ffd91a')
    D.text(((x + W - 44) / 2, H / 2 + 4), 'VACANCIES', '#071631', font(112), anchor='mm'); return webp(I)

def sheet(color, lines, seed):
    """A job notice. No words on it: the real jobs are on the page below."""
    I = Image.new('RGB', (300, 380), '#ffffff'); D = ImageDraw.Draw(I); D.rectangle((0, 0, 300, 96), color); D.rounded_rectangle((26, 34, 200, 62), 8, '#ffffff')
    R = random.Random(seed)
    for i in range(lines): D.rounded_rectangle((26, 128 + i * 36, 26 + R.randint(150, 246), 142 + i * 36), 6, '#b9c4d8')
    D.rounded_rectangle((26, 318, 274, 356), 18, '#071631'); return webp(I, 80)

def ground(spots, size=768, half=13.0):
    """Pale ground that fades away, with the shadows of what stands on it. Each spot: x, z, width, depth, strength."""
    I = Image.new('L', (size, size), 0); k = size / (2 * half)
    for x, z, w, d, n in spots:
        one = Image.new('L', (size, size), 0); cx, cy = (x + half) * k, (z + half) * k
        ImageDraw.Draw(one).ellipse((cx - w * k / 2, cy - d * k / 2, cx + w * k / 2, cy + d * k / 2), int(255 * n))
        one = one.filter(ImageFilter.GaussianBlur(.24 * k + min(w, d) * k * .12)); I = Image.fromarray(np.maximum(np.asarray(I), np.asarray(one)))
    s = np.asarray(I) / 255; yy, xx = np.mgrid[0:size, 0:size]; r = np.hypot(xx - size / 2, yy - size / 2) / (size / 2)
    base = np.array(rgb('#f3dfa0'), float); dark = np.array(rgb('#8a7a5c'), float); px = base + (dark - base) * s[..., None]
    a = np.clip((1 - r) / .5, 0, 1); a = a * a * (3 - 2 * a)
    return webp(Image.fromarray(np.dstack([px, a * 255]).astype(np.uint8), 'RGBA'), 84)


if __name__ == '__main__':
    b = Book(); light = b.material('light')
    about, cod, door = unpack('about'), unpack('cash-on-delivery'), unpack('door-to-door-pickup')
    static = b.group('static')
    BX, BZ = .55, -1.5                                     # where the board stands
    f = b.material('floor', ground([(BX + .7, BZ - .2, 5.6, 1.5, .5), (-2.5, .75, 1.3, .9, .62), (-4.1, .1, 2.3, 1.5, .55), (-4.7, -3.9, 3.4, 2.2, .45), (4.9, -3.8, 3.4, 2.2, .45)]), True)
    b.add(static, quad((-13, .01, 13), (13, .01, 13), (13, .01, -13), (-13, .01, -13), [255] * 3, [(0, 1), (1, 1), (1, 0), (0, 0)], True), f)
    navy, teal, sun, cork = rgb('#16305c'), rgb('#19bdaf'), rgb('#ffd21a'), rgb('#d9b382')
    t = []
    for x in (-2.35, 2.35): t += box((.2, 4.5, .2), (BX + x, 2.25, BZ), navy) + box((.62, .12, .62), (BX + x, .06, BZ), navy)
    t += box((4.9, 2.5, .14), (BX, 2.05, BZ), teal) + box((4.56, 2.16, .06), (BX, 2.05, BZ + .09), cork)
    t += box((5.3, .16, .62), (BX, 4.72, BZ + .08), sun) + box((5.02, 1.14, .18), (BX, 4.02, BZ), navy)
    t += tree((-4.7, 0, -4.1), 1.5, 3) + tree((4.9, 0, -4), 1.5, 8)
    b.add(static, t, light)
    b.add(static, quad((BX - 2.46, 3.5, BZ + .1), (BX + 2.46, 3.5, BZ + .1), (BX + 2.46, 4.54, BZ + .1), (BX - 2.46, 4.54, BZ + .1), [246] * 3, [(0, 1), (1, 1), (1, 0), (0, 0)], True), b.material('heading', heading()))
    for i, (x, tilt, color, n) in enumerate(((-1.5, .045, '#19bdaf', 5), (0, -.03, '#ffd91a', 4), (1.5, .03, '#ff8f5c', 5))):
        g = b.group(f'note{i}', (BX + x, 2.95, BZ + .16)); c, s = math.cos(tilt), math.sin(tilt)
        q = [(a * c - y * s, a * s + y * c, z) for a, y, z in ((-.58, -1.5, .07), (.58, -1.5, .07), (.58, 0, 0), (-.58, 0, 0))]
        b.add(g, quad(*q, [250] * 3, [(0, 1), (1, 1), (1, 0), (0, 0)], True), b.material(f'sheet{i}', sheet(color, n, i + 4)))
        b.add(g, leaf(.085, (0, -.1, .07), rgb('#e5383b'), 5), light)
    b.borrow(cod, 'scooter', 'scooter1', (-4.1, 0, .1), 1.2)
    b.borrow(about, 'rider', 'rider', (-2.5, 0, .75), .6)
    b.borrow(cod, 'scooter', 'scooter', (2.9, 0, 1.9), -1.2)
    b.borrow(door, 'pin', 'pin', (2.9, 2.75, 1.9))
    print(b.save(f'{SCENES}/vacancies.bin', name='vacancies', cam={'at': [-2.5, 3.9, 16.2], 'to': [-.2, 2.15, -.3], 'fov': 28.6}), 'triangles', os.path.getsize(f'{SCENES}/vacancies.bin') // 1024, 'kB')
