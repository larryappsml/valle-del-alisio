/**
 * Composición de la finca, las masías y el obrador. Casillas absolutas de 16 px.
 * Capa puramente visual: no pintar sobre cultivos, puertas, escaleras ni agua.
 */
export const FARM_BOUNDS=[191,2,288,109];
export const FARM_FIELDS=[
 // Banco de trabajo y huerto del jugador, cultivos de vista y campos del rancho.
 [221,26,241,43],[204,13,220,43],[242,29,253,45],
 [244,54,258,75],[273,55,286,75],[198,90,221,104]
];
const keep=[[221,18,243,24],[254,31,264,39],[261,36,283,48]];
export const FARM_DOORS=[[235,23],[250,25],[269,32],[265,66],[253,85],[205,65],[201,76],[222,74],
 [212,81],[225,83],[237,76],[234,68],[252,17],[233,25],[258,35],[225,24]];
export const FARM_TRAILS=[
 ['paseo-del-naranjal',2.24,[[220.7,13.3],[226.2,13.4],[233.8,13.7],[239.8,13.6],[246.4,13.2],[252.4,13.1],[258.8,14.4],[267.5,12.5],[276.6,12.6],[282.4,14.0]]],
 ['camino-carbonera',2.25,[[254,13.5],[253,16.9],[251.9,19.5],[253.3,21],[257.6,22.7]]],
 ['vereda-del-granero',3.65,[[258,25.8],[261.5,27.5],[264.7,28.5],[269.7,29.3],[274.8,28.3],[277.5,25.3],[280.2,23.5],[285.4,23.1]]],
 ['paseo-del-corral',3.4,[[258.5,38.5],[261.5,35.6],[265.2,35.7],[269.4,35],[274.3,35.2],[277.1,33.2],[278,30]]],
 ['jardin-del-naranjal',2.1,[[267.5,12.5],[267.4,16.1],[272,18.3],[275,20.7],[277.5,25.3]]],
 ['bajo-el-huerto',2.85,[[219.5,44],[226,43.7],[230.5,44.2],[235.8,45.1],[241,44.1],[251.3,44.9],[258.5,45.7]]],

 ['vereda-de-las-masias-altas',3.65,[[203.2,67.1],[206.3,67.5],[211.2,68.8],[219.9,67.4],[225.3,67.8],[231.6,69.1],[237.4,69.3],[241.4,72.8]]],
 ['paso-entre-cortijos',3.0,[[199.5,78.6],[203.7,78],[208.5,76.8],[216.3,76.5],[220.9,76.4],[227.3,77.4],[234.9,78.2],[237.5,78.4],[241.4,80.8],[247.2,82.5]]],
 ['ramal-huerta-baja',3.45,[[212.5,83.5],[216.7,83.1],[224.5,84.8],[226.8,88.9],[227.3,93.2],[225.2,97.8],[222,100.9],[219.7,106.8]]],
 ['paseo-molino-al-cortijo',3.9,[[260.5,46],[260.8,51.7],[262.5,54.6],[265.8,58.2],[265.9,64.9],[264.7,68.2],[262.9,72.7],[263.1,76],[267.1,80.3],[264.3,84.2],[261.5,87.6]]],
 ['tierras-del-molino',2.8,[[255.9,77.2],[259.6,76.6],[264.6,76.6],[270.5,76.9],[275.6,76.2],[281.2,77.5],[285.4,79.8]]],
 ['patio-por-los-olmos',3.3,[[225.4,97.1],[230.1,94.5],[236.2,94.6],[241.9,93.5],[247.5,89.4],[252.7,87]]],
 ['ladera-del-pastoreo',2.7,[[267.7,85.7],[271.2,85.4],[275.5,81.7],[279.6,82.5],[285.1,83.8]]],
 ['pradera-del-cortijo',2.7,[[261.2,90.1],[265.7,92.9],[269.5,96.2],[273.5,98.8],[280,98.9],[286,96.7]]],
 ['vuelta-a-la-acequia',2.5,[[273.4,99.1],[269.3,102.4],[264.4,103.3],[257.5,102.2],[252,102.8],[248.6,105.5]]]
];
export const FARM_COURTS=[
 ['canto-rodado-del-granero',[[264.2,33.4],[267.0,32.1],[273.4,32.1],[275.9,33.9],[275.8,35.9],[273.5,36.8],[268,36.9],[265.5,36.4]]],
 ['plataforma-del-pozo',[[272,19.9],[273.5,18.1],[275.7,18.1],[278.5,19.3],[278.9,21.2],[278.3,22.3],[275.9,23],[272,22.2]]],
 ['piedra-del-molino',[[261.7,66.6],[263.7,65.6],[268.4,66],[269.2,68.3],[268.7,70.2],[266.3,71.5],[263.1,70.7],[261.7,69]]],
 ['patio-de-las-masias',[[212,74],[213,73],[219,73],[220,74],[220,77],[219,78],[213,78],[212,77]]],
 ['acopio-del-obrador',[[242.1,85.7],[244.5,83.5],[249,84],[252.3,85.6],[251.7,88.8],[248.2,90.1],[243.7,88.9]]],
 ['patio-del-cortijo',[[249.4,88.8],[249.2,86.8],[251.1,85.4],[255.3,85],[261.1,85.6],[264.3,87.4],[262.7,90.4],[259.8,91.3],[256.6,90.6],[253.7,91.8],[251.6,91.2]]]
];
const areas=[
 ['porche-de-casa',[[230.0,24.6],[234.0,24.7],[236.8,24.9],[240.2,24.6],[242.6,23.8],[244.2,24],[245.5,25.5],[244.3,26.8],[240.9,26.8],[240.1,25.7]]],
 ['esplanada-naranjal',[[263.7,13.2],[266.4,11.8],[272.4,11.7],[275,12.3],[273.0,14.9],[270.4,15.6],[266.5,15.4]]],
 ['corral-meridional',[[267,33],[274.3,31.9],[279.3,31.7],[281,34.3],[280.2,36.5],[273.8,36.6],[266.7,36.4],[264.1,34.9]]],
 ['querencia-molino',[[260.3,63.4],[264.3,63],[270.6,64.1],[271.6,66.5],[271.1,70.3],[268.2,72.2],[265.4,72.2],[262,71.2],[260.9,68.3]]],
 ['cortijos-arcilla',[[227.4,67.5],[230.2,66.5],[234.5,66.5],[236.7,68.1],[236.3,70.5],[233.6,72.5],[230.7,71.8]]],
 ['pinar-cortijo',[[243.3,85.6],[248,84.2],[252.3,84.7],[258.6,85.2],[263.6,85.5],[265.3,89.4],[264,91.2],[261.2,92.5],[256.8,91.5],[251,92.6],[246.3,91.1],[243.9,89.5]]]
];
export const FARM_DECOR=[
 // Dejar las salidas y tramos centrales vacíos. Los muretes son bajos y no opresivos.
 [537,223,13,'naranjal'],[157,225,14,'naranjal'],[551,231,15,'naranjal'],[537,241,12,'naranjal'],[280,267,11,'naranjal'],
 [284,268,16,'naranjal'],[157,271,15,'naranjal'],[552,276,14,'naranjal'],[283,280,15,'naranjal'],[537,284,15,'naranjal'],
 [281,276,18,'pozo'],[537,272,19,'pozo'],[537,277,22,'pozo'],[248,273,22,'pozo'],[156,282,25,'pozo'],
 [537,244,28,'invernadero'],[156,245,29,'invernadero'],[537,255,28,'invernadero'],[537,255,37,'invernadero'],[552,254,39,'invernadero'],
 [537,263,31,'granero'],[105,275,31,'granero'],[282,278,33,'granero'],[537,279,34,'granero'],[537,280,35,'granero'],
 [537,267,38,'corral'],[157,263,37,'corral'],[96,280,27,'corral'],[96,282,27,'corral'],[552,282,31,'corral'],[537,283,32,'corral'],
 [537,234,43,'borde-finca'],[157,235,43,'borde-finca'],[537,237,43,'borde-finca'],[157,239,45,'borde-finca'],
 [537,220,68,'masias'],[537,223,69,'masias'],[551,227,71,'masias'],[280,228,73,'masias'],[537,227,76,'masias'],[552,231,78,'masias'],
 [157,211,74,'masias'],[537,209,75,'masias'],[537,206,77,'masias'],[551,218,79,'masias'],[537,220,82,'masias'],[284,229,85,'masias'],
 [537,224,91,'huerta-baja'],[280,222,93,'huerta-baja'],[284,225,94,'huerta-baja'],[537,222,96,'huerta-baja'],[157,222,99,'huerta-baja'],
 [537,261,64,'molino'],[537,260,68,'molino'],[105,270,69,'molino'],[282,271,72,'molino'],[537,267,73,'molino'],
 [537,254,76,'molino'],[537,258,77,'molino'],[537,264,78,'molino'],[537,274,77,'molino'],[537,280,77,'molino'],
 [537,241,82,'obrador'],[157,243,83,'obrador'],[284,242,85,'obrador'],[537,242,87,'obrador'],[105,250,82,'obrador'],[280,247,91,'obrador'],
 [537,268,94,'pastos'],[537,274,96,'pastos'],[157,275,100,'pastos'],[552,278,101,'pastos'],[537,282,99,'pastos'],
 [105,277,82,'pastos'],[537,282,84,'pastos'],[537,285,87,'pastos'],[156,281,85,'pastos']
].map(([sprite,x,y,group])=>({sprite,x,y,group}));

const contains=(b,x,y)=>x>=b[0]&&x<b[2]&&y>=b[1]&&y<b[3];
const nearDoor=(x,y,r,front)=>FARM_DOORS.some(([u,v])=>Math.abs(x-u-.5)<r&&y>=v-.14&&y<v+front);
function seg([a,b],[u,v]){
 const dx=u-a,dy=v-b,n=(dx*dx+dy*dy)||1;
 return {a,b,u,v,dx,dy,n};
}
function sd(s,x,y){
 const t=Math.max(0,Math.min(1,((x-s.a)*s.dx+(y-s.b)*s.dy)/s.n));
 return Math.hypot(x-s.a-s.dx*t,y-s.b-s.dy*t);
}
const polys=(arr,k)=>arr.map(([id,pts])=>({id,k,pts,ss:pts.map((p,i)=>seg(p,pts[(i+1)%pts.length])),b:[Math.min(...pts.map(p=>p[0]))-.3,Math.min(...pts.map(p=>p[1]))-.3,Math.max(...pts.map(p=>p[0]))+.3,Math.max(...pts.map(p=>p[1]))+.3]}));
const masiasCourt=polys(FARM_COURTS.filter(([id])=>id==='patio-de-las-masias'),'pave')[0];
const plans=[...polys(FARM_COURTS.filter(([id])=>id!=='patio-de-las-masias'),'pave'),...polys(areas,'path')];
const trails=FARM_TRAILS.flatMap(([id,diameter,pts])=>pts.slice(1).map((p,i)=>{
 const s=seg(pts[i],p),r=diameter*.5,br=r+.33;
 return {id,s,r,b:[Math.min(s.a,s.u)-br,Math.min(s.b,s.v)-br,Math.max(s.a,s.u)+br,Math.max(s.b,s.v)+br]};
}));
function polygon(ss,x,y){
 let d=10,inside=false;
 for(const s of ss){
  if((s.b>y)!==(s.v>y)&&x<s.a+(y-s.b)*s.dx/s.dy)inside=!inside;
  d=Math.min(d,sd(s,x,y));
 }
 return inside?d:-d;
}
// Indexing avoids testing every traced path for every native pixel.
const bins=new Map();
for(const shape of [...trails,...plans])for(let y=shape.b[1]>>3;y<=shape.b[3]>>3;y++)for(let x=shape.b[0]>>3;x<=shape.b[2]>>3;x++){
 const key=y*64+x;if(!bins.has(key))bins.set(key,[]);
 bins.get(key).push(shape);
}
export function protectsFarmGround(x,y,base,c){
 return !contains(FARM_BOUNDS,x,y)||!base||c?.solid||c?.resource||c?.paint||c?.apron||
 !['grass','path'].includes(base.k)||FARM_FIELDS.some(b=>contains(b,x,y))||keep.some(b=>contains(b,x,y))||nearDoor(x,y,.76,1.8);
}
/** A small terrace of paving laid to whole native tiles. Door approaches
 * keep their existing map and dirt; the paved ground continues behind Tomás's
 * facade paint, preventing the old grass-shaped silhouette around his house. */
function masiasLandscape(x,y,base,c){
 if(x<209||x>=223||y<71||y>=79||!base||c?.resource||c?.paint||
    c?.solid&&c.facade!=='home-resident-tomas'||!['grass','path','pave'].includes(base.k))return null;
 const masonry=polygon(masiasCourt.ss,x,y);
 if(masonry>0)return {k:'pave',d:masonry};
 if(c?.solid)return null;
 // Two dirt landings meet the north and west edges; the east spur meets
 // the real winery apron. Hard stone meets tamped earth on a straight joint.
 const landings=[
  [213.8,71.2,216,73.5], // north, existing lane behind the planting
  [209.9,74.9,212.4,76.8], // west, footpath coming from the cottages
  [219.8,75.0,222.05,76.95], // east, winery apron
  [216.2,77.65,218.8,79.0] // threshold in front of Tomás
 ];
 for(const [l,t,r,b] of landings){
  const d=Math.min(x-l,r-x,y-t,b-y);
  if(d>0)return {k:'path',d:Math.max(d,base.k==='path'?base.d:0)};
 }
 return null;
}
/** Orthogonal paths at the two real vineyard stairways. The west lane goes
 * round the limestone outcrop rather than heading straight into the rock. */
const connectors=[
 [230,46,233,48],[231,49,233,56],[230,55,233,58],
 [227,57,232,59],[227,58,230,62],[224,61,228,64],[222,63,226,65],
 [258,46,261,48],[258,49,261,53],[259,52,261,58],[259,57,262,60],
 [261,59,263,63],[262,62,264,64]
];
export function farmTerracePath(x,y){
 return connectors.some(b=>contains(b,x,y));
}
export function farmLandscape(x,y,base,c){
 const masias=masiasLandscape(x,y,base,c);if(masias)return masias;
 if(protectsFarmGround(x,y,base,c))return null;
 if(farmTerracePath(x,y))return {k:'path',d:1};
 let path=-9,pave=-9;
 for(const s of bins.get((y>>3)*64+(x>>3))||[]){
  if(!contains(s.b,x,y))continue;
  if(s.s)path=Math.max(path,s.r-sd(s.s,x,y));
  else if(s.k==='pave')pave=Math.max(pave,polygon(s.ss,x,y));
  else path=Math.max(path,polygon(s.ss,x,y));
 }
 if(path<-1&&pave<-1)return null;
 const wiggle=Math.sin(x*5.7+y*9.3)*.10+Math.sin(x*13.9-y*10.4)*.06+Math.sin(x*30-y*33)*.024;
 pave+=wiggle;
 if(pave>0)return {k:'pave',d:pave};
 path+=wiggle;
 if(base.k==='path')return path>base.d?{k:'path',d:path}:null;
 if(path>0)return {k:'path',d:path};
 const d=Math.max(path,pave);
 return d>-.18&&d<0?{k:'grass',d:-d}:null;
}
export function farmDecorCanPlace(x,y,c){
 if(!c||c.walkable===false||c.solid||c.apron||c.paint||c.resource||c.ground!=='grass'||
 FARM_FIELDS.some(b=>contains(b,x+.5,y+.5))||nearDoor(x+.5,y+.5,1.45,3.8))return false;
 const surface=farmLandscape(x+.5,y+.5,c.base??{k:'grass',d:1},c);
 return !surface||surface.k==='grass'||surface.d<.19;
}
const lightVerge=new Set([154,155,156,157,158,159,160,551,552,553,554,559]);
/** Existing author scatter only: no post, live crop, facade, animal or resource.
 * Clears the *drawn* sward from the middle of purpose-built paving and keeps two
 * real gaps between old decorative grape trellises where the mill's path crosses. */
export function farmKeepsLegacyPiece(o,c){
 if(!o||o.type!=='prop'||!c||c.solid||c.apron||c.paint||c.resource||!contains(FARM_BOUNDS,o.x,o.y))return true;
 if(o.id===103){
  return !(o.x>=259&&o.x<=267&&o.y>=70&&o.y<=77||
       o.x>=270&&o.x<=274&&o.y>=75&&o.y<=76);
 }
 if(!lightVerge.has(o.id))return true;
 const ground=farmLandscape(o.x+.5,o.y+.5,c.base??{k:c.ground,d:1},c);
 return ground?.k!=='pave'&&!(ground?.k==='path'&&ground.d>.66);
}
