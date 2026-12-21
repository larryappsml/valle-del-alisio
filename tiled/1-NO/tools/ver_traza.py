"""Superpone la traza al PNG: color por terreno, contornos de terraza y puntos fijos."""
import json,os
import numpy as np,cv2
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.dirname(HERE)
t=json.load(open(os.path.join(ROOT,'traza.json')));N=t['ancho'];s=t['escala_png']
im=cv2.imread(os.path.join(ROOT,'referencia','1-NO.png'))
col={'M':(160,140,170),'C':(120,90,140),'g':(60,200,90),'p':(80,190,240),'S':(230,230,230),'F':(255,200,60),'W':(240,120,30),'R':(90,90,90)}
ov=im.copy()
for y in range(N):
  for x in range(N):
    c=t['terreno'][y][x];x0,y0,x1,y1=int(x*s),int(y*s),int((x+1)*s),int((y+1)*s)
    cv2.rectangle(ov,(x0,y0),(x1,y1),col[c],-1)
out=cv2.addWeighted(im,.55,ov,.45,0)
# Contorno de cada cota.
lv=np.array([[int(v) for v in r] for r in t['cota']]);big=cv2.resize(lv.astype(np.uint8),(1254,1254),interpolation=cv2.INTER_NEAREST)
edges=(cv2.Canny(big*40,10,20)>0)
out[edges]=(0,0,255)
for k,(x,y) in t['puntos'].items():
  cx,cy=int((x+.5)*s),int((y+.5)*s);cv2.circle(out,(cx,cy),9,(0,0,0),-1);cv2.circle(out,(cx,cy),6,(0,255,255),-1)
  cv2.putText(out,k,(cx+10,cy+4),cv2.FONT_HERSHEY_SIMPLEX,.45,(0,0,0),3);cv2.putText(out,k,(cx+10,cy+4),cv2.FONT_HERSHEY_SIMPLEX,.45,(255,255,255),1)
for i in range(N+1):
  p=int(i*s);cv2.line(out,(p,0),(p,1253),(255,255,255),1);cv2.line(out,(0,p),(1253,p),(255,255,255),1)
cv2.imwrite(os.path.join(ROOT,'capturas','traza-sobre-original.png'),out)
# Lado a lado: original y mapa de terrenos plano (más oscuro cuanto más baja la cota).
flat=np.zeros((N,N,3),np.uint8)
for y in range(N):
  for x in range(N):
    c=np.array(col[t['terreno'][y][x]],float);l=int(t['cota'][y][x]);flat[y,x]=np.clip(c*(.55+.1*l),0,255)
flat=cv2.resize(flat,(1254,1254),interpolation=cv2.INTER_NEAREST);flat[edges]=(0,0,255)
for i in range(N+1):
  p=int(i*s);cv2.line(flat,(p,0),(p,1253),(40,40,40),1);cv2.line(flat,(0,p),(1253,p),(40,40,40),1)
for k,(x,y) in t['puntos'].items():
  cx,cy=int((x+.5)*s),int((y+.5)*s);cv2.circle(flat,(cx,cy),8,(0,255,255),-1)
cv2.imwrite(os.path.join(ROOT,'capturas','traza-lado-a-lado.png'),np.hstack([im,np.full((1254,12,3),30,np.uint8),flat]))
