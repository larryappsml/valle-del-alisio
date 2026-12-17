import {pieces,replacements} from './produccion-rects.mjs';
import {breezeFrame,drawRootedSprite} from './sprite-motion.mjs';
let img=null;
if(typeof Image!=='undefined'){
 img=new Image();img.src=new URL('./assets/produccion-mundo.png',import.meta.url).href;
 try{await img.decode()}catch{img=null}
}
const season={spring:'primavera',summer:'verano',autumn:'otono',winter:'invierno'};
const estate=new Set(['granero-granate','invernadero-viejo']);
function native(g,id,x,y,frame=null,mul=1,breeze=0){
 const a=pieces[id];if(!a||!img?.naturalWidth)return false;
 const [u,v,w,h,ax,ay]=a;
 const cw=frame?.[0]??w,ch=frame?.[1]??h;
 const off=(frame?.[2]??0)*cw;
 drawRootedSprite(g,img,u+off,v,cw,ch,Math.round(x-ax*mul),Math.round(y-ay*mul),breeze,mul);return true;
}
function draw(g,id,x,y,frame,breeze=0){g.save();g.scale(2,2);const v=native(g,id,x/2,y/2,frame,1,breeze);g.restore();return v;}
export function selectProduction(original,o,hero={}){
 if(o.type==='tree'&&(original==='encina'||original==='almez'||original==='encina_copa_doble')&&(o.x+2*o.y)%3===0)return 'arbol-encina-'+(season[hero.season]||'primavera');
 if(o.type==='tree'&&original==='almendro_en_flor'&&hero.season==='spring'&&o.x%3===0)return 'arbol-almendro-adulto-no-talable';
 const r=replacements[original];if(!r)return null;
 if(estate.has(original))return r.activo||null; // landmark only: no invented repair state.
 if(r[season[hero.season]])return r[season[hero.season]];
 if(r.abierto&&r.cerrado)return (hero.minute<480||hero.minute>=1140)?r.cerrado:r.abierto;
 return r.default||r.marcha||r.abierto||null;
}
export function drawProductionPiece(g,id,o,time,hero){
 const k=selectProduction(id,o,hero);return k?native(g,k,o.x*16+8,o.y*16+15,null,o.type==='tree'?2:1):false;
}
const edges=[[0,-1],[1,0],[0,1],[-1,0]],corners=[[1,-1],[1,1],[-1,1],[-1,-1]],hx=n=>n.toString(16).padStart(2,'0');
export function furrowKey(tile,neighbour){
 if(!tile?.tilled)return null;
 let n=0,i=0;
 for(let j=0;j<4;j++)if(neighbour(...edges[j]))n|=1<<j;
 for(let j=0;j<4;j++)if((n>>j&1)&&(n>>((j+1)%4)&1)&&!neighbour(...corners[j]))i|=1<<j;
 const type=tile.watered?'humedo':tile.crop?'sembrado':'seco';
 return 'surco-'+type+'-n'+hx(n)+'-i'+hx(i);
}
export function drawProductionFurrow(g,x,y,t,soil,check){
 const k=furrowKey(t,check);return k?draw(g,k,x+16,y+30):false;
}
const fruit={sapling_apricot:'albaricoque',sapling_fig:'higuera',sapling_persimmon:'caqui',sapling_lemon:'limonero'};
export function drawProductionOrchard(g,x,y,o){
 const k=fruit[o.sapling];if(!k||o.axeHp)return false;
 const st=o.stage<1?'brote':o.stage<2?'juvenil':o.ripe?'adulto-fruto':'adulto';
 return draw(g,'frutal-'+k+'-'+st,x+16,y+26,null,breezeFrame(o.time,o.seed,o.rain));
}
export function drawProductionCoop(g,x,y){return draw(g,'gallinero-activo',x+16,y+21);}
const pressure={press:'prensa',prep_station:'mesa',kiln:'horno',polisher:'pulidora'};
export function drawProductionMachine(g,k,x,y,o){
 if(!pressure[k])return false;
 const st=o.status==='working'?'procesando':o.status==='ready'?'listo':'libre';
 return draw(g,pressure[k]+'-'+st,x+16,y+29,st==='procesando'?[48,48,Math.floor((o.time||0)/180)%3]:null);
}
const ore={copper:'cobre',quartz:'cuarzo',amber:'ambar',gem:'gema',coal:'carbon'};
const layer=f=>f>=30?'profunda-30':f>=7?'bermeja-07':'entrada-01';
const bioma=f=>f>=30?'gruta-calcita':f>=7?'pizarra-humeda':'caliza-ocre';
export function drawProductionOre(g,x,y,o){
 const k=ore[o.ore];return k?draw(g,'veta-'+k+'-'+layer(o.floor||1)+'-'+(o.damaged?'rasgado':'intacto'),x+16,y+28):false;
}
export function drawProductionPort(g,x,y,f,open){
 return draw(g,'mina-'+bioma(f)+'-umbral-'+(open?'abierta':'entera'),x+16,y+29);
}
