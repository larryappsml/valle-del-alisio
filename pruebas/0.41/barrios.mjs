import {VILLA_STREETS,VILLA_TERRACE_PROTECT} from './villa-plan.mjs';
import {terrainArt} from './tierra-arte.mjs';

// Distances are in absolute cells. The same layout is used by the chunk worker.
const bins=new Map(),roads=[];
function add(a,b,r,plaza=false){
 const [x,y]=a,dx=b[0]-x,dy=b[1]-y;
 const s={x,y,dx,dy,r,plaza,inv:1/(dx*dx+dy*dy||1)};
 const pad=r+1;
 for(let j=Math.floor((Math.min(y,b[1])-pad)/8);j<=(Math.max(y,b[1])+pad)/8;j++)
 for(let i=Math.floor((Math.min(x,b[0])-pad)/8);i<=(Math.max(x,b[0])+pad)/8;i++){
  const k=j*32+i;if(!bins.has(k))bins.set(k,[]);bins.get(k).push(s);
 }
 return s;
}
function road(r,...pts){for(let i=1;i<pts.length;i++)roads.push(add(pts[i-1],pts[i],r))}
for(const {width,pts} of VILLA_STREETS)road(width*.43,...pts);
road(1.75,[87.5,50],[87.5,56],[88.5,61]);
road(1.42,[15.5,69.5],[30,69.6],[40,69.6],[48,68.6],[61,69.6],[73,69.5],[86,69.5],[98,67.5],[103,67]);
road(1.72,[11,81],[15,84],[18,89],[24,90],[32,86.5],[43,89],[57,89],[68,87]);
road(1.65,[32.5,69],[32.5,74],[32.5,80]);
road(1.7,[24,89],[24,97],[22,104],[26,110]);
road(1.6,[38.5,89],[38.5,95],[42,99],[51,102],[59,100]);
road(1.7,[81,87],[91,89],[99,90],[106,88],[114,88]);
road(1.52,[95,90],[94,97],[96.5,105.5],[95,108],[84,112],[76,112]);
road(1.68,[43,111],[55,114],[68,114],[76,111]);
road(1.6,[48.5,119],[48,122],[49,125]);
road(1.6,[82.5,119],[82,122],[84,125]);
for(const {y,gaps} of VILLA_TERRACE_PROTECT)
 for(const x of gaps)road(2.34,[x+.5,y-2.2],[x+.5,y+2.6]);
// Rounded plazas leave the building fronts and the market visually distinct.
for(const [x,y,u,v,r] of [[70,88.6,79,88.6,7.65],[68,99.8,88,99.8,3.8],[51,65.6,60,65.6,3.9],[21,66,29,66,2.7],[29,86,44,86,3.6],[97,96,105,96,3.1],[14,81,18,81,3.4]])
 add([x,y],[u,v],r,true);
function fraction(s,x,y){return Math.max(0,Math.min(1,((x-s.x)*s.dx+(y-s.y)*s.dy)*s.inv))}
export function connectPatio(x,y,w){
 if(x<8||x>111||y<53||y>110)return;
 x+=.5;y+=1.3;
 let near=Infinity,target;
 for(const s of roads){
  const t=fraction(s,x,y),u=s.x+t*s.dx,v=s.y+t*s.dy;
  // Prefer a landing in front, on the same level.
  if(VILLA_TERRACE_PROTECT.some(b=>Math.min(y,v)<b.y+.5&&Math.max(y,v)>b.y+.5&&x>b.x&&x<b.x+b.w))continue;
  const d=Math.hypot(u-x,v-y)+(v<y-.6?3:0);
  if(d<near){target=[u,v];near=d}
 }
 if(target)add([x,y],target,1.14);
 const half=Math.max(1.2,Math.min(4,w*.42));
 add([x-half,y-.9],[x+half,y-.9],1.53);
}
export function connectPorch(x,y,approach){
 if(x<8||x>111||y<53||y>110)return;
 // Trace the accessible approach from the already-sited home instead of
 // drawing a shortcut through a neighbouring footprint or retaining wall.
 const first=[x+.5,y+.03], route=[first,...approach.map(([u,v])=>[u+.5,v+.5])];
 add([x-.38,y+.06],[x+1.38,y+.06],.66);
 for(let i=1;i<route.length;i++)add(route[i-1],route[i],.67);
}
export function quarter(x,y,base){
 if(x<5||x>114||y<50||y>=123||!['grass','path','pave'].includes(base.k))return null;
 const list=bins.get(Math.floor(y/8)*32+Math.floor(x/8));
 let d=-20,square=-20;
 if(list)for(const s of list){
  const t=fraction(s,x,y),u=x-s.x-t*s.dx,v=y-s.y-t*s.dy;
  const q=s.r-Math.sqrt(u*u+v*v);
  if(s.plaza)square=Math.max(square,q);
  d=Math.max(d,q);
 }
 if(d>0)return {k:square>0?'patio':'calzada',d,court:square};
 if(base.k==='pave'&&y<118.9)return {k:'grass',d:-d};
 return null;
}
// Staggered courses of pale limestone, ceramic bands at the public squares.
export function paving(x,y,d,square){
 const e=d*16,band=square*16;
 const j=Math.floor(y/7),dy=y%7;
 const seed=(Math.imul(j,165667)+379)>>>0;
 const width=10+seed%5,u=x+(seed>>4&15),i=Math.floor(u/width),dx=u%width;
 const n=(Math.imul(i,315943)^Math.imul(j,73471))>>>0;
 const a=terrainArt[square>0?5:6],k=((x&63)+(y&63)*64)*3;
 const f=(a[k]-162)*.20+(n%13-6);
 if(e<.95)return [113,85,58];
 if(e<4.8){
  if(e<1.8)return [244,216,160];
  if(e>4||((x+y*2)%17===0))return [161,118,85];
  return [215+f,168+f,119+f];
 }
 if(band>0&&band<4.8)return band<1||band>4?[224,199,147]:[160,97,68];
 const light=f+(dy===0||dx===0?-22:dy===1||dx===1?10:dy===6?-6:0);
 return square>0?[209+light,168+light,133+light]:[215+light,193+light,155+light];
}
