
/* Continuous exterior atlas. District maps and saved local coordinates stay authoritative. */
import {MAPS,groundAt,canWalk} from './map.mjs';
export const OVERWORLD_IDS=Object.freeze(['farm','town','river','ridge','beach']);
export const ORIGINS=Object.freeze(Object.fromEntries(Object.entries({
 farm:[0,0],town:[40,-1],river:[16,36],ridge:[86,-1],beach:[56,37]
}).map(([id,[x,y]])=>[id,Object.freeze({x,y})])));
export const WORLD_BOUNDS=Object.freeze({minX:-5,minY:-9,maxX:131,maxY:70,width:136,height:79});
export const isOverworld=map=>Object.hasOwn(ORIGINS,typeof map==='string'?map:map?.id);
export function toWorld(map,x,y){
 const o=ORIGINS[typeof map==='string'?map:map?.id];
 return o?{x:o.x+x,y:o.y+y}:{x,y};
}
const LINKS=Object.freeze([
 {id:'finca-villa',from:'farm',to:'town',label:'Camino de la Villa',points:[[39,11],[40,11]]},
 {id:'finca-ribera',from:'farm',to:'river',label:'Senda de los Frutales',points:[[26,29],[26,36]]},
 {id:'villa-ribera',from:'town',to:'river',label:'Camino de la Acequia',points:[[60,28],[60,33],[20,33],[20,36]]},
 {id:'villa-sierra',from:'town',to:'ridge',label:'Senda de la Cantera',points:[[79,12],[86,12]]},
 {id:'villa-sierra-norte',from:'town',to:'ridge',label:'Vuelta del Alto',points:[[68,-1],[68,-5],[83,-5],[83,31],[94,31],[94,28]]},
 {id:'ribera-playa',from:'river',to:'beach',label:'Camino de los Veleros',points:[[55,53],[56,53]]},
]);
export const ATLAS_LINKS=LINKS;
const pointKey=(x,y)=>x+':'+y;
const edgeKey=(a,b)=>a<b?a+'|'+b:b+'|'+a;
const edges=new Set(),corridors=new Map(),decor=[];
const h=(x,y)=>{let r=Math.imul(x+1009,1597334677)^Math.imul(y+1091,3812015801);r=Math.imul(r^(r>>>16),73244475);return ((r^(r>>>16))>>>0);};
function locate(wx,wy){
 for(const map of OVERWORLD_IDS){
  const origin=ORIGINS[map],x=wx-origin.x,y=wy-origin.y,m=MAPS[map];
  if(x>=0&&y>=0&&x<m.w&&y<m.h)return {map,x,y};
 }
 return null;
}
function setTrail(wx,wy,d,link,index,count){
 if(locate(wx,wy))return;
 const k=pointKey(wx,wy),last=corridors.get(k);
 if(!last||last.d>d)corridors.set(k,{d,link:link.id,owner:index<count/2?link.from:link.to});
}
for(const link of LINKS){
 const route=[];
 for(let i=1;i<link.points.length;i++){
  const [a,b]=link.points[i-1],[u,v]=link.points[i],dx=Math.sign(u-a),dy=Math.sign(v-b),n=Math.abs(u-a)+Math.abs(v-b);
  for(let j=i===1?0:1;j<=n;j++)route.push([a+dx*j,b+dy*j]);
 }
 for(let i=0;i<route.length;i++){
  const [x,y]=route[i];
  for(let u=-3;u<=3;u++)for(let v=-3;v<=3;v++){
   const d=Math.hypot(u,v);if(d<=3.35)setTrail(x+u,y+v,d,link,i,route.length);
  }
  if(!i)continue;
  const [ax,ay]=route[i-1],px=y-ay,py=ax-x;
  for(let k=-1;k<=1;k++){
   const a=pointKey(ax+px*k,ay+py*k),b=pointKey(x+px*k,y+py*k);
   edges.add(edgeKey(a,b));
  }
 }
}
for(const [key,c] of corridors){
 const [x,y]=key.split(':').map(Number),v=h(x,y);
 if(c.d>=2.9&&(v%13===0))decor.push(Object.freeze({x,y,wx:x,wy:y,kind:v%5===0?'pine':v%3===0?'rock':v%2===0?'bush':'flower',solid:false,opts:Object.freeze({seed:v%10007})}));
}
// Original sparse framing only in the atlas margins, never on a walkable corridor.
for(let y=WORLD_BOUNDS.minY;y<WORLD_BOUNDS.maxY;y++)for(let x=WORLD_BOUNDS.minX;x<WORLD_BOUNDS.maxX;x++){
 if(locate(x,y)||corridors.has(pointKey(x,y)))continue;
 const v=h(x,y);
 if(v%79===0)decor.push(Object.freeze({x,y,wx:x,wy:y,kind:v%2===0?'pine':'bush',solid:false,opts:Object.freeze({seed:v%10007})}));
}
export const TRAIL_SCENERY=Object.freeze(decor);
export function worldCell(wx,wy,state,visualOnly=false){
 if(!Number.isInteger(wx)||!Number.isInteger(wy)||wx<WORLD_BOUNDS.minX||wx>=WORLD_BOUNDS.maxX||wy<WORLD_BOUNDS.minY||wy>=WORLD_BOUNDS.maxY)return null;
 const site=locate(wx,wy);
 if(site)return {...site,wx,wy,owner:site.map,ground:groundAt(site.map,site.x,site.y,state),walkable:visualOnly?null:canWalk(site.map,site.x,site.y,state)};
 const road=corridors.get(pointKey(wx,wy));
 return {map:'trail',x:wx,y:wy,wx,wy,owner:road?.owner??null,link:road?.link??null,ground:!road?'darkGrass':road.d<1.1?'path':road.d<2.8?'grass':'darkGrass',walkable:!!road&&road.d<=2.25};
}
export function landAtWorld(wx,wy,state){
 return worldCell(wx,wy,state,true)?.ground??'darkGrass';
}
export function worldStep(wx,wy,dx,dy,state){
 if(!Number.isInteger(dx)||!Number.isInteger(dy)||Math.abs(dx)+Math.abs(dy)!==1)return null;
 const a=worldCell(wx,wy,state),b=worldCell(wx+dx,wy+dy,state);
 if(!a||!b?.walkable)return null;
 if(a.map!==b.map&&!edges.has(edgeKey(pointKey(wx,wy),pointKey(wx+dx,wy+dy))))return null;
 return b;
}
export function trailProps(left,top,right,bottom){
 return TRAIL_SCENERY.filter(o=>o.x>=left&&o.y>=top&&o.x<right&&o.y<bottom);
}
