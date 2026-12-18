/** Two public foot connections below the station's built stairs.
 * The old blueprint left residual rock over both south approaches. Only the
 * cleared lanes below the retaining wall are regraded; the rail and ledge
 * remain authoritative and are never passed into this function as paths. */
const landings=Object.freeze([
 {x:145.5,top:37,lower:40.8,tail:42.9},
 {x:169.5,top:37,lower:41.7,tail:43.9},
].map(Object.freeze));
export function northStationApproach(x,y,source){
 if(y<37||y>=44||x<143||x>172||!['rock','grass','path','pave'].includes(source.k))return null;
 for(const {x:cx,top,lower,tail} of landings){
  // Broad landing against the five-tile stair, taper into a three-tile path.
  const taper=Math.max(0,Math.min(1,(y-top)/2.4));
  const half=2.1-.58*taper;
  const bottom=y<lower?tail-y:half-Math.max(0,y-lower)*.45;
  const d=Math.min(y-top,bottom,half-Math.abs(x-cx));
  if(d>0&&y<tail)return {k:'path',d};
 }
 return null;
}
