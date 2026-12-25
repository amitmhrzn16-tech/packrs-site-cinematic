from kit import *
def services():
    start('services', sky='#d9efff')
    ground(44, '#e6dfc9', fade=(.5, .98), px=1024, at=(0, 2))
    use('packrs_hq_lo', (0, 8.5, 0), 0, .46, cut=2)
    group('van', (-5.2, -1.2, 0), rot=-28); use('van_packrs', (-5.2, -1.2, 0), -28, 1.12, 'van', tris=5200, cut=.45)
    group('truck', (5.6, .4, 0), rot=34); use('truck', (5.6, .4, 0), 34, .92, 'truck', tris=6200)
    group('scooter', (.2, -3.4, 0), rot=-14); rider((.2, -3.4, 0), -14, 'scooter')
    for i, (x, y, z, s, k, t) in enumerate(((-1.6, 1.2, 0, .85, 0, 8), (-.6, 1.5, 0, .8, 1, -10), (.45, 1.25, 0, .9, 2, 6), (-1.15, 1.3, .62, .7, 3, 20), (0, 1.4, .64, .75, 0, -14))): group('p%d' % i, (x, y, z)); parcel((x, y, z), s, 'p%d' % i, t, k)
    for p, s in (((-9.5, 4, 0), 2), ((-8.2, 8, 0), 2.4), ((9.4, 5.4, 0), 2.2), ((8, 9.6, 0), 2.6), ((-7.4, 3, 0), 1.3)): tree(p, s)
    camera((9, -22, 8.8), (.2, 1.9, 2.7), 31); finish(hide=('van', 'truck', 'scooter', 'p0', 'p1', 'p2', 'p3', 'p4'))
def sameday():
    start('same-day-delivery', sky='#ffe9cf', sun='#ffd9a0', elev=36, azim=-50)
    L = 64; group('street'); group('rider', (0, 0, 0))
    box((L, 7.4, .2), (0, 0, -.1), mat('road', '#55606e', .95), 'street', cut=3); box((L, 3.2, .34), (0, 5.2, -.03), mat('walk', '#c9b69c', .95), 'street', cut=3); box((L, 3, .34), (0, -5.1, -.03), mat('walk', '#c9b69c'), 'street', cut=3); box((L, 9, .3), (0, 11.2, -.02), mat('walk', '#c9b69c'), 'street', cut=3)
    for i in range(16): box((1.9, .16, .012), (-L / 2 + 2 + i * 4, 0, .006), mat('line', '#fff8e6', .8), 'street')
    x = -L / 2
    for n, w, s in (('h3', 6.2, 1.05), ('boutique_a_lo', 7, .38), ('ghantaghar', 6.2, .42), ('cafe_a_lo', 7.6, .38), ('st_tree', 5, 1), ('pagoda2', 7.4, .7), ('h2', 6.4, 1.15), ('packrs_hq_lo', 8.6, .42), ('st_tree', 4.6, 1), ('h4', 5, .95)):
        c = x + w / 2; x += w
        if n == 'st_tree': tree((c - 1.1, 8, .1), 2.2, 'street'); tree((c + 1.2, 8.8, .1), 1.8, 'street')
        elif n[0] == 'h': house((c, 9, .12), s, 'street', floors=int(n[1]), wall={'2': '#e8c48a', '3': '#c8603f', '4': '#d98a6a'}[n[1]], w=4.6)
        else: use(n, (c, 9.4, .12), 0, s, 'street', cut=4, tris=None if n.endswith('_lo') else 2600, drop=('emis_rose',))
    for i in range(4): use('st_lamp_post', (-L / 2 + 5 + i * 16, 4.1, .12), 0, .8, 'street', tris=420)
    use('street_stall', (6, 5.2, .14), 0, 1, 'street', tris=1800); use('chiya_stall', (-21, 5.6, .14), 0, 1, 'street', tris=1500)
    rider((0, -.9, 0), 90, 'rider', tris=4200)
    camera((-6, -15.5, 4.6), (.6, 1.6, 2.5), 32); META['loop'] = L; finish(tex=256)
def cod():
    start('cash-on-delivery', sky='#d5f4ec', elev=44, azim=-42)
    ground(26, '#d8e5cf', fade=(.5, .98), px=768)
    house((1.7, 4.2, 0), 1.45, turn=0, wall='#c8603f', w=5.2); box((2.2, 1.2, .22), (1.7, 1.2, .11), mat('step', '#b9b2a6', .9), bevel=.03)
    use('st_person_4', (1.55, .55, .0), -68, 1.12, tris=5200, action='idle', frame=10)
    group('rider', (-1.25, .1, 0)); use('st_rider', (-1.25, .1, 0), 78, 1.12, 'rider', tris=5600, action='hand_over', frame=16)
    group('parcel', (-.25, .22, 1.15)); parcel((-.25, .22, 1.0), .46, 'parcel', 10, 1)
    group('scooter', (-3.9, 1, 0), rot=52); use('st_scooter', (-3.9, 1, 0), 52, 1.08, 'scooter', tris=5200)
    for i in range(5):
        group('note%d' % i, (.9 - .1 * i, -.3, 1.2 + .02 * i)); sign(.62, .3, (.9 - .1 * i, -.3, 1.2 + .02 * i), 'art/note.png', 'note%d' % i, (74, 0, -8 + 5 * i), 'note')
    for x, y, s in ((5.6, 3, 1.7), (-5.4, 4.6, 2.1), (-3, 6.4, 1.8)): tree((x, y, 0), s)
    for x in (.1, 3.3): cyl(.24, .4, (x, 1.35, .2), mat('pot', '#b5623c', .9), n=14, r2=.3); ball(.34, (x, 1.35, .62), mat('leaf0', '#4e9b4d', .9), n=12)
    camera((-3.6, -12.4, 3.6), (.1, .8, 1.9), 30); finish(hide=('parcel', 'note0', 'note1', 'note2', 'note3', 'note4'), tex=512)
def ecommerce():
    start('ecommerce-fulfillment', sky='#ffe3ea', azim=-30)
    ground(26, '#f3dcd6', fade=(.5, .98), px=768)
    slab(rrect(2.5, 5, .34), -.14, .14, mat('phone', '#1a2436', .35), 'static'); o = GROUPS['static']['obs'][-1]
    s = sign(2.26, 4.7, (0, 0, .152), 'art/shop.png', 'static', (0, 0, 0), 'shop', .4)
    M = Matrix.Translation((-3.4, 1.7, 2.55)) @ Euler((math.radians(82), 0, math.radians(38))).to_matrix().to_4x4()
    for q in (o, s): q.data.transform(M)
    META['screen'] = yup((-3.4, 1.7, 2.3))
    box((7.4, 1.25, .16), (.9, -.6, .86), mat('belt', '#39424f', .8), cut=.5, bevel=.03)
    for y in (-1.27, .07): box((7.5, .1, .28), (.9, y, .86), mat('rail', '#ffcf14', .5), bevel=.02)
    for x in (-2.2, .9, 4): box((.14, 1.3, .8), (x, -.6, .4), mat('leg', '#6d7888', .6))
    for i in range(5): group('p%d' % i, (-2.4 + i * 1.5, -.6, .95)); parcel((-2.4 + i * 1.5, -.6, .95), .62 + .08 * (i % 3), 'p%d' % i, 6 * (i % 3) - 6, (3, 1, 0, 2, 0)[i])
    group('van', (7.3, 1, 0), rot=68); use('van_packrs', (7.3, 1, 0), 68, 1.2, 'van', tris=5200, cut=.45)
    use('st_person_6', (.8, 1.1, 0), -8, 1.1, tris=4200, action='idle', frame=12)
    camera((-.2, -20, 6.6), (1.9, .3, 2.1), 32); finish(hide=('van',))
def pickup():
    start('door-to-door-pickup', sky='#e3f3d8', azim=-48)
    ground(28, '#a9cf86', fade=(.52, .98), px=1024)
    slab([(-14, -3.4), (14, -3.4), (14, -.8), (-14, -.8)], 0, .02, mat('lane', '#8a8f96', .95), cut=1); slab([(.7, -.9), (2.3, -.9), (2.1, 2.4), (.9, 2.4)], 0, .03, mat('path', '#dbc9a6', .95), cut=.6)
    house((1.5, 4.4, 0), 1.25, w=5, wall='#e8c48a', roof='#9a4a34'); box((1.8, 1, .2), (1.5, 1.9, .1), mat('step', '#b9b2a6', .9))
    house((-6, 7, 0), 1.05, turn=12, wall='#c8603f'); house((7.6, 7.4, 0), 1.0, turn=-14, wall='#d98a6a', floors=3)
    for i, (x, k, s) in enumerate(((1.05, 0, .6), (1.8, 1, .52), (1.35, 2, .48))): z = .2 if i < 2 else .2 + .6 * .7; group('p%d' % i, (x, 1.75, z)); parcel((x, 1.75, z), s, 'p%d' % i, 8 - 12 * i, k)
    use('st_person_5', (2.75, 1.5, 0), 10, 1.05, tris=4800, action='idle', frame=20)
    group('scooter', (-1.9, -1.9, 0), rot=90); rider((-1.9, -1.9, 0), 90, 'scooter', tris=4200)
    group('pin', (1.5, 3.2, 6.7)); pin((1.5, 3.2, 6.7), 1.5, 'pin', '#e5383b')
    for x, y, s in ((-3, 4.6, 2.1), (-9.4, 3.6, 2), (5.2, 3.4, 1.7), (10, 3, 2.1), (-7, 2.6, 1.3)): tree((x, y, 0), s)
    for i in range(12): box((.1, .12, .62), (-8.6 + i * .7, 1.9, .31), mat('fence', '#fff6df', .8)); 
    box((8, .06, .1), (-4.75, 1.88, .46), mat('fence', '#fff6df', .8))
    camera((-6.4, -14, 6.6), (.4, 1.6, 2.3), 30); finish(hide=('scooter', 'pin', 'p0', 'p1', 'p2'))
def valley():
    start('intra-valley-transport', sky='#e2ecff', azim=-40)
    import random; R = random.Random(4)
    ground(46, '#cfe0d2', fade=(.36, .9), px=512, z=-1.3)
    def top(x, y): r = math.hypot(x, y); return max(0, (r - 8.6)) ** 1.5 * .42 * (.6 + .4 * math.sin(math.atan2(y, x) * 5 + 1)) * (1 if y > -2 else max(0, 1 - (-2 - y) / 4))
    N = 72; rings = [0, 2, 4, 5.4, 6.4, 7.6, 8.6, 9.6, 10.6, 11.4, 12]; v = [(0, 0, 0)]; f = []
    for r in rings[1:]:
        for i in range(N): a = 2 * math.pi * i / N; x, y = r * math.cos(a), r * math.sin(a); v.append((x, y, top(x, y)))
    f += [(0, 1 + i, 1 + (i + 1) % N) for i in range(N)]
    for k in range(len(rings) - 2): b = 1 + k * N; f += [(b + i, b + N + i, b + N + (i + 1) % N, b + (i + 1) % N) for i in range(N)]
    mesh(v, f, mat('grass', '#8fc06f', .95), smooth=True); b = 1 + (len(rings) - 2) * N; e = [(v[b + i][0] * .985, v[b + i][1] * .985, -1.3) for i in range(N)]; mesh([v[b + i] for i in range(N)] + e, [(i, N + i, N + (i + 1) % N, (i + 1) % N) for i in range(N)], mat('soil', '#a9764c', .95))
    def ring(r0, r1, z, m): P = [(r * math.cos(2 * math.pi * i / 96), r * math.sin(2 * math.pi * i / 96), z) for r in (r0, r1) for i in range(96)]; mesh(P, [(i, 96 + i, 96 + (i + 1) % 96, (i + 1) % 96) for i in range(96)], m)
    ring(5.55, 7.45, .02, mat('ringroad', '#626b77', .95)); ring(6.46, 6.54, .03, mat('line', '#fff8e6'))
    use('dharahara.s', (-1.9, 1.6, 0), 0, .075, tris=2600); use('pagoda2', (2.4, 1.4, 0), 10, .34, tris=4200); use('shikhara', (.2, -2.2, 0), 0, .23, tris=2600); use('boudha_lo', (-.6, 9.2, .1), 0, .045); use('pagoda3', (9.2, 3.4, .2), -30, .26, tris=3600)
    for x, y, s, t in ((-3.4, -.6, .42, 20), (3.3, -1.6, .42, -20), (-2.6, -2.8, .38, 8), (.6, 3.7, .4, 0), (-9, .8, .5, 70), (-8.6, -2.4, .44, 80), (8.9, -1.6, .46, -80)): house((x, y, top(x, y)), s, turn=t, wall=R.choice(('#c8603f', '#e8c48a', '#d98a6a')))
    for i in range(16): a = R.uniform(.2, 2.9); r = R.uniform(9.2, 11); x, y = r * math.cos(a), r * math.sin(a); tree((x, y, top(x, y) - .05), R.uniform(.7, 1.1), kind=R.randint(0, 1), seed=i + 1)
    for x, y in ((-1, -4.4), (3.9, .2), (-4.4, 1.9), (1.8, -3.8)): tree((x, y, 0), .7)
    group('van', (6.5, 0, 0)); use('van_packrs', (6.5, 0, .03), 180, .62, 'van', tris=4200); group('truck', (-6.5, 0, 0)); use('truck', (-6.5, 0, .03), 0, .42, 'truck', tris=4600); group('scooter', (0, -6.5, 0)); use('st_scooter', (0, -6.5, .03), 90, .85, 'scooter', tris=2400, drop=('stand',)); use('st_rider', (0, -6.5, .03), 90, .85, 'scooter', tris=2600, action='ride', frame=1)
    META['ring'] = 6.5; camera((0, -27.5, 15.5), (0, .2, .1), 32); finish(hide=('van', 'truck', 'scooter'), tex=256)
ALL = dict(services=services, sameday=sameday, cod=cod, ecommerce=ecommerce, pickup=pickup, valley=valley)
if __name__ == '__main__':
    for k in sys.argv[1:]:
        if k in ALL: ALL[k]()
