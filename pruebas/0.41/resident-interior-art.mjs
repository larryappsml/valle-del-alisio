/** Art for private homes only. Floor, actors and notes stay on the playable 16px grid. */
import {ART_UNITS_PER_PIXEL as U, ART_UNITS_PER_TILE as T} from './pixel-grid.mjs';
import {interiorArtFrames} from './resident-interior-art-data.mjs';

export const INTERIOR_FRAME_WIDTH=224;
export const INTERIOR_FRAME_HEIGHT=176;
const ATLAS_W=INTERIOR_FRAME_WIDTH*4,ATLAS_H=INTERIOR_FRAME_HEIGHT*3;
const pages=new Map();
const clamp=(v,n,m)=>Math.min(m,Math.max(n,v));
const pageFor=id=>{
 const f=interiorArtFrames[id];
 if(!f||typeof Image==='undefined')return null;
 const n=f[0];
 if(!pages.has(n)){
  const img=new Image();
  img.decoding='async';
  img.src=new URL('./assets/resident-interiors-'+n+'.png?v=0416',import.meta.url).href;
  pages.set(n,img);
 }
 return pages.get(n);
};
export const hasResidentInteriorArt=id=>Object.hasOwn(interiorArtFrames,id);
export function residentInteriorRevision(id){
 const img=pageFor(id);
 return +(img?.complete&&img.naturalWidth===ATLAS_W&&img.naturalHeight===ATLAS_H||false);
}
const CORE_WIDTH=9*T,CORE_DEPTH=9*T;
const materials=new Map();
export function residentInteriorGeometry(room,face){
 if(!room||!face)return null;
 const [page,sx,sy,ex=112,edge=168]=face;
 const doorX=clamp(Math.round(ex),60,164),doorY=clamp(Math.round(edge),148,173);
 const left=room.left*T,top=room.back*T,right=(room.right+1)*T,bottom=room.front*T,cx=20.5*T;
 const coreLeft=Math.max(left,cx-CORE_WIDTH/2),coreRight=Math.min(right,cx+CORE_WIDTH/2);
 const coreBottom=Math.min(bottom,top+CORE_DEPTH);
 return {page,sx,sy,left,top,right,bottom,cx,doorX,doorY,coreLeft,coreRight,coreBottom};
}
function pigment(color,amt){
 return '#'+color.map(v=>clamp(v+amt,0,255).toString(16).padStart(2,'0')).join('');
}
function texture(id,img,{sx,sy,doorX,doorY}){
 if(materials.has(id))return materials.get(id);
 let floor=[119,94,71],wall=[151,133,103];
 try{
  const c=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(224,176):document.createElement('canvas');
  c.width=224;c.height=176;
  const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,sx,sy,224,176,0,0,224,176);
  const a=g.getImageData(0,0,224,176).data;
  function collect(points,alt){
   const colors=points.map(([x,y])=>4*(x+y*224)).filter(p=>a[p+3]>230).map(p=>[a[p],a[p+1],a[p+2]]);
   return colors.length>2?[0,1,2].map(n=>colors.map(v=>v[n]).sort((a,b)=>a-b)[Math.floor(colors.length/2)]):alt;
  }
  floor=collect(Array.from({length:13},(_,i)=>[doorX-18+i*3,doorY-12+(i%3)*2]),floor);
  wall=collect(Array.from({length:11},(_,i)=>[30+i*15,20+(i%4)*4]),wall);
 }catch{}
 const style={floor,wall};
 materials.set(id,style);
 return style;
}
const drawRect=(g,color,x,y,w,h)=>{
 if(w<=0||h<=0)return;
 g.fillStyle=color;g.fillRect(x,y,w,h);
};
function floorboards(g,mat,x,y,w,h,tile=false){
 if(w<=0||h<=0)return;
 const step=tile?T/2:10,size=tile?T/2:42;
 const colors=[-9,3,7,-4,0,11,-7].map(n=>pigment(mat,n));
 drawRect(g,colors[4],x,y,w,h);
 for(let row=0;row*step<h;row++){
  const yy=y+row*step,eh=Math.min(step,y+h-yy);
  for(let col=-1;col<Math.ceil(w/size);col++){
   const ox=col*size+(tile?0:(row%3)*14),a=Math.max(0,ox),b=Math.min(w,ox+size);
   if(b<=a)continue;
   const shade=(row*31+(col+2)*13+w)%7;
   drawRect(g,colors[shade],x+a,yy,b-a,eh);
   drawRect(g,colors[(shade+3)%7],x+a,yy,b-a,2);
   if(a>0)drawRect(g,colors[0],x+a,yy,2,eh);
   if(!tile&&b-a>22&&eh>6)drawRect(g,colors[(shade+2)%7],x+a+8+(row%3)*2,yy+4,10,2);
  }
  drawRect(g,pigment(mat,-20),x,yy+eh-2,w,2);
 }
}
function tileMoulding(g,mat,x,y,w){
 for(let j=0;j<w;j+=T/2){
  drawRect(g,pigment(mat,10+((j/T*2)%3)*6),x+j,y,Math.min(w-j,T/2)-2,10);
  drawRect(g,pigment(mat,-21),x+j,y+8,Math.min(w-j,T/2)-2,2);
 }
}
function bayWindow(g,room,style,x,y,w,sign){
 const wc=2*Math.round((x+w/2)/2),mode=room.decor?.window??'curtain';
 const st=pigment(style.floor,-51),mid=pigment(style.floor,-6),hi=pigment(style.floor,32);
 if(w<52){
  drawRect(g,st,wc-9,y,18,24);drawRect(g,hi,wc-7,y+2,14,20);
  drawRect(g,pigment(style.wall,20),wc-5,y+4,10,16);
  drawRect(g,mid,wc-2,y+7,4,8);return;
 }
 if(sign<0){
  // Fitted shelves and framed study pieces give the rear bay a purpose.
  const cards=w>=100?3:2,span=cards*20;
  for(let i=0;i<cards;i++){
   const u=wc-span/2+i*20,v=y+(i%2)*4;
   drawRect(g,st,u,v,16,20);drawRect(g,mid,u+2,v+2,12,16);
   drawRect(g,i%2===0?'#cbc6a1':'#a7b3a5',u+4,v+4,8,12);
   drawRect(g,i%2===0?'#7b8065':'#687885',u+6,v+9,4,4);
  }
  drawRect(g,st,wc-span/2-4,y+30,span+8,6);
  drawRect(g,hi,wc-span/2-4,y+30,span+8,2);
  return;
 }
 const pane=mode==='port'?'#799ca7':mode==='green'?'#8aab99':'#b6b396';
 const wide=w>=100?42:34,half=wide/2;
 drawRect(g,st,wc-half-4,y-4,wide+8,35);
 drawRect(g,hi,wc-half-2,y-2,wide+4,30);
 drawRect(g,mid,wc-half,y,wide,28);
 drawRect(g,pane,wc-half+4,y+4,wide-8,20);
 drawRect(g,'#d7cba8',wc-half+4,y+5,wide-8,2);
 drawRect(g,mid,wc-2,y+2,4,22);
 drawRect(g,mid,wc-half+2,y+13,wide-4,2);
 drawRect(g,st,wc-half-6,y+28,wide+12,4);
}
function bayRug(g,room,style,x,y,w,h,sign){
 if(w<30||h<18)return;
 const e=room.decor?.wall==='tile'?[89,125,124]:room.decor?.wall==='brick'?[121,93,76]:[110,104,75];
 const col=sign>0?[e[0]+3,e[1]+13,e[2]+10]:e;
 drawRect(g,pigment(style.floor,-25),x,y+2,w,h);
 drawRect(g,pigment(col,-18),x+2,y,w-4,h);
 drawRect(g,pigment(col,6),x+4,y+2,w-8,h-4);
 drawRect(g,pigment(col,-7),x+8,y+6,w-16,h-12);
 for(let i=10;i<w-10;i+=8){
  drawRect(g,pigment(col,28),x+i,y+4,4,2);
  drawRect(g,pigment(col,28),x+i,y+h-6,4,2);
 }
 let p=0;
 for(let i=12;i<w-12;i+=8){
  drawRect(g,pigment(col,12),x+i,y+h/2-2+(p%2)*2,4,2);
  p++;
 }
}
function annex(g,d,style,side,room){
 const {left,right,top,bottom,coreLeft,coreRight}=d;
 const x=side<0?left:coreRight,w=side<0?coreLeft-left:right-coreRight;
 if(w<=0)return;
 const topFloor=top+3*T,dark=pigment(style.floor,-46),light=pigment(style.floor,22);
 // Preserve a separate shape, with a rear wall, pilasters, a threshold and
 // a continuous walkable opening to the original room below the pilasters.
 drawRect(g,dark,x,top+8,w,bottom-top-8);
 drawRect(g,pigment(style.wall,9),x+6,top+14,w-12,3*T-20);
 drawRect(g,pigment(style.wall,-22),x+6,top+52,w-12,3*T-58);
 // Limewash grain and irregular lower brick courses are painted at native scale.
 for(let i=0;i<Math.floor(w*1.6);i++){
  const u=x+8+((i*37+7)%(w-16)),v=top+17+((i*19+6)%67);
  drawRect(g,pigment(style.wall,(v<top+52?9:-22)+(i%2===0?7:-6)),u,v,2+(i%3===0?2:0),2);
 }
 for(let q=x+10;q<x+w-10;q+=28)drawRect(g,pigment(style.wall,-28),q,top+53,2,16);
 bayWindow(g,room,style,x,top+22,w,side);
 tileMoulding(g,style.wall,x+6,top+3*T-26,w-12);
 drawRect(g,light,x+4,topFloor-8,w-8,4);
 floorboards(g,style.floor,x+4,topFloor,w-8,bottom-topFloor-8,room.decor?.wall==='tile');
 const rw=Math.min(w-22,w>=100?70:40),ry=topFloor+(side<0?86:104);
 bayRug(g,room,style,x+(w-rw)/2,ry,rw,Math.min(34,bottom-12-ry),side);
 // Span the real opening all the way to the core – no decorative false walls.
 drawRect(g,pigment(style.floor,-12),side<0?coreLeft-6:coreRight-2,topFloor+T/2,8,bottom-topFloor-T/2-8);
 const posts=[x,x+w-8];
 for(const post of posts){
  drawRect(g,dark,post,top+6,8,3*T+10);
  drawRect(g,light,post+2,top+10,2,3*T+2);
 }
 drawRect(g,dark,x,bottom-8,w,8);
 drawRect(g,light,x,bottom-8,w,2);
}
export function drawResidentInteriorArt(g,id,room){
 if(!residentInteriorRevision(id))return false;
 const d=residentInteriorGeometry(room,interiorArtFrames[id]);
 const {sx,sy,left,top,right,bottom,cx,doorX,doorY,coreLeft,coreRight,coreBottom}=d;
 const img=pageFor(id),sm=g.imageSmoothingEnabled,w=INTERIOR_FRAME_WIDTH,h=INTERIOR_FRAME_HEIGHT;
 g.imageSmoothingEnabled=false;
 drawRect(g,'#242336',0,0,T*40,T*30);
 const broad=coreLeft!==left||coreRight!==right,deep=coreBottom!==bottom;
 const style=broad||deep?texture(id,img,d):null;
 if(deep){
  // The added depth is usable entry space. Split the old image before its
  // front trim, so a former front wall never shows across the new floor.
  const floorFrom=coreBottom-10;
  floorboards(g,style.floor,left,floorFrom,right-left,bottom-floorFrom,
    room.decor?.wall==='tile');
 }
 if(broad){annex(g,d,style,-1,room);annex(g,d,style,1,room);}
 const trim=deep?6:0,mainH=Math.round((coreBottom-top)*(doorY-trim)/doorY/2)*2;
 const mid=3*T+T/2,split=Math.ceil((coreBottom-top>mid?mid:coreBottom-top)*doorY/(coreBottom-top));
 const splitHeight=Math.min(mainH,Math.round((coreBottom-top)*split/doorY/2)*2);
 // Source furniture always uses a compact footprint. Only bare flooring and
 // side bays change dimensions when a building gains usable space.
 if(!broad){
  g.drawImage(img,sx,sy,doorX,doorY-trim,coreLeft,top,cx-coreLeft,mainH);
  g.drawImage(img,sx+doorX,sy,w-doorX,doorY-trim,cx,top,coreRight-cx,mainH);
 }else{
  g.drawImage(img,sx,sy,doorX,split,coreLeft,top,cx-coreLeft,splitHeight);
  g.drawImage(img,sx+doorX,sy,w-doorX,split,cx,top,coreRight-cx,splitHeight);
  // Remove only the two outer wall rails from the lower bands. A real open
  // walkway connects the wings rather than painting a wall on a passable tile.
  const joinL=coreLeft+6,joinR=coreRight-6,body=doorY-trim-split,dy=mainH-splitHeight;
  if(body>0&&dy>0){
   g.drawImage(img,sx+4,sy+split,doorX-4,body,joinL,top+splitHeight,cx-joinL,dy);
   g.drawImage(img,sx+doorX,sy+split,w-doorX-4,body,cx,top+splitHeight,joinR-cx,dy);
   floorboards(g,style.floor,coreLeft-4,top+splitHeight,joinL-coreLeft+4,dy);
   floorboards(g,style.floor,joinR,top+splitHeight,coreRight-joinR+4,dy);
  }
 }
 if(deep){
  const dark=pigment(style.floor,-43),trimColor=pigment(style.floor,21);
  for(const [x,w] of [[left,cx-T/2-left],[cx+T/2,right-cx-T/2]]){
   drawRect(g,dark,x,bottom-8,w,8);drawRect(g,trimColor,x,bottom-8,w,2);
  }
 }
 const threshold=clamp(Math.round(w/14),12,18);
 g.drawImage(img,sx+doorX-threshold,sy+doorY,2*threshold,h-doorY,cx-T/2,bottom,T,T/2);
 drawRect(g,'#3c2c2d',cx-T/2,bottom+T/2,T,U*3);
 drawRect(g,'#84634c',cx-T/2+U,bottom+T/2,T-U*2,U);
 g.imageSmoothingEnabled=sm;
 return true;
}

/** Source-art pixel locations, where the original room notes are now found.
 * Map them with the same door-anchored transform as the painted furniture. */
const spots=Object.freeze({
 celia:[[91,93],[144,80]],nora:[[199,102],[153,93]],
 mateo:[[164,119],[65,82]],ines:[[159,94],[117,94]],
 vera:[[188,122],[87,93]],adrian:[[41,144],[153,84]],
 bruno:[[195,141],[109,96]],gabriel:[[63,85],[176,94]],
 hugo:[[175,134],[132,96]],samuel:[[127,96],[43,94]],
 elisa:[[188,153],[103,91]],nicolas:[[35,144],[193,109]],
 marina:[[38,83],[183,90]],leonardo:[[157,91],[44,139]],
 olivia:[[29,147],[143,94]],hector:[[63,93],[133,93]],
 valentina:[[40,99],[128,93]],tomas:[[61,94],[61,147]],
 ulises:[[65,90],[145,96]],aitana:[[137,82],[64,84]],
 erik:[[174,88],[106,95]],gael:[[102,99],[151,95]],
 esteban:[[129,97],[186,92]],amalia:[[113,97],[46,89]],
 iris:[[29,116],[163,89],[106,101]],
 elias:[[112,96],[70,92]],lia:[[45,91],[109,101]],
 ismael:[[103,88],[159,89]],rodrigo:[[57,86],[161,94]],
 mia:[[154,95],[93,92]],baltasar:[[109,96],[48,91]],
 alex:[[34,134],[49,92]],candela:[[110,95],[33,132]],
 noa:[[109,93],[33,133]],felix:[[38,91],[145,92]],
 silvana:[[63,88],[101,95]],leandro:[[57,94],[148,100]],
 abril:[[109,84],[47,89]],sira:[[41,98],[132,98]],
 lucia:[[30,100],[150,97],[114,83],[191,137]],
 alba:[[45,98],[131,97]],clara:[[119,100],[36,148]],
 bruna:[[44,94],[129,94]],dario:[[124,94],[30,91]],
});
// The floor-contact area of major furniture in the 224×176 originals.
// Upper/front decorations are omitted; arm and head pixels may overlap props.
const furniture=Object.freeze({
 celia:[[187,80,209,111],[25,84,66,95]],nora:[[161,91,205,109],[22,80,47,94]],
 mateo:[[154,105,174,128],[11,82,43,117]],ines:[[56,81,163,91],[180,124,208,156]],
 vera:[[32,76,184,86],[179,115,208,153]],adrian:[[22,103,58,143],[92,73,170,87]],
 bruno:[[56,79,158,92],[181,124,209,148]],gabriel:[[181,116,209,154],[134,77,204,95]],
 hugo:[[33,74,107,93],[155,104,197,135]],samuel:[[119,75,144,93],[22,67,70,97]],
 elisa:[[87,75,136,102],[177,132,205,151]],nicolas:[[15,114,42,158],[177,78,207,105]],
 marina:[[185,131,208,158],[25,70,48,90]],leonardo:[[21,106,42,141],[179,121,209,156]],
 olivia:[[182,90,207,119],[20,107,45,144]],hector:[[180,93,207,125],[16,121,39,153]],
 valentina:[[182,90,209,128],[21,109,49,133]],tomas:[[164,134,206,155],[30,71,179,93]],
 ulises:[[181,90,207,122],[34,77,167,90]],aitana:[[178,85,207,118],[16,92,42,141]],
 erik:[[181,80,208,111],[81,76,140,96]],gael:[[15,128,45,154],[103,81,152,99]],
 esteban:[[184,94,209,127],[117,76,162,94]],amalia:[[178,88,209,119],[28,71,63,90]],
 iris:[[17,89,47,115],[124,78,165,94]],elias:[[181,84,209,109],[80,78,150,99]],
 lia:[[181,99,209,128],[81,81,148,103]],ismael:[[182,128,209,155],[98,77,155,94]],
 rodrigo:[[185,128,206,151],[137,76,196,93]],mia:[[184,130,206,154],[155,81,205,97]],
 baltasar:[[182,86,208,114],[80,74,146,93]],alex:[[185,127,207,152],[17,108,49,138]],
 candela:[[174,117,199,146],[84,83,133,98]],noa:[[181,108,206,135],[71,79,143,96]],
 felix:[[179,93,203,123],[108,76,160,91]],silvana:[[182,126,207,153],[79,76,132,93]],
 leandro:[[180,90,207,122],[120,78,167,93]],abril:[[184,99,206,128],[146,75,198,92]],
 sira:[[183,93,207,119],[117,76,153,95]],lucia:[[162,150,201,158],[84,80,150,97]],
 alba:[[179,100,204,130],[79,77,147,94]],clara:[[183,99,209,124],[87,78,148,93]],
 bruna:[[183,94,207,121],[78,76,150,92]],dario:[[182,100,208,127],[85,78,146,97]],
});
const bayProps=Object.freeze({
 celia:['exhibit','drafting','cabinet','chair'],nora:['drafting','exhibit','chair'],
 ines:['breadrack','scales','teaset','cabinet'],vera:['nursery','seedbin','plant'],
 adrian:['archives','drafting','cabinet','chair'],bruno:['teaset','cask','chair'],
 gabriel:['scales','cabinet','book','plant'],samuel:['wares','drafting','chair','cabinet'],
 marina:['toolrack','lumber','crate','chair'],leonardo:['breadrack','scales','crate'],
 olivia:['cask','wares','teaset','chair'],hector:['seedbin','seedrack','plant'],
 valentina:['honeyjars','hive','wares'],esteban:['lantern','chart','cabinet'],
 amalia:['teaset','wares','plant'],iris:['chair','cabinet','teaset'],
 elias:['lumber','drafting','crate'],rodrigo:['net','rope','cabinet','cask'],
 mia:['wares','scales','cask','crate'],candela:['breadrack','teaset','wares'],
 noa:['chart','drafting','cabinet','book'],felix:['exhibit','rope','cask'],
 abril:['rope','chart','cabinet'],lucia:['breadrack','basket','teaset'],
 alba:['nursery','seedbin','plant'],clara:['archives','drafting','chair','book'],
 bruna:['honeyjars','wares','plant'],dario:['lumber','toolrack','chair','drafting'],
 nicolas:['toolrack','workbench','crate'],
});
const aliases={'home-limonero':'lucia','home-alba':'alba','home-loma':'clara','home-mirador':'bruna','home-patio':'dario'};
const drySteps=[[0,1],[1,0],[0,-1],[-1,0]];
function sourceTile(m,px,py){
 const g=residentInteriorGeometry(m.room,interiorArtFrames[m.id]);
 const x=px<g.doorX?g.coreLeft+(px/g.doorX)*(g.cx-g.coreLeft):g.cx+(px-g.doorX)/(224-g.doorX)*(g.coreRight-g.cx);
 return [Math.floor(x/T),Math.floor((g.top+(py/g.doorY)*(g.coreBottom-g.top))/T)];
}
export function applyResidentInteriorArtLayout(m){
 if(!m||!hasResidentInteriorArt(m.id))return m;
 const {left,right,front,back}=m.room, entry=20, first=back+3, extraSpace=right-left+1-9;
 const notes=m.objects.filter(o=>o.action==='interior-note');
 const base=m.residentBase||m.id,person=aliases[base]??base.slice(14),upper=(m.residentFloor||1)>1;
 const artPoints=upper?[]:(spots[person]??[]);
 const areas=[];
 const actor=m.objects.find(o=>o.npc);
 function openNeighbor(x,y,areas){
  return drySteps.some(([dx,dy])=>m.tiles[y+dy]?.[x+dx]==='woodFloor' &&
   !areas.some(([u,v])=>u===x+dx&&v===y+dy));
 }
 for(let i=0;i<notes.length;i++){
  const p=notes[i],v=upper?[p.x,p.y]:sourceTile(m,...(artPoints[i]??[i%2===0?44:181,91]));
  const x0=clamp(v[0],left,right),y0=clamp(v[1],first,front-2);
  const candidates=[[x0,y0],[x0,y0+1],[x0+(x0<entry?1:-1),y0],[x0,y0-1]];
  const [x,y]=candidates.find(([x,y])=>x>=left&&x<=right&&y>=first&&y<=front-2&&
   !(x===actor?.x&&y===actor?.y)&&!areas.some(([u,v])=>u===x&&v===y)&&openNeighbor(x,y,areas))??[x0,y0];
  Object.assign(p,{x,y,solid:true,opts:{...p.opts,artNote:true}});
  areas.push([x,y]);
 }
 for(const o of m.objects){
  if(!o.kind?.startsWith('room-')||o.action)continue;
  o.solid=false;
 }
 // Built-in beds, cabinets and pots occupy side strips in the painted rooms.
 // Do not fill the bottom threshold or remove the open central circulation lane.
 for(let y=first;y<=front-2;y++)for(const x of [left,right]){
  if((actor?.x===x&&actor?.y===y)||areas.some(([u,v])=>u===x&&v===y))continue;
  if(extraSpace>0&&y>first)m.tiles[y][x]='woodFloor';
  else m.tiles[y][x]='wall';
  if(areas.some(([u,v])=>!openNeighbor(u,v,areas)))m.tiles[y][x]='woodFloor';
 }
 // Allow every original examiner and the actor to be reached around the furniture.
 // Reserve real floor-touch areas without blocking the entrance or a single route.
 function connected(){
  const todo=[[20,19]], seen=new Set(['20,19']);
  for(const [x,y] of todo)for(const [dx,dy] of drySteps){
   const u=x+dx,v=y+dy,k=u+','+v;
   if(seen.has(k)||m.tiles[v]?.[u]!=='woodFloor'||areas.some(([a,b])=>a===u&&b===v))continue;
   seen.add(k);todo.push([u,v]);
  }
  return seen.has('20,20')&&(!actor||seen.has(actor.x+','+actor.y))&&
   areas.every(([x,y])=>drySteps.some(([dx,dy])=>seen.has((x+dx)+','+(y+dy))));
 }
 for(const [a,b,c,d] of (upper?[]:(furniture[person]??[]))){
  const [x0,y0]=sourceTile(m,a,b),[x1,y1]=sourceTile(m,c,d);
  for(let y=Math.max(first,y0);y<=Math.min(front-2,y1);y++)for(let x=x0;x<=x1;x++){
   if(m.tiles[y]?.[x]!=='woodFloor'||x===entry&&y>=front-3||
    actor?.x===x&&actor?.y===y||areas.some(([u,v])=>u===x&&v===y))continue;
   m.tiles[y][x]='wall';
   if(!connected())m.tiles[y][x]='woodFloor';
  }
 }
 if(extraSpace>=2){
  const theme=m.room.decor?.palette||base;
  const kinds=(bayProps[person]??['cabinet','chair','plant']).slice();
  if(upper)kinds.push(...kinds.splice(0,Math.min(kinds.length-1,m.residentFloor-1)));
  const pad=extraSpace===2?0:1;
  const points=[[left+pad,first+(pad?0:1)],[right-pad,first+(pad?1:2)],[left+pad,front-3],[right-pad,front-4]];
  const limit=extraSpace>=6?4:extraSpace>=4?3:2;
  for(let i=0;i<Math.min(limit,kinds.length);i++){
   const [x,y]=points[i];
   if(x>=16&&x<=24||m.tiles[y]?.[x]!=='woodFloor'||m.objects.some(o=>(o.solid||o.npc||o.action)&&o.x===x&&o.y===y))continue;
   m.tiles[y][x]='wall';
   if(!connected()){m.tiles[y][x]='woodFloor';continue;}
   m.objects.push({id:m.id+'-annex-'+i,kind:'room-'+kinds[i],x,y,solid:true,
    opts:{artAnnex:true,variant:theme,seed:(x+3)*371+(y+5)*97+i}});
  }
 }
 return m;
}

export function paintResidentInteriorNote(g,x,y){
 // A small annotation mark, not a second copy of the furniture.
 const cx=x+T/2,cy=y+T-5*U;
 g.fillStyle='#48323b';g.fillRect(cx-3*U,cy-U,7*U,3*U);g.fillRect(cx-2*U,cy-2*U,5*U,5*U);
 g.fillStyle='#f0da9a';g.fillRect(cx-U,cy-2*U,3*U,5*U);g.fillRect(cx-2*U,cy-U,5*U,3*U);
 g.fillStyle='#8c6956';g.fillRect(cx,cy-U,U,3*U);
 return true;
}
