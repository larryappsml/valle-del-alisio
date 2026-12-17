"""Run from repo root with Python, Pillow and numpy. Input is the source sheet directory."""
from pathlib import Path
import base64,json,subprocess,sys
import numpy as np
from PIL import Image,ImageFilter,ImageEnhance
src=Path(sys.argv[1])
def read(k):return Image.open(src/(k+'.png')).convert('RGBA')
def module(name,k):
 return json.loads(subprocess.check_output(['node','--input-type=module','-e',f"import {{{k}}} from './{name}.mjs';console.log(JSON.stringify({k}))"]))
def tile(im,w,h):
 im=im.convert('RGB').resize((w,h),Image.Resampling.LANCZOS)
 return im.filter(ImageFilter.UnsharpMask(1,65,4)).quantize(40,dither=Image.Dither.NONE).convert('RGB')
soil=read('tierras')
textures=[tile(soil.crop((x+4,y+4,x+309,y+309)),64,64) for y in (0,314,627,941) for x in (0,314,627,941)]
bands=read('bordes')
textures += [tile(bands.crop((0,y-76,1254,y+84)),256,32) for y in (153,458,778,1095)]
Path('tierra-arte.mjs').write_text('export const terrainArt='+json.dumps([base64.b64encode(t.tobytes()).decode() for t in textures])+'.map(s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0)));\n')
def cut(im,xs,ys,i):
 x=i%(len(xs)-1);y=i//(len(xs)-1)
 a=im.crop((xs[x],ys[y],xs[x+1],ys[y+1]))
 return a.crop(a.getchannel('A').point(lambda v:255 if v>125 else 0).getbbox())
def fit(a,w,h):
 a=a.resize((w,h),Image.Resampling.LANCZOS)
 b=ImageEnhance.Color(a.convert('RGB')).enhance(1.13).filter(ImageFilter.UnsharpMask(1,95,2)).quantize(36,dither=Image.Dither.NONE).convert('RGBA')
 return Image.composite(b,Image.new('RGBA',b.size),a.getchannel('A').point(lambda v:255 if v>110 else 0))
c=read('brotes')
plants=[cut(c,[0,193,392,624,790,1000,1254],[0,216,412,624,826,1013,1254],i) for i in range(36)]
f=read('fruta41')
fruit=[cut(f,[0,205,460,735,1027,1254],[0,244,481,705,957,1254],i) for i in range(25)]
plants.extend([plants[0],fruit[20],fruit[21],plants[21],fruit[22],fruit[23]])
ids='beet eggplant potato wild wheat frost turnip bean berry melon corn pumpkin radish snowpea'.split()
out=Image.new('RGBA',(224,64))
for col,id in enumerate(module('production-crops','productionCropIds')):
 for st in range(4):
  pic=plants[ids.index(id)*3+max(0,st-1)]
  w,h=[(5,4),(8,7),(12,11),(16,15)][st]
  if id in ['wheat','corn','bean','snowpea']:w-=2
  out.paste(fit(pic,w,h),(col*16+8-w//2,st*16+15-h))
out.save('assets/production-crops.png')
out.resize((896,256),Image.Resampling.NEAREST).save('docs/astra/brotes-041.png')
atlas=Image.open('assets/produccion-mundo.png').convert('RGBA')
rects=module('produccion-rects','pieces')
work=read('taller41')
tool=[cut(work,[0,317,634,944,1254],[0,338,672,948,1254],i) for i in range(16)]
for k,(x,y,w,h,ax,ay) in rects.items():
 box=(x,y,x+w,y+h)
 group=k.split('-')[0]
 if group in ['horno','mesa','prensa','pulidora'] and k.split('-')[1] in ['libre','listo','procesando']:
  j=['horno','mesa','prensa','pulidora'].index(group)
  atlas.paste((0,0,0,0),box)
  for n in range(w//48):
   xx=x+48*n
   unit=fit(tool[j+4],28,[30,23,29,25][j])
   atlas.paste(unit,(xx+ax-14,y+ay+1-unit.height))
   if k.endswith('listo'):atlas.alpha_composite(fit(tool[8+j],12,12),(xx+26,y+6))
   if k.endswith('procesando'):
    for a in range(3):
     phase=(n+a)%3
     atlas.paste((255,211,108,255),(xx+16+a*6,y+9-phase*3,xx+18+a*6,y+11-phase*3))
 elif k=='gallinero-activo':
  atlas.paste((0,0,0,0),box)
  atlas.paste(fit(tool[1],54,37),(x+5,y+4))
 elif k.startswith('mina-') and '-umbral-' in k:
  atlas.paste((0,0,0,0),box)
  arch=fit(tool[12],42,36)
  if 'calcita' in k:arch=ImageEnhance.Brightness(arch).enhance(1.3)
  if 'pizarra' in k:arch=ImageEnhance.Color(arch).enhance(.44)
  atlas.paste(arch,(x+3,y+7))
  if not k.endswith('abierta'):atlas.alpha_composite(fit(tool[13],19,17 if k.endswith('entera') else 10),(x+15,y+25))
 elif k.startswith('frutal-'):
  _,kind,stage=k.split('-',2)
  i=['albaricoque','higuera','caqui','limonero'].index(kind)
  j=['brote','juvenil','adulto','adulto-fruto'].index(stage)
  ww,hh=[(11,15),(24,26),(44,42),(44,42)][j]
  atlas.paste((0,0,0,0),box)
  atlas.paste(fit(fruit[i*5+j],ww,hh),(x+ax-ww//2,y+ay+1-hh))
 elif k.startswith('veta-') and k.split('-')[1] in ['cobre','cuarzo','ambar','gema','carbon']:
  i=['cobre','cuarzo','ambar','gema','carbon'].index(k.split('-')[1])
  size=12 if k.endswith('rasgado') else 16
  pic=fit(fruit[5*i+4],size,size-1)
  if 'profunda' in k:pic=ImageEnhance.Color(pic).enhance(1.45)
  if 'bermeja' in k:pic=ImageEnhance.Brightness(pic).enhance(.88)
  atlas.paste((0,0,0,0),box)
  atlas.paste(pic,(x+ax-size//2,y+ay+2-size))
 elif k.startswith('surco-'):
  # Geometry and concave corners follow the authoritative neighbour masks.
  mask=atlas.crop(box).getchannel('A')
  tex=textures[9 if 'humedo' in k else 8].crop((0,0,16,16)).convert('RGBA')
  tex.putalpha(mask)
  atlas.paste(tex,box)
atlas.save('assets/produccion-mundo.png')
meta=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import m from './piezas.mjs';console.log(JSON.stringify(m))"]))
base=Image.open('assets/piezas.png')
ids=[244,59,318,125,115,297,163,298,296,325,132,69,278,248,295,27,28,33,34,235,306,30,239,319,71,96,70,538,72,327,328,329,133,122,123,124,116,286,255,'stall',67]
frames=module('taller-rects','pieces')
taller=Image.open('assets/alisio-taller.png')
addition=Image.new('RGBA',(1536,256))
a=read('adornos41');b=read('cercas41')
u=v=row=0
for i,k in enumerate(ids):
 if i<25:pic=cut(a,[0,245,501,751,985,1254],[0,297,504,757,991,1254],i)
 else:pic=cut(b,[0,313,625,941,1254],[0,303,607,940,1254],i-25)
 if k=='stall':
  w,h,ax,ay=36,32,18,30
  box=(0,0,36,31)
 else:
  m=meta[k];x,y,w,h=m['x'],m['y'],m['w'],m['h'];ax,ay=m['a']
  box=base.crop((x,y,x+w,y+h)).getbbox()
 if u+w>1536:v+=row;u=row=0
 l,t,r,d=box
 if k==318:l,r=2,31
 if k==124:pic=pic.crop((14,0,pic.width-14,pic.height))
 addition.paste(fit(pic,r-l,d-t),(u+l,v+t))
 frames[str(k)]=[u,v+2026,w,h,ax,ay]
 u+=w;row=max(row,h)
decor=read('patios41')
villa=module('villa-oficios-sprites','villaSprites')
source=Image.open('assets/villa-oficios.png')
extras={'weeds':(13,11),'wood':(15,10),'rock':(13,9),'log':(20,14),'boulder':(21,19),'chest':(17,14),'board':(22,23),'mailbox':(12,18)}
for i,k in enumerate([k for k in villa if k not in ['villa-zapateria-dintel','villa-patio-alfarero','villa-despensa-acequia','villa-callejon-del-candil']]+list(extras)):
 xs=[0,214,429,634,828,1046,1254] if i<18 else [0,218,413,604,830,1043,1254] if i<30 else [0,180,395,605,829,1054,1254]
 pic=cut(decor,xs,[0,230,460,669,875,1063,1254],i)
 if k in villa:
  x,y,w,h,ax,ay=villa[k]
  l,t,r,d=source.crop((x,y,x+w,y+h)).getbbox()
 else:
  w,h=extras[k];ax=w//2;ay=h-1;l=t=0;r=w;d=h
 if u+w>1536:v+=row;u=row=0
 addition.paste(fit(pic,r-l,d-t),(u+l,v+t))
 frames[k]=[u,v+2026,w,h,ax,ay]
 u+=w;row=max(row,h)
for key,idx,w,h in [('mill-broken',0,45,54),('well',2,27,30),('trough',3,29,18),('shed-mine',14,41,33),('minecart',15,24,20)]:
 if u+w>1536:v+=row;u=row=0
 addition.paste(fit(tool[idx],w,h),(u,v))
 frames[key]=[u,v+2026,w,h,w//2,h-1]
 u+=w;row=max(row,h)
assert v+row<=256
sheet=Image.new('RGBA',(1536,2026+v+row))
sheet.paste(taller.crop((0,0,1536,2026)))
sheet.paste(addition.crop((0,0,1536,v+row)),(0,2026))
sheet.save('assets/alisio-taller.png',optimize=True)
Path('taller-rects.mjs').write_text('export const pieces='+json.dumps(frames,separators=(',',':'))+';\n')
