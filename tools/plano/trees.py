import numpy as np,cv2,json
im=cv2.imread('/home/user/valle-del-alisio/assets/alisio-valle.png')
hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV_FULL).astype(np.float32);H=hsv[...,0]*360/256;S=hsv[...,1];V=hsv[...,2]
g=V.copy();mu=cv2.blur(g,(7,7));sd=np.sqrt(np.maximum(cv2.blur(g*g,(7,7))-mu*mu,0))
green=(H>60)&(H<175)&(S>90)
pink=(H>295)&(H<350)&(S>40)&(V>150)
canopy=((green&(sd>22))|(green&(V<120))).astype(np.uint8)
canopy=cv2.morphologyEx(canopy,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7)))
canopy=cv2.morphologyEx(canopy,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))
pk=cv2.morphologyEx(pink.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))
pk=cv2.morphologyEx(pk,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))
water=cv2.imread('water.png',0)>0
def peaks(m,minr,sep):
  dt=cv2.distanceTransform(m,cv2.DIST_L2,5)
  pts=[]
  ys,xs=np.where((dt>=minr)&(dt==cv2.dilate(dt,np.ones((5,5)))))
  order=np.argsort(-dt[ys,xs])
  taken=np.zeros(m.shape,np.uint8)
  for i in order:
    x,y=xs[i],ys[i]
    if taken[y,x]:continue
    r=dt[y,x];pts.append((int(x),int(y),float(r)))
    cv2.circle(taken,(int(x),int(y)),int(max(sep,r*1.3)),1,-1)
  return pts
T=[]
for x,y,r in peaks(canopy,7,14):
  # pino: tono azulado oscuro dominante
  win=hsv[max(0,y-6):y+7,max(0,x-6):x+7]
  hh=np.median(win[...,0])*360/256;vv=np.median(win[...,2])
  kind='pine' if (hh>125 and vv<150) else 'leafy'
  T.append([round(x/6.4,2),round(y/6.4,2),round(r/6.4,2),kind])
for x,y,r in peaks(pk,6,14):T.append([round(x/6.4,2),round(y/6.4,2),round(r/6.4,2),'cherry'])
json.dump(T,open('trees.json','w'))
ov=im.copy()
for x,y,r,k in T:cv2.circle(ov,(int(x*6.4),int(y*6.4)),int(r*6.4),{'pine':(255,0,0),'leafy':(0,255,255),'cherry':(255,0,255)}[k],2)
cv2.imwrite('trees.png',ov);print(len(T),sum(1 for t in T if t[3]=='pine'),sum(1 for t in T if t[3]=='cherry'))
