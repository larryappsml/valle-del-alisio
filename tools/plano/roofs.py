import numpy as np,cv2,json
im=cv2.imread('/home/user/valle-del-alisio/assets/alisio-valle.png')
hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV_FULL).astype(int);H=hsv[...,0]*360//256;S=hsv[...,1];V=hsv[...,2]
roof=((H<28)|(H>350))&(S>110)&(V>110)
m=roof.astype(np.uint8)*255
m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_RECT,(5,5)))
m=cv2.morphologyEx(m,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_RECT,(5,5)))
n,lab,st,cen=cv2.connectedComponentsWithStats(m)
out=[];ov=im.copy()
for i in range(1,n):
  x,y,w,h,a=st[i]
  if a<120 or w<14:continue
  out.append(dict(x=round(x/6.4,1),y=round(y/6.4,1),w=round(w/6.4,1),h=round(h/6.4,1),area=int(a)))
  cv2.rectangle(ov,(x,y),(x+w,y+h),(255,255,0),2)
json.dump(out,open('roofs.json','w'))
print(len(out))
cv2.imwrite('roofs.png',ov)
