// The colour trace includes shadows, boats and roofs. Close these false holes
// with contours in play coordinates, preserving sub-tile sand and grass edges.
import {material} from './plano-suelo.mjs';
import {northStationApproach} from './north-station-approaches.mjs';
function polygon(points){
 return (x,y)=>{
  let inside=false,best=1e6;
  for(let i=0,j=points.length-1;i<points.length;j=i++){
   const [a,b]=points[j],[c,d]=points[i],u=c-a,v=d-b;
   if((b>y)!==(d>y)&&x<a+u*(y-b)/v)inside=!inside;
   const t=Math.max(0,Math.min(1,((x-a)*u+(y-b)*v)/(u*u+v*v)));
   best=Math.min(best,(x-a-u*t)**2+(y-b-v*t)**2);
  }
  return (inside?1:-1)*Math.sqrt(best);
 };
}
const bay=polygon([[0,131],[7,135],[9,143],[16,149],[29,149],[36,148],[58,149],[70,148],[76,154],[80,155],[87,158],[91,163],[89,166],[81,170],[94,172],[102,176],[111,180],[116,188],[118,195],[-3,195]]);
const cape=polygon([[7,162],[10,161],[10,159],[15,157],[18,158],[21,157],[25,160],[25,164],[32,166],[35,169],[40,169],[44,173],[42,176],[38,176],[36,179],[29,178],[22,178],[18,176],[13,176],[8,174],[7,170],[5,168]]);
// The Mirto reads as an approximately oval water body; the wetlands are a separate reach.
const lake=polygon([[114,67],[117,62],[125,58],[139,54],[153,53],[166,54],[179,58],[187,63],[191,71],[190,82],[187,91],[181,99],[173,105],[160,110],[147,111],[135,108],[128,105],[122,100],[118,94],[115,85],[114,77]]);
const headwater=polygon([[132,102],[142,104],[144,110],[138,118],[131,122],[120,120],[112,117],[115,113],[123,112],[128,108]]);
const marshReeds=[
  polygon([[123,112],[126,111],[130,112],[132,115],[129,117],[125,117],[122,115]]),
  polygon([[139,111],[144,111],[145,114],[141,116],[137,116],[138,113]]),
  polygon([[121,117],[123,117],[124,120],[119,120],[116,119]])
];
const westernWalk=polygon([[113,89],[117,92],[121,97],[126,99],[131,98],[133,101],[130,105],[126,104],[122,102],[119,100],[116,97],[113,94]]);
const island=polygon([[136,74],[141,67],[151,64],[161,64],[171,69],[174,77],[169,85],[160,86],[148,84],[139,81]]);
const quay=polygon([[132,94],[142,93],[149,95],[151,101],[146,104],[132,104],[128,101]]);
const plaza=polygon([[7,62],[40,52],[94,51],[103,66],[115,78],[120,97],[114,103],[99,105],[86,107],[72,104],[58,107],[36,106],[30,111],[12,108],[6,91]]);
const town=polygon([[14,134],[22,130],[52,128],[73,129],[95,134],[106,139],[109,146],[103,151],[70,154],[25,152],[12,146]]);
const pond=polygon([[261,42],[266,38],[276,37],[282,41],[280,46],[272,48],[264,46]]);
const spring=polygon([[65,33],[73,30],[87,29],[96,32],[94,38],[82,41],[71,40]]);
const field=polygon([[203,14],[218,13],[219,28],[212,43],[204,43]]);
const area=(k,d=3)=>({k,d});
// Centre lines in world tiles. Bin by 8-tile blocks so only local paths are sampled.
const trails=new Map();
const smooth=.22;
function roundCorners(points){
 const out=[points[0]];
 for(let i=1;i<points.length-1;i++){
  const [a,b]=points[i-1],[x,y]=points[i],[c,d]=points[i+1];
  const ax=x+(a-x)*smooth,ay=y+(b-y)*smooth,bx=x+(c-x)*smooth,by=y+(d-y)*smooth;
  for(let n=0;n<=4;n++){
   const t=n/4,m=1-t;
   out.push([m*m*ax+2*t*m*x+t*t*bx,m*m*ay+2*t*m*y+t*t*by]);
  }
 }
 out.push(points.at(-1));return out;
}
for(const [points,radius] of [
 [[[40.5,14],[41.4,15.2],[42.9,15.9],[43,19.5],[43,20.8],[45.4,21.5],[46.9,22.4],[47.1,24.3],[45,26.2],[43.9,27.5],[46.7,28.5]],1.08],
 [[[22.9,35],[22.8,36.4],[21,38]],1.08],
 [[[95,150],[94.6,154],[92.4,156.1],[89.7,157.2]],1.28],
 [[[95,153],[101,154.6],[106,154],[110.3,151.6],[114,147]],1.16],
 [[[18.5,33.5],[18.5,36],[21,38],[23,41],[29,42],[36,42],[41,44]],1.25],
 [[[14,41],[16,41],[21,38],[26,39],[28,39]],1.25],
 [[[8.5,35],[11,37],[16,37],[18.5,36]],1.25],
 [[[153.5,75],[153.5,78.5],[158,79],[162,82.8],[189,82.8]],1.25],
 [[[148,72],[153,71],[158,72],[159,76],[158,79]],1.25],
 [[[148,72],[147,75],[148,78],[150,78.5],[153.5,78.5]],1.25],
 [[[147,122],[161,120],[180,124],[191,131],[197,138],[210,139],[223,139],[239,132],[249,125],[265,120]],1.25],
 [[[172,150],[186,149],[197,138]],1.25],
 [[[172,150],[179,163],[186,170],[187,183]],1.25],
 [[[210,135],[210,139],[212,149],[221,155],[239,158],[251,151],[272,144],[277,139]],1.25],
 [[[221,155],[216,167],[207,175],[187,183]],1.25],
 [[[216,167],[227,176],[238,177],[253,177],[268,174],[276,160],[272,144]],1.25],
 [[[239,132],[241,122],[234,113],[217,109],[207,100]],1.25],
 [[[239,158],[242,170],[238,177]],1.25],
 [[[116,121],[103,116],[95,115],[82,118],[74,130]],1.25],
 [[[48,117],[46,122],[49.5,123],[51.8,124.5],[52,128.8]],1.38],
 [[[19,160],[19,166],[14,167],[15,164]],1.25],
 [[[17,167],[20,170],[24,172],[29,171],[32,170],[35,170]],1.25],
 [[[255.5,124],[254,121],[253,119],[251.5,117]],1.25],
 [[[86.1,39],[86.6,41.5],[89,42],[93,43],[96,41]],1.25],
 [[[87.5,46],[86,44.5],[84.5,44],[83.5,43]],1.25],
 [[[276,145],[277.5,143.5],[278,141]],1.25],
 [[ [74,129],[88,126],[99,128],[106,132],[112,138],[117,138],[124,138] ],1.37],
 [[ [99,145],[104,146],[112,146.5],[121,149],[126,152],[133,152] ],1.34],
 [[ [112,138],[112,142],[109,146.4] ],.98],
 [[ [117,148],[115.7,151.5],[114.5,155.5],[115,160],[116,165],[118,169],[120,175],[121.7,179] ],1.28],
 [[ [114.7,155.5],[112.5,157.5],[109.7,160.3],[107.9,165] ],1.18],
 [[ [149,122],[155,123],[158,128],[157,133],[154,137],[149,138] ],1.31],
 [[ [154,138],[164,141],[172,146],[172,150] ],1.38],
 [[ [141.5,152],[144,152],[149,151.65],[155,152],[162,152],[167,151],[172,150] ],1.31],
 [[ [87.5,50],[88.5,46],[90,44],[93,43] ],1.34],
 [[ [18,163],[18,160],[17,157] ],1.05],
]){
 const line=roundCorners(points);
 for(let i=1;i<line.length;i++){
  const [a,b]=line[i-1],[c,d]=line[i],u=c-a,v=d-b;
  for(let j=(Math.min(b,d)-4)>>3;j<=(Math.max(b,d)+4)>>3;j++)
  for(let k=(Math.min(a,c)-4)>>3;k<=(Math.max(a,c)+4)>>3;k++){
   const key=j*40+k;
   if(!trails.has(key))trails.set(key,[]);
   trails.get(key).push({a,b,u,v,r:radius,inv:1/(u*u+v*v||1)});
  }
 }
}
function trail(x,y){
 let d=4;
 for(const {a,b,u,v,inv,r} of trails.get((y>>3)*40+(x>>3))||[]){
  const t=Math.max(0,Math.min(1,((x-a)*u+(y-b)*v)*inv));
  const q=(x-a-u*t)**2+(y-b-v*t)**2,lim=d+r;
  if(lim>0&&q<lim*lim)d=Math.sqrt(q)-r;
 }
 const w=d+.045*Math.sin(x*5+y*3)+.052*Math.sin(x*2-y*4);
 return w<0?area('path',-w):area('grass',w);
}
function riverside(x,y,reach){
 const t=trail(x,y);
 if(t.k==='grass'&&reach>-.9)return {k:'grass',d:-reach,bank:true};
 return t;
}
/** Keep the southern wood walkable, but retire the marked dead-end past
 * the working junction to Candil beach. Painting only (never route logic).
 * The sloped cutoff preserves the westbound leg of the fork. */
export function disusedRiberaTrail(x,y,base,c){
 const westEdge=y<157.8?115.65-(y-156.2)*.92:113.8;
 if(base?.k!=='path'||y<156.2||y>=181||x<westEdge||x>125||
    c?.apron||c?.resource||c?.paint||c?.facade!=null)return null;
 return {k:'grass',d:2};
}
export function terrainAt(x,y){
 const northX=x,northY=y;
 x+=.16*Math.sin(y*1.7)+.065*Math.cos(y*3+x);
 y+=.135*Math.sin(x*1.5)+.055*Math.cos(x*3+y);
 // Uniones cortas dibujadas a escala, no parches rectangulares encima del suelo.
 const apron=(x>42&&x<55&&y>121&&y<127)||(x>248&&x<257&&y>115&&y<125)
   ||(x>82&&x<97&&y>40&&y<48)||(x>273&&x<282&&y>141&&y<147);
 if(apron){const a=trail(x,y);const wet=(x<99&&y<48&&spring(x,y)>.1);
  if(a.k==='path'&&!wet)return a;}
 // A continuous channel from the lake to the falls. Blend the two banks at the fork.
 if(x>108&&x<155&&y>109){
  const u=128+10*Math.sin((Math.min(y,151)-124)*.072)-Math.max(0,y-151)*.065+1.6*Math.sin((y-151)*.23);
  const t=Math.max(0,Math.min(1,(154-y)/11));
  const width=4+6*t*t*(3-2*t);
  const d=width-Math.hypot(x-u,Math.max(0,119-y)*1.5);
  const reach=y<122?Math.max(d,headwater(x,y),lake(x,y)):d;
  if(reach>0){
   const reed=y<120?Math.max(...marshReeds.map(p=>p(x,y))):-1;
   if(reed>0)return {k:'marsh',d:Math.min(reed,reach),depth:reach};
   return area('water',reach);
  }
  if(y>121&&x>=119)return riverside(x,y,reach);
 }
 if(x<119&&y>=119){
  const d=Math.min(bay(x,y),-cape(x,y));
  if(d>0)return area('water',d);
  if(y<152&&x>16&&x<73&&y>143&&d>-.8)return area('quay',-d);
  if((d>-1.35&&(x<12||y>153&&x<50))||(y>158&&x<44&&d>-2.25&&Math.sin(x*.69+y*.94)>.53))return area('rock',Math.min(3,-d));
  const a=town(x,y);if(a>0)return area('pave',Math.min(a,-d));
  const tide=6.2+.65*Math.sin(x*1.2)+.32*Math.cos(y*2.7);
  if(x>=73&&y>147&&d>-tide)return area('sand',Math.min(-d,tide+d));
  const aTrail=trail(x,y);
  return aTrail;
 }
 if(x>110&&x<195&&y>=50&&y<=121){
  const d=Math.min(Math.max(lake(x,y),headwater(x,y)),-island(x,y),-quay(x,y),-westernWalk(x,y));
  if(d>0)return area('water',d);
  const west=westernWalk(x,y);if(west>0)return area('path',west);
  if(quay(x,y)>0)return area('pave',quay(x,y));
  if(island(x,y)>0)return trail(x,y);
  if(d>-1.3)return area('grass',-d);
 }
 if(x<121&&y>49&&y<119){
  const a=plaza(x,y);
  if(a>0)return area('pave',a);
 }
 if(x>=199&&y<49){
  const d=pond(x,y);if(d>0)return area('water',d);
  const a=field(x,y);if(a>0)return area('field',a);
  const p=Math.min(Math.abs(x-220.5),Math.abs(y-45.5),Math.abs(y-24.8)+Math.max(0,230-x)+Math.max(0,x-259),Math.abs(x-257.5)+Math.max(0,23-y));
  return p<1.35?area('path',1.35-p):area('grass',p-1.35);
 }
 if(y>26&&y<43&&x>62&&x<99){
  const d=spring(x,y);if(d>0)return area('water',d);
 }
 if(x>202&&x<218&&y>129&&y<140){
  const plaza=5.6-Math.hypot(x-210.5,(y-134.4)*1.6);
  if(plaza>0)return area('pave',plaza);
 }
 if(x>=155&&y>111&&!(x>249&&y<128)&&!(x>266&&y<146))return trail(x,y);
 if(x>82&&x<98&&y>=42&&y<55){
  const connector=trail(x,y),base=material(x/1.2,y/1.2);
  if(connector.k==='path'&&['grass','path'].includes(base.k))return connector;
 }
 if(x>38&&x<50&&y>12&&y<30){
  const k=trail(x,y),base=material(x/1.2,y/1.2);
  if(k.k==='path'&&['grass','path'].includes(base.k))return k;
 }
 if(x>6&&x<42&&y>33&&y<45){
  const k=trail(x,y);
  if(k.k==='path')return k;
  if(material(x/1.2,y/1.2).k==='path')return k;
 }
 const m=material(x/1.2,y/1.2);
 const station=northStationApproach(northX,northY,m);if(station)return station;
 if(m.k==='water'&&(y>115||y>48&&y<117||x<113&&y>124||x>181||x<55||x>64&&y<44))return area('grass');
 if(m.k==='rock'&&y>117&&x<158&&x>110)return area('grass');
 if(m.k==='rock'&&y>53&&y<103&&x<117)return area('grass');
 if(m.k==='field'&&x>=190)return area('grass');
 if(m.k==='pave'&&x>160&&y>113)return area('grass');
 if(m.k==='water'&&x>117&&x<151&&y>149&&y<156)return area('water',2);
 return m;
}
