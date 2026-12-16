"""Genera plano-datos.mjs: edificios (con colores medidos en la foto) y árboles del plano."""
import json,os,numpy as np,cv2
ROOT=os.path.join(os.path.dirname(__file__),'..','..')
im=cv2.imread(os.path.join(ROOT,'assets','alisio-valle.png'))
hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV_FULL).astype(int)
E=json.load(open(os.path.join(os.path.dirname(__file__),'edificios.json')))
T=json.load(open('/tmp/calco/trees.json')) if os.path.exists('/tmp/calco/trees.json') else json.load(open(os.path.join(os.path.dirname(__file__),'arboles.json')))
json.dump(T,open(os.path.join(os.path.dirname(__file__),'arboles.json'),'w'))
hx=lambda c:'#%02x%02x%02x'%(int(c[2]),int(c[1]),int(c[0]))
def colores(b):
  x0,y0=int(b['x']*6.4),int(b['y']*6.4);x1,y1=int((b['x']+b['w'])*6.4),int((b['y']+b['h'])*6.4)
  px=im[y0:y1,x0:x1].reshape(-1,3);hv=hsv[y0:y1,x0:x1].reshape(-1,3)
  H=hv[:,0]*360//256;S=hv[:,1];V=hv[:,2]
  def med(m,fb):return hx(np.median(px[m],0)) if m.sum()>8 else fb
  roof=med(((H<30)|(H>340))&(S>100)&(V>100),'#c0583a')
  wall=med((H>25)&(H<65)&(S>35)&(S<140)&(V>170),med((S<60)&(V>170),'#eadcc0'))
  roof=med(((H<30)|(H>340))&(S>120)&(V>150),roof)
  return {'tejado':roof,'muro':wall}
B=[]
for b in E['lista']:
  B.append({**b,**colores(b)})
# Árboles: se descartan los que caen sobre edificios.
def dentro(x,y):return any(b['x']-.5<=x<=b['x']+b['w']+.5 and b['y']-.5<=y<=b['y']+b['h']+.5 for b in E['lista'])
A=[t for t in T if not dentro(t[0],t[1])]
with open(os.path.join(ROOT,'plano-datos.mjs'),'w') as f:
  f.write('/* Generado por tools/plano/datos.py desde tools/plano/edificios.json y arboles.json. Casillas del mundo de 240 × 160. */\n')
  f.write('export const PLANO_EDIFICIOS='+json.dumps(B,ensure_ascii=False)+';\n')
  f.write('export const PLANO_ESCALERAS='+json.dumps(E['escaleras'])+';\n')
  f.write('export const PLANO_ARBOLES='+json.dumps(A)+';\n')
print(len(B),len(A))
