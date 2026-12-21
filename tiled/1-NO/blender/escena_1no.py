"""Cuadrante 1-NO de Valle del Alisio modelado en 3D con Blender (prueba de estilo detallado).

Cada punto se coloca en el MISMO sitio de pantalla que en el PNG original: el calco (traza.json)
da la fila de pantalla r y la cota; la cámara ortográfica inclinada TH grados convierte (r, z) en
Y del mundo. Así las terrazas, la senda en S y la cascada caen donde están en el dibujo.
Uso: /tmp/bpyenv/bin/python blender/escena_1no.py [--muestras 64] [--res 1254]
"""
import bpy, bmesh, json, math, os, random, sys
import numpy as np
from mathutils import Vector, Euler

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
args = sys.argv[1:]
def arg(k, d):
    return type(d)(args[args.index(k) + 1]) if k in args else d
PIXEL = '--pixel' in args
SAMPLES, RES = arg('--muestras', 64), arg('--res', 480 if PIXEL else 1254)
OUT = arg('--salida', os.path.join(ROOT, 'capturas', 'blender-1no.png'))

tr = json.load(open(os.path.join(ROOT, 'traza.json')))
TER = [list(r) for r in tr['terreno']]; COT = [[int(c) for c in r] for r in tr['cota']]
N = 30; S = 8                       # muestras por casilla
TH = math.radians(40); SN, CS = math.sin(TH), math.cos(TH)
H = 2.6                             # metros por cota
rng = np.random.default_rng(7); random.seed(7)
for x, y in ((18, 26), (21, 26)): COT[y][x] = 0

# ---------------------------------------------------------------- ruido
def vnoise(shape, cell, seed):
    r = np.random.default_rng(seed)
    gh, gw = shape[0] // cell + 2, shape[1] // cell + 2
    g = r.random((gh, gw))
    yy, xx = np.mgrid[0:shape[0], 0:shape[1]] / cell
    y0, x0 = yy.astype(int), xx.astype(int); fy, fx = yy - y0, xx - x0
    fy, fx = fy * fy * (3 - 2 * fy), fx * fx * (3 - 2 * fx)
    a, b, c, d = g[y0, x0], g[y0, x0 + 1], g[y0 + 1, x0], g[y0 + 1, x0 + 1]
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy
def fbm(shape, cell, seed, oct=4):
    t, amp, tot = 0, 1, 0
    for o in range(oct):
        t = t + amp * vnoise(shape, max(1, cell >> o), seed + o); tot += amp; amp *= .5
    return t / tot

M = N * S + 1
jx = (fbm((M, M), 16, 1) - .5) * .7; jy = (fbm((M, M), 16, 2) - .5) * .7
gy, gx = np.mgrid[0:M, 0:M] / S
cx = np.clip((gx + jx).astype(int), 0, N - 1); cy = np.clip((gy + jy).astype(int), 0, N - 1)
TT = np.array(TER)[cy, cx]; LV = np.array(COT)[cy, cx].astype(float)
# casillas exactas (sin vibración) para senda, escaleras y agua: deben quedar limpias
ex = np.clip(gx.astype(int), 0, N - 1); ey = np.clip(gy.astype(int), 0, N - 1)
TE = np.array(TER)[ey, ex]
for k in 'SWF': TT = np.where(TE == k, k, TT)
TT = np.where((TE == 'p') & (TT != 'p') & np.isin(TT, list('gC')) & (ey >= 9) & (ey <= 19) & (ex >= 18) & (ex <= 25), 'p', TT)
Z = LV * H

# sierra: picos piramidales nevados
peaks = [(1.5, 1.2, 5.5), (5, 2.2, 6), (8.2, .8, 5), (11.5, 2.6, 4.5), (3, 5.2, 4.2), (7, 5.8, 4), (13.5, 0.4, 4),
         (17, .2, 3.6), (21, 0.6, 4.4), (24.5, .4, 3.6), (28, 1.2, 4.6), (26.5, 3.8, 3.2), (0.6, 7.6, 3)]
pk = np.zeros((M, M))
peaks = [(px, py + 2.6, ph * .8) for px, py, ph in peaks]
for px, py, ph in peaks:
    d = np.maximum(abs(gx - px) * .85, 0) + abs(gy - py) * 1.25
    pk = np.maximum(pk, ph * H * .55 * (1 - d / (ph * .9)))
pk = np.maximum(pk, 1.2 + fbm((M, M), 5, 12) * 2.2) + (fbm((M, M), 6, 11) - .5) * 1.4
mt = TT == 'M'
Z = np.where(mt, 5 * H + np.maximum(pk, 0), Z)

# senda en S: banda de ~1 casilla alrededor del eje calcado, en rampa de la cota 3 a la 1
EJE = tr['senda_vertices']['eje']
seglen = [math.dist(EJE[k], EJE[k + 1]) for k in range(len(EJE) - 1)]; total = sum(seglen)
inreg = (gx >= 18) & (gx < 26) & (gy >= 9) & (gy < 18.05)
dmin = np.full((M, M), 9.0); tpar = np.zeros((M, M)); acc = 0
for k, ((ax, ay), (bx, by)) in enumerate(zip(EJE, EJE[1:])):
    dx, dy = bx - ax, by - ay; L2 = dx * dx + dy * dy
    t = np.clip(((gx - ax) * dx + (gy - ay) * dy) / L2, 0, 1)
    d = np.hypot(ax + t * dx - gx, ay + t * dy - gy)
    better = d < dmin; dmin = np.where(better, d, dmin); tpar = np.where(better, (acc + t * seglen[k]) / total, tpar)
    acc += seglen[k]
spath = inreg & (dmin <= .55)
TT = np.where(inreg & (TT == 'p') & ~spath, np.where(np.isin(np.array(TER)[ey, ex], ['g']), 'g', 'C'), TT)
TT = np.where(spath, 'p', TT)
Z = np.where(spath, (3 - 1.75 * tpar) * H, Z)
# escaleras: peldaños
def stairs(x0, x1, y0, y1, z0, z1):
    m = (gx >= x0) & (gx < x1 + 1) & (gy >= y0) & (gy < y1 + 1)
    t = np.clip((gy - y0) / (y1 + 1 - y0), 0, 1)
    steps = max(2, int(abs(z0 - z1) / .32))
    zq = z0 + (z1 - z0) * np.floor(t * steps) / steps
    return np.where(m, zq, None)
for args_ in ((19, 20, 7, 8, 4 * H, 3 * H), (21, 22, 18, 19, 1.25 * H, 1 * H), (18, 19, 23, 25, 1 * H, .1 * H),
              (19, 20, 26, 26, .1 * H, 0), (20, 21, 27, 29, 0, -.7 * H), (28, 29, 27, 29, 0, -.7 * H)):
    st = stairs(*args_); Z = np.where(st != None, st, Z).astype(float)

STAIRS = ((19, 20, 7, 8, 4 * H, 3 * H), (21, 22, 18, 19, 1.25 * H, 1 * H), (18, 19, 23, 25, 1 * H, .1 * H),
          (19, 20, 26, 26, .1 * H, 0), (20, 21, 27, 29, 0, -.7 * H), (28, 29, 27, 29, 0, -.7 * H))
# acantilados: interpolar cada racha vertical de roca entre la cota de arriba y la de abajo
rock = np.isin(TT, ['C', 'R', 'F'])
for j in range(M):
    i = 0
    while i < M:
        if rock[i, j]:
            k = i
            while k < M and rock[k, j]: k += 1
            zt = Z[i - 1, j] if i > 0 else Z[k, j] + H
            zb = Z[k, j] if k < M else zt - H
            if zb > zt: zt, zb = zb, zt
            n = k - i + 1
            for t in range(i, k):
                f = (t - i + 1) / n
                Z[t, j] = zt + (zb - zt) * (f ** 1.6)
            i = k
        else: i += 1
crag = (fbm((M, M), 3, 21) - .5) * 1.1
Z = np.where(np.isin(TT, ['C', 'R']), Z + crag, Z)
Z = np.where(TT == 'R', Z + .5, Z)
Z = np.where(TT == 'W', np.array(COT)[ey, ex] * H - .25, Z)
# suavizado ligero fuera de escaleras y agua
soft = Z.copy()
soft[1:-1, 1:-1] = (Z[:-2, 1:-1] + Z[2:, 1:-1] + Z[1:-1, :-2] + Z[1:-1, 2:] + 2 * Z[1:-1, 1:-1]) / 6
keep = np.isin(TE, ['S', 'W', 'F'])
Z = np.where(keep, Z, soft)

# ---------------------------------------------------------------- pantalla -> mundo
def world(sx, r, z):
    return Vector((sx, (-r - z * SN) / CS, z))
ZB = np.where(TT == 'M', 5 * H, Z)
Y = (-gy - ZB * SN) / CS
for i in range(1, M):     # sin voladizos: hacia el sur Y nunca crece
    Y[i] = np.minimum(Y[i], Y[i - 1] - 1e-4)

def zat(sx, r):
    i = int(np.clip(round(r * S), 0, M - 1)); j = int(np.clip(round(sx * S), 0, M - 1)); return float(Z[i, j])

# ---------------------------------------------------------------- utilidades de Blender
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
col = scene.collection

def mat(name, color, rough=.8, **kw):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1); b.inputs['Roughness'].default_value = rough
    for k, v in kw.items(): b.inputs[k].default_value = v
    return m

def add(obj, m=None, parent=None):
    col.objects.link(obj)
    if m: obj.data.materials.append(m)
    if parent: obj.parent = parent
    return obj

def box(name, size, loc, m, rot=(0, 0, 0), bevel=0.0):
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); o.location = loc; o.rotation_euler = rot
    if bevel:
        md = o.modifiers.new('b', 'BEVEL'); md.width = bevel; md.segments = 2
    return add(o, m)

def prim(kind, name, loc, m, **kw):
    getattr(bpy.ops.mesh, 'primitive_' + kind + '_add')(location=loc, **kw)
    o = bpy.context.active_object; o.name = name
    if m: o.data.materials.append(m)
    return o

def shade_smooth(o):
    for p in o.data.polygons: p.use_smooth = True

# ---------------------------------------------------------------- materiales
def terrain_material():
    m = bpy.data.materials.new('terreno'); m.use_nodes = True
    nt = m.node_tree; N_ = nt.nodes; L = nt.links
    bsdf = N_['Principled BSDF']; bsdf.inputs['Roughness'].default_value = .9
    tex = N_.new('ShaderNodeTexCoord'); geo = N_.new('ShaderNodeNewGeometry')
    attr = N_.new('ShaderNodeVertexColor'); attr.layer_name = 'mascara'
    attr2 = N_.new('ShaderNodeVertexColor'); attr2.layer_name = 'mascara2'
    sep = N_.new('ShaderNodeSeparateColor'); L.new(attr.outputs['Color'], sep.inputs[0])
    sep2 = N_.new('ShaderNodeSeparateColor'); L.new(attr2.outputs['Color'], sep2.inputs[0])
    nz = N_.new('ShaderNodeSeparateXYZ'); L.new(geo.outputs['Normal'], nz.inputs[0])
    def ramp(inp, stops):
        r = N_.new('ShaderNodeValToRGB'); e = r.color_ramp.elements
        e[0].position, e[0].color = stops[0][0], (*stops[0][1], 1)
        e[1].position, e[1].color = stops[-1][0], (*stops[-1][1], 1)
        for p, c in stops[1:-1]:
            el = e.new(p); el.color = (*c, 1)
        L.new(inp, r.inputs[0]); return r
    def noise(scale, detail=6, vec=None, mapping=None):
        n = N_.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = detail
        if mapping is not None:
            mp = N_.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = mapping
            L.new(tex.outputs['Object'], mp.inputs[0]); L.new(mp.outputs[0], n.inputs['Vector'])
        else: L.new(tex.outputs['Object'], n.inputs['Vector'])
        return n
    def voronoi(scale, mapping):
        v = N_.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = scale; v.feature = 'DISTANCE_TO_EDGE'
        mp = N_.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = mapping
        L.new(tex.outputs['Object'], mp.inputs[0]); L.new(mp.outputs[0], v.inputs['Vector']); return v
    def mix(a, b, fac, blend='MIX'):
        mx = N_.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = blend
        L.new(fac, mx.inputs['Factor']); L.new(a, mx.inputs[6]); L.new(b, mx.inputs[7]); return mx.outputs[2]
    def cramp(inp, stops):
        r = ramp(inp, stops); r.color_ramp.interpolation = 'CONSTANT'; return r
    def vor(scale, mapping=(1, 1, 1), offset=(0, 0, 0), feature='F1'):
        v = N_.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = scale; v.feature = feature
        mp = N_.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = mapping; mp.inputs['Location'].default_value = offset
        L.new(tex.outputs['Object'], mp.inputs[0]); L.new(mp.outputs[0], v.inputs['Vector']); return v
    def spots(base, v, radius, color, out='Distance'):
        lt = N_.new('ShaderNodeMath'); lt.operation = 'LESS_THAN'; lt.inputs[1].default_value = radius
        L.new(v.outputs[out], lt.inputs[0])
        rgb = N_.new('ShaderNodeRGB'); rgb.outputs[0].default_value = (*color, 1)
        return mix(base, rgb.outputs[0], lt.outputs[0])
    # hierba: manchas de tono + matas oscuras + briznas claras
    gp = noise(1.1, 2); grass = cramp(gp.outputs['Fac'], [(0, (.16, .42, .06)), (.47, (.24, .52, .08)), (.6, (.33, .62, .10))]).outputs[0]
    grass = spots(grass, vor(3.4), .2, (.08, .27, .05))
    grass = spots(grass, vor(3.4, offset=(.07, .1, 0)), .13, (.16, .40, .05))
    grass = spots(grass, vor(5, offset=(3.1, 1.7, 0)), .1, (.50, .76, .16))
    # roca: bloques verticales (ladrillo alargado) con grietas oscuras y vetas
    oc = N_.new('ShaderNodeSeparateXYZ'); L.new(tex.outputs['Object'], oc.inputs[0])
    sx_ = N_.new('ShaderNodeMath'); sx_.operation = 'MULTIPLY_ADD'; sx_.inputs[1].default_value = .6
    L.new(oc.outputs['Y'], sx_.inputs[0]); L.new(oc.outputs['X'], sx_.inputs[2])
    cv = N_.new('ShaderNodeCombineXYZ'); L.new(sx_.outputs[0], cv.inputs[0]); L.new(oc.outputs['Z'], cv.inputs[1])
    dn = N_.new('ShaderNodeTexNoise'); dn.inputs['Scale'].default_value = 1.3; L.new(tex.outputs['Object'], dn.inputs['Vector'])
    dv = N_.new('ShaderNodeVectorMath'); dv.operation = 'MULTIPLY_ADD'; dv.inputs[1].default_value = (.35, .35, 0)
    L.new(dn.outputs['Color'], dv.inputs[0]); L.new(cv.outputs[0], dv.inputs[2])
    br = N_.new('ShaderNodeTexBrick'); L.new(dv.outputs[0], br.inputs['Vector'])
    br.inputs['Scale'].default_value = .75; br.inputs['Mortar Size'].default_value = .03
    br.inputs['Color1'].default_value = (.34, .25, .38, 1); br.inputs['Color2'].default_value = (.45, .35, .48, 1)
    br.inputs['Mortar'].default_value = (.10, .06, .13, 1); br.offset = .5; br.squash = 1
    br.inputs['Brick Width'].default_value = .42; br.inputs['Row Height'].default_value = 1.1
    rn = noise(1.6, 1); rock = mix(br.outputs['Color'], cramp(rn.outputs['Fac'], [(0, (.30, .22, .34)), (.42, (.42, .32, .46)), (.62, (.56, .46, .58))]).outputs[0], rn.outputs['Fac'], 'OVERLAY')
    vc = vor(2.2, (2.4, 2.4, .5), feature='DISTANCE_TO_EDGE')
    lt = N_.new('ShaderNodeMath'); lt.operation = 'LESS_THAN'; lt.inputs[1].default_value = .05; L.new(vc.outputs['Distance'], lt.inputs[0])
    crack = N_.new('ShaderNodeRGB'); crack.outputs[0].default_value = (.12, .07, .15, 1); rock = mix(rock, crack.outputs[0], lt.outputs[0])
    # senda: tierra en tres tonos con piedrecitas claras de borde oscuro
    pn = noise(2.2, 3); path = cramp(pn.outputs['Fac'], [(0, (.74, .52, .26)), (.45, (.84, .63, .34)), (.6, (.91, .73, .44))]).outputs[0]
    pv = vor(5.5, offset=(7, 3, 0)); path = spots(path, pv, .19, (.58, .40, .20)); path = spots(path, pv, .12, (.96, .88, .68))
    path = spots(path, vor(8, offset=(1, 9, 0)), .07, (.66, .46, .24))
    # agua: ondas con reflejos blancos
    wv = N_.new('ShaderNodeTexWave'); wv.inputs['Scale'].default_value = 1.6; wv.inputs['Distortion'].default_value = 7
    wv.inputs['Detail'].default_value = 3; L.new(tex.outputs['Object'], wv.inputs['Vector'])
    water = cramp(wv.outputs['Fac'], [(0, (.08, .38, .82)), (.55, (.16, .52, .93)), (.86, (.55, .82, 1)), (.94, (1, 1, 1))]).outputs[0]
    fn = noise(1.5, 6, mapping=(12, 12, .4)); fall = cramp(fn.outputs['Fac'], [(0, (.10, .42, .88)), (.42, (.28, .64, .98)), (.55, (.68, .88, 1)), (.64, (1, 1, 1))]).outputs[0]
    snow = cramp(noise(3, 3).outputs['Fac'], [(0, (.60, .62, .86)), (.45, (.82, .86, 1)), (.58, (1, 1, 1))])
    sb = N_.new('ShaderNodeTexBrick'); L.new(tex.outputs['Object'], sb.inputs['Vector'])
    sb.inputs['Scale'].default_value = 1; sb.inputs['Brick Width'].default_value = .9; sb.inputs['Row Height'].default_value = .38
    sb.inputs['Color1'].default_value = (.80, .77, .74, 1); sb.inputs['Color2'].default_value = (.70, .67, .66, 1); sb.inputs['Mortar'].default_value = (.32, .29, .30, 1)
    sb.inputs['Mortar Size'].default_value = .04
    class _O: pass
    stone = _O(); stone.outputs = [sb.outputs['Color']]
    # mezcla: roca por pendiente o máscara
    slope = ramp(nz.outputs['Z'], [(.62, (1, 1, 1)), (.8, (0, 0, 0))])
    rockf = N_.new('ShaderNodeMath'); rockf.operation = 'MAXIMUM'; rockf.use_clamp = True
    L.new(slope.outputs[0], rockf.inputs[0]); L.new(sep.outputs[2], rockf.inputs[1])
    c = mix(grass, rock, rockf.outputs[0])
    c = mix(c, path, sep.outputs[0])
    sn = N_.new('ShaderNodeMath'); sn.operation = 'MULTIPLY'; L.new(sep2.outputs[0], sn.inputs[0])
    hz = N_.new('ShaderNodeSeparateXYZ'); L.new(tex.outputs['Object'], hz.inputs[0])
    hr = ramp(hz.outputs['Z'], [(.0, (0, 0, 0)), (1, (1, 1, 1))]); hr.color_ramp.elements[0].position = 0
    snowmask = N_.new('ShaderNodeMapRange'); L.new(hz.outputs['Z'], snowmask.inputs[0])
    snowmask.inputs[1].default_value = 5 * H + 1.2; snowmask.inputs[2].default_value = 5 * H + 2.6
    sm2 = N_.new('ShaderNodeMath'); sm2.operation = 'MULTIPLY'; L.new(snowmask.outputs[0], sm2.inputs[0]); L.new(sep2.outputs[0], sm2.inputs[1])
    sm3 = N_.new('ShaderNodeMath'); sm3.operation = 'MULTIPLY'; sm3.use_clamp = True
    L.new(sm2.outputs[0], sm3.inputs[0]); L.new(ramp(nz.outputs['Z'], [(.25, (0, 0, 0)), (.55, (1, 1, 1))]).outputs[0], sm3.inputs[1])
    c = mix(c, snow.outputs[0], sm3.outputs[0])
    c = mix(c, stone.outputs[0], sep2.outputs[2])
    c = mix(c, water, sep.outputs[1])
    c = mix(c, fall, sep2.outputs[1])
    L.new(c, bsdf.inputs['Base Color'])
    # brillo del agua
    wr = N_.new('ShaderNodeMapRange'); L.new(sep.outputs[1], wr.inputs[0]); wr.inputs[3].default_value = .9; wr.inputs[4].default_value = .15
    L.new(wr.outputs[0], bsdf.inputs['Roughness'])
    # relieve: columnas de roca + grano
    bump = N_.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = .55
    bmix = N_.new('ShaderNodeMath'); bmix.operation = 'ADD'
    L.new(br.outputs['Fac'], bmix.inputs[0]); L.new(rn.outputs['Fac'], bmix.inputs[1])
    L.new(bmix.outputs[0], bump.inputs['Height']); L.new(bump.outputs[0], bsdf.inputs['Normal'])
    return m

# ---------------------------------------------------------------- terreno
verts = [(float(gx[i, j]), float(Y[i, j]), float(Z[i, j])) for i in range(M) for j in range(M)]
faces = [(i * M + j, i * M + j + 1, (i + 1) * M + j + 1, (i + 1) * M + j) for i in range(M - 1) for j in range(M - 1)]
me = bpy.data.meshes.new('terreno'); me.from_pydata(verts, [], faces); me.update()
ca = me.color_attributes.new('mascara', 'FLOAT_COLOR', 'POINT'); cb = me.color_attributes.new('mascara2', 'FLOAT_COLOR', 'POINT')
tflat = TT.ravel(); teflat = TE.ravel()
for k in range(M * M):
    t = tflat[k]; te = teflat[k]
    ca.data[k].color = (1. if t in 'p' else 0., 1. if te == 'W' else 0., 1. if t in 'CRM' else 0., 1)
    cb.data[k].color = (1. if t == 'M' else 0., 1. if te == 'F' else 0., 1. if te == 'S' else 0., 1)
for p in me.polygons: p.use_smooth = True
terr = add(bpy.data.objects.new('terreno', me), terrain_material())

# ---------------------------------------------------------------- materiales de objetos
M_ = dict(
    plaster=mat('enlucido', (.93, .84, .66), .85), plaster2=mat('enlucido-rosa', (.95, .78, .60), .85),
    roof=mat('teja', (.72, .27, .12), .6), roof2=mat('teja-clara', (.85, .42, .18), .6),
    wood=mat('madera', (.42, .22, .10), .7), wood2=mat('madera-clara', (.62, .38, .18), .7),
    shutter=mat('postigo', (.12, .38, .20), .6), glass=mat('cristal', (.05, .12, .18), .15),
    stone=mat('piedra', (.62, .58, .55), .9), dark=mat('oscuro', (.02, .015, .02), 1),
    canvas=mat('lona', (.92, .80, .55), .9), iron=mat('hierro', (.15, .15, .16), .4, **{'Metallic': .8}),
    lamp=mat('luz', (1, .8, .4), .5, **{'Emission Color': (1, .75, .35, 1), 'Emission Strength': 6}),
    leaf=mat('hoja', (.13, .36, .10), .8), leaf2=mat('hoja-clara', (.30, .55, .12), .8), pine=mat('pino', (.06, .26, .12), .8),
    pine2=mat('pino-claro', (.12, .38, .14), .8), bark=mat('corteza', (.30, .17, .08), .9),
    blossom=mat('cerezo', (.98, .55, .72), .7), foam=mat('espuma', (.95, .98, 1), .3),
    flowerY=mat('flor-amarilla', (1, .8, .1), .6), flowerW=mat('flor-blanca', (1, .97, .92), .6), flowerP=mat('flor-rosa', (1, .45, .6), .6),
)
leafjit = [mat(f'hoja{i}', c, .8) for i, c in enumerate([(.15, .40, .10), (.22, .48, .12), (.30, .56, .14), (.10, .32, .09)])]

def roof_tiles(m):
    """teja árabe: ondas en relieve sobre el material de tejado"""
    nt = m.node_tree; N_ = nt.nodes; L = nt.links
    tc = N_.new('ShaderNodeTexCoord'); w = N_.new('ShaderNodeTexWave'); w.inputs['Scale'].default_value = 3.2
    w.wave_type = 'BANDS'; w.bands_direction = 'X'; L.new(tc.outputs['Object'], w.inputs['Vector'])
    w2 = N_.new('ShaderNodeTexWave'); w2.inputs['Scale'].default_value = 1.6; w2.bands_direction = 'Y'; L.new(tc.outputs['Object'], w2.inputs['Vector'])
    ad = N_.new('ShaderNodeMath'); ad.operation = 'MULTIPLY'; L.new(w.outputs['Fac'], ad.inputs[0]); L.new(w2.outputs['Fac'], ad.inputs[1])
    b = N_.new('ShaderNodeBump'); b.inputs['Strength'].default_value = .8; L.new(ad.outputs[0], b.inputs['Height'])
    L.new(b.outputs[0], N_['Principled BSDF'].inputs['Normal'])
roof_tiles(M_['roof']); roof_tiles(M_['roof2'])

# ---------------------------------------------------------------- texturas pixel art de los objetos
def _nodes(m):
    nt = m.node_tree; return nt.nodes, nt.links, nt.nodes['Principled BSDF'], nt.nodes.new('ShaderNodeTexCoord')
def _cramp(N_, L, inp, stops):
    r = N_.new('ShaderNodeValToRGB'); r.color_ramp.interpolation = 'CONSTANT'; e = r.color_ramp.elements
    e[0].position, e[0].color = stops[0][0], (*stops[0][1], 1); e[1].position, e[1].color = stops[1][0], (*stops[1][1], 1)
    for pp, c in stops[2:]: el = e.new(pp); el.color = (*c, 1)
    L.new(inp, r.inputs[0]); return r.outputs[0]
def tones(c, k):
    return tuple(min(1, v * k) for v in c)
def tex_brick(m, c1, c2, mortar, scale, w, h, mortar_size=.03, swap=False):
    N_, L, b, tc = _nodes(m); br = N_.new('ShaderNodeTexBrick')
    if swap:
        sp = N_.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], sp.inputs[0]); cb = N_.new('ShaderNodeCombineXYZ')
        L.new(sp.outputs['X'], cb.inputs[0]); L.new(sp.outputs['Z'], cb.inputs[1]); L.new(cb.outputs[0], br.inputs['Vector'])
    else: L.new(tc.outputs['Object'], br.inputs['Vector'])
    br.inputs['Scale'].default_value = scale; br.inputs['Brick Width'].default_value = w; br.inputs['Row Height'].default_value = h
    br.inputs['Mortar Size'].default_value = mortar_size
    br.inputs['Color1'].default_value = (*c1, 1); br.inputs['Color2'].default_value = (*c2, 1); br.inputs['Mortar'].default_value = (*mortar, 1)
    L.new(br.outputs['Color'], b.inputs['Base Color'])
def tex_noise(m, c, scale, spread=(.65, 1, 1.3), cuts=(.44, .58), speck=None):
    N_, L, b, tc = _nodes(m); n = N_.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = 3
    L.new(tc.outputs['Object'], n.inputs['Vector'])
    out = _cramp(N_, L, n.outputs['Fac'], [(0, tones(c, spread[0])), (cuts[0], tones(c, spread[1])), (cuts[1], tones(c, spread[2]))])
    if speck:
        v = N_.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = speck[0]; L.new(tc.outputs['Object'], v.inputs['Vector'])
        lt = N_.new('ShaderNodeMath'); lt.operation = 'LESS_THAN'; lt.inputs[1].default_value = speck[1]; L.new(v.outputs['Distance'], lt.inputs[0])
        mx = N_.new('ShaderNodeMix'); mx.data_type = 'RGBA'; L.new(lt.outputs[0], mx.inputs['Factor']); L.new(out, mx.inputs[6])
        mx.inputs[7].default_value = (*speck[2], 1); out = mx.outputs[2]
    L.new(out, b.inputs['Base Color'])
def tex_wood(m, c, scale=5):
    N_, L, b, tc = _nodes(m); w = N_.new('ShaderNodeTexWave'); w.inputs['Scale'].default_value = scale; w.inputs['Distortion'].default_value = 3
    w.bands_direction = 'Z'; L.new(tc.outputs['Object'], w.inputs['Vector'])
    L.new(_cramp(N_, L, w.outputs['Fac'], [(0, tones(c, .7)), (.4, c), (.75, tones(c, 1.3))]), b.inputs['Base Color'])

tex_brick(M_['roof'], (.80, .33, .14), (.70, .26, .10), (.36, .11, .05), 1, .32, .22, .05)
tex_brick(M_['roof2'], (.90, .45, .18), (.80, .37, .14), (.42, .16, .06), 1, .32, .22, .05)
tex_noise(M_['plaster'], (.93, .84, .66), 2.5, (.9, 1, 1.05), (.35, .7), (9, .05, (.78, .68, .52)))
tex_noise(M_['plaster2'], (.95, .78, .60), 2.5, (.9, 1, 1.05), (.35, .7), (9, .05, (.80, .62, .46)))
tex_brick(M_['stone'], (.66, .62, .60), (.56, .53, .52), (.28, .25, .26), 1, .45, .22, .04, swap=True)
for k in ('wood', 'wood2'): tex_wood(M_[k], M_[k].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value[:3])
tex_noise(M_['canvas'], (.92, .80, .55), 3, (.8, 1, 1.08))
for mm in leafjit + [M_['leaf'], M_['leaf2']]:
    tex_noise(mm, mm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value[:3], 3.2, (.55, 1, 1.45), (.42, .6), (7, .1, (.62, .86, .28)))
for mm in (M_['pine'], M_['pine2']):
    tex_noise(mm, mm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value[:3], 4, (.55, 1, 1.6), (.45, .62), (8, .08, (.32, .62, .30)))
tex_noise(M_['blossom'], (.98, .55, .72), 3.5, (.75, 1, 1.15), (.42, .6), (8, .12, (1, .9, .95)))
tex_noise(M_['bark'], (.30, .17, .08), 6, (.7, 1, 1.3))

# ---------------------------------------------------------------- objetos
def ground(sx, r):
    z = zat(sx, r); return world(sx, r, z)

def gable(name, w, d, h, ridge, base, m):
    """tejado a dos aguas con alero, cumbrera paralela a la fachada (se ve faldón y fachada)"""
    me = bpy.data.meshes.new(name); bm = bmesh.new(); ov = .35; th = .18
    x0, x1 = -w / 2 - ov, w / 2 + ov; y0, y1 = -d / 2 - ov, d / 2 + ov
    pts = [(x0, y0, h - .1), (x1, y0, h - .1), (x1, 0, h + ridge), (x0, 0, h + ridge), (x0, y1, h - .1), (x1, y1, h - .1)]
    vs = [bm.verts.new(p) for p in pts]
    bm.faces.new((vs[0], vs[1], vs[2], vs[3])); bm.faces.new((vs[3], vs[2], vs[5], vs[4]))
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); o.location = base
    s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = th
    add(o, m)
    # hastiales
    me2 = bpy.data.meshes.new(name + '-hastial'); bm = bmesh.new()
    for sx in (-w / 2, w / 2):
        a = bm.verts.new((sx, -d / 2, h)); b = bm.verts.new((sx, d / 2, h)); c = bm.verts.new((sx, 0, h + ridge - .1))
        bm.faces.new((a, b, c))
    bm.to_mesh(me2); bm.free()
    g = bpy.data.objects.new(name + '-hastial', me2); g.location = base; add(g, M_['plaster'])

def house(name, sx, r, w, d, h, ridge=1.6, plaster='plaster', roof='roof', door_dx=0, windows=(-1, 1), chimney=None, balcony=False):
    base = ground(sx, r); base.y += d / 2 + .05     # fachada en la fila r
    box(name + '-zocalo', (w + .1, d + .1, .45), base + Vector((0, 0, .22)), M_['stone'], bevel=.05)
    box(name, (w, d, h), base + Vector((0, 0, h / 2)), M_[plaster], bevel=.04)
    gable(name + '-tejado', w, d, h, ridge, base, M_[roof])
    fy = base.y - d / 2 - .03
    dz = base.z
    box(name + '-puerta', (.95, .12, 1.75), Vector((base.x + door_dx, fy, dz + .9)), M_['wood'], bevel=.03)
    box(name + '-dintel', (1.25, .16, .22), Vector((base.x + door_dx, fy, dz + 1.9)), M_['stone'])
    box(name + '-escalon', (1.3, .45, .18), Vector((base.x + door_dx, fy - .2, dz + .09)), M_['stone'])
    for wx in windows:
        x = base.x + door_dx + wx * (w / 2 - .85) if abs(wx) == 1 else base.x + wx
        box(name + '-ventana', (.7, .1, .8), Vector((x, fy, dz + h * .55)), M_['glass'])
        for s in (-1, 1): box(name + '-postigo', (.28, .1, .85), Vector((x + s * .5, fy - .02, dz + h * .55)), M_['shutter'], bevel=.02)
        box(name + '-alfeizar', (.9, .2, .08), Vector((x, fy - .06, dz + h * .55 - .45)), M_['stone'])
        if balcony:
            for k in range(3): prim('ico_sphere', 'maceta', Vector((x - .25 + k * .25, fy - .15, dz + h * .55 - .35)), random.choice([M_['flowerP'], M_['flowerY'], leafjit[1]]), radius=.13, subdivisions=1)
    if chimney is not None:
        box(name + '-chimenea', (.5, .5, 1.3), base + Vector((chimney, .4, h + ridge * .6)), M_['plaster'], bevel=.03)
    return base

def conifer(sx, r, s=1.0, m=None):
    b = ground(sx, r)
    prim('cylinder', 'tronco', b + Vector((0, 0, .35 * s)), M_['bark'], radius=.14 * s, depth=.7 * s, vertices=8)
    m = m or random.choice([M_['pine'], M_['pine2']])
    for k, (rad, z, hh) in enumerate(((1.05, .6, 1.5), (.82, 1.35, 1.3), (.58, 2.05, 1.1), (.34, 2.65, .8))):
        o = prim('cone', 'copa', b + Vector((0, 0, (z + hh / 2) * s)), m, radius1=rad * s, radius2=0, depth=hh * s, vertices=14)
        o.rotation_euler.z = random.random() * 3
        md = o.modifiers.new('d', 'DISPLACE'); md.strength = .12 * s
        tx = bpy.data.textures.get('ruido') or bpy.data.textures.new('ruido', 'CLOUDS'); tx.noise_scale = .25; md.texture = tx
        sub = o.modifiers.new('sub', 'SUBSURF'); sub.levels = 1; o.modifiers.move(1, 0)

def leafy(sx, r, s=1.0, m=None):
    b = ground(sx, r)
    prim('cylinder', 'tronco', b + Vector((0, 0, .6 * s)), M_['bark'], radius=.17 * s, depth=1.2 * s, vertices=8)
    for k in range(7):
        a = k / 7 * 6.28; rr = .55 * s if k else 0
        p = b + Vector((math.cos(a) * rr, math.sin(a) * rr * .6, (1.5 + (0 if k else .5) + random.random() * .3) * s))
        o = prim('ico_sphere', 'copa', p, m or random.choice(leafjit), radius=(.62 + random.random() * .2) * s, subdivisions=3)
        md = o.modifiers.new('d', 'DISPLACE'); md.strength = .18 * s
        tx = bpy.data.textures.get('ruido2') or bpy.data.textures.new('ruido2', 'CLOUDS'); tx.noise_scale = .18; md.texture = tx
        shade_smooth(o)

def bush(sx, r, m=None, flowers=None, n=3):
    b = ground(sx, r)
    for k in range(n):
        o = prim('ico_sphere', 'mata', b + Vector((random.uniform(-.35, .35), random.uniform(-.2, .2), .22)), m or random.choice(leafjit), radius=random.uniform(.25, .38), subdivisions=2)
        shade_smooth(o)
    if flowers:
        for k in range(9):
            prim('ico_sphere', 'flor', b + Vector((random.uniform(-.55, .55), random.uniform(-.3, .3), random.uniform(.3, .5))), flowers, radius=.07, subdivisions=1)

def fence(x0, x1, r):
    n = int((x1 - x0) / .9) + 1
    for k in range(n):
        x = x0 + k * (x1 - x0) / max(1, n - 1); b = ground(x, r)
        box('poste', (.14, .14, .9), b + Vector((0, 0, .45)), M_['wood2'], bevel=.02)
    for hz in (.35, .7):
        a = ground(x0, r); c = ground(x1, r)
        box('travesano', (x1 - x0, .08, .1), (a + c) / 2 + Vector((0, 0, hz)), M_['wood2'])

def crate(sx, r, n=2):
    b = ground(sx, r)
    for k in range(n):
        box('caja', (.55, .55, .5), b + Vector((k * .6 - .3, 0, .25)), M_['wood2'], bevel=.03)
    box('caja', (.5, .5, .45), b + Vector((0, 0, .72)), M_['wood2'], bevel=.03)

for x0, x1, y0, y1, z0, z1 in STAIRS:
    n = max(2, int(abs(z0 - z1) / .32)); rows = y1 + 1 - y0
    for k in range(n):
        r = y0 + (k + .5) * rows / n; z = z0 + (z1 - z0) * k / n
        c = world((x0 + x1 + 1) / 2, r, z)
        box('peldano', (x1 + 1 - x0 - .1, rows / n / CS + .05, .3), c + Vector((0, 0, -.12)), M_['stone'], bevel=.04)
    for sx in (x0 + .05, x1 + .95):
        a = world(sx, y0, z0); b = world(sx, y1 + 1, z1)
        box('murete', (.22, (a - b).length, .5), (a + b) / 2 + Vector((0, 0, .15)), M_['stone'], rot=(math.atan2(a.z - b.z, a.y - b.y), 0, 0), bevel=.03)
# casa superior (5 casillas de ancho, fachada en la fila 5.7)
house('casa-superior', 18.2, 5.75, 5.2, 3.0, 2.5, chimney=1.4, windows=(-1, 1), balcony=True)
crate(15.6, 5.6); crate(20.8, 5.6, 1)
# templete
tb = ground(23.3, 5.4)
for dx in (-.55, .55):
    for dy in (-.45, .45): prim('cylinder', 'columna', tb + Vector((dx, dy, .8)), M_['stone'], radius=.1, depth=1.6, vertices=10)
box('templete-base', (1.6, 1.4, .2), tb + Vector((0, 0, .1)), M_['stone'], bevel=.03)
o = prim('cone', 'templete-techo', tb + Vector((0, 0, 1.95)), M_['stone'], radius1=1.0, radius2=.1, depth=.8, vertices=8)
fence(13.3, 17.6, 6.5); fence(20.2, 25.2, 6.5)

# mina dentro del frente de roca: hueco oscuro + entibado
mb = ground(8.5, 17.9)
box('mina-hueco', (1.9, 2.5, 2.3), mb + Vector((0, 1.0, 1.15)), M_['dark'])
for dx in (-1.05, 1.05): box('mina-pie', (.32, .32, 2.6), mb + Vector((dx, -.1, 1.3)), M_['wood'], bevel=.03)
box('mina-viga', (2.9, .38, .42), mb + Vector((0, -.15, 2.7)), M_['wood'], bevel=.04)
box('mina-tejadillo', (3.3, .8, .16), mb + Vector((0, -.25, 3.05)), M_['wood2'], rot=(math.radians(-12), 0, 0), bevel=.03)
prim('cylinder', 'mina-rueda', mb + Vector((0, -.38, 2.72)), M_['wood2'], radius=.25, depth=.08, vertices=16, rotation=(math.radians(90), 0, 0))
# vía: dos carriles y traviesas desde la boca hasta la vagoneta
rail = [(8.5, 18.0), (8.8, 19.0), (9.6, 20.1), (10.8, 21.0), (12.2, 21.7), (13.6, 22.1), (15.0, 22.3)]
for (ax, ar), (bx, br) in zip(rail, rail[1:]):
    a = ground(ax, ar); b = ground(bx, br); dv = b - a; L_ = dv.length; ang = math.atan2(dv.y, dv.x)
    for k in range(int(L_ / .45)):
        p = a + dv * (k / max(1, int(L_ / .45)))
        box('traviesa', (.22, .95, .08), p + Vector((0, 0, .05)), M_['wood'], rot=(0, 0, ang))
    for s in (-.32, .32):
        off = Vector((-math.sin(ang) * s, math.cos(ang) * s, .12))
        box('carril', (L_ + .05, .06, .06), (a + b) / 2 + off, M_['iron'], rot=(0, 0, ang))
vb = ground(13.3, 22.1)
box('vagoneta', (1.3, .8, .55), vb + Vector((0, 0, .55)), M_['wood2'], bevel=.04)
box('vagoneta-mineral', (1.1, .6, .2), vb + Vector((0, 0, .85)), M_['stone'])
for dx in (-.4, .4):
    for dy in (-.42, .42): prim('cylinder', 'rueda', vb + Vector((dx, dy, .2)), M_['iron'], radius=.18, depth=.08, vertices=12, rotation=(math.radians(90), 0, 0))

# casetas y tienda del patio
house('caseta-izquierda', 7.2, 21.1, 3.4, 2.4, 2.0, ridge=1.3, roof='roof2', windows=(1,))
house('caseta-derecha', 13.3, 19.6, 3.8, 2.4, 2.1, ridge=1.3, roof='roof', windows=(-1, 1), plaster='plaster2')
crate(4.9, 21.4); crate(12.0, 20.1, 1); crate(15.8, 20.2, 1)
tb = ground(17.1, 19.9) + Vector((0, 1.0, 0))
o = prim('cone', 'tienda', tb + Vector((0, 0, 1.0)), M_['canvas'], radius1=1.6, radius2=0, depth=2.0, vertices=4)
o.rotation_euler.z = math.radians(45); o.scale = (1, .8, 1)
box('tienda-entrada', (.6, .1, .9), tb + Vector((0, -1.12, .45)), M_['dark'])
lb = ground(19.1, 21.9)
prim('cylinder', 'farol-poste', lb + Vector((0, 0, 1.0)), M_['iron'], radius=.06, depth=2.0, vertices=8)
box('farol', (.32, .32, .4), lb + Vector((0, 0, 2.15)), M_['lamp'])
pl = bpy.data.lights.new('luz-farol', 'POINT'); pl.energy = 60; pl.color = (1, .7, .35)
lo = bpy.data.objects.new('luz-farol', pl); lo.location = lb + Vector((0, -.3, 2.1)); col.objects.link(lo)
fence(14.6, 17.8, 22.4)
for p in ((6.2, 22.6), (7.4, 22.9), (8.6, 22.5)):
    o = prim('ico_sphere', 'piedra', ground(*p) + Vector((0, 0, .15)), M_['stone'], radius=.35, subdivisions=2); o.scale.z = .6; shade_smooth(o)

# casas de abajo (cortadas por el borde, como en el original)
house('casa-baja-izquierda', 17.3, 30.2, 5.0, 3.0, 3.2, ridge=1.5, roof='roof2', windows=(-1, 1), chimney=-1.0)
house('casa-baja-grande', 25.2, 30.2, 6.8, 3.0, 4.8, ridge=1.7, windows=(-1, 1), chimney=.6, balcony=True)

# cascada: espuma en el labio, en el rellano y al pie
for (fx, fr, n) in ((27, 8.1, 6), (27, 11.4, 6), (27, 15.1, 14), (26.2, 15.6, 6)):
    for k in range(n):
        o = prim('ico_sphere', 'espuma', ground(fx + random.uniform(-1, 1), fr + random.uniform(-.3, .3)) + Vector((0, 0, .15)), M_['foam'], radius=random.uniform(.18, .38), subdivisions=2)
        shade_smooth(o)
for p in ((25.3, 17.3), (26.4, 18.1), (27.4, 18.0), (29.3, 18.2), (24.8, 15.4), (29.5, 15.0)):
    o = prim('ico_sphere', 'canto', ground(*p) + Vector((0, 0, .2)), M_['stone'], radius=random.uniform(.4, .6), subdivisions=2); o.scale.z = .65; shade_smooth(o)

# vegetación por grupos (mismas manchas que en el original)
CON = [(14.3, 2.6, 1.1), (18.2, 1.4, 1.2), (21.1, 2.8, 1.1), (28.6, 6.6, 1.1), (27.6, 4.2, 1.0),
       (6.5, 11.4, 1.2), (8.2, 11.6, 1.1), (13.0, 12.6, 1.25), (2.4, 13.6, 1.0), (4.1, 14.0, 1.0), (24.4, 17.6, 1.2),
       (2.6, 21.6, 1.1), (28.0, 20.8, 1.1), (21.6, 24.0, 1.1), (2.2, 27.0, 1.1), (5.3, 25.8, 1.0), (7.0, 25.2, 1.1),
       (10.0, 27.4, 1.0), (12.4, 26.6, 1.1), (14.0, 27.0, 1.0), (19.3, 21.0, .0),
       (5.0, 9.0, 1.1), (7.0, 8.6, 1.0), (1.8, 13.2, .9), (11.0, 10.8, .8), (24.9, 16.4, 1.0), (29.2, 24.8, 1.0),
       (27.6, 25.8, 1.1), (16.3, 25.6, 1.0), (23.4, 21.4, .9), (0.8, 24.6, 1.0), (8.6, 27.8, .9), (11.2, 28.6, 1.0)]
for x, r, s in CON:
    if s: conifer(x, r, s * 1.35)
for x, r, s in ((24.9, 2.8, 1.0), (11.4, 6.6, 1.1), (10.3, 5.2, .9), (3.1, 9.4, 1.0), (1.4, 10.6, .9), (1.2, 17.6, 1.0),
                (3.2, 12.8, .9), (0.9, 20.2, .9), (0.6, 28.6, 1.0)):
    leafy(x, r, s * 1.3)
leafy(25.8, 22.6, 1.15, M_['blossom'])
for x, r, f in ((13.6, 7.4, M_['flowerP']), (7.9, 9.6, M_['flowerY']), (10.6, 11.4, M_['flowerP']), (11.6, 11.6, M_['flowerY']),
                (17.6, 10.4, M_['flowerP']), (13.9, 12.3, M_['flowerY']), (17.6, 14.6, M_['flowerY']), (19.6, 14.6, M_['flowerW']),
                (1.0, 9.2, M_['flowerW']), (7.6, 22.6, M_['flowerP']), (11.3, 22.6, None), (21.0, 21.6, M_['flowerY']),
                (24.0, 23.0, M_['flowerY']), (6.4, 27.6, M_['flowerY']), (16.5, 7.2, M_['flowerW'])):
    bush(x, r, flowers=f)

# ---------------------------------------------------------------- luz, cielo y cámara
sun = bpy.data.lights.new('sol', 'SUN'); sun.energy = 4.2; sun.color = (1, .95, .85); sun.angle = math.radians(3)
so = bpy.data.objects.new('sol', sun); col.objects.link(so)
so.rotation_euler = (Vector((.6, .15, -1)).to_track_quat('-Z', 'Y')).to_euler()
world_ = bpy.data.worlds.new('cielo'); scene.world = world_; world_.use_nodes = True
bg = world_.node_tree.nodes['Background']; bg.inputs[0].default_value = (.62, .74, .95, 1); bg.inputs[1].default_value = .9

cam = bpy.data.cameras.new('camara'); cam.type = 'ORTHO'; cam.ortho_scale = 30
co = bpy.data.objects.new('camara', cam); col.objects.link(co); scene.camera = co
co.rotation_euler = (TH, 0, 0)
centre = Vector((15, -15 / CS, 0)); view = Vector((0, SN, -CS))
co.location = centre - view * 80; cam.clip_end = 300

scene.render.engine = 'CYCLES'; scene.cycles.device = 'CPU'; scene.cycles.samples = SAMPLES
scene.cycles.use_denoising = True
scene.render.resolution_x = scene.render.resolution_y = RES; scene.render.resolution_percentage = 100
scene.view_settings.view_transform = 'AgX'; scene.view_settings.look = 'AgX - Punchy'
scene.cycles.max_bounces = 4
scene.render.filepath = OUT
if PIXEL:
    # tamaño de juego: 480 px = 30 casillas de 16 px; sin filtro para píxeles nítidos
    scene.cycles.filter_width = .01; scene.view_settings.view_transform = 'Standard'; scene.view_settings.look = 'None'
    for i, o in enumerate(o for o in scene.objects if o.type == 'MESH'): o.pass_index = i + 1
    vl = scene.view_layers[0]; vl.use_pass_diffuse_color = True; vl.use_pass_z = True; vl.use_pass_object_index = True
    scene.use_nodes = True; nt = scene.node_tree
    for n in list(nt.nodes): nt.nodes.remove(n)
    rl = nt.nodes.new('CompositorNodeRLayers'); fo = nt.nodes.new('CompositorNodeOutputFile')
    fo.base_path = PASSDIR = arg('--pases', '/tmp/no/pases'); fo.format.file_format = 'PNG'; fo.format.color_depth = '16'; fo.format.color_mode = 'RGBA'
    fo.file_slots.clear()
    for name, out, div in (('color', 'Image', 0), ('albedo', 'DiffCol', 0), ('prof', 'Depth', 300.), ('obj', 'IndexOB', 65535.)):
        fo.file_slots.new(name); src = rl.outputs[out]
        if div:
            m_ = nt.nodes.new('CompositorNodeMath'); m_.operation = 'DIVIDE'; m_.inputs[1].default_value = div
            nt.links.new(src, m_.inputs[0]); src = m_.outputs[0]
        nt.links.new(src, fo.inputs[name])
    comp = nt.nodes.new('CompositorNodeComposite'); nt.links.new(rl.outputs['Image'], comp.inputs[0])
    for k in ('prof', 'obj'):
        fo.file_slots[k].use_node_format = False; fo.file_slots[k].format.file_format = 'PNG'
        fo.file_slots[k].format.color_mode = 'BW'; fo.file_slots[k].format.color_depth = '16'
        fo.file_slots[k].format.color_management = 'OVERRIDE'; fo.file_slots[k].format.view_settings.view_transform = 'Standard'
    for k in ('albedo', 'color'):
        fo.file_slots[k].use_node_format = False; fo.file_slots[k].format.file_format = 'PNG'; fo.file_slots[k].format.color_mode = 'RGBA'
        fo.file_slots[k].format.color_depth = '16'
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, '1-NO-pixel.blend' if PIXEL else '1-NO.blend'))
bpy.ops.render.render(write_still=True)
print('render', OUT)
