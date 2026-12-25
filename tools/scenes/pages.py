from kit import *
from places import terrain, ribbon, GREEN, OLIVE, BROWN, ROCK, SNOW, noise
import random
def track():
    start('track', sky='#5d7bc4', skyp=.55, sun='#a9c1ff', sunp=1, elev=50, azim=-40)
    ground(46, '#2a4076', fade=(.42, .94), px=1024, at=(0, 1)); R = random.Random(6); road = mat('road', '#3a4a6e', .95); st = lambda x0, y0, x1, y1: slab([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], 0, .03, road, cut=1.2)
    st(-11, -3.9, 11, -2.3); st(-11, 1.5, 11, 3.1); st(-11, 6.9, 11, 8.5)
    for x in (-6.8, -.4, 6):
        for y0, y1 in ((-6, -3.9), (-2.3, 1.5), (3.1, 6.9), (8.5, 11)): st(x - .8, y0, x + .8, y1)
    P = [(-9.4, -3.1), (-6.8, -3.1), (-.4, -3.1), (-.4, 2.3), (6, 2.3), (6, 7.7), (9, 7.7)]; META['path'] = [yup((x, y, .04)) for x, y in P]
    use('packrs_hq_lo', (-9.8, .4, 0), 14, .22, cut=4, unlit=1.2)
    H = [(-3.6, -.4, 2, '#c8603f', 0), (-3.7, 5, 3, '#e8c48a', 4), (2.8, -.3, 2, '#d98a6a', -3), (2.9, 5, 2, '#c8603f', 0), (9, 5, 2, '#e8c48a', 0), (-9.6, 5.2, 2, '#d98a6a', 0), (3, 10.4, 3, '#e8c48a', 5), (-3.5, 10.6, 2, '#c8603f', 0), (10.4, 10.3, 2, '#d98a6a', 0), (9.4, -.3, 3, '#c8603f', 0)]
    for x, y, f, w, t in H: house((x, y, 0), .74, turn=t, floors=f, wall=w, lit=True)
    use('pagoda2', (-3.2, -6.3, 0), 0, .34, tris=2600)
    for x, y in ((2.4, -5.4), (3.8, -6), (9, -5.6), (-1.6, 4.4), (4.8, .9), (-5, 1), (7.6, .4), (-11.6, 3)): tree((x, y, 0), .95)
    for x, y in ((-5.4, -2), (1, -2), (-1.8, 3.4), (4.6, 3.4), (7.4, 6.6), (.9, 6.6)):
        cyl(.05, 1.9, (x, y, .95), mat('ink', '#0b1b38', .5), n=8); ball(.16, (x, y, 1.95), mat('lamp', '#ffe2a0', .5, emit=7), n=10); lamp((x, y, 1.75), '#ffcf7a', 34, .2)
    lamp((9, 7, 2), '#ffcf7a', 60); lamp((-9.4, -2.2, 2.4), '#8affea', 60)
    for i, (x, y) in enumerate(((-6.8, -3.1), (-.4, -3.1), (-.4, 2.3), (6, 2.3), (9, 7.7))): group('cp%d' % i, (x, y, .05)); pin((x, y, .05), 1.25 if i < 4 else 1.9, 'cp%d' % i, '#ffc90e' if i < 4 else '#ff5a5f')
    group('scooter', (-9.4, -3.1, .05)); use('st_scooter', (-9.4, -3.1, .05), 90, 1.25, 'scooter', tris=2800, drop=('stand',)); use('st_rider', (-9.4, -3.1, .05), 90, 1.25, 'scooter', tris=3000, action='ride', frame=1)
    camera((-.4, -26, 21.5), (-.4, 1.9, 0), 32); finish(hide=('scooter',), tex=256)
def about():
    start('about', sky='#ffd9b8', skyp=.6, sun='#ffc58a', sunp=2.4, elev=22, azim=158, soft=6)
    def h(x, y):
        r = math.hypot(x * .8, y + 2.2); near = 1.9 * max(0, 1 - max(0, r - 2.6) / 2.6) ** 1.4; far = max(0, (y - 13)) * .42 * (.75 + .5 * noise.noise((x * .16, y * .2, 4))); return near + min(far, 7 + 2.5 * noise.noise((x * .25, 5, 1))) - .02
    terrain(h, -19, 19, -7, 34, 1.05, lambda x, y, z, s: ('hill1', '#6f9d55', .95) if y < 6 else ('hill2', '#93ab5f', .95) if y < 15 else ('hill3', '#7f8fa0', .95) if y < 24 else ('hill4', '#a7a5bd', .95), seed=2)
    def m(x, y): return 4 + 5.4 * max(0, 1 - abs(((x + 40) % 13) - 6.5) / 6.5) ** 1.3 + 1.4 * noise.noise((x * .4, y * .3, 7)) - max(0, y - 40) * .6
    terrain(lambda x, y: m(x, y) - 1.5, -27, 27, 36, 44, 1.7, lambda x, y, z, s: SNOW if z > 4.4 else ('far', '#b9b4cc', .95), seed=9)
    R = random.Random(12)
    for i in range(30):
        x, y = R.uniform(-13, 13), R.uniform(3.8, 13)
        if (abs(x + 4.6) < 2 and abs(y - 7) < 2.4) or (abs(x - 4.8) < 2.6 and abs(y - 7.6) < 2.6) or (abs(x) < 2.4 and abs(y - 11) < 2.4): continue
        w, d, f = R.uniform(1, 1.6), R.uniform(1, 1.5), R.choice((1.1, 1.6, 2.1, 2.6)); box((w, d, f), (x, y, f / 2), mat('b%d' % (i % 5), ('#d9795a', '#efcf9a', '#f3ead8', '#c8603f', '#e3a58a')[i % 5], .9), rot=(0, 0, R.uniform(-15, 15))); box((w * 1.08, d * 1.08, .09), (x, y, f + .03), mat('rf', '#a8553c', .9))
    use('dharahara.s', (-4.6, 7, 0), 0, .115, tris=2200); use('pagoda3', (4.8, 7.6, 0), -8, .42, tris=4200); use('boudha_lo', (0, 11, 0), 0, .062)
    group('rider', (-1, -3, 1.88)); use('st_rider', (-1, -3, h(-1, -3) - .04), 158, 1.25, 'rider', tris=5000, action='wave', frame=14)
    group('scooter', (.9, -2.7, 1.88)); use('st_scooter', (.9, -2.7, h(.9, -2.7) - .02), 128, 1.25, 'scooter', tris=4400)
    parcel((2.35, -3.1, h(2.35, -3.1) - .04), .62, turn=20, kind=0); parcel((2.3, -3.05, h(2.35, -3.1) + .39), .5, turn=-8, kind=1)
    for x, y, s in ((-4.4, -3, 1.5), (-5.6, -1, 1.7), (5, -2.4, 1.4)): tree((x, y, h(x, y) - .1), s)
    flags((-4.4, -3, 3.7), (-1.2, .8, 4.6), 8, .25, .26) if False else None
    group('sun', (3.4, 33, 9.6)); ball(2.1, (3.4, 33, 9.6), mat('sun', '#fff0b8', 1, emit=1.1), 'sun', 28)
    for i, (x, y, z, s) in enumerate(((-7.5, 16, 7.4, 1.5), (7.6, 18, 8.2, 1.3), (-1.4, 22, 9.8, 1.2))): group('cloud%d' % i, (x, y, z)); cloud((x, y, z), s, 'cloud%d' % i)
    for i in range(5):
        x, y, z = -3 + i * .8, 6 + (i % 2) * .6, 7.2 + .35 * math.sin(i * 2); group('bird%d' % i, (x, y, z)); mesh([(x - .34, y, z + .13), (x, y - .07, z), (x + .34, y, z + .13), (x, y + .07, z - .01)], [(0, 1, 3), (3, 1, 2)], mat('ink', '#24304a', .8), 'bird%d' % i)
    camera((0, -14.5, 5.2), (.1, 3, 3.6), 36); finish(hide=('sun', 'cloud0', 'cloud1', 'cloud2'))
def bubble(n, at, w, h, color, marks):
    x, y, z = at; group(n, (x, y, z)); m = mat('bub' + color, color, .5, emit=.12); o = [(x + a, z + h * .75 + b) for a, b in rrect(w, h, min(w, h) * .32)]
    P = [(a, y - .07, b) for a, b in o] + [(a, y + .07, b) for a, b in o]; k = len(o); mesh(P, [tuple(range(k)), tuple(range(2 * k - 1, k - 1, -1))] + [(i, k + i, k + (i + 1) % k, (i + 1) % k) for i in range(k)], m, n)
    mesh([(x - .2, y - .06, z + h * .3), (x + .14, y - .06, z + h * .3), (x, y - .06, z), (x - .2, y + .06, z + h * .3), (x + .14, y + .06, z + h * .3), (x, y + .06, z)], [(0, 1, 2), (5, 4, 3), (0, 2, 5, 3), (2, 1, 4, 5)], m, n); marks(x, y - .09, z + h * .75, n)
def support(o, turn):
    """The Packrs support desk: a small booth with the board over it, and one of the team in the Packrs jacket with a headset on."""
    ca, sa = math.cos(math.radians(turn)), math.sin(math.radians(turn))
    def at(x, y, z): return (o[0] + x * ca - y * sa, o[1] + x * sa + y * ca, z)
    navy = mat('navy', '#0f2347', .55); sun = mat('sun', '#ffd21a', .5); teal = mat('teal', '#19bdaf', .5); white = mat('white', '#ffffff', .4); wall = mat('wall', '#e9f6f4', .8); ink = mat('ink', '#0b1b38', .4)
    def b(size, p, m, bevel=.02, cut=.7, rot=(0, 0, 0)): return box(size, at(*p), m, rot=(rot[0], rot[1], rot[2] + turn), bevel=bevel, cut=cut)
    b((4.3, 2.5, .12), (0, 0, .06), navy); b((4, .1, 2.9), (0, 1.1, 1.57), wall, 0, .5)
    for x in (-1.98, 1.98): b((.1, 1.1, 2.9), (x, .6, 1.57), teal, .02, .5); b((.12, .12, 2.9), (x, -1.02, 1.57), navy, .02)
    b((4.5, 2.7, .16), (0, 0, 3.09), sun, .04, .6); b((4.5, .16, 1.04), (0, -1.28, 3.52), navy, .03, .6)
    sign(4.36, .988, at(0, -1.372, 3.52), 'art/support.png', rot=(90, 0, turn), name='support', rough=.5)
    b((3.7, .74, .98), (0, -.62, .61), white, .03, .45); b((3.9, .9, .08), (0, -.62, 1.14), teal, .03, .6)
    for i in range(6): b((.3, .03, .74), (-1.5 + i * .6, -1.0, .62), sun if i % 2 == 0 else navy, .01)
    for z in (1.75, 2.35):   # parcels waiting on the shelves
        b((3.5, .34, .06), (0, .88, z), navy, .01)
    R = random.Random(3)
    for z in (1.78, 2.38):
        x = -1.55
        while x < 1.5:
            w = R.uniform(.26, .46)
            if not (z < 2 and abs(x + w / 2 - .35) < .5): h = R.uniform(.2, .36); b((w, .28, h), (x + w / 2, .86, z + h / 2), mat('pk%d' % R.randrange(3), '#c79a64', .8) if R.random() < .45 else R.choice((sun, teal)), .01)
            x += w + R.uniform(.06, .3)
    b((.74, .05, .46), (-.95, -.5, 1.56), ink, .02); b((.08, .06, .2), (-.95, -.46, 1.28), ink, 0); b((.34, .22, .03), (-.95, -.46, 1.19), ink, .01)   # the screen, seen from behind
    b((.16, .012, .16), (-.95, -.53, 1.57), sun, 0)
    b((.46, .32, .3), (1.25, -.62, 1.33), sun, .015); b((.08, .325, .305), (1.25, -.62, 1.33), white, 0)
    cyl(.1, .05, at(.62, -.8, 1.2), ink, n=18); ball(.085, at(.62, -.8, 1.22), mat('bell', '#ffcf3a', .25, .5), n=16, size=(1, 1, .8))
    lamp(at(-.9, -.35, 2.75), '#fff3d8', 42, .3); lamp(at(.9, -.35, 2.75), '#fff3d8', 42, .3)
    P = use('st_rider', at(.25, .1, .1), turn, 1.24, tris=5200, action='idle', frame=14, drop=('helmet', 'bag', 'print'))
    V = [m.co for p in P for m in p.data.vertices]; top = max(v.z for v in V); H = [v for v in V if v.z > top - .24]; cx, cy = (sum((max, min)[i](v[k] for v in H) for i in (0, 1)) / 2 for k in (0, 1)); r = (max(v.x for v in H) - min(v.x for v in H)) / 2 + .012; z = top - .15
    tube([(cx + (r + .01) * math.cos(t) * ca, cy + (r + .01) * math.cos(t) * sa, z + (.165) * math.sin(t)) for t in [math.pi * k / 10 for k in range(11)]], .016, ink, n=8)
    for s in (1, -1): cyl(.055, .05, (cx + s * r * ca, cy + s * r * sa, z), ink, rot=(0, 90, turn), n=16)
    tube([(cx - r * ca, cy - r * sa, z - .03), (cx - r * .85 * ca + .07 * sa, cy - r * .85 * sa - .09 * ca, z - .085), (cx - .04 * ca + .13 * sa, cy - .04 * sa - .15 * ca, z - .1)], .01, ink, n=6)
def contact():
    start('contact', sky='#d2f1ee', azim=-46)
    ground(24, '#c4e3d2', fade=(.5, .98), px=768)
    support((1.5, 1.6), -8)
    use('st_person_3', (-2.1, -.3, 0), 62, 1.24, tris=5000, action='idle', frame=20); use('st_person_5', (-3.7, .9, 0), 74, 1.24, tris=4600, action='idle', frame=30)
    g = group('phone', (3.75, -1.15, .92)); red = mat('red', '#e5383b', .3); ink = mat('ink', '#0b1b38', .4); cyl(.62, .86, (3.75, -1.15, .43), mat('stool', '#8a5a3a', .8), n=20, r2=.55, bevel=.03); x, y, z = 3.75, -1.15, .9
    prof = [(x + a, z + b) for a, b in ((-.55, 0), (.55, 0), (.5, .16), (.3, .48), (-.3, .48), (-.5, .16))]; P = [(a, y - .4 + (.12 if b > z + .3 else 0), b) for a, b in prof] + [(a, y + .4, b) for a, b in prof]; mesh(P, [(0, 1, 2, 3, 4, 5), (11, 10, 9, 8, 7, 6)] + [(i, 6 + i, 6 + (i + 1) % 6, (i + 1) % 6) for i in range(6)], red, g)
    cyl(.24, .06, (x, y - .38, z + .27), mat('white', '#ffffff', .4), g, (75, 0, 0), 24); cyl(.1, .08, (x, y - .4, z + .275), ink, g, (75, 0, 0), 16)
    for k in range(9): a = k * .62; cyl(.028, .07, (x + .17 * math.cos(a), y - .4 - .045 * math.sin(a), z + .27 + .165 * math.sin(a)), ink, g, (75, 0, 0), 8)
    group('handset', (x, y, z + .55)); tube([(x - .46, y, z + .6), (x - .3, y, z + .7), (x, y, z + .74), (x + .3, y, z + .7), (x + .46, y, z + .6)], .085, red, 'handset', 10)
    for s in (1, -1): ball(.17, (x + s * .5, y, z + .56), red, 'handset', 14, (1, 1, .8))
    def dots(x, y, z, n):
        for i in (-1, 0, 1): ball(.085, (x + i * .28, y, z), mat('white', '#ffffff', .4), n, 12, (1, .4, 1))
    def lines(x, y, z, n):
        for i, w in enumerate((.95, .7)): box((w, .03, .1), (x - (.95 - w) / 2, y, z + .13 - i * .25), mat('ink', '#0b1b38', .5), n)
    def tick(x, y, z, n): box((.1, .03, .34), (x - .13, y, z - .05), mat('white', '#ffffff', .4), n, (0, -45, 0)); box((.1, .03, .62), (x + .1, y, z + .05), mat('white', '#ffffff', .4), n, (0, 40, 0))
    bubble('b0', (-2.1, -.3, 2.35), 1.45, .85, '#12a99b', dots); bubble('b1', (1.2, .3, 4.1), 1.6, .95, '#ffffff', lines); bubble('b2', (3.75, -1.1, 2.1), 1.1, .95, '#ffb703', tick)
    parcel((-.35, -1.5, 0), .75, turn=22, kind=1); parcel((-.3, -1.45, .62), .55, turn=-10, kind=2)
    for x, y, s in ((5.4, 3, 1.9), (-5.6, 3.2, 2.1), (-3.4, 4.4, 1.6)): tree((x, y, 0), s)
    camera((-2.4, -14.4, 4.3), (.75, .3, 1.95), 29); finish(hide=('b0', 'b1', 'b2'))
def online():
    start('online-business-delivery', sky='#ece4ff', azim=-38)
    ground(30, '#ddd5ee', fade=(.52, .98), px=1024, at=(0, 1)); slab([(-15, -3.9), (15, -3.9), (15, -1.7), (-15, -1.7)], 0, .02, mat('road', '#66708a', .95), cut=2)
    use('boutique_a_lo', (-1.4, 5.8, 0), 0, .42, cut=2.6, drop=('emis_rose',)); awn = [mat('aw%d' % i, c, .8) for i, c in enumerate(('#e2557b', '#ffffff'))]
    for i in range(10): x = -4.75 + i * .67; mesh([(x, 2.55, 2.45), (x + .67, 2.55, 2.45), (x + .67, 1.5, 1.95), (x, 1.5, 1.95), (x, 1.5, 1.78), (x + .67, 1.5, 1.78)], [(3, 2, 1, 0), (4, 5, 2, 3)], awn[i % 2])
    use('st_person_4', (-2.6, 1.0, 0), 24, 1.1, tris=5000, action='idle', frame=12)
    n = 0
    for c, k in enumerate((1, 2, 3, 4)):
        z = 0
        for j in range(k): x, y = .1 + c * 1.12, .55; s = .82; group('p%d' % n, (x, y, z)); parcel((x, y, z), s, 'p%d' % n, (-4, 5, -3, 4)[(j + c) % 4], (0, 1, 2, 0)[(c + j) % 4]); z += s * (.7, .8, .45, .6)[(0, 1, 2, 0)[(c + j) % 4]]; n += 1
    group('van', (-4.4, -2.8, 0)); use('van_packrs', (-4.4, -2.8, .02), 90, 1.05, 'van', tris=5200, cut=.45)
    for x, y, s in ((6.4, 4, 2), (8.4, 6, 2.3), (-8.4, 4.6, 2.1)): tree((x, y, 0), s)
    use('st_planter', (-6, 2.2, 0), 0, .8, tris=700); camera((3.4, -17, 6), (-.4, 1.4, 2.5), 31); finish(hide=('van', *('p%d' % i for i in range(12))))
def nepali():
    start('ne', sky='#ffe2c4', sun='#ffd6a0', elev=34, azim=-52)
    ground(38, '#d9a27c', fade=(.5, .98), px=1024, at=(0, 3)); R = random.Random(3)
    slab(rrect(15, 11, .3, 3, 0, 3.4), 0, .12, mat('brickfloor', '#c07a58', .95), cut=1.6)
    use('pagoda3', (2.4, 6, .12), -6, .62, tris=7600, cut=3); use('shikhara', (-4.3, 6.6, .12), 8, .44, tris=3600); use('pagoda2', (8.6, 8.4, .12), -16, .5, tris=3000)
    use('st_person_2', (-1.9, .2, .12), 12, 1.2, tris=5200, action='idle', frame=8); use('st_person_5', (4.6, -.1, .12), -26, 1.2, tris=4600, action='idle', frame=22)
    flags((2.4, 5.4, 8.6), (-6.4, 1.4, 3.4), 14, .5, .34); flags((2.4, 5.4, 8.6), (9.4, 1.6, 3.6), 14, .5, .34)
    for x, y in ((-6.4, 1.4), (9.4, 1.6)): cyl(.06, 3.4, (x, y, 1.75), mat('trunk', '#7a5437'), n=8)
    for i in range(9): a = i * .7; x, y = .9 + 1.1 * math.cos(a), -1.1 + .5 * math.sin(a); c = mat('mari%d' % (i % 2), ('#ff9d1c', '#ffc62b')[i % 2], .9); ball(.13, (x, y, .2), c, n=8)
    cyl(.34, .12, (.9, -1.1, .18), mat('brass', '#d9a22e', .3, .5), n=20, r2=.42); ball(.1, (.9, -1.1, .36), mat('flame', '#ffd26a', .5, emit=4), size=(.7, .7, 1.7), n=10)
    for i in range(9):
        x, y = R.uniform(-3.6, 3.4), R.uniform(-1.6, 1.6); z = .12; g = group('bird%d' % i, (x, y, z)); t = R.uniform(-60, 60); M = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(t), 4, 'Z'); c = mat('dove%d' % (i % 2), ('#8b95a8', '#dfe3ea')[i % 2], .8)
        for r, p, sz in ((.13, (0, 0, .17), (1, 1.7, 1)), (.075, (0, -.2, .3), (1, 1, 1))): ball(r, M @ Vector(p), c, g, 10, sz, (0, 0, t))
        v = [M @ Vector(p) for p in ((-.06, .16, .16), (.06, .16, .16), (.08, .42, .14), (-.08, .42, .14))]; mesh(v, [(0, 1, 2, 3), (3, 2, 1, 0)], c, g)
    parcel((-3.4, -.4, .12), .75, turn=16, kind=1); parcel((-3.35, -.38, .72), .55, turn=-6, kind=0)
    camera((-1.6, -16.5, 3.9), (.6, 2.6, 3.5), 34); finish(near=.1, hide=tuple('bird%d' % i for i in range(9)))
def privacy():
    start('privacy-policy', sky='#dfe6f5', azim=-40)
    ground(16, '#c3cee6', fade=(.5, .98), px=512); b = mat('safe', '#22355c', .35); e = mat('safe2', '#172747', .4); y = mat('gold', '#ffc62b', .3, .3); ins = mat('inside', '#fff3cf', .8, emit=.12)
    w, d, h, t = 3.4, 2.8, 3.5, .26
    for s in (1, -1): box((t, d, h), (s * (w / 2 - t / 2), 0, h / 2 + .2), b, bevel=.05); cyl(.2, .2, (s * 1.3, -.9, .1), e, n=16); cyl(.2, .2, (s * 1.3, .9, .1), e, n=16)
    for z in (.2 + t / 2, .2 + h - t / 2): box((w - 2 * t, d, t), (0, 0, z), b)
    box((w - 2 * t, t, h - 2 * t), (0, d / 2 - t / 2, h / 2 + .2), ins); box((w - 2 * t, d - t, .03), (0, -.1, .2 + t + .02), ins); parcel((0, .1, .2 + t + .04), 1.5, turn=12, kind=1); parcel((.1, .15, .2 + t + 1.24), .95, turn=-9, kind=2); lamp((0, -.7, 3), '#ffe7a8', 60, .5)
    P = (-w / 2 + .1, -d / 2 - .1, h / 2 + .2); group('door', P, rot=0); a = math.radians(-74); R = Matrix.Translation(P) @ Matrix.Rotation(a, 4, 'Z')
    def D(o): o.data.transform(R); return o
    D(box((w - .2, .3, h - .1), ((w - .2) / 2, 0, 0), b, 'door', bevel=.05)); D(box((w - .8, .06, h - .7), ((w - .2) / 2, -.17, 0), e, 'door', bevel=.02)); D(torus(.46, .06, (1.6, -.36, .1), y, 'door', (90, 0, 0), 28, 8)); D(cyl(.16, .3, (1.6, -.28, .1), y, 'door', (90, 0, 0), 20))
    for k in range(3): D(box((.92, .06, .06), (1.6, -.36, .1), y, 'door', (0, k * 60, 0)))
    g = group('lock', (2.9, -1.7, .72)); box((1.15, .5, .95), (2.9, -1.7, .5), y, g, bevel=.08); tube([(2.9 + .34 * math.cos(q), -1.7, .98 + (.34 if True else 0) + .36 * math.sin(q)) for q in np.linspace(math.pi, 0, 12)] , .085, mat('steel', '#dfe6ee', .22, .7), g, 10)
    for s in (1, -1): cyl(.085, .4, (2.9 + s * .34, -1.7, 1.14), mat('steel', '#dfe6ee', .22, .7), g, n=10)
    cyl(.11, .04, (2.9, -1.96, .58), mat('ink', '#0b1b38'), g, (90, 0, 0), 16); box((.08, .04, .24), (2.9, -1.96, .44), mat('ink', '#0b1b38'), g)
    camera((3.4, -12, 4.4), (.3, -.3, 1.75), 28); finish(hide=('lock',))
def lost():
    start('lost', sky='#e3eefc', azim=-42)
    terrain(lambda x, y: .5 * noise.noise((x * .35, y * .35, 2)) * min(1, max(0, (math.hypot(x, y) - 2) / 3)) + (-.9 * max(0, math.hypot(x, y) - 6)), -8, 8, -8, 8, .8, lambda x, y, z, s: None if math.hypot(x, y) > 7.4 else GREEN if (int(x * 1.3 + 40) + int(y * 1.3 + 40)) % 3 else OLIVE); ground(30, '#cfe0f2', fade=(.36, .9), px=512, z=-1.4)
    cyl(.1, 4.2, (1.5, 1, 2.1), mat('trunk', '#7a5437'), n=10)
    for i, (z, s, c, t) in enumerate(((3.7, 1, '#ffcf14', 8), (2.95, -1, '#12a99b', -12), (2.2, 1, '#e5383b', 16))):
        o = [(-1.05, -.28), (.95, -.28), (1.35, 0), (.95, .28), (-1.05, .28)]; o = [(a * s, b) for a, b in o]; M = Matrix.Translation((1.5 + .35 * s, .84, z)) @ Matrix.Rotation(math.radians(t), 4, 'Z'); P = [M @ Vector((a, q, b)) for q in (-.05, .05) for a, b in o]; mesh(P, [(0, 1, 2, 3, 4), (9, 8, 7, 6, 5)] + [(i, 5 + i, 5 + (i + 1) % 5, (i + 1) % 5) for i in range(5)], mat('arrow' + c, c, .6))
    group('parcel', (-1.5, -1.6, .02)); parcel((-1.5, -1.6, .3), 1.5, 'parcel', 14, 0); ink = mat('ink', '#0b1b38', .4)
    for s in (1, -1): ball(.075, (-1.5 + s * .24 + .15, -1.6 - .62, .98), ink, 'parcel', 10); cyl(.07, .34, (-1.5 + s * .34, -1.62, .17), ink, 'parcel', n=8); ball(.13, (-1.5 + s * .34, -1.7, .07), ink, 'parcel', 10, (1, 1.5, .6))
    for x, y, s, k in ((-4.6, 2, 1.8, 1), (-3, 4, 1.5, 0), (4.4, 2.6, 1.8, 1), (4.8, -1.4, 1.1, 0), (-5, -1.6, 1.1, 1), (1.6, 4.8, 1.6, 1)): tree((x, y, -.05), s, kind=k)
    camera((-2.4, -13.4, 4.8), (0, .2, 1.7), 30); finish(hide=('parcel',))
ALL = dict(track=track, about=about, contact=contact, online=online, nepali=nepali, privacy=privacy, lost=lost)
if __name__ == '__main__':
    for k in sys.argv[1:]:
        if k in ALL:
            try: ALL[k]()
            except Exception: import traceback; traceback.print_exc()
