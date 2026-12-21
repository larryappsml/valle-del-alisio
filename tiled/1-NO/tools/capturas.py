"""Capturas del mismo encuadre: original (PNG de referencia) y render de Tiled a 3x con NEAREST.
Uso: python3 tools/capturas.py (desde tiled/1-NO)."""
import os, subprocess
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE); CAP = os.path.join(ROOT, 'capturas')
env = dict(os.environ, QT_QPA_PLATFORM='offscreen')
subprocess.run(['tmxrasterizer', '--no-smoothing', '-s', '3', os.path.join(ROOT, '1-NO.tmx'), '/tmp/1no-3x.png'], check=True, env=env, stderr=subprocess.DEVNULL)
r3 = Image.open('/tmp/1no-3x.png').convert('RGB')
ref = Image.open(os.path.join(ROOT, 'referencia', '1-NO.png')).convert('RGB')
k = ref.width / 480  # px del PNG por px del mapa
for nombre, (x0, y0, x1, y1) in {'tramo': (0, 0, 480, 352), 'completo': (0, 0, 480, 480)}.items():
    o = ref.crop((round(x0 * k), round(y0 * k), round(x1 * k), round(y1 * k))).resize(((x1 - x0) * 3, (y1 - y0) * 3), Image.LANCZOS)
    r = r3.crop((x0 * 3, y0 * 3, x1 * 3, y1 * 3))
    o.save(os.path.join(CAP, f'original-{nombre}.png')); r.save(os.path.join(CAP, f'tiled-3x-{nombre}.png'))
    lado = Image.new('RGB', (o.width * 2 + 24, o.height), 'white'); lado.paste(o, (0, 0)); lado.paste(r, (o.width + 24, 0))
    lado.resize((lado.width // 2, lado.height // 2), Image.LANCZOS).save(os.path.join(CAP, f'comparacion-{nombre}.png'))
print('capturas listas')
