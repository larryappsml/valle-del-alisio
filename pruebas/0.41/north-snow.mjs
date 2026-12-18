/** Blunt edges of the survey's scattered alpine snow are paint only.
 * Shape the banks with 16 px masks; never change snow collision or cliff rock. */
const edge=[3,3,4,4,5,4,3,3,2,2,3,4,4,3,3,2];
const open=k=>k==='grass'||k==='path';
export function snowDrift(u,v,adj,variant){
 const [n,e,s,w]=adj;
 const aa=[v,15-u,15-v,u],ss=[u,v,15-u,15-v];
 for(let i=0;i<4;i++)if(open(adj[i])&&aa[i]<edge[(ss[i]+variant)&15])return adj[i];
 const coords=[[u,v,w,n],[15-u,v,e,n],[15-u,15-v,e,s],[u,15-v,w,s]];
 for(const [x,y,a,b] of coords)if(open(a)&&open(b)&&x<12&&y<12&&
    (12-x-.5)**2+(12-y-.5)**2>144)return a==='path'||b==='path'?'path':'grass';
 return null;
}
