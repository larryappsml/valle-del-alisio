
/* Continuous exterior atlas. Seam crossings use visible terrain, not a whitelist. */
import {MAPS,groundAt,canWalk} from './map.mjs';
import {TRANSIT_MAPS} from './transit-maps.mjs';
import {UMBRIA_MAP,pineUmbria,umbriaPassable} from './umbria.mjs';
import {HIGH_VILLA_ID,makeHighVilla,terraceOldTown,villaCanStep} from './villa-relief.mjs';
const highVilla=makeHighVilla();
terraceOldTown(MAPS.town);
const passWithNorth=pineUmbria(TRANSIT_MAPS['pine-pass']);
import {regions} from './districts.mjs';
export const OUTDOOR_MAPS=Object.freeze({
 ridge:MAPS.ridge,'pine-pass':passWithNorth,station:regions.station,farm:MAPS.farm,
 [HIGH_VILLA_ID]:highVilla,lake:regions.lake,'orchard-road':TRANSIT_MAPS['orchard-road'],ranch:regions.ranch,
 town:MAPS.town,river:MAPS.river,ruins:regions.ruins,umbria:UMBRIA_MAP,
 port:regions.port,beach:MAPS.beach,festival:regions.festival
});
export const OVERWORLD_IDS=Object.freeze(Object.keys(OUTDOOR_MAPS));
export const ORIGINS=Object.freeze(Object.fromEntries(OVERWORLD_IDS.map((id,i)=>
 [id,{x:(i%4)*52,y:[0,40,70,112][Math.floor(i/4)]}])));
export const WORLD_BOUNDS=Object.freeze({minX:-7,minY:-5,maxX:203,maxY:147,width:210,height:152});
export const atlasMap=id=>OUTDOOR_MAPS[typeof id==='string'?id:id?.id]??null;
export const isOverworld=map=>Object.hasOwn(ORIGINS,typeof map==='string'?map:map?.id);
export function toWorld(map,x,y){
 const o=ORIGINS[typeof map==='string'?map:map?.id];return o?{x:o.x+x,y:o.y+y}:{x,y};
}
const link=(id,from,to,...points)=>({id,from,to,points});
export const ATLAS_LINKS=[
 link('pinar-sur','ridge','pine-pass',[39,13],[52,13]),
 link('anden','pine-pass','station',[91,15],[104,15]),
 link('finca','station','farm',[143,15],[149,15],[149,11],[156,11]),
 link('refugio','pine-pass','lake',[72,29],[72,40]),
 link('huertos-norte','station','orchard-road',[124,29],[124,40]),
 link('establo','farm','ranch',[176,29],[176,40]),
 link('expreso','station','farm',[143,15],[156,15]),
 link('vinas','orchard-road','ranch',[143,62],[150,62],[150,55],[156,55]),
 link('del-lago','villa-alta','lake',[39,58],[46,58],[46,55],[52,55]),
 link('isla','lake','orchard-road',[91,15+40],[104,55]),
 link('villa-cal','town','villa-alta',[18,81],[18,65]),
 link('villa-acequia-alta','town','villa-alta',[31,76],[31,67]),
 link('ribera','town','river',[39,83],[46,83],[46,85],[52,85]),
 link('calzada','orchard-road','ruins',[124,69],[124,70]),
 link('verbena','ruins','festival',[124,99],[124,112]),
 link('cala','river','beach',[84,99],[84,105],[74,105],[74,112]),
 link('lonja','beach','port',[52,128],[39,128])
];
highVilla.tiles[18][39]='slope';
for(let x=0;x<40;x++){
 if(x<8||x>12)regions.lake.tiles[29][x]='water';
 regions.ranch.tiles[29][x]='cliff';
}
const forestLink=link('umbria','festival','umbria',[143,127],[176,127],[176,99]);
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
for(const link of [...ATLAS_LINKS,forestLink]){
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
const fillerSea=(x,y)=>y>=130&&x<94;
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
 if(!a||!b?.walkable||!villaCanStep(a,b))return null;
 if(a.map!==b.map){
  if(b.map==='umbria'&&!state?.umbriaOpen)return null;
  if(['port','beach'].includes(b.map)&&!state?.bridge)return null;
  if(a.map!=='trail'&&b.map!=='trail'){
   const pair=[a.map,b.map].sort().join('/');
   if(pair==='lake/river'&& (a.x<8||a.x>12))return null;
   if(!['lake/river','town/villa-alta','orchard-road/ruins'].includes(pair))return null;
  }
 }
 return b;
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
