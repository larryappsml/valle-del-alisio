import {plazaHouseContact} from './plaza-fachadas.mjs?v=plaza01';
/** World-space contact shadows; coordinates and sizes are in native pixels.
 * One non-overlapping scanline mask per object, underneath the depth-sorted art.
 */
import atlas from './piezas.mjs';
import {pieces as taller} from './taller-rects.mjs';
import {villaSprites} from './villa-oficios-sprites.mjs';
import {detailedFacades} from './resident-facade-overrides.mjs?v=0429';
import {residentFacadeFrame} from './resident-house-art.mjs?v=0429';

const benches=new Set([64,254,279,299,315,316,317]);
const tables=new Set([55,56,57,69]);
const lowShrubs=new Set([154,155,156,250,538,539,540,541,542,543,544,545]);
const stock=new Set([25,26,132,252,253]);
const lamps=new Set([59,125,244,318]);
const canopy=new Set([145,146,147,148,151,152,153,198,557,558]);
const villaFacades=/^villa-(?:callejon-del-candil|patio-alfarero|zapateria-dintel|despensa-acequia)$/;
const ground=(o)=>({x:Math.round(o.x*16)+8,y:Math.round(o.y*16)+15});
const profile=(x,y,l,r,rows,drift,alpha=.37)=>({x,y,l,r,rows,drift,alpha});

export function exteriorContact(o){
 const {x,y}=ground(o);
 const custom=plazaHouseContact(o,x,y);if(custom)return custom;
 if(o.kind==='tree'||o.kind==='pine')return profile(x,y-1,5,7,7,7,.40);
 if(o.kind==='planted-orchard'&&o.opts?.stage>=1)return profile(x,y-1,3,5,5,5,.31);
 // Renderers for loose furniture carry a weak contact patch already. Continue
 // it from the feet without painting another patch underneath the baked one.
 if(o.kind==='bench'||o.kind==='villa-seat')return profile(x,y+1,10,13,4,4,.27);
 if(o.kind==='table')return profile(x,y+1,10,14,5,5,.29);
 if(o.kind==='village-lamp'||o.kind==='city-lamp'||o.kind==='lantern')return profile(x,y-1,3,4,6,9,.40);
 if(o.kind!=='piece')return null;
 if(o.type==='resident-facade'){
  const detail=detailedFacades[o.home.art];
  const f=detail?.feet?null:residentFacadeFrame(o.home.art);
  if(!detail?.feet&&!f)return null;
  const [left,right]=detail?.feet??[0,f[2]],doorX=detail?.feet?detail.doorX:f[4];
  return profile(o.home.x*16+8,o.home.y*16-3,doorX-left-6,right-doorX-6,8,7,.40);
 }
 if(o.type==='villa-detail'){
  const f=taller[o.key]??villaSprites[o.key];if(!f)return null;
  const u=Math.round(o.x*16+8+(o.dx||0)),v=Math.round(o.y*16+15+(o.dy||0));
  if(villaFacades.test(o.key))return profile(u,v+1,f[4]-8,f[2]-f[4]-8,8,7,.40);
  if(/^villa-(?:mesa|mesita|banco)-/.test(o.key))return profile(u,v+2,f[4]-8,f[2]-f[4]-8,5,5,.37);
  return null;
 }
 if(o.type==='recorrido-decor'){
  const u=Math.round(o.x*16),v=Math.round(o.y*16);
  if(o.id==='banco_de_la_plaza')return profile(u,v,21,22,5,5);
  if(o.id==='almendro_en_flor')return profile(u,v,5,7,7,7,.40);
  if(o.id.startsWith('puesto_'))return profile(u,v,19,21,6,6);
  if(['util-cajas-de-estiba','util-cestas-lonja'].includes(o.id))return profile(u,v,8,11,4,4,.28);
  return null;
 }
 if(o.type==='tree'||canopy.has(o.id)){
  return o.id===151?profile(x,y-1,4,5,7,7,.40):profile(x,y-1,5,8,8,8,.40);
 }
 const a=atlas[o.id];if(!a)return null;
 const f=taller[o.id]??[a.x,a.y,a.w,a.h,...a.a];
 if(o.type==='house'){
  const margin=Math.max(4,Math.round(f[2]*.115));
  return profile(x,y-1,Math.max(3,f[4]-margin),Math.max(3,f[2]-f[4]-margin),8,8,.40);
 }
 if(lamps.has(o.id))return profile(x,y+1,4,6,7,10,.42);
 if(benches.has(o.id))return profile(x,y,Math.round(f[2]*.31),Math.round(f[2]*.34),5,5);
 if(lowShrubs.has(o.id))return profile(x,y-1,Math.round(f[2]*.263),Math.round(f[2]*.32),4,4,.29);
 if(stock.has(o.id))return profile(x,y-1,Math.round(f[2]*.27),Math.round(f[2]*.33),4,4,.30);
 if(tables.has(o.id))return profile(x,y+1,Math.round(f[2]*.31),Math.round(f[2]*.34),6,6);
 return null;
}

export function paintExteriorContact(g,p,strength){
 const alpha=g.globalAlpha;
 g.fillStyle='#322d41';
 const width=p.l+p.r;
 for(let j=0;j<p.rows;j++){
  const t=j/(p.rows-1),step=Math.round(p.drift*t);
  const taper=Math.round(t*Math.min(6,width*.3));
  g.globalAlpha=alpha*strength*p.alpha*(1-.74*t);
  g.fillRect(p.x-p.l+step+taper,p.y+j,width-taper-Math.floor(taper*.4),1);
 }
 g.globalAlpha=alpha;
}
