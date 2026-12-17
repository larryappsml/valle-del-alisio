/** Native-pixel light falloff. Only a cached mask and a few small stamps are
 * composited over the rendered scene, not thousands of lit tiles per frame. */
import {ART_UNITS_PER_PIXEL as U,ART_UNITS_PER_TILE as T} from './pixel-grid.mjs';
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const ease=t=>{t=clamp(t);return t*t*(3-2*t);};
export const LIGHT_PROFILES=Object.freeze({
 window:{rx:34,ry:26,drop:4,tint:[255,166,73],power:.77},
 plaza:{rx:103,ry:58,drop:90,tint:[255,178,78],power:.95},
 quay:{rx:88,ry:54,drop:72,tint:[255,188,97],power:.91},
 rail:{rx:56,ry:38,drop:37,tint:[255,169,72],power:.86},
 street:{x:16,y:14,rx:112,ry:68,drop:16,tint:[255,184,103],power:1},
 copper:{x:16,y:21,rx:79,ry:51,drop:10,tint:[255,168,88],power:.95},
 harbor:{x:0,y:0,rx:51,ry:49,drop:19,tint:[249,197,135],power:.55},
});
export function eveningLight(minute,coast=false){
 const t=((minute%1440)+1440)%1440;
 const dusk=ease((t-1005)/65)*(1-ease((t-1105)/108))*.105;
 const twilight=t>=1080?ease((t-1080)/184):1-ease((t-284)/99);
 const depth=t<384?twilight: t<1080?0:twilight;
 const on=t>=1065?ease((t-1065)/120):1-ease((t-315)/65);
 return {shade:depth*(coast?.48:.45),dusk,lamps:on};
}
// Native glass centre relative to each atlas anchor, in art units.
const glass={244:['plaza',-74],59:['quay',-56],318:['quay',-60],125:['rail',-14]};
export function atlasLamp(id,x,y){
 const bulb=glass[id];
 return bulb?{style:bulb[0],x:x+16,y:y+bulb[1]}:null;
}
export function localEmission(kind,x,y){
 const style=kind==='city-lamp'||kind==='village-lamp'?'street':kind==='lantern'?'copper':null;
 if(!style)return null;
 const p=LIGHT_PROFILES[style];
 return {style,x:x*T+p.x,y:y*T+(kind==='city-lamp'?-6:p.y)};
}
export function lightRadius(style){
 const p=LIGHT_PROFILES[style];
 return p?{x:p.rx,y:p.ry+Math.abs(p.drop)}:{x:0,y:0};
}
// Implicit cone spreads at ground level. A smaller source component makes
// the metal/glass itself bright without a broad floating halo.
export function lightField(style,x,y){
 const p=LIGHT_PROFILES[style];if(!p)return 0;
 const ground=ease(1-Math.hypot(x/p.rx,(y-p.drop)/p.ry));
 const bulb=ease(1-Math.hypot(x/(p.rx*.25),y/(p.ry*.36)));
 if(p.drop>30){
  const beam=ease(1-Math.hypot(x/(p.rx*.42),(y-p.drop*.47)/(p.drop*.86)));
  return clamp(ground*.87+beam*.37+bulb*.94);
 }
 return clamp(ground*.95+bulb*.27);
}
export function selectLights(sources,view,max=18){
 const cx=view.x+view.w/2,cy=view.y+view.h/2;
 const result=sources.filter(o=>{
  const r=lightRadius(o.style);
  return r.x&&o.x+r.x>view.x&&o.y+r.y>view.y&&o.x-r.x<view.x+view.w&&o.y-r.y<view.y+view.h;
 });
 if(result.length>max){
  result.sort((a,b)=>(a.x-cx)**2+(a.y-cy)**2-(b.x-cx)**2-(b.y-cy)**2);
  return result.slice(0,max);
 }
 return result;
}
const stamps=new Map();
const makeCanvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
function stamp(style){
 if(stamps.has(style))return stamps.get(style);
 const p=LIGHT_PROFILES[style],r=lightRadius(style);
 const x=Math.ceil(r.x/U),y=Math.ceil(r.y/U),w=2*x+1,h=2*y+1;
 const c=makeCanvas(w,h),g=c.getContext('2d'),img=g.createImageData(w,h),a=img.data;
 for(let v=0;v<h;v++)for(let u=0;u<w;u++){
  const strength=lightField(style,(u-x)*U,(v-y)*U),off=(v*w+u)*4;
  a[off]=p.tint[0];a[off+1]=p.tint[1];a[off+2]=p.tint[2];
  a[off+3]=Math.round(255*strength);
 }
 g.putImageData(img,0,0);
 const value={c,x,y,w,h};stamps.set(style,value);return value;
}
const snap=(v)=>Math.round(v/U);
let layer=null,pen=null,last='';
export function shadeValley(g,view,sources,{minute,coast=false,rain=false}={}){
 const stage=eveningLight(minute,coast),w=Math.ceil(view.w/U),h=Math.ceil(view.h/U);
 if(stage.dusk>.002){
  g.fillStyle='rgba(193,103,66,'+stage.dusk+')';g.fillRect(0,0,view.w,view.h);
 }
 if(rain){g.fillStyle='#455a791b';g.fillRect(0,0,view.w,view.h);}
 if(stage.shade<.003&&stage.lamps<.012)return;
 const nearby=stage.lamps>.012?selectLights(sources,view):[];
 if(!nearby.length){
  if(stage.shade>.003){g.fillStyle=coast?'rgba(26,35,72,'+stage.shade+')':'rgba(34,44,74,'+stage.shade+')';g.fillRect(0,0,view.w,view.h);}
  return;
 }
 if(!layer){layer=makeCanvas(w,h);pen=layer.getContext('2d');}
 const positions=nearby.map(o=>({style:o.style,power:o.power??1,x:snap(o.x-view.x),y:snap(o.y-view.y)}));
 // Use a single transparent overlay instead of lighting every object separately.
 const key=[w,h,coast,Math.round(stage.shade*512),Math.round(stage.lamps*128),...positions.map(o=>o.style+':'+o.power+':'+o.x+':'+o.y)].join('/');
 if(last!==key){
  if(layer.width!==w||layer.height!==h){layer.width=w;layer.height=h;}
  pen.clearRect(0,0,w,h);pen.globalCompositeOperation='source-over';pen.globalAlpha=1;
  pen.fillStyle=(coast?'rgba(26,35,72,':'rgba(34,44,74,')+stage.shade+')';pen.fillRect(0,0,w,h);
  pen.globalCompositeOperation='destination-out';
  for(const o of positions){
   const s=stamp(o.style);pen.globalAlpha=stage.lamps*o.power*LIGHT_PROFILES[o.style].power*.9;
   pen.drawImage(s.c,o.x-s.x,o.y-s.y);
  }
  pen.globalAlpha=1;pen.globalCompositeOperation='source-over';last=key;
 }
 g.drawImage(layer,0,0,w*U,h*U);
 g.save();g.globalCompositeOperation='lighter';
 for(const o of positions){
  const s=stamp(o.style);
  g.globalAlpha=stage.lamps*o.power*LIGHT_PROFILES[o.style].power*(rain?.125:.185);
  g.drawImage(s.c,(o.x-s.x)*U,(o.y-s.y)*U,s.w*U,s.h*U);
 }
 g.restore();
}
