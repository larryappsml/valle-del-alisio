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
 // Hierba limpia, estilo de granja en 16 px: grandes manchas suaves y matas sueltas, sin ruido.
 const g=PAL[s]||PAL.spring,m=vnoise(x,y,22,2)+(hash(x,y,9)-.5)*.08;
 let c=g.grass[2];
 if(m<.3)c=g.grass[1];else if(m>.74)c=g.grass[3];
 // Matas: trazos verticales cortos, más oscuros abajo.
 const tuft=hash(x>>2,y>>2,3);
 if(tuft>.93&&(x&3)===1&&(y&3)<3)c=(y&3)===2?g.grass[1]:g.grass[3];
 if(tuft<.012&&(x&3)===2&&(y&3)===1)c=g.flower[(hash(x,y,4)*3)|0];
 return c;
}
function pathPx(x,y,d){
 const m=vnoise(x,y,14,6)+(hash(x,y,8)-.5)*.1;
 let c=PATH[m<.4?2:3];
 if(hash(x>>1,y>>1,5)>.97)c=PATH[1];
 const rim=d*16+hash(x>>1,y>>1,42);
   if(rim<1.15)c=[137,111,51];else if(rim<2.5)c=PATH[0];else if(rim<4)c=PATH[1];
 if(hash(x>>1,y>>1,7)>.985)c=PAVE[1];   // guijarros
 return c;
}
function pavePx(x,y,d){
 // Adoquín irregular: hileras desplazadas con piedras de anchura variable.
 const row=Math.floor(y/6),off=Math.floor(hash(row,0,8)*8),u=x+off,col=Math.floor(u/8);
 const ix=u%8,iy=y%6;
 const t=hash(col,row,10);
 let c=PAVE[t<.22?2:t<.85?3:4];
 if(iy===0||ix===0)c=PAVE[1];else if(iy===1&&ix<6)c=PAVE[4];else if(iy===5&&ix>4)c=PAVE[2];
 if(d<.08)c=PAVE[0];else if(d<.16)c=PAVE[4];
 return c;
}
function rockPx(x,y,d){
 // Stagger the strata. A broken lip catches the sun, then splits into facets.
 const j=y+Math.floor(2*Math.sin(x*.087)+Math.sin(x*.31)),row=Math.floor(j/13);
 const v=j-row*13,shift=Math.floor(hash(row,7,9)*19)+Math.floor((13-v)/5);
 const col=Math.floor((x+shift)/18),u=x+shift-col*18;
 const n=hash(col,row,11),cut=2+Math.floor(n*4);
 const ridge=Math.abs(u-8)+Math.max(0,4-v);
 let k=v<2?4:u<cut?3:u<11-n*3?2:1;
 if(v>9+n*2||ridge>10)k=1;
 if(v===12||u===0||ridge>=12||v>6&&u===12+(v>>2)&&n>.62)k=0;
 if(v===3&&u>cut+2&&u<12&&n>.35)k=3;
 if(d<.09)k=0;
 else if(d<.2)k=3;
 return ROCK[k];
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
const coast=ramp(['#064472','#07578a','#056e9c','#008cb0','#0baabb','#35c3bf','#81e6d5','#e3ffff']);
const lakeBlue=ramp(['#064268','#07577f','#076996','#1286a2','#239fae','#56bcb6','#99d6bf','#e3ffff']);
function waterPx(x,y,d){
 const sea=y>2080&&x<1890,p=sea?coast:lakeBlue;
 const band=hash(x>>3,y>>1,80),wave=hash(x>>3,y,18);
 const depth=d+(band-.5)*.24;
 let k=depth<.38?5:depth<.78?4:depth<1.6?3:depth<2.8?2:1;
 if(wave>.95&&x%8<5)k=Math.min(6,k+2);
 else if(wave<.09)k--;
 if(sea){
  if(d<.09||d<.2&&band>.58||Math.abs(d-.45)<.04&&wave>.52)return coast[7];
  if(d<.26)return coast[6];
 }else{
  // Bank profile measured in native pixels, continuous at chunk boundaries.
  const h=d*16,lip=hash(x>>2,y>>2,41);
  if(h<1.25)return [89,117,43];
  if(h<2.4)return [212,167,88];
  if(h<4+lip*2)return lip>.7?ROCK[2]:[127,83,56];
  if(h<6.5)return [51,61,65];
  if(h<8)return p[2];
  if(h<9&&wave>.42)return p[6];
 }
 return p[k];
}
// Acantilados: la peña se pinta como pared vertical vista de frente, con labio de hierba
// arriba, columnas de piedra iluminadas a la izquierda, grietas y sombra al pie. Las masas
// altas se escalonan en repisas de hierba, como la sierra del plano.
const CLIFF=ramp(['#2e2230','#4a3842','#66525a','#856f72','#a58d8a','#c8b0a4','#e6d4c4']);
const FACE=30,LEDGE=12,MARG=64;
function reefPx(x,y,d){
 // Escollo: cantos redondeados (celdas de Voronoi de ~10 px), luz arriba a la izquierda,
 // juntas oscuras entre canto y canto y espuma en la orilla.
 if(d<.04)return [235,250,250];
 const S=17,cx=Math.floor(x/S),cy=Math.floor(y/S);let b1=1e9,b2=1e9,sx=0,sy=0,r=0;
 for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const gx=cx+i,gy=cy+j,px=(gx+.2+hash(gx,gy,72)*.6)*S,py=(gy+.2+hash(gx,gy,73)*.6)*S,q=(x-px)**2+((y-py)*1.2)**2;
  if(q<b1){b2=b1;b1=q;sx=px;sy=py;r=hash(gx,gy,74);}else if(q<b2)b2=q;}
 const edge=Math.sqrt(b2)-Math.sqrt(b1);
 if(edge<1.1||d<.1)return CLIFF[0];
 const rr=Math.sqrt(b1)/(S*.55),lit=(-(x-sx)-(y-sy)*1.3)/(S*.5)*.8-rr*rr*.7+.35+(r-.5)*.3+(hash(x>>1,y>>1,75)-.5)*.12;
 let t=lit>.75?6:lit>.4?5:lit>.05?4:lit>-.35?3:2;
 if(edge<2.2&&t>2)t--;
 return CLIFF[t];
}
function cliffPx(x,y,up,down,season){
 const g=(PAL[season]||PAL.spring).grass;
 // Repisas: la altura sobre el pie decide si es pared o rellano.
 const wob=Math.round(2*Math.sin(x*.11)+Math.sin(x*.37+1.3));
 const per=FACE+LEDGE,h=down-1+wob,tier=Math.floor(h/per),s=h-tier*per;
 const lip=up+Math.round(1.5*Math.sin(x*.5)+hash(x>>1,y,61)*1.4);
 if(lip<4||(down>FACE+2&&s>=FACE)){
  // Hierba del borde: el canto inferior cae en flecos oscuros.
  const r=lip<4?lip:s-FACE;
  if(lip>=4&&s<FACE+1)return CLIFF[0];
  const B=BAYER[(y&3)*4+(x&3)];
  return r===0&&lip<4?g[1]:g[vnoise(x,y,12,62)+B*.2<.5?2:3];
 }
 if(lip<6)return CLIFF[0];                         // sombra bajo el labio
 const t=down>FACE+2?s:Math.min(h,FACE);           // altura dentro de la pared
 const sh=Math.floor(hash(Math.floor(y/9),tier,63)*7);
 const cw=5+Math.floor(hash(Math.floor((x+sh)/9),tier,64)*7),col=Math.floor((x+sh)/cw),u=(x+sh)-col*cw;
 const n=hash(col,tier,65);
 let k=u===0?1:u===1?5:u<3?4:u>cw-2?2:3;
 if(n>.7&&k>2)k++;
 // Grietas horizontales y pie oscuro.
 if(((y+col*3)%11===0)&&u>1&&u<cw-1)k=2;
 if(t<4)k=Math.max(1,k-2);else if(t<8)k=Math.max(1,k-1);
 if(down<=2)k=0;
 if(hash(x,y,66)>.97)k=Math.max(0,k-1);
 return CLIFF[k];
}
/** Pinta el suelo de una zona de casillas en un ImageData (16 px por casilla). */
export function paintGround(img,tx0,ty0,tw,th,season='spring',scale=1,override=null){
 const px=img.data,W=tw*PX,Hp=th*PX,HH=Hp+2*MARG;
 // Materiales de la zona más un margen arriba y abajo para medir la altura de cada pared.
 const K=new Array(W*HH),D=new Float32Array(W*HH),R=new Uint8Array(W*HH);
 for(let j=0;j<HH;j++)for(let i=0;i<W;i++){
  const wx=tx0*PX+i,wy=ty0*PX+j-MARG,u=(wx+.5)/PX,v=(wy+.5)/PX;
  const m=override?.(u,v)??material(u/scale,v/scale);
  const o=j*W+i;K[o]=m.k;D[o]=m.d;R[o]=m.k==='rock'?1:0;
 }
 const UP=new Uint8Array(W*HH),DN=new Uint8Array(W*HH);
 for(let i=0;i<W;i++){
  let r=MARG;for(let j=0;j<HH;j++){const o=j*W+i;r=R[o]?Math.min(255,r+1):0;UP[o]=r;}
  r=MARG;for(let j=HH-1;j>=0;j--){const o=j*W+i;r=R[o]?Math.min(255,r+1):0;DN[o]=r;}
 }
 for(let j=0;j<Hp;j++)for(let i=0;i<W;i++){
  const wx=tx0*PX+i,wy=ty0*PX+j,o=(j+MARG)*W+i,k=K[o],d=D[o];
  let c;
  switch(k){
   case 'quay':{
    const jj=Math.floor(d*16),col=(wx+(jj<6?0:8))%16;
    c=jj===0||jj===6||col===0?ROCK[0]:jj<3?ROCK[1]:jj===5||jj===12?PAVE[4]:jj<6?ROCK[2]:PAVE[2];
    break;
   }
   case 'water':c=waterPx(wx,wy,d);break;
   case 'path':c=pathPx(wx,wy,d);break;
   case 'pave':c=pavePx(wx,wy,d);break;
   case 'rock':c=cliffPx(wx,wy,UP[o],DN[o],season);break;
   case 'reef':c=reefPx(wx,wy,d);break;

   case 'sand':c=sandPx(wx,wy,d);break;
   case 'snow':c=snowPx(wx,wy,d);break;
   case 'field':c=fieldPx(wx,wy,d);break;
   default:c=grassPx(wx,wy,season,d);
  }
  // Sombra de contacto: la hierba se oscurece junto a peñas y agua.
  if(k==='grass'&&d<.18)c=PAL[season]?.grass[d<.07?0:1]||c;
  // Sombra arrojada al pie de un acantilado.
  if(k!=='rock'&&k!=='water'){
   let above=0;for(let q=1;q<=5;q++)if(R[o-q*W]){above=q;break;}
   if(above&&above+((wx*7)%3)<5)c=mix(c,[30,24,40],above<3?.45:.25);
  }
  const p=(j*W+i)*4;px[p]=c[0];px[p+1]=c[1];px[p+2]=c[2];px[p+3]=255;
 }
 return img;
}
