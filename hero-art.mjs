/** The Alisio farmer, drawn in world pixels around the original foot pivot.
 *  Existing 16-frame keys drive the rig, and the original tool-end anchors
 *  still position water, fishing line and impact effects.
 */
import {anchors} from './anchors.mjs';
export const CHARACTER_DENSITY=2;
const poses=new Map(),W=116,H=92,OX=58,OY=77,HI=CHARACTER_DENSITY;
const ANATOMY=7;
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
/* Authored exposure sheet, sixteen entries per motion; every numeric entry is
 * assigned to a specific pose, not interpolated at runtime. Contact is #9.
 * Three rows are body height, counter-lean and the trailing fabric. Grip sweeps
 * and weights are separate so a rake and a rod do not share the same stroke. */
const exposures={
 idle:[[0,0,-.5,-1,-1,-.5,0,0],[0,.5,.5,0,-.5,-.5,0,0],[0,0,.5,1,1,.5,0,0]],
 walk:[[-1,-1.5,-2,-2.5,-3,-2.5,-2,-1,-1,-1.5,-2,-2.5,-3,-2.5,-2,-1],[0,.5,1,1,1,.5,0,-.5,-1,-1,-1,-.5,0,.5,.5,.5],[1,1.5,2,2,1.5,1,.5,-.5,-1,-1.5,-2,-2,-1.5,-1,-.5,.5]],
 run:[[-1,-2,-3.5,-4.5,-5,-4.5,-3,-2,-1,-2,-3.5,-4.5,-5,-4.5,-3,-2],[1,1.5,2,2,1.5,1,.5,0,1,1.5,2,2,1.5,1,.5,0],[1,2.5,3.5,4,4,3,2,1,1,2.5,3.5,4,4,3,2,1]],
 hoe:[[0,-.5,-1,-2,-2.5,-3,-2.5,-1,2,5,4,3,2,1,.5,0],[0,0,-.5,-1,-1.5,-2,-1.5,-1,1,3,3,2,2,1,.5,0],[0,.5,1,2,2.5,3,3,2,0,-2,-3,-3,-2.5,-1.5,-.5,0]],
 clear:[[0,0,-1,-2,-3,-3.5,-3.5,-2,1,4.5,4,2.5,1.5,.5,0,0],[0,-.5,-1,-1.5,-2,-2,-2,-1,1.5,3,3,2,1.5,1,.5,0],[0,0,.5,1.5,2.5,3,3,2.5,.5,-2.5,-3.5,-3,-2,-1,-.5,0]],
 pickaxe:[[0,-1,-2,-3.5,-4,-4.5,-3.5,-1.5,2.5,5,5,3.5,2,1,.5,0],[0,0,-1,-1.5,-2,-2,-1.5,-1,1,2.5,2.5,2,1.5,1,.5,0],[0,.5,1,2,3,3.5,3.5,2,0,-2.5,-3.5,-3.5,-2.5,-1.5,-.5,0]],
 water:[[0,0,.5,1,1,1.5,2,2.5,3,3.5,3.5,3,2.5,2,1,.5],[0,.5,.5,.5,1,1,1.5,2,2,2,2,1.5,1,.5,.5,0],[0,.5,1,1,1.5,1.5,1,1,.5,0,-.5,-1,-1,-1,-.5,0]],
 plant:[[0,.5,1.5,3,4,6,7,8,8.5,8,7.5,6.5,5,3,1.5,.5],[0,0,.5,1,1.5,2.5,3,3.5,3.5,3,2.5,2,1.5,1,.5,0],[0,0,.5,1,2,2.5,2.5,2,1.5,.5,0,-.5,-1,-1,-.5,0]],
 harvest:[[0,.5,1.5,3,4.5,6,7,8,8.5,8,7,5.5,3.5,2,1,.5],[0,0,.5,1,2,2.5,3,3.5,3.5,3,2.5,2,1,.5,.5,0],[0,0,.5,1.5,2,2.5,2.5,2.5,2,1,0,-1,-1.5,-1,-.5,0]],
 sword:[[0,-.5,-1,-1.5,-2,-2,-1,0,1,2,2,1,.5,0,0,0],[0,-.5,-1,-1.5,-2,-2,-1.5,-.5,1,2.5,2,1.5,1,.5,0,0],[0,.5,1,2,3,3.5,3,2,.5,-2,-3,-2.5,-2,-1,-.5,0]],
 fish:[[0,-.5,-1,-1.5,-2,-2.5,-2,-1,0,1,1.5,1,.5,.5,0,0],[0,-.5,-1,-1.5,-2,-2,-1.5,-.5,.5,2,2.5,2,1.5,1,.5,0],[0,0,.5,1,1.5,2,2,2,1,.5,-1.5,-2,-1.5,-1,-.5,0]],
};
const grip={
 hoe:[[0,.15,.4,.7,.9,1,.8,.55,.26,0,0,0,0,0,0,0],[0,0,0,0,0,.05,.22,.52,.86,1,.82,.63,.40,.22,.08,0]],
 clear:[[0,.14,.32,.6,.82,1,1,.83,.5,0,0,0,0,0,0,0],[0,0,0,0,0,0,.12,.4,.75,1,.86,.68,.44,.28,.1,0]],
 pickaxe:[[0,.22,.47,.77,.94,1,.86,.59,.22,0,0,0,0,0,0,0],[0,0,0,0,.04,.15,.43,.70,.9,1,.88,.62,.36,.15,.04,0]],
 water:[[0,.12,.25,.38,.55,.67,.85,.96,1,1,1,.90,.74,.5,.29,.12],[0,0,0,0,0,0,.05,.10,.20,.38,.48,.30,.15,.08,0,0]],
 sword:[[0,.12,.26,.56,.82,1,.85,.53,.23,0,0,0,0,0,0,0],[0,0,0,0,0,.1,.35,.64,.87,1,.88,.6,.32,.1,0,0]],
 fish:[[0,.22,.40,.61,.80,.95,1,.76,.53,.24,.1,0,0,0,0,0],[0,0,0,0,0,0,0,.1,.4,.8,1,.83,.59,.32,.18,.05]],
 plant:[[0,0,0,0,0,.02,.05,.10,.20,.24,.15,.10,.05,0,0,0],[0,.15,.28,.42,.55,.72,.84,.93,1,1,.9,.72,.5,.32,.15,0]],
 harvest:[[0,0,0,0,.05,.1,.18,.24,.29,.22,.15,.10,.05,0,0,0],[0,.12,.28,.42,.60,.77,.87,.94,1,1,.83,.62,.44,.24,.10,0]],
};
const strideAnim={
 walk:[[-5,-4,-3,-2,-1,0,1.5,3,5,5,4,2,0,-2,-4,-5],[0,0,0,0,0,0,0,0,0,1,2,3,3,2,1,0]],
 run:[[-7,-6,-4,-2,0,2,4,7,8,6,4,1,-2,-5,-7,-8],[0,0,0,0,0,0,0,1,2,3.5,5,5.5,5,3.5,2,1]],
};
const swingNear=[0,1,2,3,3,3,2,1,0,-1,-2,-3,-3,-3,-2,-1];
const swingFar=[0,-1,-2,-2.5,-3,-2.5,-2,-1,0,1,2,2.5,3,2.5,2,1];

function brush(g){
 const b=(c,x,y,w=1,h=1)=>{if(w>0&&h>0){g.fillStyle=c;g.fillRect(Math.round(x*HI)/HI,Math.round(y*HI)/HI,Math.round(w*HI)/HI,Math.round(h*HI)/HI);}};
 function l(c,x,y,u,v,w=1){
  const n=Math.max(Math.abs(x-u),Math.abs(y-v),1)*HI;
  for(let i=0;i<=Math.ceil(n);i++){const t=Math.min(1,i/n);b(c,x+(u-x)*t,y+(v-y)*t,w,w);}
 }
 function p(c,points){
  const ys=points.map(a=>a[1]),a=Math.floor(Math.min(...ys)*HI)/HI,z=Math.ceil(Math.max(...ys)*HI)/HI;
  for(let v=a;v<z;v+=1/HI){
   const Y=v+.5/HI,ends=[];
   for(let i=0;i<points.length;i++){
    const [x0,y0]=points[i],[x1,y1]=points[(i+1)%points.length];
    if((y0<=Y&&Y<y1)||(y1<=Y&&Y<y0))ends.push(x0+(Y-y0)*(x1-x0)/(y1-y0));
   }
   ends.sort((a,b)=>a-b);
   for(let i=0;i+1<ends.length;i+=2){const u=Math.ceil(ends[i]*HI)/HI,w=Math.ceil(ends[i+1]*HI)/HI-u;if(w>0)b(c,u,v,w,1/HI);}
  }
 }
 return {b,l,p};
}
function waist(q,dir,x,y,cloth=0){
 const {b,l,p}=q,side=dir==='left'||dir==='right';
 p(P.jacketShade,[[x-7,y],[x+7,y],[x+9,y+8],[x+7,y+16],[x-8,y+16],[x-9,y+8]]);
 p(P.jacket,[[x-5,y+1],[x+6,y+1],[x+7,y+6],[x+5,y+15],[x-7,y+13],[x-7,y+5]]);
 b(P.linen,x-5,y+2,7,2);b(P.light,x-5,y+2,3);
 b(P.jacketShade,x-7,y+14,14,2);
 b(P.linen,x-5,y+5,3);b(P.linen,x-7,y+6,3,2);b('#529e87',x+5,y+10,2,3);b(P.jacketShade,x-7,y+12,3,2);
 b('#2d6d64',x-6,y+12.5,4,.5);b('#529984',x+3.5,y+5,3,.5);
 if(dir==='up'||side){
  const z=dir==='left'?6:dir==='right'?-6:0;
  p(P.strap,[[x+z-6,y+1],[x+z+6,y+1],[x+z+8,y+6],[x+z+7,y+13],[x+z-7,y+13],[x+z-8,y+5]]);
  b(P.canvas,x+z-6,y+4,12,7);b('#d3a776',x+z-5,y+3,10,3);b('#e1ba86',x+z-4,y+3,5);
  b('#ab7757',x+z-5,y+9,10);b('#c99366',x+z-4,y+11,7);b('#f1c891',x+z-5,y+6,3);b('#94654f',x+z+4,y+5,2,5);b(P.strap,x+z-3,y+8,1,5);
  for(let i=0;i<5;i++){b('#e1ae79',x+z-4.5+2*i,y+4.5,.5,.5);b('#a67152',x+z-4+2*i,y+11.5,.5,.5);}
  let flap=x+z-6+cloth*.18;b('#bd8d66',flap,y+5.5,10,.5);b('#f1c994',flap+1,y+4.5,3,.5);
  b('#9c664d',x+z-6.5,y+7,1,5);b('#de9f72',x+z-6.5,y+8,.5,2);b(P.strap,x+z+3,y+8,1,5);b(P.brass,x+z+2,y+8,2,2);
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
  const tip=x+z+2+cloth*.7;l('#84394c',x+z+1,y+3,tip,y+6.5,1.5);l(P.scarf,tip-.5,y+4,tip+cloth*.18,y+6.5);b(P.scarfLight,tip-.5,y+6,1,.5);
 }
}
function head(q,dir,x,y,blink,hair=0){
 const {b,p}=q,up=dir==='up',front=dir==='down',f=dir==='left'?-1:1;
 p(P.hairDark,[[x-8,y],[x-6,y-5],[x+6,y-5],[x+8,y],[x+8,y+8],[x+5,y+12],[x-5,y+12],[x-8,y+8]]);
 b(P.hair,x-7,y+2,14,7);b(P.hairLight,x-6,y+2,5,2);b('#9b5441',x-6,y+5,3,2);b(P.hairDark,x+2,y+8,4,2);
 b(P.hair,x-8,y+6,3,4);b(P.hair,x+5,y+6,3,4);
 b('#aa6246',x-6.5,y+5,2,.5);b('#a25e45',x-7,y+6.5,2,.5);
 b('#a7654a',x+4.5+hair*.2,y+7,2,.5);b(P.hairDark,x+7+hair*.3,y+8.5,1.5,2);
 b(P.hairLight,x+6.5+hair*.3,y+8.5,1,.5);
 b(P.hair,x-6.5-hair*.2,y+10,1.5,1);
 if(!up){
  const z=front?0:f*2;
  p(P.faceShade,[[x+z-6,y+2],[x+z+5,y+2],[x+z+6,y+7],[x+z+4,y+11],[x+z-4,y+11],[x+z-6,y+8]]);
  p(P.skin,[[x+z-5,y+2],[x+z+5,y+2],[x+z+5,y+7],[x+z+3,y+10],[x+z-4,y+10],[x+z-5,y+7]]);
  b(P.skinLight,x+z-4,y+4,6,2);b('#efb190',x+z-4,y+6,2,2);b('#bf786c',x+z+4,y+7,2,2);b(P.skin,x+z-6,y+6,2,2);
  if(front){
   for(const d of [-1,1]){b(P.shade,x+d*3,y+5,1,blink?1:2);b(P.blush,x+d*5,y+8,2,1);}
   b(P.faceShade,x-1,y+9,3,.5);b(P.skinLight,x+1,y+7);b('#a46663',x-.5,y+8.5,1.5,.5);b('#fae2ad',x-.5,y+10,1.5,.5);b('#a87668',x-4,y+8,.5,.5);b('#a87668',x+4.5,y+8.5,.5,.5);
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
 for(const u of [-5,-1,3])b(P.straw,x+z+u,y-6);
 for(let i=0;i<6;i++)b(i%2?'#cf9b64':'#f4cd93',x+z-4.5+i*1.5,y-7+i%2*.5,1,.5);
 for(let i=0;i<9;i++)b(i%3?'#dca66d':'#fae0a2',x+z-7+i*1.5,y-1.5+(i%2)*.5,1,.5);
 b('#bc5460',x+z+4.5,y-4,.5,1);b('#ed9875',x+z+5,y-3.5,.5,.5);b('#efc58a',x+z-3,y-7,4);b(P.hatLight,x+z-8,y,4);b('#956556',x+z+4,y+1,4);
}
function boot(q,x,y,d){
 const {b}=q;
 b(P.boot,x-2+(d<0?-1:0),y-3,6,3);b(P.leather,x-2,y-3,4,1);
 b(P.navy,x-2+(d<0?-1:0),y-1,6);b('#ba8460',x+(d<0?-3:2),y-2,2);b('#bc8f6c',x-1.5,y-2.5,2,.5);b('#805f5a',x+1,y-2,1.5,.5);b('#aa795e',x-2,y-.5,3,.5);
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
 b(c.dark,x-1.5,y+.5,.5,1.5);
 b(c.skin,x-1,y+1,3,2);b(c.hi,x,y,2,2);
 if(grip){b(c.skin,x-2,y+1,1,2);b(c.hi,x-2,y+1.5,1,.5);b(c.dark,x+.5,y+1,.5,1.5);b(c.dark,x+1.5,y+1.5,.5,1);}
 else {b(c.skin,x+2,y,1,2);b(c.hi,x+2.5,y,1,.5);if(!far)b(c.dark,x+1,y+2,1);}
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
 const wind=grip[action]?.[0][n]||0, reach=grip[action]?.[1][n]||0, drive=reach;
 const low=action==='plant'||action==='harvest',heavy=action==='clear'||action==='pickaxe'||action==='hoe';
 const [body,lean,cloth]=exposures[action],bob=body[n],lag=cloth[n];
 const dx=side?f*(lean[n]+(running?2:1)):lean[n]*.3,gripTorso=-28+bob,torso=gripTorso-ANATOMY;
 const legOrder=side?[f,-f]:[-1,1];
 for(const d of legOrder){
  const i=(n+(d<0?8:0))%16, stride=walk?strideAnim[action][0][i]:0,lift=walk?strideAnim[action][1][i]:0;
  const x=side?d*2+f*stride:d*4+dx*.5,y=(side?0:stride*(up?-.33:.33))-lift;
  q.l(P.navy,d*(side?2:4)+dx,-14+bob-ANATOMY,x-2,y-4,5);
  q.l(P.denim,d*(side?2:4)+dx,-13+bob-ANATOMY,x-1,y-5,3);
  q.b(P.denimLight,x-1,y-7,2,2);q.b('#73908f',x-1,y-6,1);q.l('#7d9595',d*(side?2:4)+dx+.5,-12+bob-ANATOMY,x+.25,y-9,.5);q.b('#95a4a0',x-1,y-6.5,2,.5);boot(q,x,y,side?f:1);
 }
 const tx=anchor?.[0]??0,ty=anchor?.[1]??0;
 let hx=dx+(side?f*9:10),hy=torso+13;
 if(anchor){
  if(action==='plant'||action==='harvest'){hx=tx;hy=ty;}
  else if(action==='water'){hx=clamp(tx+(side?-f*9:-6),-17,17);hy=clamp(ty+2,gripTorso-4,gripTorso+17);}
  else if(heavy){hx=tx*.38;hy=gripTorso+6-wind*7+drive*3;}
  else{hx=clamp(tx*.45,-16,16);hy=gripTorso+8-wind*6;}
 }else if(walk){hx+=side?f*swingNear[n]:0;hy+=swingNear[n]*.6;}

 // Far wrist peeks beyond the bag or waist when seen side-on. The light edge
 // draws attention to that hand without making it compete with the tool arm.
 const near=side?f:1,far=-near;
 let fhx=dx+far*(side?12:11),fhy=torso+(side?12:11)+(walk?swingFar[n]*.7:0);
 if(walk&&side){
  fhx+=f*swingFar[n];
  hx+=f*swingNear[n]*.5;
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
 waist(q,dir,dx,torso,lag);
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
 head(q,dir,dx+(side?f:0),torso-7,idling&&n===6,lag);

}
export function drawHero(g,x,y,key){
 const pose=heroPose(key);if(!pose)return false;
 let c=poses.get(key);
 if(!c){
  c=typeof OffscreenCanvas==='function'?new OffscreenCanvas(W*HI,H*HI):Object.assign(document.createElement('canvas'),{width:W*HI,height:H*HI});
  const p=c.getContext('2d');p.setTransform(HI,0,0,HI,OX*HI,OY*HI);paintHero(p,pose);
  poses.set(key,c);
 }
 g.drawImage(c,Math.round(x+16)-OX,Math.round(y+29)-OY,W,H);
 return true;
}


// Wake: sitting, planting both heels, rising, a broad two-armed stretch, relax.
// Uses the same floor point as walking so the character never slides past the bed.
const WAKE=[
 [12,7,5,-11,-7], [11,7,5,-12,-7], [9,6,4,-12,-8],
 [6,4,3,-12,-11], [3,2,2,-13,-18], [0,0,1,-14,-32],
 [-1,0,0,-13,-39], [-1,0,0,-12,-38], [0,0,0,-11,-31],
 [0,0,0,-11,-23], [0,0,0,-10,-14], [0,0,0,-10,-14],
];
export function drawHeroWake(g,x,y,progress,o={}){
 if(!g||typeof g.fillRect!=='function')return false;
 const n=o.reduced?WAKE.length-1:Math.floor(clamp(Number(progress)||0,0,.999999)*WAKE.length);
 const dir=['up','down','right','left'].includes(o.dir)?o.dir:'down';
 if(n===WAKE.length-1&&typeof g.drawImage==='function'&&(typeof document!=='undefined'||typeof OffscreenCanvas!=='undefined'))return drawHero(g,x,y,'player'+dir+'idle0');
 const [height,spread,chin,armX,armY]=WAKE[n],q=brush(g),side=dir==='right'||dir==='left';
 const f=dir==='left'?-1:1,bodyX=side?f*(spread*.27):0,extension=ANATOMY*(1-height/14),t=-28+height-extension;
 g.save();g.translate(Math.round(x+16),Math.round(y+29));
 for(const k of [-1,1]){
  const bx=k*(side?2+spread*.3:4+spread*.4);
  q.l(P.navy,k*3+bodyX,-14+height-extension,bx-2,-4,5);q.l(P.denim,k*3+bodyX,-13+height-extension,bx-1,-5,3);
  q.b(P.denimLight,bx-1,-7,2,2);boot(q,bx,0,side?f:1);
 }
 const far=side?-f:-1,near=-far;
 const other={sx:bodyX+far*6,sy:t+3,ex:bodyX+far*11,ey:Math.min(t+8,armY+6-extension),hx:bodyX+(-far*armX),hy:armY-extension,far:true};
 const front={sx:bodyX+near*7,sy:t+3,ex:bodyX+near*11,ey:Math.min(t+8,armY+6-extension),hx:bodyX+(-near*armX),hy:armY-extension+((n%2)*.5),far:false};
 if(o.reduced){other.hy=t+13;front.hy=t+13;other.ey=t+8;front.ey=t+8;}
 arm(q,other,'shoulder');waist(q,dir,bodyX,t,n<7?1.5:0);arm(q,other,'wrist');palm(q,other);
 arm(q,front);palm(q,front);
 head(q,dir,bodyX,t-7+chin, n<2||n===6, n<4?-1:1);
 g.restore();return true;
}
