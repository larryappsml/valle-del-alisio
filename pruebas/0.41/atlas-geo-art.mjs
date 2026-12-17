/* Relleno del atlas 0.33 en píxeles nativos (16 × 16 por casilla):
   roca de sierra, nieve de cumbre y pasarelas de madera sobre el agua.
   Cada casilla se dibuja una vez y se guarda; el borde depende de las
   casillas vecinas para que la sierra tenga frente y la nieve tenga sombra. */
import {TILE_PIXELS as P} from './pixel-grid.mjs';
import {hash,smooth} from './atlas-geo.mjs';
const level=(x,y)=>Math.floor(smooth(x,y,6,12)*3);

const cache=new Map();
const stony=k=>k==='rock'||k==='snow';
const ROCK=[['#7d7365','#958a78','#ac9f88','#5d564d','#c2b59b'],['#7a7266','#938a79','#aca08a','#5b554d','#c4b89f'],
 ['#82725f','#9b8670','#b39c80','#5f5246','#c8b293'],['#7c7a7c','#95939a','#b7b8c0','#59575d','#e8eef4']];
const SNOW=['#e9f0f5','#d3dfea','#b9c9da','#ffffff','#9fb3c8'];
// Peñascos: celdas de Voronoi continuas entre casillas (en píxeles del mundo),
// con cara iluminada arriba a la izquierda y grietas oscuras; nada de losas en rejilla.
const hex=c=>{const n=parseInt(c.slice(1),16);return [n>>16,(n>>8)&255,n&255];};
function boulders(px,py,size,seed){
 const cx=Math.floor(px/size),cy=Math.floor(py/size);let d1=1e9,d2=1e9,bx=0,by=0;
 for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
  const h=hash(cx+i,cy+j,seed),fx=(cx+i+.15+.7*((h&255)/255))*size,fy=(cy+j+.15+.7*(((h>>8)&255)/255))*size;
  const d=Math.hypot(px-fx,py-fy);
  if(d<d1){d2=d1;d1=d;bx=fx;by=fy;}else if(d<d2)d2=d;
 }
 return {edge:d2-d1,lit:((bx-px)+(by-py))/(size*.75)};
}
function stoneField(p,x,y,tones,size,seed){
 const img=p.createImageData(P,P),px=img.data;
 for(let j=0;j<P;j++)for(let i=0;i<P;i++){
  const wx=x*P+i,wy=y*P+j,{edge,lit}=boulders(wx,wy,size,seed);
  const grain=(hash(wx,wy,seed+1)%100)/100;
  let t=edge<1.1?0:lit>.55?3:lit>.05?2:1;
  if(t>0&&grain>.93)t=Math.max(1,t-1);
  if(edge>=1.1&&edge<2.2&&lit<0)t=Math.min(t,1);
  const c=tones[t],k=(j*P+i)*4;px[k]=c[0];px[k+1]=c[1];px[k+2]=c[2];px[k+3]=255;
 }
 p.putImageData(img,0,0);
}
const ROCK_T=ROCK.map(c=>[hex(c[3]),hex(c[0]),hex(c[1]),hex(c[2])]);
const SNOW_T=[hex(SNOW[4]),hex(SNOW[2]),hex(SNOW[1]),hex(SNOW[0])];
function rock(p,x,y,s,land){
 const c=ROCK[s],here=level(x,y),lv=(a,b)=>stony(land(a,b))?level(a,b):-1;
 stoneField(p,x,y,ROCK_T[s],7+here*2,31+here);
 if(lv(x,y-1)<here){p.fillStyle=c[4];p.fillRect(0,0,P,1);}
 if(lv(x,y+1)<here){ // frente de la peña con estrías verticales y sombra de contacto
  p.fillStyle=c[0];p.fillRect(0,9,P,7);
  p.fillStyle=c[3];for(let i=0;i<P;i+=2+(hash(x,i,2)%3))p.fillRect(i,10+(hash(i,y,4)%3),1,5);
  p.fillStyle=c[2];p.fillRect(0,9,P,1);
  p.fillStyle='#3e3a3466';p.fillRect(0,15,P,1);
 }
 if(s===3){const h=hash(x,y,5);p.fillStyle=SNOW[0];p.fillRect(1+h%6,1+(h>>3)%3,5,1);p.fillRect(8+(h>>6)%5,5+(h>>9)%3,4,1);}
}
function snow(p,x,y,s,land){
 const down=land(x,y+1);
 stoneField(p,x,y,SNOW_T,11,77);
 if(!stony(down)){p.fillStyle=SNOW[2];p.fillRect(0,12,P,2);p.fillStyle=SNOW[4];p.fillRect(0,14,P,2);}
}
function bridge(p,x,y,s,land,across){
 const deck=k=>k==='bridge';
 const plank=['#a77a55','#b98a61','#c99a6d'],dark='#6c4b36',rail='#5a3f2e',post='#8c6448';
 if(across){ // se cruza de este a oeste: tablas verticales y barandilla arriba y abajo
  for(let i=0;i<P;i+=4){p.fillStyle=plank[hash(x*4+i,y,7)%3];p.fillRect(i,0,4,P);p.fillStyle=dark;p.fillRect(i+3,0,1,P);}
  if(!deck(land(x,y-1))){p.fillStyle=rail;p.fillRect(0,0,P,3);p.fillStyle=post;p.fillRect(0,0,P,1);p.fillRect(2,0,2,4);p.fillRect(10,0,2,4);}
  if(!deck(land(x,y+1))){p.fillStyle=rail;p.fillRect(0,13,P,3);p.fillStyle=post;p.fillRect(0,13,P,1);p.fillStyle='#2f4c5480';p.fillRect(0,15,P,1);}
 }else{ // se cruza de norte a sur: tablas horizontales y barandilla a los lados
  for(let j=0;j<P;j+=4){p.fillStyle=plank[hash(x,y*4+j,7)%3];p.fillRect(0,j,P,4);p.fillStyle=dark;p.fillRect(0,j+3,P,1);}
  if(!deck(land(x-1,y))){p.fillStyle=rail;p.fillRect(0,0,3,P);p.fillStyle=post;p.fillRect(0,0,1,P);p.fillRect(0,4,4,2);}
  if(!deck(land(x+1,y))){p.fillStyle=rail;p.fillRect(13,0,3,P);p.fillStyle=post;p.fillRect(13,0,1,P);p.fillRect(12,12,4,2);}
 }
 p.fillStyle='#e0b98766';p.fillRect(2+hash(x,y,9)%10,2+hash(y,x,9)%10,3,1);
}
// La hierba vecina invade el borde de la roca con un festón irregular por píxel,
// para que el límite entre un distrito y la sierra no sea una línea recta.
const GRASS=[['#57923e','#6aaf3e','#87c941'],['#6b9732','#84b33a','#a0c740'],['#a55f32','#bb7936','#d19a3a'],['#94c0d5','#b2d8e6','#dcf4f4']];
const soft=k=>k&&!stony(k)&&k!=='water'&&k!=='bridge'&&k!=='deepWater';
function fringe(p,x,y,s,land){
 const n=soft(land(x,y-1)),so=soft(land(x,y+1)),w=soft(land(x-1,y)),e=soft(land(x+1,y));
 if(!n&&!so&&!w&&!e)return;
 const g=GRASS[s];
 for(let j=0;j<P;j++)for(let i=0;i<P;i++){
  const wx=x*P+i,wy=y*P+j,reach=2+(hash(n||so?wx>>1:wy>>1,7,13)%5);
  const d=Math.min(n?j:99,so?P-1-j:99,w?i:99,e?P-1-i:99);
  if(d>reach)continue;
  const t=hash(wx,wy,19)%10;
  p.fillStyle=d===reach?g[0]:t<3?g[2]:g[1];p.fillRect(i,j,1,1);
 }
}
const painters={rock:(p,x,y,s,land)=>{rock(p,x,y,s,land);fringe(p,x,y,s,land);},snow:(p,x,y,s,land)=>{snow(p,x,y,s,land);fringe(p,x,y,s,land);},bridge};
export const isGeoGround=k=>Object.hasOwn(painters,k);
/** Dibuja una casilla de relleno en coordenadas de unidades del mundo (T por casilla). */
export function geoTile(g,kind,x,y,season,land,T,across=false){
 const s=Math.max(0,Math.min(3,season|0));
 const id=kind+'/'+x+','+y+'/'+s;let c=cache.get(id);
 if(!c){
  c=document.createElement('canvas');c.width=c.height=P;
  const p=c.getContext('2d');painters[kind](p,x,y,s,land,across);
  cache.set(id,c);if(cache.size>1600)cache.delete(cache.keys().next().value);
 }
 g.drawImage(c,x*T,y*T,T,T);
}

// Cumbres y peñascos de la sierra: sprites nativos grandes, sin colisión propia
// (la roca de debajo ya no se pisa). Ancla: esquina superior izquierda de la casilla.
const GEO_PLATES={'geo-peak':[64,56,24,40],'geo-crag':[34,30,9,16],'salt-heap':[30,22,7,6]};
const propCache=new Map();
function paintPeak(kind,s,v){
 const [w,h,ax,ay]=GEO_PLATES[kind],c=document.createElement('canvas');c.width=w;c.height=h;
 const p=c.getContext('2d'),img=p.createImageData(w,h),px=img.data;
 const big=kind==='geo-peak',R=ROCK[s].map(hex),snow=SNOW.map(hex),cx=ax+8+(v%3)-1,base=ay+15;
 const top=big?2:6,shift=((v>>2)%5)-2;
 const put=(x,y,col,a=255)=>{if(x<0||y<0||x>=w||y>=h)return;const k=(y*w+x)*4;px[k]=col[0];px[k+1]=col[1];px[k+2]=col[2];px[k+3]=a;};
 for(let y=top;y<=base;y++){
  const t=(y-top)/(base-top),half=Math.round((big?28:15)*Math.pow(t,big?.85:.75))+((hash(y,v,3)%3)-1)*(t>.2?1:0);
  const ridge=cx+Math.round(shift*(1-t));
  for(let x=ridge-half;x<=ridge+half;x++){
   const lit=x<ridge,edge=x===ridge-half||x===ridge+half;
   const crack=hash(x>>1,y>>2,v)%9===0;
   const capLine=(big?16:9)+(hash(x>>2,v,5)%5)+(s===3?10:0);
   let col=edge?R[3]:lit?(t<.5?R[2]:R[1]):(t<.5?R[1]:R[0]);
   if(crack&&!edge)col=lit?R[0]:R[3];
   if(y-top<capLine&&!edge&&(big||s===3))col=lit?snow[0]:snow[1];
   put(x,y,col);
  }
 }
 for(let x=cx-(big?30:17);x<=cx+(big?30:17);x++)put(x,base+1,[40,38,34],70);
 p.putImageData(img,0,0);return c;
}
// Montón de sal de las salinas: cono blanco con sombra azulada, manta de esparto
// sobre la mitad y estaca con cinta. Cambia con la estación (mojado en otoño).
function paintSaltHeap(s,v){
 const [w,h]=GEO_PLATES['salt-heap'],c=document.createElement('canvas');c.width=w;c.height=h;
 const p=c.getContext('2d'),r=(col,x,y,a=1,b=1)=>{p.fillStyle=col;p.fillRect(x,y,a,b);};
 const salt=s===2?['#d9dcd6','#bfc6c8','#9aa4ad','#f2f1e8']:['#f7f6ef','#dfe4e6','#b5c0c9','#ffffff'];
 const cx=15+(v%3)-1,base=19,top=4+(v%2);
 r('#2a2c2e33',cx-13,base,26,2);r('#2a2c2e22',cx-11,base+2,22,1);
 for(let y=top;y<=base;y++){
  const t=(y-top)/(base-top),half=Math.round(1+12*Math.pow(t,.8));
  for(let x=cx-half;x<=cx+half;x++){
   const edge=x===cx-half||x===cx+half,lit=x<cx-1,grain=(x*7+y*13+v)%11===0;
   r(edge?salt[2]:grain?salt[1]:lit?(t<.4?salt[3]:salt[0]):salt[1],x,y);
  }
 }
 // Manta de esparto sobre el lado de sombra.
 if(v%3!==2)for(let y=top+3;y<=base-1;y++){
  const t=(y-top)/(base-top),half=Math.round(1+12*Math.pow(t,.8));
  for(let x=cx+1;x<=cx+half-1;x++)r((x+y)%3?'#b59a63':'#8e7748',x,y);
  r('#6e5a38',cx+half,y);
 }
 // Estaca con cinta.
 r('#5e4532',cx-9,base-11,1,11);r(v%2?'#c45a4a':'#4b7599',cx-8,base-11,3,2);
 // Rastro de rastrillo en la cara iluminada.
 for(let k=0;k<3;k++)r(salt[2],cx-4-k*2,base-3-k*3,2,1);
 return c;
}
/** Dibuja una cumbre o un peñasco; devuelve false para cualquier otro tipo. */
export function drawGeoProp(g,kind,x,y,o={}){
 if(!Object.hasOwn(GEO_PLATES,kind))return false;
 const SE={spring:0,summer:1,autumn:2,winter:3};
 const s=typeof o.season==='number'?o.season:SE[o.season]??0,v=Math.abs(o.seed|0)%12,key=kind+'/'+s+'/'+v;
 if(!propCache.has(key))propCache.set(key,kind==='salt-heap'?paintSaltHeap(s,v):paintPeak(kind,s,v));
 const [w,h,ax,ay]=GEO_PLATES[kind],U=2,smooth=g.imageSmoothingEnabled;
 g.imageSmoothingEnabled=false;g.drawImage(propCache.get(key),x-ax*U,y-ay*U,w*U,h*U);g.imageSmoothingEnabled=smooth;
 return true;
}
