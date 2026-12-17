"""Build native Alisio sprites from the fifteen source sheets. Python 3, Pillow, numpy."""
import json,sys,subprocess,base64
from pathlib import Path
from PIL import Image,ImageFilter,ImageEnhance
import numpy as np
src=Path(sys.argv[1])
atlas=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import a from './piezas.mjs';console.log(JSON.stringify(a))"]))
old=Image.open('assets/piezas.png').convert('RGBA')
sheet=Image.new('RGBA',(1536,2304))
data={}
X=Y=line=0
def add(key,img,ax,ay):
 global X,Y,line
 if str(key).isdecimal():
  original=atlas[int(key)]
  w0,h0=original['w'],original['h']
  xx,yy=original['a']
  if (img.width,img.height,ax,ay)!=(w0,h0,xx,yy):
   if ay>yy or ax>xx or img.width-ax>w0-xx or img.height-ay>h0-yy:
    img=img.resize((min(img.width,2*min(xx,w0-xx)),min(img.height,yy+1)),Image.Resampling.NEAREST)
    ax,ay=img.width//2,img.height-1
   canvas=Image.new('RGBA',(w0,h0))
   canvas.paste(img,(xx-ax,yy-ay))
   img,ax,ay=canvas,xx,yy
 w,h=img.size
 if X+w>sheet.width:X=0;Y+=line;line=0
 assert Y+h<=sheet.height
 sheet.paste(img,(X,Y))
 data[key]=[X,Y,w,h,ax,ay]
 X+=w;line=max(line,h)
def native(img,w,h,colors=58):
 a=img.resize((w,h),Image.Resampling.LANCZOS)
 mask=np.array(a.getchannel('A'))>119
 # Keep connected silhouettes. Remove stray opaque fragments from neighbours.
 visited=set();groups=[]
 for y,x in zip(*np.where(mask)):
  if (x,y) in visited:continue
  q=[(x,y)];visited.add((x,y))
  for i,j in q:
   for b in range(max(j-1,0),min(h,j+2)):
    for c in range(max(i-1,0),min(w,i+2)):
     if mask[b,c] and (c,b) not in visited:q.append((c,b));visited.add((c,b))
  groups.append(q)
 mask[:]=False
 for x,y in max(groups,key=len):mask[y,x]=True
 rgb=ImageEnhance.Color(a.convert('RGB')).enhance(1.09).filter(ImageFilter.UnsharpMask(1,85,5))
 rgb=rgb.quantize(colors=colors,dither=Image.Dither.NONE).convert('RGBA')
 rgb.putalpha(Image.fromarray(mask.astype('uint8')*255))
 return rgb
def trim(im,box,threshold=158):
 im=im.crop(box)
 mask=im.getchannel('A').point(lambda k:255 if k>threshold else 0)
 left,top,right,bottom=mask.getbbox()
 return im.crop((left,top,right,bottom)),box[0]+left
# Each row gives the real gutters and the centre of each threshold in the source.
plans={
'finca':([0,415,839,1254],[
 ([0,456,829,1254],[73,74,75],[218,640,1028]),
 ([0,361,863,1254],[78,79,85],[199,617,1078]),
 ([0,385,825,1254],[86,87,88],[257,607,1040])]),
'sierra':([0,312,616,926,1254],[
 ([0,342,638,930,1254],[107,108,109,110],[185,480,781,1090]),
 ([0,326,637,970,1254],[117,118,119,121],[176,481,799,1115]),
 ([0,393,649,956,1254],[126,307,308,310],[197,522,808,1100]),
 ([0,317,613,917,1254],[336,337,320,54],[174,469,766,1085])]),
'puerto':([0,313,637,926,1254],[
 ([0,310,640,920,1254],[0,8,9,10],[117,473,774,1098]),
 ([0,332,592,951,1254],[11,12,13,14],[160,461,781,1098]),
 ([0,314,620,943,1254],[15,16,17,228],[155,466,781,1104]),
 ([0,335,579,946,1254],[229,260,304,335],[160,463,775,1099])]),
'villa':([0,314,624,945,1254],[
 ([0,322,621,939,1254],[241,262,263,264],[159,469,788,1076]),
 ([0,290,642,924,1254],[265,266,267,268],[157,469,767,1098]),
 ([0,314,623,944,1254],[269,270,271,272],[158,465,778,1099]),
 ([0,314,615,934,1254],[273,274,275,276],[160,469,775,1099])]),
'barrio':([0,320,633,938,1254],[
 ([0,310,626,934,1254],[35,36,37,38],[160,471,782,1097]),
 ([0,309,636,931,1254],[39,40,42,43],[165,470,784,1092]),
 ([0,309,624,937,1254],[45,49,50,46],[227,475,782,1104]),
 ([0,314,621,934,1254],[89,90,91,92],[191,472,780,1091])]),
'mercado':([0,637,1254],[
 ([0,700,1254],[277,243],[356,982]),
 ([0,754,1254],[120,None],[363,1006])])}
for name,(ys,rows) in plans.items():
 im=Image.open(src/(name+'.png')).convert('RGBA')
 for row,(xs,keys,doors) in enumerate(rows):
  for col,key in enumerate(keys):
   if key is None:continue
   p=atlas[key];w,h=p['w'],p['h'];ax,ay=p['a']
   a,b=p['x'],p['y']
   box=old.crop((a,b,a+w,b+h)).getchannel('A').point(lambda k:255 if k>119 else 0).getbbox()
   pic,left=trim(im,(xs[col],ys[row],xs[col+1],ys[row+1]))
   frac=(doors[col]-left)/pic.width
   if abs(1-frac-ax/w)+.07<abs(frac-ax/w):
    pic=pic.transpose(Image.Transpose.FLIP_LEFT_RIGHT);frac=1-frac
   width=box[2]-box[0]
   height=min(ay+1,box[3]-box[1])
   # Anchor the entrance to the original playable column even on offset facades.
   l=min(ax,round(width*frac));r=min(w-ax,width-l)
   if r<width-l:l=min(ax,width-r)
   split=round(pic.width*frac)
   shape=Image.new('RGBA',(l+r,pic.height))
   for chunk,start,size in [(pic.crop((0,0,split,pic.height)),0,l),(pic.crop((split,0,pic.width,pic.height)),l,r)]:
    shape.paste(chunk.resize((size,pic.height),Image.Resampling.LANCZOS),(start,0))
   final=Image.new('RGBA',(w,h))
   final.paste(native(shape,l+r,height,84),(ax-l,ay+1-height))
   add(str(key),final,ax,ay)
   # Warm lit panes only, leaving the roof and the frame untouched.
   arr=np.array(final);red,green,blue,alpha=arr.astype(int).transpose(2,0,1)
   mask=(red>198)&(green>163)&(blue<100)&(green-blue>105)&(alpha>0)
   if mask.sum()>3:
    glow=Image.new('RGBA',(w,h),(255,196,64,0));glow.putalpha(Image.fromarray(mask.astype('uint8')*255))
    add('lit'+str(key),glow,ax,ay)
print('architecture',len([i for i in data if i.isdecimal()]))

shops=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {villaSprites} from './villa-oficios-sprites.mjs';console.log(JSON.stringify(villaSprites))"]))
im=Image.open(src/'oficios.png').convert('RGBA')
for i,k in enumerate(['villa-zapateria-dintel','villa-patio-alfarero','villa-despensa-acequia','villa-callejon-del-candil',41,76,77,93,94,95,114,294,55,56,57,68]):
 x=i%4;y=i//4;b=[0,323,658,964,1254]
 pic,_=trim(im,(round(x*313.5),b[y],round((x+1)*313.5),b[y+1]))
 if i<4:_,_,w,h,ax,ay=shops[k]
 else:
  p=atlas[k];w,h=p['w'],p['h'];ax,ay=p['a']
 canvas=Image.new('RGBA',(w,h))
 width=min(w-3,ax*2-2,(w-ax)*2-2)
 canvas.paste(native(pic,width,ay-1),(ax-width//2,2))
 add(str(k),canvas,ax,ay)
im=Image.open(src/'cultivo.png').convert('RGBA')
for i,k in enumerate([100,101,102,287,288,289,290,291,None,321,322,323,105,284,66]):
 if k is None:continue
 b=[0,300,610,894,1230];x=i%4;y=i//4
 pic,_=trim(im,(round(x*319.5),b[y],round((x+1)*319.5),b[y+1]))
 w,h=(30,25) if i<8 else (17,18) if i<12 else (25,23)
 add(str(k),native(pic,w,h,34),w//2,h-1)
for name in ['arboles','plantas']:
 im=Image.open(src/(name+'.png')).convert('RGBA')
 if name=='plantas':
  p=np.array(im);rgb=p[:,:,:3].astype(int)
  p[:,:,3]=np.where((rgb.min(axis=2)>224)&(np.ptp(rgb,axis=2)<19),0,255)
  im=Image.fromarray(p)
 for i in range(16):
  x=i%4;y=i//4
  b=[0,310,620,930,1254] if name=='arboles' else [0,313,627,940,1254]
  pic,left=trim(im,(round(x*313.5),b[y],round((x+1)*313.5),b[y+1]))
  if name=='arboles':
   foot=[153,432,775,1095,151,459,782,1096,157,437,786,1096,146,462,767,1096][i]
   for size in [44,56,68,76]:
    w=round(size*pic.width/pic.height)
    add('t%d_%d'%(i,size),native(pic,w,size,46),round(w*(foot-left)/pic.width),size-2)
  else:
   k=[154,155,156,157,158,159,160,551,552,553,554,559,331,332,537,103][i]
   w,h=[(23,19),(24,21),(23,19),(11,12),(12,12),(14,13),(10,7),(18,16),(15,17),(17,16),(18,16),(15,13),(18,18),(18,12),(20,13),(30,24)][i]
   add(str(k),native(pic,w,h,28),w//2,h-1)
for name,ids in [('remates',[242,261,230,300,142,316,317,315,233,234,237,238,301,299,'columnas','cave']),('costa',[1,2,3,4,5,6,7,29,21,22,23,24,25,26,31,32]),
                 ('parque',[58,65,309,140,61,62,63,64,141,143,144,113,251,279,293,254]),
                 ('rancho',[80,81,82,83,84,106,104,282,280,283,252,'mill',127,128,236,240])]:
 im=Image.open(src/(name+'.png')).convert('RGBA')
 for i,k in enumerate(ids):
  x=i%4;y=i//4
  b=[0,313,625,935,1254] if name!='costa' else [0,320,605,918,1254]
  pic,_=trim(im,(round(x*313.5),b[y],round((x+1)*313.5),b[y+1]))
  if k in ['columnas','cave']:
   width,height=(80,56) if k=='columnas' else (62,43)
   add(k,native(pic,width,height),width//2,height-1)
   continue
  if k=='mill':
   add('mill',native(pic,46,54),23,53)
   continue
  p=atlas[k];w,h=p['w'],p['h'];ax,ay=p['a']
  canvas=Image.new('RGBA',(w,h))
  scale=min((w-2)/pic.width,(ay+1)/pic.height)
  ww,hh=round(pic.width*scale),round(pic.height*scale)
  if k in [309,140,127,128,58,279,251,293]:ww=w-6;hh=ay-2
  if k==106:ww,hh=17,15
  canvas.paste(native(pic,ww,hh,48),(max(0,min(w-ww,ax-ww//2)),ay+1-hh))
  add(str(k),canvas,ax,ay)
sheet=sheet.crop((0,0,sheet.width,Y+line))
# Transparent RGB is also cleared for editors that ignore premultiplication.
sheet=Image.composite(sheet,Image.new('RGBA',sheet.size),sheet.getchannel('A'))
sheet.save('assets/alisio-taller.png',optimize=True)
Path('taller-rects.mjs').write_text('export const pieces='+json.dumps(data,indent=None,separators=(',',':'))+';\n')
im=Image.open(src/'suelo.png').convert('RGB')
textures=[]
for i in range(9):
 x=i%3*418;y=i//3*418
 tile=im.crop((x+4,y+4,x+414,y+414)).resize((64,64),Image.Resampling.LANCZOS)
 tile=tile.filter(ImageFilter.UnsharpMask(1,79,6)).quantize(24,dither=Image.Dither.NONE).convert('RGB')
 textures.append(base64.b64encode(tile.tobytes()).decode())
Path('taller-suelos.mjs').write_text('export const tiles='+json.dumps(textures)+'.map(s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0)));\n')
print(sheet.size)
