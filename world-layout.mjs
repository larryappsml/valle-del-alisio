
/* Continuous exterior atlas. Seam crossings use visible terrain, not a whitelist. */
import {MAPS,groundAt,canWalk} from './map.mjs';
import {TRANSIT_MAPS} from './transit-maps.mjs';
import {UMBRIA_MAP,pineUmbria,umbriaPassable} from './umbria.mjs';
import {HIGH_VILLA_ID,makeHighVilla,terraceOldTown,villaCanStep} from './villa-relief.mjs';
const highVilla=makeHighVilla();
terraceOldTown(MAPS.town);
const passWithNorth=pineUmbria(TRANSIT_MAPS['pine-pass']);
import {regions} from './districts.mjs';
import {makeArrabal,ARRABAL_ID} from './arrabal.mjs';
import {GEO_ORIGINS,GEO_BOUNDS,LEGACY_ORIGINS,ORIGINS_33,ATLAS_VERSION,naturalGround,biome,districtAt,hash,smooth,RIVER_MOUTH} from './atlas-geo.mjs';
export const OUTDOOR_MAPS=Object.freeze({
 ridge:MAPS.ridge,'pine-pass':passWithNorth,station:regions.station,farm:MAPS.farm,
 [HIGH_VILLA_ID]:highVilla,lake:regions.lake,'orchard-road':TRANSIT_MAPS['orchard-road'],ranch:regions.ranch,
 town:MAPS.town,[ARRABAL_ID]:makeArrabal(),river:MAPS.river,ruins:regions.ruins,umbria:UMBRIA_MAP,
 port:regions.port,beach:MAPS.beach,festival:regions.festival
});
export const OVERWORLD_IDS=Object.freeze(Object.keys(OUTDOOR_MAPS));
export const ORIGINS=Object.freeze(Object.fromEntries(OVERWORLD_IDS.map(id=>[id,Object.freeze({...GEO_ORIGINS[id]})])));
export {LEGACY_ORIGINS,ATLAS_VERSION};
export const WORLD_BOUNDS=GEO_BOUNDS;
export const atlasMap=id=>OUTDOOR_MAPS[typeof id==='string'?id:id?.id]??null;
export const isOverworld=map=>Object.hasOwn(ORIGINS,typeof map==='string'?map:map?.id);
export function toWorld(map,x,y){
 const o=ORIGINS[typeof map==='string'?map:map?.id];return o?{x:o.x+x,y:o.y+y}:{x,y};
}
highVilla.tiles[18][39]='slope';
for(let x=0;x<40;x++){
 if(x<8||x>12)regions.lake.tiles[29][x]='water';
 regions.ranch.tiles[29][x]='cliff';
}
const key=(x,y)=>x+':'+y,inside=(x,y)=>x>=WORLD_BOUNDS.minX&&x<WORLD_BOUNDS.maxX&&y>=WORLD_BOUNDS.minY&&y<WORLD_BOUNDS.maxY;
const grid=new Map(),corridors=new Map(),props=[],cardinal=[[0,-1],[1,0],[0,1],[-1,0]];
for(const id of OVERWORLD_IDS){
 const m=atlasMap(id),o=ORIGINS[id];
 for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++)grid.set(key(o.x+x,o.y+y),Object.freeze({map:id,x,y}));
}
// El agua del borde de un distrito continúa unas casillas fuera, sin cortes rectos.
const edgeWater=new Set();
for(const id of OVERWORLD_IDS){
 const m=atlasMap(id),o=ORIGINS[id];
 const edge=(x,y,dx,dy)=>{
  if(groundAt(m,x,y,{bridge:true})!=='water')return;
  const reach=2+hash(o.x+x,o.y+y,3)%3;
  for(let i=1;i<=reach;i++){const k=key(o.x+x+dx*i,o.y+y+dy*i);if(grid.has(k))break;edgeWater.add(k);}
 };
 for(let x=0;x<40;x++){edge(x,0,0,-1);edge(x,29,0,1);}
 for(let y=0;y<30;y++){edge(0,y,-1,0);edge(39,y,1,0);}
}
const natural=new Map();
const naturalAt=(x,y)=>{
 const k=key(x,y);let g=natural.get(k);
 if(g===undefined){g=naturalGround(x,y,(u,v)=>edgeWater.has(key(u,v)));natural.set(k,g);}
 return g;
};
/* Enlaces de 0.32 escritos en coordenadas del mundo antiguo. Cada extremo se
   traduce a coordenadas locales de su distrito (que no cambian) y el tramo
   intermedio se traza de nuevo sobre el relleno del plano. */
const legacyLinks=[
 ['pinar-sur','ridge','pine-pass',[39,13],[52,13]],
 ['anden','pine-pass','station',[91,15],[104,15]],
 ['finca','station','farm',[143,15],[149,15],[149,11],[156,11]],
 ['refugio','pine-pass','lake',[72,29],[72,40]],
 ['huertos-norte','station','orchard-road',[124,29],[124,40]],
 ['establo','farm','ranch',[176,29],[176,40]],
 ['expreso','station','farm',[143,15],[156,15]],
 ['vinas','orchard-road','ranch',[143,62],[150,62],[150,55],[156,55]],
 ['del-lago','villa-alta','lake',[39,58],[46,58],[46,55],[52,55]],
 ['isla','lake','orchard-road',[91,55],[104,55]],
 ['villa-cal','town','villa-alta',[18,81],[18,65]],
 ['villa-acequia-alta','town','villa-alta',[31,76],[31,67]],
 ['calzada','orchard-road','ruins',[124,69],[124,70]],
 ['verbena','ruins','festival',[124,99],[124,112]],
 ['cala','river','beach',[84,99],[84,105],[74,105],[74,112]],
 ['lonja','beach','port',[52,128],[39,128]],
 ['umbria','festival','umbria',[143,127],[176,127],[176,99]]
];
const legacyLocal=(id,[x,y])=>{const o=LEGACY_ORIGINS[id];return [x-o.x,y-o.y];};
const outward=([x,y])=>x===0?[-1,0]:x===39?[1,0]:y===0?[0,-1]:y===29?[0,1]:null;
const occupied=new Uint8Array(WORLD_BOUNDS.width*WORLD_BOUNDS.height),nearDistrict=new Uint8Array(occupied.length),waterCells=new Uint8Array(occupied.length);
for(const id of OVERWORLD_IDS){
 const o=ORIGINS[id];
 for(let y=o.y-4;y<o.y+34;y++)for(let x=o.x-4;x<o.x+44;x++){
  if(!inside(x,y))continue;const i=y*WORLD_BOUNDS.width+x;nearDistrict[i]=1;
  if(x>=o.x&&y>=o.y&&x<o.x+40&&y<o.y+30)occupied[i]=1;
 }
}
for(let i=0;i<occupied.length;i++)if(!occupied[i])waterCells[i]=naturalAt(i%WORLD_BOUNDS.width,(i/WORLD_BOUNDS.width)|0)==='water'?1:0;
// Orilla: un camino que bordea el agua a menos de tres casillas obligaría a cortar la costa en recto.
const nearWater=new Uint8Array(occupied.length);
for(let i=0;i<occupied.length;i++){
 if(!waterCells[i])continue;const x=i%WORLD_BOUNDS.width,y=(i/WORLD_BOUNDS.width)|0;
 for(let v=-3;v<=3;v++)for(let u=-3;u<=3;u++)if(inside(x+u,y+v))nearWater[(y+v)*WORLD_BOUNDS.width+x+u]=1;
}
export function route(from,a,to,b){
 const A=toWorld(from,...a),B=toWorld(to,...b),da=outward(a),db=outward(b);
 const s=[A.x+da[0],A.y+da[1]],g=[B.x+db[0],B.y+db[1]];
 const W=WORLD_BOUNDS.width,H=WORLD_BOUNDS.height,near=(x,y,p)=>Math.max(Math.abs(x-p[0]),Math.abs(y-p[1]))<=6;
 const cost=new Float64Array(W*H);
 for(let i=0;i<W*H;i++){
  const x=i%W,y=(i/W)|0;
  cost[i]=occupied[i]?Infinity:1+(waterCells[i]?3:nearWater[i]?2:0)+(nearDistrict[i]&&!near(x,y,s)&&!near(x,y,g)?9:0);
 }
 const N=W*H*4,dist=new Float64Array(N).fill(Infinity),prev=new Int32Array(N).fill(-1),heap=[];
 const push=(d,n)=>{heap.push([d,n]);let i=heap.length-1;while(i){const p=(i-1)>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p;}};
 const pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let i=0;for(;;){const l=i*2+1,r=l+1;let m=i;if(l<heap.length&&heap[l][0]<heap[m][0])m=l;if(r<heap.length&&heap[r][0]<heap[m][0])m=r;if(m===i)break;[heap[m],heap[i]]=[heap[i],heap[m]];i=m;}}return top;};
 const h=(x,y)=>Math.abs(x-g[0])+Math.abs(y-g[1]);
 const startDir=cardinal.findIndex(([u,v])=>u===da[0]&&v===da[1]),si=(s[1]*W+s[0])*4+startDir;
 dist[si]=0;push(h(...s),si);let end=-1;
 while(heap.length){
  const [f,n]=pop(),cell=n>>2,dir=n&3,x=cell%W,y=(cell/W)|0,d=dist[n];
  if(f-h(x,y)>d+1e-9)continue;
  if(x===g[0]&&y===g[1]){end=n;break;}
  for(let k=0;k<4;k++){
   const [u,v]=cardinal[k],nx=x+u,ny=y+v;if(nx<0||ny<0||nx>=W||ny>=H)continue;
   const c=cost[ny*W+nx];if(c===Infinity)continue;
   const m=(ny*W+nx)*4+k,nd=d+c+(k!==dir?(waterCells[y*W+x]||waterCells[ny*W+nx]?30:4):0);
   if(nd<dist[m]){dist[m]=nd;prev[m]=n;push(nd+h(nx,ny),m);}
  }
 }
 if(end<0)throw new Error('Sin ruta entre '+from+' y '+to);
 const cells=[];for(let n=end;n>=0;n=prev[n]){const c=n>>2;cells.push([c%W,(c/W)|0]);}
 cells.reverse();
 return [[A.x,A.y],...cells,[B.x,B.y]];
}
export const corners=cells=>cells.filter((p,i)=>{
 if(i===0||i===cells.length-1)return true;
 const [a,b]=cells[i-1],[c,d]=cells[i+1];return !(a===c||b===d);
});
const link=(id,from,to,points)=>({id,from,to,points});
const routed=legacyLinks.map(([id,from,to,...old])=>{
 const ends=[legacyLocal(from,old[0]),legacyLocal(to,old.at(-1))];
 // Los pasos entre la villa y su barrio alto siguen siendo contiguos: se trasladan tal cual.
 const shift=id=>[ORIGINS[id].x-LEGACY_ORIGINS[id].x,ORIGINS[id].y-LEGACY_ORIGINS[id].y].join();
 const seam=shift(from)===shift(to)&&old.every(p=>{const d=districtAt(p[0],p[1],LEGACY_ORIGINS);return d===from||d===to;});
 if(seam)return link(id,from,to,old.map(p=>{
  const d=districtAt(p[0],p[1],LEGACY_ORIGINS),[x,y]=legacyLocal(d,p),w=toWorld(d,x,y);return [w.x,w.y];
 }));
 return link(id,from,to,corners(route(from,ends[0],to,ends[1])));
});
// 0.34: el arrabal se interpone entre la villa y los humedales; la ribera pasa por su calle mayor.
routed.push(link('ribera','town',ARRABAL_ID,corners(route('town',[39,18],ARRABAL_ID,[0,18]))));
routed.push(link('salinas',ARRABAL_ID,'river',corners(route(ARRABAL_ID,[39,20],'river',[0,20]))));
export const ATLAS_LINKS=routed.filter(l=>l.id!=='umbria');
const forestLink=routed.find(l=>l.id==='umbria');
for(const link of [...ATLAS_LINKS,forestLink]){
 const path=[];
 for(let i=1;i<link.points.length;i++){
  const [a,b]=link.points[i-1],[u,v]=link.points[i],dx=Math.sign(u-a),dy=Math.sign(v-b),n=Math.abs(u-a)+Math.abs(v-b);
  for(let j=i===1?0:1;j<=n;j++)path.push([a+dx*j,b+dy*j,dx!==0]);
 }
 for(let i=0;i<path.length;i++){
  const [x,y,across]=path[i];
  for(let u=-4;u<=4;u++)for(let v=-4;v<=4;v++){
   const d=Math.hypot(u,v);if(d>3.9)continue;
   const k=key(x+u,y+v);if(grid.has(k))continue;
   const prev=corridors.get(k);
   if(!prev||prev.d>d)corridors.set(k,{d,across,link:link.id,owner:i<path.length/2?link.from:link.to});
  }
 }
}
// Suelo final del relleno: camino, puente sobre el agua, orilla de arena o terreno natural.
const BRIDGE_HALF=1.5,ROAD_HALF=2.65;
const fill=new Map();
for(let y=WORLD_BOUNDS.minY;y<WORLD_BOUNDS.maxY;y++)for(let x=WORLD_BOUNDS.minX;x<WORLD_BOUNDS.maxX;x++){
 const k=key(x,y);if(grid.has(k))continue;
 const base=naturalAt(x,y),c=corridors.get(k);
 let ground=base,walkable=false;
 if(c&&base==='water'){if(c.d<BRIDGE_HALF){ground='bridge';walkable=true;}}
 else if(c&&c.d<=ROAD_HALF){ground=c.d<1.1?'path':'grass';walkable=true;}
 else if(c&&c.d<2.8)ground='grass';
 fill.set(k,{ground,walkable,c});
}
for(const [k,f] of fill){
 if(f.ground!=='darkGrass'&&f.ground!=='rock')continue;
 const [x,y]=k.split(':').map(Number);
 if(biome(x,y)!=='costa'&&biome(x,y)!=='valle')continue;
 let shore=false;
 for(let v=-2;v<=2&&!shore;v++)for(let u=-2;u<=2;u++){const n=fill.get(key(x+u,y+v));if(n&&n.ground==='water'){shore=true;break;}}
 if(shore&&biome(x,y)==='costa')f.ground='sand';
}
// Distancia (en casillas, hasta 6) a lo que se pisa: distritos o caminos. Sirve para
// envolver cada distrito y camino en una orla de bosque irregular, no en una fila de pinos.
const reach=new Map(),wave=[];
for(const [k,f] of fill){
 if(f.walkable||f.ground==='water')continue;
 const [x,y]=k.split(':').map(Number);
 if(cardinal.some(([u,v])=>{const q=key(x+u,y+v),n=fill.get(q);if(n)return n.walkable;const z=grid.get(q);return !!z&&groundAt(atlasMap(z.map),z.x,z.y)!=='water';})){reach.set(k,1);wave.push([x,y]);}
}
for(let i=0;i<wave.length;i++){
 const [x,y]=wave[i],d=reach.get(key(x,y));if(d>=6)continue;
 for(const [u,v] of cardinal){const q=key(x+u,y+v),n=fill.get(q);if(!n||n.walkable||n.ground==='water'||reach.has(q))continue;reach.set(q,d+1);wave.push([x+u,y+v]);}
}
// La sierra no toca los distritos ni los caminos: una orla de bosque de anchura variable la separa.
for(const [k,f] of fill){
 if(f.ground!=='rock'&&f.ground!=='snow')continue;
 const [x,y]=k.split(':').map(Number),r=reach.get(k)??9;
 if(r<=1+Math.floor(smooth(x,y,4,15)*3))f.ground='darkGrass';
}
for(const [k,f] of fill){
 if(f.walkable||f.ground==='water')continue;
 const [x,y]=k.split(':').map(Number),r=reach.get(k)??9;
 const rim=r===1;
 const v=hash(x,y,1),b=biome(x,y),wood=smooth(x,y,7,4),band=1+Math.floor(smooth(x,y,5,8)*4);
 const stony=f.ground==='rock'||f.ground==='snow';
 const forest=!stony&&f.ground!=='sand'&&(r<=band||b==='bosque'&&wood>.35||wood>.68);
 const chance=rim?1:forest?(r<=band?.78:.55):b==='sierra'?.06:b==='costa'?.03:.035;
 if(stony&&r>=3){
  // Cumbres y peñascos repartidos en rejilla irregular dentro de la roca, lejos de lo que se pisa.
  const big=(x+3*y)%7===0&&v%2===0,small=!big&&(2*x+y)%5===0&&v%3===0;
  if(big||small){props.push(Object.freeze({x,y,wx:x,wy:y,kind:big?'geo-peak':'geo-crag',solid:false,opts:Object.freeze({seed:v%10007})}));continue;}
 }
 if((v%1000)/1000>=chance)continue;
 const kind=stony?(f.ground==='rock'&&v%4===0?'pine':'rock'):f.ground==='sand'?(v%3===0?'bush':'rock'):
  forest?(b==='bosque'||b==='sierra'?(v%4===0?'tree':'pine'):v%3===0?'pine':v%7===0?'bush':'tree'):v%5===0?'rock':v%3===0?'tree':'bush';
 props.push(Object.freeze({x,y,wx:x,wy:y,kind,solid:rim,opts:Object.freeze({seed:v%10007,fruit:false})}));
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
 const f=fill.get(k);
 return {map:'trail',x:wx,y:wy,wx,wy,owner:f.c?.owner??null,link:f.c?.link??null,ground:f.ground,walkable:f.walkable};
}
export function landAtWorld(wx,wy,state){
 if(!inside(wx,wy))return 'darkGrass';
 const k=key(wx,wy),p=grid.get(k);
 if(p)return groundAt(atlasMap(p.map),p.x,p.y,state);
 return fill.get(k).ground;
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
const decks=new Map();
for(const [k,f] of fill){const [x,y]=k.split(':').map(Number);trails[idx(x,y)]=f.ground;if(f.ground==='bridge')decks.set(idx(x,y),f.c.across);}
/** true si la pasarela de esa casilla se cruza de este a oeste. */
export const deckAcross=(x,y)=>decks.get(idx(x,y));
export const trailGroundAt=(x,y)=>inside(x,y)?trails[idx(x,y)]:undefined;
export function trailProps(left,top,right,bottom){
 const nearby=[];
 for(let y=Math.max(top,WORLD_BOUNDS.minY);y<=Math.min(bottom,WORLD_BOUNDS.maxY-1);y++)
  for(const o of trailRows[y-WORLD_BOUNDS.minY])if(o.x>=left&&o.x<=right)nearby.push(o);
 return nearby;
}
/** Recoloca una partida guardada en un camino. 0.33 guarda coordenadas del
 * mundo nuevo; 0.32 usaba el mundo de 210 × 152, así que se busca la casilla
 * transitable de distrito más cercana con los orígenes antiguos y se conserva
 * su coordenada local, que no ha cambiado. */
export function placeTrailSave(saved,state){
 const wx=saved?.worldX,wy=saved?.worldY;
 if(saved?.location!=='trail'||!Number.isInteger(wx)||!Number.isInteger(wy))return null;
 const v=saved.atlasVersion,legacy=v===32||v===33;
 if(!legacy&&v!==ATLAS_VERSION)return null;
 if(!legacy){
  const c=worldCell(wx,wy,state);
  if(c?.walkable)return {location:c.map,x:c.x,y:c.y};
 }
 const origins=v===32?LEGACY_ORIGINS:v===33?ORIGINS_33:ORIGINS;
 let nearest=null,d=Infinity;
 for(const id of OVERWORLD_IDS){
  if(id==='umbria'&&!state?.umbriaOpen||['port','beach'].includes(id)&&!state?.bridge)continue;
  const m=atlasMap(id),o=origins[id];if(!o)continue;
  for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++){
   const dist=Math.abs(wx-o.x-x)+Math.abs(wy-o.y-y);
   if(dist>=d||!umbriaPassable(m,x,y,state)||!canWalk(m,x,y,state))continue;
   d=dist;nearest={location:id,x,y};
  }
 }
 return nearest;
}
// Campo de distancia a la orilla (en casillas, positivo en el agua) para pintar
// costas curvas por píxel en el relleno, sin escalones de casilla.
const FW=WORLD_BOUNDS.width,FH=WORLD_BOUNDS.height,shore=new Float32Array(FW*FH);
{
 const wet=new Uint8Array(FW*FH);
 for(let y=0;y<FH;y++)for(let x=0;x<FW;x++){
  const k=key(x,y),z=grid.get(k);
  const g=z?groundAt(atlasMap(z.map),z.x,z.y,{bridge:true}):fill.get(k).ground;
  wet[y*FW+x]=g==='water'||g==='bridge'||g==='deepWater'?1:0;
 }
 for(const side of [1,0]){
  const d=new Float32Array(FW*FH).fill(1e6);
  for(let i=0;i<d.length;i++)if(wet[i]!==side)d[i]=0;
  const relax=(i,j,c)=>{if(d[j]+c<d[i])d[i]=d[j]+c;};
  for(let y=0;y<FH;y++)for(let x=0;x<FW;x++){const i=y*FW+x;
   if(x>0)relax(i,i-1,1);if(y>0){relax(i,i-FW,1);if(x>0)relax(i,i-FW-1,1.414);if(x<FW-1)relax(i,i-FW+1,1.414);}}
  for(let y=FH-1;y>=0;y--)for(let x=FW-1;x>=0;x--){const i=y*FW+x;
   if(x<FW-1)relax(i,i+1,1);if(y<FH-1){relax(i,i+FW,1);if(x>0)relax(i,i+FW-1,1.414);if(x<FW-1)relax(i,i+FW+1,1.414);}}
  for(let i=0;i<d.length;i++)if(wet[i]===side)shore[i]=side?Math.min(d[i],12)-.5:.5-Math.min(d[i],12);
 }
}
/** Distancia con signo a la orilla en coordenadas de casilla fraccionarias. */
export function shoreField(tx,ty){
 const x=Math.max(0,Math.min(FW-1.001,tx-.5)),y=Math.max(0,Math.min(FH-1.001,ty-.5));
 const ax=x|0,ay=y|0,fx=x-ax,fy=y-ay,i=ay*FW+ax;
 const a=shore[i]+(shore[i+1]-shore[i])*fx,b=shore[i+FW]+(shore[i+FW+1]-shore[i+FW])*fx;
 return a+(b-a)*fy;
}
export const openWaterKind=(x,y)=>x>=RIVER_MOUTH.x0-1&&x<=RIVER_MOUTH.x1+1&&y>=RIVER_MOUTH.y0&&y<RIVER_MOUTH.y1-3?'river':biome(x,y)==='costa'?'sea':'lake';
