"""Makes a scene file small: each column of numbers becomes the steps from one number to the next, and all of it
is gzipped. resources/js/scene/model.js puts it back together. Layout, once unzipped:
length of the JSON (4 bytes), the glTF's JSON, then the pictures and columns in the order that JSON.packed lists."""
import gzip, io, json, struct
import numpy as np
from PIL import Image
KIND = {5121: np.uint8, 5122: np.uint16, 5123: np.uint16, 5125: np.uint32}
SIZE = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}

def _lift(j, data):
    """Corners that no light reached in Blender take a shade of the nearest lit point, so nothing is pitch black."""
    view = lambda i, K, c: (lambda a, v: np.ndarray((a['count'], c), K, data, v.get('byteOffset', 0) + a.get('byteOffset', 0), (v.get('byteStride', c * np.dtype(K).itemsize), np.dtype(K).itemsize)))(j['accessors'][i], j['bufferViews'][j['accessors'][i]['bufferView']])
    for x in j['nodes']:
        if 'mesh' not in x: continue
        p = j['meshes'][x['mesh']]['primitives'][0]['attributes']
        if 'COLOR_0' not in p: continue
        c = view(p['COLOR_0'], np.uint8, 4); at = view(p['POSITION'], np.int16, 3) / 32767 * np.array(x.get('scale', [1, 1, 1])); dark = c[:, :3].astype(int).sum(1) <= 12
        if not dark.any(): continue
        if dark.all() or ('TEXCOORD_0' in p and dark.mean() > .9): c[dark, :3] = 190; continue
        lit = np.flatnonzero(~dark); D = np.flatnonzero(dark); L = at[lit]; best = np.empty(len(D), int)
        for k in range(0, len(D), 256): best[k:k + 256] = ((at[D[k:k + 256], None] - L[None]) ** 2).sum(2).argmin(1)
        c[D, :3] = (c[lit[best], :3] * .8).round().astype(np.uint8)

def _sign(name, raw):
    """The tea stall's sign in the game has a price on it. The website's has none."""
    if name != 'paint_chiya': return raw
    I = Image.open(io.BytesIO(raw)).convert('RGB'); W, H = I.size; red = I.getpixel((3, H // 2)); I.paste(red, (int(W * .815), 0, W, H)); O = Image.new('RGB', (W, H), red); O.paste(I, (int(W * .09), 0)); b = io.BytesIO(); O.save(b, 'WEBP', quality=84, method=6); return b.getvalue()

def pack(glb):
    n = struct.unpack('<I', glb[12:16])[0]; j = json.loads(glb[20:20 + n]); data = bytearray(glb[28 + n:]); out = []; _lift(j, data)
    for im in j.get('images', []):
        v = j['bufferViews'][im.pop('bufferView')]; o = v.get('byteOffset', 0); b = _sign(im.get('name'), bytes(data[o:o + v['byteLength']])); im['size'] = len(b); out.append(b)
    for a in j['accessors']:
        v = j['bufferViews'][a.pop('bufferView')]; K = KIND[a['componentType']]; w = np.dtype(K).itemsize; c = SIZE[a['type']]; o = v.get('byteOffset', 0) + a.pop('byteOffset', 0); step = v.get('byteStride', c * w) // w
        t = np.frombuffer(data, K, (a['count'] - 1) * step + c, o); t = np.stack([t[k::step][:a['count']] for k in range(c)])
        if a['type'] == 'VEC4' and a['componentType'] == 5121: c = 3; t = t[:3]; a['type'] = 'VEC3' # colours are never see-through
        d = np.diff(t, axis=1, prepend=np.zeros((c, 1), K)).astype(K)
        # Small steps back come out as huge numbers. Folding them keeps the high bytes at nought.
        bits = 8 * w; s = d.astype(np.int64); s = np.where(s >= 1 << (bits - 1), s - (1 << bits), s); z = np.where(s >= 0, s * 2, -s * 2 - 1).astype(K)
        for k in range(c):
            b = np.frombuffer(z[k].astype('<u%d' % w).tobytes(), np.uint8).reshape(-1, w)
            for e in range(w): out.append(b[:, e].tobytes())
    del j['bufferViews'], j['buffers']; J = json.dumps(j, separators=(',', ':')).encode()
    return gzip.compress(struct.pack('<I', len(J)) + J + b''.join(out), 9, mtime=0)

if __name__ == '__main__':
    import sys
    for f in sys.argv[2:]:
        b = pack(open(f, 'rb').read()); g = f.split('/')[-1].replace('.glb', '.bin'); open(sys.argv[1] + '/' + g, 'wb').write(b); print(g, len(b) // 1024, 'kB')
