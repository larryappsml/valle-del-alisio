/** Use a reviewed furnished image as the visual surface, never as the collision map. */
import {ART_UNITS_PER_PIXEL as U, ART_UNITS_PER_TILE as T, TILE_PIXELS as PX} from './pixel-grid.mjs';
import {residentRoomBackdrops,residentRoomBackdropPlans} from './resident-room-backdrop-data.mjs';

const MAX_DECODED=6, decoded=new Map(), validation=new WeakMap();
const tuple=(x,n)=>Array.isArray(x)&&x.length===n&&x.every(Number.isInteger);
const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const within=(r,width,height)=>tuple(r,4)&&r[0]>=0&&r[1]>=0&&r[2]>0&&r[3]>0&&r[0]+r[2]<=width&&r[1]+r[3]<=height;

export function residentBackdropGeometry(map){
 if(!map?.room||!map?.indoors||!Array.isArray(map.tiles))return null;
 let minX=Infinity,minY=Infinity,maxX=-1,maxY=-1;
 for(let y=0;y<map.tiles.length;y++)for(let x=0;x<(map.tiles[y]?.length??0);x++){
  const tile=map.tiles[y][x];
  if(!tile||tile==='void')continue;
  minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);
 }
 if(maxX<0||maxY<0)return null;
 const door=(map.exits??[]).find(e=>e.x===20&&e.y===map.room.front);
 if(!door||door.x<minX||door.x>maxX||door.y<minY||door.y>maxY)return null;
 return {
  originTile:[minX,minY],
  canvas:[(maxX-minX+1)*PX,(maxY-minY+1)*PX],
  threshold:[(door.x-minX)*PX,(door.y-minY)*PX,PX,PX],
 };
}

export function prepareResidentBackdrop(map,info){
 const expected=map&&Object.hasOwn(residentRoomBackdropPlans,map.id)?residentRoomBackdropPlans[map.id]:null;
 const g=expected&&residentBackdropGeometry(map);
 if(!g||!info||!/^room-[a-z0-9-]+\.png$/.test(info.file??'')||!/^[-.a-zA-Z0-9_]{1,48}$/.test(info.version??''))return null;
 const origin=info.originTile,wh=info.canvas,door=info.threshold;
 if(!tuple(origin,2)||!tuple(wh,2)||!tuple(door,4)||!same(g.originTile,origin)||!same(g.canvas,wh)||!same(g.threshold,door)||!same(expected,[...origin,...wh,...door.slice(0,2)]))return null;
 const [w,h]=wh,[tx,ty]=origin;
 // A shape is explicitly authored from this room's own furnished image.
 // Polygon clip follows the exact object silhouette where a rectangle would
 // cover a player with nearby floor or a wall. It is not a second sprite asset.
 const masks=[];
 for(const a of info.occlusion??[]){
  if(!within(a?.cut,w,h)||!Number.isInteger(a.foot)||a.foot<a.cut[1]||a.foot>a.cut[1]+a.cut[3])continue;
  const [x,y,cw,ch]=a.cut;
  const clip=a.clip;
  if(!Array.isArray(clip)||clip.length<3||clip.length>96||!clip.every(p=>tuple(p,2)&&p[0]>=x&&p[0]<=x+cw&&p[1]>=y&&p[1]<=y+ch))continue;
  masks.push({
   // Player foot is y+29 engine units. Match the ordinary actor depth sort.
   x:tx+(x+cw/2)/PX, y:ty+(a.foot*U-(T-3))/T,
   cut:[x,y,cw,ch], clip:clip.map(p=>[p[0],p[1]]),
  });
 }
 // Static furnishings, authored notes and stair visuals are in the single image;
 // their gameplay objects remain available to the rest of the engine.
 return {info, rect:[tx*T,ty*T,w*U,h*U], masks, revision:['author',map.id,info.version].join('-')};
}

function review(map,info){
 if(!validation.has(map))validation.set(map,prepareResidentBackdrop(map,info));
 return validation.get(map);
}
function visit(key,page){
 decoded.delete(key);decoded.set(key,page);
 while(decoded.size>MAX_DECODED)decoded.delete(decoded.keys().next().value);
 return page;
}

/** Start decoding on first visit, with no blocking boot work for other areas. */
export function residentRoomBackdrop(map){
 const info=map&&Object.hasOwn(residentRoomBackdrops,map.id)?residentRoomBackdrops[map.id]:null;
 if(!info||typeof Image==='undefined')return null;
 const spec=review(map,info);
 if(!spec)return null;
 const key=spec.revision;
 let page=decoded.get(key);
 if(page)visit(key,page);
 else{
  const image=new Image();
  page=visit(key,{...spec,image,ready:false});
  image.decoding='async';
  image.onload=()=>{page.ready=image.naturalWidth===info.canvas[0]&&image.naturalHeight===info.canvas[1];};
  image.src=new URL('./assets/'+info.file+'?v='+encodeURIComponent(info.version),import.meta.url).href;
 }
 return page.ready?page:null;
}
export function paintFurnishedRoomBackdrop(g,page,map){
 if(!page)return false;
 const sm=g.imageSmoothingEnabled;
 g.imageSmoothingEnabled=false;
 g.fillStyle='#242336';g.fillRect(0,0,(map.w??40)*T,(map.h??30)*T);
 g.drawImage(page.image,...page.rect);
 g.imageSmoothingEnabled=sm;return true;
}
export function suppressBackdropObject(page,o){
 return !!page&&!o?.npc&&(o?.kind?.startsWith('room-')||o?.kind==='resident-stair'||o?.action==='interior-note');
}
export function paintResidentBackdropOcclusion(g,page,mask,offsetX=0,offsetY=0){
 const [x,y,w,h]=mask.cut,ox=page.rect[0]+offsetX*T,oy=page.rect[1]+offsetY*T;
 g.save();g.imageSmoothingEnabled=false;
 g.beginPath();
 for(let i=0;i<mask.clip.length;i++){
  const p=mask.clip[i];
  g[i?'lineTo':'moveTo'](ox+p[0]*U,oy+p[1]*U);
 }
 g.closePath();g.clip();
 g.drawImage(page.image,x,y,w,h,ox+x*U,oy+y*U,w*U,h*U);
 g.restore();
}

/** In-world UI over the real collision connector, not another artwork asset or stair sprite. */
export function paintResidentBackdropConnector(g,o,offsetX=0,offsetY=0){
 if(o?.kind!=='resident-stair')return false;
 const up=o.opts?.ascending!==false,x=(o.x+offsetX)*T+4*U,y=(o.y+offsetY)*T+4*U;
 g.save();
 const rect=(color,a,b,w,h)=>{g.fillStyle=color;g.fillRect(x+a*U,y+b*U,w*U,h*U);};
 rect('#292435d9',1,0,6,9);rect('#292435d9',0,1,8,7);
 rect(up?'#efdca7':'#9ecfd1',2,1,4,1);rect(up?'#efdca7':'#9ecfd1',2,7,4,1);
 for(let i=0;i<3;i++){
  const row=up?2+i:6-i;
  rect('#fff0c1',3-i,row,2+2*i,1);
 }
 g.restore();return true;
}
