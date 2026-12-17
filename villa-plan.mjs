/**
 * Villa de la Sal, composición para 0.37+, solo acabado visual. Unidades: casilla
 * ABSOLUTA; el PNG nativo (4608×3072) se mide dividiendo px entre 16. Sin traslados
 * de casas, puertas, escaleras, vecinos, huellas físicas ni cambios de colisión.
 */
export const VILLA_PLAN_BOUNDS=[4,49,113,119];
// Las ancho son completos (no radios). Cruces a y72/y94/y105/y118 son los de valle.mjs.
export const VILLA_STREETS=[
 {id:'paseo-del-campanario',width:4.8,pts:[[18,62],[25,61],[37,62],[48,61],[54,59],[66,60],[76,62],[82,61],[89,60],[96,60],[102,63]]},
 {id:'travesia-del-lavadero',width:3.8,pts:[[31.5,72.5],[32,69],[34,67],[37,66],[39,63],[38,60],[38,54]]},
 {id:'subida-principal',width:4.6,pts:[[62,83],[61,78],[61.5,72.5],[61,68],[63,65],[66,62],[69,58],[71,54]]},
 {id:'subida-de-la-acequia',width:4.2,pts:[[87,81],[87.5,72.5],[87,68],[87,64],[89,60]]},
 {id:'calle-del-azahar',width:4.5,pts:[[12,81],[19,80],[28,78],[39,80],[53,80],[62,84],[72,84],[81,83],[90,85],[98,87],[106,89]]},
 {id:'calle-del-limonero',width:4,pts:[[16,89],[26,89],[35,90],[43,89],[49,90],[54,89],[65,90]]},
 {id:'mercado-a-la-lonja',width:4.6,pts:[[37.5,88],[38.5,94.5],[40,97],[46,98],[51,99],[58,101],[66,100],[74,98],[82,98],[94,100],[100,99],[107,97],[111,97]]},
 {id:'calle-de-la-fragua',width:3.8,pts:[[107,88],[107,93],[110,97],[109,101],[102,103],[96.5,105.5]]},
 {id:'paso-del-jardin',width:3.7,pts:[[41,99],[43.5,105.5],[43,110],[44,114],[48.5,118.5]]},
 {id:'paseo-del-mirador',width:4,pts:[[75,99],[76.5,105.5],[76,110],[78,114],[82.5,118.5]]},
 {id:'camino-del-parque',width:3.4,pts:[[13,110],[19,108],[27,109],[31,111],[36,109],[43,110]]},
 {id:'paseo-de-la-fuente',width:4,pts:[[71,83],[68,87],[67,90],[71,94],[77,94],[81,91],[82,87],[80,84]]}
];
// x, y, anchored width and height in tiles, and material. The lower park
// and the natural northern edge are left to their own landscape systems.
export const VILLA_GREEN=[
 {id:'jardineras-de-la-muralla-oeste',x:29.3,y:55.5,w:8.1,h:2.5,style:'villa-parterre'},
 {id:'jardineras-de-la-muralla-centro',x:63.0,y:55.4,w:9.2,h:2.25,style:'villa-parterre'},
 {id:'jardineras-del-campanario',x:88.2,y:55.2,w:8.2,h:2.3,style:'villa-parterre'},
 {id:'patio-de-azulejos',x:39,y:68,w:5.2,h:4,style:'villa-parterre'},
 {id:'patio-de-la-posada',x:68.9,y:67.2,w:4.7,h:2.5,style:'villa-parterre'},
 {id:'arcos-poniente',x:17.2,y:77.2,w:6.7,h:3.1,style:'villa-parterre'},
 {id:'azahar',x:39.6,y:76.9,w:5.6,h:3.2,style:'villa-parterre'},
 {id:'banco-de-los-tintes',x:96.5,y:89.5,w:2.65,h:2.2,style:'villa-arbol'},
 {id:'patio-de-la-alfareria',x:32.2,y:92.2,w:4.7,h:2.4,style:'villa-parterre'},
 {id:'corral-de-poniente',x:14.5,y:96.35,w:2.9,h:2.4,style:'villa-arbol'},
 {id:'jardin-del-candil',x:34.7,y:102.15,w:2.9,h:2.45,style:'villa-arbol'},
 {id:'parterre-de-los-oficios',x:100.2,y:77.1,w:6.0,h:2.9,style:'villa-parterre'},
];
// Flat brick ribbons set into the pavement. Door thresholds and stairs always win.
const courts=[
 {x:73.75,y:88.15,w:26.8,h:16.3,r:2.4}, // Fuente, benches and cafés
 {x:77,y:100.5,w:27.5,h:6,r:1.55}, // Line of market stalls, not a second square
 {x:55.5,y:66.55,w:12.5,h:4.2,r:1.45}, // Lavadero little square
];
// Páseas de adoquín: prioridad sobre verde; la piedra existente de debajo conserva su arte.
export const VILLA_PADS=[
 {id:'roseta-y-entrada-civica',pts:[[65,84],[69,82],[78,82],[82,84],[84,88],[82,94],[77,96],[69,95],[65,91]]},
 {id:'puestos-plaza-del-mercado',pts:[[65,98],[69,96],[76,97],[84,96],[90,97],[92,100],[90,103],[83,104],[72,104],[66,101]]},
 {id:'plazoleta-la-higuera',pts:[[49,62],[54,60],[59,61],[65,64],[67,67],[64,69],[57,70],[50,70],[48,67]]},
 {id:'plazoleta-lavadero',pts:[[21,65],[25,64],[30,64],[32,66],[31,68],[28,69],[23,68],[21,67]]},
];
export const VILLA_DOOR_PROTECT=[
 [15,68],[29,68],[38,61],[51,59],[49,71],[72,66],[95,65],[81,67],[18,88],[43,88],[76,81],[93,82],
 [56,87],[110,96],[34,89],[25,108],[51,103],[107,85],[96,99]
].map(([x,y])=>({x,y,dx:1.75,behind:.4,front:2.6}));
export const VILLA_TERRACE_PROTECT=[
 {y:72,x:11,w:93,gaps:[32,61,87]},{y:94,x:10,w:50,gaps:[38]},{y:105,x:35,w:66,gaps:[43,76,96]},{y:118,x:13,w:86,gaps:[48,82]}
];
// No solidity needed. 'tree' metadata is category only: render added trunks with
// non-solid decoration or use shrubs where a blocking trunk would harm circulation.
export const VILLA_DECOR=[
 {sprite:551,x:38,y:67,group:'patio-de-azulejos'},
 {sprite:552,x:40,y:68,group:'patio-de-azulejos'},
 {sprite:157,x:69,y:67,group:'patio-de-la-posada'},
 {sprite:552,x:17,y:77,group:'arcos-poniente'},
 {sprite:151,x:41,y:77,group:'azahar'},
 {sprite:157,x:32,y:92,group:'patio-de-la-alfareria'},
 {sprite:551,x:101,y:77,group:'parterre-de-los-oficios'},
];
export const VILLA_FOCAL=[
 {id:'fuente-azulejos',at:[74,88],surround:[65,82,84,96]},
 {id:'puestos-de-mercado',at:[80,100],surround:[65,96,92,104]},
 {id:'cornisa-del-lavadero',at:[57,67],surround:[49,60,67,70]},
 {id:'parque-del-mirador',at:[21,114],surround:[11,108,38,118]},
 {id:'rombo-de-la-barquera',at:[61,112],surround:[46,106,75,118]}
];
const bounds=pts=>pts.reduce(([l,t,r,b],[x,y])=>[Math.min(l,x),Math.min(t,y),Math.max(r,x),Math.max(b,y)],[Infinity,Infinity,-Infinity,-Infinity]);
const expanded=(pts,pad=0)=>bounds(pts).map((v,i)=>v+(i<2?-pad:pad));
const contains=(b,x,y)=>x>=b[0]&&x<=b[2]&&y>=b[1]&&y<=b[3];
const dist=(x,y,[a,b],[u,v])=>{
 const dx=u-a,dy=v-b,n=(dx*dx+dy*dy)||1;
 const t=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/n));
 return Math.hypot(x-a-dx*t,y-b-dy*t);
};
const street=VILLA_STREETS.map(o=>({...o,b:expanded(o.pts,o.width/2+.12)}));
const pads=VILLA_PADS.map(o=>({...o,b:expanded(o.pts,.12)}));

function bedDistance(o,x,y,radius){
 const u=Math.abs(x-o.x)-o.w/2+radius,v=Math.abs(y-o.y)-o.h/2+radius;
 return radius-Math.hypot(Math.max(0,u),Math.max(0,v))-Math.min(0,Math.max(u,v));
}
const bed=(x,y)=>
 VILLA_GREEN.find(o=>Math.abs(x-o.x)<o.w/2+.03&&Math.abs(y-o.y)<o.h/2+.03&&bedDistance(o,x,y,.48)>0);
function signedPolygon(pts,x,y){
 let hit=false,near=Infinity;
 for(let i=0,j=pts.length-1;i<pts.length;j=i++){
  const [a,b]=pts[j],[u,v]=pts[i];
  if((b>y)!==(v>y)&&x<(u-a)*(y-b)/(v-b)+a)hit=!hit;
  near=Math.min(near,dist(x,y,pts[j],pts[i]));
 }
 return hit?near:-near;
}
function pavedD(x,y){
 let d=-Infinity;
 for(const o of street){
  if(!contains(o.b,x,y))continue;
  for(let i=1;i<o.pts.length;i++)d=Math.max(d,o.width/2-dist(x,y,o.pts[i-1],o.pts[i]));
 }
 for(const o of pads)if(contains(o.b,x,y))d=Math.max(d,signedPolygon(o.pts,x,y));
 return d;
}
export function protectsVilla(x,y){
 if(VILLA_TERRACE_PROTECT.some(o=>x>=o.x&&x<=o.x+o.w&&Math.abs(y-o.y-.5)<.51||o.gaps.some(z=>Math.abs(x-z-.5)<=2.65&&Math.abs(y-o.y-.5)<2.2)))return true;
 return VILLA_DOOR_PROTECT.some(o=>Math.abs(x-o.x-.5)<o.dx&&y>o.y-o.behind&&y<o.y+o.front);
}
/** Return null outside alteration, not a stand-in for walkable grid. Call ONLY
 * after authoritative cells/borders have chosen their normal material.
 * Deployment: keep c.ground, c.solid, facade and c.apron untouched. */
export function villaLandscape(x,y,base,cell){
 if(!contains(VILLA_PLAN_BOUNDS,x,y)||!base||cell?.apron||cell?.paint||!['grass','pave','path'].includes(base.k)||protectsVilla(x,y))return null;
 const planted=base.k==='pave'&&bed(x,y);
 if(cell?.solid&&!(planted?.style==='villa-arbol'&&cell.facade==null))return null;
 const pd=pavedD(x,y);
 if(pd>0&&base.k!=='pave')return {k:'pave',d:pd};
 if(base.k!=='pave')return null;
 if(planted&&pd<.22)return {k:planted.style,d:bedDistance(planted,x,y,.48)};
 for(const o of courts){
  if(Math.abs(x-o.x)>=o.w/2||Math.abs(y-o.y)>=o.h/2)continue;
  const d=bedDistance(o,x,y,o.r);
  if(d>0)return {k:'villa-plaza',d};
 }
 if(pd>.95)return {k:'villa-calle',d:pd-.95};
 return null;
}
// The port gets a stone promenade rather than leftover lawns on the quay.
export function portLandscape(x,y,base,c){
 if(c?.map!=='port'||c.solid||c.paint||c.apron||base?.k!=='pave'||x<18||x>96||y<130||y>153)return null;
 const paths=[
  [[20,146.8],[34,146.4],[47,146.5],[59,146.4],[75,145.8],[91,145.5]],
  [[52,139],[53,142],[58,146]],
  [[36,137],[36,141],[35,146]],
 ];
 let d=-Infinity;
 for(const line of paths)for(let i=1;i<line.length;i++)d=Math.max(d,1.43-dist(x,y,line[i-1],line[i]));
 return d>0?{k:'puerto-paseo',d}:null;
}
export function villaDecorationCandidates(getCell,alreadyPlaced=()=>false){
 return VILLA_DECOR.filter(o=>{
  const c=getCell(o.x,o.y);
  return c?.walkable&&!c.solid&&!c.apron&&!c.paint&&!protectsVilla(o.x+.5,o.y+.5)&&!alreadyPlaced(o.x,o.y)
   &&villaLandscape(o.x+.5,o.y+.5,{k:'pave'},c)?.k==='villa-parterre';
 });
}
