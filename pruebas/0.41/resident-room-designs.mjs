/** Room-specific reconstruction from a native-size art plan, never the room image. */
import {modularAtlases,modularTiles,modularProps} from './resident-modular-art-data.mjs';
import {canWalk} from './map.mjs';
import {TILE_PIXELS as PX} from './pixel-grid.mjs';
const CELIA=Object.freeze({
 key:'celia', page:2, width:272, height:208,
 shell:'celia', shellFixtures:['celia-window','celia-redlamp','celia-curtain'],
 floor:'celia-floor', walls:['celia-wall-dark','celia-wall-studio','celia-wall-bed'],
 zoneNames:['Cuarto oscuro','Estudio fotográfico','Dormitorio'],
 beam:'celia-beam',beamParts:{cap:[0,16,8,6],shaft:[3,22,2,10]},
 // Coordinates are native tiles from the approved drawing's upper-left.
 dividers:[5,11], wallRows:3, corridor:8,
 stair:[3,8], resident:[7,7],
 // Art anchors below are exact native pixel offsets, not destination dimensions.
 furniture:[
  {art:'window',fallback:'window',kind:'window',x:136,y:42,layer:'ground'},
  {art:'redlamp',fallback:'floor-lamp',kind:'floor-lamp',x:55,y:41,layer:'ground'},
  {art:'curtain',fallback:'curtain',kind:'curtain',x:69,y:52,layer:'ground'},
  {art:'prints',fallback:'photo-prints',kind:'photo-prints',x:30,y:49,layer:'ground',note:1},
  {art:'develop',fallback:'darkroom-table',kind:'darkroom-table',x:32,y:81,cells:[[1,5],[2,5]]},
  {art:'camera',fallback:'camera',kind:'camera',x:132,y:105,cells:[[8,6]],note:0},
  {art:'desk',fallback:'drafting',kind:'drafting',x:158,y:76,cells:[[9,4],[10,4]]},
  {art:'bed',fallback:'bed-cream',kind:'bed-cream',x:248,y:105,cells:[[15,5],[15,6]]},
  {art:'bookcase',fallback:'bookcase',kind:'bookcase',x:222,y:76,cells:[[13,4]]},
  {art:'dresser',fallback:'dresser',kind:'dresser',x:196,y:72,cells:[[12,4]]},
  {art:'rug',fallback:'rug-ochre',kind:'rug-ochre',x:134,y:130,layer:'ground'},
 ],
});
export const residentRoomDesigns=Object.freeze({'home-resident-celia':CELIA});
const neighbors=[[0,1],[1,0],[0,-1],[-1,0]];
function ready(p){
 return modularAtlases[p.page]&&[p.floor,...p.walls].every(t=>modularTiles[t]?.[0]===p.page)&&
  [p.beam,...p.furniture.map(o=>p.key+'-'+o.art)].every(o=>modularProps[o]?.[0]===p.page);
}
const key=(x,y)=>x+','+y;
function flood(map,excluded){
 const start=map.spawn;
 if(!canWalk(map,start.x,start.y))return new Set();
 const seen=new Set([key(start.x,start.y)]),q=[[start.x,start.y]];
 for(const [x,y] of q)for(const [dx,dy] of neighbors){
  const u=x+dx,v=y+dy,k=key(u,v);
  if(seen.has(k)||excluded===k||!canWalk(map,u,v))continue;
  q.push([u,v]);seen.add(k);
 }
 return seen;
}
function hasAccess(seen,o){return seen.has(key(o.x,o.y))||neighbors.some(([dx,dy])=>seen.has(key(o.x+dx,o.y+dy)));}
function staticProp(m,p,s,note){
 const {left,back}=m.room,tx=Math.floor(s.x/PX),ty=Math.floor(s.y/PX),x=left+tx,y=back+ty;
 const art=p.key+'-'+s.art;
 const o={...(note??{}),id:note?.id??m.id+'-authored-'+s.art,kind:'room-'+s.kind,x,y,solid:!!s.cells,opts:{
  ...note?.opts,artModular:true,artSprite:art,artFallback:s.fallback,
  artDx:s.x-tx*PX-8,artDy:s.y-ty*PX-13,...s.layer?{artPlane:s.layer}:{},
 }};
 if(s.cells){
  const x0=Math.min(...s.cells.map(a=>a[0])),x1=Math.max(...s.cells.map(a=>a[0])),y0=Math.min(...s.cells.map(a=>a[1])),y1=Math.max(...s.cells.map(a=>a[1]));
  o.hitbox={x:left+x0,y:back+y0,w:x1-x0+1,h:y1-y0+1};
 }
 return o;
}
export function populateResidentRoomDesign(map,p){
 const {left,right,front,back}=map.room,w=right-left+1,h=front-back+1;
 if(w*PX!==p.width||h*PX!==p.height||left+Math.floor(w/2)!==20)return null;
 const split=p.dividers,tiles=Array.from({length:map.h},()=>Array(map.w).fill('void'));
 for(let j=0;j<h-1;j++)for(let i=0;i<w;i++){
  const block=j<p.wallRows||j<p.corridor&&split.includes(i);
  tiles[back+j][left+i]=block?'wall':'woodFloor';
 }
 tiles[front][20]='woodFloor';
 const notes=map.objects.filter(o=>o.action==='interior-note');
 const keep=map.objects.filter(o=>o.action&&o.action!=='interior-note'||o.npc).map(o=>({...o}));
 const npc=keep.find(o=>o.npc);
 if(npc){npc.x=left+p.resident[0];npc.y=back+p.resident[1];}
 const offsets=[0,...split,w];
 const zones=p.walls.map((wall,i)=>({name:p.zoneNames?.[i],x:left+offsets[i],y:back,w:offsets[i+1]-offsets[i],h:h-1,floor:p.floor,wall}));
 const r={...map.room,modular:{floor:p.floor,wall:p.walls[1],trim:'oak',zones,authored:true,beam:p.beam,beamParts:p.beamParts,corridorStart:back+p.corridor,shell:p.shell,shellFixtures:p.shellFixtures,dividerColumns:p.dividers.map(x=>left+x),assetPages:[p.page]}};
 const m={...map,tiles,objects:keep,room:r};
 for(const prop of p.furniture)m.objects.push(staticProp(m,p,prop,notes[prop.note]));
 const stair={x:left+p.stair[0],y:back+p.stair[1]};
 const seen=flood(m),withoutStair=flood(m,key(stair.x,stair.y));
 if(!seen.has(key(20,front))||!canWalk(m,stair.x,stair.y)||
    !withoutStair.has(key(20,front))||!hasAccess(withoutStair,stair)||
    !m.objects.every(o=>!o.action||hasAccess(withoutStair,o))||
    notes.some(n=>!m.objects.some(o=>o.id===n.id)))return null;
 m.residentStairPreference=stair;
 return m;
}
export function applyResidentRoomDesign(m){
 const p=residentRoomDesigns[m?.id];
 if(!p||!ready(p))return false;
 const designed=populateResidentRoomDesign(m,p);
 if(!designed)return false;
 Object.assign(m,designed);
 return true;
}
