/** The Alisio farmer, drawn in world pixels around the original foot pivot.
 *  Existing 16-frame keys drive the rig, and the original tool-end anchors
 *  still position water, fishing line and impact effects.
 */
import {anchors} from './anchors.mjs';
const poses=new Map(),W=116,H=92,OX=58,OY=77;
const P={
 navy:'#374457',shade:'#514056',hairDark:'#4c3441',hair:'#783e35',hairLight:'#ac6444',
 faceShade:'#aa675f',skin:'#e6a783',skinLight:'#ffd4a2',blush:'#d27d71',
 hatShade:'#8f5b50',straw:'#ba8553',hat:'#e4b574',hatLight:'#f8d697',
 jacketShade:'#255754',jacket:'#388778',linen:'#65af91',light:'#a1c5a1',
 red:'#a44852',scarf:'#dc765f',scarfLight:'#f4a478',
 denim:'#445970',denimLight:'#637e88',boot:'#5b464d',leather:'#97624f',
 canvas:'#b48258',strap:'#775344',brass:'#e0bd79',
 metal:'#537281',steel:'#91a9ad',shine:'#d9e3ce',
};
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
export function heroPose(key){
 const m=/^player(down|up|left|right)(idle|walk|run|hoe|clear|pickaxe|sword|plant|harvest|water|fish)(\d+)$/.exec(key);
 if(!m)return null;
 const n=+m[3],when=m[2]==='idle'?8:16;
 if(n>=when)return null;
 return {dir:m[1],action:m[2],n,when,anchor:anchors[key]||null};
}
function brush(g){
 const b=(c,x,y,w=1,h=1)=>{if(w>0&&h>0){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h);}};
 function l(c,x,y,u,v,w=1){
  const n=Math.max(Math.abs(x-u),Math.abs(y-v),1);
  for(let i=0;i<=Math.ceil(n);i++){const t=Math.min(1,i/n);b(c,x+(u-x)*t,y+(v-y)*t,w,w);}
 }
 function p(c,points){
  const ys=points.map(a=>a[1]),a=Math.floor(Math.min(...ys)),z=Math.ceil(Math.max(...ys));
  for(let v=a;v<z;v++){
   const Y=v+.5,ends=[];
   for(let i=0;i<points.length;i++){
    const [x0,y0]=points[i],[x1,y1]=points[(i+1)%points.length];
    if((y0<=Y&&Y<y1)||(y1<=Y&&Y<y0))ends.push(x0+(Y-y0)*(x1-x0)/(y1-y0));
   }
   ends.sort((a,b)=>a-b);
   for(let i=0;i+1<ends.length;i+=2){const u=Math.ceil(ends[i]),w=Math.ceil(ends[i+1])-u;if(w>0)b(c,u,v,w);}
  }
 }
 return {b,l,p};
}
function waist(q,dir,x,y){
 const {b,l,p}=q,side=dir==='left'||dir==='right';
 p(P.jacketShade,[[x-7,y],[x+7,y],[x+9,y+8],[x+7,y+16],[x-8,y+16],[x-9,y+8]]);
 p(P.jacket,[[x-5,y+1],[x+6,y+1],[x+7,y+6],[x+5,y+15],[x-7,y+13],[x-7,y+5]]);
 b(P.linen,x-5,y+2,7,2);b(P.light,x-5,y+2,3);
 b(P.jacketShade,x-7,y+14,14,2);
 b(P.linen,x-5,y+5,3);b(P.linen,x-7,y+6,3,2);b('#529e87',x+5,y+10,2,3);b(P.jacketShade,x-7,y+12,3,2);
 if(dir==='up'||side){
  const z=dir==='left'?6:dir==='right'?-6:0;
  p(P.strap,[[x+z-6,y+1],[x+z+6,y+1],[x+z+8,y+6],[x+z+7,y+13],[x+z-7,y+13],[x+z-8,y+5]]);
  b(P.canvas,x+z-6,y+4,12,7);b('#d3a776',x+z-5,y+3,10,3);b('#e1ba86',x+z-4,y+3,5);
  b('#ab7757',x+z-5,y+9,10);b('#c99366',x+z-4,y+11,7);b('#f1c891',x+z-5,y+6,3);b('#94654f',x+z+4,y+5,2,5);b(P.strap,x+z-3,y+8,1,5);b(P.strap,x+z+3,y+8,1,5);b(P.brass,x+z+2,y+8,2,2);
  if(dir==='up'){l(P.jacketShade,x-7,y+1,x-5,y+12,2);l(P.jacketShade,x+6,y+2,x+7,y+11,1);}
 }else{
  b(P.jacketShade,x,y+3,1,10);b(P.brass,x,y+5);b(P.brass,x,y+10);
  b(P.jacketShade,x+3,y+8,3,3);b(P.linen,x+3,y+7,3);
  l(P.strap,x-6,y+2,x-3,y+12,2);l('#b7835d',x-6,y+2,x-3,y+11);
 }
 if(dir!=='up'){
  const z=dir==='left'?-4:dir==='right'?2:0;
  p(P.red,[[x+z-5,y-2],[x+z+5,y-2],[x+z+4,y+2],[x+z+2,y+6],[x+z-1,y+4],[x+z-4,y+3]]);
  b(P.scarf,x+z-4,y,8,2);b(P.scarfLight,x+z-3,y,4);b(P.scarf,x+z+1,y+3,2,2);
 }
}
function head(q,dir,x,y,blink){
 const {b,p}=q,up=dir==='up',front=dir==='down',f=dir==='left'?-1:1;
 p(P.hairDark,[[x-8,y],[x-6,y-5],[x+6,y-5],[x+8,y],[x+8,y+8],[x+5,y+12],[x-5,y+12],[x-8,y+8]]);
 b(P.hair,x-7,y+2,14,7);b(P.hairLight,x-6,y+2,5,2);b('#9b5441',x-6,y+5,3,2);b(P.hairDark,x+2,y+8,4,2);
 b(P.hair,x-8,y+6,3,4);b(P.hair,x+5,y+6,3,4);
 if(!up){
  const z=front?0:f*2;
  p(P.faceShade,[[x+z-6,y+2],[x+z+5,y+2],[x+z+6,y+7],[x+z+4,y+11],[x+z-4,y+11],[x+z-6,y+8]]);
  p(P.skin,[[x+z-5,y+2],[x+z+5,y+2],[x+z+5,y+7],[x+z+3,y+10],[x+z-4,y+10],[x+z-5,y+7]]);
  b(P.skinLight,x+z-4,y+4,6,2);b('#efb190',x+z-4,y+6,2,2);b('#bf786c',x+z+4,y+7,2,2);b(P.skin,x+z-6,y+6,2,2);
  if(front){
   for(const d of [-1,1]){b(P.shade,x+d*3,y+5,1,blink?1:2);b(P.blush,x+d*5,y+8,2,1);}
   b(P.faceShade,x-1,y+9,3);b(P.skinLight,x+1,y+7);
  }else{
   b(P.shade,x+f*5,y+5,1,blink?1:2);b(P.skin,x+f*8-(f<0?1:0),y+7,2,2);
   b(P.blush,x+f*3,y+8,2);b(P.hair,x-f*5,y+6,4,4);
   b(P.brass,x-f*2,y+9);
  }
  b(P.hair,x-6,y+2,4,3);b(P.hairLight,x-6,y+2,2);
 } else {
  b(P.hairLight,x-5,y+5,3,2);b(P.hairDark,x-3,y+10,7,2);b(P.hair,x+1,y+5,4,3);
 }
 // Short woven brim with a red cloth band, distinct from Nil's deep fishing cap.
 const z=front||up?0:f*2;
 p(P.hatShade,[[x+z-11,y-1],[x+z-7,y-4],[x+z-5,y-9],[x+z+3,y-10],[x+z+6,y-8],[x+z+7,y-4],[x+z+11,y-2],[x+z+11,y+1],[x+z+7,y+3],[x+z-8,y+3],[x+z-11,y+1]]);
 b(P.hat,x+z-8,y-2,16,3);b(P.straw,x+z-7,y-6,13,4);
 b(P.hat,x+z-5,y-8,10,4);b(P.hatLight,x+z-4,y-8,5,1);
 b(P.hatLight,x+z-9,y-1,12);b(P.straw,x+z+3,y+1,6);
 b(P.red,x+z-6,y-4,12,2);b(P.scarf,x+z-5,y-4,8,1);
 for(const u of [-5,-1,3])b(P.straw,x+z+u,y-6);b('#efc58a',x+z-3,y-7,4);b(P.hatLight,x+z-8,y,4);b('#956556',x+z+4,y+1,4);
}
function boot(q,x,y,d){
 const {b}=q;
 b(P.boot,x-2+(d<0?-1:0),y-3,6,3);b(P.leather,x-2,y-3,4,1);
 b(P.navy,x-2+(d<0?-1:0),y-1,6);b('#ba8460',x+(d<0?-3:2),y-2,2);
}
/* Keep both elbows independently readable. The profile's far arm is painted
 * partly behind the torso and partly over it, with a darker vent/sleeve.
 * Shoulder and wrist are continuous even on a long watering/planting stroke. */
const arms={
 near:{edge:'#305f5c',sleeve:'#4e9780',lit:'#83b698',hot:'#adcaa4',skin:'#e3a281',hi:'#fad0a1',dark:'#a66561',cuff:'#416b62'},
 far:{edge:'#374e63',sleeve:'#427a71',lit:'#609583',hot:'#85ac93',skin:'#c48675',hi:'#e7ae89',dark:'#8c605d',cuff:'#415f62'},
};
function section(q,c,x,y,u,v,r){
 const {p}=q,dx=u-x,dy=v-y,len=Math.max(1,Math.hypot(dx,dy)),nx=-dy/len*r,ny=dx/len*r;
 p(c,[[x+nx,y+ny],[u+nx,v+ny],[u-nx,v-ny],[x-nx,y-ny]]);
}
function arm(q,a,floor='all'){
 const {b,l,p}=q,{sx,sy,ex,ey,hx,hy,far}=a,c=arms[far?'far':'near'];
 const w=far?1.95:2.55, width=far?1.35:1.75;
 if(floor==='all'||floor==='shoulder'){
  section(q,c.edge,sx,sy,ex,ey,w);
  section(q,c.sleeve,sx-.25,sy-.45,ex-.3,ey-.5,w-.7);
  l(c.lit,sx-.6,sy-1.6,ex-.6,ey-1.2);
  if(!far)b(c.hot,sx-1,sy-1,2);
 }
 if(floor==='all'||floor==='wrist'){
  // Cuff and skin separated by a one-pixel fabric edge and an elbow seam.
  l(c.edge,ex-1,ey,ex+1,ey,2);
  section(q,c.dark,ex,ey,hx,hy,width);
  section(q,c.skin,ex-.3,ey,hx-.2,hy,width-.65);
  l(c.hi,ex-.4,ey-.3,hx-.3,hy-.4);
  b(c.cuff,ex-1,ey-1,3,2);b(c.lit,ex-1,ey-1,2,1);
 }
}
function palm(q,a,grip=false){
 const {b}=q,{hx:x,hy:y,far}=a,c=arms[far?'far':'near'];
 b(c.dark,x-1,y,4,3);
 b(c.skin,x-1,y+1,3,2);b(c.hi,x,y,2,2);
 if(grip)b(c.skin,x-2,y+1,1,2);
 else {b(c.skin,x+2,y,1,2);if(!far)b(c.dark,x+1,y+2,1);}
}
function implement(q,a,hx,hy,tip,n,dir){
 const {b,p,l}=q,[ax,ay]=tip,tx=Math.round(ax),ty=Math.round(ay),d=dir==='left'?-1:1;
 if(a==='plant'||a==='harvest'){
  if((a==='plant')===(n<9)){
   b(P.scarf,tx-2,ty-1,4,3);b(P.hatLight,tx-2,ty-1,3,1);b(P.linen,tx,ty-2,2);
  }
  return;
 }
 if(a==='water'){
  const x=hx-4,y=hy-1;
  l(P.jacketShade,hx,y+1,tx,ty,3);l(P.linen,hx,y,tx,ty,1);
  b(P.shade,tx-1,ty-1,3,3);b(P.steel,tx-1,ty-1,3,1);
  p(P.jacketShade,[[x,y],[x+7,y],[x+10,y+3],[x+8,y+8],[x-2,y+8],[x-3,y+4]]);
  b('#548e91',x-1,y+2,9,5);b('#86b9ae',x,y+1,6,2);
  b(P.steel,x+1,y-2,4,2);b(P.shine,x+2,y-2,2);b('#356e79',x+5,y+6,3);
  return;
 }
 const len=Math.max(1,Math.hypot(tx-hx,ty-hy)),vx=(tx-hx)/len,vy=(ty-hy)/len,px=-vy,py=vx;
 if(a==='sword'){
  l(P.metal,hx,hy,tx,ty,3);l(P.shine,hx,hy,tx,ty);
  l(P.brass,hx-4*px,hy-4*py,hx+4*px,hy+4*py,2);return;
 }
 if(a==='fish'){
  l(P.strap,hx,hy,tx,ty,2);l(P.hatLight,hx,hy,tx,ty);
  b(P.brass,hx+d*2,hy+1,3,2);b(P.steel,tx,ty);return;
 }
 l(P.strap,hx,hy,tx,ty,2);l(P.canvas,hx,hy,tx,ty);
 const u=tx-6*px,v=ty-6*py,U=tx+6*px,V=ty+6*py;
 if(a==='pickaxe'){
  l(P.metal,u,v,U,V,3);l(P.shine,u,v,U,V);
  l(P.steel,u,v,u-vx*3-px*2,v-vy*3-py*2,2);l(P.steel,U,V,U-vx*3+px*2,V-vy*3+py*2,2);
 }else if(a==='clear'){
  p(P.metal,[[tx,ty],[tx+px*6,ty+py*6],[tx+px*7-vx*5,ty+py*7-vy*5],[tx-vx*4,ty-vy*4]]);
  l(P.shine,tx+px*6,ty+py*6,tx+px*7-vx*5,ty+py*7-vy*5);
 }else {
  l(P.metal,u,v,U,V,3);l(P.shine,u,v,U,V);
  l(P.steel,U,V,U-vx*5,V-vy*5,2);
 }
}
export function paintHero(g,{dir,action,n,anchor}){
 const q=brush(g),walk=action==='walk'||action==='run',running=action==='run',side=dir==='left'||dir==='right';
 const f=dir==='left'?-1:1,up=dir==='up',idling=action==='idle',work=!walk&&!idling;
 const wind=smooth(n/5)*(1-smooth((n-5)/4));
 const reach=smooth(n/8)*(1-smooth((n-10)/5));
 const drive=smooth((n-5)/4)*(1-smooth((n-10)/5));
 const low=action==='plant'||action==='harvest',heavy=action==='clear'||action==='pickaxe'||action==='hoe';
 const bob=walk?-Math.round((running?2:1)*(1+Math.cos(n*Math.PI/4))):idling?-Math.round(.7*Math.sin(n*Math.PI/4)):low?Math.round(reach*8):heavy?Math.round(drive*5-wind*2):Math.round(reach*2);
 const dx=side?Math.round(f*(running?3:low?reach*4:heavy?drive*3:1)):0,torso=-28+bob;
 const legOrder=side?[f,-f]:[-1,1];
 for(const d of legOrder){
  const t=(n/16+(d<0?.5:0))%1,support=running?.38:.5,air=Math.max(0,(t-support)/(1-support));
  const stride=walk?(running?15:10)*(Math.min(t/support,1)-.5-smooth(air)):0;
  const lift=walk?(running?5:3)*Math.sin(Math.PI*air):0;
  const x=Math.round(side?d*2+f*stride:d*4+dx*.5),y=Math.round((side?0:stride*(up?-.33:.33))-lift);
  q.l(P.navy,d*(side?2:4)+dx,-14+bob,x-2,y-4,5);
  q.l(P.denim,d*(side?2:4)+dx,-13+bob,x-1,y-5,3);
  q.b(P.denimLight,x-1,y-7,2,2);q.b('#73908f',x-1,y-6,1);boot(q,x,y,side?f:1);
 }
 const tx=anchor?.[0]??0,ty=anchor?.[1]??0;
 let hx=dx+(side?f*9:10),hy=torso+13;
 if(anchor){
  if(action==='plant'||action==='harvest'){hx=tx;hy=ty;}
  else if(action==='water'){hx=clamp(tx+(side?-f*9:-6),-17,17);hy=clamp(ty+2,torso-4,torso+17);}
  else if(heavy){hx=tx*.38;hy=torso+6-wind*7+drive*3;}
  else{hx=clamp(tx*.45,-16,16);hy=torso+8-wind*6;}
 }else if(walk){hx+=side?f*Math.cos(n*Math.PI/8)*4:0;hy+=Math.round(Math.cos(n*Math.PI/8)*2);}

 // Far wrist peeks beyond the bag or waist when seen side-on. The light edge
 // draws attention to that hand without making it compete with the tool arm.
 const near=side?f:1,far=-near;
 let fhx=dx+far*(side?12:11),fhy=torso+(side?12:11)+(walk?Math.round(Math.sin(n*Math.PI/8)*2):0);
 if(walk&&side){
  fhx-=f*Math.round(Math.cos(n*Math.PI/8)*3);
  hx+=f*Math.round(Math.cos(n*Math.PI/8)*1.6);
 }
 if(work){
  const carry=action==='water'||action==='fish'||action==='plant'||action==='harvest';
  if(side){
   fhy=torso+9+Math.round(drive*5);
   if(heavy&&wind>.46)fhy-=4;
   if(carry)fhy=torso+Math.round(reach*4)+9;
  }else if(up){
   fhx=dx-10-Math.round(drive);
   fhy=torso+9+Math.round(drive*3);
  }else if(carry){
   fhx=dx-10;fhy=torso+10+Math.round(reach*4);
  }else{
   fhy=torso+10-Math.round(wind*4)+Math.round(drive*3);
  }
  // Facing north: the original rig had no forward arm at all. Retain the
  // tool tip, but floor the elbow outside the backpack seam before gripping.
  if(up&&!anchor&&Math.abs(hx-dx)<7)hx=dx+8;
 }
 const fa={sx:dx+far*(side?6:8),sy:torso+3,
  ex:dx+far*(side?12:10),ey:Math.round(torso+(side?9:8)+(fhy-torso-11)*.4),hx:fhx,hy:fhy,far:true};
 let nx=dx+near*(side?5:7),ny=torso+3;
 const na={sx:nx,sy:ny,ex:side?dx+near*(8+(heavy&&wind>.45?1:0)):dx+near*10,
  ey:Math.round(ny*.4+hy*.6+2),hx,hy,far:false};
 if(work&&anchor&&up)implement(q,action,hx,hy,anchor,n,dir);
 arm(q,fa,'shoulder');
 waist(q,dir,dx,torso);
 // Paint each sleeve from its own shoulder. The forearm remains in front of
 // the silhouette, while the initial far shoulder stays tucked behind it.
 if(side){
  section(q,'#305957',dx+far*8,torso+5,fa.ex,fa.ey,1.3);
  q.l('#528a78',dx+far*9,torso+5,fa.ex,fa.ey-1);
 }
 arm(q,fa,'wrist');
 palm(q,fa);
 arm(q,na);
 if(work&&anchor&&!up)implement(q,action,hx,hy,anchor,n,dir);
 palm(q,na,work&&Boolean(anchor));
 head(q,dir,dx+(side?f:0),torso-7,idling&&n===6);

}
export function drawHero(g,x,y,key){
 const pose=heroPose(key);if(!pose)return false;
 let c=poses.get(key);
 if(!c){
  c=typeof OffscreenCanvas==='function'?new OffscreenCanvas(W,H):Object.assign(document.createElement('canvas'),{width:W,height:H});
  const p=c.getContext('2d');p.translate(OX,OY);paintHero(p,pose);
  poses.set(key,c);
 }
 g.drawImage(c,Math.round(x+16)-OX,Math.round(y+29)-OY);
 return true;
}
