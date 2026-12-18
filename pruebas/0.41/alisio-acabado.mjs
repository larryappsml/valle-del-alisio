/** Outdoor art only. Native 16×16, no collision, light sources or extra props. */
export const quayAccent=.56;
const quayPale=[212,193,160];
const quaySeam=[163,151,131];
export function quayWalkInk(c,u,v){
 // Same courses and silhouettes as the quay: only the limestone ramp changes.
 const mortar=v%8===0||(u+(v<8?0:4))%8===0;
 const t=quayAccent*(mortar?.66:1);
 return c.map((z,i)=>Math.round(z+((mortar?quaySeam:quayPale)[i]-z)*t));
}

// The first corridor is north of the bridge plate. Leave the estribo/pier,
// water movement and bank collision to the existing renderer.
export const pilotRibera=(x,y)=>x>=142&&x<=146&&y>=141&&y<=148;
export function shortBankTongue(wx,wy,u,v){
 const along=wy*16+v;
 const run=Math.floor(along/11);
 const n=(Math.imul(run+389,1664525)>>>16)&7;
 // Same pixel profile along the uninterrupted bank; no per-tile reset.
 const t=((along%11)+11)%11;
 const lobe=[0,1,1,2,3,3,2,1,0,0,0][(t+n)%11];
 return 1+lobe+(Math.floor((wx*16+u)/64)%2===0&&lobe===3?1:0);
}
