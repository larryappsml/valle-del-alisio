import {applyResidentModularLayout} from './resident-modular-layout.mjs';
import {canWalk,exitAt} from './map.mjs';
import {MULTISTORY_RESIDENCES,FLOOR_NOTES} from './resident-floor-counts.mjs';
import {ART_UNITS_PER_PIXEL as U} from './pixel-grid.mjs';

export const residentUpperFloorId=(base,floor)=>floor===1?base:base+'-floor-'+floor;
export const residentFloorCount=id=>MULTISTORY_RESIDENCES[id]||1;
const neighbors=[[0,1],[-1,0],[1,0],[0,-1]];
const paprika={up:['#5b3730','#926148','#bf8960','#e2b681'],down:['#442f32','#6c4941','#9d7355','#d4a57b']};
const upperDecor=[['laid','paper','curtain','map','stripe','books'],['strip','paper','green','plant','round','pots'],['check','brick','port','ship','runner','tools']];
function number(id){return Array.from(id).reduce((a,c)=>((a*33)^c.charCodeAt(0))>>>0,2166136261);}
// Remove one real column on each side per tier when possible; upper landings
// remain narrower than downstairs but never drop below 7 walkable tiles.
function upperRoom(base,floor){
 const source=base.residentUpperReference??base.room;
 const sum=number(base.id),shrink=Math.max(0,Math.min(floor-1,Math.floor((source.right-source.left-6)/2)));
 const back=Math.min(12,source.back+1+Number(floor>2||sum%3===0)),front=20;
 const [material,wall,window,poster,rug,shelf]=upperDecor[(sum+floor)%upperDecor.length];
 return {left:source.left+shrink,right:source.right-shrink,back,front,decor:{
   palette:source.decor?.palette||base.id, floor:material, wall,window,poster,rug,shelf,index:sum%199+floor,
 }};
}
function makeUpper(base,floor,total){
 const id=residentUpperFloorId(base.id,floor),room=upperRoom(base,floor);
 const {left,right,back,front}=room,variant=room.decor.palette;
 const tiles=Array.from({length:base.h},()=>Array(base.w).fill('void'));
 for(let y=back;y<front;y++)for(let x=left-1;x<=right+1;x++)
  tiles[y][x]=x<left||x>right||y<back+3||y<front-1&&(x===left||x===right)?'wall':'woodFloor';
 tiles[front][20]='woodFloor';
 const [label,text]=FLOOR_NOTES[base.id]?.[floor-2]||['Rincón de la casa','Desde aquí, el valle parece más pequeño.'];
 const s=number(id),noteX=s%2===0?left+1:right-1;
 const note={id:id+'-note',kind:'resident-floor-note',action:'interior-note',
   x:noteX,y:front-2,label,text,solid:false,opts:{variant,floor}};
 return applyResidentModularLayout({id,name:base.name+' · Planta '+floor,house:true,indoors:true,
   residentBase:base.id,residentFloor:floor,residentLevels:total,room,
   w:base.w,h:base.h,tiles,objects:[note],exits:[],spawn:{x:20,y:19}});
}
const taken=(m,x,y)=>m.objects.some(o=>o.x===x&&o.y===y)||!!exitAt(m,x,y);
function landingAfterStair(map,x,y){
 // A stair is an automatic travel tile. Treat it and other doors as ports,
 // never as cells the player could use to reach their notes or the street.
 const key=(a,b)=>a+b*map.w;
 const start=map.spawn;
 if(!canWalk(map,start.x,start.y)||start.x===x&&start.y===y||exitAt(map,start.x,start.y))return null;
 const blocked=(a,b)=>(a===x&&b===y)||!!exitAt(map,a,b);
 const queue=[start],seen=new Set([key(start.x,start.y)]);
 for(let i=0;i<queue.length;i++){
  const p=queue[i];
  for(const [dx,dy] of neighbors){
   const u=p.x+dx,v=p.y+dy,k=key(u,v);
   if(!canWalk(map,u,v)||seen.has(k)||blocked(u,v))continue;
   seen.add(k);queue.push({x:u,y:v});
  }
 }
 const canUse=(a,b)=>seen.has(key(a,b))||neighbors.some(([dx,dy])=>
   canWalk(map,a+dx,b+dy)&&seen.has(key(a+dx,b+dy)));
 if(!map.exits.every(q=>canUse(q.x,q.y))||!map.objects.every(o=>!o.action||canUse(o.x,o.y)))return null;
 for(const [dx,dy] of neighbors){
  const u=x+dx,v=y+dy;
  if(canWalk(map,u,v)&&!taken(map,u,v)&&seen.has(key(u,v)))return {x:u,y:v};
 }
 return null;
}
function chooseAscending(map,fromFloor){
 const {left,right,back,front}=map.room,w=right-left+1;
 const custom=map.residentStairPreference;
 if(custom&&canWalk(map,custom.x,custom.y)&&!taken(map,custom.x,custom.y)){
  const landing=landingAfterStair(map,custom.x,custom.y);
  if(landing)return {...custom,landing};
 }
 const preferRight=(number(map.residentBase||map.id)+fromFloor)%2===0;
 const columns=preferRight?[right-2,right-3,22,18,left+2]:[left+2,left+3,18,22,right-2];
 const rows=[back+4,back+5,front-3,front-4];
 for(const y of rows)for(const x of columns){
  if(x<=left||x>=right||w<5||x===20||taken(map,x,y)||!canWalk(map,x,y))continue;
  const landing=landingAfterStair(map,x,y);
  if(landing)return {x,y,landing};
 }
 // Furniture layouts may be upgraded independently; fall back to any free inner tile.
 for(let y=front-2;y>=back+3;y--)for(let x=left+1;x<right;x++){
  if(x===20||taken(map,x,y)||!canWalk(map,x,y))continue;
  const landing=landingAfterStair(map,x,y);
  if(landing)return {x,y,landing};
 }
 throw new Error('No safe stair for '+map.id);
}
function stair(map,spot,destination,landing,floor,up){
 const id=map.id+(up?'-stair-up':'-stair-down');
 const previous=map.objects.find(o=>o.id===id);
 if(previous)return previous;
 const connector={id,x:spot.x,y:spot.y,kind:'resident-stair',action:'resident-stair',
   to:destination.id,tx:landing.x,ty:landing.y,solid:false,
   label:(up?'Subir a la planta ':'Bajar a la planta ')+floor,
   opts:{ascending:up,floor}};
 map.objects.push(connector);
 map.exits.push(connector);
 return connector;
}
/** Call after ground floor objects are final, before resolving saved locations. */
export function buildResidentUpperFloors(baseRooms,counts=MULTISTORY_RESIDENCES){
 const upper={};
 for(const [id,count] of Object.entries(counts)){
  const base=baseRooms[id];
  if(!base||!Number.isInteger(count)||count<2)continue;
  base.residentBase=base.id;base.residentFloor=1;base.residentLevels=count;
  let lower=base;
  for(let n=2;n<=count;n++){
   const current=makeUpper(base,n,count);
   const old=lower.objects.find(o=>o.id===lower.id+'-stair-up');
   const a=old?{x:old.x,y:old.y,landing:landingAfterStair(lower,old.x,old.y)}:chooseAscending(lower,n-1);
   const b={x:20,y:current.room.front};
   stair(lower,a,current,current.spawn,n,true);
   stair(current,b,lower,a.landing,n-1,false);
   upper[current.id]=current;
   lower=current;
  }
 }
 return Object.freeze(upper);
}
export function residentFloorGuide(map){
 if(!map?.residentLevels)return null;
 const n=map.residentFloor;
 const controls=n===1?'Escalera interior · Salida a la calle al sur':
   n===map.residentLevels?'Baja por la escalera al sur':'Sube por la escalera lateral o baja por la del sur';
 return 'Planta '+n+' de '+map.residentLevels+' · '+controls;
}
/** Timber stair overlay on the same integer native-pixel grid as the other house props. */
export function drawResidentFloorObject(g,kind,x,y,o={}){
 if(kind!=='resident-stair'&&kind!=='resident-floor-note')return false;
 const rect=(c,a,b,w,h=1)=>{g.fillStyle=c;g.fillRect(x+a*U,y+b*U,w*U,h*U);};
 if(kind==='resident-floor-note'){
  rect('#754d3b',4,8,8,6);rect('#462e30',4,13,8);rect('#ceaa71',6,7,5,5);
  rect('#e8cf99',6,7,5);rect('#88644e',7,9,3);rect('#88644e',7,11,2);return true;
 }
 const ascending=!!o.ascending,c=ascending?paprika.up:paprika.down;
 rect(c[0],1,2,14,13);rect(c[1],2,2,12,12);
 for(let i=0;i<4;i++){const j=ascending?i:3-i;rect(c[2],4,3+j*3,8,2);rect(c[0],4,5+j*3,8);}
 rect(c[3],2,2,1,12);rect(c[3],13,2,1,12);rect(c[2],2,14,12);
 const d=ascending?1:-1;rect('#f3db9f',7,8,3,2);rect('#f3db9f',8,8-d,1,1);
 return true;
}
