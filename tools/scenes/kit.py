"""Builds one website scene in Blender: puts models together, bakes the light into the
vertices, and writes a small .glb plus a still picture of the same view."""
import re, bpy, bmesh, sys, os, math, io, json, struct, contextlib, time
import numpy as np
from mathutils import Vector, Matrix, Euler, Quaternion
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
LIB = os.environ.get('PACKRS_MODELS', '../models') + '/'; OUT = os.environ.get('SCENES_OUT', '../../public/scenes') + '/'; os.makedirs(OUT, exist_ok=True)
FAST = '--fast' in sys.argv
quiet = lambda: contextlib.redirect_stdout(io.StringIO())
S = None; GROUPS = {}; GROUNDS = []; META = {}; T0 = time.time()

def lin(h):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return tuple((x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4) for x in c)

def start(name, sky='#dff1ff', skyp=.62, sun='#fff1d6', sunp=2.3, elev=48, azim=-35, soft=4):
    global S
    bpy.ops.wm.read_factory_settings(use_empty=True)
    S = bpy.context.scene; S.render.engine = 'CYCLES'; S.cycles.use_denoising = True
    S.render.threads_mode = 'FIXED'; S.render.threads = 4 if '--all' in sys.argv else 2
    S.view_settings.view_transform = 'Standard'
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; b = w.node_tree.nodes['Background']; b.inputs[0].default_value = (*lin(sky), 1); b.inputs[1].default_value = skyp
    l = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); l.data.energy = sunp; l.data.color = lin(sun); l.data.angle = math.radians(soft)
    l.rotation_euler = Euler((math.radians(90 - elev), 0, math.radians(azim))); S.collection.objects.link(l)
    GROUPS.clear(); GROUNDS.clear(); META.clear(); META['name'] = name; group('static')

def lamp(at, color='#ffd28a', power=200, size=.4):
    l = bpy.data.objects.new('p', bpy.data.lights.new('p', 'POINT')); l.data.energy = power; l.data.color = lin(color); l.data.shadow_soft_size = size; l.location = at; S.collection.objects.link(l)

def group(name, pivot=(0, 0, 0), parent=None, rot=0):
    """A part that moves on its own. The pivot is in world space; rot turns the part's own axes."""
    GROUPS[name] = dict(pivot=Vector(pivot), rot=rot, parent=parent, obs=[]); return name

_mats = {}
def mat(name, color='#ffffff', rough=.7, metal=0, emit=0, img=None):
    k = (name, S.name_full, id(S)); m = bpy.data.materials.get('k_' + name)
    if m: return m
    m = bpy.data.materials.new('k_' + name); m.use_nodes = True; p = m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = (*lin(color), 1); p.inputs['Roughness'].default_value = rough; p.inputs['Metallic'].default_value = metal
    if emit: p.inputs['Emission Color'].default_value = (*lin(color), 1); p.inputs['Emission Strength'].default_value = emit
    if img:
        t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = img; m.node_tree.links.new(t.outputs[0], p.inputs['Base Color'])
    return m

def _tidy_materials(paint, unlit):
    for m in bpy.data.materials:
        if not m.use_nodes or m.name.startswith('k_') or m.get('tidy'): continue
        m['tidy'] = 1; p = next((n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'), None)
        if not p: continue
        n = m.name.split('_lo_')[-1]
        for l in list(m.node_tree.links):
            if l.to_node == p and l.to_socket.name in ('Alpha', 'Normal', 'Metallic', 'Roughness'): m.node_tree.links.remove(l)
        base = p.inputs['Base Color']
        if base.is_linked:   # keep the picture, drop whatever else the game mixed in
            s = base.links[0].from_node; seen = 0
            while s.type != 'TEX_IMAGE' and seen < 6:
                nx = next((i.links[0].from_node for i in s.inputs if i.is_linked), None); seen += 1
                if nx is None: break
                s = nx
            if s.type == 'TEX_IMAGE': m.node_tree.links.new(s.outputs[0], base)
            else:
                q = [base.links[0].from_node]; col = None; hop = 0
                while q and col is None and hop < 12:
                    nd = q.pop(0); hop += 1
                    if nd.type == 'RGB': col = nd.outputs[0].default_value[:]
                    for i in nd.inputs:
                        if i.is_linked: q.append(i.links[0].from_node)
                        elif col is None and i.type == 'RGBA' and i.enabled: col = i.default_value[:]
                m.node_tree.links.remove(base.links[0])
                if col: base.default_value = (*col[:3], 1)
        if 'glass' in n:
            base.default_value = (*lin('#3d5f7c'), 1); p.inputs['Roughness'].default_value = .12; p.inputs['Metallic'].default_value = .2
            if base.is_linked: m.node_tree.links.remove(base.links[0])
        p.inputs['Alpha'].default_value = 1
        p.inputs['Roughness'].default_value = max(.28, p.inputs['Roughness'].default_value)
        p.inputs['Metallic'].default_value *= .55
        if 'Coat Weight' in p.inputs: p.inputs['Coat Weight'].default_value *= .3
        if 'emis' in n and unlit is not None: p.inputs['Emission Strength'].default_value = unlit
    for k, (c, r) in (paint or {}).items():
        for m in bpy.data.materials:
            if k in m.name and not m.get('paint'):
                p = next((n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'), None)
                if p:
                    for l in list(p.inputs['Base Color'].links): m.node_tree.links.remove(l)
                    p.inputs['Base Color'].default_value = (*lin(c), 1); m['paint'] = 1
                    if r is not None: p.inputs['Roughness'].default_value = r

def _reduce(o, tris):
    me = o.data; bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4); bm.to_mesh(me); bm.free()
    n = sum(len(p.vertices) - 2 for p in me.polygons)
    if tris and n > tris:
        d = o.modifiers.new('d', 'DECIMATE'); d.ratio = tris / n; d.use_collapse_triangulate = True
    _apply(o)

def _apply(o):
    dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg), depsgraph=dg); o.modifiers.clear(); o.data = me

def _place(o, M, g):
    me = o.data.copy() if o.data.users > 1 else o.data; me.transform(M)
    if M.determinant() < 0: me.flip_normals()
    n = bpy.data.objects.new(g, me); S.collection.objects.link(n); GROUPS[g]['obs'].append(n); return n

def use(model, at=(0, 0, 0), turn=0, scale=1, g='static', tris=None, drop=(), only=None, action=None, frame=0, paint=None, split=None, cut=0, unlit=0, tilt=(0, 0)):
    """Brings in a model from the Packrs game. split: {part: group}. cut: longest edge, so light has places to land."""
    before = set(bpy.data.objects)
    with quiet(): bpy.ops.import_scene.gltf(filepath=LIB + model + '.glb')
    new = [o for o in bpy.data.objects if o not in before]
    arm = next((o for o in new if o.type == 'ARMATURE'), None)
    if arm and action:
        a = next(x for x in bpy.data.actions if x.name == action or x.name.startswith(action + '_') or x.name.startswith(action + '.')); arm.animation_data_create(); ad = arm.animation_data
        for t in list(ad.nla_tracks): ad.nla_tracks.remove(t)
        ad.action = a
        if hasattr(ad, 'action_slot') and a.slots: ad.action_slot = a.slots[0]
        S.frame_set(int(frame))
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get()
    M = Matrix.Translation(at) @ Matrix.Rotation(math.radians(turn), 4, 'Z') @ Matrix.Rotation(math.radians(tilt[0]), 4, 'X') @ Matrix.Rotation(math.radians(tilt[1]), 4, 'Y') @ Matrix.Diagonal((scale, scale, scale, 1))
    _tidy_materials(paint, unlit)
    parts = [o for o in new if o.type == 'MESH' and 'Icosphere' not in o.name and not any(o.name.startswith(d) for d in drop) and (only is None or any(o.name.startswith(d) for d in only))]
    tot = sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in parts); made = []
    for o in parts:
        me = bpy.data.meshes.new_from_object(o.evaluated_get(dg), depsgraph=dg); W = o.matrix_world.copy()
        t = bpy.data.objects.new('t', me); S.collection.objects.link(t); n = sum(len(p.vertices) - 2 for p in me.polygons)
        for a in list(me.color_attributes): me.color_attributes.remove(a)
        _reduce(t, max(24, int(tris * n / tot)) if tris else None)
        tg = next((v for k, v in (split or {}).items() if o.name.startswith(k)), g)
        r = _place(t, M @ W, tg); bpy.data.objects.remove(t)
        if cut: _cut(r, cut)
        made.append(r)
    for o in new: bpy.data.objects.remove(o, do_unlink=True)
    return made

def _cut(o, L):
    bm = bmesh.new(); bm.from_mesh(o.data)
    for _ in range(5):
        e = [e for e in bm.edges if e.calc_length() > L]
        if not e: break
        bmesh.ops.subdivide_edges(bm, edges=e, cuts=1, use_grid_fill=True)
    bmesh.ops.triangulate(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free()

def mesh(verts, faces, m, g='static', smooth=False, cut=0, uv=None):
    me = bpy.data.meshes.new('m'); me.from_pydata([tuple(v) for v in verts], [], faces); me.update()
    if smooth: me.shade_smooth()
    me.materials.append(m); o = bpy.data.objects.new(g, me); S.collection.objects.link(o); GROUPS[g]['obs'].append(o)
    if cut: _cut(o, cut)
    return o

def _bm(fn, m, g, M, smooth, bevel, cut):
    bm = bmesh.new(); fn(bm)
    if bevel: bmesh.ops.bevel(bm, geom=list(bm.edges), offset=bevel, segments=2, affect='EDGES', profile=.6)
    me = bpy.data.meshes.new('m'); bm.to_mesh(me); bm.free(); me.transform(M)
    if smooth: me.shade_smooth()
    me.materials.append(m); o = bpy.data.objects.new(g, me); S.collection.objects.link(o); GROUPS[g]['obs'].append(o)
    if cut: _cut(o, cut)
    return o
def _M(at, rot, size): return Matrix.Translation(at) @ Euler([math.radians(r) for r in rot]).to_matrix().to_4x4() @ Matrix.Diagonal((*size, 1))
def box(size, at, m, g='static', rot=(0, 0, 0), bevel=0, cut=0):
    def f(bm): bmesh.ops.create_cube(bm, size=1); [setattr(v, 'co', Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2]))) for v in bm.verts]
    return _bm(f, m, g, _M(at, rot, (1, 1, 1)), False, bevel, cut)
def cyl(r, h, at, m, g='static', rot=(0, 0, 0), n=24, r2=None, smooth=True, bevel=0, cut=0):
    return _bm(lambda bm: bmesh.ops.create_cone(bm, cap_ends=True, segments=n, radius1=r, radius2=r if r2 is None else r2, depth=h), m, g, _M(at, rot, (1, 1, 1)), smooth, bevel, cut)
def ball(r, at, m, g='static', n=20, size=(1, 1, 1), rot=(0, 0, 0)):
    return _bm(lambda bm: bmesh.ops.create_uvsphere(bm, u_segments=n, v_segments=n // 2, radius=r), m, g, _M(at, rot, size), True, 0, 0)
def torus(R, r, at, m, g='static', rot=(0, 0, 0), n=32, k=10):
    v = []; f = []
    for i in range(n):
        a = 2 * math.pi * i / n
        for j in range(k): b = 2 * math.pi * j / k; v.append(((R + r * math.cos(b)) * math.cos(a), (R + r * math.cos(b)) * math.sin(a), r * math.sin(b)))
    for i in range(n):
        for j in range(k): f.append((i * k + j, ((i + 1) % n) * k + j, ((i + 1) % n) * k + (j + 1) % k, i * k + (j + 1) % k))
    M = _M(at, rot, (1, 1, 1)); return mesh([M @ Vector(x) for x in v], f, m, g, True)
def slab(poly, z0, z1, m, g='static', cut=0, bevel=0):
    """A flat piece with the outline poly, between two heights."""
    def f(bm):
        vs = [bm.verts.new((x, y, z0)) for x, y in poly]; face = bm.faces.new(vs); r = bmesh.ops.extrude_face_region(bm, geom=[face]); bmesh.ops.translate(bm, verts=[v for v in r['geom'] if isinstance(v, bmesh.types.BMVert)], vec=(0, 0, z1 - z0)); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bmesh.ops.triangulate(bm, faces=[x for x in bm.faces if len(x.verts) > 4])
    return _bm(f, m, g, Matrix(), False, bevel, cut)
def rrect(w, d, r, n=6, cx=0, cy=0):
    p = []
    for i, (sx, sy) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1))):
        for k in range(n + 1): a = math.pi / 2 * (i + k / n); p.append((cx + sx * (w / 2 - r) + r * math.cos(a), cy + sy * (d / 2 - r) + r * math.sin(a)))
    return p
def tube(points, r, m, g='static', n=8, close=False):
    P = [Vector(p) for p in points]; v = []; f = []; up = Vector((0, 0, 1)); N = len(P)
    for i, p in enumerate(P):
        d = (P[(i + 1) % N] - P[i - 1]) if close else (P[min(i + 1, N - 1)] - P[max(i - 1, 0)]); d.normalize(); a = d.cross(up) if abs(d.z) < .95 else d.cross(Vector((1, 0, 0))); a.normalize(); b = d.cross(a)
        for k in range(n): t = 2 * math.pi * k / n; v.append(p + a * r * math.cos(t) + b * r * math.sin(t))
    for i in range(N if close else N - 1):
        for k in range(n): f.append((i * n + k, ((i + 1) % N) * n + k, ((i + 1) % N) * n + (k + 1) % n, i * n + (k + 1) % n))
    return mesh(v, f, m, g, True)
_imgs = {}
def art(path, name=None):
    return bpy.data.images.load(path, check_existing=True)
def sign(w, h, at, img, g='static', rot=(90, 0, 0), name=None, rough=.6, emit=0):
    """A flat board with a picture on it, facing -Y before rot."""
    m = mat('img_' + (name or os.path.basename(img)), '#ffffff', rough, img=art(img)); M = _M(at, rot, (1, 1, 1))
    o = mesh([M @ Vector(p) for p in ((-w/2, -h/2, 0), (w/2, -h/2, 0), (w/2, h/2, 0), (-w/2, h/2, 0))], [(0, 1, 2, 3)], m, g)
    u = o.data.uv_layers.new(name='UVMap')
    for l, c in zip(o.data.loops, ((0, 0), (1, 0), (1, 1), (0, 1))): u.data[l.index].uv = c
    return o
def parcel(at, size=.4, g='static', turn=0, kind=0, tape=True):
    """A Packrs parcel. kind: 0 card, 1 yellow, 2 teal, 3 white"""
    a = [size * k for k in ((1, .8, .7), (.8, .8, .8), (1.2, .8, .45), (.9, .6, .6))[kind % 4]]
    c = ('#c98f52', '#ffcf14', '#12a99b', '#f4efe3')[kind % 4]; z = at[2] + a[2] / 2
    box(a, (at[0], at[1], z), mat('card%d' % (kind % 4), c, .75), g, (0, 0, turn), bevel=size * .02)
    if tape:
        R = Matrix.Rotation(math.radians(turn), 4, 'Z')
        box((a[0] * 1.006, a[1] * .16, a[2] * 1.006), (at[0], at[1], z), mat('tape', '#fff3c4' if kind % 4 != 3 else '#ffd91a', .4), g, (0, 0, turn))
        v = R @ Vector((-a[0] * .22, a[1] * -.24, 0)); box((a[0] * .3, a[1] * .26, .006 * size), (at[0] + v.x, at[1] + v.y, at[2] + a[2]), mat('label', '#ffffff', .5), g, (0, 0, turn))
    return a
def ground(size, color='#cfd8c4', fade=(.55, 1), px=512, z=0, at=(0, 0), extra=None):
    """The floor. Its light and shadows are baked into a picture that fades out at the rim."""
    w, d = size if isinstance(size, tuple) else (size, size); x, y = at
    m = bpy.data.materials.new('floor'); m.use_nodes = True; p = m.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value = (*lin(color), 1); p.inputs['Roughness'].default_value = .95
    me = bpy.data.meshes.new('floor'); me.from_pydata([(x-w/2, y-d/2, z), (x+w/2, y-d/2, z), (x+w/2, y+d/2, z), (x-w/2, y+d/2, z)], [], [(0, 1, 2, 3)]); u = me.uv_layers.new(name='UVMap')
    for i, c in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))): u.data[i].uv = c
    me.materials.append(m); o = bpy.data.objects.new('floor', me); S.collection.objects.link(o); GROUNDS.append(dict(o=o, m=m, fade=fade, px=px, w=w, d=d, z=z, at=at)); return m

def tone(x): # soft shoulder, so bright parts keep their colour
    x = np.maximum(x, 0); y = np.where(x < .7, x, .7 + .3 * (1 - np.exp(-(x - .7) / .3))); return np.where(y <= .0031308, y * 12.92, 1.055 * np.power(y, 1 / 2.4) - .055)

def _one(n): # the same picture brought in twice is kept once
    if not n: return n
    b = n.rsplit('.', 1)[0] if n[-4:-3] == '.' and n[-3:].isdigit() else n
    return b if b in bpy.data.images and tuple(bpy.data.images[b].size) == tuple(bpy.data.images[n].size) else n

def _join():
    out = []
    for g, d in GROUPS.items():
        byimg = {}
        for o in d['obs']:
            o.data.update()
            for sl in range(len(o.data.materials)):
                m = o.data.materials[sl]; im = None
                if m and m.use_nodes: im = _one( next((l.from_node.image.name for l in m.node_tree.links if l.from_node.type == 'TEX_IMAGE' and l.to_socket.name == 'Base Color'), None))
                fs = [p.index for p in o.data.polygons if p.material_index == sl]
                if fs: byimg.setdefault(im, []).append((o, sl, set(fs)))
        for im, L in byimg.items():
            bm = bmesh.new(); mats = []; uvl = bm.loops.layers.uv.new('UVMap')
            for o, sl, fs in L:
                m = o.data.materials[sl]
                if m not in mats: mats.append(m)
                mi = mats.index(m); src = o.data.uv_layers.active; vm = {}
                sm = {}
                for pi in fs:
                    p = o.data.polygons[pi]; vs = []
                    for v in p.vertices:
                        if v not in vm: vm[v] = bm.verts.new(o.data.vertices[v].co)
                        vs.append(vm[v])
                    try: f = bm.faces.new(vs)
                    except ValueError: continue
                    f.material_index = mi; f.smooth = p.use_smooth
                    if im and src:
                        for lp, li in zip(f.loops, p.loop_indices): lp[uvl].uv = src.data[li].uv
            bm.normal_update(); bmesh.ops.triangulate(bm, faces=bm.faces)
            # hard corners get their own points, so each side keeps its own light
            sharp = [e for e in bm.edges if len(e.link_faces) != 2 or not (e.link_faces[0].smooth and e.link_faces[1].smooth) and e.calc_face_angle(0) > .02 or e.calc_face_angle(0) > math.radians(38) or e.link_faces[0].material_index != e.link_faces[1].material_index]
            bmesh.ops.split_edges(bm, edges=sharp)
            if im: # and a point where two parts of a picture meet
                seams = [e for e in bm.edges if len(e.link_faces) == 2 and any((e.link_loops[0][uvl].uv - x[uvl].uv).length > 1e-4 for x in (e.link_loops[1].link_loop_next,))]
                bmesh.ops.split_edges(bm, edges=seams)
            me = bpy.data.meshes.new(g); bm.to_mesh(me); bm.free()
            for m in mats: me.materials.append(m)
            o = bpy.data.objects.new(f'{g}|{im or ""}', me); S.collection.objects.link(o); out.append(dict(o=o, g=g, img=im))
        for o in d['obs']: bpy.data.objects.remove(o, do_unlink=True)
        d['obs'] = []
    return out

def _face_out(parts):
    dg = bpy.context.evaluated_depsgraph_get(); bpy.context.view_layer.update()
    for p in parts:
        if not p['img']: continue
        bm = bmesh.new(); bm.from_mesh(p['o'].data); left = set(bm.faces); flip = []
        while left:
            isl = []; st = [left.pop()]
            while st:
                f = st.pop(); isl.append(f)
                for e in f.edges:
                    for q in e.link_faces:
                        if q in left: left.remove(q); st.append(q)
            if len(isl) > 60: continue
            v = 0
            for f in isl[:12]:
                c = f.calc_center_median(); n = f.normal
                a = S.ray_cast(dg, c + n * .004, n, distance=.6)[0]; b = S.ray_cast(dg, c - n * .004, -n, distance=.6)[0]; v += (1 if a and not b else -1 if b and not a else 0)
            if v > 0: flip += isl
            for f in isl:
                for x in f.verts: x.tag = True
        if flip: bmesh.ops.reverse_faces(bm, faces=flip)
        bm.normal_update()
        for x in bm.verts:
            if x.tag and x.link_faces: x.co += x.link_faces[0].normal * .003
        bm.to_mesh(p['o'].data); bm.free()

def camera(at, to, fov=30):
    c = bpy.data.objects.get('cam') or bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
    if c.name not in S.collection.objects: S.collection.objects.link(c)
    S.camera = c; c.location = at; d = Vector(to) - Vector(at); c.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler(); c.data.clip_end = 3000; c.data.sensor_fit = 'VERTICAL'; c.data.angle_y = math.radians(fov)
    META['cam'] = dict(at=yup(at), to=yup(to), fov=fov)
def yup(v): return [round(v[0], 4), round(v[2], 4), round(-v[1], 4)]

def finish(px=(1100, 880), samples=110, hide=(), poster=True, tex=512, near=.14, unseen=()):
    """hide: groups that should leave no shadow on the floor, because they move away."""
    parts = _join(); _face_out(parts); n = META['name']; S.cycles.samples = 24 if FAST else samples; S.cycles.use_denoising = False
    S.render.bake.use_pass_direct = S.render.bake.use_pass_indirect = True; S.render.bake.view_from = 'ACTIVE_CAMERA'; S.render.bake.margin = 2
    def bake(obs, **k):
        for o in S.objects: o.select_set(False)
        for o in obs: o.select_set(True)
        bpy.context.view_layer.objects.active = obs[0]
        with quiet(): bpy.ops.object.bake(type='COMBINED', **k)
    plain = [p['o'] for p in parts if not p['img']]; pics = [p['o'] for p in parts if p['img']]
    if poster:
        S.render.film_transparent = True; S.render.resolution_x, S.render.resolution_y = px; S.cycles.samples = 24 if FAST else 56; S.cycles.use_denoising = True
        ramps = []
        for g in GROUNDS:
            m = g['m']; nt = m.node_tree; b = nt.nodes['Principled BSDF']; tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeVectorMath'); mp.operation = 'SUBTRACT'; mp.inputs[1].default_value = (.5, .5, 0); ln = nt.nodes.new('ShaderNodeVectorMath'); ln.operation = 'LENGTH'; mr = nt.nodes.new('ShaderNodeMapRange'); mr.interpolation_type = 'SMOOTHSTEP'; mr.inputs[1].default_value = g['fade'][0] / 2; mr.inputs[2].default_value = g['fade'][1] / 2; mr.inputs[3].default_value = 1; mr.inputs[4].default_value = 0
            nt.links.new(tc.outputs['UV'], mp.inputs[0]); nt.links.new(mp.outputs[0], ln.inputs[0]); nt.links.new(ln.outputs['Value'], mr.inputs[0]); nt.links.new(mr.outputs[0], b.inputs['Alpha']); ramps.append((nt, [tc, mp, ln, mr]))
        S.render.image_settings.file_format = 'OPEN_EXR'; S.render.image_settings.color_mode = 'RGBA'; S.render.image_settings.color_depth = '16'; S.render.filepath = '/tmp/' + n + '.exr'
        for p in parts: p['o'].hide_render = p['g'] in unseen
        with quiet(): bpy.ops.render.render(write_still=True)
        for p in parts: p['o'].hide_render = False
        from PIL import Image
        im = bpy.data.images.load('/tmp/' + n + '.exr'); W, H = im.size; a = np.array(im.pixels[:], np.float32).reshape(H, W, 4)[::-1]; al = a[..., 3:].clip(0, 1); a = np.dstack([tone(a[..., :3] / np.maximum(al, 1e-3) if im.alpha_mode == 'PREMUL' else a[..., :3]), al]); Image.fromarray((a * 255 + .5).clip(0, 255).astype(np.uint8), 'RGBA').save('/tmp/' + n + '.png'); bpy.data.images.remove(im)
        for nt, ns in ramps:
            for x in ns: nt.nodes.remove(x)
            nt.nodes['Principled BSDF'].inputs['Alpha'].default_value = 1
        S.cycles.samples = 24 if FAST else samples; S.cycles.use_denoising = False
    print(n, 'still', round(time.time() - T0, 1), flush=True)
    away = lambda p: p['g'] in hide or GROUPS[p['g']]['parent'] in hide
    def both(img, k): # what drives off leaves no shadow behind
        still_ = [p for p in parts if bool(p['img']) == img and not away(p)]; move = [p for p in parts if bool(p['img']) == img and away(p)]
        if still_:
            for p in parts: p['o'].hide_render = away(p)
            _light(still_, bake, [p for p in parts if not away(p)], near=k)
            for p in parts: p['o'].hide_render = False
        # Things that jump about one by one are lit in the open, one by one, or their shadows would travel with them.
        loose = [p for p in move if re.fullmatch(r'p\d+', p['g'])]; move = [p for p in move if p not in loose]
        if move: _light(move, bake, parts, near=k)
        if loose:
            names = sorted({p['g'] for p in loose}); far = lambda p, s: p['o'].data.transform(Matrix.Translation((s * (names.index(p['g']) * 9 - 40), s * -240, s * 6)))
            for p in loose: far(p, 1)
            bpy.context.view_layer.update(); _light(loose, bake, loose, near=k)
            for p in loose: far(p, -1); p['o'].data.update()
    both(False, near)
    if pics:
        for o in pics:
            for m in o.data.materials:
                b = next(x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED').inputs['Base Color']
                if b.is_linked: m.node_tree.links.remove(b.links[0]); b.default_value = (1, 1, 1, 1)
        both(True, .01)
    floors = []
    for g in GROUNDS:
        im = bpy.data.images.new('fl', g['px'], int(g['px'] * g['d'] / g['w']), float_buffer=True); t = g['m'].node_tree.nodes.new('ShaderNodeTexImage'); t.image = im; g['m'].node_tree.nodes.active = t
        for p in parts: p['o'].hide_render = p['g'] in hide or (GROUPS[p['g']]['parent'] in hide)
        S.cycles.samples = 32 if FAST else 256; bake([g['o']], target='IMAGE_TEXTURES')
        for p in parts: p['o'].hide_render = False
        W, H = im.size; a = np.array(im.pixels[:], np.float32).reshape(H, W, 4)[::-1]; c = tone(a[..., :3])
        yy, xx = np.mgrid[0:H, 0:W]; r = np.hypot((xx + .5) / W - .5, (yy + .5) / H - .5) * 2; f0, f1 = g['fade']; k = np.clip((r - f0) / max(1e-3, f1 - f0), 0, 1); al = 1 - k * k * (3 - 2 * k)
        from PIL import Image, ImageFilter
        I = Image.fromarray((np.dstack([c, al]) * 255 + .5).clip(0, 255).astype(np.uint8), 'RGBA'); A = I.getchannel('A'); I = I.convert('RGB').filter(ImageFilter.GaussianBlur(.8)); I.putalpha(A); floors.append((g, I))
    write(parts, floors, tex); print(n, 'done', round(time.time() - T0, 1), flush=True)

def _light(parts, bake, _all, inset=.3, near=.14):
    '''Light is read a little inside each triangle, on both of its sides, so corners don't go black.'''
    made = []
    for p in parts:
        me = p['o'].data; N = len(me.vertices); V = np.empty(N * 3, np.float32); me.vertices.foreach_get('co', V); V = V.reshape(-1, 3); F = np.empty(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', F); F = F.reshape(-1, 3)
        mi = np.empty(len(me.polygons), np.int32); me.polygons.foreach_get('material_index', mi); T = V[F]; c = T.mean(1, keepdims=True); n = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); ar = np.linalg.norm(n, axis=1); n = n / np.maximum(ar, 1e-12)[:, None]; Q = T + (c - T) * inset
        off = np.minimum(.004, np.sqrt(ar) * .05)[:, None, None]; A = (Q + n[:, None] * off).reshape(-1, 3); B = (Q - n[:, None] * off)[:, ::-1].reshape(-1, 3); P = np.r_[A, B]; k = len(F)
        m2 = bpy.data.meshes.new('light'); m2.vertices.add(len(P)); m2.vertices.foreach_set('co', P.ravel()); m2.loops.add(len(P)); m2.loops.foreach_set('vertex_index', np.arange(len(P), dtype=np.int32)); m2.polygons.add(2 * k); m2.polygons.foreach_set('loop_start', np.arange(0, 6 * k, 3, dtype=np.int32)); m2.polygons.foreach_set('loop_total', np.full(2 * k, 3, np.int32)); m2.polygons.foreach_set('material_index', np.r_[mi, mi].astype(np.int32)); m2.update()
        for m in me.materials: m2.materials.append(m)
        at = m2.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); m2.color_attributes.active_color = at; o = bpy.data.objects.new('light', m2); S.collection.objects.link(o); made.append([p, o, F, ar, N, k])
    for m in made: m[1].hide_set(True)
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); from mathutils.bvhtree import BVHTree
    VV = []; FF = []; b0 = 0 # what is covered by another part, close by, gives no light of its own
    for p in _all: me = p['o'].data; n = len(me.vertices); a = np.empty(n * 3, np.float32); me.vertices.foreach_get('co', a); VV.append(a.reshape(-1, 3)); f = np.empty(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', f); FF.append(f.reshape(-1, 3) + b0); b0 += n
    T = BVHTree.FromPolygons(np.concatenate(VV).tolist(), np.concatenate(FF).tolist())
    for m in made:
        o = m[1]; k = m[5]; q = np.empty(6 * k * 3, np.float32); o.data.vertices.foreach_get('co', q); q = q.reshape(-1, 3); n = np.cross(q[1::3] - q[0::3], q[2::3] - q[0::3]); n /= np.maximum(np.linalg.norm(n, axis=1), 1e-12)[:, None]; n = np.repeat(n, 3, 0); m.append(np.array([T.ray_cast(Vector(a), Vector(b), near)[0] is None for a, b in zip(q.tolist(), n.tolist())]).reshape(2, k, 3)); o.hide_set(False)
    bake([m[1] for m in made], target='VERTEX_COLORS')
    for p, o, F, ar, N, k, ok in made:
        C = np.empty(6 * k * 4, np.float32); o.data.color_attributes['Col'].data.foreach_get('color', C); C = C.reshape(2, k, 3, 4)[..., :3]; A, B = C[0], C[1][:, ::-1]; two = B.sum((1, 2)) > A.sum((1, 2)) * 1.6 + 1e-3
        A = np.where(two[:, None, None], B, A); good = np.where(two[:, None], ok[1][:, ::-1], ok[0]); w = np.sqrt(ar)[:, None] * np.where(good, 1, 1e-4) + 1e-12; acc = np.zeros((N, 3)); W = np.zeros(N); G = np.zeros(N)
        for i in range(3): np.add.at(acc, F[:, i], A[:, i] * w[:, i:i+1]); np.add.at(W, F[:, i], w[:, i]); np.add.at(G, F[:, i], good[:, i])
        L = acc / np.maximum(W, 1e-12)[:, None]; E = np.r_[F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]; E = np.r_[E, E[:, ::-1]]; has = G > 0
        for _ in range(12): # covered corners borrow from their neighbours
            if has.all(): break
            u = has[E[:, 1]] & ~has[E[:, 0]]
            if not u.any(): break
            s_ = np.zeros((N, 3)); c_ = np.zeros(N); np.add.at(s_, E[u, 0], L[E[u, 1]]); np.add.at(c_, E[u, 0], 1); g_ = c_ > 0; L[g_] = s_[g_] / c_[g_][:, None]; has = has | g_
        acc = L; W = np.ones(N)
        p['light'] = acc / np.maximum(W, 1e-9)[:, None] if not GROUPS[p['g']].get('flat') else np.full((N, 3), .9); me = o.data; bpy.data.objects.remove(o, do_unlink=True); bpy.data.meshes.remove(me)

def write(parts, floors, tex):
    from PIL import Image
    n = META['name']; out = bytearray(); BV = []; AC = []; ND = []; MS = []; MT = []; TX = []; IM = []; idx = {}
    def put(b, target=None, stride=None):
        while len(out) % 4: out.append(0)
        v = dict(buffer=0, byteOffset=len(out), byteLength=len(b)); out.extend(b)
        if target: v['target'] = target
        if stride: v['byteStride'] = stride
        BV.append(v); return len(BV) - 1
    def acc(**k): AC.append(k); return len(AC) - 1
    def image(I, name, q=82):
        f = io.BytesIO(); I.save(f, 'WEBP', quality=q, method=6, alpha_quality=80); IM.append(dict(name=name, mimeType='image/webp', bufferView=put(f.getvalue()))); TX.append(dict(extensions=dict(EXT_texture_webp=dict(source=len(IM) - 1)))); return len(TX) - 1
    def material(name, t=None, alpha=False):
        m = dict(name=name, extensions=dict(KHR_materials_unlit={}), pbrMetallicRoughness=dict(baseColorFactor=[1, 1, 1, 1]))
        if t is not None: m['pbrMetallicRoughness']['baseColorTexture'] = dict(index=t)
        if alpha: m['alphaMode'] = 'BLEND'
        MT.append(m); return len(MT) - 1
    for g, d in GROUPS.items():
        p = d['pivot'] - (GROUPS[d['parent']]['pivot'] if d['parent'] else Vector()); a = math.radians(d['rot'] - (GROUPS[d['parent']]['rot'] if d['parent'] else 0))
        if d['parent']: p = Matrix.Rotation(-math.radians(GROUPS[d['parent']]['rot']), 3, 'Z') @ p
        ND.append(dict(name=g, translation=yup(p), rotation=[0, round(math.sin(a / 2), 5), 0, round(math.cos(a / 2), 5)], children=[])); idx[g] = len(ND) - 1
    for g, d in GROUPS.items():
        if d['parent']: ND[idx[d['parent']]]['children'].append(idx[g])
    mats = {None: material('light')}; tri = 0; ver = 0
    def add(g, P, C, UV, F, m):
        nonlocal tri, ver
        lo, hi = P.min(0), P.max(0); c = (lo + hi) / 2; s = max((hi - lo).max() / 2, 1e-6); q = np.round((P - c) / s * 32767).astype(np.int16)
        at = dict(POSITION=acc(bufferView=put(np.c_[q, np.zeros(len(q), np.int16)].astype(np.int16).tobytes(), 34962, 8), componentType=5122, normalized=True, count=len(P), type='VEC3', min=(q.min(0) / 32767).round(5).tolist(), max=(q.max(0) / 32767).round(5).tolist()))
        if C is not None: at['COLOR_0'] = acc(bufferView=put(np.c_[C, np.full(len(C), 255, np.uint8)].astype(np.uint8).tobytes(), 34962, 4), componentType=5121, normalized=True, count=len(P), type='VEC4')
        if UV is not None: at['TEXCOORD_0'] = acc(bufferView=put(np.round(UV.clip(0, 1) * 65535).astype(np.uint16).tobytes(), 34962, 4), componentType=5123, normalized=True, count=len(P), type='VEC2')
        T = np.uint16 if len(P) < 65536 else np.uint32; i = acc(bufferView=put(F.astype(T).tobytes(), 34963), componentType=5123 if T == np.uint16 else 5125, count=F.size, type='SCALAR')
        MS.append(dict(primitives=[dict(attributes=at, indices=i, material=m)])); ND.append(dict(mesh=len(MS) - 1, translation=[float(x) for x in c.round(5)], scale=[float(s)] * 3)); ND[idx[g]]['children'].append(len(ND) - 1); tri += len(F); ver += len(P)
    for g, I in floors:
        t = image(I, 'floor', 80); w, d, z = g['w'], g['d'], g['z']; x, y = g['at']
        P = np.array([yup(v) for v in ((x-w/2, y-d/2, z), (x+w/2, y-d/2, z), (x+w/2, y+d/2, z), (x-w/2, y+d/2, z))], float); add('static', P, None, np.array([(0, 1), (1, 1), (1, 0), (0, 0)], float), np.array([(0, 1, 2), (0, 2, 3)]), material('floor', t, True))
    for p in parts:
        me = p['o'].data; d = GROUPS[p['g']]; N = len(me.vertices); V = np.empty(N * 3, np.float32); me.vertices.foreach_get('co', V); V = V.reshape(-1, 3) - np.array(d['pivot'])
        a = -math.radians(d['rot']); V = V @ np.array([[math.cos(a), math.sin(a), 0], [-math.sin(a), math.cos(a), 0], [0, 0, 1]]); V = np.c_[V[:, 0], V[:, 2], -V[:, 1]]
        C = (tone(p['light']) * 255 + .5).clip(0, 255).astype(np.uint8)
        F = np.empty(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', F); UV = None; key = p['img']
        if key:
            U = np.empty(len(me.loops) * 2, np.float32); me.uv_layers[0].data.foreach_get('uv', U); U = U.reshape(-1, 2); UV = np.zeros((N, 2)); T3 = U.reshape(-1, 3, 2); U = (T3 - np.floor(T3.min(1, keepdims=True) + 2e-3)).reshape(-1, 2); UV[F] = U; UV[:, 1] = 1 - UV[:, 1]
            if key not in mats:
                im = bpy.data.images[key]; W, H = im.size; A = np.array(im.pixels[:], np.float32).reshape(H, W, 4)[::-1]; I = Image.fromarray((A[..., :3] * 255 + .5).clip(0, 255).astype(np.uint8), 'RGB'); k = min(1, tex / max(W, H)); I = I.resize((max(4, round(W * k)), max(4, round(H * k))), Image.LANCZOS) if k < 1 else I; mats[key] = material(key, image(I, key, 78))
        ok = np.unique(F); mp = np.full(N, -1); mp[ok] = np.arange(len(ok)); add(p['g'], V[ok], C[ok], None if UV is None else UV[ok], mp[F].reshape(-1, 3), mats[key])
    while len(out) % 4: out.append(0)
    for x in ND:
        if not x.get('children'): x.pop('children', None)
    j = dict(asset=dict(version='2.0', generator='Packrs scene kit, Blender ' + bpy.app.version_string), extensionsUsed=['EXT_texture_webp', 'KHR_materials_unlit', 'KHR_mesh_quantization'], extensionsRequired=['KHR_mesh_quantization'] + (['EXT_texture_webp'] if TX else []), scene=0, scenes=[dict(nodes=[idx[g] for g, d in GROUPS.items() if not d['parent']], extras=META)], nodes=ND, meshes=MS, materials=MT, accessors=AC, bufferViews=BV, buffers=[dict(byteLength=len(out))])
    if TX: j.update(textures=TX, images=IM)
    J = json.dumps(j, separators=(',', ':')).encode(); J += b' ' * (-len(J) % 4)
    with open(OUT + n + '.glb', 'wb') as f: f.write(struct.pack('<4sII', b'glTF', 2, 20 + len(J) + 8 + len(out)) + struct.pack('<I4s', len(J), b'JSON') + J + struct.pack('<I4s', len(out), b'BIN\0') + bytes(out))
    import gzip; z = len(gzip.compress(open(OUT + n + '.glb', 'rb').read(), 6)); print(f'{n}: {tri} tris, {ver} points, {len(MS)} draws, {os.path.getsize(OUT + n + ".glb") // 1000} kB, {z // 1000} kB zipped', flush=True)
    from PIL import Image as I2
    if os.path.exists('/tmp/' + n + '.png'):
        I2.open('/tmp/' + n + '.png').save(OUT + n + '.webp', quality=80, method=6, alpha_quality=80)

# ---- things that come back in several scenes
def tree(at, s=1, g='static', kind=0, seed=0):
    """A soft round tree, or a pine."""
    import random; R = random.Random(seed or hash(tuple(at)) % 9999); x, y, z = at
    if kind == 1:
        cyl(.09 * s, .6 * s, (x, y, z + .3 * s), mat('trunk', '#6b4a33'), g, n=6)
        for i in range(3): cyl((.62 - .14 * i) * s, .85 * s, (x, y, z + (.75 + .48 * i) * s), mat('pine%d' % (i % 2), ('#2f7a55', '#3a8a5f')[i % 2], .9), g, n=9, r2=.05 * s, smooth=False)
        return
    cyl(.1 * s, .9 * s, (x, y, z + .45 * s), mat('trunk', '#7a5437'), g, n=7, r2=.07 * s)
    for i in range(4):
        a = i * 2.1 + R.random(); r = (.3 if i else 0) * s
        def f(bm):
            bmesh.ops.create_icosphere(bm, subdivisions=2, radius=(.55 if i == 0 else .4) * s)
            for v in bm.verts: v.co *= 1 + (R.random() - .5) * .14
        _bm(f, mat('leaf%d' % (i % 3), ('#4e9b4d', '#68b052', '#3f8a4a')[i % 3], .9), g, Matrix.Translation((x + r * math.cos(a), y + r * math.sin(a), z + (1.35 if i == 0 else 1.1 + .15 * R.random()) * s)), True, 0, 0)
def cloud(at, s=1, g='static'):
    m = mat('cloud', '#ffffff', 1, emit=.25); x, y, z = at
    for dx, dz, r in ((0, 0, .6), (.62, -.08, .45), (-.6, -.1, .42), (.22, .28, .42), (1.02, -.2, .27), (-1, -.2, .25)): ball(r * s, (x + dx * s, y, z + dz * s), m, g, 14, (1, .8, .8))
def pin(at, s=1, g='static', color='#e5383b'):
    x, y, z = at; m = mat('pin' + color, color, .35); ball(.34 * s, (x, y, z + .95 * s), m, g, 18); cyl(.02 * s, .7 * s, (x, y, z + .37 * s), m, g, n=16, r2=.228 * s); ball(.14 * s, (x, y - .25 * s, z + .97 * s), mat('white', '#ffffff', .4), g, 12)
def house(at, s=1, g='static', turn=0, wall='#c8603f', roof='#8d4630', floors=2, w=4, d=3.4, lit=False, door=True):
    """A brick house of the valley: dark wood windows, a tiled roof with deep eaves."""
    R = Matrix.Translation(at) @ Matrix.Rotation(math.radians(turn), 4, 'Z') @ Matrix.Diagonal((s, s, s, 1)); H = 1.5
    def B(sz, p, m, rot=(0, 0, 0), bev=0, cut=0): o = box(sz, p, m, g, rot, bev, cut); o.data.transform(R); return o
    W = mat('wall' + wall, wall, .9); wood = mat('wood', '#4a2f22', .7); win = mat('lit', '#ffd27a', .5, emit=1.6) if lit else mat('pane', '#35506a', .2); band = mat('band', '#efe3cd', .8)
    B((w + .3, d + .3, .3), (0, 0, .15), mat('plinth', '#9a958c', .9)); B((w, d, floors * H), (0, 0, .3 + floors * H / 2), W, cut=.8 * 1)
    for f in range(floors):
        z = .3 + f * H; B((w + .1, d + .1, .1), (0, 0, z + H - .04), band)
        for side in (0, 1):
            n = 3 if side == 0 else 2; L = w if side == 0 else d
            for i in range(n):
                u = (i + .5) / n * L - L / 2
                if side == 0 and f == 0 and i == 1 and door:
                    B((.86, .12, 1.18), (0, -d / 2 - .03, z + .55), wood); B((.66, .1, 1.02), (0, -d / 2 - .07, z + .5), mat('doorc', '#1f8f7f', .5)); continue
                for q in ((-1,) if side == 0 else (1, -1)):
                    p = (u, q * (d / 2 + .02), z + .78) if side == 0 else (q * (w / 2 + .02), u, z + .78)
                    B((.72, .1, .78) if side == 0 else (.1, .72, .78), p, wood); e = .055 * q; B((.5, .06, .56) if side == 0 else (.06, .5, .56), (p[0] + (0 if side == 0 else e), p[1] + (e if side == 0 else 0), p[2]), win)
    z = .3 + floors * H; o = .55; hw, hd = w / 2 + o, d / 2 + o; rz = 1.15; r = w / 2 - .9
    v = [(-hw, -hd, z), (hw, -hd, z), (hw, hd, z), (-hw, hd, z), (-r, 0, z + rz), (r, 0, z + rz), (-hw, -hd, z - .1), (hw, -hd, z - .1), (hw, hd, z - .1), (-hw, hd, z - .1)]
    mesh([R @ Vector(p) for p in v], [(0, 1, 5, 4), (1, 2, 5), (2, 3, 4, 5), (3, 0, 4), (6, 7, 1, 0), (7, 8, 2, 1), (8, 9, 3, 2), (9, 6, 0, 3), (9, 8, 7, 6)], mat('roof' + roof, roof, .85), g, cut=.9 * s)
    B((2 * r + .3, .16, .14), (0, 0, z + rz + .03), mat('ridge', '#6d3424', .8))
def flags(a, b, n=9, sag=.5, s=.22, g='static'):
    """Prayer flags on a line."""
    a, b = Vector(a), Vector(b); P = [a.lerp(b, i / 16) - Vector((0, 0, sag * 4 * (i / 16) * (1 - i / 16))) for i in range(17)]; tube(P, .012, mat('rope', '#e8e2d2'), g, 4)
    side = (b - a); side.z = 0; side.normalize()
    for i in range(n):
        t = (i + .5) / n; p = a.lerp(b, t) - Vector((0, 0, sag * 4 * t * (1 - t))); c = ('#2f6fd0', '#ffffff', '#d6322c', '#2f9d55', '#f2c21b')[i % 5]
        q = [p - side * s / 2, p + side * s / 2, p + side * s / 2 - Vector((0, 0, s * 1.15)), p - side * s / 2 - Vector((0, 0, s * 1.15))]; mesh(q + [x + Vector((.004, .004, 0)) for x in q], [(0, 1, 2, 3), (7, 6, 5, 4)], mat('flag' + c, c, .9), g)
def rider(at, turn=0, g='static', action='ride', frame=1, tris=3600, scooter=True, bag=True):
    r = use('st_rider', at, turn, 1, g, tris=tris, action=action, frame=frame, drop=() if bag else ('bag', 'back_print'))
    if scooter: use('st_scooter', at, turn, 1, g, tris=3800, drop=('stand',))
