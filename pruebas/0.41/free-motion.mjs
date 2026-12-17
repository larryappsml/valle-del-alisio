/** Continuous coordinates for animation/input; integer cells remain for interactions/save compatibility. */
export function unitVector(x,y){
 const m=Math.hypot(x,y);
 return m>1?{x:x/m,y:y/m}:{x,y};
}
export function approachPoint(x,y,tx,ty,step){
 const dx=tx-x,dy=ty-y,d=Math.hypot(dx,dy);
 return d<=step?{x:tx,y:ty,done:true}:{x:x+dx*step/d,y:y+dy*step/d,done:false};
}
export const cellOf=(x,y)=>({x:Math.round(x),y:Math.round(y)});
/** Probe the feet around a 0.39-cell player. Move one axis at a time to slide around corners. */
export function sweep(from,dx,dy,canStep,radius=.195){
 let {x,y}=from;const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/.14));dx/=n;dy/=n;
 const valid=(u,v)=>{
  const a=cellOf(x,y),b=cellOf(u,v);
  if((a.x!==b.x||a.y!==b.y)&&!canStep(a.x,a.y,b.x,b.y))return false;
  const px=[u-radius,u+radius],py=[v-radius,v+radius];
  for(const z of px){const c=cellOf(z,v);if(c.x!==b.x&&!canStep(b.x,b.y,c.x,b.y))return false;}
  for(const z of py){const c=cellOf(u,z);if(c.y!==b.y&&!canStep(b.x,b.y,b.x,c.y))return false;}
  // Protect solid diagonal corners without artificially expanding an open doorway.
  for(const z of px)for(const w of py){const c=cellOf(z,w);if(c.x!==b.x&&c.y!==b.y&&(!canStep(c.x,b.y,c.x,c.y)||!canStep(b.x,c.y,c.x,c.y)))return false;}
  return true;
 };
 for(let i=0;i<n;i++){
   // In free diagonals alternate which axis goes first; cardinal input never jitters.
   if(i%2&&dx&&dy){if(valid(x,y+dy))y+=dy;if(valid(x+dx,y))x+=dx;}
   else{if(dx&&valid(x+dx,y))x+=dx;if(dy&&valid(x,y+dy))y+=dy;}
 }
 return {x,y};
}
