/** Local coastal corrections: original atlas IDs and actual surveyed landings. */
const placements=new Map([
 ['244:9:147',[14,145]],    // West Candil: water → stone at the quay corner.
 ['244:63:147',[59,147]],  // Originally inside the lonja footprint.
 ['26:19:151',[17,150]],   // Salt barrels now stand on the broad timber deck.
]);
export function litoralPiecePosition(id,x,y){
 return placements.get(id+':'+x+':'+y)??null;
}

// A two-step dogleg around the tree at (199,83); all marked squares previously
// allowed passage. This is wayfinding paint, not a road carved through trunks.
const approach=new Set([
 '191,82','192,82','193,82',
 '191,83','192,83','193,83','194,83','195,83','196,83','197,83','198,83',
 '198,84','199,84','200,84','201,84','202,84','202,83'
]);
export function mirtoApproach(x,y,c,base){
 if(x<191||x>203||y<82||y>=85||c?.solid||c?.apron||c?.paint||!['grass','path'].includes(base.k))return null;
 return approach.has(Math.floor(x)+','+Math.floor(y))?{k:'path',d:base.d}:null;
}

const reeds=[2,2,3,2,1,1,2,3,4,3,2,2,1,2,3,2];
const mud=[[69,131,136],[82,132,126],[97,139,112],[110,142,99]];
export function marshEdge(u,v,adj,variant){
 const coords=[v,15-u,15-v,u], across=[u,v,15-u,15-v];
 let d=99;
 for(let side=0;side<4;side++){
  const depth=coords[side];
  if(adj[side]==='water'&&depth<reeds[(across[side]+variant)%16]&&depth<d)d=depth;
 }
 return mud[d]??null;
}
