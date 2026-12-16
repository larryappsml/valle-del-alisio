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
const cape=polygon([[7,162],[13,158],[22,158],[25,165],[39,170],[43,175],[36,179],[18,177],[8,174]]);
const lake=polygon([[112,65],[116,60],[128,57],[139,54],[150,55],[161,53],[178,57],[188,62],[191,68],[187,75],[184,83],[189,90],[185,99],[179,106],[163,111],[143,114],[128,118],[117,121],[112,118],[130,109],[133,102],[128,94],[130,87],[126,78],[127,74],[118,71]]);
const island=polygon([[136,74],[141,67],[151,64],[161,64],[171,69],[174,77],[169,85],[160,86],[148,84],[139,81]]);
const quay=polygon([[129,91],[143,90],[153,95],[155,101],[149,104],[131,104]]);
const plaza=polygon([[7,62],[40,52],[94,51],[103,66],[115,78],[120,97],[114,103],[99,105],[86,107],[72,104],[58,107],[36,106],[30,111],[12,108],[6,91]]);
const town=polygon([[14,134],[22,130],[52,128],[73,129],[95,134],[106,139],[109,146],[103,151],[70,154],[25,152],[12,146]]);
const pond=polygon([[261,42],[266,38],[276,37],[282,41],[280,46],[272,48],[264,46]]);
const spring=polygon([[65,33],[73,30],[87,29],[96,32],[94,38],[82,41],[71,40]]);
const field=polygon([[203,14],[218,13],[219,28],[212,43],[204,43]]);
const area=(k,d=3)=>({k,d});
export function terrainAt(x,y){
 x+=.19*Math.sin(y*2.7)+.12*Math.cos(y*4+x);
 y+=.17*Math.sin(x*1.9)+.09*Math.cos(x*3+y);
 if(x<119&&y>=119){
  const d=Math.min(bay(x,y),-cape(x,y));
  if(d>0)return area('water',d);
  if(d>-1.2&&x<70)return area('rock',-d);
  const a=town(x,y);if(a>0)return area('pave',Math.min(a,-d));
  if(x>=73&&y>147&&d>-6)return area('sand',-d);
  if(x<45&&y>153)return area('grass',-d);
 }
 if(x>110&&x<195&&y>=50&&y<=121){
  const d=Math.min(lake(x,y),-island(x,y),-quay(x,y));
  if(d>0)return area('water',d);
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
 if(x>113&&x<155&&y>116){
  const u=128+10*Math.sin((y-124)*.072),width=y<147?10:4;
  const d=width-Math.abs(x-u);
  if(d>0)return area('water',d);
  if(d>-1.2)return area('grass',-d);
 }
 const m=material(x/1.2,y/1.2);
 if(m.k==='water'&&(y>48&&y<117||x<113&&y>124||x>181||x<55||x>64&&y<44))return area('grass');
 if(m.k==='rock'&&y>117&&x<158&&x>110)return area('grass');
 if(m.k==='rock'&&y>53&&y<103&&x<117)return area('grass');
 if(m.k==='field'&&x>=190)return area('grass');
 if(m.k==='pave'&&x>160&&y>113)return area('grass');
 if(m.k==='water'&&x>117&&x<151&&y>149&&y<156)return area('water',2);
 return m;
}
