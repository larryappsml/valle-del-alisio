import {RETAINING_PILOT_ROW,RETAINING_HEIGHT,retainingRuns,drawRetainingFace} from './villa-retaining.mjs';
import {strata} from './riscos-arte.mjs';
import {portals} from './portales-rects.mjs';
let art;
if(typeof window!=='undefined'&&typeof Image==='function'){
 art=new Image();art.src=new URL('./assets/portales-042.png',import.meta.url).href;
 try{await art.decode()}catch{art=null}
}
const bands=new Map();
function band(n){
 if(!bands.has(n)){
  const c=document.createElement('canvas');c.width=512;c.height=40;
  c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(strata[n]),512,40),0,0);
  bands.set(n,c);
 }
 return bands.get(n);
}
const retainingFaces=new Map();
function pilotFace(g,run,y,n,season,stairs){
 const key=[run.start,run.end,season].join('/');
 const x=run.start*16,top=(y+1)*16-RETAINING_HEIGHT-5;
 if(!retainingFaces.has(key)){
  const c=document.createElement('canvas');
  c.width=(run.end-run.start)*16;c.height=RETAINING_HEIGHT+16;
  const layer=c.getContext('2d');layer.imageSmoothingEnabled=false;
  layer.translate(-x,-top);
  drawRetainingFace(layer,run,y,band(n),season,stairs);
  retainingFaces.set(key,c);
 }
 g.drawImage(retainingFaces.get(key),x,top);
}
function sprite(g,key,x,y){
 const r=portals[key];g.drawImage(art,...r,x,y-r[3],r[2],r[3]);
}
export function arch(g,{id,x,y}){
 if(!art)return;
 if(!['puerta','arco'].includes(id)){
  const a=x*16+8,b=y*16+16;
  g.save();g.scale(2,2);
  g.fillStyle='#37203245';g.fillRect(a-13,b-3,24,5);
  sprite(g,id,a-Math.floor(portals[id][2]/2),b);
  g.restore();return;
 }
 const [u,v,w,h]=portals[id],a=x*16+8,b=y*16+16;
 // Keep the five walkable tiles clear between the jambs.
 const end=id==='puerta'?40:36;
 g.save();g.scale(2,2);
 g.drawImage(art,u,v,end,h,a-40-end,b-h,end,h);
 g.drawImage(art,u+end,v,w-2*end,h,a-40,b-h,80,h);
 g.drawImage(art,u+w-end,v,end,h,a+40,b-h,end,h);
 g.restore();
}
function fence(g,x,y,w,h){
 for(const b of [y,y+h]){
  for(let i=0;i<w;i+=32){
   if(Math.abs(i+16-w/2)<25||w===256&&i>=160&&i<224)continue;
   g.drawImage(art,...portals.cerca,x+i,b-14,Math.min(w-i,32),17);
  }
 }
 for(const a of [x,x+w]){
  for(let j=0;j<h;j+=16){
   if(Math.abs(j+8-h/2)<21)continue;
   g.fillStyle='#653725';g.fillRect(a-2,y+j-8,4,16);
   g.fillStyle='#c08343';g.fillRect(a-1,y+j-8,2,16);
   sprite(g,'poste',a-3,y+j+2);
  }
  sprite(g,'poste',a-3,y+h+2);
 }
}
const gardens=[['puerta',48,118],['arco',82,118]];
for(const [id,pts] of Object.entries({
 palmera:[[14,59],[29,56],[32,57],[43,55],[64,55],[77,56],[94,57],[106,64],[11,77],[29,76],[56,76],[80,76],[102,76],[32,101],[61,98],[102,110],[12,114],[37,115],[91,113],[106,116],[16,139],[95,143]],
 rosal:[[20,58],[67,56],[97,57],[51,76],[78,76],[35,103],[56,98],[59,109],[91,115],[25,116]],
 romero:[[18,58],[34,57],[42,56],[79,57],[103,66],[27,76],[53,77],[81,77],[31,102],[61,99],[58,110],[103,111],[36,116],[108,116]],
 lavanda:[[16,59],[33,58],[68,57],[25,75],[50,77],[82,76],[33,102],[57,99],[59,110],[107,117],[93,114],[102,112]],
 luz:[[28,69],[36,69],[57,69],[65,69],[83,69],[91,69],[34,91],[42,91],[39,102],[72,102],[80,102],[42,115],[54,115],[76,115],[88,115]]
}))for(const [x,y] of pts)gardens.push([id,x,y]);
export const levels=[[11,72,93,3,40],[10,94,50,3,33],[35,105,66,3,36],[13,118,86,1,45],[119,36,70,1,39],[207,48,70,1,34]];
export function terraces(g,{left,right,top,bottom},stack,get,occupied=()=>false,season='spring'){
 if(!art)return;
 g.save();g.scale(2,2);g.imageSmoothingEnabled=false;
 for(const [x,y,w,n,height] of levels){
  if(y<top-1||y>bottom+4||x>right||x+w<left)continue;
  const foot=(y+1)*16;
  if(y===RETAINING_PILOT_ROW){
   const runs=retainingRuns(x,y,w,get);
   for(const [i,run] of runs.entries()){
    if(run.end<left||run.start>right)continue;
    const a=run.start*16,width=(run.end-run.start)*16;
    if(run.ground==='rock'){
     pilotFace(g,run,y,n,season,{
      left:runs[i-1]?.ground==='stair',right:runs[i+1]?.ground==='stair'
     });
    }else if(run.ground==='stair'){
     g.drawImage(art,...portals.gradas,a,foot-RETAINING_HEIGHT+3,width,RETAINING_HEIGHT-2);
    }
   }
   continue;
  }
  for(let i=x;i<x+w;){
   const start=i,k=get(i,y)?.ground;
   while(i<x+w&&get(i,y)?.ground===k)i++;
   if(i<left||start>right)continue;
   const a=start*16,width=(i-start)*16;
   if(k==='rock'){
    g.fillStyle='#301d3938';g.fillRect(a,foot,width,3);
    g.fillStyle='#301d391a';g.fillRect(a+2,foot+3,width-4,4);
    for(let j=0;j<width;){
     const u=(a+j+13*y)%512,len=Math.min(width-j,512-u);
     g.drawImage(band(n),u,0,len,40,a+j,foot-height,len,height);
     j+=len;
    }
   }else if(k==='stair'||k==='pave'&&width<=80){
    g.drawImage(art,...portals.gradas,a,foot-height-2,width,height+4);
   }
  }
 }
 for(const [id,x,y] of gardens){
  if(x>=left-6&&x<=right+6&&y>=top-1&&y<=bottom+8&&
     (id==='puerta'||id==='arco'||!occupied(x,y)&&!['bridge','stair','rock','water'].includes(get(x,y)?.ground)))stack.push({kind:'piece',type:'portal',id,x,y});
 }
 if(right>=220&&left<=241&&top<=43&&bottom>=17){
  fence(g,224*16,27*16,256,240);
  fence(g,221*16,19*16,144,80);
 }
 g.restore();
}
