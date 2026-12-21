"""Monta 1-NO.tmx por capas a partir de traza.json y del arte del proyecto.

- suelo: baldosas de suelo-proyecto.png (hierba / senda / agua) con transición por esquinas.
- acantilado-provisional: roca, nieve y escalera del proyecto, solo para dar volumen
  hasta que existan las piezas nuevas (bordes, caras, esquinas, labio, espuma).
- objetos: sprites del proyecto recortados 1:1 de assets/piezas.png (sin reescalar).
- colision: casillas no transitables (terreno + huella de edificios y vallas).
Uso: python3 tools/montar_tmx.py   (desde tiled/1-NO)
"""
import json, os, hashlib
from xml.sax.saxutils import quoteattr
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
REPO = os.path.dirname(os.path.dirname(ROOT))
T = 16
traza = json.load(open(os.path.join(ROOT, 'traza.json')))
TER = traza['terreno']; N = traza['ancho']
names = json.load(open(os.path.join(ROOT, 'recursos', 'suelo-proyecto.json')))
GID = {n: i + 1 for i, n in enumerate(names)}

def h(x, y, k=4):
    return int(hashlib.md5(f'{x},{y}'.encode()).hexdigest(), 16) % k

def cell(x, y):
    x = min(max(x, 0), N - 1); y = min(max(y, 0), N - 1)
    return TER[y][x]

def kind(c):
    return 'path' if c in 'pS' else 'water' if c in 'WFR' else 'grass'

# ---------- suelo: esquinas por mayoría de las 4 casillas que tocan cada vértice
corner = [[None] * (N + 1) for _ in range(N + 1)]
for vy in range(N + 1):
    for vx in range(N + 1):
        ks = [kind(cell(vx - dx, vy - dy)) for dx in (0, 1) for dy in (0, 1)]
        best = 'grass'
        for k in ('water', 'path'):
            if ks.count(k) >= 2: best = k
        corner[vy][vx] = best
# senda en S: sus vértices vienen calcados del PNG a media casilla (traza.json)
SV = traza['senda_vertices']; X0, Y0, X1, Y1 = SV['region']; PV = {tuple(v) for v in SV['vertices']}
for vy in range(Y0, Y1 + 2):
    for vx in range(X0, X1 + 2):
        interior = X0 < vx <= X1 and Y0 < vy <= Y1
        if (vx, vy) in PV: corner[vy][vx] = 'path'
        elif interior and corner[vy][vx] == 'path': corner[vy][vx] = 'grass'

suelo = []
for y in range(N):
    row = []
    for x in range(N):
        cs = [corner[y][x], corner[y][x + 1], corner[y + 1][x], corner[y + 1][x + 1]]  # TL TR BL BR
        k = 'water' if 'water' in cs and cs.count('water') >= cs.count('path') else 'path' if 'path' in cs else 'grass'
        if k == 'grass':
            row.append(GID[f'hierba{h(x, y)}'])
        else:
            bits = ''.join('1' if c == k else '0' for c in cs)
            row.append(GID[f'{k}-{bits}'])
    suelo.append(row)

# ---------- relieve provisional
prov = []
for y in range(N):
    row = []
    for x in range(N):
        c = TER[y][x]
        if c == 'M': row.append(GID[f'provisional-pena{h(x, y)}'])  # la nieve de la sierra queda pendiente de arte
        elif c in 'CR': row.append(GID[f'provisional-pena{h(x, y)}'])
        elif c == 'S': row.append(GID['provisional-escalera'])
        else: row.append(0)
    prov.append(row)

# ---------- sprites del proyecto (recorte 1:1)
P = json.loads(os.popen(f"cd {REPO} && node -e \"import('./piezas.mjs').then(m=>console.log(JSON.stringify(m.default)))\"").read())
atlas = Image.open(os.path.join(REPO, 'assets', 'piezas.png')).convert('RGBA')
os.makedirs(os.path.join(ROOT, 'recursos', 'piezas'), exist_ok=True)
USED = [107, 108, 93, 43, 114, 113, 132, 96, 125, 170, 171, 172, 149, 150, 152, 153, 146, 154, 156, 551, 553, 49, 50]
local = {}
for n, i in enumerate(USED):
    e = P[i]
    spr = atlas.crop((e['x'], e['y'], e['x'] + e['w'], e['y'] + e['h']))
    fn = f"{i:03d}-{e['id']}.png"
    spr.save(os.path.join(ROOT, 'recursos', 'piezas', fn))
    local[i] = dict(tid=n, file=fn, **e)

# (capa, nombre, id de pieza, pie x, pie y en px del mapa) medidos sobre el PNG a 41.8 px/casilla
F = lambda tx, ty: (round(tx * T), round(ty * T))
OBJ = [
 ('edificios', 'casa superior', 107, *F(18.5, 5.6)),
 ('edificios', 'boca de la mina', 108, *F(8.5, 17.9)),
 ('edificios', 'caseta izquierda', 93, *F(7.2, 21.1)),
 ('edificios', 'caseta derecha', 43, *F(13.4, 19.6)),
 ('edificios', 'tienda', 114, *F(17.1, 19.9)),
 ('edificios', 'casa baja izquierda', 49, *F(17.5, 30.0)),
 ('edificios', 'casa baja grande', 50, *F(25.5, 30.0)),
 ('agua', 'cascada alta', 170, *F(27.0, 11.6)),
 ('agua', 'cascada baja', 170, *F(27.0, 15.6)),
 ('detalles', 'cajas casa', 132, *F(15.6, 5.6)),
 ('detalles', 'cajas mina', 132, *F(4.9, 21.6)),
 ('detalles', 'vagoneta', 113, *F(13.3, 22.2)),
 ('detalles', 'farol', 125, *F(19.1, 21.9)),
]
for cx in (14, 16):
    OBJ.append(('detalles', 'valla patio', 96, cx * T, round(22.5 * T)))
for cx in (11, 13, 15, 21, 23, 25):
    OBJ.append(('detalles', 'valla rellano', 96, cx * T + 8 if cx < 18 else cx * T, round(6.6 * T)))
# vegetación en grupos de ladera (no al azar): cada grupo sigue una mancha del PNG
GROUPS = {
 'sierra centro': [(149, 14.3, 2.6), (149, 18.2, 1.6), (149, 21.1, 3.0)],
 'sierra derecha': [(153, 24.9, 2.8), (150, 28.6, 6.6), (150, 27.6, 4.4)],
 'rellano casa': [(152, 11.4, 6.6), (153, 10.3, 5.2), (551, 13.6, 7.4)],
 'repisa izquierda': [(152, 3.1, 9.4), (150, 6.5, 11.4), (150, 8.2, 11.6), (153, 1.4, 10.6), (553, 7.9, 9.6), (551, 10.6, 11.4), (553, 11.6, 11.6)],
 'ladera izquierda': [(150, 2.4, 13.6), (150, 4.1, 14.0), (152, 1.2, 17.6), (152, 3.2, 12.8)],
 'repisa media': [(150, 13.0, 12.6), (551, 17.6, 10.4), (553, 13.9, 12.3)],
 'escalon florido': [(553, 17.6, 14.6), (553, 19.6, 14.6)],
 'charca': [(150, 24.4, 17.6)],
 'patio oeste': [(150, 2.6, 21.6), (152, 0.9, 20.2)],
 'patio flores': [(156, 7.6, 22.6), (154, 11.3, 22.6), (553, 21.0, 21.6)],
 'repisa cerezo': [(146, 25.8, 22.6), (150, 28.0, 20.8), (150, 21.6, 24.0), (553, 24.0, 23.0)],
 'ladera baja': [(150, 2.2, 27.0), (150, 5.3, 25.8), (150, 7.0, 25.2), (150, 10.0, 27.4), (150, 12.4, 26.6), (150, 14.0, 27.0), (152, 0.6, 28.6), (553, 6.4, 27.6)],
}
for g, items in GROUPS.items():
    for i, tx, ty in items:
        OBJ.append(('vegetacion', g, i, *F(tx, ty)))

PUNTOS = {k: v for k, v in traza['puntos'].items()}
PJ = [('personaje junto a la puerta', *F(19.3, 6.0)), ('personaje en la escalera', *F(19.5, 8.4))]

# ---------- colisión
SOLID = [[0 if TER[y][x] in 'gpS' else 1 for x in range(N)] for y in range(N)]
def block_px(x0, y0, x1, y1):
    for y in range(N):
        for x in range(N):
            cx, cy = x * T + 8, y * T + 8
            if x0 <= cx < x1 and y0 <= cy < y1: SOLID[y][x] = 1
for layer, name, i, fx, fy in OBJ:
    e = local[i]; x0 = fx - e['a'][0]
    if layer == 'edificios':
        block_px(x0 + 4, fy - 32, x0 + e['w'] - 4, fy)   # huella: dos filas tras la fachada
        SOLID[(fy - 1) // T][fx // T] = 0 if TER[(fy - 1) // T][fx // T] in 'gpS' else SOLID[(fy - 1) // T][fx // T]
    elif 'valla' in name:
        block_px(x0, fy - 8, x0 + e['w'], fy + 1)
# la boca de la mina se queda dentro de la roca: su puerta es la casilla de patio de delante
json.dump({'solido': [''.join(map(str, r)) for r in SOLID]}, open(os.path.join(ROOT, 'colision.json'), 'w'), indent=1)

# ---------- recursos de Tiled
Image.new('RGBA', (16, 16), (230, 40, 40, 150)).save(os.path.join(ROOT, 'recursos', 'colision.png'))
COLS = 8
def wang(prefix, color):
    out = []
    for i, n in enumerate(names):
        if n.startswith('hierba'): ids = [1, 1, 1, 1]
        elif n.startswith(prefix + '-'):
            b = n.split('-')[1]; ids = [color if c == '1' else 1 for c in b]  # TL TR BL BR
        else: continue
        tl, tr, bl, br = ids
        out.append(f'   <wangtile tileid="{i}" wangid="0,{tr},0,{br},0,{bl},0,{tl}"/>')
    return '\n'.join(out)
tiles = '\n'.join(f'  <tile id="{i}" type="{n}"/>' for i, n in enumerate(names))
open(os.path.join(ROOT, 'suelo-proyecto.tsx'), 'w').write(f'''<?xml version="1.0" encoding="UTF-8"?>
<tileset version="1.10" tiledversion="1.10.2" name="suelo-proyecto" tilewidth="16" tileheight="16" tilecount="{len(names)}" columns="{COLS}">
 <image source="recursos/suelo-proyecto.png" width="{COLS*16}" height="{((len(names)+COLS-1)//COLS)*16}"/>
{tiles}
 <wangsets>
  <wangset name="hierba-senda" type="corner" tile="-1">
   <wangcolor name="hierba" color="#5aa83a" tile="0" probability="1"/>
   <wangcolor name="senda" color="#e0b46a" tile="{names.index('path-1111')}" probability="1"/>
{wang('path', 2)}
  </wangset>
  <wangset name="hierba-agua" type="corner" tile="-1">
   <wangcolor name="hierba" color="#5aa83a" tile="0" probability="1"/>
   <wangcolor name="agua" color="#3a8ee0" tile="{names.index('water-1111')}" probability="1"/>
{wang('water', 2)}
  </wangset>
 </wangsets>
</tileset>
''')
open(os.path.join(ROOT, 'colision.tsx'), 'w').write('''<?xml version="1.0" encoding="UTF-8"?>
<tileset version="1.10" tiledversion="1.10.2" name="colision" tilewidth="16" tileheight="16" tilecount="1" columns="1">
 <image source="recursos/colision.png" width="16" height="16"/>
 <tile id="0" type="solido"/>
</tileset>
''')
ptiles = []
for i in USED:
    e = local[i]
    anim = ''
    if i == 170:
        anim = '\n   <animation>' + ''.join(f'<frame tileid="{local[k]["tid"]}" duration="160"/>' for k in (170, 171, 172)) + '</animation>'
    ptiles.append(f'''  <tile id="{e['tid']}" type="{e['id']}">
   <properties><property name="pieza" type="int" value="{i}"/><property name="ancla_x" type="int" value="{e['a'][0]}"/><property name="ancla_y" type="int" value="{e['a'][1]}"/></properties>
   <image source="recursos/piezas/{e['file']}" width="{e['w']}" height="{e['h']}"/>{anim}
  </tile>''')
pj = len(USED)
ptiles.append(f'''  <tile id="{pj}" type="personaje-16x32">
   <image source="recursos/personaje-16x32.png" width="16" height="32"/>
  </tile>''')
open(os.path.join(ROOT, 'piezas-proyecto.tsx'), 'w').write(f'''<?xml version="1.0" encoding="UTF-8"?>
<tileset version="1.10" tiledversion="1.10.2" name="piezas-proyecto" tilewidth="96" tileheight="96" tilecount="{pj+1}" columns="0" objectalignment="bottomleft">
 <grid orientation="orthogonal" width="1" height="1"/>
{chr(10).join(ptiles)}
</tileset>
''')

# referencia reducida al tamaño del mapa (solo capa de calco, oculta y bloqueada)
Image.open(os.path.join(ROOT, 'referencia', '1-NO.png')).convert('RGB').resize((N * T, N * T), Image.LANCZOS).save(os.path.join(ROOT, 'referencia', '1-NO-480.png'))

G_SUELO, G_COL, G_PZ = 1, 1 + len(names), 2 + len(names)
csv = lambda m: '\n' + ',\n'.join(','.join(str(v) for v in r) for r in m) + '\n'
oid = [1]
def obj_xml(name, i, fx, fy, tid=None):
    e = local[i] if tid is None else dict(a=[8, 31], w=16, h=32, tid=tid)
    x = fx - e['a'][0]; yb = fy - e['a'][1] + e['h']
    s = f'  <object id="{oid[0]}" name={quoteattr(name)} gid="{G_PZ + e["tid"]}" x="{x}" y="{yb}" width="{e["w"]}" height="{e["h"]}"/>'
    oid[0] += 1
    return s
def group(lid, name, objs, extra=''):
    return f' <objectgroup id="{lid}" name="{name}"{extra}>\n' + '\n'.join(objs) + '\n </objectgroup>\n'

layers = []
layers.append(f''' <layer id="2" name="suelo" width="{N}" height="{N}">
  <data encoding="csv">{csv(suelo)}</data>
 </layer>
''')
layers.append(f''' <layer id="3" name="acantilado-provisional" width="{N}" height="{N}">
  <properties><property name="nota" value="Roca/nieve/escalera del proyecto como marcador. Se sustituye por bordes, caras, esquinas y escaleras nuevas."/></properties>
  <data encoding="csv">{csv([[v if v == 0 else v for v in r] for r in prov])}</data>
 </layer>
''')
layers.append(group(4, 'sombras', [], ' visible="1"'))
for lid, lname in ((5, 'agua'), (6, 'edificios'), (7, 'vegetacion'), (8, 'detalles')):
    layers.append(group(lid, lname, [obj_xml(n, i, fx, fy) for L, n, i, fx, fy in OBJ if L == lname]))
layers.append(group(9, 'tejados', []))
col = [[G_COL if v else 0 for v in r] for r in SOLID]
layers.append(f''' <layer id="10" name="colision" width="{N}" height="{N}" visible="0" opacity="0.5">
  <data encoding="csv">{csv(col)}</data>
 </layer>
''')
pts = []
for k, (px, py) in PUNTOS.items():
    pts.append(f'  <object id="{oid[0]}" name="{k}" x="{px*T+8}" y="{py*T+8}"><point/></object>'); oid[0] += 1
layers.append(group(11, 'puntos', pts, ' visible="0"'))
layers.append(group(12, 'escala', [obj_xml(n, None, fx, fy, tid=pj) for n, fx, fy in PJ], ' visible="0"'))
ref = f''' <imagelayer id="1" name="referencia" visible="0" locked="1" opacity="0.5">
  <image source="referencia/1-NO-480.png" width="{N*T}" height="{N*T}"/>
 </imagelayer>
'''
tmx = f'''<?xml version="1.0" encoding="UTF-8"?>
<map version="1.10" tiledversion="1.10.2" orientation="orthogonal" renderorder="right-down" width="{N}" height="{N}" tilewidth="16" tileheight="16" infinite="0" nextlayerid="13" nextobjectid="{oid[0]}">
 <properties>
  <property name="cuadrante" value="1-NO"/>
  <property name="escala" value="casilla 16x16 nativa, personaje 16x32"/>
 </properties>
 <tileset firstgid="{G_SUELO}" source="suelo-proyecto.tsx"/>
 <tileset firstgid="{G_COL}" source="colision.tsx"/>
 <tileset firstgid="{G_PZ}" source="piezas-proyecto.tsx"/>
{''.join(layers)}{ref}</map>
'''
open(os.path.join(ROOT, '1-NO.tmx'), 'w').write(tmx)
print('1-NO.tmx', len(OBJ), 'objetos,', sum(map(sum, SOLID)), 'casillas sólidas')
