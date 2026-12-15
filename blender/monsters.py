# PROTOTYPE - NOT FOR PRODUCTION
# monsters.py: builds the seven monsters of 기상술사의 마을 in Blender and writes
#   assets/monsters.js  (window.MONSTER_DATA: jointed meshes the game animates) and
#   assets/<kind>.png   (a 3/4 portrait of each, for the wave preview, the map and the codex).
# Each monster faces +X with its feet on z=0. Parts hang on named joints ("nodes"); a node's
# anim tells the game how to move it (swing with the walk, sway with time, bob).
#
# usage: blender -b --factory-startup --python blender/monsters.py -- <game folder> [preview.png]
import bpy, bmesh, math, json, base64, struct, sys, os, random
from mathutils import Vector, Matrix, Euler

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else ['.']
GAME = os.path.abspath(argv[0])
PREVIEW = argv[1] if len(argv) > 1 else None
PI = math.pi

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

# ---- building blocks ---------------------------------------------------------------------
KIND = None            # the monster being built
DATA = {}              # kind -> {'nodes': {name: dict}, 'order': [names], 'parts': [(obj, node)], 'col': collection}

def M(name, col, rough=0.6, metal=0.0, emit=None, estr=0.0, double=False, alpha=1.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if emit:
        b.inputs['Emission Color'].default_value = (*emit, 1)
        b.inputs['Emission Strength'].default_value = estr
    m['wm'] = json.dumps(dict(c=col, r=rough, m=metal, e=[c * estr for c in emit] if emit else [0, 0, 0], d=double, a=alpha))
    return m

def begin(kind):
    global KIND
    KIND = kind
    col = bpy.data.collections.new(kind); scene.collection.children.link(col)
    DATA[kind] = {'nodes': {}, 'order': [], 'parts': [], 'col': col}
    N('root', (0, 0, 0), None, None)

def N(name, pos, parent='root', anim=None):
    d = DATA[KIND]
    d['nodes'][name] = {'pos': Vector(pos), 'parent': parent, 'anim': anim}
    d['order'].append(name)

# anim kinds the game knows: swing (rotation with the walk phase), time (rotation with time),
# bob (up and down with the walk). Axes are the game's (three.js: x forward, y up, z right).
def swing(axis, amp, off=0.0, speed=1.0): return {'k': 'swing', 'x': axis, 'a': amp, 'o': off, 's': speed}
def timed(axis, amp, speed, off=0.0): return {'k': 'time', 'x': axis, 'a': amp, 'o': off, 's': speed}
def bob(amp, speed=2.0): return {'k': 'bob', 'a': amp, 's': speed}

def mk(bm, Mx, node, mat, smooth=True):
    bmesh.ops.transform(bm, matrix=Mx, verts=bm.verts)
    me = bpy.data.meshes.new(KIND + '_' + node); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = smooth
    me.materials.append(mat)
    ob = bpy.data.objects.new(me.name, me); DATA[KIND]['col'].objects.link(ob)
    DATA[KIND]['parts'].append((ob, node))
    return ob

def ell(node, c, r, mat, rot=(0, 0, 0), seg=20, ring=12, smooth=True):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=ring, radius=1)
    Mx = Matrix.Translation(c) @ Euler(rot).to_matrix().to_4x4() @ Matrix.Diagonal((*r, 1))
    return mk(bm, Mx, node, mat, smooth)

def limb(node, a, b, ra, rb, mat, seg=14, caps=True, smooth=True):
    a, b = Vector(a), Vector(b); d = b - a
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=ra, radius2=rb, depth=d.length)
    q = Vector((0, 0, 1)).rotation_difference(d.normalized())
    mk(bm, Matrix.Translation((a + b) / 2) @ q.to_matrix().to_4x4(), node, mat, smooth)
    if caps:
        ell(node, a, (ra, ra, ra), mat, seg=seg, ring=8)
        if rb > 0.004: ell(node, b, (rb, rb, rb), mat, seg=seg, ring=8)

def cone(node, base, tip, r, mat, seg=10, smooth=True):
    limb(node, base, tip, r, 0.0, mat, seg, caps=False, smooth=smooth)

def chain(node, pts, r0, r1, mat, seg=12, tip=True):
    n = len(pts) - 1
    for i in range(n):
        ra = r0 + (r1 - r0) * i / n; rb = r0 + (r1 - r0) * (i + 1) / n
        if tip and i == n - 1: cone(node, pts[i], pts[i + 1], ra, mat, seg)
        else: limb(node, pts[i], pts[i + 1], ra, rb, mat, seg)

def rock(node, c, r, mat, seed, sub=2, jag=0.16, rot=(0, 0, 0)):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1)
    rnd = random.Random(seed)
    for v in bm.verts: v.co *= 1 + rnd.uniform(-jag, jag)
    Mx = Matrix.Translation(c) @ Euler(rot).to_matrix().to_4x4() @ Matrix.Diagonal((*r, 1))
    return mk(bm, Mx, node, mat, smooth=False)

def membrane(node, pts, mat, thick=0.014):
    bm = bmesh.new(); vs = [bm.verts.new(p) for p in pts]
    for i in range(1, len(vs) - 1): bm.faces.new((vs[0], vs[i], vs[i + 1]))
    bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=thick)
    return mk(bm, Matrix.Identity(4), node, mat, smooth=False)

def sheet(node, rows, cols, fn, mat, thick=0.02):
    bm = bmesh.new()
    grid = [[bm.verts.new(fn(i / rows, j / cols, j)) for j in range(cols + 1)] for i in range(rows + 1)]
    for i in range(rows):
        for j in range(cols): bm.faces.new((grid[i][j], grid[i][j + 1], grid[i + 1][j + 1], grid[i + 1][j]))
    bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=thick)
    return mk(bm, Matrix.Identity(4), node, mat, smooth=True)

def mirror(fn):
    for s in (1, -1): fn(s, 'L' if s > 0 else 'R')

# ---- the monsters ------------------------------------------------------------------------
def wolf():
    begin('wolf')
    fur = M('wolf_fur', (0.32, 0.36, 0.48), 0.8)
    scarf = M('wolf_scarf', (0.75, 0.12, 0.1), 0.7)
    dark = M('wolf_dark', (0.06, 0.065, 0.095), 0.85)
    belly = M('wolf_belly', (0.55, 0.57, 0.64), 0.85)
    eye = M('wolf_eye', (1, 0.55, 0.08), 0.3, emit=(1, 0.5, 0.05), estr=5)
    nose = M('wolf_nose', (0.01, 0.01, 0.012), 0.25)
    tooth = M('wolf_tooth', (0.92, 0.9, 0.82), 0.35)
    N('body', (0, 0, 0.62), 'root', bob(0.035))
    N('head', (0.48, 0, 0.86), 'body', swing('z', 0.07, 0.5, 2))
    N('tail', (-0.5, 0, 0.74), 'body', timed('y', 0.35, 7))
    mirror(lambda s, k: (N('legF' + k, (0.32, 0.16 * s, 0.6), 'root', swing('z', 0.65, 0 if s > 0 else PI)),
                         N('legB' + k, (-0.34, 0.16 * s, 0.62), 'root', swing('z', 0.6, PI if s > 0 else 0))))
    ell('body', (0.02, 0, 0.67), (0.5, 0.2, 0.21), fur)
    ell('body', (0.28, 0, 0.73), (0.27, 0.24, 0.28), fur)
    ell('body', (-0.3, 0, 0.67), (0.26, 0.21, 0.23), fur)
    ell('body', (0.06, 0, 0.55), (0.4, 0.15, 0.11), belly)
    ell('body', (0.44, 0, 0.8), (0.1, 0.26, 0.27), scarf)  # red scarf: reads apart from the road from above
    for (x, z, l) in [(0.42, 0.93, 0.3), (0.3, 0.96, 0.32), (0.17, 0.93, 0.28), (0.04, 0.89, 0.22), (-0.1, 0.86, 0.18), (-0.24, 0.85, 0.15)]:
        for yy in (0,):
            cone('body', (x, yy, z - 0.1), (x - 0.2, yy * 1.7, z + l * 0.5), 0.075, dark)
    mirror(lambda s, k: [cone('body', (0.36, 0.14 * s, 0.75 + dz), (0.26, 0.32 * s, 0.68 + dz * 1.4), 0.08, fur) for dz in (-0.1, 0.05)])
    # head
    ell('head', (0.6, 0, 0.91), (0.19, 0.16, 0.16), fur)
    limb('head', (0.68, 0, 0.88), (0.93, 0, 0.83), 0.095, 0.058, fur)
    ell('head', (0.955, 0, 0.84), (0.036, 0.04, 0.03), nose)
    limb('head', (0.66, 0, 0.8), (0.88, 0, 0.765), 0.065, 0.04, belly)
    def headside(s, k):
        cone('head', (0.55, 0.09 * s, 1.0), (0.48, 0.13 * s, 1.22), 0.07, dark)
        ell('head', (0.765, 0.083 * s, 0.955), (0.032, 0.026, 0.022), eye)
        cone('head', (0.86, 0.035 * s, 0.81), (0.865, 0.035 * s, 0.74), 0.014, tooth)
        cone('head', (0.57, 0.12 * s, 0.86), (0.47, 0.25 * s, 0.8), 0.075, fur)
    mirror(headside)
    # legs
    def legs(s, k):
        y = 0.16 * s; F = 'legF' + k; B = 'legB' + k
        limb(F, (0.32, y, 0.64), (0.35, y, 0.33), 0.09, 0.06, fur)
        limb(F, (0.35, y, 0.33), (0.33, y, 0.07), 0.055, 0.048, fur)
        ell(F, (0.38, y, 0.045), (0.085, 0.058, 0.045), dark)
        ell(B, (-0.33, y, 0.6), (0.16, 0.1, 0.19), fur)
        limb(B, (-0.36, y, 0.5), (-0.26, y, 0.28), 0.085, 0.055, fur)
        limb(B, (-0.26, y, 0.28), (-0.33, y, 0.07), 0.05, 0.045, fur)
        ell(B, (-0.28, y, 0.045), (0.085, 0.058, 0.045), dark)
    mirror(legs)
    chain('tail', [(-0.47, 0, 0.75), (-0.72, 0, 0.68), (-0.95, 0, 0.52), (-1.1, 0, 0.42)], 0.09, 0.06, fur)
    ell('tail', (-0.82, 0, 0.62), (0.16, 0.1, 0.1), fur, rot=(0, 0.5, 0))
    cone('tail', (-1.02, 0, 0.47), (-1.18, 0, 0.36), 0.06, dark)

def salamander():
    begin('salamander')
    skin = M('sal_skin', (0.6, 0.08, 0.02), 0.45)
    dark = M('sal_dark', (0.07, 0.01, 0.004), 0.6)
    belly = M('sal_belly', (0.95, 0.5, 0.08), 0.55)
    fire = M('sal_fire', (1, 0.4, 0.05), 0.4, emit=(1, 0.35, 0.03), estr=7)
    eye = M('sal_eye', (1, 0.85, 0.1), 0.2, emit=(1, 0.8, 0.1), estr=2.5)
    pupil = M('sal_pupil', (0.01, 0.01, 0.01), 0.2)
    N('body', (0, 0, 0.32), 'root', bob(0.02))
    N('head', (0.42, 0, 0.38), 'body', timed('y', 0.18, 3.5))
    N('tail', (-0.34, 0, 0.3), 'body', timed('y', 0.45, 5))
    mirror(lambda s, k: (N('legF' + k, (0.25, 0.15 * s, 0.3), 'root', swing('z', 0.55, 0 if s > 0 else PI)),
                         N('legB' + k, (-0.22, 0.15 * s, 0.3), 'root', swing('z', 0.55, PI if s > 0 else 0))))
    ell('body', (0.04, 0, 0.33), (0.42, 0.2, 0.15), skin)
    ell('body', (0.28, 0, 0.36), (0.2, 0.18, 0.15), skin)
    ell('body', (0.04, 0, 0.25), (0.4, 0.165, 0.08), belly)
    rnd = random.Random(3)
    for i in range(9):
        x = 0.38 - i * 0.09
        cone('body', (x, 0, 0.44 if i < 7 else 0.4), (x - 0.06, 0, 0.6 - abs(i - 3) * 0.02), 0.045, fire)
    for i in range(10):
        x = rnd.uniform(-0.3, 0.35); y = rnd.uniform(-0.12, 0.12)
        ell('body', (x, y, 0.455 - abs(y) * 0.5), (0.05, 0.035, 0.014), dark if i % 2 else fire, rot=(0, 0, rnd.uniform(0, 3)))
    # head
    ell('head', (0.55, 0, 0.41), (0.17, 0.15, 0.1), skin)
    ell('head', (0.7, 0, 0.385), (0.11, 0.115, 0.07), skin)
    ell('head', (0.63, 0, 0.34), (0.15, 0.12, 0.045), belly)
    def hs(s, k):
        ell('head', (0.6, 0.1 * s, 0.49), (0.05, 0.05, 0.05), eye)
        ell('head', (0.645, 0.113 * s, 0.5), (0.012, 0.016, 0.034), pupil)
        cone('head', (0.48, 0.07 * s, 0.47), (0.33, 0.1 * s, 0.58), 0.035, dark)
        ell('head', (0.79, 0.04 * s, 0.42), (0.012, 0.012, 0.01), pupil)
    mirror(hs)
    pts = [(-0.3, 0, 0.31), (-0.55, 0.05, 0.26), (-0.8, -0.03, 0.2), (-1.02, 0.02, 0.16), (-1.15, 0, 0.15)]
    chain('tail', pts, 0.15, 0.03, skin, tip=False)
    for i, (x, y, z) in enumerate(pts[1:]): cone('tail', (x, y, z + 0.1 - i * 0.02), (x - 0.06, y, z + 0.22 - i * 0.04), 0.04, fire)
    cone('tail', (-1.15, 0, 0.15), (-1.22, 0, 0.46), 0.075, fire)
    ell('tail', (-1.16, 0, 0.2), (0.07, 0.07, 0.07), fire)
    def legs(s, k):
        for nm, x in (('legF' + k, 0.25), ('legB' + k, -0.22)):
            limb(nm, (x, 0.15 * s, 0.3), (x + 0.03, 0.36 * s, 0.27), 0.065, 0.05, skin)
            limb(nm, (x + 0.03, 0.36 * s, 0.27), (x + 0.07, 0.41 * s, 0.05), 0.048, 0.04, skin)
            ell(nm, (x + 0.1, 0.43 * s, 0.025), (0.075, 0.065, 0.025), skin)
            for t in (-1, 0, 1): cone(nm, (x + 0.14, (0.43 + t * 0.035) * s, 0.025), (x + 0.21, (0.43 + t * 0.06) * s, 0.015), 0.014, dark)
    mirror(legs)

def yeti():
    begin('yeti')
    fur = M('yeti_fur', (0.72, 0.79, 0.88), 0.9)
    shade = M('yeti_shade', (0.42, 0.5, 0.64), 0.9)
    skin = M('yeti_skin', (0.16, 0.25, 0.42), 0.55)
    ice = M('yeti_ice', (0.45, 0.8, 1.0), 0.08, emit=(0.3, 0.7, 1.0), estr=1.2)
    eye = M('yeti_eye', (0.5, 0.95, 1), 0.2, emit=(0.4, 0.9, 1), estr=6)
    tusk = M('yeti_tusk', (0.95, 0.94, 0.88), 0.3)
    claw = M('yeti_claw', (0.08, 0.1, 0.16), 0.4)
    N('body', (0, 0, 0.75), 'root', bob(0.05))
    N('head', (0.18, 0, 1.48), 'body', swing('z', 0.06, 0.3, 2))
    mirror(lambda s, k: (N('arm' + k, (0.02, 0.52 * s, 1.32), 'body', swing('z', 0.5, PI if s > 0 else 0)),
                         N('leg' + k, (-0.02, 0.24 * s, 0.64), 'root', swing('z', 0.45, 0 if s > 0 else PI))))
    ell('body', (0, 0, 1.05), (0.42, 0.5, 0.52), fur)
    ell('body', (-0.14, 0, 1.32), (0.36, 0.46, 0.34), fur)
    ell('body', (0.31, 0, 1.0), (0.1, 0.22, 0.24), shade)
    rnd = random.Random(5)
    for i in range(14):
        a = i / 14 * 2 * PI
        cone('body', (0.38 * math.cos(a), 0.46 * math.sin(a), 0.72), (0.45 * math.cos(a), 0.55 * math.sin(a), 0.5), 0.1, fur if i % 3 else shade)
    for i in range(7):
        a = PI * 0.6 + i / 6 * PI * 0.8
        cone('body', (-0.2 + 0.2 * math.cos(a), 0.4 * math.sin(a), 1.55), (-0.32 + 0.3 * math.cos(a), 0.55 * math.sin(a), 1.62), 0.09, fur)
    mirror(lambda s, k: [cone('body', (-0.05 + dx, 0.35 * s, 1.45), (-0.18 + dx, 0.48 * s, 1.85 - dx), 0.085 - dx * 0.2, ice) for dx in (0.0, -0.15, 0.12)])
    # head
    ell('head', (0.22, 0, 1.6), (0.24, 0.26, 0.24), fur)
    ell('head', (0.38, 0, 1.56), (0.11, 0.18, 0.15), skin)
    ell('head', (0.41, 0, 1.67), (0.07, 0.2, 0.045), fur)
    ell('head', (0.43, 0, 1.47), (0.085, 0.14, 0.06), skin)
    def hs(s, k):
        ell('head', (0.47, 0.075 * s, 1.61), (0.03, 0.035, 0.028), eye)
        cone('head', (0.48, 0.085 * s, 1.44), (0.53, 0.1 * s, 1.6), 0.03, tusk)
        chain('head', [(0.14, 0.2 * s, 1.74), (0.08, 0.36 * s, 1.86), (0.16, 0.45 * s, 2.02), (0.3, 0.44 * s, 2.1)], 0.075, 0.01, ice)
        cone('head', (0.18, 0.23 * s, 1.55), (0.1, 0.36 * s, 1.5), 0.08, fur)
    mirror(hs)
    def arms(s, k):
        A = 'arm' + k
        limb(A, (0.02, 0.55 * s, 1.32), (0.12, 0.72 * s, 0.86), 0.17, 0.14, fur)
        limb(A, (0.12, 0.72 * s, 0.86), (0.25, 0.75 * s, 0.46), 0.15, 0.17, fur)
        ell(A, (0.3, 0.76 * s, 0.33), (0.17, 0.15, 0.15), skin)
        for t in (-1, 0, 1): cone(A, (0.42, (0.76 + t * 0.06) * s, 0.3), (0.52, (0.76 + t * 0.07) * s, 0.2), 0.03, claw)
        for z in (0.6, 0.8, 1.0): cone(A, (0.08, (0.74 + (1 - z) * 0.1) * s, z), (-0.1, (0.86 + (1 - z) * 0.1) * s, z - 0.12), 0.08, fur)
        L = 'leg' + k
        limb(L, (-0.02, 0.24 * s, 0.66), (0.02, 0.26 * s, 0.2), 0.21, 0.16, fur)
        ell(L, (0.12, 0.26 * s, 0.08), (0.24, 0.15, 0.085), skin)
        for t in (-1, 0, 1): cone(L, (0.33, (0.26 + t * 0.06) * s, 0.07), (0.42, (0.26 + t * 0.07) * s, 0.03), 0.028, claw)
    mirror(arms)

def bat():
    begin('bat')
    fur = M('bat_fur', (0.25, 0.1, 0.36), 0.75)
    skin = M('bat_skin', (0.15, 0.05, 0.22), 0.6)
    wing = M('bat_wing', (0.35, 0.08, 0.42), 0.55, emit=(0.45, 0.08, 0.55), estr=0.5, double=True)
    inner = M('bat_inner', (0.7, 0.25, 0.4), 0.5)
    eye = M('bat_eye', (1, 0.2, 0.4), 0.2, emit=(1, 0.15, 0.35), estr=7)
    fang = M('bat_fang', (0.95, 0.92, 0.85), 0.3)
    N('body', (0, 0, 0.5), 'root', bob(0.02))
    N('head', (0.12, 0, 0.68), 'body', timed('y', 0.15, 2.5))
    N('wingL', (0.0, 0.13, 0.56), 'body', timed('x', 0.75, 14))
    N('wingR', (0.0, -0.13, 0.56), 'body', timed('x', -0.75, 14))
    ell('body', (0, 0, 0.5), (0.2, 0.18, 0.23), fur)
    ell('body', (0.08, 0, 0.47), (0.12, 0.13, 0.16), inner)
    for i in range(6):
        a = i / 6 * 2 * PI
        cone('body', (-0.05 + 0.1 * math.cos(a), 0.12 * math.sin(a), 0.64), (-0.12 + 0.12 * math.cos(a), 0.2 * math.sin(a), 0.7), 0.05, fur)
    mirror(lambda s, k: (limb('body', (-0.02, 0.07 * s, 0.32), (-0.08, 0.08 * s, 0.18), 0.03, 0.02, skin),
                         [cone('body', (-0.08, 0.08 * s, 0.18), (-0.02, (0.08 + t * 0.03) * s, 0.12), 0.012, skin) for t in (-1, 1)]))
    ell('head', (0.17, 0, 0.7), (0.16, 0.16, 0.14), fur)
    ell('head', (0.3, 0, 0.67), (0.07, 0.08, 0.06), skin)
    def hs(s, k):
        chain('head', [(0.1, 0.09 * s, 0.8), (0.06, 0.15 * s, 0.97), (0.02, 0.2 * s, 1.08)], 0.075, 0.005, skin)
        ell('head', (0.09, 0.13 * s, 0.92), (0.02, 0.04, 0.09), inner, rot=(0.35 * s, 0, 0))
        ell('head', (0.29, 0.075 * s, 0.74), (0.035, 0.035, 0.03), eye)
        cone('head', (0.33, 0.035 * s, 0.63), (0.34, 0.035 * s, 0.55), 0.016, fang)
        S, E = (0.0, 0.13 * s, 0.56), (0.12, 0.45 * s, 0.73)
        tips = [(0.18, 0.98 * s, 0.68), (0.02, 1.06 * s, 0.46), (-0.2, 0.82 * s, 0.32)]
        W = 'wing' + k
        membrane(W, [S, E, tips[0], (0.04, 0.76 * s, 0.6), tips[1], (-0.07, 0.72 * s, 0.44), tips[2], (-0.12, 0.2 * s, 0.42)], wing)
        limb(W, S, E, 0.035, 0.028, skin, seg=8)
        for t in tips: limb(W, E, t, 0.022, 0.006, skin, seg=6)
        cone(W, E, (0.18, 0.47 * s, 0.84), 0.02, fang, seg=6)
    mirror(hs)

def shaman():
    begin('shaman')
    skin = M('sha_skin', (0.17, 0.42, 0.07), 0.6)
    robe = M('sha_robe', (0.3, 0.09, 0.4), 0.85)
    trim = M('sha_trim', (0.75, 0.45, 0.08), 0.5, metal=0.4)
    bone = M('sha_bone', (0.86, 0.8, 0.64), 0.6)
    wood = M('sha_wood', (0.18, 0.09, 0.035), 0.8)
    orb = M('sha_orb', (0.4, 1, 0.45), 0.1, emit=(0.3, 1, 0.35), estr=8)
    eye = M('sha_eye', (1, 0.9, 0.2), 0.2, emit=(1, 0.85, 0.15), estr=5)
    f1 = M('sha_feather1', (0.75, 0.08, 0.05), 0.7)
    f2 = M('sha_feather2', (0.04, 0.45, 0.5), 0.7)
    N('body', (0, 0, 0.42), 'root', bob(0.035))
    N('head', (0.04, 0, 0.82), 'body', timed('y', 0.14, 2))
    N('armL', (0, 0.18, 0.72), 'body', timed('x', 0.15, 4))
    N('armR', (0, -0.18, 0.72), 'body', timed('z', 0.08, 3))
    mirror(lambda s, k: N('leg' + k, (0, 0.1 * s, 0.3), 'root', swing('z', 0.5, 0 if s > 0 else PI)))
    limb('body', (0, 0, 0.1), (0, 0, 0.78), 0.3, 0.15, robe, seg=16, caps=False)
    ell('body', (0, 0, 0.8), (0.16, 0.17, 0.08), robe)
    for i in range(12):
        a = i / 12 * 2 * PI
        cone('body', (0.27 * math.cos(a), 0.27 * math.sin(a), 0.16), (0.33 * math.cos(a), 0.33 * math.sin(a), 0.06), 0.06, robe)
    ell('body', (0, 0, 0.52), (0.215, 0.225, 0.04), trim)
    for i in range(9):
        a = -PI * 0.6 + i / 8 * PI * 1.2
        ell('body', (0.16 * math.cos(a), 0.16 * math.sin(a), 0.76 - 0.03 * math.cos(a)), (0.03, 0.03, 0.03) if i % 2 else (0.025, 0.02, 0.04), bone)
    ell('head', (0.07, 0, 0.98), (0.2, 0.21, 0.18), skin)
    cone('head', (0.22, 0, 0.97), (0.38, 0, 0.92), 0.05, skin)
    ell('head', (0.22, 0, 0.88), (0.06, 0.1, 0.03), skin)
    ell('head', (0.03, 0, 1.12), (0.16, 0.17, 0.08), bone)
    ell('head', (0.17, 0, 1.12), (0.05, 0.1, 0.05), bone)
    def hs(s, k):
        cone('head', (0.0, 0.17 * s, 1.0), (-0.12, 0.52 * s, 1.14), 0.07, skin)
        ell('head', (0.215, 0.08 * s, 1.03), (0.028, 0.03, 0.03), eye)
        cone('head', (0.25, 0.05 * s, 0.86), (0.27, 0.06 * s, 0.94), 0.016, bone)
        ell('head', (0.19, 0.06 * s, 1.15), (0.025, 0.025, 0.025), robe)
    mirror(hs)
    for i in range(5):
        y = (i - 2) * 0.07
        cone('head', (-0.04, y, 1.16), (-0.2 - abs(i - 2) * 0.03, y * 2.4, 1.55 - abs(i - 2) * 0.08), 0.04, f1 if i % 2 else f2)
    limb('armL', (0, 0.18, 0.72), (0.16, 0.32, 0.86), 0.06, 0.05, robe)
    ell('armL', (0.19, 0.34, 0.9), (0.05, 0.05, 0.05), skin)
    ell('armL', (0.26, 0.36, 0.98), (0.04, 0.04, 0.04), orb)
    limb('armR', (0, -0.18, 0.72), (0.16, -0.28, 0.58), 0.06, 0.05, robe)
    ell('armR', (0.19, -0.29, 0.56), (0.05, 0.05, 0.05), skin)
    limb('armR', (0.18, -0.29, 0.02), (0.21, -0.29, 1.34), 0.024, 0.026, wood, seg=8)
    ell('armR', (0.21, -0.29, 1.37), (0.065, 0.06, 0.06), bone)
    ell('armR', (0.215, -0.29, 1.5), (0.065, 0.065, 0.065), orb)
    for a in range(4):
        aa = a / 4 * 2 * PI
        cone('armR', (0.21 + 0.03 * math.cos(aa), -0.29 + 0.03 * math.sin(aa), 1.41), (0.21 + 0.08 * math.cos(aa), -0.29 + 0.08 * math.sin(aa), 1.58), 0.014, bone)
    mirror(lambda s, k: (limb('leg' + k, (0, 0.1 * s, 0.3), (0.02, 0.1 * s, 0.07), 0.045, 0.04, skin),
                         ell('leg' + k, (0.07, 0.1 * s, 0.04), (0.1, 0.06, 0.04), skin)))

def golem():
    begin('golem')
    stone = M('gol_stone', (0.36, 0.27, 0.24), 0.95)
    dark = M('gol_dark', (0.17, 0.16, 0.15), 0.95)
    lava = M('gol_lava', (1, 0.45, 0.08), 0.4, emit=(1, 0.4, 0.05), estr=8)
    crystal = M('gol_crystal', (0.95, 0.6, 0.15), 0.1, emit=(1, 0.5, 0.1), estr=1.5)
    N('body', (0, 0, 0.9), 'root', bob(0.03, 2))
    N('head', (0.26, 0, 1.45), 'body', timed('y', 0.1, 1.5))
    mirror(lambda s, k: (N('arm' + k, (0, 0.62 * s, 1.28), 'body', swing('z', 0.35, PI if s > 0 else 0)),
                         N('leg' + k, (0, 0.3 * s, 0.62), 'root', swing('z', 0.3, 0 if s > 0 else PI))))
    rock('body', (0, 0, 1.05), (0.5, 0.58, 0.5), stone, 1)
    rock('body', (0.1, 0, 0.74), (0.35, 0.42, 0.28), dark, 2)
    rock('body', (-0.25, 0, 1.35), (0.32, 0.45, 0.3), stone, 3)
    ell('body', (0.44, 0, 1.0), (0.08, 0.15, 0.15), lava)
    for (y, z, r) in [(0.12, 1.25, 0.2), (-0.14, 1.2, -0.3), (0.2, 0.9, 0.6), (-0.2, 0.85, -0.5)]:
        ell('body', (0.4 + abs(y) * 0.1, y, z), (0.02, 0.012, 0.12), lava, rot=(r, 0, 0))
    mirror(lambda s, k: rock('body', (0, 0.62 * s, 1.3), (0.3, 0.28, 0.28), stone, 4 + s))
    for y in (-0.18, 0, 0.18): ell('body', (-0.08, y, 1.58), (0.3, 0.015, 0.02), lava)  # lava cracks on the back: seen from above
    for i, y in enumerate((-0.2, 0.05, 0.25)):
        cone('body', (-0.3, y, 1.5), (-0.48, y * 1.4, 1.95 - i * 0.1), 0.13, crystal, seg=6, smooth=False)
    rock('head', (0.3, 0, 1.5), (0.2, 0.2, 0.18), stone, 9)
    rock('head', (0.37, 0, 1.62), (0.12, 0.22, 0.06), dark, 10)
    mirror(lambda s, k: ell('head', (0.48, 0.07 * s, 1.52), (0.02, 0.05, 0.022), lava))
    def limbs(s, k):
        A = 'arm' + k
        rock(A, (0.04, 0.72 * s, 0.97), (0.18, 0.17, 0.22), stone, 20 + s)
        rock(A, (0.12, 0.77 * s, 0.64), (0.17, 0.17, 0.2), dark, 22 + s)
        rock(A, (0.2, 0.8 * s, 0.33), (0.27, 0.25, 0.24), stone, 24 + s)
        ell(A, (0.12, 0.77 * s, 0.81), (0.1, 0.1, 0.03), lava)
        L = 'leg' + k
        rock(L, (0, 0.3 * s, 0.5), (0.22, 0.2, 0.25), stone, 30 + s)
        rock(L, (0.08, 0.32 * s, 0.13), (0.28, 0.23, 0.14), dark, 32 + s)
    mirror(limbs)

def boss():
    begin('boss')
    armor = M('boss_armor', (0.2, 0.17, 0.28), 0.35, metal=0.7)
    hi = M('boss_hi', (0.38, 0.28, 0.55), 0.3, metal=0.75)
    glow = M('boss_glow', (0.6, 0.25, 1.0), 0.2, emit=(0.6, 0.25, 1.0), estr=3)
    cape = M('boss_cape', (0.2, 0.04, 0.3), 0.75, double=True)
    wing = M('boss_wing', (0.22, 0.06, 0.34), 0.5, emit=(0.5, 0.15, 0.85), estr=0.15, double=True)
    horn = M('boss_horn', (0.05, 0.04, 0.06), 0.45)
    eyes = M('boss_eyes', (0.95, 0.85, 1), 0.1, emit=(0.9, 0.8, 1), estr=5)
    N('body', (0, 0, 1.0), 'root', bob(0.03))
    N('head', (0.06, 0, 1.74), 'body', timed('y', 0.12, 1.2))
    N('cape', (-0.17, 0, 1.58), 'body', timed('y', 0.06, 2.2))
    mirror(lambda s, k: (N('arm' + k, (0, 0.47 * s, 1.52), 'body', swing('z', 0.28, PI if s > 0 else 0)),
                         N('leg' + k, (0, 0.18 * s, 0.96), 'root', swing('z', 0.35, 0 if s > 0 else PI)),
                         N('wing' + k, (-0.17, 0.2 * s, 1.58), 'body', timed('x', 0.22 * s, 2.4))))
    ell('body', (0, 0, 0.98), (0.25, 0.3, 0.16), armor)
    ell('body', (0.05, 0, 1.36), (0.3, 0.36, 0.32), armor)
    ell('body', (0.07, 0, 1.12), (0.22, 0.27, 0.2), hi)
    ell('body', (0.33, 0, 1.38), (0.05, 0.08, 0.08), glow)
    for z in (1.22, 1.5): ell('body', (0.26, 0, z), (0.07, 0.2, 0.012), hi, rot=(0, 0.35 if z < 1.3 else -0.2, 0))
    for i in range(7):
        a = -PI * 0.75 + i / 6 * PI * 1.5
        cone('body', (0.22 * math.cos(a), 0.28 * math.sin(a), 0.92), (0.3 * math.cos(a), 0.36 * math.sin(a), 0.6), 0.1, hi if i % 2 else armor, seg=4, smooth=False)
    def side(s, k):
        ell('body', (0, 0.47 * s, 1.62), (0.23, 0.22, 0.18), hi)
        ell('body', (0.02, 0.48 * s, 1.56), (0.24, 0.2, 0.06), hi)
        for dx in (0.08, -0.1): cone('body', (dx, 0.5 * s, 1.7), (dx - 0.06, 0.66 * s, 2.02), 0.06, horn)
        A = 'arm' + k
        limb(A, (0, 0.5 * s, 1.5), (0.1, 0.55 * s, 1.15), 0.1, 0.09, armor)
        limb(A, (0.1, 0.55 * s, 1.15), (0.3, 0.55 * s, 1.0), 0.09, 0.1, armor)
        ell(A, (0.35, 0.55 * s, 0.98), (0.11, 0.1, 0.1), hi)
        for t in (-1, 0, 1): cone(A, (0.42, (0.55 + t * 0.04) * s, 0.95), (0.52, (0.55 + t * 0.05) * s, 0.86), 0.02, hi)
        L = 'leg' + k
        limb(L, (0, 0.18 * s, 0.96), (0.05, 0.2 * s, 0.5), 0.13, 0.11, armor)
        ell(L, (0.13, 0.2 * s, 0.52), (0.08, 0.1, 0.1), hi)
        cone(L, (0.18, 0.2 * s, 0.55), (0.32, 0.2 * s, 0.62), 0.05, horn)
        limb(L, (0.05, 0.2 * s, 0.5), (0.0, 0.2 * s, 0.1), 0.11, 0.12, armor)
        ell(L, (0.04, 0.2 * s, 0.33), (0.12, 0.13, 0.016), hi)
        ell(L, (0.08, 0.2 * s, 0.06), (0.2, 0.11, 0.07), hi)
        W = 'wing' + k
        S, E = (-0.17, 0.2 * s, 1.58), (-0.36, 0.8 * s, 2.12)
        tips = [(-0.18, 1.55 * s, 2.32), (-0.55, 1.65 * s, 1.72), (-0.78, 1.2 * s, 1.08)]
        membrane(W, [S, E, tips[0], (-0.42, 1.22 * s, 1.92), tips[1], (-0.62, 1.12 * s, 1.5), tips[2], (-0.32, 0.3 * s, 1.2)], wing, 0.02)
        limb(W, S, E, 0.05, 0.04, hi, seg=8)
        for t in tips:
            limb(W, E, t, 0.03, 0.008, hi, seg=6)
            ell(W, t, (0.03, 0.03, 0.03), hi)
        cone(W, E, (-0.36, 0.86 * s, 2.32), 0.04, horn, seg=6)
    mirror(side)
    # head: helm, slit eyes, great horns
    ell('head', (0.1, 0, 1.86), (0.16, 0.15, 0.17), armor)
    ell('head', (0.2, 0, 1.8), (0.08, 0.12, 0.1), hi)
    def hs(s, k):
        ell('head', (0.245, 0.06 * s, 1.87), (0.02, 0.045, 0.014), eyes, rot=(0.25 * s, 0, 0))
        chain('head', [(0.05, 0.12 * s, 1.96), (-0.04, 0.3 * s, 2.06), (-0.1, 0.43 * s, 2.26), (-0.02, 0.47 * s, 2.48), (0.12, 0.42 * s, 2.6)], 0.075, 0.008, horn)
    mirror(hs)
    for i in range(5): cone('head', (0.08 - abs(i - 2) * 0.03, (i - 2) * 0.05, 2.0), (0.06 - abs(i - 2) * 0.03, (i - 2) * 0.06, 2.16 - abs(i - 2) * 0.04), 0.022, hi, seg=6)
    # glaive in the right hand
    limb('armR', (0.3, -0.55, 0.25), (0.46, -0.55, 2.2), 0.026, 0.026, armor, seg=8)
    ell('armR', (0.47, -0.55, 2.24), (0.06, 0.06, 0.06), glow)
    for i in range(6):
        t = i / 5; a = -0.2 + t * 1.6
        ell('armR', (0.46 + 0.3 * math.sin(a), -0.55, 2.0 + 0.25 * math.cos(a)), (0.09, 0.016, 0.05), glow if i % 2 == 0 else hi, rot=(0, -a, 0))
    # cape
    def cp(v, u, j):
        y = (-0.36 + 0.72 * u) * (1 + 0.55 * v)
        x = -0.2 - 0.38 * v - 0.12 * math.cos(PI * (u - 0.5)) * v
        z = 1.58 - 1.45 * v + (0.07 if (j % 2 and v > 0.99) else 0)
        return (x, y, z)
    sheet('cape', 10, 10, cp, cape)

for fn in (wolf, salamander, yeti, bat, shaman, golem, boss): fn()

# ---- export: per kind, per node and material, indexed and quantized -------------------------
def b64(fmt, arr): return base64.b64encode(struct.pack('<%d%s' % (len(arr), fmt), *arr)).decode()
def to3(v): return (v.x, v.z, -v.y)   # Blender z-up -> three.js y-up

out = {}
for kind, d in DATA.items():
    names = d['order']; idx = {n: i for i, n in enumerate(names)}
    lo = Vector((1e9,) * 3); hi_ = Vector((-1e9,) * 3)
    for ob, _ in d['parts']:
        for v in ob.data.vertices: lo = Vector(map(min, lo, v.co)); hi_ = Vector(map(max, hi_, v.co))
    H = hi_.z; L = max(hi_.x - lo.x, hi_.y - lo.y)
    nodes = []
    for n in names:
        nd = d['nodes'][n]; par = nd['parent']
        rel = nd['pos'] - (d['nodes'][par]['pos'] if par else Vector())
        nodes.append({'n': n, 'p': idx[par] if par else -1, 'o': [round(c, 4) for c in to3(rel)], 'a': nd['anim']})
    mats, mat_idx, groups = [], {}, {}
    for ob, node in d['parts']:
        me = ob.data; m = me.materials[0]
        if m.name not in mat_idx: mat_idx[m.name] = len(mats); mats.append(json.loads(m['wm']))
        g = groups.setdefault((idx[node], mat_idx[m.name]), {'v': [], 'key': {}, 'i': []})
        piv = d['nodes'][node]['pos']
        me.calc_loop_triangles()
        cn = me.corner_normals
        for tri in me.loop_triangles:
            for li in tri.loops:
                co = me.vertices[me.loops[li].vertex_index].co
                nrm = cn[li].vector
                shade = 0.45 + 0.55 * min(1.0, max(0.0, co.z / max(0.3, 0.42 * H)))
                key = (round(co.x, 4), round(co.y, 4), round(co.z, 4), round(nrm.x, 2), round(nrm.y, 2), round(nrm.z, 2))
                k = g['key'].get(key)
                if k is None:
                    k = len(g['v']); g['key'][key] = k
                    g['v'].append((to3(co - piv), to3(nrm), shade))
                g['i'].append(k)
    chunks = []
    for (ni, mi), g in groups.items():
        ps = [p for p, _, _ in g['v']]
        c = [(min(p[a] for p in ps) + max(p[a] for p in ps)) / 2 for a in range(3)]
        h = [max(1e-4, (max(p[a] for p in ps) - min(p[a] for p in ps)) / 2) for a in range(3)]
        P = [int(round((p[a] - c[a]) / h[a] * 32767)) for p in ps for a in range(3)]
        Nn = [int(round(max(-1, min(1, nv[a])) * 127)) for _, nv, _ in g['v'] for a in range(3)]
        C = [int(round(s * 255)) for _, _, s in g['v']]
        assert len(g['v']) < 65536
        chunks.append({'n': ni, 'm': mi, 'c': [round(x, 5) for x in c], 'h': [round(x, 5) for x in h],
                       'P': b64('h', P), 'N': b64('b', Nn), 'C': base64.b64encode(bytes(C)).decode(), 'I': b64('H', g['i'])})
    out[kind] = {'H': round(H, 4), 'L': round(L, 4), 'nodes': nodes, 'mats': mats, 'chunks': chunks}
    print('monster', kind, 'tris', sum(len(g['i']) // 3 for g in groups.values()), 'H', round(H, 2), 'L', round(L, 2))

js = '// PROTOTYPE - NOT FOR PRODUCTION\n// Made by blender/monsters.py (Blender 4.5): the monsters as jointed meshes. Do not edit by hand.\nwindow.MONSTER_DATA = ' + json.dumps(out, separators=(',', ':')) + ';\n'
with open(os.path.join(GAME, 'assets', 'monsters.js'), 'w', encoding='utf-8') as f: f.write(js)
print('wrote monsters.js', len(js))

# ---- portraits ------------------------------------------------------------------------------
for eng in ('BLENDER_EEVEE_NEXT', 'BLENDER_EEVEE'):
    try: scene.render.engine = eng; break
    except TypeError: pass
scene.render.film_transparent = True
scene.render.resolution_x = scene.render.resolution_y = 384
scene.view_settings.view_transform = 'Standard'
world = bpy.data.worlds.new('w'); scene.world = world; world.use_nodes = True
world.node_tree.nodes['Background'].inputs['Color'].default_value = (0.32, 0.36, 0.48, 1)
world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.9

def sun(name, rot, energy, col):
    l = bpy.data.lights.new(name, 'SUN'); l.energy = energy; l.color = col; l.angle = 0.3
    o = bpy.data.objects.new(name, l); o.rotation_euler = rot; scene.collection.objects.link(o)
sun('key', (math.radians(40), math.radians(10), math.radians(-35)), 3.2, (1, 0.95, 0.88))
sun('rim', (math.radians(-60), math.radians(0), math.radians(160)), 4.0, (0.7, 0.8, 1))
cam_data = bpy.data.cameras.new('cam'); cam_data.type = 'ORTHO'
cam = bpy.data.objects.new('cam', cam_data); scene.collection.objects.link(cam); scene.camera = cam

def frame(kinds, direction=Vector((1.0, -0.85, 0.55))):
    lo = Vector((1e9,) * 3); hi_ = Vector((-1e9,) * 3)
    for k in kinds:
        for ob, _ in DATA[k]['parts']:
            for v in ob.data.vertices:
                w = ob.matrix_world @ v.co; lo = Vector(map(min, lo, w)); hi_ = Vector(map(max, hi_, w))
    c = (lo + hi_) / 2; size = max(hi_ - lo)
    cam.location = c + direction.normalized() * size * 4
    cam.rotation_euler = (c - cam.location).to_track_quat('-Z', 'Y').to_euler()
    cam_data.ortho_scale = size * 1.08; cam_data.clip_end = size * 20

for k in DATA:
    for k2, d in DATA.items(): d['col'].hide_render = k2 != k
    frame([k])
    scene.render.filepath = os.path.join(GAME, 'assets', k + '.png')
    bpy.ops.render.render(write_still=True)
    print('portrait', k)

if PREVIEW:   # every monster in a row at the game's angle, for a look
    x = 0
    for k, d in DATA.items():
        d['col'].hide_render = False
        size = max(out[k]['H'], out[k]['L'] * 0.8); sc = 1.0 / size * (2.4 if k == 'boss' else 1.0)
        for ob, _ in d['parts']: ob.matrix_world = Matrix.Translation((0, x, 0)) @ Matrix.Diagonal((sc, sc, sc, 1)) @ ob.matrix_world
        x += 1.6 if k != 'boss' else 3
    scene.render.resolution_x = 1600; scene.render.resolution_y = 600
    cam_data.type = 'PERSP'; cam_data.lens = 50
    frame(list(DATA), Vector((0.9, 0.0, 1.2)))
    cam.location.x += 1.0
    scene.render.filepath = PREVIEW
    bpy.ops.render.render(write_still=True)
    print('preview', PREVIEW)
