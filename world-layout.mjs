
/* Continuous exterior atlas. Seam crossings use visible terrain, not a whitelist. */
import {MAPS,groundAt,canWalk} from './map.mjs';
import {TRANSIT_MAPS,TRANSIT_ROUTES} from './transit-maps.mjs';
import {UMBRIA_MAP,UMBRIA_ORIGIN,pineUmbria,umbriaPassable} from './umbria.mjs';
import {HIGH_VILLA_ID,HIGH_VILLA_ORIGIN,makeHighVilla,terraceOldTown,villaCanStep} from './villa-relief.mjs';
const highVilla=makeHighVilla();
terraceOldTown(MAPS.town);
const passWithNorth=pineUmbria(TRANSIT_MAPS['pine-pass']);
export const OVERWORLD_IDS=Object.freeze(['farm','orchard-road','town','pine-pass','ridge','river','beach','umbria',HIGH_VILLA_ID]);
export const OUTDOOR_MAPS=Object.freeze(Object.fromEntries(OVERWORLD_IDS.map(id=>[id,id===HIGH_VILLA_ID?highVilla:id==='umbria'?UMBRIA_MAP:id==='pine-pass'?passWithNorth:TRANSIT_MAPS[id]||MAPS[id]])));
export const ORIGINS=Object.freeze(Object.fromEntries(Object.entries({
 farm:[0,0],'orchard-road':[40,0],town:[80,-1],'pine-pass':[120,-1],ridge:[160,-1],river:[16,36],beach:[56,37],umbria:[UMBRIA_ORIGIN.x,UMBRIA_ORIGIN.y],[HIGH_VILLA_ID]:[HIGH_VILLA_ORIGIN.x,HIGH_VILLA_ORIGIN.y]
}).map(([id,[x,y]])=>[id,Object.freeze({x,y})])));
export const WORLD_BOUNDS=Object.freeze({minX:-5,minY:-36,maxX:205,maxY:70,width:210,height:106});
export const atlasMap=id=>OUTDOOR_MAPS[typeof id==='string'?id:id?.id]??null;
export const isOverworld=map=>Object.hasOwn(ORIGINS,typeof map==='string'?map:map?.id);
export function toWorld(map,x,y){
 const o=ORIGINS[typeof map==='string'?map:map?.id];return o?{x:o.x+x,y:o.y+y}:{x,y};
}
const gRoute=(id,lines)=>lines.map(([x,y])=>{const p=toWorld(id,x,y);return [p.x,p.y];});
const orchard='orchard-road',pine='pine-pass';
const createLink=(id,from,to,label,points)=>Object.freeze({id,from,to,label,points:Object.freeze(points)});
export const ATLAS_LINKS=Object.freeze([
  createLink('villa-acequia','farm',orchard,'Camino de la Acequia',[[39,11],...gRoute(orchard,TRANSIT_ROUTES.orchardRoad)]),
  createLink('acequia-villa',orchard,'town','Camino de la Villa',[[79,11],[80,11]]),
  createLink('huertos-norte','farm','town','Atajo por los olivares',[[39,5],...gRoute(orchard,TRANSIT_ROUTES.orchardNorth),[80,5]]),
  createLink('huertos-sur','farm','town','Calzada de los huertos',[[39,21],...gRoute(orchard,TRANSIT_ROUTES.orchardSouth),[80,22]]),
  createLink('villa-cal','town',HIGH_VILLA_ID,'Escalinata de la Cal',gRoute('town',[[18,11],[18,0]]).concat(gRoute(HIGH_VILLA_ID,[[18,29],[18,25]]))),
  createLink('villa-acequia-alta','town',HIGH_VILLA_ID,'Subida de la Acequia',gRoute('town',[[31,6],[31,0]]).concat(gRoute(HIGH_VILLA_ID,[[31,29],[31,27]]))),
  createLink('villa-campana',HIGH_VILLA_ID,HIGH_VILLA_ID,'Gradas de la Campana',gRoute(HIGH_VILLA_ID,[[26,18],[26,10]])),
  createLink('villa-olivos',HIGH_VILLA_ID,HIGH_VILLA_ID,'Cuesta de los Olivos',gRoute(HIGH_VILLA_ID,[[8,17],[8,11]])),
  createLink('villa-collado','town',pine,'Camino del Pinar',[[119,12],...gRoute(pine,TRANSIT_ROUTES.pineRoad)]),
  createLink('collado-sierra',pine,'ridge','Senda de la Cantera',[[159,12],[160,12]]),
  createLink('pinar-norte','town','ridge','Vuelta del Alto',[[119,4],...gRoute(pine,TRANSIT_ROUTES.pineNorth),[160,2]]),
  createLink('pinar-sur','town','ridge','Senda de piedra',[[119,22],...gRoute(pine,TRANSIT_ROUTES.pineSouth),[160,22]]),
  createLink('finca-ribera','farm','river','Senda de los Frutales',[[26,29],[26,36]]),
  createLink('acequia-ribera',orchard,'river','Vuelta del Manantial',[[48,29],[48,32],[29,32],[29,36]]),
  createLink('ribera-playa','river','beach','Camino de los Veleros',[[55,53],[56,53]])
]);
const hash=(x,y,n=0)=>{let r=Math.imul(x+1009,1597334677)^Math.imul(y+1091,3812015801)^Math.imul(n+29,1284865837);r=Math.imul(r^(r>>>16),73244475);return ((r^(r>>>16))>>>0);};
const key=(x,y)=>x+':'+y,inside=(x,y)=>x>=WORLD_BOUNDS.minX&&x<WORLD_BOUNDS.maxX&&y>=WORLD_BOUNDS.minY&&y<WORLD_BOUNDS.maxY;
const grid=new Map(),corridors=new Map(),props=[],cardinal=[[0,-1],[1,0],[0,1],[-1,0]];
for(const id of OVERWORLD_IDS){
 const m=atlasMap(id),o=ORIGINS[id];
 for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++)grid.set(key(o.x+x,o.y+y),Object.freeze({map:id,x,y}));
}
function setTrail(wx,wy,d,i,n,link){
 const k=key(wx,wy);if(grid.has(k))return;
 const prev=corridors.get(k);
 if(!prev||prev.d>d)corridors.set(k,{d,link:link.id,owner:i<n/2?link.from:link.to});
}
for(const link of ATLAS_LINKS.filter(l=>['finca-ribera','acequia-ribera'].includes(l.id))){
 const route=[];
 for(let i=1;i<link.points.length;i++){
  const [a,b]=link.points[i-1],[u,v]=link.points[i],dx=Math.sign(u-a),dy=Math.sign(v-b),n=Math.abs(u-a)+Math.abs(v-b);
  for(let j=i===1?0:1;j<=n;j++)route.push([a+dx*j,b+dy*j]);
 }
 for(let i=0;i<route.length;i++){
  const [x,y]=route[i];
  for(let u=-4;u<=4;u++)for(let v=-4;v<=4;v++){
   const d=Math.hypot(u,v);if(d<=3.9)setTrail(x+u,y+v,d,i,route.length,link);
  }
 }
}
const fillerSea=(x,y)=>(y>=37&&x>=96)||(y>=67&&x>=80)||(y>=30&&x>=90&&x<122);
const roadWithin=v=>v&&v.d<=2.65;
for(let y=WORLD_BOUNDS.minY;y<WORLD_BOUNDS.maxY;y++)for(let x=WORLD_BOUNDS.minX;x<WORLD_BOUNDS.maxX;x++){
 const k=key(x,y);if(grid.has(k)||fillerSea(x,y)||roadWithin(corridors.get(k)))continue;
 const rim=cardinal.some(([u,v])=>{
  const q=key(x+u,y+v),z=grid.get(q);
  return roadWithin(corridors.get(q))||!!z&&groundAt(atlasMap(z.map),z.x,z.y)!=='water';
 });
 const v=hash(x,y,1);
 if(rim||v%37===0){
   const kind=rim?(v%13===0?'tree':'pine'):v%5===0?'rock':v%3===0?'tree':'bush';
   props.push(Object.freeze({x,y,wx:x,wy:y,kind,solid:rim,opts:Object.freeze({seed:v%10007,fruit:false})}));
 }
}
export const TRAIL_SCENERY=Object.freeze(props);
/** Coordinates are world tiles; district-facing x,y remain local and stable in saves. */
export function worldCell(wx,wy,state,visualOnly=false){
 if(!Number.isInteger(wx)||!Number.isInteger(wy)||!inside(wx,wy))return null;
 const k=key(wx,wy),site=grid.get(k);
 if(site){
  const m=atlasMap(site.map);
  return {...site,wx,wy,owner:site.map,ground:groundAt(m,site.x,site.y,state),walkable:visualOnly?null:umbriaPassable(m,site.x,site.y,state)&&canWalk(m,site.x,site.y,state)};
 }
 const c=corridors.get(k);
 const sea=fillerSea(wx,wy);
 return {map:'trail',x:wx,y:wy,wx,wy,owner:c?.owner??null,link:c?.link??null,
   ground:sea?'water':!c?'darkGrass':c.d<1.1?'path':c.d<2.8?'grass':'darkGrass',
   walkable:!sea&&!!roadWithin(c)};
}
export function landAtWorld(wx,wy,state){
 if(!inside(wx,wy))return 'darkGrass';
 const k=key(wx,wy),p=grid.get(k);
 if(p)return groundAt(atlasMap(p.map),p.x,p.y,state);
 if(fillerSea(wx,wy))return 'water';
 const c=corridors.get(k);return !c||c.d>=2.8?'darkGrass':c.d<1.1?'path':'grass';
}
export function worldStep(wx,wy,dx,dy,state){
 if(!inside(wx,wy)||!Number.isInteger(wx)||!Number.isInteger(wy)||!Number.isInteger(dx)||!Number.isInteger(dy)||Math.abs(dx)+Math.abs(dy)!==1)return null;
 const b=worldCell(wx+dx,wy+dy,state);
 const a=worldCell(wx,wy,state,true);
 return b?.walkable&&a&&villaCanStep(a,b)?b:null;
}
// Foreground and ground only need nearby rows, not objects across the entire atlas.
const stride=WORLD_BOUNDS.width;
const trailRows=Array.from({length:WORLD_BOUNDS.height},()=>[]);
const trails=[];
const idx=(x,y)=>(y-WORLD_BOUNDS.minY)*stride+x-WORLD_BOUNDS.minX;
for(const o of TRAIL_SCENERY)trailRows[o.y-WORLD_BOUNDS.minY].push(o);
for(let y=WORLD_BOUNDS.minY;y<WORLD_BOUNDS.maxY;y++)for(let x=WORLD_BOUNDS.minX;x<WORLD_BOUNDS.maxX;x++){
 const k=key(x,y);if(grid.has(k))continue;
 const d=corridors.get(k)?.d??Infinity;
 trails[idx(x,y)]=fillerSea(x,y)?'water':d<1.1?'path':d<2.8?'grass':'darkGrass';
}
export const trailGroundAt=(x,y)=>inside(x,y)?trails[idx(x,y)]:undefined;
export function trailProps(left,top,right,bottom){
 const nearby=[];
 for(let y=Math.max(top,WORLD_BOUNDS.minY);y<=Math.min(bottom,WORLD_BOUNDS.maxY-1);y++)
  for(const o of trailRows[y-WORLD_BOUNDS.minY])if(o.x>=left&&o.x<=right)nearby.push(o);
 return nearby;
}
