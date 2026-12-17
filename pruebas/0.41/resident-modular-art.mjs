/** Real room tilemaps. All materials and furniture use the same integer native grid. */
import {ART_UNITS_PER_PIXEL as U, ART_UNITS_PER_TILE as T, TILE_PIXELS as PX} from './pixel-grid.mjs';
import * as artData from './resident-modular-art-data.mjs';
const {modularAtlases,modularTiles,modularProps,modularShells={},modularRefinedProps={}}=artData;

const pages=new Map();
let rev=1;
function imageSource(n,info){
 if(!info||typeof Image==='undefined')return null;
 if(!pages.has(n)){
  const raw=typeof info==='string'?info:info?.file,asset=raw?.replace(/^\.\/assets\//,'');
  if(!asset||!/^[-a-z0-9]+\.png$/.test(asset))return null;
  const img=new Image(),r={img,ready:false};pages.set(n,r);
  img.decoding='async';
  img.onload=()=>{
   r.ready=!info?.width||img.naturalWidth===info.width&&img.naturalHeight===info.height;
   if(r.ready)rev+=1;
  };
  img.src=new URL('./assets/'+asset+'?v='+encodeURIComponent(info?.version??'mod1'),import.meta.url).href;
 }
 return pages.get(n);
}
const page=key=>imageSource('atlas:'+key,modularAtlases[key]);
function shellPage(m){
 const name=m?.room?.modular?.shell;
 if(!name||!Object.hasOwn(modularShells,name))return null;
 const info=modularShells[name],args=residentShellDrawArgs(m.room,info);
 if(!args)return null;
 const source=imageSource('shell:'+name,info);
 return source&&{...source,args,info};
}
export function residentModularRevision(m){
 if(!m?.room?.modular)return 0;
 for(const n of [0,1,...(m.room.modular.assetPages??[])])page(n);
 shellPage(m);
 return rev;
}
export function residentShellDrawArgs(room,info){
 if(!room||!info)return null;
 const {left,right,front,back}=room,{width,height,door}=info;
 if(![left,right,front,back,width,height].every(Number.isInteger)||
    width!==(right-left+1)*PX||height!==(front-back+1)*PX||
    width<PX||height<PX)return null;
 if(door&&(!Array.isArray(door)||door.length!==4||door[0]!==PX*(20-left)||door[1]!==height-PX||door[2]!==PX||door[3]!==PX))return null;
 return [left*T,back*T,width*U,height*U];
}
function paintIndependentGroundProps(g,m,baked=[]){
 const shellFixtures=m.room.modular.shellFixtures??[];
 for(const o of m.objects??[])if(isModularGroundProp(o)){
  const sprite=o.opts?.artSprite;
  // Opt out only if an allowed architectural fixture was also painted in
  // the empty shell. Furniture and gameplay-examinable items are never hidden.
  if(!o.action&&shellFixtures.includes(sprite)&&baked.includes(sprite))continue;
  paintResidentModularProp(g,o.kind,o.x*T,o.y*T,o.opts);
 }
}
const isFloor=k=>k==='woodFloor'||k==='mod-floor'||k==='floor'||k==='tileFloor';
const isWall=k=>k==='wall'||k==='mod-wall'||k==='partition';
const hash=(x,y,n=0)=>((Math.imul(x+41,1234567)^Math.imul(y+57,14720893)^Math.imul(n+61,71948737))>>>10)%97;
const mk=(ink,shadow,main,light,hi)=>Object.freeze({ink,shadow,main,light,hi});
const GROUND={
 oak:mk('#604633','#7a5740','#9d7350','#b7895f','#c99e71'),
 parquet:mk('#604633','#775840','#9b7453','#b78d64','#c8a479'),
 whitewood:mk('#695e54','#887869','#b0a18a','#c8bcaa','#e0d4bd'),
 checker:mk('#5c5152','#796d6b','#a99181','#c8af99','#d7c6b5'),
 pine:mk('#664d37','#866443','#a77f59','#c09a6d','#d5ac7e'),
 walnut:mk('#4b3840','#604547','#825e52','#9d7662','#bd9776'),
 slate:mk('#353747','#4a4952','#69636b','#868087','#a39a96'),
 stone:mk('#595152','#776861','#9a8271','#b89c7f','#d3b391'),
 terracotta:mk('#6e423b','#8e5344','#ac6951','#c38462','#d8a677'),
 ceramic:mk('#566065','#6d7980','#89989b','#a1b6b6','#c1ccbc'),
 limestone:mk('#6b6054','#85705e','#a79276','#c9b297','#d8c6a9'),
 teal:mk('#49595b','#5b696c','#75898a','#94a7a5','#b2beb5'),
 };
const WALL={
 sage:mk('#4b5148','#718071','#a0aa8f','#bec5aa','#d9cfb0'),
 lime:mk('#5b5447','#827763','#b8a98b','#d3c4a4','#e5d7b6'),
 plaster:mk('#685443','#937655','#b99b78','#d0b38b','#e7c99e'),
 stone:mk('#4b4754','#676471','#857e7d','#a19b91','#bdb2a1'),
 rose:mk('#644659','#8a6070','#b18589','#cea7a2','#dfb9a7'),
 lavender:mk('#494658','#69617a','#9287a0','#b8aaba','#d3c0be'),
 tobacco:mk('#4a3440','#6c4a4d','#8f6060','#b58175','#d7a594'),
 timber:mk('#473323','#654c35','#927352','#aa8a63','#c8a479'),
 cream:mk('#605545','#867361','#b59c76','#d7bc91','#e6cc9d'),
 ochre:mk('#664a3c','#927053','#bb9161','#cfad7c','#e4c69e'),
 blue:mk('#434d5b','#66798a','#91a3ae','#b2c3c0','#ced6cd'),
 teal:mk('#434f58','#62777e','#8daca8','#add2c6','#cce0cf'),
 ceramic:mk('#4b5964','#6b7d88','#92a9ad','#b4c8c0','#cdd9c9'),
 };
const BEAM={
 oak:mk('#3e2d2c','#583e36','#815945','#a07151','#c39468'),
 pine:mk('#483732','#69503a','#8e6849','#b68e64','#d2ad7c'),
 walnut:mk('#3b2b36','#54404d','#765763','#96747a','#ae8890'),
 };
const floorFallback={honeywood:'pine',cotto:'terracotta',sandstone:'limestone',blueceramic:'ceramic'};
const wallFallback={limestone:'stone',bluegray:'blue',creamblue:'ceramic',creamwood:'cream'};
const fallbackMaterials=Object.freeze({
 photo:{floor:'oak',wall:'sage',trim:'oak'},forge:{floor:'slate',wall:'stone',trim:'walnut'},
 garden:{floor:'pine',wall:'sage',trim:'pine'},warm:{floor:'terracotta',wall:'cream',trim:'oak'},
 mosaic:{floor:'ceramic',wall:'teal',trim:'oak'},paper:{floor:'parquet',wall:'lavender',trim:'walnut'},
 wine:{floor:'terracotta',wall:'rose',trim:'walnut'},harbor:{floor:'teal',wall:'blue',trim:'oak'},
 stone:{floor:'stone',wall:'stone',trim:'oak'},wood:{floor:'pine',wall:'plaster',trim:'oak'},
 daylight:{floor:'parquet',wall:'lime',trim:'pine'},olive:{floor:'limestone',wall:'ochre',trim:'pine'},
});
const cellIn=(z,x,y)=>x>=z.x&&y>=z.y&&x<z.x+(z.w??z.width??0)&&y<z.y+(z.h??z.height??0);
const asMaterial=(settings,theme)=>({
 floor:settings?.floor??theme?.floor??'oak',wall:settings?.wall??theme?.wall??'lime',
 trim:settings?.trim??theme?.trim??'oak',
});
const specialSurfaces=[
 [/cuarto oscuro/i,'slate'],[/banco de metal|mecánica/i,'slate'],
 [/cocina|cerámica/i,'cotto'],[/bodega/i,'sandstone'],
];
const wetFloor=label=>specialSurfaces.find(([re])=>re.test(label??''))?.[1]??null;
function nearestZone(m,x,y,zones){
 if(!isWall(m.tiles[y]?.[x]))return null;
 for(let d=1;d<=3;d++){
  if(isFloor(m.tiles[y+d]?.[x]))return zones.find(q=>cellIn(q,x,y+d))??null;
 }
 return null;
}
export function modularMaterial(m,x,y){
 const t=m.room?.modular,c=typeof t==='object'?t:{},zones=c.zones??[];
 const base=asMaterial(c,fallbackMaterials[c.theme]);
 if(m.id==='home-resident-mateo')base.floor='walnut';
 const z=zones.find(q=>cellIn(q,x,y))??nearestZone(m,x,y,zones);
 if(!z)return base;
 const local=asMaterial(z,z?.theme?fallbackMaterials[z.theme]:base);
 if(c.authored||!z.name)return local;
 const roomAccent=zones.find(p=>wetFloor(p.name));
 local.floor=z===roomAccent?(wetFloor(z.name)??base.floor):base.floor;
 if(/cuarto oscuro/i.test(z.name))local.wall='bluegray';
 return local;
}
function box(g,c,x,y,w=1,h=1){if(w<1||h<1)return;g.fillStyle=c;g.fillRect(x*U,y*U,w*U,h*U);}
function lookup(dict,keys,s){
 for(const k of keys){
  if(!k||!Object.hasOwn(dict,k))continue;
  const found=dict[k];
  if(Array.isArray(found)&&Array.isArray(found[0]))return found[s%found.length];
  if(found)return found;
 }
 return null;
}
function drawTileRect(g,r,x,y){
 if(!r)return false;
 const [n,sx,sy,w=PX,h=PX]=r,rp=page(n);
 if(!rp?.ready||w!==PX||h!==PX||sx<0||sy<0||sx+PX>rp.img.naturalWidth||sy+PX>rp.img.naturalHeight)return false;
 g.drawImage(rp.img,sx,sy,PX,PX,x*U,y*U,T,T);
 return true;
}
const floorKind=m=>['slate','stone','ceramic','terracotta','limestone','checker','cotto','sandstone','blueceramic'].includes(m)
 ?'stone':['parquet'].includes(m)?'parquet':'timber';
function grain(g,p,x,y,fx,fy,seed){
 box(g,p.main,x,y,PX,PX);
 for(let row=0;row<4;row++){
  const yy=y+row*4,q=hash(fx,fy*4+row,seed);
  if(q%5===0)box(g,p.light,x,yy,PX,3);
  if(q%5===1)box(g,p.shadow,x,yy,PX,3);
  box(g,p.shadow,x,yy+3,PX);
  box(g,q%2===0?p.light:p.main,x+q%10,yy+1,6,1);
  // A staggered board joint is defined by room cell and row, never by room size.
  const j=((fy*4+row)*7+fx*16)%35;
  if(j<16){
   box(g,p.shadow,x+j,yy,1,3);
   if(j+1<16)box(g,p.light,x+j+1,yy+1,1,2);
  }
  if(q%4===0)box(g,p.shadow,x+q%12,yy+2,3);
 }
}
function stone(g,p,x,y,fx,fy,seed,kind){
 box(g,p.shadow,x,y,PX,PX);
 const size=kind==='limestone'||kind==='checker'?8:PX;
 for(let yy=0;yy<PX;yy+=size)for(let xx=0;xx<PX;xx+=size){
  const n=hash(fx*2+xx/PX,fy*2+yy/PX,seed),c=kind==='checker'?(xx/8+yy/8)%2?p.main:p.hi:[p.main,p.main,p.main,p.light][n%4];
  box(g,c,x+xx+1,y+yy+1,size-1,size-1);
  box(g,p.light,x+xx+1,y+yy+1,size-2);
  box(g,p.ink,x+xx,y+yy+size-1,size);
  if(n%2===1){
   for(let j=0;j<5;j++)box(g,j%2?p.shadow:p.light,x+xx+1+(n+j*3)%(size-2),y+yy+1+(n+j*5)%(size-2),1);
  }
 }
}
function floor(g,x,y,fx,fy,mat,seed){
 const material=floorFallback[mat.floor]??mat.floor;
 const p=GROUND[material]??GROUND.oak,mode=floorKind(material),q=hash(fx,fy,seed);
 if(drawTileRect(g,lookup(modularTiles,[`floor:${mat.floor}`,mat.floor,`floor:${mode}`],q),x,y))return;
 if(mode==='stone')return stone(g,p,x,y,fx,fy,seed,material);
 grain(g,p,x,y,fx,fy,seed);
 if(mode==='parquet'){
  box(g,p.shadow,x+7,y,1,PX);
  box(g,p.light,x+8,y,1,PX);
 }
}
function limewash(g,p,x,y,fx,fy,seed,material){
 box(g,p.main,x,y,PX,PX);
 for(let i=0;i<38;i++){
  const u=(i*17+2)%PX,v=(i*7+Math.floor(i/6)*3)%PX,n=hash(fx+u,fy+v,seed);
  box(g,n%4===0?p.shadow:n%4===1?p.hi:p.light,x+u,y+v,1+(n%3===0&&u<PX-1?1:0));
 }
 if(material==='stone'||material==='ceramic'){
  for(let i=4;i<PX;i+=5){
   box(g,p.shadow,x,y+i,PX);box(g,p.light,x,y+i+1,PX);
   box(g,p.shadow,x+((i*3+fy*2)%12+1),y+i+1,1,4);
  }
 }
}
function skirting(g,p,tr,x,y){
 box(g,p.shadow,x,y+10,PX,3);box(g,p.light,x,y+10,PX);
 box(g,tr.ink,x,y+13,PX,3);box(g,tr.main,x,y+13,PX);box(g,tr.light,x,y+14,PX);
}
function authoredWall(g,r,x,y,fx,fy,m,mat,p,tr){
 const info=r&&page(r[0]);
 if(!info?.ready)return false;
 const [,sx,sy]=r,top=fy===m.room.back,isBase=isFloor(m.tiles[fy+1]?.[fx]);
 if(top){
  // The composed plan has an exposed timber headboard. Repeat exactly one
  // room texture at native scale and add ceiling battens, not a room crop.
  if(!drawTileRect(g,modularTiles[m.room.modular.floor],x,y))box(g,tr.main,x,y,PX,PX);
  box(g,'#412c30a0',x,y,PX,PX);
  for(let i=3;i<PX;i+=4){box(g,tr.shadow,x+i,y+4,1,10);box(g,tr.main,x+i+1,y+4,1,10);}
  box(g,tr.ink,x,y,PX,2);box(g,tr.light,x,y+2,PX,1);
  box(g,tr.ink,x,y+14,PX,2);box(g,tr.main,x,y+13,PX);
  return true;
 }
 const body=mat.wall==='celia-wall-dark'?[2,8,6]:[3,9,3];
 const bottom=isBase?PX-body[2]:PX;
 for(let row=0;row<bottom;){
  const n=Math.min(body[1],bottom-row);
  g.drawImage(info.img,sx,sy+body[0],PX,n,x*U,(y+row)*U,T,n*U);
  row+=n;
 }
 if(isBase){
  g.drawImage(info.img,sx,sy+PX-body[2],PX,body[2],x*U,(y+bottom)*U,T,body[2]*U);
  box(g,tr.main,x,y+PX-2,PX,1);box(g,tr.ink,x,y+PX-1,PX);
 }
 return true;
}
function backWall(g,x,y,fx,fy,m,mat,n){
 const material=wallFallback[mat.wall]??mat.wall;
 const p=WALL[material]??WALL.lime,tr=BEAM[mat.trim]??BEAM.oak;
 const up=isWall(m.tiles[fy-1]?.[fx]),down=isWall(m.tiles[fy+1]?.[fx]);
 const variant=up?down?'mid':'base':'top';
 const r=lookup(modularTiles,[`wall:${mat.wall}:${variant}`,`wall:${mat.wall}`,mat.wall],n);
 if(m.room.modular.authored&&authoredWall(g,r,x,y,fx,fy,m,mat,p,tr))return;
 if(!drawTileRect(g,r,x,y))limewash(g,p,x,y,fx,fy,n,material);
 if(!up){
  box(g,tr.ink,x,y,PX,3);box(g,tr.light,x,y+2,PX);box(g,tr.main,x,y+3,PX,3);
  box(g,tr.shadow,x,y+6,PX);
 }
 if(!down)skirting(g,p,tr,x,y);
 if(!isWall(m.tiles[fy]?.[fx-1])){
  box(g,tr.ink,x,y,3,PX);box(g,tr.main,x+1,y+2,1,PX-2);
 }
 if(!isWall(m.tiles[fy]?.[fx+1])){
  box(g,tr.ink,x+PX-3,y,3,PX);box(g,tr.main,x+PX-2,y+2,1,PX-2);
 }
}
function sideWall(g,x,y,mat,left){
 const q=BEAM[mat.trim]??BEAM.oak,t=left?x+10:x;
 box(g,q.ink,t,y,6,PX);
 box(g,q.shadow,t+1,y,4,PX);
 box(g,q.main,t+1,y+1,2,PX-1);box(g,q.light,t+2,y,1,PX);
 box(g,q.ink,t,y+PX-1,6);
}
const isPartition=(m,x,y)=>y>=m.room.back+3&&x>=m.room.left&&x<=m.room.right&&isWall(m.tiles[y]?.[x]);
function roomBeam(g,x,y,fx,fy,m){
 const {beam,beamParts,dividerColumns}=m.room.modular;
 const r=modularProps[beam];
 if(!r||!beamParts||!dividerColumns?.includes(fx))return false;
 const [n,sx,sy,w,h]=r,rp=page(n);
 if(!rp?.ready||w>PX||w<1||h<1||sx+w>rp.img.naturalWidth||sy+h>rp.img.naturalHeight)return false;
 const [rx,ry,rw,rh]=beamParts.shaft,[cx,cy,cw,ch]=beamParts.cap;
 const first=!isWall(m.tiles[fy-1]?.[fx]),end=!isWall(m.tiles[fy+1]?.[fx]),at=(PX-rw)>>1;
 if(rw<1||rh<1||rx+rw>w||ry+rh>h||cx+cw>w||cy+ch>h)return false;
 // Two native pixels of artwork form the continuous shaft; the dark edging
 // follows the same tile geometry. The cap sprite appears only at the head.
 box(g,'#554038',x+at-1,y,rw+2,PX);
 for(let row=0;row<PX;){
  const amount=Math.min(rh,PX-row);
  g.drawImage(rp.img,sx+rx,sy+ry,rw,amount,(x+at)*U,(y+row)*U,rw*U,amount*U);
  row+=amount;
 }
 if(first)g.drawImage(rp.img,sx+cx,sy+cy,cw,ch,(x+((PX-cw)>>1))*U,y*U,cw*U,ch*U);
 if(end){box(g,'#997552',x+at-1,y+PX-2,rw+2,1);box(g,'#554038',x+at-1,y+PX-1,rw+2,1);}
 return true;
}
function partition(g,x,y,fx,fy,m,mat){
 if(roomBeam(g,x,y,fx,fy,m))return;
 const q=BEAM[mat.trim]??BEAM.oak,p=WALL[mat.wall]??WALL.lime;
 const n=isPartition(m,fx,fy-1)||isWall(m.tiles[fy-1]?.[fx]);
 const s=isPartition(m,fx,fy+1),w=isPartition(m,fx-1,fy),e=isPartition(m,fx+1,fy);
 const v=Boolean(n||s||(!w&&!e)),h=Boolean(w||e);
 if(v){
  const a=n?0:4,b=s?16:14;
  box(g,q.ink,x+3,y+a,10,b-a);
  box(g,q.shadow,x+4,y+a,8,b-a);
  box(g,p.main,x+5,y+a+1,5,Math.max(1,b-a-3));
  box(g,q.light,x+5,y+a,4,1);
  box(g,p.light,x+5,y+a+1,1,Math.max(1,b-a-3));
  if(!s){box(g,q.main,x+4,y+b-3,8,2);box(g,q.ink,x+3,y+b-1,10);}
 }
 if(h){
  const a=w?0:4,b=e?16:12;
  box(g,q.ink,x+a,y+5,b-a,7);box(g,q.main,x+a,y+6,b-a,4);
  box(g,q.light,x+a,y+6,b-a,1);box(g,q.shadow,x+a,y+10,b-a,1);
 }
}
function edge(g,x,y,m,fx,fy,mat){
 const p=GROUND[floorFallback[mat.floor]??mat.floor]??GROUND.oak,trim=BEAM[mat.trim]??BEAM.oak;
 const south=m.tiles[fy+1]?.[fx],north=m.tiles[fy-1]?.[fx];
 const west=m.tiles[fy]?.[fx-1],east=m.tiles[fy]?.[fx+1];
 if(isWall(north))box(g,p.shadow,x,y,PX,2);
 if(isWall(west))box(g,p.shadow,x,y,1,PX);
 if(isWall(east))box(g,p.shadow,x+15,y,1,PX);
 if(m.room.modular.authored&&(fx===m.room.left||fx===m.room.right)&&fy<m.room.front){
  const u=fx===m.room.left?0:PX-3;
  box(g,trim.ink,x+u,y,3,PX);
  box(g,trim.light,x+u+1,y,1,PX);
 }
 if(isFloor(north)&&modularMaterial(m,fx,fy-1).floor!==mat.floor){
  box(g,trim.ink,x,y,PX,3);box(g,trim.main,x,y+1,PX,1);
 }
 if(isFloor(west)&&modularMaterial(m,fx-1,fy).floor!==mat.floor){
  box(g,trim.ink,x,y,3,PX);box(g,trim.main,x+1,y,1,PX);
 }
 if(!isFloor(south)&&!isWall(south)){
  if(m.room.modular.authored&&fy===m.room.front-1){
   box(g,trim.ink,x,y+PX-4,PX,4);box(g,trim.light,x,y+PX-4,PX,1);box(g,trim.main,x,y+PX-3,PX,2);
  }else{box(g,trim.ink,x,y+15,PX);box(g,trim.main,x,y+14,PX);}
 }
 if(fy===m.room.front){
  box(g,trim.ink,x,y+2,PX,12);box(g,trim.main,x+1,y+3,PX-2,10);
  box(g,trim.light,x+1,y+3,PX-2);box(g,trim.shadow,x+1,y+12,PX-2);
 }
}
const floorDirections=(m,x,y)=>[[-1,0],[1,0],[0,-1],[0,1]].filter(([u,v])=>isFloor(m.tiles[y+v]?.[x+u]));
function outlineWall(g,x,y,mat,dx,dy){
 const tr=BEAM[mat.trim]??BEAM.oak;
 if(dx){sideWall(g,x,y,mat,dx===1);return;}
 const start=dy<0?y:y+10;
 box(g,tr.ink,x,start,PX,6);
 box(g,tr.main,x,start+(dy<0?1:2),PX,2);
 box(g,tr.light,x,start+(dy<0?1:4),PX);
}
function wallSpan(m){
 const segments=[];let active=[];
 for(let x=m.room.left;x<=m.room.right;x++){
  let first=m.room.back;
  while(first<m.room.back+3&&!isWall(m.tiles[first]?.[x]))first++;
  const back=first<m.room.back+3&&isWall(m.tiles[first+1]?.[x])&&
   [first+2,first+3,first+4].some(y=>isFloor(m.tiles[y]?.[x]));
  if(back)active.push([x,first]);
  else if(active.length){segments.push(active);active=[];}
 }
 if(active.length)segments.push(active);
 return segments;
}
function wallPicture(g,x,y,mat,n){
 const q=BEAM[mat.trim]??BEAM.oak;
 box(g,q.shadow,x+2,y+2,14,17);box(g,q.ink,x,y,14,17);
 box(g,q.light,x+1,y+1,12,15);box(g,'#d7c6a5',x+2,y+2,10,13);
 box(g,'#687b70',x+3,y+8,8,4);box(g,'#829075',x+4,y+6,3,6);
 box(g,n%2?'#c19868':'#9d8c83',x+8,y+5,2,2);
 box(g,'#53695d',x+3,y+12,8);box(g,q.main,x+1,y+15,12);
}
function wallWindow(g,x,y,mat,shutter=false){
 const q=BEAM[mat.trim]??BEAM.oak,m=WALL[wallFallback[mat.wall]??mat.wall]??WALL.cream;
 box(g,q.shadow,x+1,y+2,22,25);
 box(g,q.ink,x,y,20,24);box(g,q.main,x+1,y+1,18,22);
 box(g,q.light,x+2,y+2,16,19);box(g,'#465b67',x+4,y+4,12,15);
 box(g,'#738e95',x+5,y+5,10,13);box(g,'#aac1b6',x+5,y+5,10,3);
 box(g,'#d8cba3',x+6,y+5,1,7);box(g,'#c6c6a5',x+12,y+6,2,3);
 box(g,q.ink,x+9,y+3,2,17);box(g,q.main,x+9,y+11,2,2);
 box(g,q.ink,x+3,y+11,14,2);box(g,q.light,x+3,y+11,14);
 box(g,q.ink,x-2,y+21,24,4);box(g,q.light,x-2,y+21,24,1);
 if(shutter){
  for(const a of [-7,20]){
   box(g,m.ink,x+a,y+4,7,17);box(g,m.shadow,x+a+1,y+5,5,14);
   box(g,m.light,x+a+1,y+7,5);box(g,m.main,x+a+1,y+12,5);box(g,m.light,x+a+1,y+16,5);
  }
 }
}
function sconce(g,x,y,mat,dark=false){
 const q=BEAM[mat.trim]??BEAM.oak;
 box(g,q.shadow,x-1,y,9,13);
 box(g,dark?'#a5563a35':'#c69b6135',x-4,y-4,15,20);
 box(g,q.ink,x+2,y+2,3,10);box(g,q.main,x,y+7,7,2);
 box(g,dark?'#9f4f3d':'#ce9156',x+1,y+2,5,6);
 box(g,dark?'#cd7451':'#edb974',x+2,y+2,3,5);
 box(g,dark?'#edb279':'#fff0bb',x+3,y+3,1,3);
}
function finishWalls(g,m,seed){
 const spans=wallSpan(m);
 for(let i=0;i<spans.length;i++){
  const span=spans[i],n=span.length;if(n<2)continue;
  const [col,row]=span[Math.floor(n/2)],x=col*PX,y=row*PX+7,mat=modularMaterial(m,col,row);
  const dark=m.id==='home-resident-celia'&&col<=17;
  const forge=m.id==='home-resident-mateo'&&mat.floor==='slate';
  if(dark)sconce(g,x+4,y+5,mat,true);
  else if(n>=3&&!forge)wallWindow(g,x-2,y,mat,n>=6);
  else wallPicture(g,x+1,y+3,mat,seed+i);
  if(n>=6){
   const [q,v]=span[1],xx=q*PX,yy=v*PX;
   if(q<col-1)wallPicture(g,xx+1,yy+11,mat,seed+i+1);
   const [u,w]=span[n-2];
   if(u>col+1)sconce(g,u*PX+5,w*PX+14,mat);
  }
 }
}
function floorGlow(g,m){
 const lamps=(m.objects??[]).filter(o=>['room-floor-lamp','room-oven'].includes(o.kind));
 for(const o of lamps){
  for(let dy=-1;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){
   const k=Math.abs(dx)+Math.abs(dy);
   if(k>3||!isFloor(m.tiles[o.y+dy]?.[o.x+dx]))continue;
   if(o.opts?.artSprite==='celia-redlamp'){
    const material=modularMaterial(m,o.x+dx,o.y+dy);
    if(material.wall!=='celia-wall-dark')continue;
    const glow=['#f18b6752','#e8786240','#cf624b2d','#b74e3224'],a=(Math.max(0,k-1))*2;
    box(g,glow[k],(o.x+dx)*PX+a,(o.y+dy)*PX,PX-a,PX);
   }else{
    const light=['#ffc68032','#ffbb7721','#ffbc7614','#e9a3630b'];
    box(g,light[k],(o.x+dx)*PX,(o.y+dy)*PX,PX,PX);
   }
  }
 }
}
/** Paint the logical room cell-by-cell. Bitmap regions never scale with a house footprint. */
export function paintResidentModularGround(g,m){
 if(!m?.room?.modular||!Array.isArray(m.tiles))return false;
 const r=m.room,sm=g.imageSmoothingEnabled,w=m.w??40,h=m.h??30,seed=r.modular?.seed??0;
 residentModularRevision(m);
 g.imageSmoothingEnabled=false;
 box(g,r.modular?.voidColor??'#242336',0,0,w*PX,h*PX);
 // An optional one-to-one art plate supplies architecture/lighting only.
 // It is never the collision map, never stretches, and contains no furniture.
 const shell=shellPage(m);
 if(shell?.ready){
  g.drawImage(shell.img,...shell.args);
  paintIndependentGroundProps(g,m,shell.info.bakedFixtures??[]);
  g.imageSmoothingEnabled=sm;return true;
 }

 for(let y=r.back;y<=r.front;y++)for(let x=Math.max(0,r.left-1);x<=Math.min(w-1,r.right+1);x++){
  const k=m.tiles[y]?.[x],mats=modularMaterial(m,x,y),fx=x*PX,fy=y*PX;
  if(isFloor(k)){
   floor(g,fx,fy,x,y,mats,seed);
   if(r.modular.authored&&y<r.modular.corridorStart&&mats.wall==='celia-wall-dark')box(g,'#4830341b',fx,fy,PX,PX);
   edge(g,fx,fy,m,x,y,mats);
  }
  if(isPartition(m,x,y)&&floorDirections(m,x,y).length>1){
   // Flooring continues under interior dividers, not around an outer wall.
   floor(g,fx,fy,x,y,mats,seed);
  }
 }
 for(let y=r.back;y<=r.front;y++)for(let x=Math.max(0,r.left-1);x<=Math.min(w-1,r.right+1);x++){
  if(!isWall(m.tiles[y]?.[x]))continue;
  const mats=modularMaterial(m,x,y),fx=x*PX,fy=y*PX;
  if(y<r.back+3){
   backWall(g,fx,fy,x,y,m,mats,hash(x,y,seed));
   if(r.modular.authored){
    if(x===r.left||x===r.right){
     const u=x===r.left?0:PX-3,trim=BEAM[mats.trim]??BEAM.oak;
     box(g,trim.ink,fx+u,fy,3,PX);box(g,trim.light,fx+u+1,fy,1,PX);
    }
    roomBeam(g,fx,fy,x,y,m);
   }
  }
  else if(x<r.left||x>r.right)sideWall(g,fx,fy,mats,x<r.left);
  else{
   const dirs=floorDirections(m,x,y);
   if(dirs.length===1)outlineWall(g,fx,fy,mats,...dirs[0]);
   else if(dirs.length>1)partition(g,fx,fy,x,y,m,mats);
  }
 }
 floorGlow(g,m);
 if(!r.modular.authored)finishWalls(g,m,seed);
 paintIndependentGroundProps(g,m);
 g.imageSmoothingEnabled=sm;return true;
}
const isModular=o=>Boolean(o?.artModular||o?.modular);
export const isModularGroundProp=o=>isModular(o?.opts)&&(o?.opts?.artPlane==='ground'||
 o?.opts?.artGround===true||o.kind?.startsWith('room-rug-')||(o?.opts?.artSprite||'').startsWith('rug-'));
function fallbackRug(g,k,x,y){
 const blue=k.includes('blue'),p=blue?['#405161','#5a7685','#88a1a1','#b1b8a7']:['#6d493f','#98614c','#c68e65','#dfb985'];
 const xx=x/U-6,yy=y/U-8;
 box(g,p[0],xx+2,yy,24,18);box(g,p[0],xx,yy+2,28,14);
 box(g,p[2],xx+2,yy+2,24,14);box(g,p[1],xx+4,yy+4,20,10);
 for(let i=5;i<24;i+=4){
  box(g,p[3],xx+i,yy+3,2);box(g,p[3],xx+i,yy+14,2);
 }
 box(g,p[2],xx+12,yy+7,4,4);box(g,p[3],xx+13,yy+8,2,2);
 return true;
}
export function residentModularSpriteDrawArgs(rect,x,y,dx=0,dy=0){
 const [,sx,sy,w,h,fx=Math.floor(w/2),fy=h]=rect??[];
 if(![sx,sy,w,h,fx,fy].every(Number.isInteger)||w<1||h<1||w>128||h>128||fx<0||fx>w||fy<0||fy>h)return null;
 return [sx,sy,w,h,x+(8-fx+Math.round(dx))*U,y+(13-fy+Math.round(dy))*U,w*U,h*U];
}
export function paintResidentModularProp(g,k,x,y,o={}){
 if(!k.startsWith('room-')||!isModular(o))return false;
 const id=typeof o.artSprite==='string'?o.artSprite:typeof o.sprite==='string'?o.sprite:k.slice(5);
 const keys=[o.theme?`${o.theme}:${id}`:null,id,o.artFallback],seed=o.seed??0;
 const alternative=lookup(modularRefinedProps,keys,seed),normal=lookup(modularProps,keys,seed);
 for(const r of [alternative,normal])if(r){
  const rp=page(r[0]),a=residentModularSpriteDrawArgs(r,x,y,o.artDx??0,o.artDy??0);
  if(!rp?.ready||!a||a[0]<0||a[1]<0||a[0]+a[2]>rp.img.naturalWidth||a[1]+a[3]>rp.img.naturalHeight)continue;
  const sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;
  g.drawImage(rp.img,...a);g.imageSmoothingEnabled=sm;return true;
 }
 return id.startsWith('rug-')?fallbackRug(g,id,x,y):false;
}
