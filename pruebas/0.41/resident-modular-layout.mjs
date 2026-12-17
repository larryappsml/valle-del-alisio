import {applyResidentRoomDesign} from './resident-room-designs.mjs';

/** Physical interiors for Valle del Alisio. Plans are playable tile data, never
 * pre-rendered room pictures. Door (20,20) and legacy interaction IDs stay fixed. */
const aliases={'home-limonero':'lucia','home-alba':'alba','home-loma':'clara','home-mirador':'bruna','home-patio':'dario'};
const N=[[0,1],[1,0],[0,-1],[-1,0]];
// floor, wall, footprint plan, unique activity, secondary asset, private palette
const plans={
 celia:['honeywood','sage','studio','camera','darkroom-table','bed-cream'],
 nora:['whitewood','sage','studio','easel','photo-prints','bed-green'],
 mateo:['slate','limestone','galley','anvil','workbench','bed-rust'],
 ines:['cotto','creamblue','terrace','oven','flour-jars','bed-green'],
 vera:['honeywood','sage','court','nursery','herb-drying-rack','bed-green'],
 adrian:['walnut','cream','formal','drafting','bookcase','bed-rust'],
 bruno:['cotto','warm','galley','oven','barrel','bed-rust'],
 gabriel:['whitewood','sage','studio','apothecary','specimen-shelf','bed-blue'],
 hugo:['honeywood','timber','split','workbench','boat-model','bed-rust'],
 samuel:['walnut','rose','court','sewing','woven-trunk','bed-cream'],
 elisa:['whitewood','sage','nook','nursery','specimen-shelf','bed-green'],
 nicolas:['slate','creamwood','split','gear-bench','workbench','bed-rust'],
 marina:['honeywood','creamwood','terrace','saddle','labeled-crates','bed-blue'],
 leonardo:['cotto','cream','galley','flour-jars','oven','bed-cream'],
 olivia:['checker','rose','court','barrel','sideboard','bed-rust'],
 hector:['checker','sage','nook','seed-cabinet','nursery','bed-green'],
 valentina:['blueceramic','creamblue','court','beehive','sideboard','bed-cream'],
 tomas:['cotto','sage','galley','seed-cabinet','nursery','bed-green'],
 ulises:['slate','limestone','split','minerals','map-board','bed-blue'],
 aitana:['honeywood','timber','nook','map-board','woven-trunk','bed-rust'],
 erik:['slate','limestone','galley','gear-bench','drafting','bed-blue'],
 gael:['walnut','timber','nook','pulley-rack','workbench','bed-green'],
 esteban:['honeywood','sage','formal','railway-clock','drafting','bed-cream'],
 amalia:['blueceramic','bluegray','terrace','sideboard','woven-trunk','bed-blue'],
 iris:['honeywood','rose','court','woven-trunk','sideboard','bed-cream'],
 elias:['honeywood','bluegray','galley','boat-model','workbench','bed-blue'],
 lia:['whitewood','sage','split','specimen-shelf','map-board','bed-green'],
 ismael:['walnut','sage','nook','map-board','harbor-net','bed-green'],
 rodrigo:['honeywood','creamblue','terrace','harbor-net','barrel','bed-blue'],
 mia:['cotto','creamblue','studio','labeled-crates','sideboard','bed-green'],
 baltasar:['slate','bluegray','galley','lighthouse-lens','map-board','bed-blue'],
 alex:['honeywood','creamblue','split','boat-model','workbench','bed-rust'],
 candela:['cotto','creamwood','galley','oven','flour-jars','bed-rust'],
 noa:['whitewood','bluegray','terrace','drafting','labeled-crates','bed-green'],
 felix:['blueceramic','creamblue','split','sea-glass','harbor-net','bed-blue'],
 silvana:['walnut','sage','nook','herb-drying-rack','apothecary','bed-green'],
 leandro:['sandstone','limestone','court','pottery-wheel','specimen-shelf','bed-green'],
 abril:['honeywood','sage','split','map-board','woven-trunk','bed-blue'],
 sira:['walnut','bluegray','nook','bookcase','drafting','bed-blue'],
 lucia:['cotto','cream','terrace','oven','flour-jars','bed-cream'],
 alba:['honeywood','sage','court','nursery','seed-cabinet','bed-green'],
 clara:['whitewood','bluegray','formal','drafting','map-board','bed-blue'],
 bruna:['cotto','creamwood','galley','beehive','sideboard','bed-cream'],
 dario:['walnut','creamblue','studio','workbench','boat-model','bed-blue'],
};
const roleNames={camera:'Estudio',easel:'Estudio de pintura',anvil:'Banco de metal',oven:'Cocina',nursery:'Zona de cultivo',drafting:'Estudio',apothecary:'Herbario',workbench:'Banco de trabajo',sewing:'Costura','gear-bench':'Mecánica',saddle:'Monturas','flour-jars':'Despensa',barrel:'Bodega','seed-cabinet':'Semillero',beehive:'Mesa de apicultura',minerals:'Muestrario','map-board':'Mapas','pulley-rack':'Poleas','railway-clock':'Cuarto de la estación',sideboard:'Sala','woven-trunk':'Sábanas y baúles','boat-model':'Modelos de ribera','specimen-shelf':'Colección','harbor-net':'Artes de pesca','labeled-crates':'Almacén','lighthouse-lens':'Óptica','sea-glass':'Colección marina','herb-drying-rack':'Secadero','pottery-wheel':'Cerámica',bookcase:'Archivo'};
const floorNames={2:'Planta alta',3:'Altillo'};
const materials={
 'honeywood':['honeywood','walnut','cotto'],'whitewood':['whitewood','honeywood','checker'],
 cotto:['cotto','honeywood','checker'],slate:['slate','honeywood','sandstone'],
 checker:['checker','honeywood','cotto'],walnut:['walnut','honeywood','slate'],
 blueceramic:['blueceramic','whitewood','sandstone'],sandstone:['sandstone','walnut','slate']
};
const commercialKinds={
 bed:'bed-cream',book:'bookcase',archives:'bookcase',chart:'map-board',drafting:'drafting',
 shelf:'bookcase',scales:'sideboard',teaset:'table',oven:'oven',knead:'workbench',breadrack:'flour-jars',
 nursery:'nursery',seedbin:'seed-cabinet',plant:'plant',honeyjars:'sideboard',extractor:'beehive',hive:'beehive',
 workbench:'workbench',sawbench:'workbench',cask:'barrel',lumber:'boat-model',rope:'harbor-net',
 exhibit:'specimen-shelf',toolrack:'workbench',lantern:'floor-lamp',wares:'labeled-crates',
 net:'harbor-net',telescope:'lighthouse-lens',seedrack:'seed-cabinet',anvil:'anvil',bedroom:'bed-cream'
};
const spans={
 'bed-cream':[1,1],'bed-green':[1,1],'bed-blue':[1,1],'bed-rust':[1,1],
 table:[2,1],workbench:[2,1],'darkroom-table':[2,1],sideboard:[2,1],sewing:[2,1],nursery:[2,1],
 apothecary:[2,1],drafting:[2,1],'gear-bench':[2,1],'seed-cabinet':[2,1],'herb-drying-rack':[2,1],
 'pulley-rack':[2,1],'specimen-shelf':[2,1], 'rug-ochre':[3,2],'rug-blue':[3,2],
};
const variants={warm:'creamwood'};
const exactProps={
 'labeled-crates':'luggage','seed-cabinet':'seed-trays','gear-bench':'metal-gauges','harbor-net':'fishing-net',
 'pulley-rack':'rope-coil','herb-drying-rack':'herb-drying','boat-model':'ship-keel','woven-trunk':'luggage',
 'map-board':'forestry-maps','specimen-shelf':'ruins-display','pottery-wheel':'pottery-shelf',
};
const fallbackProps={
 railway:'bookcase','railway-clock':'bookcase',luggage:'dresser','rope-coil':'barrel','fishing-net':'sideboard',
 'ship-keel':'workbench','herb-drying':'nursery','lens-shelf':'lighthouse-lens','ruins-display':'bookcase',
 'forestry-maps':'drafting','metal-gauges':'workbench','seed-trays':'nursery','flour-jars':'sideboard',
 'diving-kit':'saddle','pottery-shelf':'sideboard','scale-brass':'sideboard','sea-glass':'minerals',
};
const specialNotes={
 ines:['scale-brass','bookcase'], gabriel:['apothecary','scale-brass'],
 lia:['ruins-display','forestry-maps'], baltasar:['lighthouse-lens','lens-shelf'],
 candela:['oven','bookcase'],vera:['nursery','herb-drying'],felix:['diving-kit','sea-glass'],
 silvana:['herb-drying','bookcase'],sira:['bookcase','lens-shelf'],
};
const upstairsPlan={
 ines:['formal','nook'],alba:['court','nook'],adrian:['formal'],bruno:['galley'],vera:['court'],gabriel:['studio'],
 hugo:['split'],nora:['studio'],samuel:['court'],celia:['studio'],olivia:['terrace'],hector:['galley'],aitana:['split'],
 esteban:['formal'],iris:['court'],rodrigo:['split'],mia:['nook'],candela:['galley'],noa:['terrace'],felix:['split'],
 silvana:['nook'],abril:['terrace'],lucia:['galley'],bruna:['nook'],
};

function hash(s){let n=2166136261;for(const c of s)n=Math.imul(n^c.charCodeAt(0),16777619)>>>0;return n;}
const key=(x,y)=>x+40*y;
function flood(start,test){
 const q=[start],seen=new Set([key(...start)]);
 for(const [x,y] of q)for(const [dx,dy] of N){
  const u=x+dx,v=y+dy,k=key(u,v);
  if(!seen.has(k)&&test(u,v)){seen.add(k);q.push([u,v]);}
 }
 return seen;
}
function makePlan(r,shape,n,person,floor,material,wall,business){
 const {left:a,right:z,back,front}=r;
 const t=back+2, b=front-2, wide=z-a>=12, c=20;
 const mask=new Set(), zones=[];
 const add=(name,x,y,u,v,materialName=material,wallName=wall)=>{
  x=Math.max(a,x);u=Math.min(z,u);y=Math.max(t,y);v=Math.min(b,v);
  if(x>u||y>v)return null;
  const zone={name,x,y,w:u-x+1,h:v-y+1,floor:materialName,wall:wallName};
  if(name)zones.push(zone);
  for(let j=y;j<=v;j++)for(let i=x;i<=u;i++)mask.add(key(i,j));
  return zone;
 };
 const [base,wood,utility]=materials[material];
 const flip=n%2===0, off=n%3;
 const path=(x,y,u,v)=>add(null,x,y,u,v);
 let work, privateZone, social;
 // The studio's three bays are separated by walls with genuine passable openings.
 if(person==='celia'&&floor===1){
  work=add('Cuarto oscuro',a,t,17,b-1,'slate','sage');
  social=add('Estudio fotográfico',19,t,22,b,'honeywood','sage');
  privateZone=add('Dormitorio',24,t+1,z,b-1,'whitewood','cream');
  path(17,b-1,24,b-1);path(18,b,22,b);
 }else if(shape==='studio'&&wide){
  work=add(business,a,t,17+off%2,b-2,utility,wall);
  social=add('Sala de estar',19,t,22,b,base,wall);
  privateZone=add('Dormitorio',24,t+Number(flip),z,b-1,wood,wall);
  path(17,b-2,24,b-1);
 }else if(shape==='formal'&&wide){
  work=add(business,a,t+(flip?0:1),18,t+2,wood,wall);
  social=add('Salón',19,t,23,b,base,wall);
  privateZone=add('Dormitorio',24,t+1,z,b-1,wood,wall);
  path(17,t+2,25,t+3);
 }else if(shape==='court'&&wide){
  work=add(business,a,t,19,t+2,utility,wall);
  social=add(floor>1?'Sala de lectura':'Sala de estar',16,t+3,24,b,base,wall);
  privateZone=add('Dormitorio',22,t+off%2,z,b-1,wood,wall);
  path(18,t+2,23,t+3);
 }else if(shape==='terrace'){
  work=add(business,a,t,Math.min(21,z),t+2,utility,wall);
  privateZone=add('Dormitorio',Math.max(22,a),t+1,z,b-Number(flip),wood,wall);
  social=add('Sala de estar',Math.max(a,17),t+3,Math.min(z-1,23),b,base,wall);
  path(18,t+2,23,t+3);
 }else if(shape==='galley'){
  work=add(business,a,t,z,t+1+off%2,utility,wall);
  privateZone=flip?add('Dormitorio',a,t+2,19,b,wood,wall):add('Dormitorio',21,t+2,z,b,wood,wall);
  if(wide)social=flip?add('Comedor',21,t+3,z-1,b-1,base,wall):add('Comedor',a+1,t+3,19,b-1,base,wall);
  path(18,t+1,22,b);
 }else if(shape==='split'){
  work=flip?add(business,a,t,19,b-1,utility,wall):add(business,21,t,z,b-1,utility,wall);
  privateZone=flip?add('Dormitorio',21,t+1,z,b-1,wood,wall):add('Dormitorio',a,t+1,19,b-1,wood,wall);
  path(17,b-1,23,b);
 }else{
  work=flip?add(business,a,t,21,t+2,utility,wall):add(business,19,t,z,t+2,utility,wall);
  privateZone=flip?add(floor>2?'Rincón privado':'Dormitorio',21,t+1,z,b-1,wood,wall):add(floor>2?'Rincón privado':'Dormitorio',a,t+1,19,b-1,wood,wall);
  path(flip?19:18,t+2,flip?22:21,b);
 }
 const entrance=wide?(shape==='formal'?2:1):1;
 path(c-entrance,b,c+entrance,b);
 for(let x=c-entrance;x<=c+entrance;x++)mask.add(key(x,front-1));
 mask.add(key(c,front));
 const seen=flood([c,front-1],(x,y)=>x>=0&&x<40&&mask.has(key(x,y)));
 // Recesses must be reachable; no inaccessible decorative floor pockets.
 for(const k of mask)if(!seen.has(k))mask.delete(k);
 return {mask,zones,work,privateZone,social};
}
function personOf(m){
 const base=m.residentBase||m.id.replace(/-floor-[2-9][0-9]*$/,'');
 return m.residentId||aliases[base]||(base.startsWith('home-resident-')?base.slice(14):null);
}
function rankCoordinates(mask,zone,anchor,front){
 const [x0,y0]=anchor;
 return [...mask].map(k=>[k%40,Math.floor(k/40)]).filter(([x,y])=>y<front-1)
   .sort(([x,y],[a,b])=>{
    const penalty=(u,v)=>zone&&(u<zone.x||u>=zone.x+zone.w||v<zone.y||v>=zone.y+zone.h)?15:0;
    return (Math.abs(x-x0)+Math.abs(y-y0)*1.25+penalty(x,y))-(Math.abs(a-x0)+Math.abs(b-y0)*1.25+penalty(a,b))||y-b||x-a;
   });
}
export function applyResidentModularLayout(m){
 if(applyResidentRoomDesign(m))return m;
 const who=personOf(m),raw=plans[who];if(!raw)return m;
 const n=hash(who),f=m.residentFloor||1, r=m.room;
 const [material0,wall0,shape0,main,extra,bed]=raw;
 const shape=f===1?shape0:(upstairsPlan[who]?.[f-2]||(n%2?'split':'terrace'));
 const material=f===1?material0:f===2?materials[material0][1]:'walnut';
 const wall=f===1?(variants[wall0]||wall0):f===2?(['cream','creamwood','bluegray','sage'][n%4]):'timber';
 const purpose=f===1?roleNames[main]:f===3?'Altillo privado':roleNames[extra]||roleNames[main]||floorNames[f];
 const {mask,zones,work,privateZone,social}=makePlan(r,shape,n+f,who,f,material,wall,purpose);
 const h=m.h,w=m.w,front=r.front;
 const tiles=Array.from({length:h},()=>Array(w).fill('void'));
 for(const k of mask){const x=k%40,y=Math.floor(k/40);tiles[y][x]='woodFloor';}
 for(const k of mask){
  const x=k%40,y=Math.floor(k/40);
  if(y===front)continue;
  for(const [dx,dy] of N){
   const u=x+dx,v=y+dy;
   if(tiles[v]?.[u]==='void'&&v<front)tiles[v][u]='wall';
  }
  if(!mask.has(key(x,y-1))&&tiles[y-2]?.[x]==='void')tiles[y-2][x]='wall';
 }
 m.tiles=tiles;
 const originals=m.objects;
 const notes=originals.filter(o=>o.action==='interior-note');
 const keep=originals.filter(o=>o.action&&o.action!=='interior-note'||o.npc);
 const npc=keep.find(o=>o.npc);
 if(npc){
  const walk=rankCoordinates(mask,social||privateZone,[20,front-4],front).find(([x,y])=>x!==20||y<front-3);
  [npc.x,npc.y]=walk||[20,front-2];
 }
 m.objects=keep;
 r.modular={floor:material,wall,trim:wall,seed:n^f,plan:shape,zones};
 const occupied=new Set();
 const current=()=>flood([20,front-1],(x,y)=>x>=0&&x<w&&mask.has(key(x,y))&&!occupied.has(key(x,y)));
 const reserved=new Set([[20,front],[20,front-1],[20,front-2],...(npc?[[npc.x,npc.y]]:[])].map(p=>key(...p)));
 const canReach=(seen,p)=>seen.has(key(p.x,p.y))||N.some(([dx,dy])=>seen.has(key(p.x+dx,p.y+dy)));
 const add=(sprite,zone,anchor,o=null,ground=false)=>{
  if(!sprite)return;
  const artSprite=exactProps[sprite]||sprite;
  const [ww,hh]=spans[sprite]||[1,1], candidates=rankCoordinates(mask,zone,anchor,front);
  for(const [sx,sy] of candidates){
   const cells=[];
   for(let dy=0;dy<hh;dy++)for(let dx=0;dx<ww;dx++)cells.push([sx+dx,sy+dy]);
   if(cells.some(([x,y])=>x>=w||!mask.has(key(x,y))||!ground&&(reserved.has(key(x,y))||occupied.has(key(x,y)))))continue;
   if(!ground)for(const p of cells)occupied.add(key(...p));
   const obj={...(o||{}),id:o?.id||m.id+'-modular-'+m.objects.length,
    kind:'room-'+artSprite,x:sx+Math.floor((ww-1)/2),y:sy+hh-1,solid:!ground,
    ...(ground?{}:{hitbox:{x:sx,y:sy,w:ww,h:hh}}),
    opts:{...o?.opts,artModular:true,artSprite,artFallback:fallbackProps[artSprite],...(ground?{artPlane:'ground'}:{})}};
   const seen=current();
   if(ground||seen.size===mask.size-occupied.size&&canReach(seen,obj)&&m.objects.every(p=>!p.action||canReach(seen,p))){
    m.objects.push(obj);return obj;
   }
   for(const p of cells)occupied.delete(key(...p));
  }
  if(o){
   // Compact upper corners may not fit the largest sprite. Keep the note
   // examinable on a small object rather than creating an invisible obstacle.
   if(sprite!=='chair')return add('chair',zone,anchor,o);
   throw Error('Cannot place resident note '+o.id);
  }
 };
 const center=(z,fallback)=>z?[z.x+Math.floor(z.w/2),z.y]:fallback;
 const workXY=center(work,[r.left+1,r.back+2]),bedXY=center(privateZone,[r.right-1,r.back+2]);
 if(who==='celia'&&f===1){
  add('camera',social,[20,12],notes[0]);
  add('photo-prints',work,[14,10],notes[1]);
  add('darkroom-table',work,[12,12]);add('workbench',work,[15,14]);
  add('table',social,[19,10]);add('chair',social,[22,14]);
  add(bed,privateZone,[26,13]);add('bookcase',privateZone,[24,11]);add('dresser',privateZone,[28,14]);
  // Low furnishings leave the foreground gallery and the three aisle mouths open.
  add('sideboard',work,[12,15]);add('floor-lamp',work,[17,11]);
  add('floor-lamp',social,[22,10]);add('plant',social,[22,16]);
  add('floor-lamp',privateZone,[28,12]);add('wardrobe',privateZone,[28,16]);
  add('rug-ochre',social,[19,14],null,true);
  add('rug-blue',privateZone,[25,15],null,true);
  return m;
 }
 const forFloor=f===1?main:f===2?extra:n%2?'woven-trunk':'bookcase';
 for(let i=0;i<notes.length;i++){
  const p=notes[i],kind=commercialKinds[p.kind?.replace(/^room-/,'')];
  let sprite=i===0?forFloor:i===1?extra:kind||'sideboard';
  if(f===1&&specialNotes[who]?.[i])sprite=specialNotes[who][i];
  if(f===1&&p.id?.endsWith('-bed'))sprite=bed;
  // Original specialized legacy notes carry their physical furniture identity.
  if(f===1&&aliases[m.id]&&kind)sprite=kind;
  add(sprite,work,[workXY[0]-(i%2),workXY[1]+Math.floor(i/2)*2+i%2],p);
 }
 if(!notes.length||f===1&&specialNotes[who]&&!specialNotes[who].includes(forFloor))add(forFloor,work,workXY);
 if(f<3)add(bed,privateZone,bedXY);
 if(privateZone&&privateZone.w>=3)add(n%2?'dresser':'wardrobe',privateZone,[privateZone.x+privateZone.w-1,privateZone.y+1]);
 const lounge=social||privateZone||work;
 if(lounge)add(f===3?'armchair':n%3===0?'bench':'chair',lounge,[lounge.x,lounge.y+lounge.h-1]);
 if(work&&work.w>=4&&m.objects.length<8)add(n%2?'bookcase':'sideboard',work,[work.x,work.y]);
 const broad=r.right-r.left>=12, roomy=r.right-r.left>=15;
 if(broad&&social){
  add(n%2?'floor-lamp':'plant',social,[social.x+social.w-1,social.y+1]);
  if(social.w>=4&&social.h>=3)add('table',social,[social.x+1,social.y+1]);
 }
 if(broad&&privateZone&&privateZone.h>=3)add('floor-lamp',privateZone,[privateZone.x+privateZone.w-1,privateZone.y+privateZone.h-1]);
 if(roomy&&work&&work.w>=4&&work.h>=2){
  add(n%2?'sideboard':'bookcase',work,[work.x+work.w-2,work.y]);
  if(social&&privateZone)add(n%2?'rug-blue':'rug-ochre',privateZone,[privateZone.x,privateZone.y+1],null,true);
 }
 if(lounge&&lounge.w>=3&&lounge.h>=2)add(n%2?'rug-ochre':'rug-blue',lounge,[lounge.x,lounge.y+1],null,true);
 return m;
}
export {plans as residentModularDesigns};
