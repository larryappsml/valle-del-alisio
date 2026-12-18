/** Discrete modular paving boundaries, one map tile at 16×16. The cobbles
 * never leave their orthogonal lattice. Only the sod cap is curved. */
const grass=k=>k==='grass'||k==='snow';
const paved=k=>k==='villa'||k==='stone'||k==='plaza'||k==='quay';
const tabs=[
 [0,1,2,2,1,0,1,1,0,1,2,3,3,2,1,0],
 [0,0,1,2,3,3,2,1,0,1,1,0,0,1,2,0],
 [0,1,1,2,2,1,0,0,1,2,3,2,1,0,1,0],
 [0,0,1,1,0,1,2,3,3,2,1,0,1,2,1,0]
];
const rounding=[5,4,3,2,1];
const nib=[2,2,1];
const corners=[[0,3],[0,1],[2,1],[2,3]];
export const JOINT_CURB=1,JOINT_GRASS=2,JOINT_SNOW=3,JOINT_SHADE=4;
const sod=k=>k==='snow'?JOINT_SNOW:JOINT_GRASS;
export function pavingJoint(u,v,adj,diag,variant){
 const [n,e,s,w]=adj;
 const aa=[v,15-u,15-v,u],ss=[u,v,15-u,15-v];
 for(let i=0;i<4;i++){
  const [a,b]=corners[i],x=aa[b],y=aa[a];
  if(grass(adj[a])&&grass(adj[b])&&x<(rounding[y]||0))return sod(adj[b]);
  if(paved(adj[a])&&paved(adj[b])&&grass(diag?.[i])&&x<(nib[y]||0))return sod(diag[i]);
 }
 for(let i=0;i<4;i++){
  if(!grass(adj[i]))continue;
  const depth=aa[i],pattern=tabs[(variant+i)&3],intrusion=pattern[ss[i]];
  // A few blades cross the top, then the narrow south-facing stone reveal.
  // Never draw an equivalent vertical face on the west, east or south edge.
  if(i===0&&depth<3){
   if(intrusion===3&&depth===0)return sod(adj[i]);
   return JOINT_CURB;
  }
  if(i===0)continue;
  if(depth<intrusion)return sod(adj[i]);
  if(intrusion>=2&&depth===intrusion)return JOINT_SHADE;
 }
 return 0;
}
