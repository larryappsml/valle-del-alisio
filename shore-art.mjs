/* Pixel-art shores for Valle del Alisio: opaque water, animated only at its surface. */
const T=32;
const DIRECTIONS=[[0,-1],[1,0],[0,1],[-1,0]];
const COLORS={
 spring:{deep:[30,97,128],water:[50,146,153],light:[95,180,167],shallow:'#89c5a5',edge:'#ba9a6a',wet:'#c3a472',sand:'#e2bc82',foam:'#eaf4d3',glint:'#b6e0c3',stem:'#3b7955',reed:'#78a760',reedLight:'#a7c373',rush:'#88644c',shadow:'#397f75'},
 summer:{deep:[26,103,143],water:[48,153,164],light:[103,191,171],shallow:'#8dc9ac',edge:'#c29966',wet:'#cba876',sand:'#ebca8a',foam:'#f7f5d6',glint:'#bde4cc',stem:'#457b51',reed:'#7da55b',reedLight:'#b1c16d',rush:'#937047',shadow:'#3f827a'},
 autumn:{deep:[45,99,124],water:[68,141,147],light:[108,177,156],shallow:'#9dbf97',edge:'#af895e',wet:'#bea06e',sand:'#d5b17d',foam:'#f1e8ca',glint:'#c6d9bb',stem:'#657d53',reed:'#9fa369',reedLight:'#c3b676',rush:'#976d52',shadow:'#577e68'},
 winter:{deep:[47,91,117],water:[77,134,148],light:[121,169,170],shallow:'#a7bdb5',edge:'#999a91',wet:'#b0ada3',sand:'#c5c6b7',foam:'#e7ece0',glint:'#c1d9d3',stem:'#667a68',reed:'#98a388',reedLight:'#c4c6a9',rush:'#8b7865',shadow:'#588281'}
};
const SEASONS={primavera:'spring',verano:'summer',otoño:'autumn',invierno:'winter'};
const isWater=k=>k==='water'||k==='deepWater'||k==='bridge';
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
const smooth=(a,b,x)=>{const u=clamp((x-a)/(b-a),0,1);return u*u*(3-2*u)};
const hash=(x,y,n=0)=>{let h=Math.imul(x+8191,1597334677)^Math.imul(y+4081,3812015801)^Math.imul(n+29,1284865837);h=Math.imul(h^(h>>>16),73244475);return ((h^(h>>>16))>>>0)/4294967296};
const mix=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t));
const rgb=a=>'#'+a.map(v=>clamp(v,0,255).toString(16).padStart(2,'0')).join('');
const columns={};
for(const [season,p] of Object.entries(COLORS)){
 columns[season]=[false,true].map(sea=>Array.from({length:36},(_,i)=>{
  const t=i/35;
  return rgb(t<.54?mix(p.deep,p.water,t/.54):mix(p.water,p.light,(t-.54)/.46));
 }));
}
const stamps=new Map(), coastDepth=new WeakMap(), STAMPS_MAX=300;
const sideKinds=(x,y,land)=>DIRECTIONS.map(([dx,dy])=>land(x+dx,y+dy)||'grass');
const frame=(g,x,y,color,u,v,w,h)=>{if(w<=0||h<=0)return;g.fillStyle=color;g.fillRect(x+u,y+v,w,h)};
function edge(g,x,y,side,color,u,v,w,h){
 if(!color||w<=0||h<=0||v>=T)return;
 u=Math.max(0,u);w=Math.min(T-u,w);v=Math.max(0,v);h=Math.min(T-v,h);
 if(side===0)frame(g,x,y,color,u,v,w,h);
 if(side===1)frame(g,x,y,color,T-v-h,u,h,w);
 if(side===2)frame(g,x,y,color,u,T-v-h,w,h);
 if(side===3)frame(g,x,y,color,v,u,h,w);
}
function profile(global,sea,side){
 // Horizontal and vertical profiles are in world units: adjacent tiles join at their edges.
 return Math.round((sea?4:2)+Math.sin(global*.125+side*.9)*1.5+Math.sin(global*.290+3)*.65+Math.sin(global*.041+.8)*1.75);
}
function distanceToDry(x,y,land,sea){
 if(!sea)return 2;
 let d=10;
 // Coastal depth only; sampling across tile boundaries keeps horizon bands from embossing the grid.
 for(let v=-4;v<=4;v++)for(let u=-7;u<=7;u++){
  const n=Math.hypot(u,v);
  if(n<d&&!isWater(land(x+u,y+v))&&x+u>=0&&x+u<40&&y+v>=0&&y+v<30)d=n;
 }
 return d;
}
function bankReeds(g,x,y,tx,ty,side,k,p){
 if(side!==1&&side!==3||hash(tx,ty,18+side)>.53)return;
 const along=8+Math.floor(hash(tx,ty,53+side)*15),base=side===1?T-4:4;
 for(let i=0;i<5;i++){
  const v=clamp(along+i*2-4,9,28),lean=i%3-1,h=Math.min(v-2,6+Math.floor(hash(tx,ty,31+i)*12)),u=base+(side===1?-1:1)*(i%3);
  frame(g,x,y,p.shadow,u-2,v,5,1);
  frame(g,x,y,p.stem,u,v-h+3,1,h-2);
  frame(g,x,y,p.reed,u+lean,v-h,1,6);
  frame(g,x,y,p.reedLight,u+lean,v-h,1,2);
  if(i===1||i===3){frame(g,x,y,p.rush,u+lean,v-h+1,2,4);frame(g,x,y,p.sand,u+lean,v-h+1,1,1);}
  else if(i%2===0){frame(g,x,y,p.reed,u-1,v-h+6,3,1);frame(g,x,y,p.reed,u+1,v-h+5,2,1);}
 }
}
function staticWater(g,x,y,tx,ty,near,d,sea,season,p){
 const ramp=columns[season][sea?1:0],wx=tx*T,wy=ty*T,mask=near.map(k=>!isWater(k)),stride=4;
 frame(g,x,y,ramp[sea?Math.round(clamp(22-d[0]*2.35,5,21)):20],0,0,T,T);
 for(let v=0;v<T;v+=stride)for(let u=0;u<T;u+=stride){
  const px=wx+u,py=wy+v;
  const broad=(Math.sin(px*.041+py*.056)+Math.sin(px*.088-py*.031+1))*.022;
  const shoreDist=Math.min(mask[0]?v:35,mask[1]?31-u:35,mask[2]?31-v:35,mask[3]?u:35);
  const shore=(1-smooth(5,32,shoreDist))*(sea?.24:.20);
  const depth=sea?((1-u/T)*d[0]+u/T*d[1])*(1-v/T)+((1-u/T)*d[2]+u/T*d[3])*(v/T):0;
  const t=sea?clamp(.68-depth*.060,.23,.68):.58;
  const j=Math.round(clamp(t+shore+broad,0,1)*35);
  frame(g,x,y,ramp[j],u,v,stride,stride);
 }
 for(let side=0;side<4;side++){
  if(!mask[side])continue;
  const k=near[side],start=side%2?wy:wx;
  for(let u=0;u<T;u+=2){
    const coast=profile(start+u,sea,side),sand=Math.max(1,coast),wet=sand+(sea?3:2);
    edge(g,x,y,side,p.shallow,u,0,2,wet+(sea?7:4));
    edge(g,x,y,side,p.wet,u,0,2,wet);
    edge(g,x,y,side,k==='stone'&&hash(tx,ty,side*27+u)<.32?p.edge:p.sand,u,0,2,sand);
    if((start+u)%7<4)edge(g,x,y,side,p.edge,u,Math.max(0,sand-1),2,1);
    if((start+u)%17<3)edge(g,x,y,side,p.light?rgb(p.light):p.shallow,u,wet+(sea?7:4),1,1);
  }
  if(!sea)bankReeds(g,x,y,tx,ty,side,k,p);
 }
 if(!sea&&!mask.some(Boolean)&&hash(tx,ty,91)>.975){
   const u=7+Math.floor(hash(tx,ty,92)*16),v=9+Math.floor(hash(tx,ty,93)*12);
   frame(g,x,y,p.shadow,u-1,v+2,10,3);frame(g,x,y,p.stem,u,v,8,4);
   frame(g,x,y,p.reed,u+1,v,6,2);frame(g,x,y,p.reedLight,u+1,v,3,1);
   if(hash(tx,ty,94)>.45){frame(g,x,y,'#e3b1a3',u+4,v-2,3,2);frame(g,x,y,'#f2d594',u+5,v-2,1,1);}
 }
}
function foamAndReflections(g,tx,ty,near,p,now,sea){
 const x=tx*T,y=ty*T,t=Math.floor((Number.isFinite(now)?now:0)/180);
 for(let side=0;side<4;side++){
  if(isWater(near[side]))continue;
  const start=side%2?y:x;
  for(let u=0;u<32;u+=2){
   const v=start+u,group=((v+(sea?1:-1)*t)%29+29)%29, swell=(Math.floor(t/2)+Math.floor(v/20))%6;
   if(group>=0&&group<(sea?15:9)){
    const wet=Math.max(1,profile(v,sea,side))+(sea?3:2),off=sea?2+Math.min(swell,5-swell):1+(swell%2);
    edge(g,x,y,side,p.foam,u,wet+off,2,1);
    if(sea&&group>4&&group<10)edge(g,x,y,side,p.shallow,u,wet+off+1,2,1);
   }
  }
 }
 // Sparse, smooth horizontal streaks; offsets sample absolute coordinates instead of a stamped pattern.
 for(let k=0;k<2;k++){
  if(hash(tx,ty,k+8)<(sea?.27:.65))continue;
  const drift=((t+Math.floor(hash(tx,ty,k+38)*11))%11)-5,phase=1+Math.min(drift+5,5-drift)*.16;
  const u=clamp(4+Math.floor(hash(tx,ty,k+41)*18)+Math.round(drift*.57),2,22);
  const v=5+Math.floor(hash(tx,ty,k+58)*20),span=Math.round((sea?7:5)*phase);
  frame(g,x,y,p.shallow,u,v,Math.min(T-u,span),1);
  if(drift>=-2&&drift<=2)frame(g,x,y,p.glint,u+2,v,Math.min(T-u-2,span-3),1);
 }
}
/** Complete paint of one water tile. x/y are tile indices, not canvas pixels. */
export function waterCurrent(g,x,y,land,season,now,sea=false){
 const name=COLORS[season]?season:SEASONS[season]||'spring',p=COLORS[name],near=sideKinds(x,y,land);
 // Interpolate depth at shared tile vertices so open sea does not reveal the grid.
 let approx=[0,0,0,0];
 if(sea){
  let depth=coastDepth.get(land);
  if(!depth){depth=new Map();coastDepth.set(land,depth);}
  const d=(u,v)=>{
   const pos=u*64+v;
   if(!depth.has(pos))depth.set(pos,distanceToDry(u,v,land,true));
   return depth.get(pos);
  };
  const vertex=(u,v)=>(d(u-1,v-1)+d(u,v-1)+d(u-1,v)+d(u,v))*.25;
  approx=[vertex(x,y),vertex(x+1,y),vertex(x,y+1),vertex(x+1,y+1)];
 }
 const key=[x,y,name,sea?1:0,...approx.map(v=>v.toFixed(2)),...near].join(':');
 let tile=stamps.get(key);
 if(!tile){
  let s=null;
  if(typeof OffscreenCanvas==='function')s=new OffscreenCanvas(T,T);
  else if(typeof document!=='undefined'&&typeof document.createElement==='function'){
   s=document.createElement('canvas');s.width=T;s.height=T;
  }
  const pen=s?.getContext('2d',{alpha:false});
  if(pen){staticWater(pen,0,0,x,y,near,approx,sea,name,p);tile=s;stamps.set(key,tile);if(stamps.size>STAMPS_MAX)stamps.delete(stamps.keys().next().value);}
 }
 if(tile)g.drawImage(tile,x*T,y*T);else staticWater(g,x*T,y*T,x,y,near,approx,sea,name,p);
 foamAndReflections(g,x,y,near,p,now,sea);
}
