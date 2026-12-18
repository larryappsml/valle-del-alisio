/** Native paint-only transitions. Materials, shoreline collisions and paths do
 * not change. Tile-local motifs are stored as indexed 1px art, not stretched. */
const blades=[1,1,2,3,2,1,0,1,2,3,1,0,1,2,1,0];
const breakUp=[0,1,2,1,0,-1,-1,0,2,3,2,1,0,-1,0,1];
const maps={
 shell:['.hh.','hlld','ddh.'],
 stone:['.hl.','hlld','.dd.'],
 sticks:['...h','..ld','hl..','.d..'],
 scruff:['h..h','.hl.','hldh','.d..'],
 sprig:['..h.','h.ld','.hl.','..d.'],
 clover:['.hh.','hlhd','.hd.','..d.'],
 flower:['.hh.','hlhh','.hd.','..d.'],
};
const colors={
 shell:[[250,223,187],[226,186,153],[190,155,122]],
 stone:[[232,209,170],[217,191,148],[179,148,103]],
 sticks:[[220,181,125],[188,147,98],[162,125,81]],
 scruff:[[213,185,119],[183,162,94],[165,137,83]],
};
const palette={spring:[189,151,87],summer:[195,152,85],autumn:[177,133,81],winter:[179,151,111]};
export const isVegetation=k=>k==='grass'||k==='snow';
const sideD=(u,v)=>[v,15-u,15-v,u];
const edgeCol=(i,u,v)=>i%2?v:u;
const mix=(c,t,a)=>c.map((v,i)=>Math.round(v+(t[i]-v)*a));
const clamp=v=>Math.min(255,Math.max(0,v));
const shade=(c,n)=>c.map(x=>clamp(x+n));
const hash=(x,y,n=0)=>{let r=Math.imul(x+793,1597334677)^Math.imul(y-911,3812015801)^Math.imul(n+23,1284865837);r=Math.imul(r^(r>>>16),73244475);return (r^(r>>>15))>>>0;};

/** One site per five cells, randomized within each block. This distribution
 * does not depend on sampling order or chunk coordinates. */
export function biomeAccent(x,y){
 const block=Math.floor(x/5);
 return x-block*5===hash(block,y,17)%5?1+hash(x,y,28)%5:0;
}
export function coastalBands(adj,variant,u,v){
 let strength=0,fringe=0,veg=-1;
 const d=sideD(u,v);
 for(let i=0;i<4;i++){
  if(!isVegetation(adj[i]))continue;
  const phase=(edgeCol(i,u,v)+variant+3*i)&15;
  const lip=blades[phase],limit=8+breakUp[phase];
  if(d[i]<lip&&lip-d[i]>fringe){fringe=lip-d[i];veg=i;}
  if(d[i]<limit)strength=Math.max(strength,d[i]>=limit-2?.53:1);
 }
 return {strength,fringe,veg};
}
export function dryLimestone(c,u,v,variant,season,strength){
 const ocre=palette[season]??palette.spring;
 const q=hash(u>>1,v>>1,variant)%41;
 const base=shade(ocre,q===0?-14:q===1?10:hash(u>>2,v>>2,variant)%5-2);
 return mix(c,base,strength);
}
export function drawBiomeDetail(c,k,u,v,variant,accent,season){
 if(!accent||k==='grass'&&season==='winter')return c;
 const id=(k==='sand'?['shell','stone','scruff','sticks','shell']:k==='path'?['stone','sticks','scruff','stone','sticks']:['sprig','sprig','clover','clover','flower'])[accent-1];
 const data=maps[id],x=4+(variant%5),y=4+((variant>>1)%5);
 const xi=(variant&1)?3-(u-x):u-x;
 const ch=xi<0?undefined:data[v-y]?.[xi];
 const tone=ch==='h'?0:ch==='l'?1:ch==='d'?2:-1;
 if(tone<0)return c;
 if(k==='grass'){
  if(id==='flower'&&tone<2)return mix(c,tone===0?[224,199,127]:[246,225,164],.56);
  return shade(c, tone===0?(id==='clover'?7:10):tone===1?-7:-16);
 }
 return mix(c,colors[id][tone],id==='shell'?.73:.61);
}
