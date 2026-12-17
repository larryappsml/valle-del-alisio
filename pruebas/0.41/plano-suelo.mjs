import {paving} from './barrios.mjs?v=0422';
import {terrainArt} from './tierra-arte.mjs';
/* Suelo del valle calcado del plano maestro (assets/alisio-valle.png).
   Cada capa de plano-terreno.mjs es una distancia con signo a su borde; el suelo
   se pinta por píxel nativo (16 por casilla), así que orillas, caminos y peñas
   siguen las mismas curvas que el dibujo y no la rejilla. */
import {PLANO_W,PLANO_H,PLANO_ORDEN,PLANO_CAPAS} from './plano-terreno.mjs';
import {reliefGround} from './terrazas-relieve.mjs';
import {paintProduction} from './produccion-terreno.mjs';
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
 spring:{grass:ramp(['#628238','#82a63c','#98b946','#aec959','#cddd84']),flower:ramp(['#f2a6c8','#fff3a8','#ffffff'])},
 summer:{grass:ramp(['#66881c','#88a922','#a7c22e','#bfd451','#dbe68c']),flower:ramp(['#ffd25a','#ff9f6b','#ffffff'])},
 autumn:{grass:ramp(['#7a6a1f','#9a8526','#b89b32','#cfb453','#e6d48c']),flower:ramp(['#e9823e','#c9462f','#f7d27a'])},
 winter:{grass:ramp(['#8aa3a8','#a9bfc2','#c9dadb','#e2eded','#f7fbfb']),flower:ramp(['#ffffff','#dfe9f2','#c7d6e4'])}
};
const PAVE=ramp(['#8d7a78','#b29d96','#caa99e','#dcc0b6','#eedad1']);
const ROCK=ramp(['#4e3e46','#6f5d63','#8f7c7f','#ad9b9b','#d2c2bc']);
const SAND=ramp(['#d29a66','#ebc183','#f6d596','#fde4a6','#fef1d1']);
const SNOW=ramp(['#9fb3c8','#c4d3e2','#dfe9f2','#f2f7fb','#ffffff']);
const SOIL=ramp(['#5a3d24','#6f4c2c','#875e35','#a17242','#b88850']);
const WATER=ramp(['#004f7f','#0067a4','#0174b3','#0489c1','#3dbbde','#9fe0f0']);
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
// Sample in world pixels across chunk boundaries. Fold at the matching edge.
function sample(i,x,y){
 const u=x&127,v=y&127;
 const j=3*((v>63?127-v:v)*64+(u>63?127-u:u)),t=terrainArt[i];
 return [t[j],t[j+1],t[j+2]];
}
// The four hand-directed strips follow signed distance, including inside bends.
// Vary the horizontal phase continuously across vertical and diagonal banks.
function margin(i,x,y,h,c,strength){
 const t=terrainArt[16+i],row=Math.floor(h)+(i===3?14:13);
 if(row>=32||row<0)return c;
 const j=3*(256*row+((x+y+(y>>2))&255));
 return mix(c,[t[j],t[j+1],t[j+2]],strength*Math.min(1,(32-row)/10));
}
function finish(k,x,y,d,c,season,bank){
 const h=Math.max(0,d*16),inside=Math.min(1,h/6);
 switch(k){
  case 'grass':{
   const i=season==='winter'?2:season==='autumn'?1:0;
   const shade=!i&&x>180*16&&y>109*16?Math.max(0,vnoise(x,y,65,57)-.32):0;
   const grass=mix(c,sample(i,x,y),(.17+.29*vnoise(x,y,27,19))*(bank?inside:1));
   return shade?mix(grass,sample(3,x+13,y+29),shade*.66):grass;
  }
  case 'path':case 'field':case 'pave':{
   const stone=k==='pave',garden=k==='field';
   const surface=mix(c,sample(stone?(y>1950&&x<1800?6:5):garden?8:4,x,y),stone?.46:garden?.56:.31);
   if(h>=14)return surface;
   const ramp=season==='winter'||season==='autumn'?.24:.58;
   return margin(stone?1:garden?2:0,x,y,h,surface,stone?.64:ramp);
  }
  case 'villa-calle':case 'villa-plaza':return mix(c,sample(5,x,y),.43*inside);
  case 'quay':case 'puerto-paseo':return mix(c,sample(6,x,y),.49*inside);
  case 'sand':{
   // Deform the fine ripples without moving the coastline or duplicating shells.
   const offset=Math.floor(vnoise(x,y,38,72)*33);
   return mix(c,sample(7,x+offset,y+(offset>>1)),.31*inside);
  }
  case 'snow':return mix(c,sample(2,x,y),.49*inside);
  case 'rock':return mix(c,sample(10,x,y),.31*inside);
  case 'marsh':return mix(c,sample(15,x,y),.43*inside);
  case 'water':{
   const sea=y>2080&&x<1890;
   const water=mix(c,sample(sea?(h<24?14:13):12,x,y),.26*inside);
   return sea&&h<15?margin(3,x,y,h,water,.81):water;
  }
  default:return c;
 }
}
function grassPx(x,y,s,d){
 // Hierba limpia, estilo de granja en 16 px: grandes manchas suaves y matas sueltas, sin ruido.
 const g=PAL[s]||PAL.spring,m=vnoise(x,y,22,2)+(hash(x,y,9)-.5)*.08;
 let c=g.grass[2];
 if(x<1776&&y<848){
  const light=vnoise(x,y,31,64),tu=vnoise(x,y,7,9);
  c=mix(g.grass[2],g.grass[light>.50?3:1],Math.abs(light-.5)*.81+Math.abs(tu-.5)*.42);
 }else if(m<.38)c=mix(c,g.grass[1],m<.24?.55:.29);
 else if(m>.65)c=mix(c,g.grass[3],m>.78?.53:.28);
 // Matas: trazos verticales cortos, más oscuros abajo.
 const tuft=hash(x>>2,y>>2,3);
 if(tuft>.93&&(x&3)===1&&(y&3)<3)c=mix(c,(y&3)===2?g.grass[1]:g.grass[3],.65);
 if(tuft<.012&&(x&3)===2&&(y&3)===1)c=g.flower[(hash(x,y,4)*3)|0];
 return c;
}
function pathPx(x,y,d){
 const m=vnoise(x,y,19,6),n=hash(x>>1,y>>1,5),rim=d*16;
 // Two colours of compacted earth, with a loose gravel verge rather than a hard contour.
 let c=mix([194,157,94],[225,191,126],m);
 if(rim<5){
  const verge=vnoise(x,y,5,39);
  c=mix(c,[121,109,66],Math.max(0,1-rim/5)*(.22+verge*.34));
 }
 if(n>.974)c=n>.993?[151,130,89]:mix(c,[245,216,163],.38);
 return c;
}

function pavePx(x,y,d){
 // Adoquín irregular: hileras desplazadas con piedras de anchura variable.
 const row=Math.floor(y/6),off=Math.floor(hash(row,0,8)*8),u=x+off,col=Math.floor(u/8);
 const ix=u%8,iy=y%6;
 const t=hash(col,row,10);
 let c=PAVE[t<.22?2:t<.85?3:4];
 if(iy===0||ix===0)c=PAVE[1];else if(iy===1&&ix<6)c=PAVE[4];else if(iy===5&&ix>4)c=PAVE[2];
 if(d<.08)c=PAVE[1];else if(d<.16)c=PAVE[3];
 return c;
}
function rockPx(x,y,d){
 // Diagonal slabs and long cracks rather than a repeating wall of equal bricks.
 const alpine=x<1776&&y<848;
 if(!alpine)return coastalStone(x,y,d);
 const drift=Math.floor(x*.22+Math.sin(x*.037)*3+Math.sin(x*.098)*2);
 const q=y+drift,r=Math.floor(q/14),v=q-14*r,l=x+(r&1)*11+(v>>2);
 const c=Math.floor(l/23),u=l-c*23,n=hash(c,r,11),old=vnoise(x,y,37,62);
 const crack=2+Math.floor(n*7)+(v>>2);
 let k=old>.59?3:2;
 if((v===0&&n>.27&&u>crack)||(v===1&&u>crack+3&&n>.58))k=4;
 else if((v===13&&n>.18)||(u===crack&&v>2)||v>9&&u>19)k=0;
 else if(u<crack||v>8)k=1;
 const stone=ROCK[k],e=d*16;
 if(e<5&&old>.47)return mix(stone,[126,137,87],Math.max(0,1-e/5)*.62);
 return stone;
}
function coastalStone(x,y,d){
 const j=y+Math.floor(2*Math.sin(x*.087)+Math.sin(x*.31)),row=Math.floor(j/13);
 const v=j-row*13,shift=Math.floor(hash(row,7,9)*19)+Math.floor((13-v)/5);
 const col=Math.floor((x+shift)/18),u=x+shift-col*18;
 const n=hash(col,row,11),cut=2+Math.floor(n*4);
 const ridge=Math.abs(u-8)+Math.max(0,4-v);
 let k=v<2?4:u<cut?3:u<11-n*3?2:1;
 if(v>9+n*2||ridge>10)k=1;
 if(v===12||u===0||ridge>=12||v>6&&u===12+(v>>2)&&n>.62)k=0;
 if(d<.09)k=0;else if(d<.2)k=3;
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
  if(d<.25)return coast[6];
  if(d<.8)return coast[5];
  if(d<1.35&&wave>.32)return coast[4];
 }else{
  // Shallow water shares the same world contour as the mud and pebbles.
  const h=d*16,sediment=vnoise(x,y,12,41),shallow=Math.max(0,1-h/(13+sediment*15));
  const mud=mix([128,133,93],[109,158,132],Math.min(1,h/10));
  // Eroded bank, submerged pebbles and a broken reflection on the same contour.
    const rib=hash(x>>2,y>>2,121),line=1+Math.floor(3*sediment);
    if(h<line)return rib>.72?[137,110,73]:[104,87,56];
    if(h<line+2)return rib>.64?[162,144,106]:[65,80,68];
    if(h<line+4)return rib>.67?[87,112,101]:[56,109,107];
    if(h<line+5&&wave>.52)return [150,203,177];
  const clear=mix(p[k],mud,shallow*.74);
  if(wave>.97&&x%8<4&&h>5)return mix(clear,p[6],.33);
  return clear;
 }
 return p[k];
}
/** Pinta el suelo de una zona de casillas en un ImageData (16 px por casilla). */
export function paintGround(img,tx0,ty0,tw,th,season='spring',scale=1,override=null,relief=null,waterMask=null){
 const px=img.data,W=tw*PX;
 for(let j=0;j<th*PX;j++)for(let i=0;i<W;i++){
  const wx=tx0*PX+i,wy=ty0*PX+j,u=(wx+.5)/PX,v=(wy+.5)/PX,{k,d,depth,bank,court,edge}=override?.(u,v)??material(u/scale,v/scale);
  let c;
  switch(k){
   case 'calzada':case 'patio':c=paving(wx,wy,d,court,edge);break;
   case 'quay':{
    const j=Math.floor(d*16),col=(wx+(j<6?0:8))%16;
    c=j===0||j===6||col===0?ROCK[0]:j<3?ROCK[1]:j===5||j===12?PAVE[4]:j<6?ROCK[2]:PAVE[2];
    break;
   }
   case 'water':
    if(waterMask)waterMask[j*W+i]=1+Math.min(254,Math.max(0,Math.floor(d*16)));
    c=waterPx(wx,wy,d);break;
   case 'path':c=pathPx(wx,wy,d);break;
   case 'pave':c=pavePx(wx,wy,d);break;
   case 'marsh':{
    const m=vnoise(wx,wy,9,38),edge=d*16,wet=waterPx(wx,wy,depth??d);
    const reeds=mix([96,121,73],[149,156,91],m);
    c=mix(wet,reeds,Math.min(.91,edge/(8+7*m)));
    if(edge>4&&(wx&3)===1&&(wy&3)<3&&hash(wx>>2,wy>>2,95)>.62)c=[147,166,99];
    break;
   }
   case 'villa-calle':{
    const e=d*16,brick=pavePx(wx,wy,1);
    c=e<1?mix(brick,[135,108,90],.27):e<2.8?mix(brick,[202,173,145],.36):mix(brick,[193,166,141],.21);
    break;
   }
   case 'puerto-paseo':{
    const e=d*16,brick=pavePx(wx,wy,1);
    c=e<1?[127,108,95]:e<2.7?[214,186,149]:e<5?mix(brick,[176,117,99],.53):mix(brick,[198,181,156],.36);
    break;
   }
   case 'villa-plaza':{
    const e=d*16,brick=pavePx(wx,wy,1);
    // Flat ceramic edging with a double line; no visual step across a crossing.
    c=e<1?[156,127,107]:e<2.1?[229,199,153]:e<3.2?[146,109,91]:
      e<6.2?mix(brick,[182,130,112],.48):e<7.1?[224,192,154]:mix(brick,[222,194,163],.28);
    break;
   }
   case 'villa-parterre':case 'villa-arbol':{
    const e=d*16,brick=hash(wx>>2,wy>>2,28),joint=hash(wx>>1,wy>>1,87);
    if(e<1.6)c=[113,87,68];
    else if(e<3.9)c=brick>.62?[231,204,161]:[207,177,137];
    else if(e<5.4)c=[157,122,89];
    else if(k==='villa-arbol')c=mix([111,82,62],[161,120,88],.18+brick*.34);
    else{
     const green=season==='winter'?[123,146,126]:season==='autumn'?[131,110,64]:[57,91,54];
     c=mix(green,[156,169,97],.1+brick*.23);
     if(joint>.91&&(wx%3+wy%3)<2)c=PAL[season]?.flower[brick>.5?0:1]||[235,199,108];
    }
    break;
   }
   case 'rock':c=rockPx(wx,wy,d);break;
   case 'sand':c=sandPx(wx,wy,d);break;
   case 'snow':c=snowPx(wx,wy,d);break;
   case 'field':c=fieldPx(wx,wy,d);break;
   default:c=grassPx(wx,wy,season,d);
  }
  // Sombra de contacto: la hierba se oscurece junto a peñas y agua.
  if(bank){
   const e=d*16,margin=3+vnoise(wx,wy,13,91)*9;
   if(e<margin){
    const pebble=hash(wx>>1,wy>>1,24);
    const damp=pebble>.94?[171,157,118]:pebble<.13?[104,102,71]:[135,126,81];
    c=mix(c,damp,Math.min(.92,Math.max(0,1-e/margin)*1.44));
   }
  }else if(k==='grass'&&d<.18)c=mix(c,PAL[season]?.grass[1]||c,Math.max(0,1-d/.18)*.62);
  if(k!=='water'||d>.65)c=paintProduction(k,wx,wy,season,d,c);
  // Lime mortar and worn paving share a midtone. Leave steps and kerbs distinct.
  if(k==='pave')c=mix(c,wx<1800&&wy>1950?[181,168,149]:[204,180,158],.43);
  if(k==='path'&&d<.27){
   const edge=d*16,chip=hash(wx>>1,wy>>1,53);
   if(edge<.9+chip)c=mix(c,[116,91,53],.55);
   else if(edge<2.8&&chip>.78)c=[232,199,139];
  }
  c=finish(k,wx,wy,d,c,season,bank);
  if(relief)c=reliefGround(k,wx,wy,season,d,c,relief(i,j),k==='rock'&&wx<1776&&wy<848?finish('grass',wx,wy,1,grassPx(wx,wy,season,1),season,false):null);
  const o=(j*W+i)*4;px[o]=c[0];px[o+1]=c[1];px[o+2]=c[2];px[o+3]=255;
 }
 return img;
}
