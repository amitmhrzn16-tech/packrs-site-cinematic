from kit import *
from places import terrain, noise, SNOW, GREEN
import random
def morning():
    """Front page, first scene: a Kathmandu street at first light, the rider coming towards you."""
    start('home-1', sky='#cfe9ff', sun='#ffe0b0', sunp=2.5, elev=34, azim=-62)
    box((6.4, 64, .2), (0, 18, -.1), mat('road', '#66707c', .95), cut=3)
    for s in (1, -1): box((3, 64, .34), (s * 4.7, 18, -.02), mat('walk', '#d3bf9f', .95), cut=3); box((12, 64, .3), (s * 12, 18, -.03), mat('walk', '#d3bf9f', .95), cut=6)
    for i in range(16): box((.16, 1.9, .012), (0, -10 + i * 4, .006), mat('line', '#fff8e6', .8))
    L = [('packrs_hq_lo', -11.4, 13, 90, .5), ('h3', -8.6, 3.6, 74, 1.1), ('cafe_a_lo', -11.6, 25, 90, .46), ('h2', -8.7, 35, 90, 1.15), ('h4', 8.6, 8.5, -80, 1.05), ('boutique_a_lo', 11.4, 18.5, -90, .46), ('h2', 8.8, 28.5, -90, 1.2), ('h3', 8.8, 38, -90, 1.1)]
    for n, x, y, t, s in L:
        if n[0] == 'h': house((x, y, .1), s, turn=t, floors=int(n[1]), wall={'2': '#e8c48a', '3': '#c8603f', '4': '#e3a58a'}[n[1]], w=5)
        else: use(n, (x, y, .1), t, s, cut=4, drop=('emis_rose',))
    use('pagoda2', (7.4, -.6, .14), -62, .52, tris=3000); use('dharahara.s', (3.4, 58, 0), 0, .3, tris=2400)
    for x, y in ((-5.2, 8), (-5.2, 20), (5.2, 14), (5.2, 25)): use('st_lamp_post', (x, y, .14), 90, .85, tris=420)
    use('street_stall', (-4.8, 1.2, .14), 78, 1, tris=1600); use('st_person_2', (-4.2, 5.6, .14), 40, 1.05, tris=2600, action='walk', frame=8); use('st_person_4', (4.6, 5.4, .14), -20, 1.05, tris=2600, action='walk', frame=20)
    for x, y, s in ((-5.4, 14, 1.6), (5.4, 20, 1.7), (-5.4, 30, 1.8), (5.4, 33, 1.7)): tree((x, y, .1), s)
    for i, y in enumerate((9.5, 22)): flags((-6.4, y, 6.6), (6.4, y + 1.5, 6.4), 17, .55, .36)
    def m(x, y): return 3 + 9 * max(0, 1 - abs(((x + 60) % 24) - 12) / 12) ** 1.25 + 2.4 * noise.noise((x * .2, y * .15, 7))
    terrain(m, -60, 60, 82, 98, 3.6, lambda x, y, z, s: SNOW if z > 7 else ('far', '#9fb3cf', .95), seed=9)
    group('scooter', (.9, -4.4, 0)); rider((.9, -4.4, 0), 0, 'scooter', tris=5200)
    group('taxi', (-1.6, 15, 0)); use('taxi', (-1.6, 15, .02), 180, 1, 'taxi', tris=2400)
    for i, (x, y, z, s) in enumerate(((-16, 60, 19, 3.4), (17, 64, 22, 3))): group('cloud%d' % i, (x, y, z)); cloud((x, y, z), s, 'cloud%d' % i)
    camera((-2.1, -13.2, 2.5), (.45, 2, 1.95), 38); finish(px=(1100, 880), hide=('scooter', 'taxi', 'cloud0', 'cloud1'), tex=256)
def rush():
    """Second scene: the ring road at rush hour. The rider goes through it all."""
    start('home-2', sky='#ffd9a6', sun='#ffb765', sunp=2.5, elev=24, azim=-58)
    L = 48; group('street'); W = 15
    box((L, W, .2), (0, 0, -.1), mat('road', '#5d6470', .95), 'street', cut=4)
    for y in (-3.7, 0, 3.7):
        for i in range(12): box((2, .15 if y else .2, .012), (-L / 2 + 2 + i * 4, y, .006), mat('line', '#fff3d8' if y else '#ffcf14', .8), 'street')
    box((L, 11, .4), (0, 13, 0), mat('walk', '#caa97c', .95), 'street', cut=6); box((L, 18, .4), (0, -16.5, 0), mat('walk', '#caa97c', .95), 'street', cut=6)
    x = -L / 2
    for n, w, s, t in (('h3', 7, 1.15, 0), ('cafe_a_lo', 9.4, .46, 0), ('tree', 4.6, 2.2, 0), ('ghantaghar', 5.6, .42, 0), ('h2', 7, 1.2, 0), ('h4', 6.4, 1.05, 0), ('tree', 5, 2.4, 0)):
        c = x + w / 2; x += w
        if n[0] == 'h': house((c, 13, .2), s, 'street', floors=int(n[1]), wall={'2': '#e8c48a', '3': '#c8603f', '4': '#e3a58a'}[n[1]], w=5)
        elif n == 'tree': tree((c, 11.4, .1), s, 'street')
        elif n == 'ghantaghar': use(n, (c, 12, .2), 0, s, 'street', cut=4, tris=2400)
        else: use(n, (c, 14, .2), 0, s, 'street', cut=4)
    for i in range(3): use('st_electric_pole', (-L / 2 + 8 + i * 16, 8.6, .2), 90, .85, 'street', tris=700)
    # Same way as the rider (+x): the two near lanes. The other way: the far lanes.
    for n, m, x, y, t, k in (('bus', 'bus', 4.4, -1.9, 90, 3600), ('taxi', 'taxi', -5.2, -1.9, 90, 2400), ('van', 'van_packrs', -1.4, 1.85, -90, 2600), ('tempo', 'tempo', 8.5, 1.85, -90, 2200), ('truck', 'truck', 3.5, 5.6, -90, 3400), ('micro', 'microbus', -8.6, 5.6, -90, 2200)): group(n, (x, y, 0)); use(m, (x, y, .02), t, 1, n, tris=k)
    group('scooter', (-.6, -5.3, 0)); rider((-.6, -5.3, 0), 90, 'scooter', tris=4600)
    META['loop'] = L; camera((5.2, -16.6, 5.3), (-.5, -.9, 1.7), 34); finish(hide=('scooter', 'bus', 'taxi', 'van', 'tempo', 'truck', 'micro'), tex=256)
def door():
    """Last scene: the parcel arrives, in the evening, at a lit door."""
    start('home-5', sky='#6d86cf', skyp=.32, sun='#9db4ff', sunp=.42, elev=48, azim=-30)
    ground(30, '#4a5f74', fade=(.5, .98), px=768, at=(0, 1)); house((1.9, 4.2, 0), 1.45, wall='#c8603f', w=5.2, lit=True); box((2.4, 1.2, .22), (1.9, 1.2, .11), mat('step', '#b9b2a6', .9), bevel=.03)
    house((-8, 9, 0), 1.2, turn=20, wall='#d98a6a', lit=True); house((10.6, 9, 0), 1.2, turn=-16, wall='#e8c48a', lit=True)
    use('st_person_5', (1.75, .5, 0), -64, 1.12, tris=5200, action='idle', frame=10); group('rider', (-1.1, .1, 0)); use('st_rider', (-1.1, .1, 0), 78, 1.12, 'rider', tris=5600, action='hand_over', frame=16)
    group('parcel', (-.1, .22, 1.15)); parcel((-.1, .22, 1.0), .46, 'parcel', 10, 1); use('st_scooter', (-3.8, .8, 0), 60, 1.08, tris=4600)
    for x in (.25, 3.55): box((.24, .24, .44), (x, 1.62, 2.55), mat('lantern', '#ffd98c', .5, emit=6)); lamp((x, 1.0, 2.5), '#ffca78', 95, .25)
    lamp((-2.6, -2.6, 3.2), '#ffd9a0', 70, .6)
    for x, y, s in ((6.6, 3.4, 1.9), (-5.2, 4.4, 2.2), (-3, 6.6, 1.9)): tree((x, y, 0), s)
    for x in (.2, 3.6): cyl(.24, .4, (x, 1.15, .2), mat('pot', '#b5623c', .9), n=14, r2=.3); ball(.34, (x, 1.15, .62), mat('leaf0', '#4e9b4d', .9), n=12)
    flags((-3.6, 3.4, 4.6), (1.2, 1.9, 4.5), 10, .3, .26)
    camera((-3.4, -12.6, 3.3), (.2, .8, 1.95), 30); finish(hide=('parcel',), tex=512)
ALL = dict(morning=morning, rush=rush, door=door)
if __name__ == '__main__':
    for k in sys.argv[1:]:
        if k in ALL:
            try: ALL[k]()
            except Exception: import traceback; traceback.print_exc()
