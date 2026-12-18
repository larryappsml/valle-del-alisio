/** Shared landscape masks, native 16×16. Corners are rounded in the art only:
 * this module never changes terrain, routes, or physical collision. */
const N=16,R=13;
const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
const dirs=[[0,-1],[1,0],[0,1],[-1,0]];
export const green=k=>k==='grass'||k==='snow';
export const dry=k=>k==='path'||k==='sand';
const seed=(x,y,n=0)=>{let r=Math.imul(x+713,1597334677)^Math.imul(y-721,3812015801)^Math.imul(n+23,1284865837);r=Math.imul(r^(r>>>16),73244475);return (r^(r>>>15))>>>0;};
const lobes=[
 [0,1,2,2,1,0,0,1,1,0,0,0,1,2,1,0],
 [1,2,3,3,2,1,0,0,1,2,2,1,0,0,0,0],
 [0,0,1,1,0,0,1,2,3,3,2,1,0,1,1,0],
 [0,1,1,0,0,1,2,2,1,0,0,1,2,2,1,0]
];
const sidesSafe=(a,b)=>a===b||green(a)&&green(b)||dry(a)&&dry(b);
const code={grass:1,snow:2,path:3,sand:4};
const key=['','grass','snow','path','sand'];

export function contourContext(read,x,y){
 const k=read(x,y);
 if(!green(k)&&!dry(k))return null;
 const n=dirs.map(([dx,dy])=>read(x+dx,y+dy));
 const diagonals=corners.map(([dx,dy])=>read(x+dx,y+dy));
 const opposite=green(k)?dry:green, joins=n.map(opposite);
 // No invasion of stone, rock, marsh, or water even where three materials meet.
 const arcs=corners.map(([dx,dy],i)=>{
  const a=read(x+dx,y),b=read(x,y+dy);
  if(!opposite(a)||!opposite(b)||(!opposite(diagonals[i])&&!(green(k)&&sidesSafe(k,diagonals[i]))))return '';
  return a===b?a:green(k)&&[a,b].includes('path')?'path':b;
 });
 if(!joins.some(Boolean)&&!arcs.some(Boolean))return null;
 return {k,n,joins,arcs,x,y};
}

function shape(ctx,u,v){
 if(!ctx)return 0;
 const {k,n,joins,arcs,x,y}=ctx;
 const grass=green(k);
 for(let i=0;i<4;i++)if(arcs[i]){
  const [dx,dy]=corners[i],a=dx===1?15-u:u,b=dy===1?15-v:v;
  if(a<R&&b<R){
   // Pair a deep cut with the inverse deep fill. Perturb only the curve,
   // keeping both endpoints stable so adjacent tiles join without seams.
   const wobble=a<2||b<2?0:(seed((x*N+u)>>1,(y*N+v)>>1,31)%5)-2;
   if((R-a-.5)**2+(R-b-.5)**2>(R+wobble*.22)**2)return code[arcs[i]];
  }
 }
 if(!grass){
  const distances=[v,15-u,15-v,u];
  for(let i=0;i<4;i++)if(joins[i]){
   const tangential=i%2?v:u;
   const pattern=seed(x,y,i)%lobes.length,depth=lobes[pattern][tangential];
   if(distances[i]<depth)return code[n[i]];
  }
 }
 return code[k];
}

/** Generate current tile and its neighbor halo. Neighbor pieces contribute their own
 * shape to the halo: erosion/shadow cross chunks with no visible join. */
const cache=new Map();
export function contourTile(read,wx,wy){
 const center=contourContext(read,wx,wy);if(!center)return null;
 const context=[center,...dirs.map(([x,y])=>contourContext(read,wx+x,wy+y))];
 const signatures=context.map(q=>q?[q.k,...q.n,...q.arcs,[0,1,2,3].map(i=>seed(q.x,q.y,i)%lobes.length).join(''),q.x&1,q.y&1].join(':'):
  '-');
 // Corner noise uses absolute coordinates; keep per-tile cache identities.
 const id=[wx,wy,...signatures].join('/');
 if(cache.has(id))return cache.get(id);
 const out=new Uint8Array(N*N);
 const at=(u,v)=>{
  if(u>=0&&u<N&&v>=0&&v<N)return shape(center,u,v);
  const i=v<0?0:u>=N?1:v>=N?2:3;
  const [x,y]=dirs[i], c=context[i+1];
  return c?shape(c,u-x*N,v-y*N):code[center.n[i]]??0;
 };
 for(let v=0;v<N;v++)for(let u=0;u<N;u++){
  const t=at(u,v),isGrass=t===1||t===2;
  const n=at(u,v-1),e=at(u+1,v),s=at(u,v+1),w=at(u-1,v);
  const g=x=>x===1||x===2;
  const d=x=>x===3||x===4;
  const lip=isGrass&&[n,e,s,w].some(d);
  const shadow=!isGrass&&g(n);
  const speck=!isGrass&&!shadow&&![n,e,s,w].some(g)&&seed(wx*N+u,wy*N+v,11)%47===0&&
   [at(u,v-2),at(u+2,v),at(u,v+2),at(u-2,v)].some(g);
  out[v*N+u]=t|(lip?8:0)|(shadow?16:0)|(speck?32:0);
 }
 if(cache.size>=4096)cache.delete(cache.keys().next().value);
 cache.set(id,out);return out;
}
export function contourPixel(contour,i){
 const n=contour[i];
 return {material:key[n&7],lip:!!(n&8),shadow:!!(n&16),speck:!!(n&32)};
}
