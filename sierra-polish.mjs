/** Sierra / estación / termas, acabado visual sobre coordenadas mundiales 0.37.
 * Nunca escribir ground, solid, apron, facade, paints o registros de puertas.
 * Las coordenadas de las estaciones se midieron en la panorámica nativa ÷16. */
export const SIERRA_BOUNDS=[4,5,193,51];
export const SIERRA_GARDENS=[
 // Estación: islas lineales de alcorques y paseo central abierto bajo la torre.
 {id:'espera-anden-oeste',pts:[[115,29],[120,28],[125,28],[129,29],[129,30.5],[124,31.2],[119,31.5],[115,31]]},
 {id:'espera-anden-este',pts:[[164,30.2],[168,29],[172,29.3],[176,28.8],[180,29.4],[183,29.4],[184,30.5],[181,31.2],[171,31.2],[165,31.7]]},
 {id:'patio-termal-oeste',pts:[[165,8],[168,7],[172,7],[175,8],[174,9.5],[170,10.5],[166,11],[164,10.4]]},
 {id:'patio-termal-lavanda',pts:[[181,8.2],[185,7.3],[189,8],[191,10],[190,13],[187,13.3],[185,11.8],[182,11.5],[180,10.4]]},
 {id:'patio-termal-olivo',pts:[[168,15.2],[172,14.4],[176,14.5],[178,16],[177.4,18.3],[173,18.5],[169,17.2],[167,16.3]]},
 {id:'solarium-de-la-fuente',pts:[[182,16.2],[185,15],[189,13.6],[191,14.6],[190,17.8],[187,19.5],[184,19.1],[181.8,17.9]]},
];
export const SIERRA_PASEOS=[
 {id:'acceso-tren-oeste',width:3.3,pts:[[113,32],[120,31.8],[130,31.5],[138,30.7],[145,30.4],[151,31.3]]},
 {id:'vestibulo-tren',width:4.7,pts:[[145,36],[145,33],[145,30],[145,28],[144,26]]},
 {id:'acceso-tren-este',width:3.2,pts:[[151,31.3],[158,31.3],[167,31.7],[175,32.2],[183,32],[190,31.5]]},
 {id:'andador-termal',width:2.6,pts:[[172,9],[173,12],[176,13],[178,14],[181,15.2],[184,13.9],[187,14]]},
 {id:'umbrales-del-balneario',width:3.3,pts:[[171,15.2],[172,14.2],[173,13.3],[173,12]]},
 {id:'solarium-inferior',width:2.4,pts:[[177,18.5],[180,18.7],[183,18.3],[185,16.7]]},
];
export const SIERRA_TALUS=[
 // Bandas discontinuas fijadas a las bases irregulares de los riscos reales.
 {x0:21,x1:40,y:18.8,spread:3.2,seed:1},{x0:47,x1:55,y:20.9,spread:2.4,seed:3},
 {x0:58,x1:79,y:21.7,spread:2.8,seed:5},{x0:85,x1:104,y:24.6,spread:2.6,seed:11},
 {x0:23,x1:38,y:35.8,spread:3.6,seed:7},{x0:49,x1:54,y:34.2,spread:2,seed:6},
 {x0:122,x1:143,y:37.5,spread:2.1,seed:2},{x0:149,x1:166,y:37.5,spread:2.4,seed:9},
 {x0:173,x1:188,y:37.1,spread:1.9,seed:13},
 {x0:170,x1:180,y:22.3,spread:2.6,seed:15},{x0:181,x1:190,y:25.5,spread:2.1,seed:17}
];
export const SIERRA_PROPS=[
 // Teselas bajas, naturalistas; todos no sólidos y se descartan sobre huella, ruta o duplicado.
 {sprite:537,x:26,y:18},{sprite:554,x:31,y:18},{sprite:536,x:36,y:19},{sprite:554,x:28,y:17},
 {sprite:537,x:50,y:21},{sprite:551,x:52,y:20},{sprite:537,x:53,y:28},{sprite:159,x:52,y:32},
 {sprite:537,x:61,y:22},{sprite:553,x:65,y:22},{sprite:537,x:70,y:22},{sprite:554,x:74,y:23},
 {sprite:537,x:89,y:22},{sprite:552,x:93,y:23},{sprite:537,x:101,y:25},{sprite:296,x:99,y:27},
 {sprite:554,x:29,y:36},{sprite:537,x:33,y:37},{sprite:159,x:39,y:37},{sprite:537,x:51,y:36},
 {sprite:552,x:119,y:29},{sprite:151,x:123,y:29},{sprite:157,x:126,y:29},{sprite:551,x:128,y:30},
 {sprite:552,x:170,y:30},{sprite:157,x:174,y:30},{sprite:151,x:178,y:29},{sprite:551,x:181,y:30},
 {sprite:537,x:130,y:38},{sprite:554,x:137,y:38},{sprite:537,x:154,y:38},{sprite:553,x:165,y:38},
 {sprite:151,x:167,y:9},{sprite:552,x:169,y:8},{sprite:159,x:171,y:8},{sprite:151,x:186,y:9},
 {sprite:159,x:187,y:10},{sprite:552,x:189,y:10},{sprite:159,x:174,y:17},{sprite:552,x:175,y:17},
 {sprite:551,x:186,y:17},{sprite:157,x:188,y:16},{sprite:537,x:176,y:22},{sprite:554,x:179,y:22}
];
const inBox=([x0,y0,x1,y1],x,y)=>x>=x0&&x<=x1&&y>=y0&&y<=y1;
const bbox=(pts,pad=0)=>pts.reduce(([l,t,r,b],[x,y])=>[Math.min(l,x-pad),Math.min(t,y-pad),Math.max(r,x+pad),Math.max(b,y+pad)],[Infinity,Infinity,-Infinity,-Infinity]);
const garden=SIERRA_GARDENS.map(o=>({...o,b:bbox(o.pts)}));
const path=SIERRA_PASEOS.map(o=>({...o,b:bbox(o.pts,o.width/2)}));
const segment=(x,y,[a,b],[u,v])=>{
 const dx=u-a,dy=v-b,n=(dx*dx+dy*dy)||1;
 const t=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/n));
 return Math.hypot(x-a-dx*t,y-b-dy*t);
};
function polygon(x,y,pts){
 let inside=false,near=Infinity;
 for(let i=0,j=pts.length-1;i<pts.length;j=i++){
  const [a,b]=pts[j],[u,v]=pts[i];
  if((b>y)!==(v>y)&&x<(u-a)*(y-b)/(v-b)+a)inside=!inside;
  near=Math.min(near,segment(x,y,pts[j],pts[i]));
 }
 return inside?near:-near;
}
function protectedAxis(x,y){
 return x>=115&&x<=193&&y>=32&&y<=35
 ||x>=118&&x<=191&&y>=35.8&&y<=37.15
 ||x>=141.8&&x<=148.2&&y>=32&&y<39
 ||x>=165.8&&x<=172.2&&y>=32&&y<39
 ||x>=39&&x<=46.5&&y>=12&&y<=20.3
 ||x>=42&&x<=49.5&&y>=34.8&&y<=47
 ||x>=53&&x<=59&&y>=14&&y<=39;
}
/** Pass the real material (base) chosen by ground() and cell c for this pixel. */
export function sierraLandscape(x,y,base,c){
 // All rock, water, timber bridges, stair paint, building aprons preserved.
 if(!inBox(SIERRA_BOUNDS,x,y)||!base||c?.paint||c?.solid||c?.apron||!['grass','path','pave'].includes(base.k)||protectedAxis(x,y))return null;
 let pd=-Infinity;
 for(const o of path)if(inBox(o.b,x,y)){
  for(let i=1;i<o.pts.length;i++)pd=Math.max(pd,o.width/2-segment(x,y,o.pts[i-1],o.pts[i]));
 }
 if(pd>0)return base.k==='pave'?null:{k:'pave',d:pd};
 if(base.k!=='pave')return null;
 let gd=-Infinity;
 for(const o of garden)if(inBox(o.b,x,y))gd=Math.max(gd,polygon(x,y,o.pts));
 return gd>0?{k:'grass',d:gd}:null;
}
const rng=(x,y,s)=>((Math.imul(x+137,s+135167)^Math.imul(y+s,612917))>>>0);
function rocky(c){return c&&(c.paint==='rock'||c.ground==='rock');}
/** Ornament on the already-existing retaining stone, never changes collision.
 * Call after the regular stone/stair per-cell pass with native 256px chunk coords.
 * getCell: fast valle.get; q=e.g. chunk(g,cx,cy,season) -> paintSierraMoss(g,cx*16,cy*16,season,get). */
export function paintSierraMoss(g,wx0,wy0,season,getCell){
 const [x0,y0,x1,y1]=SIERRA_BOUNDS;
 if(wx0+16<x0||wy0+16<y0||wx0>x1||wy0>y1)return;
 const leaf=({spring:['#496444','#6c8444','#93a256'],summer:['#526339','#7d8746','#a8a052'],autumn:['#5f6541','#7f8646','#a99a57'],winter:['#59626a','#7f9492','#aeb6a4']})[season]??['#496444','#6c8444','#93a256'];
 const dot=(color,x,y,w=1,h=1)=>{g.fillStyle=color;g.fillRect(x,y,w,h)};
 for(let y=Math.max(wy0,y0);y<Math.min(wy0+16,y1+1);y++)for(let x=Math.max(wx0,x0);x<Math.min(wx0+16,x1+1);x++){
  const cliff=SIERRA_TALUS.find(s=>x>=s.x0&&x<=s.x1&&Math.abs(y-s.y-.7*Math.sin(x*.55+s.seed))<=s.spread);
  if(!cliff||!rocky(getCell(x,y)))continue;
  const near=([[-1,0],[1,0],[0,-1],[0,1]]).some(([a,b])=>{
   const n=getCell(x+a,y+b);return n?.ground==='grass'||n?.ground==='path';
  });
  const n=rng(x,y,cliff.seed);
  if(n%7>(near?5:1))continue;
  const a=(x-wx0)*16,b=(y-wy0)*16,u=2+(n>>>(5))%10,v=2+(n>>>(11))%9;
  for(let k=0;k<4;k++){
   const j=(n>>>(14+k*2))&3,fx=Math.min(13,u+k-1),fy=Math.min(14,v+j);
   dot(leaf[0],a+fx,b+fy,2+j%2,2);
   if(k%2===0)dot(leaf[1],a+fx,b+fy,2);
   if(j===0)dot(leaf[2],a+fx,b+fy);
  }
  if(near&&n%4===0){
   dot('#594854',a+1,b+13,3,2);dot('#aaa281',a+1,b+12,2,1);dot(leaf[1],a+4,b+14,2);
  }
 }
}
export function sierraDecorationCandidates(getCell,alreadyPlaced=()=>false){
 return SIERRA_PROPS.filter(o=>{
  const c=getCell(o.x,o.y),x=o.x+.5,y=o.y+.5;
  if(!c?.walkable||c.apron||c.paint||c.solid||protectedAxis(x,y)||alreadyPlaced(o.x,o.y))return false;
  const mat=sierraLandscape(x,y,c.base,c)?.k??c.ground;
  return mat==='grass';
 });
}
