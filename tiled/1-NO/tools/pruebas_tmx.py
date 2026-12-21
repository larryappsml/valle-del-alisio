"""Pruebas de edición y fidelidad del TMX 1-NO, renderizando con el tmxrasterizer de Tiled.

1. Con la referencia oculta el mapa se ve completo (sin píxeles vacíos).
2. Se mueve la casa superior (en una copia) y debajo hay suelo.
3. Se cambia una casilla de borde, se comprueba el cambio y se deshace (render idéntico).
4. Personaje 16x32 junto a la puerta y en la escalera (captura a 3x).
5. Ruta casa -> mina en la cuadrícula de colisión del propio TMX, sin cruzar roca ni agua.
Uso: python3 tools/pruebas_tmx.py   (desde tiled/1-NO). Genera capturas/prueba-*.png
"""
import os, shutil, subprocess, xml.etree.ElementTree as ET
from collections import deque
from PIL import Image, ImageChops, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
CAP = os.path.join(ROOT, 'capturas'); os.makedirs(CAP, exist_ok=True)
TMX = os.path.join(ROOT, '1-NO.tmx'); COPIA = os.path.join(ROOT, '_copia-pruebas.tmx')
ENV = dict(os.environ, QT_QPA_PLATFORM='offscreen')
ok = True

def render(tmx, out, scale=1, extra=()):
    subprocess.run(['tmxrasterizer', '--no-smoothing', '-s', str(scale), *extra, tmx, out], check=True, env=ENV, stderr=subprocess.DEVNULL)
    return Image.open(out).convert('RGBA')

def check(name, cond, detail=''):
    global ok
    ok &= bool(cond)
    print(('OK   ' if cond else 'FALLO') + ' ' + name + (' · ' + detail if detail else ''))

def layer(root, name):
    return next(l for l in root if l.get('name') == name)

def grid(root, name):
    d = layer(root, name).find('data').text.strip().split('\n')
    return [[int(v) for v in r.strip(',').split(',')] for r in d]

tree = ET.parse(TMX); root = tree.getroot(); N = int(root.get('width'))
base = render(TMX, '/tmp/1no-base.png')

# 1 · referencia oculta
ref = layer(root, 'referencia')
alpha_min = base.getchannel('A').getextrema()[0]
check('referencia oculta y bloqueada', ref.get('visible') == '0' and ref.get('locked') == '1')
check('mapa completo sin la referencia', alpha_min == 255, f'alfa mínimo {alpha_min}')

# 2 · mover la casa superior en una copia
shutil.copy(TMX, COPIA)
t2 = ET.parse(COPIA); r2 = t2.getroot()
casa = next(o for o in layer(r2, 'edificios') if o.get('name') == 'casa superior')
x, y, w, hgt = (float(casa.get(k)) for k in ('x', 'y', 'width', 'height'))
suelo = grid(r2, 'suelo')
under = [suelo[ty][tx] for ty in range(int((y - hgt) // 16), int((y - 1) // 16) + 1) for tx in range(int(x // 16), int((x + w - 1) // 16) + 1)]
casa.set('x', str(x + 80)); t2.write(COPIA, encoding='UTF-8', xml_declaration=True)
movida = render(COPIA, '/tmp/1no-movida.png')
box = (int(x), int(y - hgt), int(x + w), int(y))
hueco = movida.crop(box)
check('debajo de la casa hay suelo en la capa suelo', all(v > 0 for v in under), f'{len(under)} casillas')
check('al moverla no queda hueco transparente', hueco.getchannel('A').getextrema()[0] == 255)
pair = Image.new('RGBA', (2 * 176 + 8, 112), 'white')
pair.paste(base.crop((box[0] - 24, box[1] - 16, box[0] + 152, box[1] + 96)), (0, 0))
pair.paste(movida.crop((box[0] - 24, box[1] - 16, box[0] + 152, box[1] + 96)), (184, 0))
pair.resize((pair.width * 3, pair.height * 3), Image.NEAREST).save(os.path.join(CAP, 'prueba-casa-movida.png'))

# 3 · cambiar una casilla de borde (borde de la senda en S) y deshacer
shutil.copy(TMX, COPIA)
t3 = ET.parse(COPIA); r3 = t3.getroot(); data = layer(r3, 'suelo').find('data')
g = grid(r3, 'suelo'); bx, by = 19, 10; antes = g[by][bx]
g[by][bx] = 1
data.text = '\n' + ',\n'.join(','.join(map(str, r)) for r in g) + '\n'; t3.write(COPIA, encoding='UTF-8', xml_declaration=True)
cambiada = render(COPIA, '/tmp/1no-cambio.png')
dif = ImageChops.difference(base.convert('RGB'), cambiada.convert('RGB')).getbbox()
check('el cambio de borde se ve solo en esa casilla', dif is not None and dif[0] >= bx * 16 and dif[2] <= bx * 16 + 16 and dif[1] >= by * 16 and dif[3] <= by * 16 + 16, str(dif))
g[by][bx] = antes
data.text = '\n' + ',\n'.join(','.join(map(str, r)) for r in g) + '\n'; t3.write(COPIA, encoding='UTF-8', xml_declaration=True)
deshecha = render(COPIA, '/tmp/1no-deshecho.png')
check('deshacer devuelve el render idéntico', ImageChops.difference(base.convert('RGB'), deshecha.convert('RGB')).getbbox() is None)
os.remove(COPIA)

# 4 · escala: personaje junto a la puerta y en la escalera
esc = render(TMX, '/tmp/1no-escala.png', 3, ['--ignore-visibility', '--hide-layer', 'referencia', '--hide-layer', 'colision', '--hide-layer', 'puntos'])
esc.crop((13 * 48, 0, 24 * 48, 10 * 48)).save(os.path.join(CAP, 'prueba-escala-3x.png'))
pj = [o for o in layer(root, 'escala')]
check('personaje de 16x32 en puerta y escalera', len(pj) == 2 and all(o.get('width') == '16' and o.get('height') == '32' for o in pj))

# 5 · ruta casa -> mina en la colisión del TMX
col = grid(root, 'colision')
def solid(tx, ty): return col[ty][tx] != 0
pts = {o.get('name'): (int(float(o.get('x'))) // 16, int(float(o.get('y'))) // 16) for o in layer(root, 'puntos')}
start = (pts['casa_superior'][0], pts['casa_superior'][1] + 1)   # casilla delante de la puerta
goal = (pts['boca_mina'][0], pts['boca_mina'][1] + 1)            # casilla de patio ante la boca
prev = {start: None}; q = deque([start])
while q:
    c = q.popleft()
    if c == goal: break
    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        n = (c[0] + dx, c[1] + dy)
        if 0 <= n[0] < N and 0 <= n[1] < N and n not in prev and not solid(*n):
            prev[n] = c; q.append(n)
ruta = []
c = goal if goal in prev else None
while c: ruta.append(c); c = prev[c]
ruta.reverse()
check('se llega de la casa a la mina sin cruzar roca ni agua', bool(ruta) and not solid(*start), f'{len(ruta)} pasos desde {start} hasta {goal}')
vis = render(TMX, '/tmp/1no-col.png', 3, ['--ignore-visibility', '--hide-layer', 'referencia', '--hide-layer', 'puntos', '--hide-layer', 'escala'])
d = ImageDraw.Draw(vis)
d.line([(x * 48 + 24, y * 48 + 24) for x, y in ruta], fill=(30, 120, 255, 255), width=9)
for x, y in (start, goal): d.ellipse((x * 48 + 8, y * 48 + 8, x * 48 + 40, y * 48 + 40), outline='white', width=5)
vis.crop((0, 0, 30 * 48, 22 * 48)).save(os.path.join(CAP, 'prueba-ruta-colision-3x.png'))
print('TODO OK' if ok else 'HAY FALLOS')
