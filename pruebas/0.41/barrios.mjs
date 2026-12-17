import {VILLA_STREETS,VILLA_TERRACE_PROTECT} from './villa-plan.mjs';
import {terrainArt} from './tierra-arte.mjs';

// Distances are in absolute cells. The same layout is used by the chunk worker.
const bins=new Map(),roads=[],tileMemo=new Map(),resolved=new Map();
function add(a,b,r,plaza=false){
 tileMemo.clear();resolved.clear();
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
/** Runs of roughly four cells along the dominant axis, with perpendicular
 * elbows. Never rotate or compress the stone to trace the survey vector. */
export function orthogonalStreet(pts){
 const path=[];
 const put=(x,y)=>{const a=path.at(-1);if(!a||a[0]!==x||a[1]!==y)path.push([x,y]);};
 for(let i=0;i<pts.length;i++){
  const [x,y]=pts[i].map(v=>Math.floor(v)+.5);
  if(i===0){put(x,y);continue;}
  const [a,b]=path.at(-1), dx=x-a,dy=y-b;
  if(!dx||!dy){put(x,y);continue;}
  const horizontal=Math.abs(dx)>=Math.abs(dy), main=horizontal?dx:dy,cross=horizontal?dy:dx;
  const n=Math.max(1,Math.round(Math.abs(main)/4));
  for(let j=1;j<=n;j++){
   const along=Math.round(main*j/n),step=Math.round(cross*j/n),before=Math.round(cross*(j-1)/n);
   if(horizontal){put(a+along,b+before);put(a+along,b+step);}
   else{put(a+before,b+along);put(a+step,b+along);}
  }
 }
 return path;
}
for(const {width,pts} of VILLA_STREETS)road(width*.43,...orthogonalStreet(pts));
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
// Authored axes and softly clipped corners, never a circular crop of a
// rectangle of paving. The ceramic compass rose is a separate inlay.
const courts=[
 [64,82,85,96,2],[65,97,91,103,1],[49,62,64,69,1],
 [19,64,31,69,1],[27,83,47,90,1],[95,94,108,99,1],[12,78,20,84,1]
];
const inCourt=(x,y)=>courts.some(([l,t,r,b,cut])=>{
 if(x<l||x>r||y<t||y>b)return false;
 return Math.min(x-l,r-x)+Math.min(y-t,b-y)>=cut;
});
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
// Snap the old survey to a native orthogonal tile mask. Survey curves still
// describe *which cells belong to a street*, never fractional pixels in the final.
const mask=(x,y,n=0)=>{
 let v=Math.imul(x+391,1597334677)^Math.imul(y-195,3812015801)^Math.imul(n+23,1284865837);
 v=Math.imul(v^(v>>>16),73244475);return (v^(v>>>15))>>>0;
};
function surveyTile(tx,ty){
 const key=ty*256+tx;
 if(tileMemo.has(key))return tileMemo.get(key);
 const x=tx+.5,y=ty+.5;
 const list=bins.get(Math.floor(y/8)*32+Math.floor(x/8));
 let d=-20;
 if(list)for(const s of list){
  const t=fraction(s,x,y),u=x-s.x-t*s.dx,v=y-s.y-t*s.dy;
  const q=s.r-Math.hypot(u,v);

  d=Math.max(d,q);
 }
 const court=inCourt(tx,ty);
 const tile={stone:d>0||court,court};
 tileMemo.set(key,tile);return tile;
}
export function villaPavingTile(tx,ty){
 const key=ty*256+tx;
 if(resolved.has(key))return resolved.get(key);
 let v=surveyTile(tx,ty);
 if(!v.stone&&ty>=105&&ty<=106&&tx>=50&&tx<=52)v={stone:true,court:false}; // low front apron at the existing door opening
 if(!v.stone){
  const adj=[surveyTile(tx,ty-1),surveyTile(tx+1,ty),surveyTile(tx,ty+1),surveyTile(tx-1,ty)];
  // Fill a lonely grass square enclosed on all four sides. Larger courtyards
  // and every continuous grass verge remain independent areas.
  if(adj.every(q=>q.stone))v={stone:true,court:adj.filter(q=>q.court).length>=2};
 }
 resolved.set(key,v);return v;
}
const turf={k:'grass',d:.58};
const grassMouth=[0,0,1,1,2,2,2,1,0,0,0,0,1,0,0,0];
export function quarter(x,y,base){
 if(x<5||x>114||y<50||y>=123||!['grass','path','pave'].includes(base.k))return null;
 const tx=Math.floor(x),ty=Math.floor(y),tile=villaPavingTile(tx,ty);
 if(!tile.stone)return (base.k==='pave'||(x>=11&&x<111&&y>=55&&y<118.9))&&y<118.9?turf:null;
 const u=Math.min(15,Math.floor((x-tx)*16)),v=Math.min(15,Math.floor((y-ty)*16));
 const n=!villaPavingTile(tx,ty-1).stone,s=!villaPavingTile(tx,ty+1).stone;
 const e=!villaPavingTile(tx+1,ty).stone,w=!villaPavingTile(tx-1,ty).stone;
 // Hand pixel-cut the corner in the one tile at the junction, never draw
 // a long diagonal or run a fixed-width outline around the whole road.
 const corner=[4,2,1,1];
 if((n&&w&&v<4&&u<corner[v])||(n&&e&&v<4&&15-u<corner[v])||
    (s&&w&&v>=12&&u<corner[15-v])||(s&&e&&v>=12&&15-u<corner[15-v]))return turf;
 const phase=mask(tx,ty)%16, mouth=(q)=>grassMouth[(q+phase)&15];
 // Where the player sees the far edge from the high side, grassy blades meet
 // the paving directly instead of being wrapped by another vertical curb.
 if((s&&15-v<mouth(u))||(w&&u<Math.max(0,mouth(v)-1))||(e&&15-u<Math.max(0,mouth(15-v)-1)))return turf;
 // A curb is a south-facing face at the *upper* edge of the lower street.
 // Break up the band at crossings, convex corners and small verge pockets.
 const northCurb=n&&(!w&&!e||u>=4&&u<=11)&&v<3;
 const grain=n||s||w||e;
 return {k:tile.court?'patio':'calzada',d:1,court:tile.court?1:0,edge:northCurb?1:grain?2:0};
}
// Stone courses are authored on a 16px grid. The two rows of each tile
// share world-space joints, so the painter has no rotated or rescaled stone.
export function paving(x,y,d,square,edge=0){
 const tx=x>>4,ty=y>>4,u=x&15,v=y&15;
 const j=y>>3,dy=y&7,du=(x+((j&1)?4:0))&7;
 const rock=mask((x+((j&1)?4:0))>>3,j,62);
 const base=square>0?[216,194,163]:[204,184,151];
 const a=terrainArt[square>0?5:6],k=((x&63)+(y&63)*64)*3;
 let v0=(rock%21-10)*.58+(a[k]-162)*.105;
 const joint=(dy===0||du===0),lip=dy===1&&du>=2&&du<=5;
 v0+=joint?-17:lip?8:dy===7?-5:0;
 if(edge===1){
  const m=mask(tx,ty,77)%11;
  if(v===0)return [193+m,176+m,132+m];
  if(v===1)return u%8===0?[155,128,95]:[174+m,150+m,114+m];
  if(v===2)return [153+m,133+m,103+m];
 }
 if(edge===2&&mask(x,y,81)%37===0)v0-=7;
 return base.map(z=>z+v0);
}
