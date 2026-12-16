"""Árboles del plano: localiza cada copa dibujada y la clasifica.

Copas frondosas, cerezos, pinos, cipreses y matas. Se buscan por color (el
verde de las copas es más azulado y saturado que la hierba amarilla) y se
separan árbol a árbol con los máximos de la transformada de distancia.
Fuera quedan los campos de cultivo y los edificios.
"""
import numpy as np,cv2,json,os
HERE=os.path.dirname(__file__);ROOT=os.path.join(HERE,'..','..')
im=cv2.imread(os.path.join(ROOT,'assets','alisio-valle.png'))
hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV_FULL).astype(np.float32);H=hsv[...,0]*360/256;S=hsv[...,1];V=hsv[...,2]
TILE=6.4
Z=json.load(open(os.path.join(HERE,'zonas.json')));E=json.load(open(os.path.join(HERE,'edificios.json')))
excl=np.zeros(H.shape,np.uint8)
for p in Z['field']:cv2.fillPoly(excl,[np.array(p,np.int32)],1)
for b in E['lista']:cv2.rectangle(excl,(int(b['x']*TILE),int(b['y']*TILE)),(int((b['x']+b['w'])*TILE),int((b['y']+b['h'])*TILE)),1,-1)
tg=(((H>80)&(H<175)&(S>165))|((H>60)&(H<175)&(S>120)&(V<120))).astype(np.float32)
m=(cv2.blur(tg,(9,9))>.45).astype(np.uint8)
m=cv2.morphologyEx(m,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7)));m[excl>0]=0
pink=((H>295)&(H<350)&(S>40)&(V>150)).astype(np.uint8)
pink=cv2.morphologyEx(cv2.morphologyEx(pink,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8)),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)));pink[excl>0]=0
# Coníferas: verde azulado oscuro. Las estrechas y altas son cipreses; las anchas, pinos.
con=((H>136)&(H<190)&(S>150)&(V<105)).astype(np.uint8)
con=cv2.morphologyEx(cv2.morphologyEx(con,cv2.MORPH_CLOSE,np.ones((7,5),np.uint8)),cv2.MORPH_OPEN,np.ones((5,5),np.uint8))&m

def peaks(mask,minr,sep):
  dt=cv2.distanceTransform(mask,cv2.DIST_L2,5)
  ys,xs=np.where(dt>=minr);order=np.argsort(-dt[ys,xs])
  taken=np.zeros(mask.shape,np.uint8);res=[]
  for i in order:
    x,y=int(xs[i]),int(ys[i])
    if taken[y,x]:continue
    r=float(dt[y,x]);res.append((x,y,r));cv2.circle(taken,(x,y),int(max(sep,r*1.5)),1,-1)
  return res

T=[]
for x,y,r in peaks(pink,5,13):T.append((x,y+2,max(r*1.25,11),'cherry'))
used=np.zeros(H.shape,np.uint8)
n,lab,st,_=cv2.connectedComponentsWithStats(con)
for i in range(1,n):
  x,y,w,h,a=st[i]
  if a>=40 and h>=1.7*w and w<=18:
    T.append((x+w/2,y+h*.55,min(h,26)/2,'cypress'));used[lab==i]=1
m2=m.copy();m2[cv2.dilate(used,np.ones((5,5),np.uint8))>0]=0;m2[cv2.dilate(pink,np.ones((5,5),np.uint8))>0]=0
def clase(x,y):
  # Las luces de la copa dicen la especie: amarillentas en frondosos, verde azulado en pinos.
  w=hsv[max(0,y-8):y+8,max(0,x-8):x+8].reshape(-1,3);hh=w[:,0]*360/256;hi=(w[:,2]>150)&(w[:,1]>90)
  if hi.mean()<.08:return 'pine' if np.median(hh)>130 else 'leafy'
  return 'pine' if np.median(hh[hi])>112 else 'leafy'
for x,y,r in peaks(m2,4,11):
  if r<7:T.append((x,y+1,r*1.3,'bush'));continue
  k=clase(x,y)
  if k=='pine':T.append((x,y+4,min(12,max(9,r*1.2)),'pine'))
  else:T.append((x,y+3,min(23,max(13,r*1.2)),'leafy'))
out=[[round(x/TILE,2),round(y/TILE,2),round(r/TILE,2),k] for x,y,r,k in T]
out.sort(key=lambda t:(t[1],t[0]))
json.dump(out,open(os.path.join(HERE,'arboles.json'),'w'))
print(len(out),{k:sum(t[3]==k for t in out) for k in('leafy','pine','cypress','cherry','bush')})
if os.environ.get('VER'):
  o=im.copy();col={'cherry':(255,0,255),'pine':(255,0,0),'leafy':(0,0,255),'cypress':(255,255,0),'bush':(0,160,0)}
  for x,y,r,k in T:cv2.circle(o,(int(x),int(y)),int(r),col[k],1)
  cv2.imwrite(os.environ['VER'],o)
