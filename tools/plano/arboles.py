"""Árboles del plano: rellena las copas del dibujo con árboles grandes en rejilla irregular."""
import numpy as np,cv2,json,os
ROOT=os.path.join(os.path.dirname(__file__),'..','..')
im=cv2.imread(os.path.join(ROOT,'assets','alisio-valle.png'))
hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV_FULL).astype(np.float32);H=hsv[...,0]*360/256;S=hsv[...,1];V=hsv[...,2]
mu=cv2.blur(V,(7,7));sd=np.sqrt(np.maximum(cv2.blur(V*V,(7,7))-mu*mu,0))
green=(H>60)&(H<175)&(S>90)
canopy=((green&(sd>20))|(green&(V<125))).astype(np.uint8)
canopy=cv2.morphologyEx(canopy,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))
canopy=cv2.morphologyEx(canopy,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(11,11)))
pink=((H>295)&(H<350)&(S>40)&(V>150)).astype(np.uint8)
pink=cv2.morphologyEx(cv2.morphologyEx(pink,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8)),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))
E=json.load(open(os.path.join(os.path.dirname(__file__),'edificios.json')))
block=np.zeros(canopy.shape,np.uint8)
for b in E['lista']:cv2.rectangle(block,(int(b['x']*6.4),int(b['y']*6.4)),(int((b['x']+b['w'])*6.4),int((b['y']+b['h'])*6.4)),1,-1)
cov=cv2.blur(canopy.astype(np.float32),(15,15));pcov=cv2.blur(pink.astype(np.float32),(13,13))
rng=np.random.default_rng(7);T=[]
step=4.3*6.4
for gy in np.arange(4,1024,step*.87):
  for gx in np.arange(4+(int(gy/step)%2)*step/2,1536,step):
    x=int(gx+rng.uniform(-3,3));y=int(gy+rng.uniform(-3,3))
    if x>=1536 or y>=1024 or block[y,x]:continue
    if pcov[y,x]>.45:T.append([x,y,'cherry']);continue
    if cov[y,x]<.62:continue
    win=hsv[max(0,y-6):y+7,max(0,x-6):x+7];hh=np.median(win[...,0])*360/256;vv=np.median(win[...,2])
    T.append([x,y,'pine' if (hh>138 and vv<125) else 'leafy'])
out=[[round(x/6.4,2),round(y/6.4,2),round(float(rng.uniform(2.3,2.9)),2),k] for x,y,k in T]
json.dump(out,open(os.path.join(os.path.dirname(__file__),'arboles.json'),'w'))
print(len(out),sum(t[3]=='pine' for t in out),sum(t[3]=='cherry' for t in out))
