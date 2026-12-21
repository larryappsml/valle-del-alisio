"""Traza del cuadrante 1-NO (assets de referencia: referencia/1-NO.png, 1254 × 1254).

Escala única: 1 casilla = 16 px nativos = 1254/30 px del PNG (factor 0,383).
Con ese factor una caseta del PNG (≈185 px) queda en ≈71 px y una puerta en ≈15 × 21.

Cada casilla lleva un terreno y una cota:
  M  sierra nevada de fondo (no se pisa)      C  frente de acantilado (no se pisa)
  g  hierba de terraza                        p  senda o explanada de tierra
  S  escalera                                 F  caída de la cascada (no se pisa)
  W  poza (no se pisa)                        R  cantos de la orilla (no se pisa)
Las cotas van de 0 (abajo) a 4 (rellano de la casa); 5 es la sierra.
La senda en S sale de la máscara de color del PNG y se ensancha a 2 casillas.
"""
import json,os,sys
import numpy as np,cv2
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.dirname(HERE)
N=30
T=[['M']*N for _ in range(N)];L=[[5]*N for _ in range(N)]
def put(code,lvl,x0,x1,y0,y1):
  for y in range(y0,y1+1):
    for x in range(x0,x1+1):
      if 0<=x<N and 0<=y<N:T[y][x]=code;L[y][x]=lvl
# Rellano de la casa (cota 4) y su frente de 2 casillas (32 px).
put('g',4,14,20,3,3);put('g',4,10,23,4,4);put('g',4,10,25,5,7);put('C',4,9,9,6,7)
put('C',3,10,25,8,9);put('C',3,26,27,6,7);put('C',3,26,29,8,9)
put('g',4,28,29,7,7)                                  # repisa del pino derecho
put('p',4,18,19,5,6);put('S',3,19,20,7,8)              # umbral y primera escalera
# Terraza intermedia (cota 3): ladera izquierda y repisa bajo la casa.
put('g',3,0,9,9,11);put('g',3,2,9,12,12);put('C',2,0,1,12,12)
put('g',3,9,13,10,10);put('g',3,10,15,11,12);put('g',3,16,19,10,11)
put('C',2,16,19,12,13);put('C',2,10,15,13,14);put('C',2,6,9,13,13)
# Ladera baja izquierda (cota 2) y su frente.
put('g',2,2,5,13,14);put('g',2,0,2,15,17);put('C',1,3,5,15,17);put('C',1,0,4,18,20)
put('g',2,16,19,14,14)                                 # escalón con flores
put('C',1,16,19,15,17);put('C',1,6,15,15,17)          # frente de la mina
put('g',2,11,15,15,15)                                 # descansillo entre los dos frentes
# Explanada de la mina (cota 1).
put('p',1,4,19,18,23);put('p',1,0,6,22,23);put('g',1,0,3,21,21);put('C',1,0,1,20,20)
put('C',0,2,17,24,25);put('p',0,0,1,24,24)
# Bancal bajo (cota 0) y casas.
put('g',0,2,9,26,27);put('g',0,8,17,25,26);put('C',0,0,1,25,27)
put('C',0,5,9,28,29);put('g',0,0,4,28,29);put('p',0,10,19,27,29)
put('S',0,18,19,23,25);put('S',0,19,20,26,26);put('S',0,20,21,27,29)
# Lado derecho: ladera de la senda, cascada, poza y repisa del cerezo.
put('C',2,20,29,10,19);put('g',3,23,25,10,10);put('g',3,28,29,10,10)
put('W',3,27,29,7,7);put('F',3,26,27,8,14);put('W',1,25,29,15,17);put('R',1,25,25,17,17);put('R',1,26,27,18,18);put('R',1,29,29,18,18)
put('g',2,20,21,14,14);put('g',1,29,29,14,15);put('g',1,24,27,18,18)
put('C',1,20,29,19,20);put('p',1,19,22,20,20);put('p',1,18,20,21,21)
put('g',1,21,29,21,23);put('C',0,22,29,24,24);put('g',0,20,21,22,25)
put('p',0,22,29,25,29);put('S',0,28,29,27,29)
# Senda en S desde la máscara del PNG (sin tocar escaleras ni la cascada).
im=cv2.imread(os.path.join(ROOT,'referencia','1-NO.png'))
hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV_FULL).astype(np.float32);H=hsv[...,0]*360/256;Sat=hsv[...,1];V=hsv[...,2]
path=((H>20)&(H<48)&(Sat>70)&(Sat<200)&(V>185)).astype(np.float32)
# La senda en S tiene ~1 casilla de ancho. Su eje está calcado a mano sobre el PNG
# (coordenadas en casillas, medidas con la rejilla sobre el original) y se rasteriza por
# VÉRTICES a media casilla, para que las baldosas de esquina sigan la curva sin escalonarla.
EJE=[(20.0,9.0),(19.7,9.6),(20.5,10.3),(22.0,10.5),(23.0,10.9),(23.3,11.3),(22.5,11.9),(21.2,12.4),
     (20.2,12.9),(19.9,13.4),(20.5,13.8),(22.0,14.2),(23.0,14.7),(23.2,15.1),(22.5,15.6),(21.0,16.2),
     (20.0,16.8),(19.8,17.1),(20.5,17.5),(21.6,17.9),(21.8,18.2)]
def dist(px,py):
  best=9
  for (ax,ay),(bx,by) in zip(EJE,EJE[1:]):
    dx,dy=bx-ax,by-ay;t=max(0,min(1,((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy)))
    best=min(best,((ax+t*dx-px)**2+(ay+t*dy-py)**2)**.5)
  return best
REG=(18,9,25,17)
PV={(vx,vy) for vy in range(REG[1],REG[3]+2) for vx in range(REG[0],REG[2]+2) if dist(vx,vy)<=.62}
PV|={(19,9),(20,9),(21,9),(21,18),(22,18),(23,18)}  # pie de la primera escalera y cabeza de la baja
for y in range(REG[1],REG[3]+1):
  for x in range(REG[0],REG[2]+1):
    if dist(x+.5,y+.5)<=.72 or sum((vx,vy) in PV for vx in (x,x+1) for vy in (y,y+1))>=3:
      T[y][x]='p';L[y][x]=3-max(0,(y-9))//4
    elif T[y][x]=='p':T[y][x]='g' if (y,x<20) in ((10,True),(14,True)) else 'C'
put('S',1,21,22,18,19)
# Lo que queda de sierra por debajo de la fila 9 es frente de roca.
for y in range(9,N):
  for x in range(N):
    if T[y][x]=='M':T[y][x]='C';L[y][x]=min(L[y][x],3)
# Puntos fijos (casilla del pie o umbral).
P={'casa_superior':[18,5],'primera_escalera':[19,7],'senda_s_inicio':[20,9],'senda_s_fin':[21,17],
   'boca_mina':[8,17],'caseta_izquierda':[7,21],'caseta_derecha':[13,20],'cascada_labio':[26,7],
   'cascada_pie':[26,15],'escalera_baja':[18,23],'casa_baja_grande':[25,29],'casa_baja_izquierda':[17,29]}
WALK=set('gpS')
out={'ancho':N,'alto':N,'casilla':16,'escala_png':1254/N,'terreno':[''.join(r) for r in T],'cota':[''.join(str(v) for v in r) for r in L],'puntos':P}
out['senda_vertices']={'region':REG,'vertices':sorted(PV),'eje':EJE}
json.dump(out,open(os.path.join(ROOT,'traza.json'),'w'),ensure_ascii=False,indent=1)
print('\n'.join(f'{i:2d} '+''.join(r) for i,r in enumerate(T)))
