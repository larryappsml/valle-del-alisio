import {tiles} from './azulejos.mjs';
import {nearBed,courtyard,accents,wildlife} from './primavera.mjs';
import {arbolPixel} from './arbolado.mjs';
import atlas from './piezas.mjs';
import {terrainAt} from './relieve.mjs';
import {paintGround} from './plano-suelo.mjs';
import {PLANO_ARBOLES,PLANO_ESCALERAS} from './plano-datos.mjs';
const W=288,H=192,S=1.2;
export const WORLD_BOUNDS={width:W,height:H,minX:0,minY:0,maxX:W,maxY:H};
const origins={farm:[218,17],town:[48,71],'villa-alta':[35,47],arrabal:[78,78],ridge:[0,20],'pine-pass':[83,10],station:[125,16],lake:[133,60],river:[107,115],port:[37,128],beach:[85,145],ranch:[223,61],'orchard-road':[187,77],ruins:[190,124],umbria:[246,108],festival:[208,161]};
export const ORIGINS=Object.fromEntries(Object.entries(origins).map(([m,[x,y]])=>[m,{x,y}]));
export const toWorld=(m,x,y)=>({x:x+ORIGINS[m].x,y:y+ORIGINS[m].y});
function district(x,y){
 if(y<48&&x>=201)return 'farm';
 if(y<45&&x<119)return x<66?'ridge':'pine-pass';
 if(y<44)return 'station';
 if(x<112&&y<119)return y<73?'villa-alta':x>=88&&y>85?'arrabal':'town';
 if(x<112&&y>=119)return y>150&&x>76?'beach':'port';
 if(x>193&&y<108)return x<227&&y>84?'orchard-road':'ranch';
 if(y<117&&x<194)return 'lake';
 if(x<154)return 'river';
 if(y>=163)return 'festival';
 return x>=246?'umbria':'ruins';
}
const grid=[],rows=Array.from({length:H},()=>[]),spots=new Map(),placed=new Map(),index=(x,y)=>x+y*W;
const get=(x,y)=>x>=0&&x<W&&y>=0&&y<H?grid[index(x,y)]:null;
function seed(x,y){
 let n=Math.imul(x+109,163729)^Math.imul(y+57,298711);
 n=Math.imul(n^(n>>>16),0x7feb352d);
 n=Math.imul(n^(n>>>15),0x846ca68b);
 return (n^(n>>>16))>>>0;
}
function owner(c,map){
 c.map=map;c.x=c.wx-ORIGINS[map].x;c.y=c.wy-ORIGINS[map].y;
}
for(let y=0;y<H;y++)for(let x=0;x<W;x++){
 const sample=terrainAt(x+.5,y+.5),c={wx:x,wy:y,ground:sample.k,base:sample};
 owner(c,district(x,y));grid.push(c);
}
function surface(x,y,k){
 const c=get(x,y);if(c){c.ground=k;c.paint=k}
}
const rect=(x,y,w,h,fn)=>{for(let v=y;v<y+h;v++)for(let u=x;u<x+w;u++)if(get(u,v))fn(u,v,get(u,v))};
function place(id,x=Math.floor(atlas[id].r[0]*3/16),y=Math.floor(atlas[id].r[1]*3/16),type='prop'){
 const a=atlas[id],o={id,x,y,type,kind:'piece'};
 if(!get(x,y))return;
 rows[y].push(o);if(!placed.has(id))placed.set(id,o);
 if(type==='house'){
  const l=Math.floor((a.a[0]-5)/16),r=Math.floor((a.w-a.a[0]-5)/16);
  rect(x-l,y-2,l+r+1,3,(u,v,c)=>{c.solid=true;c.facade=id;if(c.ground==='water')surface(u,v,'pave')});
  rect(x-1,y+1,3,2,(u,v,c)=>{if(!c.solid&&['rock','water'].includes(c.ground))surface(u,v,x<112?'pave':'path');c.apron=true});
 }else if(type==='tree')get(x,y).solid=true;
 return o;
}
const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
// Player plot remains at the save's native local coordinates.
// Terrace retaining walls, with passable stair openings.
for(const [x,y,w,gaps] of [[11,72,93,[32,61,87]],[10,94,50,[38]],[35,105,66,[43,76,96]],[13,118,86,[48,82]],[119,36,70,[145,169]],[207,48,70,[230,260]]]){
 for(let i=x;i<x+w;i++){
  const steps=gaps.some(z=>Math.abs(i-z)<=2);
  surface(i,y,steps?'stair':'rock');

 }
}

for(const [x,y,w,h] of PLANO_ESCALERAS){
 const a=Math.round(x*S),b=Math.round(y*S);
 if(a===201||a===193||a===233||a===242||a===197)continue;
 rect(a,b,Math.round(w*S),Math.round(h*S),(u,v)=>surface(u,v,'stair'));
}
for(const [x,y,w,h] of [[167,82,24,2],[102,121,49,2],[116,137,37,2],[120,151,46,2],[15,148,3,13],[25,150,36,2],[25,146,3,7],[45,150,2,13],[59,149,3,8],[60,149,11,2],[134,103,22,4],[139,105,2,8],[82,32,2,6]]){
 rect(x,y,w,h,(u,v,c)=>{if(c.ground==='water'||y===103||y===82||y>=148&&x<80)surface(u,v,'bridge')});
}
// Continuous decks across the traced river, and the landings of the fish market.
for(const [x,y,w,h,k] of [[121,121,26,2,'bridge'],[121,137,29,2,'bridge'],[130,151,27,2,'bridge'],[13,146,6,6,'bridge'],[22,30,2,6,'stair'],[8,30,2,6,'stair']]){
 rect(x,y,w,h,(u,v)=>surface(u,v,k));
}
for(const [x,y] of [[57,20],[57,24],[57,28],[136,187],[136,191]])place(170,x,y,'falls');
for(const id of [0,...range(8,17),228,241, ...range(262,277),243,54,73,74,75,78,79,...range(85,92),107,108,109,110,117,118,119,120,121,126,304,307,308,310,335,336,337,320]){
 const custom={73:[235,23],74:[250,25],75:[269,32],0:[15,165],265:[49,71],263:[38,61],264:[51,59],118:[145,28],228:[48,143],12:[46,133],85:[205,65],89:[201,76],88:[222,74],90:[212,81],91:[225,83],92:[237,76],79:[253,85]};
 place(id,...(custom[id]||[undefined,undefined]),'house');
}
for(const id of [1,5,6,7,...range(21,26),29,30,33,34,41,...range(55,59),61,62,63,64,65,66,68,71,72,76,77,80,81,82,83,84,93,94,95,104,105,106,111,112,113,114,115,125,127,128,132,133,140,141,143,144,235,236,237,239,240,251,252,254,279,280,282,283,284,286,293,294,295,296,297,298,299,300,301,306,309,315,316,317,318,319,321,322,323,327,328,329])place(id);
for(const [id,x,y] of [[255,74,88],[2,42,155],[3,33,157],[4,69,156],[233,53,158],[234,49,154],[230,31,145],[27,26,151],[28,26,152],[31,78,152],[32,58,150]])place(id,x,y,'deck');
for(let x=115;x<193;x+=2)place(124,x,33,'deck');
for(let x=117;x<193;x+=9)place(125,x,31);
for(let x=1;x<94;x+=5)place(163,x,4+seed(x,0)%4);
for(const [x,y] of [[35,80],[61,82],[85,87],[64,98],[77,97],[99,105],[41,91],[118,69],[183,66],[57,143],[39,147],[99,143],[201,94],[242,162]])place(244,x,y);
for(const [x,y,w,h,id] of [[204,15,12,25,287],[242,30,10,12,100],[200,91,20,13,102],[245,55,13,17,103],[273,55,13,20,103],[207,17,10,10,101]]){
 for(let j=y;j<y+h;j+=2)for(let i=x;i<x+w;i+=2)if(!get(i,j)?.solid)place(id===103?id:[100,101,102,288,289,290,291][Math.floor(j/5)%7],i,j);
}
for(const [x,y,n] of [[204,45,20],[244,45,7],[239,92,12],[241,105,22],[202,106,11],[9,119,14],[222,184,12]]){
 for(let i=0;i<n;i++)if(i!==Math.floor(n/2))place(96,x+2*i,y);
}
for(const [x,y] of [[75,88],[15,165],[252,88],[258,89],[275,94],[274,101],[245,97],[253,99],[267,98],[278,98]])if(x>200)place(x>266?83:84,x,y);
rect(73,87,4,2,(x,y,c)=>c.solid=true);
for(const [x,y] of [[61,109],[46,112],[78,112],[55,107],[85,105],[240,24]])place(248,x,y);
for(let x=44;x<81;x+=2)if(x<59||x>64)for(const y of [107,116])place(538,x,y);
const protectedPlot=(x,y)=>x>=221&&x<=242&&y>=18&&y<=42;
const crowns=new Set();
for(const [id,x,y] of [[35,16,85],[36,25,82],[37,32,80],[38,54,79],[39,42,79],[40,66,81],[42,102,65],[43,86,80],[45,101,82],[49,23,60],[50,61,60],[46,18,104],[229,76,144],[260,34,132],[230,51,146],[261,58,66],[242,83,82],[119,131,29],[120,160,29],[251,77,114],[57,42,146],[55,38,86],[56,28,87],[64,78,94],[254,70,94],[316,245,181],[316,234,181],[319,246,174],[141,180,185],[143,192,185],[327,260,118],[327,267,118]])place(id,x,y,(id<51||id===229||id===260)?'house':'prop');
for(let x=22;x<110;x+=3)for(let y of [55,74,108])if(!get(x,y).solid&&!get(x,y).apron&&seed(x,y)%4)place([156,551,552,157][seed(x,y)%4],x,y);
for(const [x,y] of [[20,74],[44,64],[56,72],[70,72],[89,68],[107,77],[96,89],[113,101],[39,103],[67,114],[42,115],[51,115],[89,115],[33,109],[31,149],[75,141],[54,135],[91,148],[55,141],[21,147],[101,147],[117,91],[115,68],[165,78],[145,73],[184,90],[143,114],[188,110]])if(!get(x,y).solid)place(146,x,y,'tree');

for(const [x,y] of [[12,76],[24,68],[33,64],[41,70],[57,66],[64,72],[78,64],[99,68],[105,65],[109,75],[26,89],[14,96],[34,102],[45,101],[57,102],[86,96],[93,86],[83,109],[39,112],[78,113],[103,102],[19,140],[51,137],[89,142],[109,141],[140,78],[163,76],[153,69],[255,27],[246,19]]){
 if(!get(x,y).solid)place(146,x,y,'tree');
}
for(let x=14;x<110;x+=7)for(let y of [74,106,115])if(!get(x,y).solid&&!get(x,y).apron)place(156,x,y);
for(const [x,y] of [[24,69],[30,70],[68,70],[76,69],[96,71],[16,93],[27,93],[60,91],[39,98],[77,86],[99,96],[65,106],[94,105],[48,140],[66,141]])place(66,x,y);
for(let x=237;x<285;x+=5)for(let y=4;y<14;y+=5)place(147,x,y,'tree');
for(let x=236;x<285;x+=2)for(let y=54;y<76;y+=2)if(x>242&&!(x<272&&x>258&&y<70))place(103,x,y);
for(let x=242;x<255;x+=2)for(let y=31;y<44;y+=2)place([287,289,290,101][Math.floor(y/4)%4],x,y);
for(let x=14;x<105;x+=6)for(let y of [77,104])if(!get(x,y).solid&&!get(x,y).apron)place(151,x,y);
for(let x=9;x<89;x+=9)if(x!==54)place(244,x,147);
for(const [id,x,y] of [[25,56,146],[26,68,149],[27,59,152],[28,61,155],[32,73,147],[29,54,154],[29,70,152],[30,57,149],[4,38,158],[28,45,158],[25,32,151],[26,19,151],[230,84,144],[235,96,173],[234,24,155],[238,104,168],[21,109,175],[33,98,169],[278,227,17],[284,229,24],[283,222,25],[156,232,23],[552,227,23],[155,242,23],[105,258,33],[104,263,36],[106,260,37],[106,258,38],[106,264,37],[155,243,22],[298,57,39],[297,13,35],[132,31,42],[113,24,43]])place(id,x,y);
for(const x of [221,225,229,233,237,241,245])place(147,x,13,'tree');
for(let x=216;x<245;x+=2)if(x!==220)place(96,x,16);
for(let y=29;y<=41;y+=2)place(552,240,y);
for(let x=60;x<=93;x+=5)place(157,x,111);
for(const [x,y] of [[26,91],[81,83],[62,90],[31,85],[72,70],[50,88],[95,102],[91,145]])place(69,x,y);

// Villa apretada como en el plano: casas sin puerta que forman manzanas en los huecos de
// adoquín. Cada una se prueba antes de fijarla: no puede tapar otra pieza ni cortar el paso
// a ninguna puerta, escalera o umbral de la villa. Los árboles sueltos de la plaza ceden
// su sitio a las casas.
{
 const box=[8,50,122,120],pool=[36,37,38,39,43,45,49,50,52,262,263,264,265,269,273,274,9,10,11,14,228];
 const rectOf=(id,x,y)=>{const a=atlas[id];return [x*16+8-a.a[0],y*16+15-a.a[1],a.w,a.h];};
 const taken=[],trees=new Map(),soft=new Set([151,156,157,551,552,553,554,559,154,155,158,159,160,66,69,248]);
 const treeCells=new Set(),treeAt=k=>treeCells.has(k);
 for(let y=box[1]-8;y<box[3]+8;y++)for(const o of rows[y]||[]){
  if((o.type==='tree'||soft.has(o.id))&&y>=box[1]&&y<box[3]&&o.x>=box[0]&&o.x<box[2]){trees.set(index(o.x,y)+'/'+o.id,o);if(o.type==='tree')treeCells.add(index(o.x,y));}
  else if(o.type!=='deck'&&o.type!=='wave')taken.push(rectOf(o.id,o.x,o.y));
 }
 const overlap=([x,y,w,h])=>taken.some(([u,v,a,b])=>x<u+a+2&&u<x+w+2&&y<v+b&&v<y+h);
 const goal=[];
 for(let y=box[1];y<box[3];y++)for(let x=box[0];x<box[2];x++){const c=get(x,y);if(c&&(c.apron||c.ground==='stair'))goal.push(index(x,y));}
 const walk=(x,y,block)=>{const c=get(x,y),k=index(x,y);return c&&(!c.solid||treeAt(k))&&!block.has(k)&&!['water','rock'].includes(c.ground);};
 const reach=block=>{
  const seen=new Set([index(72,91)]),q=[[72,91]];
  for(let i=0;i<q.length;i++){const [x,y]=q[i];
   for(const [u,v] of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]]){
    if(u<box[0]-6||u>box[2]+6||v<box[1]-6||v>box[3]+6)continue;
    const k=index(u,v);if(seen.has(k)||!walk(u,v,block))continue;seen.add(k);q.push([u,v]);}}
  return seen;
 };
 const base=reach(new Set()),need=goal.filter(k=>base.has(k));
 const drop=o=>{rows[o.y]=rows[o.y].filter(p=>p!==o);const c=get(o.x,o.y);if(c&&o.type==='tree'){c.solid=false;treeCells.delete(index(o.x,o.y));}trees.delete(index(o.x,o.y)+'/'+o.id);};
 let last=-1;
 for(let y=box[1]+4;y<box[3];y+=2)for(let x=box[0]+3;x<box[2]-3;x++){
  const id=pool[seed(x,y)%pool.length];if(id===last)continue;
  const a=atlas[id],r=rectOf(id,x,y),l=Math.floor((a.a[0]-5)/16),rr=Math.floor((a.w-a.a[0]-5)/16);
  if(r[0]<box[0]*16||r[0]+r[2]>box[2]*16||r[1]<box[1]*16)continue;
  const foot=new Set();let ok=true;
  for(let v=y-2;v<=y+2&&ok;v++)for(let u=x-l-1;u<=x+rr+1;u++){const c=get(u,v),k=index(u,v);
   if(!c||c.solid&&!treeAt(k)||c.apron||c.ground!=='pave'||c.paint){ok=false;break;}
   if(v<=y)foot.add(k);}
  if(!ok||overlap(r))continue;
  const after=reach(foot);if(need.some(k=>!after.has(k)))continue;
  for(const o of [...trees.values()]){const tx=o.x*16+8,ty=o.y*16+15;if(tx>r[0]-12&&tx<r[0]+r[2]+12&&ty>r[1]&&ty<=r[1]+r[3]+(o.type==='tree'?8:2))drop(o);}
  place(id,x,y,'house');taken.push(r);last=id;
 }
}

// Jardines: el adoquín que queda lejos de casas, umbrales y escaleras vuelve a ser hierba,
// así la villa son calles entre manzanas y huertos, no una explanada. El borde sale de un
// campo de distancias interpolado, nunca a escuadra.
const GARDEN=[6,48,124,122],GW=GARDEN[2]-GARDEN[0],GH=GARDEN[3]-GARDEN[1],gardenSD=new Float32Array(GW*GH).fill(-9);
{
 const inBox=(x,y)=>x>=GARDEN[0]&&x<GARDEN[2]&&y>=GARDEN[1]&&y<GARDEN[3];
 const gi=(x,y)=>(x-GARDEN[0])+(y-GARDEN[1])*GW;
 const far=new Uint8Array(GW*GH).fill(255),q=[];
 for(let y=GARDEN[1];y<GARDEN[3];y++)for(let x=GARDEN[0];x<GARDEN[2];x++){
  const c=get(x,y);
  if(!c||c.solid||c.apron||c.paint||c.ground!=='pave'){far[gi(x,y)]=0;q.push([x,y]);}
 }
 for(let i=0;i<q.length;i++){const [x,y]=q[i],d=far[gi(x,y)];
  for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++){const a=x+u,b=y+v;if(!inBox(a,b))continue;const k=gi(a,b);if(far[k]>d+1){far[k]=d+1;q.push([a,b]);}}}
 const garden=new Uint8Array(GW*GH);
 for(let y=GARDEN[1];y<GARDEN[3];y++)for(let x=GARDEN[0];x<GARDEN[2];x++){
  const k=gi(x,y);if(far[k]>=2&&Math.hypot(x-74,(y-88)*1.2)>11)garden[k]=1;
 }
 // Apertura: fuera las tiras de una casilla, para que queden céspedes redondeados.
 const open=new Uint8Array(GW*GH);
 for(let y=1;y<GH-1;y++)for(let x=1;x<GW-1;x++){let all=1;for(let v=-1;v<=1&&all;v++)for(let u=-1;u<=1;u++)if(!garden[x+u+(y+v)*GW]){all=0;break;}open[x+y*GW]=all;}
 for(let y=1;y<GH-1;y++)for(let x=1;x<GW-1;x++){const k=x+y*GW;if(!garden[k])continue;let any=0;for(let v=-1;v<=1&&!any;v++)for(let u=-1;u<=1;u++)if(open[x+u+(y+v)*GW]){any=1;break;}garden[k]=any;}
 // Distancia con signo (en casillas) al borde del jardín.
 const sd=(want)=>{const D=new Float32Array(GW*GH).fill(99),qq=[];
  for(let k=0;k<GW*GH;k++)if(garden[k]!==want){D[k]=0;qq.push(k);}
  for(let i=0;i<qq.length;i++){const k=qq[i],x=k%GW,y=(k/GW)|0;
   for(const [u,v,w] of [[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.41],[1,-1,1.41],[-1,1,1.41],[-1,-1,1.41]]){
    const a=x+u,b=y+v;if(a<0||b<0||a>=GW||b>=GH)continue;const j=a+b*GW;if(D[j]>D[k]+w){D[j]=D[k]+w;qq.push(j);}}}
  return D;};
 const ins=sd(1),out=sd(0);
 for(let k=0;k<GW*GH;k++)gardenSD[k]=garden[k]?ins[k]-.5:.5-out[k];
 for(let y=GARDEN[1];y<GARDEN[3];y++)for(let x=GARDEN[0];x<GARDEN[2];x++)if(garden[gi(x,y)]){const c=get(x,y);c.ground='grass';c.base={k:'grass',d:gardenSD[gi(x,y)]};}
}
function gardenAt(x,y){
 const u=x-.5-GARDEN[0]+.35*Math.sin(y*2.3)+.2*Math.sin(x*3.1+y),v=y-.5-GARDEN[1]+.35*Math.sin(x*2.1)+.2*Math.cos(y*2.9);
 if(u<0||v<0||u>=GW-1||v>=GH-1)return null;
 const i=u|0,j=v|0,fx=u-i,fy=v-j,o=i+j*GW;
 const t=gardenSD[o]+(gardenSD[o+1]-gardenSD[o])*fx,b=gardenSD[o+GW]+(gardenSD[o+GW+1]-gardenSD[o+GW])*fx;
 return t+(b-t)*fy;
}

function plant(x,y,id){
 const c=get(x,y);
 if(y>101&&x>143&&[[210,136,18,12],[221,155,15,8],[252,177,24,12],[187,182,14,9],[253,117,11,10],[277,142,8,7],[173,151,8,8],[185,170,8,6]].some(([u,v,w,h])=>((x-u)/w)**2+((y-v)/h)**2<1))return;
 if(x>=7&&x<=11&&y>=28&&y<=36||x>=21&&x<=24&&y>=28&&y<=36)return;
 if(x>=235&&y<15||x>198&&y>10&&y<47||x>162&&x<194&&y<19||x>130&&x<164&&y>26&&y<36)return;
 if(nearBed(x,y)||!c||protectedPlot(x,y)||c.solid||c.apron||c.ground!=='grass'||crowns.has(index(x,y)))return;
 rect(x-1,y-1,3,3,(i,j)=>crowns.add(index(i,j)));
 place(id,x,y,'tree');
}
for(const [u,v,r,k] of PLANO_ARBOLES){
 const x=Math.floor(u*S),y=Math.floor((v+r*.5)*S);
 plant(x,y,k==='cherry'?146:k==='pine'?148:x>215&&y<14?147:[145,152,153,557,558][seed(x,y)%5]);
}
for(let y=0;y<H;y++)for(let x=0;x<W;x++){
 const c=get(x,y),n=seed(x,y);
 if(c.solid||c.apron||nearBed(x,y)||protectedPlot(x,y))continue;
 if(Math.abs(x-210)<=5&&y>=131&&y<=138||x>=153&&x<167&&y>=75&&y<=83)continue;
 if(c.ground==='grass'&&x>193&&x<228&&y>125&&y<149&&n%17===0)place([537,551,554,552,157][n%5],x,y);
 if(x<112&&y<16&&c.ground==='rock'&&n%21===0)place(297,x,y);
 if(x>192&&x<220&&y>90&&y<105||x>243&&y>53&&y<76||x>=201&&x<219&&y>12&&y<45)continue;
 if(c.ground==='grass'){
  if((x>155&&y>108||y<14||x<11||x>190&&y<10||y>44&&y<54||x>105&&x<124||x>185&&x<202)&&n%3===0)plant(x,y,[145,148,146,153,557,198][n%6]);
  else if(n%8===1)place([154,155,156,157,158,159,160,551,552,553,554,559][n%13%12],x,y);
  // Prados en flor: manchas de 4 × 4 casillas cuajadas de flores de un mismo par de colores.
  else if(seed(x>>2,(y>>2)+999)%10<3&&n%3===0){const m=seed(x>>2,y>>2);place([[154,551],[155,552],[158,553],[159,554],[160,559]][m%5][n%2],x,y);}
 }else if(c.ground==='water'){
  if(n%11===1)place(333,x,y,'wave');
  const shore=[get(x+1,y),get(x-1,y),get(x,y+1),get(x,y-1)].some(t=>t&&t.ground!=='water'&&t.ground!=='bridge');
  // Corona de cantos alrededor del lago, como en el plano.
  if(shore&&x>110&&x<195&&y>50&&y<122&&n%3!==0)place([324,325,324,168][n%4],x,y);
  else if(n%8===0&&y<148&&shore)place([325,331,332][n%3],x,y);
  else if(shore&&y>=122&&y<150&&x>110&&x<160&&n%2===0)place(161,x,y);
  else if(y>170&&x<110&&n%117===4)place(236,x,y);
  else if(x>116&&y>53&&y<146&&n%37===1)place(332,x,y);
 }
}
export function worldCell(x,y,s){
 const c=get(x,y);if(!c)return null;
 const locked=!s.bridge&&['beach','port'].includes(c.map)||!s.umbriaOpen&&c.map==='umbria';
 return {...c,walkable:!locked&&!c.solid&&!['water','rock','reef'].includes(c.ground)};
}
export function nearest(x,y,s,valid=()=>true){
 for(let r=0;r<95;r++)for(let i=-r;i<=r;i++)for(const j of [r-Math.abs(i),Math.abs(i)-r]){
  const c=worldCell(x+i,y+j,s);
  if(c?.walkable&&valid(c))return c;
 }
 throw Error('Sin paso en '+[x,y]);
}
export const pins=[[18,34],[110,17],[145,29],[172,15],[235,26],[72,68],[74,91],[153,76],[207,100],[253,86],[115,130],[64,149],[95,162],[210,139],[265,120],[188,183],[238,177]];


// Map old interaction identities to physical thresholds. The original arrays still own
// schedules, quest IDs, return destinations and indoor triggers.
const doors={'room-faro':0,'room-relics':107,'room-nora':117,'home-limonero':268,'store-alacena':270,'archive-elio':241,'hall-adrian':272,'home-alba':273,'inn-candil':271,'store-herreria':54,'clinic-gabriel':269,'home-mirador':276,'home-loma':277,'home-patio':274,'store-ines':275,'workshop-hugo':243};
const site={cable:117,spa:126,clock:118,gazebo:335,boat:304,lighthouse:0,glass:74,stage:320,fire:144,tower:307,arch:309,horse:81,cow:83,chair:24,swing:61,export:16};
const special={'ridge:cable':115,'ranch:mill':78,'ranch:barn':79,'farm:barn':75,'port:barn':17,'port:boat':4,'ruins:cave':310,'ranch:press':88,'station:inn':121,'lake:inn':304,'port:inn':13,'port:shopfront':10,'festival:tent':141,'ridge:tent':114,'river:tent':308,'ruins:inn':336};
const anchors={home:73,mine:108,'city-train':118};
const points={repair:[105,118],umbriaGate:[241,122],umbriaShrine:[261,115],umbriaCache:[277,135],'farm-cave-door':[252,17],shipping:[233,25],mill:[258,35],'farm-terrace':[225,24]};
const active={bridge:true,umbriaOpen:true};
const byDoor={},actors=new Map(),fixed=[],people=[];
const busy=new Set();
// Ignore isolated ledges when adapting old interaction coordinates.
const connected=new Set(),pending=[[235,26]];
for(const [x,y] of pending)for(const [u,v] of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]]){
 const k=index(u,v);if(connected.has(k))continue;
 if(worldCell(u,v,active)?.walkable){connected.add(k);pending.push([u,v]);}
}

function free(x,y,map){
 return nearest(x,y,active,c=>connected.has(index(c.wx,c.wy))&&!busy.has(index(c.wx,c.wy))&&(!map||map===c.map)&&!(c.map==='farm'&&c.x>=6&&c.x<=21&&c.y>=10&&c.y<=24));
}
function register(o,c,art,actor=false){
 const v={...o,x:c.x,y:c.y,map:c.map,wx:c.wx,wy:c.wy,art,original:o};
 const k=index(c.wx,c.wy);
 if(actor){actors.set(k,v);people.push(v)}
 else{spots.set(k,v);fixed.push(v);busy.add(k)}
 return v;
}
export function populate(maps,nature){
 for(const [map,m] of Object.entries(maps)){
  for(const o of m.objects){
   if(o.npc||o.action==='travel'||o.action==='plaza-inspect'||o.action==='notice'||(!o.action&&o.kind!=='fountain'))continue;
   if(map==='town'&&o.action==='city-train'||o.action==='repair'&&o.x!==19)continue;
   const id=o.kind==='fountain'?58:doors[o.to]??anchors[o.action]??special[map+':'+o.type]??site[o.type];
   const p=placed.get(id),fallback=toWorld(map,o.x,o.y);
   const [x,y]=p?[p.x,p.y+(p.type==='house'||id===58?1:0)]:points[o.action]??(o.type==='forestGate'?[243,156]:o.type==='treasure'?[108,178]:[fallback.x,fallback.y]);
   const c=free(x,y,p||points[o.action]?null:map);
   const v=register(o,c,p?null:o.kind==='valley-site'&&o.hitbox?'sign':o.kind);
   if(o.to)byDoor[o.to]=v;
   if(o.action==='home')byDoor.house=v;
   if(p?.type==='house'&&!p.interaction)p.interaction=v;
  }
 }
 for(const o of nature){
  const t=toWorld(o.map,o.x,o.y);register(o,free(t.x,t.y,o.map),o.kind);
 }
 // Bind the furniture to its base without displacing existing quest targets.
 for(const row of rows)for(const p of row){
  const type=[64,254,299,315,316,317].includes(p.id)?'bench':[244,59,318].includes(p.id)?'lamp':p.id===24?'chair':null;
  if(!type)continue;
  const c=get(p.x,p.y),k=index(p.x,p.y);
  if(!connected.has(k)||busy.has(k)||protectedPlot(p.x,p.y))continue;
  p.key='detalle-'+type+'-'+p.x+'-'+p.y;
  register({id:p.key,type,action:'explore',label:({bench:'Banco',lamp:'Farola',chair:'Tumbona'})[type]},c,null);
 }
 for(const t of tiles){
  const c=free(t.x,t.y,district(t.x,t.y));
  register({id:t.id,type:'azulejo',action:'explore',label:'Azulejo · '+t.name,i:t.i},c,'azulejo');
 }
 for(const o of maps.farm.objects){
  if(protectedPlot(o.x+218,o.y+17)&&o.y<10||!o.solid||!(o.kind==='tree'||o.kind==='pine'||o.kind==='rock'&&o.opts?.resource==='rock'))continue;
  const c=get(o.x+218,o.y+17);
  if(c&&!c.solid&&!c.apron&&!busy.has(index(c.wx,c.wy))&&c.ground!=='water')c.resource=o;
 }
}
export function services(){
 return fixed.filter(v=>v.action==='door'||['home','repair','shipping','umbriaGate'].includes(v.action))
  .map(v=>({label:v.action==='repair'?'Paso a la costa':v.action==='umbriaGate'?'Paso de Umbría':v.label.replace(/^Entrar · /,''),v}))
  .sort((a,b)=>a.label.localeCompare(b.label,'es'));
}
export function refreshPeople(maps,visible){
 actors.clear();people.length=0;
 for(const [map,m] of Object.entries(maps))for(const o of m.objects){
  if(!o.npc||!visible(o,map))continue;
  const p=toWorld(map,o.x,o.y);
  const c=nearest(p.x,p.y,active,t=>connected.has(index(t.wx,t.wy))&&t.map===map&&!nearBed(t.wx,t.wy)&&t.ground!=='stair'&&!t.resource&&!busy.has(index(t.wx,t.wy))&&!actors.has(index(t.wx,t.wy))&&!protectedPlot(t.wx,t.wy));
  register(o,c,'npc',true);
 }
}
export function entryAt(x,y,facade=false){
 const c=get(x,y);
 if(!c)return;
 if(facade&&c.facade!=null)return placed.get(c.facade)?.interaction;
 return spots.get(index(x,y))||actors.get(index(x,y));
}
export function arrive(s,map,x,y,from,restore){
 const old=toWorld(map,x,y);
 const door=byDoor[from],i=map==='station'&&x>=27?3:map==='festival'&&x<18?15:pinsIndex[map];
 const [u,v]=restore|| (door?[door.wx,door.wy]:map==='farm'||i==null?[old.x,old.y]:pins[i]);
 const c=nearest(u,v,s,c=>connected.has(index(c.wx,c.wy))&&!c.resource);
 return {location:c.map,x:c.x,y:c.y};
}
const pinsIndex={ridge:0,'pine-pass':1,station:2,'villa-alta':5,town:6,lake:7,'orchard-road':8,ranch:9,river:10,port:11,beach:12,ruins:13,umbria:14,festival:16};
const cache=new Map();
function ground(x,y){
 const c=get(Math.floor(x),Math.floor(y));
 const gd=!c?.paint&&gardenAt(x,y);
 if(gd&&gd>-1.2){
  if(gd>0)return {k:'grass',d:gd};
  const t=c.base?.k==='pave'||c.ground==='pave'?terrainAt(x,y):null;
  if(t?.k==='pave')return {k:'pave',d:Math.min(t.d,-gd)};
 }
 if(!c?.paint){
  // Use only uniform interiors. Never flatten depth gradients at chunk boundaries.
  if(c&&c.base.d>1.8&&['grass','pave','sand','field'].includes(c.base.k)
    &&get(c.wx+1,c.wy)?.ground===c.ground&&get(c.wx-1,c.wy)?.ground===c.ground
    &&get(c.wx,c.wy+1)?.ground===c.ground&&get(c.wx,c.wy-1)?.ground===c.ground)return c.base;
  return terrainAt(x,y);
 }
 if(c.paint==='bridge')return terrainAt(x,y);
 const k=c.paint==='stair'?'pave':c.paint;
 return {k,d:1};
}
function remember(key,image){
 if(cache.has(key)){image.close?.();return;}
 if(cache.size>=54){
  const first=cache.keys().next().value;
  cache.get(first).close?.();cache.delete(first);
 }
 cache.set(key,image);
}
let painter,pendingTile,failed=false;
function warm(l,t,r,b,season){
 if(pendingTile||failed||typeof Worker==='undefined'||typeof OffscreenCanvas==='undefined'||r-l>100)return;
 for(let y=Math.max(0,(t>>4)-1);y<=Math.min(11,(b>>4)+1);y++)
 for(let x=Math.max(0,(l>>4)-1);x<=Math.min(17,(r>>4)+1);x++){
  const key=[x,y,season].join('/');
  if(cache.has(key))continue;
  try{
   if(!painter){
    painter=new Worker(new URL('./valle.mjs',import.meta.url),{type:'module'});
    painter.onmessage=e=>{remember(pendingTile,e.data);pendingTile=null};
    painter.onerror=()=>{failed=true;painter.terminate()};
   }
   pendingTile=key;
   painter.postMessage([x,y,season]);
  }catch{failed=true}
  return;
 }
}
if(typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope){
 self.onmessage=e=>{
  const tile=chunk(...e.data).transferToImageBitmap();
  cache.clear();self.postMessage(tile,[tile]);
 };
}
function chunk(cx,cy,season){
 const key=[cx,cy,season].join('/');
 if(cache.has(key)){const hit=cache.get(key);cache.delete(key);cache.set(key,hit);return hit;}
 const a=typeof document==='undefined'?new OffscreenCanvas(256,256):document.createElement('canvas');a.width=a.height=256;
 const g=a.getContext('2d');g.putImageData(paintGround(g.createImageData(256,256),cx*16,cy*16,16,16,season,S,ground),0,0);
 courtyard(g,cx,cy,season);
 for(let v=0;v<16;v++)for(let u=0;u<16;u++){
  const c=get(cx*16+u,cy*16+v);
  if(c?.paint==='stair'){
   // Escalera de piedra: huellas claras, tabica oscura y zancas a los lados.
   const bar=(i,j,w,h,color)=>{g.fillStyle=color;g.fillRect(u*16+i,v*16+j,w,h)};
   const L=get(c.wx-1,c.wy)?.paint!=='stair',Rt=get(c.wx+1,c.wy)?.paint!=='stair';
   for(let j=0;j<16;j+=4){bar(0,j,16,1,'#efe2cf');bar(0,j+1,16,2,'#cdbba6');bar(0,j+3,16,1,'#7d6a62');
    const n=seed(c.wx,c.wy*4+j);bar((n%11)+2,j+1,3,1,'#b8a590');}
   if(L){bar(0,0,3,16,'#8f7c7f');bar(0,0,1,16,'#4e3e46');bar(1,0,1,16,'#ad9b9b');}
   if(Rt){bar(13,0,3,16,'#6f5d63');bar(15,0,1,16,'#4e3e46');}
   continue;
  }
  if(c?.paint==='rock'){
   const bar=(i,j,w,h,color)=>{g.fillStyle=color;g.fillRect(u*16+i,v*16+j,w,h)};
   bar(0,0,16,16,'#614957');
   for(let j=0;j<3;j++){
    const start=j===1?-8:0;
    for(let i=start;i<16;i+=16){
     const n=seed(c.wx+(i<0?-1:0),c.wy+j);
     const left=Math.max(0,i),width=i===0?15:i<0?7:8;
     bar(left,j*5,width,4,['#94787a','#a68480','#92777b'][n%3]);
     bar(left,j*5,width,1,'#c6a592');
     if(i>=0)bar(left,j*5+1,1,2,'#d7b29a');
    }
   }
   bar(0,0,16,1,'#ffdea6');bar(0,1,16,1,'#d7b08a');
   bar(0,14,16,2,'#563843');
   continue;
  }
  if(!c||!['bridge','stair'].includes(c.ground))continue;
  const edge=(dx,dy)=>get(c.wx+dx,c.wy+dy)?.ground!==c.ground;
  const stone=c.ground==='stair';
  if(!stone){
   const X=u*16,Y=v*16;
   const box=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(X+x,Y+y,w,h)};
   const horizontal=c.wx>110||c.wy===150||c.wy===151||c.wy===149&&c.wx>=59;
   for(let i=0;i<16;i+=4){
    const n=seed(c.wx*16+i,c.wy);
    const plank=(a,b,w,h,color)=>horizontal?box(i+a,b,w,h,color):box(b,i+a,h,w,color);
    plank(0,0,4,16,'#633637');plank(0,0,3,15,['#b86a3f','#c07b49','#ca8550'][n%3]);
    plank(0,0,1,15,'#edac68');plank(2,3+n%5,1,4,'#a3573a');
    for(const j of [2,13])plank(1,j,1,1,'#563539');
   }
   for(const d of [-1,1]){
    if(edge(0,d)){
     const y=d<0?0:11;
     box(0,y,16,5,'#4e2c32');box(0,y+1,16,2,'#ac5934');box(0,y,16,1,'#ffc177');
     if(c.wx%2===0){box(2,y,6,5,'#502f31');box(3,y,4,3,'#da8850');box(3,y,4,1,'#ffe095')}
    }
    if(edge(d,0)&&get(c.wx+d,c.wy)?.ground==='water'){
     const x=d<0?0:13;box(x,0,3,16,'#663437');box(x,0,1,16,'#fdb369');
    }
   }
   continue;
  }
  for(let i=0;i<16;i+=4){
   g.fillStyle='#786062';g.fillRect(u*16,v*16+i,16,4);
   g.fillStyle='#c5ac96';g.fillRect(u*16,v*16+i,16,3);
   g.fillStyle='#ffeac9';g.fillRect(u*16,v*16+i,16,1);
  }
  for(const d of [-1,1])if(edge(d,0)){
   g.fillStyle='#77695d';g.fillRect(u*16+(d<0?0:13),v*16,3,16);
   g.fillStyle='#fff5cd';g.fillRect(u*16+(d<0?1:14),v*16,1,15);
  }
 }
 remember(key,a);return a;
}
const img=typeof Image==='undefined'?null:new Image();
if(img)img.src='./assets/piezas.png';
export function piece(g,o,time,hero={}){
 if(!img.complete||!img.naturalWidth)return;
 const f=Math.floor(time/180),a=atlas[o.type==='falls'?170+f%3:o.id];
 const x=o.x*16+8-a.a[0],y=o.y*16+15-a.a[1]+(o.type==='wave'?[0,1,2,1][f%4]:0);
 g.save();g.scale(2,2);
 if((o.type==='tree'||o.type==='house')&&hero.x*16+8>=x&&hero.x*16+8<x+a.w&&hero.y<o.y&&hero.y*16+12>=y)g.globalAlpha=.5;
 if(o.type==='tree'||o.type==='house'){
  g.fillStyle='#28183045';
  const w=o.type==='tree'?15:Math.floor(a.w/2)-3;
  for(let i=-4;i<=4;i++){
   const r=w-Math.floor(w*i*i/32);
   g.fillRect(o.x*16+11-r,o.y*16+14+i,r*2,1);
  }
 }
 const variant=(o.x*7+o.y*19)%9;
 if(o.id===151||o.type==='tree'&&o.id!==147){
  const kind=o.id===151?'cypress':o.id===148?'pine':o.id===146?'cherry':'leafy';
  const tree=arbolPixel(kind,1.65+variant*.08,variant,hero.season);
  g.drawImage(tree.img,o.x*16+8-tree.ox,o.y*16+14-tree.oy);
 }else{
  const bob=o.id>=1&&o.id<=7?[0,1,1,0,-1,-1][(f+o.id)%6]:0;
  g.drawImage(img,a.x,a.y,a.w,a.h,x,y+bob,a.w,a.h);

 }

 if(o.type==='house'&&o.id!==108&&o.id!==310&&o.id!==335&&o.id!==74&&o.id!==78&&o.id!==320){
  // Cut stone jambs, lit transom, ceramic door number and a trailing bougainvillea.
  const u=o.x*16+8,v=o.y*16+15;
  if(a.h>=96&&a.w>=90&&o.id!==79&&o.id!==17){
   g.fillStyle='#693738';g.fillRect(u-12,v-24,2,22);
   g.fillStyle='#fff0c1';g.fillRect(u-11,v-23,1,20);
   g.fillStyle='#31465d';g.fillRect(u+13,v-24,7,5);
   g.fillStyle='#fff4c4';g.fillRect(u+14,v-23,5,3);
   g.fillStyle='#157984';g.fillRect(u+15,v-22,3,1);
   if(o.x%3!==0){
    for(let i=0;i<30;i++){
     const a=seed(i,o.id),dx=u-20-(a%12)+Math.round(Math.sin(i*.22)*4),dy=v-10-i;
     g.fillStyle=['#15573a','#347738','#799c21'][a%3];g.fillRect(dx,dy,4,3);
     g.fillStyle=['#c82e73','#ff7ba7','#ffced2'][a%3];if(i%3)g.fillRect(dx+1,dy,2,2);
    }
   }
  }
 }
 accents(g,o,a,time,hero);
 if(o.id===309){
   for(let j=0;j<20;j++){
    const dx=x+12+(j*43)%116,dy=y+83+Math.round(Math.sin(j*2.7)*7);
    g.fillStyle=j%3?'#567a2a':'#466632';g.fillRect(dx,dy,5,2);
    g.fillStyle=j%2?'#fff5df':'#ef6a98';g.fillRect(dx+1,dy-1,2,2);
   }
 }
 if(o.id===58||o.id===127||o.id===128){
  g.fillStyle='#efffff';
  for(let i=0;i<5;i++)g.fillRect(x+a.a[0]-15+(i*11+f)%30,y+a.h-19+i%3,3,1);
 }
 g.restore();
}
export function scene(g,s,box,time,stack,visible,gone){
 const {left:l,right:r,top:t,bottom:b}=box;
 for(let y=t>>4;y<=b>>4;y++)for(let x=l>>4;x<=r>>4;x++)g.drawImage(chunk(x,y,s.season),x*512,y*512,512,512);
 warm(l,t,r,b,s.season);
 wildlife(g,box,time,get);
 const inView=(x,y)=>x>=l-10&&x<=r+10&&y>=t-2&&y<=b+11;
 for(let y=Math.max(0,t-2);y<=Math.min(H-1,b+11);y++)for(const p of rows[y])if(inView(p.x,y)){
  if(p.type==='deck'||p.type==='wave')piece(g,p,time);else stack.push(p);
 }
 for(let y=t;y<=b+2;y++)for(let x=l;x<=r;x++){
  const c=get(x,y);if(!c)continue;
  if(c.resource&&!gone(c.x,c.y))stack.push({...c.resource,x,y,sx:c.x,sy:c.y,map:'farm'});
  if((!s.bridge&&((y===119&&x<112)||(x===111&&y>=119))||!s.umbriaOpen&&(x===246&&y>=108&&y<163||x>=246&&(y===108||y===162)))&&c.ground!=='water')stack.push({kind:'piece',id:538,x,y});
 }
 for(const list of [fixed,people])for(const v of list){
  if(!v.art||!inView(v.wx,v.wy)||!visible(v.original,v.map)||v.action==='forage'&&s.foraged[v.id]&&s.day-s.foraged[v.id]<2)continue;
  stack.push({...v,kind:v.art,x:v.wx,y:v.wy,sx:v.x,sy:v.y});
 }
 if(t<37&&b>10){
  g.fillStyle='#382b40';
  for(let x=75*32;x<110*32;x+=2)g.fillRect(x,Math.round((21-(x/32-75)*.22+Math.sin((x/32-75)*.09))*16)*2,2,4);
  for(let i=0;i<2;i++){
   const x=75+((Math.floor(time/50)+i*280)%560)/16;
   stack.push({kind:'piece',id:116,x,y:Math.round(21-(x-75)*.22+Math.sin((x-75)*.09)+1)});
  }
  for(const n of [480,780,1080])if(Math.abs(s.minute-n)<45){
   const d=s.minute-n,x=149+Math.sign(d)*Math.max(0,Math.abs(d)-12);
   for(let i=0;i<3;i++)stack.push({kind:'piece',id:i?123:122,x:x+5*i,y:33});
  }
 }
}
