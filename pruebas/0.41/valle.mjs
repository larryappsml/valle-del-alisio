import {plazaFrame,drawPlazaFacade} from './plaza-fachadas.mjs?v=plaza01';
import {quarter,connectPatio,connectPorch} from './barrios.mjs?v=0424';
import {terraces,arch} from './miradores.mjs?v=0425';
import {tiles as materials} from './taller-suelos.mjs';
import {tallerTree,drawTaller,drawTallerTree} from './taller.mjs';
import {drawTide,tideFrame,waterLight} from './oleaje.mjs?v=0425';
import {paintRecorrido,drawRecorridoPiece} from './recorrido-decor.mjs';
import {tiles} from './azulejos.mjs';
import {villaLandscape,portLandscape,villaDecorationCandidates,protectsVilla} from './villa-plan.mjs';
import {drawVillaPropArt,SHOPS,HABITATS,THRESHOLDS} from './villa-oficios.mjs';
import {residentHomeSites,residentHomeInterior} from './resident-home-sites.mjs';
import {paintServiceEntrance} from './service-entrances.mjs';
import {drawResidentFacade} from './resident-house-art.mjs?v=04211';
import {exteriorContact,paintExteriorContact} from './exterior-contact.mjs?v=04212';
import {makeEdgeProps,edgePropContact,paintEdgeProp} from './exterior-edge-props.mjs?v=0424';
import {southeastTreeClearance,southeastOmitProp,southeastLandingGround} from './exterior-southeast.mjs?v=0427';
import {sierraLandscape,paintSierraMoss,sierraDecorationCandidates} from './sierra-polish.mjs';
import {farmLandscape,FARM_DECOR,farmDecorCanPlace,farmKeepsLegacyPiece,farmTerracePath} from './farm-plan.mjs?v=0427';
import {paintWaterworks} from './river-waterworks.mjs?v=0429';
import {treads,isSierraShelf,makeReliefProfile,paintRelief,paintStair} from './terrazas-relieve.mjs?v=0427';
import {densitySpots} from './costa-densidad.mjs';
import {litoralPiecePosition,mirtoApproach} from './litoral-polish.mjs';
import {drawProductionPiece} from './produccion-mundo.mjs';
import {nearBed,courtyard,accents,wildlife} from './primavera.mjs';
import {paintLagoLandscape,suppressScatter} from './bosque-polish.mjs';
import {arbolPixel} from './arbolado.mjs';
import atlas from './piezas.mjs';
import {terrainAt,disusedRiberaTrail} from './relieve.mjs';
import {paintWorldTiles,worldTileMaterial} from './world-autotiles.mjs?v=04211';
import {paintFreshwaterBanks,paintFallFoam} from './freshwater-bank.mjs?v=0425';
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
 if(sample.k==='rock'&&isSierraShelf(x+.5,y+.5,terrainAt)){c.ground='grass';c.highShelf=true;}
 owner(c,district(x,y));grid.push(c);
}
function surface(x,y,k){
 const c=get(x,y);if(c){c.ground=k;c.paint=k}
}
const rect=(x,y,w,h,fn)=>{for(let v=y;v<y+h;v++)for(let u=x;u<x+w;u++)if(get(u,v))fn(u,v,get(u,v))};
function place(id,x=Math.floor(atlas[id].r[0]*3/16),y=Math.floor(atlas[id].r[1]*3/16),type='prop'){
 // Keep the decorative henhouse clear of the working mill at 258,35.
 if(id===77&&x===257&&y===33)x=262;
 if(id===140&&x===221&&y===156){x=222;y=151;}
 if(id===244||id===26){
  const corrected=litoralPiecePosition(id,x,y);
  if(corrected)[x,y]=corrected;
 }
 const a=atlas[id],o={id,x,y,type,kind:'piece'};
 const anchor=get(x,y);
 if(type==='prop'&&southeastOmitProp(id,x,y))return;
 if(type==='tree'&&x>=9&&x<=109&&y>=55&&y<=106)return;
 if(!anchor||type==='tree'&&['water','bridge','stair'].includes(anchor.ground))return;
 if(type==='prop'&&anchor.ground==='stair'&&[154,155,156,157,158,159,160,297,315,321,322,323,537,551,552,553,554,559].includes(id))return;
 // Apartar los troncos de las bocas de escalera; las copas tampoco tapan el primer peldaño.
 if(type==='tree'&&[[51,126,3,2],[52,135,3,3],[43,112,3,2],[42,117,3,2],[256,127,3,2],[88,50,2,2],[20,169,2,2]]
   .some(([a,b,rx,ry])=>Math.abs(x-a)<=rx&&Math.abs(y-b)<=ry))return;
 if(rows[y].some(p=>p.id===id&&p.x===x&&p.type===type))return;
 rows[y].push(o);if(!placed.has(id))placed.set(id,o);
 if(type==='house'){
  connectPatio(x,y,a.w/16);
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
 // El bloque del faro no salvaba desnivel; se convierte en paseo de tierra.
 if(a===201||a===193||a===233||a===242||a===197||a===22&&b===168||a===112&&b===151||a===119&&b===174)continue;
 rect(a,b,Math.round(w*S),Math.round(h*S),(u,v)=>surface(u,v,'stair'));
}
for(const [x,y,w,h] of [[167,82,24,2],[102,121,49,2],[116,137,37,2],[120,151,46,2],[15,148,3,13],[25,150,36,2],[25,146,3,7],[45,150,2,13],[59,149,3,8],[60,149,11,2],[134,103,22,4],[139,105,2,8],[85,36,2,5]]){
 rect(x,y,w,h,(u,v,c)=>{if(c.ground==='water'||y===103||y===82||y>=148&&x<80)surface(u,v,'bridge')});
}
// Continuous decks across the traced river, and the landings of the fish market.
 // Ribera Sur ends at the stone abutment x143. From x144 the already-walkable
 // earth is the east approach, not another thirteen bridge tiles.
for(const [x,y,w,h,k] of [[48,149,2,1,'bridge'],[121,121,26,2,'bridge'],[121,137,29,2,'bridge'],[130,151,14,2,'bridge'],[13,146,6,6,'bridge'],[22,30,2,6,'stair'],[8,30,2,6,'stair']]){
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
// Preserve key alpine peaks, but leave gaps for the new native rock and snow.
for(const [x,y] of [[2,3],[8,5],[19,4],[25,3],[39,3],[51,5],[60,3],[72,4],[77,3],[89,5]])place(163,x,y);
for(const [x,y] of [[35,80],[61,82],[85,87],[64,98],[77,97],[99,105],[41,91],[113,69],[188,64],[57,143],[39,147],[99,143],[201,94],[242,162]])place(244,x,y);
for(const [x,y,w,h,id] of [[204,15,12,25,287],[242,30,10,12,100],[200,91,20,13,102],[245,55,13,17,103],[273,55,13,20,103],[207,17,10,10,101]]){
 for(let j=y;j<y+h;j+=2)for(let i=x;i<x+w;i+=2)if(!get(i,j)?.solid)place(id===103?id:[100,101,102,288,289,290,291][Math.floor(j/5)%7],i,j);
}
for(const [x,y,n] of [[204,45,20],[244,45,7],[239,92,12],[241,105,22],[202,106,11],[9,119,14],[222,184,12]]){
 for(let i=0;i<n;i++)if(i!==Math.floor(n/2))place(96,x+2*i,y);
}
for(const [x,y] of [[75,88],[15,165],[252,88],[258,89],[275,94],[274,101],[245,97],[253,99],[267,98],[278,98]])if(x>200&&![80,81,82,83,84].some(id=>{const p=placed.get(id);return p&&Math.hypot(p.x-x,p.y-y)<2}))place(x>266?83:84,x,y);
rect(73,87,4,2,(x,y,c)=>c.solid=true);
for(const [x,y] of [[61,109],[46,112],[78,112],[55,107],[85,105],[240,24]])place(248,x,y);
for(let x=44;x<81;x+=2)for(const y of [107,116])if((x<59||x>64)&&!(y===116&&(x<53||x>76))&&!(y===107&&(x<47||x>72)))place(538,x,y);
const protectedPlot=(x,y)=>x>=221&&x<=242&&y>=18&&y<=42;
const crowns=new Set();
for(const [id,x,y] of [[35,16,85],[36,25,82],[37,32,80],[38,54,79],[39,42,79],[40,66,81],[42,102,65],[43,86,80],[45,101,82],[49,23,60],[50,61,60],[46,18,104],[229,76,144],[260,34,132],[230,51,146],[261,58,66],[242,83,82],[119,131,29],[120,160,29],[251,77,114],[57,42,146],[55,38,86],[56,28,87],[64,78,94],[254,70,94],[316,245,181],[316,234,181],[319,246,174],[141,180,185],[143,192,185],[327,260,118],[327,267,118]])place(id,x,y,(id<51||id===229||id===260)?'house':'prop');

for(const [x,y] of [[20,74],[44,64],[56,72],[70,72],[89,68],[107,77],[96,89],[113,101],[39,103],[67,114],[42,115],[51,115],[89,115],[33,109],[31,149],[75,141],[54,135],[91,148],[55,141],[21,147],[101,147],[116,91],[112,67],[165,78],[145,73],[187,92],[143,114],[188,110]])if(!get(x,y).solid)place(146,x,y,'tree');

for(const [x,y] of [[12,76],[24,68],[33,64],[41,70],[57,66],[64,72],[78,64],[99,68],[105,65],[109,75],[26,89],[14,96],[34,102],[45,101],[57,102],[86,96],[93,86],[83,109],[39,112],[78,113],[103,102],[19,140],[51,137],[89,142],[109,141],[140,78],[163,76],[153,69],[255,27],[246,19]]){
 if(!get(x,y).solid)place(146,x,y,'tree');
}

for(const [x,y] of [[24,69],[30,68],[68,68],[76,68],[96,68],[16,91],[27,91],[60,91],[39,98],[77,86],[99,96],[65,109],[92,110],[48,140],[66,141]])place(66,x,y);
for(let x=237;x<285;x+=5)for(let y=4;y<14;y+=5)place(147,x,y,'tree');
for(let x=236;x<285;x+=2)for(let y=54;y<76;y+=2)if(x>242&&!(x<272&&x>258&&y<70))place(103,x,y);
for(let x=242;x<255;x+=2)for(let y=31;y<44;y+=2)place([287,289,290,101][Math.floor(y/4)%4],x,y);

for(let x=9;x<89;x+=9)if(x!==54)place(244,x,147);
for(const [id,x,y] of [[25,56,146],[26,68,149],[27,59,152],[28,61,155],[32,73,147],[29,54,154],[29,70,152],[30,57,149],[4,38,158],[28,45,158],[25,32,151],[26,19,151],[230,84,144],[235,96,173],[234,24,155],[238,104,168],[21,109,175],[33,98,169],[278,227,17],[284,229,24],[283,222,25],[156,232,23],[552,227,23],[155,242,23],[105,258,33],[104,263,36],[106,260,37],[106,258,38],[106,264,37],[155,243,22],[298,57,39],[297,13,35],[132,31,42],[113,24,43]])place(id,x,y);
for(const x of [221,225,229,233,237,241,245])place(147,x,13,'tree');
for(let x=216;x<245;x+=2)if(x!==220)place(96,x,16);
for(let y=29;y<=41;y+=2)place(552,240,y);
for(let x=60;x<=93;x+=5)place(157,x,111);
for(const [x,y] of [[26,91],[81,83],[62,90],[31,85],[72,70],[50,88],[95,102],[91,145]])place(69,x,y);

function plant(x,y,id){
 const c=get(x,y);
 if(y>101&&x>143&&[[210,136,18,12],[221,155,15,8],[252,177,24,12],[187,182,14,9],[253,117,11,10],[277,142,8,7],[173,151,8,8],[185,170,8,6]].some(([u,v,w,h])=>((x-u)/w)**2+((y-v)/h)**2<1))return;
 if(x>=7&&x<=11&&y>=28&&y<=36||x>=21&&x<=24&&y>=28&&y<=36)return;
 if(x>=235&&y<15||x>198&&y>10&&y<47||x>162&&x<194&&y<19||x>130&&x<164&&y>26&&y<36)return;
 if(nearBed(x,y)||!c||c.highShelf||protectedPlot(x,y)||c.solid||c.apron||c.ground!=='grass'||crowns.has(index(x,y)))return;
 rect(x-1,y-1,3,3,(i,j)=>crowns.add(index(i,j)));
 if(farmTerracePath(x+.5,y+.5))return; // preserve spacing of neighboring trees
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
  else if(n%8===1&&!farmTerracePath(x+.5,y+.5))place([154,155,156,157,158,159,160,551,552,553,554,559][n%13%12],x,y);
 }else if(c.ground==='water'){
  if(n%11===1)place(333,x,y,'wave');
  if(n%8===0&&y<148&&!suppressScatter(x,y)&&[get(x+1,y),get(x-1,y),get(x,y+1),get(x,y-1)].some(t=>t&&t.ground!=='water'&&t.ground!=='bridge'))place([325,331,332][n%3],x,y);
  else if(y>170&&x<110&&n%117===4)place(236,x,y);
  else if(x>116&&y>53&&y<146&&n%37===1&&!suppressScatter(x,y))place(332,x,y);
 }
}
export function worldCell(x,y){
 const c=get(x,y);if(!c)return null;
 // Story projects never enclose an outdoor district. Only mapped physical
 // obstacles (buildings, tree trunks, rock and water) stop the player.
 return {...c,walkable:!c.solid&&!['water','rock'].includes(c.ground)};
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
// Survey exhibits belong beside the cut, never on a tread or a landing.
const survey={'bermeja-strata':[26,34],'bermeja-survey':[20,35],'ridge-fossil-23-10':[25,29]};
const points={repair:[105,118],umbriaGate:[242,120],umbriaShrine:[261,115],umbriaCache:[277,135],'farm-cave-door':[252,17],shipping:[233,25],mill:[258,35],'farm-terrace':[225,24]};
const active={bridge:true,umbriaOpen:true};
// These are new local shopfronts. Existing people, quests and doors retain their positions.
const newVillaDoors=[];
const villaPut=(key,x,y,dx=0,dy=0)=>{
 const row=rows[Math.round(y)];if(!row)return;
 row.push({id:-1,x,y,kind:'piece',type:'villa-detail',key,dx,dy});
};
const safeVilla=(x,y)=>{const a=get(x,y);return a&&['town','villa-alta','arrabal'].includes(a.map)&&!a.solid&&!a.apron&&!a.paint&&['pave','grass','path'].includes(a.ground)&&!protectsVilla(x+.5,y+.5);};
for(const shop of SHOPS){
 const left=shop.x-Math.floor((shop.w-1)/2),cells=[];
 rect(left,shop.y-1,shop.w,2,(x,y)=>cells.push([x,y]));
 if(!get(shop.x,shop.y+1)||cells.length!==shop.w*2||!cells.every(([x,y])=>safeVilla(x,y)))continue;
 for(const [x,y] of cells)get(x,y).solid=true;
 villaPut(shop.id,shop.x,shop.y);
 connectPatio(shop.x,shop.y,shop.w);
 newVillaDoors.push(shop);
}
const occupied=(x,y)=>rows[Math.round(y)]?.some(r=>Math.abs(r.x-x)<.65&&r.type!=='wave');
for(const [id,x,y,w=0,h=0] of HABITATS){
 const u=Math.round(x),v=Math.round(y),start=u-Math.floor((w-1)/2),cells=[];
 if(!safeVilla(u,v)||occupied(x,y)&&w)continue;
 if(w){
  rect(start,v,w,h,(i,j)=>cells.push([i,j]));
  if(cells.length!==w*h||!cells.every(([i,j])=>safeVilla(i,j)))continue;
  for(const [i,j] of cells)get(i,j).solid=true;
 }
 villaPut(id,x,y);
}
for(const [x0,y0,id] of THRESHOLDS){
 const x=Math.floor(x0),y=Math.floor(y0),c=get(x,y);
 if(c&&['town','arrabal','villa-alta'].includes(c.map)&&!c.solid&&!c.apron)villaPut(id,x0,y0);
}
for(const o of villaDecorationCandidates((x,y)=>worldCell(x,y,active),occupied))place(o.sprite,o.x,o.y);

// A residence stands on a validated private plot. Preserve the clear approach
// and do not un-block anything or overwrite a civic/legacy building.
const residencePlots=[];
const residentLandings=new Set(residentHomeSites.map(h=>index(h.x,h.y)));
const keepLanding=(x,y)=>residentLandings.has(index(x,y));
const residentApproach=new Set(residentHomeSites.flatMap(h=>(h.approach??[]).map(([x,y])=>index(x,y))));
for(const home of residentHomeSites.filter(site=>!site.existing)){
 const {x,y,id,map}=home,key=residentHomeInterior(home),footprint=[];
 rect(x-1,y-3,3,3,(u,v,c)=>footprint.push(c));
 if(footprint.length!==9||get(x,y)?.map!==map||!worldCell(x,y)?.walkable||
    footprint.some(c=>c.map!==map||c.solid||c.apron||keepLanding(c.wx,c.wy)||!['grass','pave','sand'].includes(c.ground)))
  throw Error('Emplazamiento de vivienda no disponible: '+id);
 const building={id:key,kind:'piece',type:'resident-facade',x,y:y-1,home};
 for(const c of footprint){
  c.solid=true;c.facade=key;
  rows[c.wy]=rows[c.wy].filter(p=>p.x!==c.wx||p.type!=='prop');
 }
 rows[y-1].push(building);placed.set(key,building);
 residencePlots.push({home,building});
 connectPorch(x,y,home.approach);
}
// Short grass-to-path spurs from trail to threshold, fading into the existing
// street or ground. Civic paving, bridges and steps keep their original art.
for(const {home} of residencePlots)for(const [x,y] of home.approach){
 const c=get(x,y);
 if(c?.map===home.map&&!c.solid&&c.ground==='grass')surface(x,y,'path');
}

const landscapeDetails=[];
for(const o of [...sierraDecorationCandidates((x,y)=>worldCell(x,y,active),occupied),...FARM_DECOR.filter(v=>farmDecorCanPlace(v.x,v.y,get(v.x,v.y))&&!occupied(v.x,v.y)),...densitySpots(get,occupied)])
 if(!southeastOmitProp(o.sprite,o.x,o.y))landscapeDetails.push({kind:'piece',id:o.sprite,x:o.x,y:o.y,type:'prop'});
let edgeProps=Object.freeze([]);
export const exteriorEdgeProps=()=>edgeProps;
const scenicDetailCells=new Set(landscapeDetails.map(p=>index(Math.round(p.x),Math.round(p.y))));
const mappedBenches=new Set([64,254,299,315,316,317]);
const staticBenchSites=[...rows.flatMap(row=>row.filter(p=>mappedBenches.has(p.id))),...landscapeDetails.filter(p=>mappedBenches.has(p.id))];
function edgeBlocked(x,y,narrow,key){
 const c=get(x,y),k=index(x,y);
 if(!c||!connected.has(k)||c.solid||c.facade!=null||c.apron||c.resource||c.highShelf||protectedPlot(x,y)||nearBed(x,y)||
    residentApproach.has(k)||keepLanding(x,y)||occupied(x,y)||scenicDetailCells.has(k))return true;
 // Do not fill the existing continuous hedge at the south lip in Villa.
 if(c.map==='town'&&y===107&&x>=56&&x<=74)return true;
 if(key==='bench'&&staticBenchSites.some(p=>Math.hypot(p.x-x,p.y-y)<5))return true;
 const gap=narrow?1:2;
 for(let v=y-gap;v<=y+gap;v++)for(let u=x-gap;u<=x+gap;u++){
  const k2=index(u,v),n=get(u,v);
  if(spots.has(k2)||keepLanding(u,v)||residentApproach.has(k2)||['stair','bridge'].includes(n?.ground)||n?.apron||n?.resource)return true;
 }
 return false;
}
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
 for(const {home,building} of residencePlots){
  const c=get(home.x,home.y);
  if(!connected.has(index(c.wx,c.wy)))throw Error('Umbral de vivienda aislado: '+home.id);
  const to=residentHomeInterior(home);
  const v=register({id:'resident-home-'+home.id,action:'resident-home',residentId:home.id,homeId:to,to,tx:20,ty:19,label:'Entrar · '+home.label},c,null);
  byDoor[to]=v;building.interaction=v;
 }
 for(const [map,m] of Object.entries(maps)){
  for(const o of m.objects){
   if(o.npc||o.action==='travel'||o.action==='plaza-inspect'||o.action==='notice'||(!o.action&&o.kind!=='fountain'))continue;
   if(map==='town'&&o.action==='city-train'||o.action==='repair'&&o.x!==19)continue;
   const id=o.kind==='fountain'?58:doors[o.to]??anchors[o.action]??special[map+':'+o.type]??site[o.type];
   const p=placed.get(id),fallback=toWorld(map,o.x,o.y);
   const [x,y]=p?[p.x,p.y+(p.type==='house'||id===58?1:0)]:survey[o.id]??points[o.action]??(o.type==='forestGate'?[243,156]:o.type==='treasure'?[108,178]:[fallback.x,fallback.y]);
   const c=free(x,y,p||points[o.action]?null:map);
   const v=register(o,c,p?null:o.kind==='valley-site'&&o.hitbox?'sign':o.kind);
   if(o.to)byDoor[o.to]=v;
   if(o.action==='home')byDoor.house=v;
   if(p?.type==='house'&&!p.interaction)p.interaction=v;
  }
 }
 for(const o of nature){
  const t=toWorld(o.map,o.x,o.y);
  const c=treads(get(t.x,t.y))?nearest(t.x,t.y,active,v=>v.map===o.map&&connected.has(index(v.wx,v.wy))&&!busy.has(index(v.wx,v.wy))&&!v.apron&&!treads(v)):free(t.x,t.y,o.map);
  register(o,c,o.kind);
 }
 for(const shop of newVillaDoors){
  const c=get(shop.x,shop.y+1),k=c&&index(c.wx,c.wy);
  if(c&&connected.has(k)&&!busy.has(k))register({id:shop.id,action:'notice',label:shop.label,text:shop.text},c,null);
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
 edgeProps=makeEdgeProps({cell:get,painted:(x,y)=>ground(x,y).k,blocked:edgeBlocked});
}
export function services(){
 return fixed.filter(v=>v.action==='door'||['home','repair','shipping','umbriaGate'].includes(v.action))
  .map(v=>({label:v.action==='repair'?'Paso a la costa':v.action==='umbriaGate'?'Sendero de Umbría':v.label.replace(/^Entrar · /,''),v}))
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
export const residentDeparturePoints=()=>people.map(p=>({id:p.npc,x:p.wx,y:p.wy}));
export const residentMotionSources=()=>people.map(p=>({...p,x:p.wx,y:p.wy}));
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
function landscaped(x,y,b,c){
 const retired=disusedRiberaTrail(x,y,b,c);if(retired)return retired;
 const southeast=southeastLandingGround(x,y,b,c);
 if(southeast)return southeast;
 if(c?.apron&&x>194&&y<110&&b.k==='grass')return {k:'pave',d:1};
 const urban=quarter(x,y,b);if(urban)return urban;
 const v=villaLandscape(x,y,b,c);
 if(v)return v;
 return mirtoApproach(x,y,c,b)??portLandscape(x,y,b,c)??farmLandscape(x,y,b,c)??sierraLandscape(x,y,b,c)??b;
}
function ground(x,y){
 const c=get(Math.floor(x),Math.floor(y));
 if(!c?.paint){
  // Use only uniform interiors. Never flatten depth gradients at chunk boundaries.
  if(c&&c.base.d>1.8&&['grass','pave','sand','field'].includes(c.base.k)
    &&get(c.wx+1,c.wy)?.ground===c.ground&&get(c.wx-1,c.wy)?.ground===c.ground
    &&get(c.wx,c.wy+1)?.ground===c.ground&&get(c.wx,c.wy-1)?.ground===c.ground)return landscaped(x,y,c.base,c);
  return landscaped(x,y,terrainAt(x,y),c);
 }
 if(c.paint==='bridge')return terrainAt(x,y);
 // Legacy stair corridor tiles far from the treads are flat landings. The
 // colored master-plan rock sliver beneath them must not show through the
 // new cobbled approach. This changes their paint, never their cell type.
 if(c.paint==='stair'&&c.wx<112&&c.wy>=50&&c.wy<119&&['town','villa-alta','arrabal'].includes(c.map))
  return {k:'calzada',d:1,court:0};

 if(c.paint==='stair'&&!treads(c)){
  const under=terrainAt(x,y);
  if(under.k!=='rock'&&under.k!=='water')return landscaped(x,y,under,c);
  return {k:x<110&&y>55&&y<140?'pave':'path',d:1};
 }
 const k=c.paint==='stair'?(x<111&&y<53||x>=193&&y>=109?'path':'pave'):c.paint;
 const base={k,d:1}, urban=c.paint!=='stair'&&quarter(x,y,base);
 // Never turn existing paved landings into visually disconnected turf.
 return urban&&urban.k!=='grass'?urban:base;
}
function remember(key,image){
 if(cache.has(key)){image.image.close?.();return;}
 if(cache.size>=54){
  const first=cache.keys().next().value;
  cache.get(first).image.close?.();cache.delete(first);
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
    painter=new Worker(import.meta.url,{type:'module'});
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
  const {image,depth}=chunk(...e.data),tile=image.transferToImageBitmap();
  cache.clear();self.postMessage({image:tile,depth},depth?[tile,depth.buffer]:[tile]);
 };
}
function chunk(cx,cy,season){
 const key=[cx,cy,season].join('/');
 if(cache.has(key)){const hit=cache.get(key);cache.delete(key);cache.set(key,hit);return hit;}
 const a=typeof document==='undefined'?new OffscreenCanvas(256,256):document.createElement('canvas');a.width=a.height=256;
 const g=a.getContext('2d'),profile=makeReliefProfile(cx*16,cy*16,(x,y)=>ground(Math.floor(x)+.5,Math.floor(y)+.5));
 const mask=new Uint8Array(65536);
 const base=paintWorldTiles(g.createImageData(256,256),cx*16,cy*16,16,16,season,ground,profile,mask);
 g.putImageData(base,0,0);
 courtyard(g,cx,cy,season);
 for(let v=0;v<16;v++)for(let u=0;u<16;u++){
  const c=get(cx*16+u,cy*16+v);
  if(!c||!['bridge','stair'].includes(c.ground))continue;
  const edge=(dx,dy)=>get(c.wx+dx,c.wy+dy)?.ground!==c.ground;
  const stone=c.ground==='stair';
  if(!stone){
   // Candil's new link is stamped above the matching main pier below.
   if(c.wy===149&&c.wx>=48&&c.wx<=49)continue;
   // The special stone abutment covers the last two deck cells.
   if(c.wy>=151&&c.wy<=152&&c.wx===143)continue;
   const X=u*16,Y=v*16;
   const box=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(X+x,Y+y,w,h)};
   const horizontal=c.wx>110||c.wy===150||c.wy===151||c.wy===149&&c.wx>=59;
   for(let i=0;i<16;i+=4){
    const n=seed(c.wx*16+i,c.wy);
    const plank=(a,b,w,h,color)=>horizontal?box(i+a,b,w,h,color):box(b,i+a,h,w,color);
    plank(0,0,4,16,'#633637');plank(0,0,3,15,['#b86a3f','#c07b49','#ca8550'][n%3]);
    plank(0,0,1,15,'#edac68');plank(2,3+n%5,1,4,'#a3573a');
    for(let n=0;n<16;n++){
     const off=3*((((c.wx*16+i)>>1)&63)*64+((c.wy*16+n)&63));
     const light=materials[8][off];
     if(light>166||light<98)plank(1,n,2,1,light>166?'#ffe9aa45':'#331f313a');
    }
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
  paintStair(g,u,v,c,get);
 }
 paintRelief(g,cx*16,cy*16,season,get);
 paintSierraMoss(g,cx*16,cy*16,season,get);
 // Exclude every pixel covered by masonry, wood, moss or a foreground bank.
 let depth=null;
 if(mask.some(Boolean)){
  const finished=new Uint32Array(g.getImageData(0,0,256,256).data.buffer);
  const original=new Uint32Array(base.data.buffer);
  for(let i=0;i<mask.length;i++)if(original[i]!==finished[i])mask[i]=0;
  paintFreshwaterBanks(g,mask,cx,cy,(x,y)=>worldTileMaterial(ground,x,y),(x,y)=>get(x,y)?.ground==='bridge',season);
  depth=mask;
 }
 const tile={image:a,depth};
 remember(key,tile);return tile;
}
const img=typeof Image==='undefined'?null:new Image();
if(img)img.src='./assets/piezas.png';
// Native ground pass before the depth sort. The feet of NPCs never get tinted.
const feetWidth=new Map([[154,10],[155,10],[156,10],[559,7],[0,37],[16,57],[73,69],[74,47],[78,40],[108,39],[335,32],
 [55,24],[56,24],[57,24],[58,30],[59,6],[64,20],[66,8],[69,22],[96,15],
 [244,6],[254,22],[309,55],[316,19],[318,5],[230,24],[248,13]]);
function nativeTree(o,season){
 const variant=Math.abs(Math.floor(o.x*7+o.y*19))%9;
 const townCherry=o.id===146&&o.x>=7&&o.x<=111&&o.y>=49&&o.y<=118&&(o.x+2*o.y)%5<2;
 const kind=o.id===151?'cypress':o.id===148?'pine':o.id===146&&!townCherry?'cherry':'leafy';
 const confined=get(o.x,o.y)?.paint==='rock'||o.x>164&&o.x<195&&Math.abs(o.y-83)<5||southeastTreeClearance(o,get);
 return tallerTree(o.id,season,variant,confined)??arbolPixel(kind,(confined?1.12:1.55)+variant*.075,variant,season);
}
const isNativeTree=o=>o.type==='tree'||[145,146,147,148,151,152,153,198,557,558].includes(o.id);
export function contacts(g,stack,rain=false,minute=720,night=0,season='spring'){
 const strength=(rain?.46:1)*(1-night*.76);
 const reach=1+Math.min(.4,Math.abs(780-minute)/1200);
 g.save();g.scale(2,2);
 for(const o of stack){
  if(o.type==='portal')continue;
  const x=Math.round(o.x*16)+8,y=Math.round(o.y*16)+15;
  if(o.kind==='npc'||o.kind==='player'){
   g.fillStyle='#261e37';g.globalAlpha=.22*strength;
   for(let j=0;j<6;j++)g.fillRect(x-4-j*2,y-2+j,9-(j===5?3:0),1);
   g.globalAlpha=.38;g.fillRect(x-4,y-1,8,2);g.globalAlpha=1;
   continue;
  }
  if(o.type==='edge-prop'){
   const contact=edgePropContact(o);
   if(contact)paintExteriorContact(g,contact,strength);
   continue;
  }
  const contact=exteriorContact(o);
  if(contact){paintExteriorContact(g,contact,strength);continue;}
  // Keep the existing incidental contacts for fountains, planters and props.
  if(o.kind!=='piece'||!atlas[o.id])continue;
  const a=atlas[o.id],wide=false,w=feetWidth.get(o.id);
  if(!w)continue;
  const r=wide?5:w>12?3:2;
  const lamp=[59,125,244,318].includes(o.id);
  const height=Math.round(Math.min(wide?15:lamp?14:7,a.a[1]*.16)*reach);
  g.fillStyle='#291e40';g.globalAlpha=strength*(wide?.205:.18);
  for(let j=wide?-5:0;j<height;j++){
   const k=lamp?(j<height-3?2:5):w-Math.floor(Math.max(0,j)*w*.18/height);
   const shift=Math.round((j+(wide?5:0))*1.45);
   g.fillRect(x-k-shift,y+j,2*k,1);
  }
  g.globalAlpha=1;
  for(let j=-r;j<=r;j++){
   const k=Math.round(w*(1-(j*j)/(r*r)*(wide?.12:.42)));
   g.fillStyle=rain||night>.5?'#30213520':'#30213535';
   g.fillRect(x-k-2,y+j+1,k*2+2,1);
   if(j>-2&&j<2){
    g.fillStyle=j===1?'#39233842':'#281b3180';
    g.fillRect(x-k,y+j,k*2,1);
   }
  }
 }
 g.restore();
}
// Native glass panes [left, right, top, width, height]. Preserve mullions and shutters.
const glazing={
 36:[[19,23,37,3,7]],37:[[22,26,36,3,8],[50,54,59,3,8]],
 38:[[22,27,35,4,9],[38,43,35,4,9]],39:[[33,38,35,4,8]],
 40:[[22,27,35,4,7],[55,60,35,4,7],[73,78,35,4,7]],
 43:[[16,20,38,3,7]],45:[[45,49,43,3,9]],46:[[47,52,38,4,10]],
 49:[[17,21,35,3,9],[48,52,35,3,9]],50:[[40,44,39,3,9],[24,28,64,3,9]],
 73:[[72,80,52,6,8],[72,80,62,6,6],[44,52,94,4,8],[110,116,90,4,6]],
 229:[[44,49,46,4,6],[65,70,46,4,6]]
};
function lightWindows(g,o,x,y,hero){
 if(!hero.lamplight||!glazing[o.id])return;
 const fade=Math.min(1,Math.max(0,(1350+(o.x*17)%90-hero.minute)/24));
 if(!fade)return;
 g.save();g.globalAlpha*=fade*hero.lamplight;
 for(const [l,r,t,w,h] of glazing[o.id]){
  for(const u of [l,r]){
   g.fillStyle='#ffae52';g.fillRect(x+u,y+t,w,h);
   g.fillStyle='#ffdf86';g.fillRect(x+u,y+t+1,w-1,h-2);
   g.fillStyle='#fff4bc';g.fillRect(x+u,y+t+1,1,2);
  }
  hero.lights.push({style:'window',x:2*x+l+r+w,y:2*(y+t)+h,power:fade});
 }
 g.restore();
}
// Left jamb, first row beneath the eave and span in the original sprite.
const eaves={
 36:[13,31,51],37:[15,30,46],38:[13,28,56],39:[9,28,40],
 40:[15,28,75],43:[10,34,32],45:[10,37,49],46:[14,30,62],
 49:[11,28,51],50:[14,32,58],73:[134,80,31],229:[15,43,75]
};
function cornice(g,id,x,y){
 const roof=eaves[id];if(!roof)return;
 const [left,top,w]=roof,u=x+left,v=y+top;
 g.fillStyle='#45223379';g.fillRect(u,v,w,1);
 g.fillStyle='#612c343d';g.fillRect(u,v+1,w-1,2);
 g.fillStyle='#75352b35';
 for(let i=3;i<w-2;i+=9)g.fillRect(u+i,v+2,2,2);
 if(id===73){
  // Two slopes of the farmhouse gable, with the west face in shade.
  for(let i=0;i<50;i++){
   const h=Math.round(i*.91);
   g.fillStyle='#52223666';g.fillRect(x+29+i,y+80-h,1,3);
   g.fillStyle='#54203735';g.fillRect(x+128-i,y+80-h,1,2);
  }
  g.fillStyle='#58243950';g.fillRect(x+65,y+79,24,3);
 }
}
export function piece(g,o,time,hero={}){
 if(o.type==='portal')return arch(g,o);
 if(o.type==='edge-prop')return paintEdgeProp(g,o);
 if(o.type==='recorrido-decor'){
  if(o.id==='almendro_en_flor'){
   const tree=tallerTree(146,hero.season,0,true);
  // Match the native flowering tree when crossing district edges.
   if(tree){
    g.save();g.scale(2,2);
    drawTallerTree(g,tree,o.x*16,o.y*16);g.restore();return;
   }
  }
  drawRecorridoPiece(g,o,time,hero.rain);return;
 }
 if(o.type==='villa-detail'){drawVillaPropArt(g,o.key,o.x,o.y,o.dx,o.dy);return;}
 if(o.type==='resident-facade'){
  const {home}=o,above=hero.y<home.y&&hero.y>=home.y-4&&Math.abs(hero.x-home.x)<2.05;
  g.save();
  if(above)g.globalAlpha*=.55;
  drawResidentFacade(g,home.art,home.x*32+16,home.y*32);
  g.restore();return;
 }
 if(!img.complete||!img.naturalWidth)return;
 const f=Math.floor(time/180),a=atlas[o.type==='falls'?170+f%3:o.id];
 // The two upper Bermeja falls were anchored a tile east of their pools.
 // Align painted water with the wet cells without moving or blocking any cell.
 const upperFall=o.type==='falls'&&o.x===57&&o.y<=24;
 const x=(o.x-(upperFall?1:0))*16+8-a.a[0],y=(o.y-(upperFall&&o.y===24?1:0))*16+15-a.a[1]+(o.type==='wave'?[0,1,2,1][f%4]:0);
 g.save();g.scale(2,2);
 const plaza=plazaFrame(o),u=o.x*16+8,v=o.y*16+15;
 const left=plaza?u-plaza.ax:x,top=plaza?v-plaza.ay:y,width=plaza?.w??a.w;
 if((o.type==='tree'||o.type==='house')&&hero.x*16+8>=left&&hero.x*16+8<left+width&&hero.y<o.y&&hero.y*16+12>=top)g.globalAlpha=.5;
 const heave=o.id>=1&&o.id<=7?[0,1,1,0,-1,-1][(f+o.id)%6]:0;
 const packed=!isNativeTree(o)&&(drawPlazaFacade(g,o,plaza,u,v)||drawTaller(g,o.id,o.x*16+8,o.y*16+15+heave,hero,time)||drawProductionPiece(g,a.id,o,time,hero));
 if(packed){}else if(isNativeTree(o)){
  const tree=nativeTree(o,hero.season);
  // Test head and chest against real foliage, not the old atlas rectangle.
  const hx=Math.round((hero.x-o.x)*16)+tree.ox,hy=Math.round((hero.y-o.y)*16)+tree.oy;
  const covered=hero.y<o.y&&[8,16,24].some(d=>tree.buf.alpha(hx,hy-d)>180);
  g.globalAlpha=covered?.56:1;
  drawTallerTree(g,tree,o.x*16+8,o.y*16+14);
 }else{
  const bob=o.id>=1&&o.id<=7?[0,1,1,0,-1,-1][(f+o.id)%6]:0;
  g.drawImage(img,a.x,a.y,a.w,a.h,x,y+bob,a.w,a.h);

 }

 if(!packed&&o.type==='house'&&o.id!==108&&o.id!==310&&o.id!==335&&o.id!==74&&o.id!==78&&o.id!==320){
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
 if(!packed&&o.type==='house'){
  cornice(g,o.id,x,y);
  lightWindows(g,o,x,y,hero);
 }
 paintServiceEntrance(g,o,o.x*16+8,o.y*16+15);
 if(o.type==='falls')paintFallFoam(g,x,y,time);
 accents(g,o,a,time,hero);
 if(o.id===108){
  const u=o.x*16+8,v=o.y*16+15;
  for(const side of [-1,1]){
   const anchor=u+side*24;
   for(let j=0;j<3;j++){
    const dx=anchor+side*j*7,dy=v-3-j%2;
    g.fillStyle='#463638';g.fillRect(dx-4,dy,9,4);
    g.fillStyle='#947e68';g.fillRect(dx-3,dy-1,7,3);
    g.fillStyle='#d3b88a';g.fillRect(dx-3,dy-1,5,1);
   }
   for(let i=0;i<5;i++){
    const dx=anchor+side*(4+i*4),dy=v+2+(seed(i,o.x)%5);
    g.fillStyle='#947247';g.fillRect(dx,dy,3,2);
    g.fillStyle='#f0ce84';g.fillRect(dx,dy,2,1);
   }
  }
 }
 if(o.id===309){
   for(let j=0;j<20;j++){
    const dx=x+12+(j*43)%116,dy=y+83+Math.round(Math.sin(j*2.7)*7);
    g.fillStyle=j%3?'#567a2a':'#466632';g.fillRect(dx,dy,5,2);
    g.fillStyle=j%2?'#fff5df':'#ef6a98';g.fillRect(dx+1,dy-1,2,2);
   }
 }
 if(o.id===127||o.id===128){
  g.fillStyle='#efffff';
  for(let i=0;i<5;i++)g.fillRect(x+a.a[0]-15+(i*11+f)%30,y+a.h-19+i%3,3,1);
 }
 g.restore();
}
export function scene(g,s,box,time,stack,visible,gone,npcPose=()=>null){
 const {left:l,right:r,top:t,bottom:b}=box;
 const light=waterLight(s),frame=tideFrame(time);
 for(let y=t>>4;y<=b>>4;y++)for(let x=l>>4;x<=r>>4;x++)drawTide(g,chunk(x,y,s.season),x,y,frame,light,s.rain);
 terraces(g,box,stack,get,(x,y)=>residentApproach.has(index(x,y))||keepLanding(x,y)||
   !!spots.get(index(x,y))||!!get(x,y)?.facade||!!get(x,y)?.apron||occupied(x,y),s.season);
 warm(l,t,r,b,s.season);
 wildlife(g,box,time,get);
 paintLagoLandscape(g,s,box,time,stack,get,(x,y)=>spots.has(index(x,y))||rows[y]?.some(p=>p.x===x&&p.type!=='wave'));
 paintWaterworks(g,box);
 paintRecorrido(g,box,stack,get,(x,y)=>spots.has(index(x,y))||rows[y]?.some(o=>o.x===x&&(o.type==='house'||o.type==='tree')),time,s.rain);
 const inView=(x,y)=>x>=l-10&&x<=r+10&&y>=t-2&&y<=b+11;
 for(const p of landscapeDetails)if(inView(p.x,p.y))stack.push(p);
 for(const p of edgeProps)if(inView(p.x,p.y))stack.push(p);
 for(let y=Math.max(0,t-2);y<=Math.min(H-1,b+11);y++)for(const p of rows[y])if(inView(p.x,y)&&farmKeepsLegacyPiece(p,get(p.x,p.y))){
  if(p.type==='deck'||p.type==='wave')piece(g,p,time,{rain:s.rain});else stack.push(p);
 }
 for(let y=t;y<=b+2;y++)for(let x=l;x<=r;x++){
  const c=get(x,y);if(!c)continue;
  if(c.resource&&!gone(c.x,c.y))stack.push({...c.resource,x,y,sx:c.x,sy:c.y,map:'farm'});
 }
 for(const list of [fixed,people])for(const v of list){
  if(!v.art||!visible(v.original,v.map)||v.action==='forage'&&s.foraged[v.id]&&s.day-s.foraged[v.id]<2)continue;
  const motion=v.npc&&npcPose(v.npc),x=motion?.x??v.wx,y=motion?.y??v.wy;
  if(inView(x,y))stack.push({...v,kind:v.art,x,y,sx:v.x,sy:v.y,motion});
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
