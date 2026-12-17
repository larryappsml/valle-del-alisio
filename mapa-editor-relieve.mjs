// Contornos de la base jugable 0.38.3 empleada en el proyecto original de TileMap Studio.
// Conservados aquí para mantener coherentes los pies de roca y la lámina de agua con las teselas importadas.
// The colour trace includes shadows, boats and roofs. Close these false holes
// with contours in play coordinates, preserving sub-tile sand and grass edges.
import {material} from './plano-suelo.mjs';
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
for(const line of [
 [[18.5,33.5],[18.5,36],[21,38],[23,41],[29,42],[36,42],[41,44]],
 [[14,41],[16,41],[21,38],[26,39],[28,39]],
 [[8.5,35],[11,37],[16,37],[18.5,36]],
 [[153.5,75],[153.5,78.5],[158,79],[162,82.8],[189,82.8]],
 [[148,72],[153,71],[158,72],[159,76],[158,79]],
 [[148,72],[147,75],[148,78],[150,78.5],[153.5,78.5]],
 [[147,122],[161,120],[180,124],[191,131],[197,138],[210,139],[223,139],[239,132],[249,125],[265,120]],
 [[146,138],[161,141],[172,150],[186,149],[197,138]],
 [[141,152],[158,154],[172,150],[179,163],[186,170],[187,183]],
 [[210,135],[210,139],[212,149],[221,155],[239,158],[251,151],[272,144],[277,139]],
 [[221,155],[216,167],[207,175],[187,183]],
 [[216,167],[227,176],[238,177],[253,177],[268,174],[276,160],[272,144]],
 [[239,132],[241,122],[234,113],[217,109],[207,100]],
 [[239,158],[242,170],[238,177]],
 [[116,121],[103,116],[95,115],[82,118],[74,130]],
 [[48,117],[46,123],[49,131]],
 [[19,160],[19,166],[14,167],[15,164]]
]){
 for(let i=1;i<line.length;i++){
  const [a,b]=line[i-1],[c,d]=line[i],u=c-a,v=d-b;
  for(let j=(Math.min(b,d)-4)>>3;j<=(Math.max(b,d)+4)>>3;j++)
  for(let k=(Math.min(a,c)-4)>>3;k<=(Math.max(a,c)+4)>>3;k++){
   const key=j*40+k;
   if(!trails.has(key))trails.set(key,[]);
   trails.get(key).push({a,b,u,v,inv:1/(u*u+v*v)});
  }
 }
}
function trail(x,y){
 let d=16;
 for(const {a,b,u,v,inv} of trails.get((y>>3)*40+(x>>3))||[]){
  const t=Math.max(0,Math.min(1,((x-a)*u+(y-b)*v)*inv));
  d=Math.min(d,(x-a-u*t)**2+(y-b-v*t)**2);
 }
 const w=Math.sqrt(d)-1.25;
 return w<0?area('path',-w):area('grass',w);
}
export function terrainAt(x,y){
 x+=.16*Math.sin(y*1.7)+.065*Math.cos(y*3+x);
 y+=.135*Math.sin(x*1.5)+.055*Math.cos(x*3+y);
 // A continuous channel from the lake to the falls. Blend the two banks at the fork.
 if(x>108&&x<155&&y>109){
  const u=128+10*Math.sin((Math.min(y,151)-124)*.072)-Math.max(0,y-151)*.065+1.6*Math.sin((y-151)*.23);
  const width=4+6*Math.max(0,Math.min(1,(154-y)/10));
  const d=Math.min(width-Math.abs(x-u),y-109);
  const reach=y<122?Math.max(d,headwater(x,y),lake(x,y)):d;
  if(reach>0){
   const reed=y<120?Math.max(...marshReeds.map(p=>p(x,y))):-1;
   if(reed>0)return area('marsh',Math.min(reed,reach));
   return area('water',reach);
  }
  if(y>121&&x>=119)return trail(x,y);
 }
 if(x<119&&y>=119){
  const d=Math.min(bay(x,y),-cape(x,y));
  if(d>0)return area('water',d);
  if(y<152&&x>16&&x<73&&y>143&&d>-.8)return area('quay',-d);
  if((d>-1.35&&(x<12||y>153&&x<50))||(y>158&&x<44&&d>-2.25&&Math.sin(x*.69+y*.94)>.53))return area('rock',Math.min(3,-d));
  const a=town(x,y);if(a>0)return area('pave',Math.min(a,-d));
  if(x>=73&&y>147&&d>-6)return area('sand',-d);
  return trail(x,y);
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
 if(x>6&&x<42&&y>33&&y<45){
  const k=trail(x,y);
  if(k.k==='path')return k;
  if(material(x/1.2,y/1.2).k==='path')return k;
 }
 const m=material(x/1.2,y/1.2);
 if(m.k==='water'&&(y>115||y>48&&y<117||x<113&&y>124||x>181||x<55||x>64&&y<44))return area('grass');
 if(m.k==='rock'&&y>117&&x<158&&x>110)return area('grass');
 if(m.k==='rock'&&y>53&&y<103&&x<117)return area('grass');
 if(m.k==='field'&&x>=190)return area('grass');
 if(m.k==='pave'&&x>160&&y>113)return area('grass');
 if(m.k==='water'&&x>117&&x<151&&y>149&&y<156)return area('water',2);
 return m;
}
