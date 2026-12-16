"""Calco del plano maestro a capas de terreno (herramienta de desarrollo, necesita numpy y opencv).
Salida: plano-terreno.mjs con, por capa, la distancia con signo (en casillas) en las esquinas de una
rejilla de 241 × 161, para que el juego pinte las orillas curvas tal como están en el plano."""
import numpy as np,cv2,json,base64,sys,os
ROOT=os.path.join(os.path.dirname(__file__),'..','..')
im=cv2.imread(os.path.join(ROOT,'assets','alisio-valle.png'))
Z=json.load(open(os.path.join(os.path.dirname(__file__),'zonas.json')))
hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV_FULL).astype(int);H=hsv[...,0]*360//256;S=hsv[...,1];V=hsv[...,2]
K=lambda n:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n))
def clean(m,close,open_,minarea=0,fill=0):
  m=cv2.medianBlur(m.astype(np.uint8)*255,5)
  if close:m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,K(close))
  if open_:m=cv2.morphologyEx(m,cv2.MORPH_OPEN,K(open_))
  n,lab,st,_=cv2.connectedComponentsWithStats(m)
  for i in range(1,n):
    if st[i,4]<minarea:m[lab==i]=0
  if fill:
    n,lab,st,_=cv2.connectedComponentsWithStats(255-m)
    for i in range(1,n):
      if st[i,4]<fill:m[lab==i]=255
  return m>0
def poly(key):
  m=np.zeros(im.shape[:2],np.uint8)
  for p in Z.get(key,[]):cv2.fillPoly(m,[np.array(p,np.int32)],1)
  for x,y,a,b in Z.get(key+'_ellipse',[]):cv2.ellipse(m,(x,y),(a,b),0,0,360,1,-1)
  return m>0
water=clean((H>180)&(H<235)&(S>80)&(V>60),9,5,400,900)
path=clean((H>30)&(H<58)&(S>95)&(V>150),7,3,150,0)
green=(H>55)&(H<170)&(S>70)
rock=cv2.blur(((S<95)&(V>60)&(V<215)&~green).astype(np.float32),(13,13))>.42
rock=cv2.morphologyEx(rock.astype(np.uint8),cv2.MORPH_OPEN,K(7))>0
yy,xx=np.mgrid[:im.shape[0],:im.shape[1]]
snow=clean((S<35)&(V>215)&(yy<110)&(xx<450),5,3,60,0)
sandpx=cv2.blur(((H>25)&(H<55)&(S>40)&(S<130)&(V>200)).astype(np.float32),(9,9))>.45
pavepx=cv2.blur(((S<80)&(V>165)&(V<245)).astype(np.float32),(9,9))>.4
greenish=cv2.blur(((H>55)&(H<170)&(S>90)).astype(np.float32),(15,15))>.5
pave=((pavepx|~greenish)&poly('pave_zone')&~(cv2.blur(rock.astype(np.float32),(9,9))>.7)).astype(np.uint8)
pave=cv2.morphologyEx(cv2.morphologyEx(pave,cv2.MORPH_CLOSE,K(9)),cv2.MORPH_OPEN,K(5))>0
pave|=poly('pave')
field=poly('field');sand=poly('sand')|(sandpx&poly('sand_zone'))
sand=cv2.morphologyEx(cv2.morphologyEx(sand.astype(np.uint8),cv2.MORPH_CLOSE,K(7)),cv2.MORPH_OPEN,K(5))>0
# Prioridad: lo que va después tapa a lo anterior.
layers={'rock':rock&~pave&~field&~sand,'snow':snow,'field':field,'pave':pave&~rock,'sand':sand,'path':path,'water':water}
for k in ['rock','snow','field','pave','sand','path']:layers[k]=layers[k]&~water
layers['rock']&=~path
T=6.4
def sdf(m):
  m=m.astype(np.uint8)
  din=cv2.distanceTransform(m,cv2.DIST_L2,5);dout=cv2.distanceTransform(1-m,cv2.DIST_L2,5)
  d=(din-dout)/T  # casillas
  gx=np.clip((np.arange(241)*T).round().astype(int),0,im.shape[1]-1);gy=np.clip((np.arange(161)*T).round().astype(int),0,im.shape[0]-1)
  return np.clip(np.round(d[np.ix_(gy,gx)]*16),-127,127).astype(np.int8)
out={k:base64.b64encode(sdf(v).tobytes()).decode() for k,v in layers.items()}
order=['rock','snow','field','pave','sand','path','water']
with open(os.path.join(ROOT,'plano-terreno.mjs'),'w') as f:
  f.write('/* Generado por tools/plano/calco.py a partir de assets/alisio-valle.png. No editar a mano:\n   las correcciones van en tools/plano/zonas.json. Distancia con signo ×16 (casillas) en esquinas 241 × 161. */\n')
  f.write('export const PLANO_W=240,PLANO_H=160;\nexport const PLANO_ORDEN='+json.dumps(order)+';\n')
  f.write('export const PLANO_CAPAS={\n'+',\n'.join(f' {k}:"{out[k]}"' for k in order)+'\n};\n')
# Vista previa
pal={'rock':(120,112,128),'snow':(250,250,250),'field':(60,110,150),'pave':(175,185,195),'sand':(160,215,240),'path':(70,165,225),'water':(200,125,40)}
pv=np.zeros_like(im);pv[:]=(70,160,90)
for k in order:pv[layers[k]]=pal[k]
cv2.imwrite('/tmp/calco/preview.png',cv2.resize(np.hstack([im,pv]),(1800,600),interpolation=cv2.INTER_AREA))
print('ok',os.path.getsize(os.path.join(ROOT,'plano-terreno.mjs')))
