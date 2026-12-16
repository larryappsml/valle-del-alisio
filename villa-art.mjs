/** Original limestone ledges, wet steps and hillside landmarks on the native 16 px grid. */
import {ART_UNITS_PER_PIXEL as U,TILE_PIXELS as N} from './pixel-grid.mjs';
import {HIGH_VILLA_ID} from './villa-relief.mjs';
import {isPlazaWall,paintPlazaWall,isPlazaStair,paintPlazaStair} from './villa-plaza.mjs';
const ink='#4c473a';
const colors={
 spring:['#6d7650','#84934e','#a6b251','#c0c765','#6a5a46','#897453','#a38b5f','#bca773','#d8c28c','#514d40'],
 summer:['#778050','#8e964b','#b0aa56','#cbc370','#70624c','#947f5d','#b29a6f','#ccaf7b','#e2c992','#544a3a'],
 autumn:['#897647','#9d8b50','#bea45f','#dcc172','#725447','#947456','#b49061','#ccac78','#e6c88c','#564639'],
 winter:['#738a88','#95a7a1','#b0beb4','#d4ddd1','#676d69','#858980','#a5a393','#bcb7a1','#d8d0b9','#535c5b']
};
const seeded=(x,y,n=0)=>{let a=Math.imul(x+713,1597334677)^Math.imul(y+57,3812015801)^Math.imul(n+13,1284865837);a=Math.imul(a^(a>>>13),74234407);return ((a^(a>>>16))>>>0)/4294967296;};
const cliff=k=>k==='cliff'||k==='cliff-low';
export const reliefGround=k=>cliff(k)||k==='stair'||k==='slope';
export const reliefMeadow=k=>k==='cliff'?'grass':k==='cliff-low'?'darkGrass':k==='slope'||k==='stair'?'path':k;
function brush(g,x,y){
 return (c,u,v,w=1,h=1)=>{if(w>0&&h>0){g.fillStyle=c;g.fillRect(x+u*U,y+v*U,w*U,h*U);}};
}
function polygon(p,c,verts){
 const a=verts.map(([,y])=>y);
 for(let y=Math.min(...a);y<Math.max(...a);y++){
  const hits=[],Y=y+.5;
  for(let i=0;i<verts.length;i++){
   const [x0,y0]=verts[i],[x1,y1]=verts[(i+1)%verts.length];
   if(Y>=Math.min(y0,y1)&&Y<Math.max(y0,y1))hits.push(x0+(Y-y0)*(x1-x0)/(y1-y0));
  }
  hits.sort((x,y)=>x-y);
  for(let i=1;i<hits.length;i+=2){const x=Math.round(hits[i-1]);p(c,x,y,Math.round(hits[i])-x);}
 }
}
function ledge(p,x,y,k,land,a){
 const low=k==='cliff-low',west=cliff(land(x-1,y)),east=cliff(land(x+1,y)),lower=cliff(land(x,y+1));
 // The surface bends instead of ending in a straight tile-height horizon.
 const start=(u)=>low?0:Math.round(2+2*Math.sin((x*16+u)*.18)+1.4*Math.sin((x*16+u)*.052));
 const foot=u=>lower?16:Math.min(16,(low?12:14)+Math.round(2*Math.sin((x*16+u)*.26)+1.2*Math.cos((x*16+u)*.09)));
 for(let u=0;u<N;u++){
  const top=Math.max(0,start(u)),min=(west?0:Math.max(0,5-u*2))+(east?0:Math.max(0,(u-12)*2));
  const b=Math.max(top+min,foot(u)-min),base=low?5:6;
  p(a[9],u,b,1,1);
  p(a[4],u,top+min,1,b-top-min);
  for(let j=top+min;j<b-1;j++){
   const n=x*16+u;
   const band=Math.floor((j+y*16+Math.sin(n*.27)*2)/4.2);
   const shift=Math.floor(seeded(band,77)*6),depth=j+ y*16;
   const col=(n+shift+Math.floor(depth/8))%7;
   const r=seeded(Math.floor((n+shift)/7),band,3);
   let tone=base+(r>.43?1:0);
   if(col===0||Math.floor((depth+Math.sin(n*.27)*2)*2)%8===0)tone=5;
   if(col>1&&col<5&&seeded(n,depth,3)>.81)tone=Math.min(8,tone+1);
   if(j===b-2)tone=4;
   p(a[tone],u,j);
  }
  if(!low&&min===0){
   p(a[2],u,top-1);p(a[1],u,top+1,1,2);
   if(u%4!==1)p(a[0],u,top+3);
   if(u%7===1)p(a[5],u,top+5);
   if(u%6===0)p(a[3],u,top-2);
  }
 }
 if(!lower){
  for(let j=0;j<4;j++){
   const u=2+Math.floor(seeded(x,y,j+26)*12),v=foot(u)+Math.floor(seeded(x,y,j+37)*3);
   if(v>17)continue;
   p(a[4],u,v,2);p(a[7],u,v-1);
  }
 }
 if(!low)for(const u of [3,11])if(seeded(x,y,u+4)>.57){
  p(a[0],u,start(u)+3,2,4);p(a[1],u+1,start(u)+5,2,3);p(a[2],u+2,start(u)+7);
 }
}
function stairs(p,x,y,land,a){
 const left=land(x-1,y)!=='stair',right=land(x+1,y)!=='stair';
 for(let j=0;j<16;j+=4){
  const cut=(seeded(x,y,j+5)>.74?1:0);
  p(a[4],0,j,16,4);p(a[7],1,j,14,2);p(a[8],0,j,16);p(a[6],1,j+2,14);
  for(let i=3;i<15;i+=7){p(a[6],i+cut,j,1,2);p(a[5],i+cut,j+2,1);}
 }
 if(left||right){
  const u=left?0:14;
  p(a[9],u,0,2,16);p(a[7],u,0,1,16);p(a[8],u,-1,2,2);
  p(a[6],u,14,2,2);
 }
 if(land(x,y-1)!=='stair')for(let u=1;u<15;u+=4){
  p(a[7],u,-2,3);p(a[6],u+1,-3,2);
 }
 if(land(x,y+1)!=='stair')for(let u=2;u<15;u+=4){
  p(a[5],u,16,3);p(a[6],u+1,17,2);
 }
}
function slope(p,x,y,land,a){
 const left=land(x-1,y)!=='slope',right=land(x+1,y)!=='slope';
 for(let u=0;u<16;u++){
  const wave=Math.round(Math.sin((x*16+u)*.18)*2);
  p('#926d4630',u,3+wave,1,8);
  p('#fff4ab43',u,2+wave,1,1);
  if(u%2)p(a[7],u,11+wave);
 }
 for(let i=0;i<9;i++){
  const u=1+Math.floor(seeded(x,y,i+99)*14),v=Math.floor(seeded(x,y,i+55)*15);
  p(a[5],u,v,2);p(a[8],u,v-1,1);
 }
 if(left||right)for(let y=0;y<16;y+=6){
  const u=left?0:13;
  p(a[4],u,y,3,5);p(a[7],u,y,2,4);p(a[8],u,y,2);
 }
}
export function paintVillaRelief(g,land,map,season){
 if(map!=='town'&&map!==HIGH_VILLA_ID)return;
 const pal=colors[season]||colors.spring;
 for(let y=0;y<30;y++)for(let x=0;x<39;x++){
  if(land(x,y)!=='cliff'||land(x+1,y)==='cliff'||isPlazaWall(map,x,y))continue;
  const dy=land(x+1,y+1)==='cliff'?1:land(x+1,y-1)==='cliff'?-1:0;
  if(!dy)continue;
  const p=brush(g,(x+1)*N*U,(y+Math.min(0,dy))*N*U);
  const c=dy>0?[[ -4,9],[1,10],[5,18],[6,24],[-3,23],[-6,17]]:[[-6,19],[-3,12],[4,9],[6,17],[2,24],[-4,25]];
  polygon(p,pal[9],c);polygon(p,pal[5],c.map(([a,b])=>[a,b-2]));
  p(pal[7],dy>0?-2:1,14,2,4);p(pal[1],dy>0?-1:1,11,2);
 }
 for(let y=0;y<30;y++)for(let x=0;x<40;x++){
  const k=land(x,y);if(!reliefGround(k))continue;
  const p=brush(g,x*N*U,y*N*U);
  if(cliff(k)&&isPlazaWall(map,x,y))paintPlazaWall(p,x,y,['spring','summer','autumn','winter'].indexOf(season));
  else if(cliff(k))ledge(p,x,y,k,land,pal);
  else if(k==='stair'&&isPlazaStair(map,x,y))paintPlazaStair(p,x,y,land,['spring','summer','autumn','winter'].indexOf(season));
  else if(k==='stair')stairs(p,x,y,land,pal);
  else slope(p,x,y,land,pal);
 }
}
export function paintVillaWaterfall(g,ox,oy,time){
 const p=brush(g,ox+33*N*U,oy+12*N*U),t=Math.floor(time/90)%12;
 const dark='#398da8',mid='#5bc4cc',light='#a8e5de',foam='#ecfaec';
 // Dark pool and submerged stones are broad; the sheet narrows through the lip,
 // then opens into a scalloped skirt rather than a rectangular insert.
 polygon(p,'#31636e75',[[-23,13],[-12,10],[9,9],[26,12],[32,24],[30,40],[19,47],[-12,46],[-22,39],[-26,26]]);
 for(const [x,y,n] of [[-21,-4,0],[-16,4,1],[-19,15,0],[-14,23,1],[22,-3,1],[24,8,0],[24,19,1],[21,26,0]]){
  polygon(p,'#688376',[[x-5,y+5],[x-3,y],[x+5,y-2],[x+8,y+1],[x+10,y+6],[x+6,y+9],[x-3,y+8]]);
  p(n?'#acac8b':'#95aa96',x-3,y+1,8,2);
  p('#738f79',x-2,y+4,10,2);
  p('#3e7578',x+2,y+7,6,2);
 }
 polygon(p,dark,[[-17,-8],[-1,-10],[12,-9],[25,-7],[20,-2],[18,10],[20,19],[24,29],[27,32],[17,37],[-5,37],[-16,34],[-20,31],[-16,22],[-13,12],[-12,1]]);
 polygon(p,mid,[[-16,-6],[-4,-8],[13,-7],[23,-5],[18,-1],[15,11],[17,21],[22,31],[15,34],[1,36],[-11,33],[-16,29],[-12,19],[-10,9],[-11,-2]]);
 polygon(p,'#7ed8d3',[[-8,-5],[3,-7],[16,-6],[14,2],[10,12],[12,20],[16,28],[7,32],[-8,28],[-7,21],[-6,9]]);
 p(light,-13,-5,32);p(light,-8,-4,22);p(foam,-5,-4,11);p(foam,8,-5,6);
 for(let i=0;i<16;i++){
  const y=(t*3+i*8)%28,x=-12+i*2+Math.floor(Math.max(0,y-18)*(i<7?-.18:.17));
  p(i%5===0?foam:i%3===0?light:'#7fbfbe',x,y,i%4===0?2:1,4+i%6);
 }
 for(let j=0;j<20;j++){
  const x=-19+Math.floor(seeded(j,t,45)*46),y=29+Math.floor(seeded(j,3,59)*15)-Math.floor(Math.abs(x-3)/10);
  p(light,x,y,2+j%5,j%3===0?2:1);p(j%2?foam:'#a4dacb',x+1,y,2);
 }
 p(light,-10,38,10);p(light,9,38,13);p('#89c9be',-6,43,14);p('#89c9be',13,45,7);
}

function pillar(p,x,y,h,c){
 p('#655a48',x+1,y+1,5,h);p(c,x,y,5,h);p('#f0d7a3',x,y,1,h-1);
 for(let j=4;j<h;j+=5)p('#a88f62',x+1,y+j,3);
}
export function drawVillaProp(g,kind,x,y,o={}){
 if(!kind.startsWith('villa-'))return false;
 const p=brush(g,x+16,y+28),snow=o.season==='winter';
 if(kind==='villa-bell'){
  p('#314f3b46',-25,-1,51,5);
  p(ink,-20,-8,40,9);p('#d8c3a0',-19,-7,38,5);p('#e8d5ae',-16,-11,32,4);
  pillar(p,-14,-36,27,'#c7ab7c');pillar(p,10,-36,27,'#c1a579');
  p(ink,-17,-39,36,5);p('#b6824d',-9,-34,18,3);
  polygon(p,'#547564',[[-19,-39],[-13,-46],[0,-51],[13,-46],[19,-39]]);
  polygon(p,'#7f9274',[[-18,-40],[-11,-46],[0,-49],[5,-46],[-1,-40]]);
  p('#bfc191',-14,-41,12);p('#314b44',-18,-39,36,2);
  polygon(p,'#784f39',[[-5,-29],[4,-29],[6,-17],[-7,-17]]);
  polygon(p,'#d7ad64',[[-3,-29],[3,-29],[5,-19],[-5,-19]]);
  p('#f3d288',-3,-26,2,6);p('#8b623b',-7,-18,14,2);p('#aa7851',-1,-16,3,2);
  p('#315a48',-21,-4,6,3);p('#74945c',-20,-6,5,3);
 }else if(kind==='villa-wash'){
  p('#3f524c58',-24,-1,52,5);
  polygon(p,ink,[[-24,-13],[17,-13],[24,-6],[21,1],[-24,1]]);
  polygon(p,'#c4ae85',[[-25,-15],[19,-15],[24,-8],[20,-3],[-25,-3]]);
  polygon(p,'#498e91',[[-20,-13],[14,-13],[19,-8],[16,-6],[-20,-6]]);
  p('#a4d5ba',-17,-12,7);p('#83c2b1',-7,-8,13);p('#d0e4b7',4,-10,5);
  p('#e9cfa1',-25,-4,46,2);p('#948060',-21,-2,39,2);
  pillar(p,-25,-23,10,'#b29b6d');p('#7b806b',-25,-23,9,3);p('#b0ded0',-17,-19,1,6);
  p('#d7ba82',17,-17,6,4);p('#a2784d',18,-18,4);
 }else if(kind==='villa-trellis'){
  p('#40644b3b',-24,-1,47,5);
  for(const u of [-21,16])pillar(p,u,-29,30,'#a47950');
  p('#6b5740',-24,-30,49,6);p('#c3925c',-23,-30,47,2);
  for(let i=0;i<8;i++){
   const u=i*6-23,v=-31+(i%3);
   p(snow?'#c5d5c6':'#577548',u,v,7,5);p(snow?'#dce4d5':'#829652',u+1,v,6,2);
   p('#4e6d4d',u+2,v+5,3,3+i%3);p(i%3?'#a8789b':'#d18baf',u+3,v+4,2,2);
  }
  p('#b68b53',-14,-12,28,4);p('#715743',-13,-8,27,3);p('#866849',-11,-5,2,5);p('#866849',10,-5,2,5);
 }else if(kind==='villa-lavender'){
  const seed=o.seed||1; p('#49584750',-7,0,15,2);
  p('#5e794b',-5,-2,10,3);p('#83a35e',-4,-3,8,2);
  for(let i=0;i<5;i++){
   const a=-5+i*2,b=3+Math.floor(seeded(seed,i)*6);
   p('#647d55',a,-1-b,1,b);p(snow?'#b8c5bd':i%2?'#ad7fd9':'#915cbe',a,-b-2,2,3);
   p(snow?'#dce6db':'#d7a4e7',a,-b-3);
  }
 }else if(kind==='villa-arch'){
  p('#233e4050',-21,-1,42,6);
  for(const x of [-17,12])pillar(p,x,-26,28,'#b8a67e');
  polygon(p,'#b9a67d',[[-21,-27],[-17,-36],[15,-36],[20,-29],[20,-22],[12,-22],[7,-28],[-7,-28],[-12,-22],[-21,-22]]);
  p('#e4d1a5',-19,-36,37,2);p('#827c61',-19,-31,39,1);
  p('#63765a',-18,-26,4,4);p('#8c985f',13,-34,5,2);p('#9bc4b2',-13,-37,25,2);
 }else if(kind==='villa-seat'){
  p('#36524847',-23,0,47,5);
  for(const u of [-18,16]){
   p('#655e50',u,-7,4,8);p('#9d8b67',u+1,-6,2,7);
   p('#6b5c46',u,-13,2,5);
  }
  p('#6f644e',-23,-5,46,5);
  p('#cda878',-22,-7,44,4);p('#e4c995',-21,-8,42,1);
  p('#725937',-21,-16,42,5);p('#a8885d',-20,-17,40,4);
  p('#dbb782',-19,-17,38,1);p('#b99b63',-19,-14,38,1);
  p('#905947',-16,-16,1,2);p('#905947',16,-16,1,2);
 }else return false;
 return true;
}
