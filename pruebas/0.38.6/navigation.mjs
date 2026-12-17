/** A* on the four-neighbour movement graph; the caller owns collisions. */
const DIRS=[[0,1],[1,0],[0,-1],[-1,0]];
export function shortestWalk(start,goal,{canStep,isGoal,reach=0,keyOf}){
 const rank=(a,b)=>a.f-b.f||a.h-b.h||a.order-b.order;
 const open=[],seen=new Map();let order=0;
 const push=n=>{
  let i=open.length;open.push(n);
  while(i>0){const parent=(i-1)>>1;if(rank(open[parent],n)<=0)break;open[i]=open[parent];i=parent;}
  open[i]=n;
 };
 const pop=()=>{
  const top=open[0],last=open.pop();if(!open.length)return top;
  let i=0;
  while(i*2+1<open.length){
   let child=i*2+1;
   if(child+1<open.length&&rank(open[child+1],open[child])<0)child++;
   if(rank(open[child],last)>=0)break;
   open[i]=open[child];i=child;
  }
  open[i]=last;return top;
 };
 const add=(x,y,n)=>{
  const key=keyOf(x,y),g=n?n.g+1:0;
  if(seen.has(key)&&seen.get(key).g<=g)return;
  const h=Math.max(0,Math.abs(x-goal.x)+Math.abs(y-goal.y)-reach);
  const a={x,y,g,h,f:g+h,order:order++,parent:n,key};seen.set(key,a);push(a);
 };
 add(start.x,start.y,null);
 while(open.length){
  const n=pop();if(seen.get(n.key)!==n)continue;
  if(!n.h&&isGoal(n.x,n.y)){
   const result=[];
   for(let p=n;p.parent;p=p.parent)result.push({x:p.x,y:p.y});
   return result.reverse();
  }
  for(const [dx,dy] of DIRS){
   const x=n.x+dx,y=n.y+dy,last=seen.get(keyOf(x,y));
   if(last&&last.g<=n.g+1||!canStep(n.x,n.y,dx,dy))continue;
   add(x,y,n);
  }
 }
 return null;
}
