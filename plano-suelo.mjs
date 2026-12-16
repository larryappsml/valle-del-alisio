/* Suelo del valle calcado del plano maestro (assets/alisio-valle.png).
   Cada capa de plano-terreno.mjs es una distancia con signo a su borde; el suelo
   se pinta por píxel nativo (16 por casilla), así que orillas, caminos y peñas
   siguen las mismas curvas que el dibujo y no la rejilla. */
import {PLANO_W,PLANO_H,PLANO_ORDEN,PLANO_CAPAS} from './plano-terreno.mjs';
export {PLANO_W,PLANO_H};
const PX=16,CW=PLANO_W+1;
const decode=s=>{
 if(typeof atob==='function'){const b=atob(s),a=new Int8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i)<<24>>24;return a;}
 return new Int8Array(Buffer.from(s,'base64'));
};
const L=Object.fromEntries(PLANO_ORDEN.map(k=>[k,decode(PLANO_CAPAS[k])]));
const TOP=[...PLANO_ORDEN].reverse(); // agua primero: lo último del calco manda
/** Distancia (en casillas, positiva dentro) a la capa `k` en un punto del mundo. */
export function capa(k,x,y){
 const a=L[k];x=Math.max(0,Math.min(PLANO_W-1e-3,x));y=Math.max(0,Math.min(PLANO_H-1e-3,y));
 const i=x|0,j=y|0,fx=x-i,fy=y-j,o=j*CW+i;
 const t=a[o]+(a[o+1]-a[o])*fx,b=a[o+CW]+(a[o+CW+1]-a[o+CW])*fx;
 return (t+(b-t)*fy)/16;
}
/** Material visible en un punto y su distancia al borde. */
export function material(x,y){
 for(const k of TOP){const d=capa(k,x,y);if(d>0)return {k,d};}
 let d=Infinity;for(const k of TOP)d=Math.min(d,-capa(k,x,y));
 return {k:'grass',d};
}
const WALK=new Set(['grass','path','pave','sand','field','snow']);
/** Material del centro de una casilla y si se puede pisar. */
export function casilla(tx,ty){
 if(tx<0||ty<0||tx>=PLANO_W||ty>=PLANO_H)return null;
 const m=material(tx+.5,ty+.5);return {ground:m.k,walkable:WALK.has(m.k)};
}
const hash=(x,y,n=0)=>{let r=Math.imul(x+374761,668265263)^Math.imul(y+9157,2246822519)^Math.imul(n+71,3266489917);r=Math.imul(r^(r>>>15),2246822519);return ((r^(r>>>13))>>>0)/4294967296;};
const vnoise=(x,y,s,n)=>{const gx=x/s,gy=y/s,ax=Math.floor(gx),ay=Math.floor(gy),fx=gx-ax,fy=gy-ay,e=v=>v*v*(3-2*v),u=e(fx),v=e(fy);
 const a=hash(ax,ay,n),b=hash(ax+1,ay,n),c=hash(ax,ay+1,n),d=hash(ax+1,ay+1,n);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;};
const hex=c=>{const n=parseInt(c.slice(1),16);return [n>>16,(n>>8)&255,n&255];};
const ramp=a=>a.map(hex);
// Colores tomados del plano (percentiles de cada material) y ajustados por estación.
const PAL={
 spring:{grass:ramp(['#5f8f1f','#7fae22','#9fc82a','#b8d94a','#d7eb86']),flower:ramp(['#f2a6c8','#fff3a8','#ffffff'])},
 summer:{grass:ramp(['#66881c','#88a922','#a7c22e','#bfd451','#dbe68c']),flower:ramp(['#ffd25a','#ff9f6b','#ffffff'])},
 autumn:{grass:ramp(['#7a6a1f','#9a8526','#b89b32','#cfb453','#e6d48c']),flower:ramp(['#e9823e','#c9462f','#f7d27a'])},
 winter:{grass:ramp(['#8aa3a8','#a9bfc2','#c9dadb','#e2eded','#f7fbfb']),flower:ramp(['#ffffff','#dfe9f2','#c7d6e4'])}
};
const PATH=ramp(['#c98d34','#e9ae3c','#f7c766','#fcd47b','#fee393']);
const PAVE=ramp(['#8d7a78','#b29d96','#caa99e','#dcc0b6','#eedad1']);
const ROCK=ramp(['#4e3e46','#6f5d63','#8f7c7f','#ad9b9b','#d2c2bc']);
const SAND=ramp(['#d29a66','#ebc183','#f6d596','#fde4a6','#fef1d1']);
const SNOW=ramp(['#9fb3c8','#c4d3e2','#dfe9f2','#f2f7fb','#ffffff']);
const SOIL=ramp(['#5a3d24','#6f4c2c','#875e35','#a17242','#b88850']);
const WATER=ramp(['#004f7f','#0067a4','#0174b3','#0489c1','#3dbbde','#9fe0f0']);
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
function grassPx(x,y,s,d){
 // Hierba a 16 px: tres tonos con tramado ordenado en grandes manchas y matas en «v» sueltas.
 const g=PAL[s]||PAL.spring,m=vnoise(x,y,26,2)*.8+vnoise(x,y,9,12)*.2;
 const B=BAYER[(y&3)*4+(x&3)];
 let c=g.grass[m+B*.16<.42?1:m+B*.16>.78?3:2];
 // Matas: una por celda de 7 px como mucho, con punta clara y base oscura.
 const cx=Math.floor(x/7),cy=Math.floor(y/7),h=hash(cx,cy,3);
 if(h<.5){const ox=cx*7+((hash(cx,cy,4)*3)|0),oy=cy*7+((hash(cx,cy,5)*4)|0),u=x-ox,v=y-oy;
  if(v===0&&(u===1||u===3))c=g.grass[4];
  else if(v===1&&u>=0&&u<=4)c=u&1?g.grass[2]:g.grass[0];
  else if(v===0&&u===2&&h<.2)c=g.grass[3];}
 if(h>.985&&(x%7)===3&&(y%7)===3)c=g.flower[(hash(x,y,4)*3)|0];
 return c;
}
function pathPx(x,y,d){
 // Tierra batida: dos tonos con tramado, piedrecitas de 2 px y borde oscuro irregular.
 const m=vnoise(x,y,16,6),B=BAYER[(y&3)*4+(x&3)];
 let c=PATH[m+B*.2<.5?2:3];
 const cx=Math.floor(x/6),cy=Math.floor(y/6),h=hash(cx,cy,7);
 if(h<.16){const ox=cx*6+2,oy=cy*6+2;if(y===oy&&(x===ox||x===ox+1))c=PATH[4];else if(y===oy+1&&(x===ox||x===ox+1))c=PATH[0];}
 if(d<.07)c=PATH[0];else if(d<.14)c=PATH[1];
 return c;
}
function pavePx(x,y,d){
 // Adoquín irregular: hileras desplazadas con piedras de anchura variable.
 const row=Math.floor(y/5),off=hash(row,0,8)*6,u=x+off,col=Math.floor(u/(5+((hash(row,Math.floor(u/6),9)*3)|0)));
 const ix=(u%6+6)%6,iy=y%5;
 const t=hash(col,row,10);
 let c=PAVE[t<.3?1:t<.75?2:3];
 if(iy===0||ix===0)c=PAVE[0];else if(iy===1&&ix<4)c=PAVE[4];
 if(d<.08)c=PAVE[0];
 return c;
}
function rockPx(x,y,d){
 // Peña del plano: bloques redondeados alargados en vertical, luz arriba a la izquierda.
 const cw=9,ch=15,col=Math.floor(x/cw),off=hash(col,0,11)*ch,row=Math.floor((y+off)/ch);
 const u=(x-col*cw)/cw-.5,v=((y+off)-row*ch)/ch-.5,r=u*u*1.6+v*v;
 const t=hash(col,row,13);
 let c;
 if(r>.27)c=ROCK[0];
 else{const lit=-u-v*.8+(t-.5)*.3;c=ROCK[lit>.35?4:lit>.05?3:lit>-.25?2:1];}
 if(r>.22&&r<=.27)c=ROCK[1];
 if(hash(x>>1,y>>1,15)>.985)c=ROCK[0];
 if(d<.08)c=ROCK[0];
 return c;
}
function sandPx(x,y,d){
 const n=hash(x,y,16);let c=SAND[n<.2?1:n<.85?2:3];
 if(hash(x>>1,y>>1,17)>.985)c=SAND[0];
 if(d<.12)c=SAND[1];
 return c;
}
function snowPx(x,y,d){const n=hash(x>>1,y>>1,18);let c=SNOW[n<.25?2:n<.9?3:4];if(d<.12)c=SNOW[1];return c;}
function fieldPx(x,y,d){
 // Surcos horizontales de tierra con caballón iluminado.
 const r=y%4;let c=r===0?SOIL[3]:r===3?SOIL[0]:SOIL[r];
 if(hash(x>>1,y,19)>.92)c=SOIL[4];
 if(d<.1)c=SOIL[0];
 return c;
}
function waterPx(x,y,d,t=0){
 const depth=Math.min(1,d/2.2),wave=Math.sin(x*.21+y*.5+Math.sin(y*.13)*2+t);
 let c=mix(WATER[4],WATER[1],depth);
 if(depth>.6)c=mix(c,WATER[0],(depth-.6));
 if(wave>.93&&hash(x>>2,y,20)>.5)c=WATER[5];
 if(d<.08)c=WATER[5];else if(d<.16)c=WATER[4];
 return c;
}
/** Pinta el suelo de una zona de casillas en un ImageData (16 px por casilla). */
export function paintGround(img,tx0,ty0,tw,th,season='spring'){
 const px=img.data,W=tw*PX;
 for(let j=0;j<th*PX;j++)for(let i=0;i<W;i++){
  const wx=tx0*PX+i,wy=ty0*PX+j;
  // Bordes orgánicos: el punto de consulta se desplaza unos píxeles con ruido suave.
  const ddx=(vnoise(wx,wy,7,41)-.5)*5+(hash(wx>>1,wy>>1,42)-.5)*1.2,ddy=(vnoise(wx,wy,7,43)-.5)*5;
  const {k,d}=material((wx+.5+ddx)/PX,(wy+.5+ddy)/PX);
  let c;
  switch(k){
   case 'water':c=waterPx(wx,wy,d);break;
   case 'path':c=pathPx(wx,wy,d);break;
   case 'pave':c=pavePx(wx,wy,d);break;
   case 'rock':c=rockPx(wx,wy,d);break;
   case 'sand':c=sandPx(wx,wy,d);break;
   case 'snow':c=snowPx(wx,wy,d);break;
   case 'field':c=fieldPx(wx,wy,d);break;
   default:c=grassPx(wx,wy,season,d);
  }
  // Hierba que asoma sobre el borde del camino.
  if(k==='path'&&d<.12&&hash(wx>>1,wy,44)<.28)c=(PAL[season]||PAL.spring).grass[(wy&1)?1:3];
  if(k==='grass'&&d<.08){const pd=capa('path',(wx+.5+ddx)/PX,(wy+.5+ddy)/PX);if(pd>-.08)c=(PAL[season]||PAL.spring).grass[0];}
  // Sombra de contacto: la hierba se oscurece junto a peñas y agua.
  if(k==='grass'&&d<.25){const near=Math.max(capa('rock',(wx+.5)/PX,(wy+.5)/PX),capa('water',(wx+.5)/PX,(wy+.5)/PX));if(near>-.25)c=mix(c,[30,40,20],.25);}
  const o=(j*W+i)*4;px[o]=c[0];px[o+1]=c[1];px[o+2]=c[2];px[o+3]=255;
 }
 return img;
}
