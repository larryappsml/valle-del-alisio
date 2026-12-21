"""Acabado pixel art (tipo Stardew) del render de Blender a tamaño de juego (16 px por casilla).

Entrada: pases de Cycles a 480x480 (color, albedo, profundidad, índice de objeto).
1. Sombreado por bandas: luz = color / albedo, cuantizada a 3 tonos + brillo.
2. Paleta limitada sin tramado (colores sólidos, como el pixel art hecho a mano).
3. Contornos: borde oscuro del mismo tono en cambios de objeto y saltos de profundidad.
4. Ampliación x3 con NEAREST.
Uso: python3 blender/pixelar.py PASES SALIDA_1x SALIDA_3x
"""
import sys, cv2, numpy as np
from PIL import Image

src, out1, out3 = sys.argv[1:4]
rd = lambda n: cv2.imread(f'{src}/{n}0001.png', cv2.IMREAD_UNCHANGED)
col = rd('color')[..., [2, 1, 0]].astype(np.float32) / 65535
alb = rd('albedo')[..., [2, 1, 0]].astype(np.float32) / 65535
dep = rd('prof').astype(np.float32) / 65535 * 300
lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
col, alb = lin(col), lin(alb)  # los PNG salen ya en sRGB
obj = np.rint(rd('obj').astype(np.float32))

lum = lambda c: c @ np.array([.3, .59, .11], np.float32)
la, lc = lum(alb), lum(col)
light = np.where(la > .02, lc / np.maximum(la, 1e-3), 1)
band = np.select([light < .38, light < .7, light < 1.05], [.52, .74, 1.0], 1.12)
base = np.where(la[..., None] > .02, alb, col)            # agua/emisión: color directo
shade = base * band[..., None]
# tono de sombra algo violáceo y luz cálida, como en el pixel art pintado a mano
shade = np.where((band < .9)[..., None], shade * np.array([.92, .9, 1.08]), shade * np.array([1.04, 1.01, .94]))
# a sRGB y saturación
srgb = np.where(shade <= .0031308, shade * 12.92, 1.055 * np.power(np.clip(shade, 0, None), 1 / 2.4) - .055)
hsv = cv2.cvtColor(np.clip(srgb, 0, 1).astype(np.float32), cv2.COLOR_RGB2HSV)
hsv[..., 1] = np.clip(hsv[..., 1] * 1.25, 0, 1)
img = cv2.cvtColor(hsv, cv2.COLOR_HSV2RGB)

# paleta limitada (k-medias en Lab), sin tramado
lab = cv2.cvtColor(img, cv2.COLOR_RGB2LAB).reshape(-1, 3)
crit = (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 30, .5)
_, lbl, cen = cv2.kmeans(lab.astype(np.float32), 64, None, crit, 3, cv2.KMEANS_PP_CENTERS)
img = cv2.cvtColor(cen[lbl.ravel()].reshape(img.shape).astype(np.float32), cv2.COLOR_LAB2RGB)

# contornos: el píxel más cercano a la cámara de cada borde se oscurece con su propio tono
edge = np.zeros(obj.shape, bool)
for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
    o2 = np.roll(obj, (dy, dx), (0, 1)); d2 = np.roll(dep, (dy, dx), (0, 1))
    edge |= ((o2 != obj) & (d2 > dep)) | ((obj == o2) & (d2 > dep + 1.2))
edge[0, :] = edge[-1, :] = edge[:, 0] = edge[:, -1] = False
dark = cv2.cvtColor(img, cv2.COLOR_RGB2HSV); dark[..., 2] *= .45; dark[..., 1] = np.clip(dark[..., 1] * 1.2, 0, 1)
img = np.where(edge[..., None], cv2.cvtColor(dark, cv2.COLOR_HSV2RGB), img)

# remate de hierba: el borde de una terraza lleva una línea clara y debajo una sombra oscura
hsv2 = cv2.cvtColor(img.astype(np.float32), cv2.COLOR_RGB2HSV)
green = (hsv2[..., 0] > 60) & (hsv2[..., 0] < 150) & (hsv2[..., 1] > .35) & (obj == obj[240, 240]) if False else (hsv2[..., 0] > 60) & (hsv2[..., 0] < 150) & (hsv2[..., 1] > .35)
terrain_id = np.bincount(obj.astype(int).ravel()).argmax()
below = np.roll(green, -1, 0); below2 = np.roll(green, -2, 0)
lip = green & ~below & (obj == terrain_id) & (np.roll(obj, -1, 0) == terrain_id)
img = np.where(lip[..., None], np.clip(img * np.array([1.15, 1.18, 1.0]), 0, 1), img)
under = np.roll(lip, 1, 0) & ~green
img = np.where(under[..., None], img * .55, img)
im = Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8))
im.save(out1); im.resize((im.width * 3, im.height * 3), Image.NEAREST).save(out3)
print('pixel art', im.size, '->', out3)
