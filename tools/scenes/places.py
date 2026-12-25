from kit import *
import random
from mathutils import noise
def outline():
    s = open('art/nepal.js').read(); return json.loads(s[s.index('[['):s.rindex(']') + 1])
def ribbon(P, w, z, m, g='static'):
    v = []; n = len(P)
    for i, p in enumerate(P):
        d = Vector(P[min(i + 1, n - 1)]) - Vector(P[max(i - 1, 0)]); d.z = 0; d.normalize(); s = Vector((-d.y, d.x, 0)) * w / 2; q = Vector(p); v += [q + s + Vector((0, 0, z)), q - s + Vector((0, 0, z))]
    return mesh(v, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n - 1)], m, g)
def terrain(fn, x0, x1, y0, y1, step, pick, g='static', seed=1, smooth=False):
    """A flat-sided hill country. pick(x, y, z, slope) names the material of each side."""
    R = random.Random(seed); nx = int((x1 - x0) / step); ny = int((y1 - y0) / step); V = []; F = []; mats = []
    for j in range(ny + 1):
        for i in range(nx + 1):
            e = 0 if i in (0, nx) or j in (0, ny) else step * .32; x = x0 + i * (x1 - x0) / nx + R.uniform(-e, e); y = y0 + j * (y1 - y0) / ny + R.uniform(-e, e); V.append(Vector((x, y, fn(x, y))))
    for j in range(ny):
        for i in range(nx): a = j * (nx + 1) + i; F += [(a, a + 1, a + nx + 2), (a, a + nx + 2, a + nx + 1)]
    by = {}
    for f in F:
        c = (V[f[0]] + V[f[1]] + V[f[2]]) / 3; n = (V[f[1]] - V[f[0]]).cross(V[f[2]] - V[f[0]]).normalized(); by.setdefault(pick(c.x, c.y, c.z, n.z), []).append(f)
    for m, fs in by.items():
        if m is None: continue
        ix = sorted({k for f in fs for k in f}); mp = {k: i for i, k in enumerate(ix)}; mesh([V[k] for k in ix], [tuple(mp[k] for k in f) for f in fs], mat(*m), g, smooth)
GREEN = ('g1', '#8cc063', .95); OLIVE = ('g2', '#74a552', .95); BROWN = ('g3', '#a98a5a', .95); ROCK = ('g4', '#8d8a90', .95); SNOW = ('g5', '#f7fbff', .8)
def coverage(name='coverage', sky='#dff3ff', floor='#d6e8f2'):
    start(name, sky=sky, elev=40, azim=-60, sunp=2.4)
    from shapely.geometry import Polygon, Point
    pts = [((x - 500) / 50, (290 - y) / 50) for x, y in outline()]; poly = Polygon(pts).buffer(0); a = math.atan2(-8, 19); ca, sa = math.cos(-a), math.sin(-a); rot = lambda x, y: (x * ca - y * sa, x * sa + y * ca)
    RP = Polygon([rot(*p) for p in pts]).buffer(0); from shapely.geometry import LineString
    span = {}
    for k in range(-60, 61):
        u = k / 5; c = RP.intersection(LineString([(u, -20), (u, 20)]));
        if not c.is_empty: span[k] = (c.bounds[1], c.bounds[3])
    def t(x, y):
        u, v = rot(x, y); k = min(span, key=lambda q: abs(q / 5 - u)); lo, hi = span[k]; return max(0, min(1, (v - lo) / max(hi - lo, .1)))
    def h(x, y):
        q = t(x, y); n = noise.noise((x * .9, y * .9, 3)); r = 1 - abs(noise.noise((x * 1.3, y * 1.3, 9))); hill = max(0, min(1, (q - .2) / .3)); him = max(0, min(1, (q - .66) / .24)); return .06 + hill * (.22 + .22 * n) + him * (.35 + 1.25 * max(0, r - .35)) * (1 if q < .97 else .6)
    R = random.Random(2); B = []; L = poly.exterior.length; n = int(L / .3)
    for i in range(n): p = poly.exterior.interpolate(i / n * L); B.append(Vector((p.x, p.y)))
    I = [Vector((x + R.uniform(-.09, .09), y + R.uniform(-.09, .09))) for x in np.arange(-10.2, 10.2, .3) for y in np.arange(-6, 6, .3) if poly.buffer(-.14).contains(Point(x, y))]
    from mathutils.geometry import delaunay_2d_cdt
    vs, es, fs, *_ = delaunay_2d_cdt(B + I, [(i, (i + 1) % n) for i in range(n)], [], 1, 1e-5); V = [Vector((v.x, v.y, h(v.x, v.y))) for v in vs]; by = {}
    for f in fs:
        c = (V[f[0]] + V[f[1]] + V[f[2]]) / 3; q = t(c.x, c.y); m = SNOW if c.z > .95 and q > .7 else ROCK if c.z > .74 and q > .6 else BROWN if q > .64 else OLIVE if q > .26 else GREEN; by.setdefault(m, []).append(tuple(f))
    for m, F in by.items(): ix = sorted({k for f in F for k in f}); mp = {k: i for i, k in enumerate(ix)}; mesh([V[k] for k in ix], [tuple(mp[k] for k in f) for f in F], mat(*m))
    top = [Vector((b.x, b.y, h(b.x, b.y))) for b in B]; low = [Vector((b.x, b.y, -.55)) for b in B]; mesh(top + low, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], mat('cliff', '#c79a62', .95))
    ground(34, floor, fade=(.42, .98), px=512, z=-.56)
    C = json.load(open('art/cities.json')); k = (642, 383); KT = ((k[0] - 500) / 50, (290 - k[1]) / 50)
    group('home', (*KT, h(*KT))); pin((*KT, h(*KT)), 1.5, 'home', '#e5383b'); META['cities'] = [c['name'] for c in C]
    for c in C: x, y = (c['x'] - 500) / 50, (290 - c['y']) / 50; z = h(x, y); group('c_' + c['name'], (x, y, z)); pin((x, y, z), .68, 'c_' + c['name'], '#ffc90e')
    group('scooter', (*KT, h(*KT) + .1)); 
    for i, (x, y, z, s) in enumerate(((-6.5, 4.4, 2.6, .8), (3.8, 2.6, 2.9, .7), (8.4, -1.2, 2.5, .55))): group('cloud%d' % i, (x, y, z)); cloud((x, y, z), s, 'cloud%d' % i)
    camera((0, -22.5, 18), (0, -.5, -.1), 33); finish(hide=('cloud0', 'cloud1', 'cloud2'))
def mountain_road():
    start('delivery', sky='#e8f0ff', elev=42, azim=-50)
    turns = 2.35; top = 5.2; N = 170; P = []
    for i in range(N): u = i / (N - 1); a = math.radians(-120) + u * turns * 2 * math.pi; r = 8.4 - 6.3 * u; P.append((r * math.cos(a), r * math.sin(a), .05 + top * u ** 1.05))
    def base(x, y): r = math.hypot(x, y); return max(0, (8.9 - r)) / 6.6 * top * .98 + .35 * noise.noise((x * .5, y * .5, 1)) * min(1, max(0, 9.5 - r))
    def h(x, y):
        z = base(x, y); d, q = min(((p[0] - x) ** 2 + (p[1] - y) ** 2, p[2]) for p in P[::2]); d = math.sqrt(d); k = max(0, min(1, (d - .75) / .5)); return (q - .06) * (1 - k) + z * k
    terrain(h, -10.5, 10.5, -10.5, 10.5, .62, lambda x, y, z, s: None if math.hypot(x, y) > 10.6 else (GREEN if z < 1.2 else OLIVE if z < 3.4 else BROWN) if s > .62 else ('soil', '#b98a5a', .95))
    ribbon(P, 1.16, .03, mat('road', '#56616f', .95)); ribbon([p for i, p in enumerate(P)], .05, .05, mat('line', '#fff3c2', .8))
    ground(40, '#cfe3bd', fade=(.46, .98), px=512, z=-.02)
    for i in range(0, N - 8, 7):
        a = Vector(P[i]); d = Vector(P[i + 1]) - a; o = Vector((a.x, a.y, 0)).normalized(); q = a + o * .68; box((.09, .09, .3), (q.x, q.y, q.z + .12), mat('post', '#ffffff', .6)); box((.1, .1, .09), (q.x, q.y, q.z + .2), mat('postred', '#e5383b', .6))
    R = random.Random(8); k = 0
    while k < 34:
        x, y = R.uniform(-9, 9), R.uniform(-9, 9)
        if 2.2 < math.hypot(x, y) < 9.4 and min((p[0] - x) ** 2 + (p[1] - y) ** 2 for p in P) > 1.1: tree((x, y, h(x, y) - .05), R.uniform(.7, 1.2), kind=1 if R.random() < .7 else 0, seed=k + 1); k += 1
    for x, y, s, t in ((-7.6, -5.4, .5, 40), (6.9, -6.6, .46, -34), (9.1, -1.6, .44, -60)): house((x, y, h(x, y) - .02), s, turn=t, wall='#e8c48a' if x < 0 else '#c8603f')
    use('pagoda2', (.1, .3, top - .2), 0, .22, tris=3000); flags((.9, .2, top + 1.9), (4.4, -2.4, 3.6), 9, .3, .26); flags((-.9, .2, top + 1.9), (-4, -2.8, 3.9), 9, .3, .26)
    group('truck', P[0]); use('truck', (P[0][0], P[0][1], P[0][2] + .05), 0, .4, 'truck', tris=5000); META['path'] = [yup(p) for p in P[::3]]
    for i, (x, y, z, s) in enumerate(((-6.6, 1, 5.4, .9), (6.4, 2, 6.2, 1.05), (7.6, -4, 3.7, .6))): group('cloud%d' % i, (x, y, z)); cloud((x, y, z), s, 'cloud%d' % i)
    camera((0, -25, 11.5), (0, 0, 2.5), 31); finish(hide=('truck', 'cloud0', 'cloud1', 'cloud2'), tex=256)
def milestone(at, s=1):
    x, y, z = at; w = 1.9 * s; H = 2.1 * s; pts = [(w / 2 * math.cos(math.pi * i / 12), H * .62 + w / 2 * math.sin(math.pi * i / 12)) for i in range(13)]
    def pr(o, m, d=.5): n = len(o); mesh([(x + a, y + dy, z + b) for dy in (-d * s / 2, d * s / 2) for a, b in o], [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, n + i, n + (i + 1) % n, (i + 1) % n) for i in range(n)], m)
    pr(pts, mat('msy', '#ffcf14', .7)); pr([(w / 2, 0), (w / 2, H * .62), (-w / 2, H * .62), (-w / 2, 0)], mat('msw', '#fbf8ef', .8)); box((w * 1.2, .8 * s, .16 * s), (x, y, z + .06), mat('plinth', '#9a958c', .9)); META['board'] = dict(at=yup((x, y - .25 * s - .012, z + H * .33)), w=round(w * .92, 3), h=round(H * .46, 3)); META['arrow'] = yup((x, y - .25 * s - .012, z + H * .82))
def city(kind):
    start('city-' + kind, sky={'lake': '#d8efff', 'plain': '#fff0cf', 'hill': '#e4f4dc'}[kind], elev=38 if kind != 'plain' else 32, azim=-46, sun='#ffe6bd' if kind == 'plain' else '#fff1d6')
    R = random.Random(5); ground(34, {'lake': '#b9d99a', 'plain': '#d8cf8c', 'hill': '#aed08a'}[kind], fade=(.5, .98), px=768, at=(0, 3))
    slab([(-17, -3.1), (17, -3.1), (17, -.7), (-17, -.7)], 0, .03, mat('road', '#5b6673', .95), cut=2)
    for i in range(12): box((1.1, .1, .01), (-15.4 + i * 2.8, -1.9, .036), mat('line', '#fff8e6', .8))
    milestone((-2.7, .45, 0), 1.25)
    if kind == 'lake':
        lake = [(8.6 * math.cos(a) * (1 + .1 * math.sin(3 * a)) + 2.2, 3.3 * math.sin(a) + 5.6) for a in [2 * math.pi * i / 40 for i in range(40)]]; slab(lake, 0, .05, mat('lake', '#3f9fd0', .12, .1), cut=1.4)
        def h(x, y): return max(0, y - 9.2) * .5 * max(0, 1 - abs(x - 1) / 13) * (1 + .5 * noise.noise((x * .5, y * .5, 2))) + (5.6 * max(0, 1 - math.hypot((x - 2.6) * .9, (y - 14) * .8) / 4.6) ** 1.25) + (3.6 * max(0, 1 - math.hypot(x + 4, y - 14.5) / 4.5)) + (3.4 * max(0, 1 - math.hypot(x - 9, y - 14.8) / 4.4)) - .05
        terrain(h, -12, 15, 9, 18, .8, lambda x, y, z, s: None if z < .02 else SNOW if z > 2.7 else ROCK if z > 1.7 else OLIVE)
        for i, (x, y, c) in enumerate(((3.4, 4.6, '#e5383b'), (6, 6.2, '#2f6fd0'), (.6, 6.6, '#ffc90e'))):
            g = group('boat%d' % i, (x, y, .05)); n = 9; hull = [(1.1 * math.cos(math.pi * 2 * k / 18), .34 * math.sin(math.pi * 2 * k / 18)) for k in range(18)]; slab([(x + a, y + b) for a, b in hull], .04, .3, mat('hull' + c, c, .6), g); slab([(x + a * .82, y + b * .7) for a, b in hull], .26, .31, mat('wood', '#7a5437', .8), g); box((.4, .3, .3), (x + .1, y, .42), mat('card0', '#c98f52', .75), g, bevel=.01)
        house((-6.6, 5.4, 0), .8, turn=14, wall='#e8c48a'); house((-9.4, 7.6, 0), .8, turn=20); 
        for x, y, s in ((-4.4, 7.4, 1.5), (-8.2, 3.2, 1.4), (10.4, 2.4, 1.5), (12, 5, 1.8)): tree((x, y, 0), s)
    elif kind == 'plain':
        for i in range(5):
            for j in range(3): x = -10 + i * 4.4; y = 7.6 + j * 2.5; box((4, 2.2, .1), (x, y, .05), mat('field%d' % ((i + j) % 4), ('#e9c93f', '#8ebf4a', '#c9d65a', '#6ea944')[(i + j) % 4], .95), cut=1.4)
        for i in range(40): x, y = R.uniform(-11.5, 9.5), R.choice((7.6, 10.1, 12.6)) + R.uniform(-.8, .8); ball(.16, (x, y, .16), mat('crop', '#5f9a3b', .95), n=6)
        for x, y, s, w in ((4.2, 3.4, .95, '#e8c48a'), (8.6, 4.2, .9, '#c8603f')): house((x, y, 0), s, turn=-6, wall=w)
        for x, y, s in ((1.2, 4.2, 1), (11.6, 3, 1.2), (-6.6, 4, 1.1), (-9.4, 3.2, .9)): # palms
            tube([(x, y, 0), (x + .1 * s, y, 1.4 * s), (x + .28 * s, y, 2.7 * s)], .09 * s, mat('trunk', '#7a5437'), n=6)
            for k in range(7): a = k * .9; tip = (x + .28 * s + 1.25 * s * math.cos(a), y + 1.25 * s * math.sin(a), 2.35 * s); mid = (x + .28 * s + .7 * s * math.cos(a), y + .7 * s * math.sin(a), 3.02 * s); o = Vector((-math.sin(a), math.cos(a), 0)) * .17 * s; c = Vector((x + .28 * s, y, 2.7 * s)); m = Vector(mid); mesh([c, m + o, Vector(tip), m - o, m + Vector((0, 0, .05))], [(0, 4, 1), (1, 4, 2), (2, 4, 3), (3, 4, 0)], mat('palm', '#3f8a4a', .9))
        group('tempo', (6.6, -1.35, 0)); use('tempo', (6.6, -1.35, .04), 90, .95, 'tempo', tris=3600)
    else:
        def h(x, y): b = max(0, y - 3.6) * .62 * (1 + .25 * noise.noise((x * .3, y * .2, 2))) * (1 if x > -6 else max(.2, 1 + (x + 6) / 6)); return math.floor(b / .42) * .42 + min(1, (b % .42) / .1) * .0
        terrain(h, -13, 13, 3.4, 15, .55, lambda x, y, z, s: (GREEN if int(z / .42) % 2 else ('g6', '#b6cf5c', .95)) if s > .7 else ('soil', '#b98a5a', .95), seed=3)
        for x, y, s, w in ((3.6, 5.4, .75, '#e8c48a'), (7, 7.4, .75, '#c8603f'), (.6, 8.4, .7, '#d98a6a'), (-5.6, 6.6, .75, '#e8c48a'), (4.4, 10.6, .7, '#c8603f')): house((x, y, h(x, y) - .1), s, wall=w, turn=R.uniform(-12, 12))
        for i in range(16): x, y = R.uniform(-11, 11), R.uniform(4.4, 14); tree((x, y, h(x, y) - .1), R.uniform(.8, 1.3), kind=R.randint(0, 1), seed=i + 1)
        use('pagoda2', (9.6, 11.4, h(9.6, 11.4) - .1), -10, .3, tris=2600); flags((-1, 9.5, 6.6), (5, 6, 5.2), 12, .3, .3)
    group('truck', (2.2, -1.9, 0)); use('truck' if kind != 'hill' else 'van_packrs', (2.2, -1.9, .04), 90, .62 if kind != 'hill' else .95, 'truck', tris=5600)
    camera((-2.6, -15.5, 5.6), (.5, 1.8, 2.05), 31); finish(hide=('truck', 'tempo', 'boat0', 'boat1', 'boat2'))
def rates():
    start('rates', sky='#fff3c4', azim=-38, sunp=2.2)
    ground(16, '#f7e08a', fade=(.5, .98), px=768)
    M1 = mat('body', '#12a99b', .35); M2 = mat('bodyd', '#0c7f76', .4); ink = mat('ink', '#0b1b38', .4); steel = mat('steel', '#dfe6ee', .22, .7)
    box((4.6, 2.9, .5), (0, 0, .35), M1, bevel=.12); box((3.5, 2, .2), (0, -.1, .68), M2)
    for x in (-1.9, 1.9):
        for y in (-1.1, 1.1): cyl(.2, .14, (x, y, .07), ink)
    group('plate', (0, -.1, .75)); box((3.9, 2.4, .13), (0, -.1, .83), steel, 'plate', bevel=.04)
    box((.7, .5, 3), (0, 1.5, 2), M1, bevel=.08); cyl(1.28, .5, (0, 1.42, 3.95), M1, rot=(90, 0, 0), n=48, bevel=.05); cyl(1.16, .06, (0, 1.14, 3.95), mat('rim', '#ffcf14', .4), rot=(90, 0, 0), n=48)
    disc = mesh([(0, 1.1, 3.95)] + [(1.08 * math.sin(2 * math.pi * k / 40), 1.1, 3.95 + 1.08 * math.cos(2 * math.pi * k / 40)) for k in range(40)], [(0, 1 + (k + 1) % 40, 1 + k) for k in range(40)], mat('dial', '#ffffff', .6, img=art('art/dial.png'))); u = disc.data.uv_layers.new(name='UVMap')
    for l in disc.data.loops: c = disc.data.vertices[l.vertex_index].co; u.data[l.index].uv = (.5 + c.x / 2.16, .5 + (c.z - 3.95) / 2.16)
    group('needle', (0, 1.05, 3.95)); mesh([(-.05, 1.05, 3.72), (.05, 1.05, 3.72), (.012, 1.05, 4.78), (-.012, 1.05, 4.78), (-.05, 1.0, 3.72), (.05, 1.0, 3.72), (.012, 1.0, 4.78), (-.012, 1.0, 4.78)], [(4, 5, 6, 7), (0, 4, 7, 3), (1, 2, 6, 5), (3, 7, 6, 2), (0, 1, 5, 4)], mat('red', '#e5383b', .4), 'needle'); cyl(.11, .12, (0, 1.0, 3.95), ink, 'needle', (90, 0, 0))
    for i, (x, y, z, s, k, t) in enumerate(((-.75, -.2, .9, 1.25, 0, 8), (.75, -.1, .9, 1.15, 1, -12), (-.1, -.15, 1.8, 1.05, 2, 16), (.95, -.1, 1.85, .78, 3, 4))): group('p%d' % i, (x, y, z)); parcel((x, y, z), s, 'p%d' % i, t, k)
    group('coin', (3.4, -1.2, .1))
    for i in range(7): cyl(.42, .11, (3.4 + .03 * math.sin(i * 2), -1.2, .06 + i * .115), mat('gold', '#ffc62b', .3, .3), n=28, bevel=.015)
    for i in range(4): cyl(.42, .11, (4.1 + .03 * math.sin(i * 3), -.5, .06 + i * .115), mat('gold', '#ffc62b', .3, .3), n=28, bevel=.015)
    camera((-4.6, -11.5, 4.9), (.35, .2, 2.25), 31); finish(hide=('p0', 'p1', 'p2', 'p3'))
def international():
    start('rates-international', sky='#cfe4ff', skyp=.8, azim=-40, elev=40)
    group('globe', (0, 0, 0)); R0 = 3; nu, nv = 56, 28; V = []; F = []; U = []
    for j in range(nv + 1):
        for i in range(nu + 1): lo = -math.pi + 2 * math.pi * i / nu; la = -math.pi / 2 + math.pi * j / nv; lq = lo - math.radians(175); V.append((R0 * math.cos(la) * math.cos(lq), R0 * math.cos(la) * math.sin(lq), R0 * math.sin(la))); U.append((i / nu, j / nv))
    for j in range(nv):
        for i in range(nu): a = j * (nu + 1) + i; F.append((a, a + 1, a + nu + 2, a + nu + 1))
    o = mesh(V, F, mat('world', '#ffffff', .7, img=art('art/world.png')), 'globe', True); u = o.data.uv_layers.new(name='UVMap')
    for l in o.data.loops: u.data[l.index].uv = U[l.vertex_index]
    from kit import GROUPS; GROUPS['globe']['flat'] = True
    P = (0, -4.4, 1.4); group('plane', P); w = mat('air', '#ffffff', .35); t = mat('airt', '#12a99b', .4); y0, z0 = P[1], P[2]
    B = lambda s, p, m, r=(0, 0, 0), b=.02: box(s, (p[0], y0 + p[1], z0 + p[2]), m, 'plane', r, b)
    prof = [(-1.35, .05), (-1.2, .16), (-.7, .27), (.5, .27), (1, .2), (1.3, .08)]; n = 14; V = []; F = []
    for x, r in prof:
        for k in range(n): a = 2 * math.pi * k / n; V.append((x, y0 + r * math.cos(a), z0 + r * math.sin(a) + (.08 if x < -1 else 0)))
    for i in range(len(prof) - 1):
        for k in range(n): F.append((i * n + k, (i + 1) * n + k, (i + 1) * n + (k + 1) % n, i * n + (k + 1) % n))
    F += [tuple(range(n)), tuple(range(len(V) - 1, len(V) - n - 1, -1))]; mesh(V, F, w, 'plane', True)
    for s in (1, -1): mesh([(.35, y0 + s * .2, z0 - .06), (-.25, y0 + s * .2, z0 - .06), (-.6, y0 + s * 1.65, z0 + .1), (-.3, y0 + s * 1.65, z0 + .1), (.35, y0 + s * .2, z0 - .0), (-.25, y0 + s * .2, z0 - .0), (-.6, y0 + s * 1.65, z0 + .13), (-.3, y0 + s * 1.65, z0 + .13)], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 3, 7, 4), (2, 1, 5, 6), (3, 2, 6, 7)], t, 'plane'); mesh([(-.95, y0 + s * .08, z0 + .16), (-1.25, y0 + s * .08, z0 + .16), (-1.4, y0 + s * .6, z0 + .2), (-1.2, y0 + s * .6, z0 + .2)] , [(0, 1, 2, 3), (3, 2, 1, 0)], t, 'plane'); cyl(.12, .4, (.1, y0 + s * .62, z0 - .12), mat('eng', '#ffcf14', .4), 'plane', (0, 90, 0), 12)
    mesh([(-.9, y0 - .02, z0 + .2), (-1.25, y0 - .02, z0 + .2), (-1.45, y0 - .02, z0 + .8), (-1.2, y0 - .02, z0 + .8), (-.9, y0 + .02, z0 + .2), (-1.25, y0 + .02, z0 + .2), (-1.45, y0 + .02, z0 + .8), (-1.2, y0 + .02, z0 + .8)], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 3, 7, 4), (3, 2, 6, 7), (1, 5, 6, 2)], mat('airy', '#ffcf14', .4), 'plane'); B((.16, .3, .1), (1.02, 0, .14), mat('pane', '#35506a', .2))
    for i, (x, y, z, s) in enumerate(((-4.2, 1, 1.9, .9), (4.4, -.6, -1.5, .8), (3.6, 1.6, 2.7, .7), (-3.7, -1.4, -2.1, .65))): group('cloud%d' % i, (x, y, z)); cloud((x, y, z), s, 'cloud%d' % i)
    for i, (x, y, z, s, k) in enumerate(((-4.3, -1, 0, .7, 0), (4.5, -1, .9, .62, 1), (-2.9, -1.4, 3, .5, 2))): group('p%d' % i, (x, y, z)); parcel((x, y, z), s, 'p%d' % i, 20 * i + 10, k)
    camera((0, -17, 3.2), (0, 0, .15), 29); finish(tex=1024)
def book():
    start('book', sky='#e9f8d9', azim=-36)
    ground(18, '#d7e8b4', fade=(.5, .98), px=768)
    c = mat('card', '#cf9658', .8); ci = mat('cardi', '#b97f45', .85); w, d, H, t = 3.4, 2.6, 2.1, .06
    box((w, d, t), (0, 0, t / 2 + .01), ci)
    for s in (1, -1): box((w, t, H), (0, s * (d / 2 - t / 2), H / 2 + .01), c, cut=.6); box((t, d - 2.02 * t, H - .004), (s * (w / 2 - t / 2), 0, H / 2 + .01), c, cut=.6)
    sign(.94, .7, (-.95, -d / 2 - .012, .95), 'art/label.png', name='label')
    sign(1.3, .62, (.8, -d / 2 - .012, .95), 'art/logo_dark.png', name='logo')
    def flap(n, pv, size, axis, ang):
        group(n, pv); L = size[1] if axis == 'x' else size[0]; a = math.radians(ang)
        if axis == 'x': s = 1 if pv[1] > 0 else -1; box((size[0], size[1], t * .8), (0, pv[1] + s * math.cos(a) * L / 2, pv[2] + math.sin(a) * L / 2), c, n, (s * ang, 0, 0), cut=.7)
        else: s = 1 if pv[0] > 0 else -1; box((size[0], size[1], t * .8), (pv[0] + s * math.cos(a) * L / 2, 0, pv[2] + math.sin(a) * L / 2), c, n, (0, -s * ang, 0), cut=.7)
    flap('flapN', (0, d / 2, H), (w - .04, d / 2 - .01), 'x', 58); flap('flapS', (0, -d / 2, H), (w - .04, d / 2 - .01), 'x', -14); flap('flapE', (w / 2, 0, H), (w / 2 - .5, d - .1), 'y', 8); flap('flapW', (-w / 2, 0, H), (w / 2 - .5, d - .1), 'y', 14)
    # things people send
    g = group('i0', (-.7, .1, 2.6)); x, y, z = -.7, .1, 2.6; ball(.42, (x, y, z), mat('bear', '#a5683a', .95), g, 16); ball(.33, (x, y - .05, z + .62), mat('bear', '#a5683a', .95), g, 16)
    for s in (1, -1): ball(.13, (x + s * .24, y, z + .9), mat('bear', '#a5683a'), g, 10); ball(.15, (x + s * .4, y - .14, z + .12), mat('bear', '#a5683a'), g, 10); ball(.17, (x + s * .24, y - .3, z - .32), mat('bear', '#a5683a'), g, 10); ball(.036, (x + s * .11, y - .35, z + .69), mat('ink', '#0b1b38', .3), g, 8)
    ball(.13, (x, y - .3, z + .54), mat('bearl', '#e2b888', .95), g, 10); ball(.05, (x, y - .42, z + .58), mat('ink', '#0b1b38'), g, 8); box((.3, .05, .12), (x, y - .33, z + .3), mat('red', '#e5383b', .6), g)
    g = group('i1', (.75, .2, 2.75)); x, y, z = .75, .2, 2.75
    for i, cc in enumerate(('#e2557b', '#ffcf14', '#2f6fd0')): box((1.05, .8, .16), (x, y, z - .18 + i * .18), mat('cloth%d' % i, cc, .95), g, (0, 0, i * 5 - 5), bevel=.05)
    g = group('i2', (.05, -.5, 3.1)); x, y, z = .05, -.5, 3.1; box((.5, .07, .95), (x, y, z), mat('phone', '#1a2436', .3), g, (0, 14, 0), bevel=.03); box((.42, .01, .82), (x, y - .042, z), mat('screen', '#6fd3ff', .3, emit=.35), g, (0, 14, 0))
    group('tape', (0, 0, H + .05)); box((.42, d + .02, .012), (0, 0, H + .06), mat('tape', '#fff3c4', .35), 'tape')
    for s in (1, -1): box((.42, .012, .5), (0, s * (d / 2 + .012), H - .2), mat('tape', '#fff3c4', .35), 'tape')
    parcel((3.4, .7, 0), 1.1, turn=-18, kind=1); parcel((3.35, .75, .9), .8, turn=8, kind=2); parcel((-3.6, .9, 0), 1.2, turn=16, kind=2)
    camera((-3.6, -11.5, 6.6), (.05, 0, 1.75), 31); finish(hide=('i0', 'i1', 'i2', 'tape'), unseen=('tape',))
if not os.path.exists('art/world.png'):
    from PIL import Image, ImageDraw, ImageFont
    W, H = 4096, 2048; I = Image.new('RGB', (W, H), '#4fa6d8'); D = ImageDraw.Draw(I)
    for la in range(-60, 90, 30): D.line((0, (90 - la) / 180 * H, W, (90 - la) / 180 * H), fill='#63b3e0', width=5)
    for lo in range(-180, 180, 30): D.line(((lo + 180) / 360 * W, 0, (lo + 180) / 360 * W, H), fill='#63b3e0', width=5)
    for g in json.load(open('art/land.json')):
        for p in (g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]):
            q = [((x + 180) / 360 * W, (90 - y) / 180 * H) for x, y in p[0]]; c = '#f3f8fb' if min(y for x, y in p[0]) < -62 or (sum(y for x, y in p[0]) / len(p[0]) > 68 and -60 < p[0][0][0] < -10) else '#93c96a'; D.polygon(q, fill=c); D.line(q + q[:1], fill='#e8f3c9' if c != '#f3f8fb' else '#ffffff', width=7)
    I.resize((1024, 512), Image.LANCZOS).save('art/world.png')
    def F(sz):
        f = ImageFont.truetype('art/anek.ttf', sz); f.set_variation_by_axes([800, 110]); return f
    S = 1024; I = Image.new('RGB', (S, S), '#ffffff'); D = ImageDraw.Draw(I); c = S // 2
    for i in range(51):
        a = math.radians(-135 + 270 * i / 50); r1 = 470; r0 = 390 if i % 5 == 0 else 430; col = '#0b1b38' if i < 38 else '#e5383b'; D.line((c + r0 * math.sin(a), c - r0 * math.cos(a), c + r1 * math.sin(a), c - r1 * math.cos(a)), fill=col, width=16 if i % 5 == 0 else 7)
    D.text((c, c + 230), 'kg', font=F(150), fill='#0b1b38', anchor='mm'); I.resize((512, 512), Image.LANCZOS).save('art/dial.png')
    I = Image.new('RGB', (376, 280), '#ffffff'); D = ImageDraw.Draw(I); D.rectangle((0, 0, 376, 66), fill='#ffd91a')
    for i, w in enumerate((220, 280, 160)): D.rectangle((24, 92 + i * 30, 24 + w, 106 + i * 30), fill='#0b1b38')
    x = 24; R = random.Random(3)
    while x < 340: w = R.choice((4, 7, 11)); D.rectangle((x, 196, x + w, 262), fill='#0b1b38'); x += w + R.choice((4, 6, 9))
    I.save('art/label.png'); L = Image.open('../../public/packrs-logo.png').convert('RGBA'); print('logo', L.size); I = Image.new('RGB', (int(L.width * 1.12), int(L.height * 1.12)), '#071631'); I.paste(L, ((I.width - L.width) // 2, (I.height - L.height) // 2), L); I.thumbnail((400, 400)); I.save('art/logo_dark.png')
ALL = dict(relief=lambda: coverage('home-3', '#fff3c4', '#f5cf2a'), coverage=coverage, road=mountain_road, lake=lambda: city('lake'), plain=lambda: city('plain'), hill=lambda: city('hill'), rates=rates, intl=international, book=book)
if __name__ == '__main__':
    for k in sys.argv[1:]:
        if k in ALL:
            try: ALL[k]()
            except Exception: import traceback; traceback.print_exc()
