import {bosqueFauna} from './bosque-fauna-frames.mjs';

// Immutable world tile positions, calibrated against the actual 288 × 192 map.
// Third field is an existing atlas piece id. N = aquatic; G = open grass.
const groups={
 'norte-lago':[
  [130,57,325,'N'],[131,57,331,'N'],[133,57,161,'N'],
  [151,55,332,'N'],[153,54,550,'N'],[154,54,548,'N'],
  [162,54,546,'N'],[164,55,331,'N'],[165,55,325,'N'],
  [174,56,332,'N'],[176,57,550,'N'],
 ],
 'isla-mirto':[
  [137,78,331,'N'],[137,79,325,'N'],[141,82,332,'N'],
  [146,85,550,'N'],[148,85,332,'N'],[151,86,548,'N'],
  [153,66,317,'G'],[155,66,160,'G'],[156,66,551,'G'],
  [158,86,161,'N'],[161,86,331,'N'],
 ],
 'mirador-orilla-oeste':[
  [125,83,317,'G'],[124,84,155,'G'],[125,85,159,'G'],
  [128,83,331,'N'],[129,84,325,'N'],[130,83,550,'N'],
  [130,87,161,'N'],[130,88,546,'N'],
  [128,95,537,'G'],[131,93,552,'G'],
 ],
 'puerto-lago':[
  [151,97,537,'G'],[152,96,156,'G'],[153,97,317,'G'],[153,98,159,'G'],
  [155,97,331,'N'],[156,98,161,'N'],[155,99,325,'N'],
  [157,100,332,'N'],[159,101,550,'N'],
  [145,109,325,'N'],[147,110,550,'N'],[149,111,332,'N'],
 ],
 'claro-santuario':[
  [247,111,537,'G'],[248,111,552,'G'],[249,112,159,'G'],
  [249,116,537,'G'],[248,117,322,'G'],
  [256,112,537,'G'],[257,113,551,'G'],[258,113,159,'G'],
  [263,114,537,'G'],[264,114,315,'G'],[266,115,155,'G'],
  [259,117,551,'G'],[260,118,537,'G'],[261,117,160,'G'],
  [250,119,537,'G'],[255,120,159,'G'],[259,122,537,'G'],
  [251,122,551,'G'],[260,122,552,'G'],
 ],
 'sendero-gruta':[
  [253,151,537,'G'],[254,151,559,'G'],[257,150,552,'G'],
  [259,146,322,'G'],[262,145,537,'G'],[264,144,551,'G'],
  [270,146,537,'G'],[274,145,552,'G'],[277,145,322,'G'],
  [281,144,537,'G'],[282,144,323,'G'],[284,142,552,'G'],
  [272,153,559,'G'],[277,155,552,'G'],
 ],
};
export const landscapeProps=Object.freeze(Object.entries(groups).flatMap(([group,v])=>v.map(([x,y,id,terrain])=>Object.freeze({x,y,id,kind:'piece',terrain,group}))));
const checkpoints=[{x:246.5,y:128,a:3,b:5},{x:258,y:116.5,a:9,b:4.7},{x:280.5,y:145,a:4,b:3}];
const positions=[
 {id:'garza',x:158.5,y:63.2,ax:2.2,ay:.6,dir:'left',terrain:'N',period:10,delay:0},
 {id:'rana',x:131.3,y:88.4,ax:.8,ay:.4,dir:'left',terrain:'N',period:8,delay:4},
 {id:'libelula',x:155.7,y:98.1,ax:1.6,ay:.9,dir:'left',terrain:'N',period:7,delay:3},
 {id:'mariposa',x:263.3,y:114.6,ax:1.3,ay:1.0,dir:'right',terrain:'G',period:7,delay:2},
 {id:'mariposa',x:275.7,y:145.2,ax:1.7,ay:.7,dir:'left',terrain:'G',period:8,delay:1},
];
const sorted=new Map();
for(const o of landscapeProps){
 const row=sorted.get(o.y)||[];row.push(o);sorted.set(o.y,row);
}
const zones=[
 [123,54,176,59],[136,74,164,88],[124,80,133,91],[151,94,160,103],
];
export const suppressScatter=(x,y)=>zones.some(([l,t,r,b])=>x>=l&&x<=r&&y>=t&&y<=b);
function eligible(o,c){
 if(!c||c.solid||c.apron||c.resource)return false;
 return o.terrain==='N'?c.ground==='water':c.ground==='grass';
}
export function landscapeAt(box,get){
 const {left,right,top,bottom}=box,out=[];
 for(let y=top-1;y<=bottom+3;y++){
  for(const o of sorted.get(y)||[])if(o.x>=left-3&&o.x<=right+3&&eligible(o,get(o.x,o.y)))out.push(o);
 }
 return out;
}
let image=null;
function natureLayer(g,box,time,get,s){
 if(typeof Image==='undefined')return;
 if(!image){image=new Image();image.src=new URL('./assets/bosque-fauna.png',import.meta.url).href;}
 if(!image.complete||!image.naturalWidth)return;
 const t=time?time/1000:0,dim=s.minute>=1180||s.minute<380;
 if(dim)return;
 for(const p of positions){
  if(p.terrain==='G'&&!s.umbriaOpen)continue;
  if(p.x<box.left-4||p.x>box.right+4||p.y<box.top-2||p.y>box.bottom+3)continue;
  const phase=t?((t+p.delay)%p.period)/p.period:0;
  let x=p.x+(p.ax||0)*Math.sin(phase*Math.PI*2),y=p.y+(p.ay||0)*Math.sin(phase*Math.PI*4);
  if(!eligible(p,get(Math.floor(x),Math.floor(y)))){x=p.x;y=p.y;}
  if(!eligible(p,get(Math.floor(x),Math.floor(y))))continue;
  const take=p.id==='garza'&&time&&phase>.47&&phase<.72;
  if(p.id==='garza'&&!take){x=p.x;y=p.y;}
  const frogHop=p.id==='rana'&&time&&phase>.52&&phase<.72;
  if(p.id==='rana'&&!frogHop){x=p.x;y=p.y;}
  const moving=take||frogHop||p.id==='libelula'||p.id==='mariposa';
  const face=!moving||!time?p.dir:Math.cos(phase*Math.PI*2)<0?'left':'right';
  const set=bosqueFauna[p.id][face];
  const motion=take||frogHop?Math.min(set.length-1,1+Math.floor((phase-(take?.47:.52))/(take?.25:.20)*(set.length-1))):moving&&time?1+Math.floor(time/125)%(set.length-1):0;
  const [sx,sy,w,h,ax,ay]=set[motion];
  const px=Math.round(x*16+8),py=Math.round(y*16+13);
  if(p.id==='garza'){
   g.fillStyle='#9bb7ad76';g.fillRect(px-7,py+1,13,1);g.fillRect(px-2,py+3,7,1);
  }
  g.drawImage(image,sx,sy,w,h,px-ax,py-ay,w,h);
 }
}
export function paintLagoLandscape(g,s,box,time,stack,get,inUse=()=>false){
 // Prop geometry is never registered in the navigation grid or save. Ground
 // glints draw under the sprite sorter; benches and plants sort naturally.
 const rows=landscapeAt(box,get);
 for(const p of rows)if(p.terrain==='N'||p.x<200||s.umbriaOpen)
  if(!inUse(p.x,p.y))stack.push(p);
 const nearby=checkpoints.filter(p=>p.x+p.a>=box.left&&p.x-p.a<=box.right&&p.y+p.b>=box.top&&p.y-p.b<=box.bottom);
 g.save();g.scale(2,2);
 if(s.umbriaOpen)for(const p of nearby){
  for(let y=Math.max(box.top,Math.floor(p.y-p.b));y<=Math.min(box.bottom,p.y+p.b);y++){
   for(let x=Math.max(box.left,Math.floor(p.x-p.a));x<=Math.min(box.right,p.x+p.a);x++){
    const c=get(x,y);if(!c||c.solid||!['path','grass'].includes(c.ground))continue;
    const turn=(x*7919+y*6841)>>>0;
    for(let i=0;i<5;i++){
     const a=(turn*(i+3))%13,b=(turn*(i+7))%11;
     const dx=(x+(a+6)/16-p.x)/p.a,dy=(y+(b+6)/16-p.y)/p.b;
     if(dx*dx+dy*dy>.83)continue;
     g.fillStyle=c.ground==='path'?'#fbd9916d':s.season==='winter'?'#d6e0b07a':s.season==='autumn'?'#d5a74c64':'#d7e46f58';
     g.fillRect(x*16+a,y*16+b,2+(turn+i)%4,1);
     if(i%3===0)g.fillRect(x*16+a+1,y*16+b+1,2,1);
    }
   }
  }
 }
 natureLayer(g,box,time,get,s);
 g.restore();
}
