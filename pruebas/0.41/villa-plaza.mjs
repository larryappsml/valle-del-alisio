/**
 * Villa de la Sal, plaza level (map "town", 40 × 30 casillas de 16 px).
 *
 * Composición deliberada tomada del plano maestro (assets/alisio-valle.png,
 * recorte x 100–660, y 380–660): una hilera de fachadas apoyada en la terraza
 * norte, la fuente en el centro con cuatro faroles, el mercado al sureste de la
 * fuente, la fragua al este, la taberna con terraza al oeste, el consultorio
 * entre las dos escalinatas, el muro de contención y, abajo, la calle baja con
 * el parque, el jardín de la estatua y tres casas. Todas las puertas son
 * entradas reales con interior. Nada se coloca al azar.
 *
 * Este módulo no importa map.mjs: map.mjs lo llama al final de su montaje.
 */
import {ART_UNITS_PER_PIXEL as U} from './pixel-grid.mjs';

export const PLAZA_VERSION=33;
const W=40,H=30;
// Same crest as villa-relief.mjs (the upper grade belongs to the Barrio Alto).
export const plazaCrest=x=>x<6?3:x<12?4:x<25?5:x<34?4:3;

/** Buildings: door tile, hitbox [x,y,w,h], facade label (village-houses.mjs) and interior. */
export const PLAZA_BUILDINGS=Object.freeze([
 {key:'limonero',label:'Casa del limonero',kind:'farmhouse',door:[4,9],box:[2,5,5,5],to:'home-limonero'},
 {key:'alacena',label:'La Alacena • Comprar',kind:'shop',door:[10,9],box:[8,5,5,5],to:'store-alacena',action:'shop'},
 {key:'archivo',label:'Archivo de la Sal',kind:'archive-front',door:[14,9],box:[13,6,3,4],to:'archive-elio'},
 {key:'ayuntamiento',label:'Ayuntamiento',kind:'farmhouse',door:[24,9],box:[21,5,7,5],to:'hall-adrian'},
 {key:'alba',label:'Casa de Alba',kind:'farmhouse',door:[35,9],box:[33,4,5,6],to:'home-alba'},
 {key:'taberna',label:'Taberna El Candil',kind:'farmhouse',door:[4,16],box:[2,14,5,3],to:'inn-candil'},
 {key:'herreria',label:'Herrería • Herramientas y minerales',kind:'shop',door:[34,15],box:[32,13,5,3],to:'store-herreria',action:'upgrade'},
 {key:'consultorio',label:'Consultorio',kind:'farmhouse',door:[11,19],box:[9,17,5,3],to:'clinic-gabriel'},
 {key:'mirador',label:'Casa del Mirador',kind:'farmhouse',door:[4,26],box:[2,23,5,4],to:'home-mirador'},
 {key:'loma',label:'Casa de la Loma',kind:'farmhouse',door:[21,26],box:[19,23,5,4],to:'home-loma'},
 {key:'patio',label:'Casa del Patio',kind:'farmhouse',door:[26,26],box:[24,23,5,4],to:'home-patio'},
].map(b=>Object.freeze({...b,door:Object.freeze(b.door),box:Object.freeze(b.box)})));
export const PLAZA_DOOR=Object.freeze(Object.fromEntries(PLAZA_BUILDINGS.map(b=>[b.to,b.door])));

/** Where the 0.31/0.32 doors stood. Used only to migrate saved positions. */
export const LEGACY_TOWN_DOORS=Object.freeze({
 'home-limonero':[7,9],'home-alba':[29,11],'home-loma':[33,12],'home-mirador':[10,20],'home-patio':[26,21],
 'store-alacena':[14,8],'store-herreria':[23,8],'archive-elio':[27,7]
});

// Retaining wall between the plaza and the lower street, with two flights of steps.
// The north row stands on its own terrace (row 11) above the fountain square.
export const PLAZA_WALL_ROW=21,PLAZA_WALL_END=28,TERRACE_ROW=11;
export const PLAZA_STAIRS=Object.freeze([[7,21],[8,21],[15,21],[16,21],[6,11],[7,11],[17,11],[18,11],[19,11],[29,11],[30,11],[36,11]]);
const WALL_CELLS=new Set([...Array.from({length:PLAZA_WALL_END+1},(_,x)=>x+','+PLAZA_WALL_ROW),...Array.from({length:37},(_,i)=>(i+1)+','+TERRACE_ROW)]);
export const PLAZA_FOUNTAIN=Object.freeze({x:19,y:14});
export const PLAZA_STOPS=Object.freeze({plaza:[18,17],mercado:[26,20]});
// Sitios donde se reparten los vecinos para no amontonarse en una sola casilla.
export const PLAZA_SPOTS=Object.freeze({plaza:[[18,17],[14,16],[23,16],[16,13],[22,13],[11,14]],mercado:[[26,20],[23,20],[29,20],[24,17],[28,17],[32,19]]});
export const PLAZA_LAMPS=Object.freeze([[16,13],[23,13],[16,17],[23,17],[8,10],[27,10],[1,12],[31,18],[6,22],[13,27],[28,27],[38,17],[33,10]]);

const inBox=(b,x,y)=>x>=b[0]&&x<b[0]+b[2]&&y>=b[1]&&y<b[1]+b[3];
const set=(m,x,y,k)=>{if(x>=0&&y>=0&&x<W&&y<H)m.tiles[y][x]=k;};
const fill=(m,k,x,y,w,h)=>{for(let v=y;v<y+h;v++)for(let u=x;u<x+w;u++)set(m,u,v,k);};
const hash=(x,y,n=0)=>{let a=Math.imul(x+313,1597334677)^Math.imul(y+71,3812015801)^Math.imul(n+5,1284865837);a=Math.imul(a^(a>>>15),73244475);return (a^(a>>>16))>>>0;};

/** Interactions: inspection with variation by hour, season and weather. */
const REMARKS={
 'plaza-planter':['Geranios de pétalo doble. Alguien les ha quitado las flores secas esta mañana.','El borde de la jardinera está gastado donde la gente se apoya a esperar.'],
 'plaza-hedge':['Un seto de boj recortado a mano. Por dentro huele a tierra húmeda.','Entre las ramas hay un nido vacío, muy bien tejido.'],
 'plaza-bed':['Clavellinas, caléndulas y salvia. Las plantas más altas quedan detrás, como en una foto de grupo.','La tierra está recién removida. Se nota el rastrillo de Alba.'],
 'plaza-climber':['Una buganvilla con más años que la casa. Sus brácteas caen y tiñen las piedras de rosa.','El tronco se ha vuelto tan grueso que sostiene la reja.'],
 'plaza-statue':['«La barquera». La figura sostiene un remo y mira hacia el mar, aunque desde aquí no se ve.','En el pedestal: «A quienes volvieron con la marea». Hay una concha fresca a sus pies.'],
 'plaza-slide':['El tobogán está pulido de tanto uso. En el último tramo alguien ha pintado una ola.','Los peldaños crujen igual que hace veinte años, según los mayores.'],
 'plaza-parasol':['Mesas de la terraza de El Candil. Bruno las alinea con la fuente cada mañana.','Un cuenco de aceitunas y dos vasos vacíos. Alguien dejó la conversación a medias.'],
 'plaza-crates':['Cajas de fruta apiladas para el mercado. Las de arriba llevan el sello de los Huertos de la Acequia.','Una etiqueta escrita con tiza: «limones de la loma, no apretar».'],
 'plaza-trough':['Un abrevadero de piedra con un caño de bronce. Los burros del mercado beben aquí antes de volver a los huertos.','El agua llega de la fuente por una acequia escondida bajo las losas.'],
 'plaza-railing':['Desde la baranda se ve la calle baja, el parque y las vías del apeadero.','El hierro está caliente al sol. Abajo, el jardín forma una cruz de senderos.'],
};
export function plazaRemark(o,s={}){
 const list=REMARKS[o.kind]||[o.text||o.label||''];
 const night=s.minute>=1200||s.minute<360,winter=s.season==='winter',rain=!!s.rain;
 if(o.kind==='plaza-statue'&&night)return 'De noche, el farol de la escalera dibuja la sombra del remo sobre las losas.';
 if(o.kind==='plaza-parasol'&&night)return 'Las sombrillas están plegadas. Dentro de El Candil se oyen las fichas del dominó.';
 if(o.kind==='plaza-parasol'&&rain)return 'La lluvia repiquetea sobre las sombrillas cerradas. Bruno ha metido los cojines.';
 if((o.kind==='plaza-bed'||o.kind==='plaza-planter')&&winter)return 'Las plantas descansan bajo una capa de paja. Alguien ha dejado una etiqueta con la fecha de poda.';
 if(o.kind==='plaza-climber'&&winter)return 'La buganvilla ha perdido casi todas las brácteas. Las ramas desnudas dibujan la reja.';
 return list[((s.day||1)+(o.x|0)+(o.y|0))%list.length];
}

function pushObj(m,o){m.objects.push(o);return o;}
function prop(m,kind,x,y,extra={}){
 const label={'plaza-planter':'Jardinera','plaza-hedge':'Seto de boj','plaza-bed':'Arriate','plaza-climber':'Buganvilla','plaza-statue':'La barquera',
  'plaza-slide':'Tobogán','plaza-parasol':'Terraza de El Candil','plaza-crates':'Cajas del mercado','plaza-railing':'Baranda del mirador','plaza-trough':'Abrevadero de la Sal'}[kind];
 return pushObj(m,{id:'plaza-'+kind.slice(6)+'-'+x+'-'+y,kind,x,y,solid:extra.solid??true,label,action:'plaza-inspect',opts:{seed:x*131+y*17,...extra.opts}});
}
function green(m,kind,x,y,species,solid=true,extra={}){
 return pushObj(m,{id:'plaza-'+kind+'-'+x+'-'+y,kind,x,y,solid,opts:{seed:x*137+y*41,fruit:false,...(species?{species}:{}),...extra}});
}

/** Rebuild the plaza grade of the town map. Crest rows (Barrio Alto) stay as they are. */
export function composeVillaPlaza(m){
 if(!m||m.villaPlaza)return m;
 const crest=plazaCrest;
 const keepAction=new Set(['talk','quests','landmark']);
 const kept=[],npcs=[],landmarks=[];
 for(const o of m.objects){
  if(o.y<=crest(o.x)&&!o.hitbox){kept.push(o);continue;}
  if(o.kind==='portal'||o.action==='travel'){kept.push(o);continue;}
  if(o.npc){npcs.push(o);continue;}
  if(o.action==='landmark'){landmarks.push(o);continue;}
  if(keepAction.has(o.action))kept.push(o);
 }
 // 1. Ground. Plaza cobbles, lower street, verges and the hedged rim of the map.
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(y>crest(x))set(m,x,y,'stone');
 for(let y=4;y<=11;y++){set(m,0,y,'darkGrass');set(m,1,y,y>=10?'stone':'darkGrass');}
 for(let y=4;y<=11;y++)for(const x of [38,39])set(m,x,y,'darkGrass');
 for(let y=12;y<=20;y++)set(m,0,y,y===12?'stone':'darkGrass');
 // Lower terrace: a strip of garden under the wall, the street and the rail verge.
 fill(m,'darkGrass',0,22,7,1);fill(m,'grass',9,22,6,1);fill(m,'grass',17,22,2,1);
 fill(m,'grass',8,23,4,4);                 // playground lawn
 fill(m,'grass',12,22,7,5);fill(m,'path',15,22,2,5);fill(m,'path',12,24,7,1); // botanical cross
 fill(m,'stone',1,27,29,1);                // calle baja
 fill(m,'darkGrass',0,28,26,2);fill(m,'darkGrass',0,23,2,5);
 for(let y=22;y<=27;y++)set(m,29,y,'stone');
 fill(m,'stone',35,16,4,12);fill(m,'grass',37,16,2,6);
 // Retaining wall and its stairs.
 for(const c of WALL_CELLS){const [x,y]=c.split(',').map(Number);set(m,x,y,'cliff');}
 for(const [x,y] of PLAZA_STAIRS)set(m,x,y,'stair');
 // Fountain basin: water tiles under the plaza-art fountain.
 const f=PLAZA_FOUNTAIN;
 for(const u of [-1,0,1])set(m,f.x+u,f.y,'water');
 // Alleys up to the Barrio Alto stairs keep their own paving.
 for(let y=6;y<=10;y++)for(let x=16;x<=20;x++)set(m,x,y,'stone');
 for(let y=5;y<=10;y++)for(let x=28;x<=32;x++)if(y>crest(x))set(m,x,y,'stone');

 // 2. Buildings with real doors.
 const objects=[...kept];
 m.objects=objects;
 for(const b of PLAZA_BUILDINGS){
  const [x,y]=b.door,[bx,by,bw,bh]=b.box;
  const o={id:m.id+'_'+b.kind+'_'+x+'_'+y,kind:b.kind,x,y,solid:true,label:b.label,action:b.action||'',
   hitbox:{x:bx,y:by,w:bw,h:bh},opts:{label:b.label,venue:b.to},plaza:b.key};
  objects.push(o);
  for(let v=by;v<by+bh;v++)for(let u=bx;u<bx+bw;u++)if(m.tiles[v]?.[u]!=='cliff'&&m.tiles[v]?.[u]!=='stair')set(m,u,v,'stone');
 }
 objects.push({id:'town_fountain_'+f.x+'_'+f.y,kind:'fountain',x:f.x,y:f.y,solid:true,hitbox:{x:f.x-1,y:f.y,w:3,h:2}});
 // The basin is two rows deep; an invisible anchor on its front row answers E.
 objects.push({id:'town_fountain_note',kind:'plaza-note',x:f.x,y:f.y+1,solid:false,label:'Fuente de la Sal',action:'notice',
  text:'El agua sale fría por cuatro caños. Las monedas del fondo son casi todas de céntimo, y alguna botella con un mensaje doblado.'});

 // 3. Market, terrace and municipal furniture.
 objects.push({id:'town_table_23_16',kind:'table',x:23,y:19,solid:true,market:true,label:'Puesto de fruta',action:'notice',text:'Naranjas, ciruelas y limones en cajas de madera. Hoy los precios están escritos con tiza amarilla.'});
 objects.push({id:'town_table_27_17',kind:'table',x:26,y:19,solid:true,label:'Puesto de verdura',action:'notice',text:'Calabacines, berenjenas y una cesta de habas. Todo viene de los huertos de la acequia.'});
 objects.push({id:'town_table_29_17',kind:'table',x:29,y:19,solid:true,label:'Puesto de loza',action:'notice',text:'Platos de borde azul y jarras con un pez pintado. La alfarera los apila por tamaños.'});
 for(const [x,y] of [[21,19],[31,19]])prop(m,'plaza-crates',x,y);
 objects.push({id:'town_stall_flores',kind:'table',x:10,y:12,solid:true,label:'Puesto de flores',action:'notice',text:'Ramos de clavellinas y cubos de lavanda. Vera deja una flor suelta para quien no tenga para un ramo.'});
 objects.push({id:'town_stall_pan',kind:'table',x:13,y:12,solid:true,label:'Puesto de pan',action:'notice',text:'Hogazas de la Casa del Limonero, todavía templadas. Lucía corta una para que se vea la miga.'});
 for(const [x,y] of [[8,14],[8,16],[10,15]])prop(m,'plaza-parasol',x,y,{opts:{tone:(x+y)%2}});
 for(const [x,y] of [[16,15],[22,15],[13,15]])objects.push({id:'town_bench_'+x+'_'+y,kind:'bench',x,y,solid:true});
 objects.push({id:'town_sign_board',kind:'sign',x:15,y:12,solid:false,action:'quests',label:'Tablón de la plaza'});
 // Planters frame the fountain; hedges and climbers soften the fronts.
 for(const [x,y] of [[17,13],[21,13],[17,17],[21,17],[2,10],[12,10],[26,10],[37,10],[25,12],[6,19],[14,19],[36,17]])prop(m,'plaza-planter',x,y);
 for(const [x,y] of [[7,8],[12,8],[16,9],[20,9],[27,8],[32,9],[1,16],[7,13],[31,14],[37,15],[8,19],[14,18]])prop(m,'plaza-climber',x,y,{solid:false});
 for(const [x,y] of [[2,12],[3,12],[4,12],[1,13],[27,12],[28,12]])prop(m,'plaza-bed',x,y);
 for(const [x,y] of [[24,12],[33,12],[34,12],[37,19],[37,21]])prop(m,'plaza-hedge',x,y);
 // Shade trees and a drinking trough break the open flanks of the square.
 for(const [x,y] of [[13,17],[26,16]])green(m,'tree',x,y,'cherry');
 for(const [x,y] of [[29,14],[10,18]])green(m,'tree',x,y,null);
 prop(m,'plaza-trough',27,14);
 // Flancos: arriates bajo el mirador oriental, jardineras frente al muro bajo y rincón de la estación.
 for(const [x,y] of [[31,12],[32,12]])prop(m,'plaza-bed',x,y);
 for(const [x,y] of [[20,22],[23,22],[26,22]])prop(m,'plaza-planter',x,y);
 for(const [x,y] of [[33,20],[30,21]])prop(m,'plaza-planter',x,y);
 prop(m,'plaza-crates',34,21);
 objects.push({id:'town_bench_32_17',kind:'bench',x:32,y:17,solid:true});
 objects.push({id:'town_bench_37_17',kind:'bench',x:37,y:17,solid:true});

 // 4. Lower street: playground, botanical garden and the statue.
 prop(m,'plaza-slide',11,24);
 prop(m,'plaza-statue',15,25,{opts:{}});
 for(const [x,y] of [[12,23],[13,23],[17,23],[18,23],[12,25],[13,25],[17,25],[18,25],[12,26],[18,26]])prop(m,'plaza-bed',x,y);
 for(const [x,y] of [[14,23],[14,25],[17,26],[13,26]])prop(m,'plaza-hedge',x,y);

 // 5. Trees: cherries at the corners, cypresses beside the stairs, olives in the verges.
 for(const [x,y] of [[5,12],[31,12],[37,13],[6,23],[19,22],[1,26]])green(m,'tree',x,y,'cherry');
 for(const [x,y] of [[6,20],[17,20],[0,6],[39,6],[38,20],[38,24]])green(m,'pine',x,y,'cypress');
 for(const [x,y] of [[0,9],[39,9],[0,18],[3,28],[10,28],[17,28],[23,28],[0,24]])green(m,'tree',x,y,null);
 for(const [x,y] of [[4,22],[2,22],[19,27],[11,27-1]])green(m,'bush',x,y,'blossom-shrub',false);
 for(const [x,y] of [[6,28],[8,28],[13,28],[15,28],[20,28],[25,28],[1,22],[3,23]])green(m,'flower',x,y,(x+y)%2?'lavender':null,false);
 // Clear any walk-blocking ground props from the door fronts and stair landings.
 const fronts=new Set(PLAZA_BUILDINGS.map(b=>b.door[0]+','+(b.door[1]+1)));
 for(const [x,y] of PLAZA_STAIRS){fronts.add(x+','+(y-1));fronts.add(x+','+(y+1));}
 m.objects=m.objects.filter(o=>o.hitbox||!fronts.has(o.x+','+o.y));

 // 6. People and landmarks return to legitimate places nearby.
 for(const o of [...npcs,...landmarks]){
  if(o.action==='landmark'||Object.isFrozen(o)){m.objects.push(o);continue;}
  Object.assign(o,nearestFree(m,o.npc==='vera'?11:o.npc==='alba'?18:o.x,o.npc==='vera'?11:o.npc==='alba'?17:o.y));
  m.objects.push(o);
 }
 m.villaPlaza=PLAZA_VERSION;
 return m;
}

const blocked=(m,x,y)=>{
 const k=m.tiles[y]?.[x];
 if(!k||['water','cliff','cliff-low','wall','void'].includes(k))return true;
 return m.objects.some(o=>o.hitbox?inBox([o.hitbox.x,o.hitbox.y,o.hitbox.w,o.hitbox.h],x,y):(o.x===x&&o.y===y&&(o.solid||o.npc||o.action)));
};
export function nearestFree(m,x,y,limit=12){
 x=Math.round(x);y=Math.round(y);
 for(let d=0;d<=limit;d++)for(let v=-d;v<=d;v++)for(const u of new Set([d-Math.abs(v),Math.abs(v)-d])){
  const a=x+u,b=y+v;
  if(a>0&&b>plazaCrest(a)&&a<W-1&&b<H-1&&!blocked(m,a,b))return {x:a,y:b};
 }
 return {x:18,y:17};
}

/** Migrate an avatar saved on the 0.31/0.32 plaza to a legitimate, walkable tile. */
export function migratePlazaPosition(x,y,walkable){
 if(walkable(x,y))return {x,y};
 for(const [to,[ox,oy]] of Object.entries(LEGACY_TOWN_DOORS)){
  // Someone saved right in front of an old door: put them in front of the same house.
  if(Math.abs(x-ox)<=1&&y>=oy&&y<=oy+2&&PLAZA_DOOR[to]){
   const [dx,dy]=PLAZA_DOOR[to];
   if(walkable(dx,dy+1))return {x:dx,y:dy+1};
  }
 }
 for(let d=1;d<=10;d++)for(let v=-d;v<=d;v++)for(const u of new Set([d-Math.abs(v),Math.abs(v)-d]))
  if(walkable(x+u,y+v))return {x:x+u,y:y+v};
 return {x:PLAZA_STOPS.plaza[0],y:PLAZA_STOPS.plaza[1]};
}

/* ---------------------------------------------------------------------------
 * Pixel art for the plaza props. Painted at native 16 px/tile resolution,
 * cached per variant, stamped at the art scale (U units per native pixel).
 */
const P={
 ink:'#302039',stone:['#514356','#806a70','#ad9088','#dac5b6','#f8e8d5'],
 wood:['#79401f','#b96a35','#eaa45b'],leaf:['#08452c','#176631','#318c26','#65b522','#a6da19','#c4ec32'],
 pink:['#bc428c','#f477be','#ffb2dc','#ffe5f5'],red:['#87321f','#c74722','#ee6736','#ff9952'],
 cream:['#f6d3a3','#ffeac6','#fff8dc'],teal:['#079ec8','#13c7db','#41e6e0'],gold:['#dca657','#f8cb72','#ffe39b'],
 shade:'#20203a55'
};
const WINTER_LEAF=['#3e4d49','#566c64','#7c8d84','#a5b2a6','#d3ddd6','#eef4ef'];
const AUTUMN_LEAF=['#5a3a22','#8a4c22','#b9692b','#d9923b','#eec05b','#f8dc86'];
const leafFor=s=>s===3?WINTER_LEAF:s===2?AUTUMN_LEAF:P.leaf;
const SEASON={spring:0,summer:1,autumn:2,winter:3};
const cache=new Map();
function canvas(w,h){
 if(typeof OffscreenCanvas==='function')return new OffscreenCanvas(w,h);
 if(typeof document!=='undefined'){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
 return null;
}
function painter(g){
 const r=(c,x,y,w=1,h=1)=>{if(w>0&&h>0){g.fillStyle=c;g.fillRect(x|0,y|0,w,h);}};
 const blob=(c,cx,cy,rx,ry)=>{for(let y=-ry;y<=ry;y++){const w=Math.round(rx*Math.sqrt(Math.max(0,1-(y/(ry+.5))**2)));r(c,cx-w,cy+y,w*2+1,1);}};
 return {r,blob};
}
// Each plate: [width,height,anchorX,anchorY] in native px; anchor = tile top-left.
const PLATES={
 'plaza-planter':[20,20,2,6],'plaza-hedge':[18,20,1,6],'plaza-bed':[18,18,1,4],'plaza-climber':[20,40,2,26],
 'plaza-statue':[34,64,8,47],'plaza-slide':[32,34,8,18],'plaza-parasol':[30,36,7,20],'plaza-crates':[20,18,2,4],
 'plaza-railing':[18,14,1,4],'plaza-trough':[36,22,2,8]
};
function paintProp(kind,s,v){
 const [w,h,ax,ay]=PLATES[kind],c=canvas(w,h);if(!c)return null;
 const {r,blob}=painter(c.getContext('2d')),L=leafFor(s),S=P.stone,ox=ax,oy=ay;
 const R=(col,x,y,ww,hh)=>r(col,ox+x,oy+y,ww,hh),B=(col,x,y,a,b)=>blob(col,ox+x,oy+y,a,b);
 const flowers=(x,y,n,cols)=>{for(let i=0;i<n;i++){const hx=hash(i,v,x),u=x+hx%13,q=y-(hx>>>6)%5;R(cols[hx%cols.length],u,q,2,2);R(P.cream[2],u,q,1,1);}};
 if(kind==='plaza-planter'){
  R(P.shade,0,13,17,3);
  R(S[1],0,6,16,8);R(S[3],1,6,14,2);R(S[2],1,8,14,5);R(S[0],0,13,16,1);
  for(let x=2;x<15;x+=4)R(S[1],x,9,1,4);
  B(L[1],8,4,7,3);B(L[2],7,3,6,2);B(L[3],6,2,4,1);
  if(s!==3)flowers(2,4,9,v%2?[P.red[2],P.red[3],P.pink[1]]:[P.pink[1],P.pink[2],P.red[3]]);
  else{R('#eef4ef',3,1,10,2);}
 }else if(kind==='plaza-hedge'){
  R(P.shade,0,12,17,3);
  R(L[0],0,0,16,13);R(L[1],1,1,14,11);R(L[2],2,1,12,6);R(L[3],3,1,9,3);R(L[4],4,1,4,1);
  for(let i=0;i<14;i++){const n=hash(i,v,7);R(i%3?L[3]:L[0],1+n%14,2+(n>>>5)%9,2,1);}
  if(s===3)R('#eef4ef',1,0,14,2);
 }else if(kind==='plaza-bed'){
  R('#6b4b3a',0,2,16,10);R('#8a6447',1,3,14,8);R(S[2],0,11,16,2);R(S[3],0,11,16,1);
  for(let i=0;i<10;i++){const n=hash(i,v,3),x=1+n%13,y=3+(n>>>4)%6;R(L[1],x,y,3,3);R(L[3],x,y,2,1);}
  if(s!==3){const cols=[[P.red[3],P.gold[1],P.pink[1]],[P.pink[2],'#c39cca',P.cream[2]],['#9371ab',P.gold[2],P.red[2]]][v%3];flowers(1,9,10,cols);}
 }else if(kind==='plaza-climber'){
  R('#5b3b2e',8,10,2,16);R('#79401f',9,12,1,12);
  for(const [x,y,a,b] of [[9,4,7,5],[5,11,5,4],[13,12,4,4],[8,18,6,4],[4,20,3,3]]){B(L[1],x,y,a,b);B(L[2],x-1,y-1,a-2,b-1);}
  if(s!==3)for(let i=0;i<28;i++){const n=hash(i,v,11),x=2+n%15,y=1+(n>>>5)%22;R(i%4?P.pink[1]:P.pink[0],x,y,2,2);if(i%5===0)R(P.pink[3],x,y,1,1);}
  else for(let i=0;i<8;i++){const n=hash(i,v,4);R('#d3ddd6',2+n%14,2+(n>>>5)%20,2,1);}
 }else if(kind==='plaza-statue'){
  // Monumento a la escala de la plaza: escalón, pedestal con cornisa y figura de bronce de 1,5 personas.
  R(P.shade,-8,13,33,4);
  R(S[0],-8,4,32,10);R(S[2],-7,4,30,8);R(S[3],-7,4,30,2);R(S[1],-6,10,28,1);
  R(S[1],-3,-12,22,17);R(S[3],-2,-12,20,2);R(S[2],-2,-10,20,14);R(S[0],-3,4,22,1);R(S[0],15,-10,4,14);
  R('#7d7f86',-4,-15,24,3);R(S[3],-4,-15,24,1);
  R('#f8cb72',4,-6,8,3);R('#b58a3a',4,-4,8,1);
  const b=['#3f5b55','#5f8a7b','#8fb9a3','#c8e0c4'];
  R(b[0],3,-33,11,19);R(b[1],4,-32,9,18);R(b[2],4,-31,3,15);R(b[0],8,-27,1,11);R(b[0],2,-17,13,2);
  R(b[0],5,-40,7,7);R(b[1],6,-40,5,6);R(b[3],6,-39,2,2);R(b[0],4,-37,2,6);
  R(b[0],2,-31,2,7);R(b[0],12,-31,4,3);R(b[1],12,-31,3,1);
  R(b[0],16,-47,2,36);R(b[2],16,-47,1,12);R(b[0],15,-15,4,5);R(b[1],16,-14,2,3);
  R(b[3],5,-33,2,1);R(b[3],13,-44,1,4);
 }else if(kind==='plaza-slide'){
  R(P.shade,-6,14,30,4);
  // Ladder on the left, platform, red chute descending to the right.
  for(const x of [-4,2]){R(P.wood[0],x,-14,2,28);R(P.wood[2],x,-14,1,28);}
  for(let y=-10;y<12;y+=4){R(P.wood[1],-3,y,6,1);}
  R(P.wood[0],-5,-16,12,3);R(P.wood[2],-5,-16,12,1);
  R(P.teal[0],-4,-22,2,6);R(P.teal[0],4,-22,2,6);R(P.red[2],-5,-24,12,3);R(P.red[3],-5,-24,12,1);
  for(let i=0;i<16;i++){R(P.red[0],6+i,-13+i,4,3);R(P.red[2],6+i,-13+i,4,1);R(P.red[3],7+i,-13+i,1,1);}
  R(P.red[0],21,2,4,2);R(P.gold[1],20,6,4,1);
 }else if(kind==='plaza-parasol'){
  R(P.shade,-4,12,24,4);
  const t=v%2?[P.gold[0],P.gold[2]]:[P.teal[0],P.cream[2]];
  // Table, two chairs, a parasol on a pole.
  R(P.wood[0],2,6,12,2);R(P.wood[2],2,6,12,1);R(P.wood[0],7,8,2,6);R(P.wood[0],4,13,8,1);
  for(const x of [-3,15]){R(P.wood[0],x,7,4,7);R(P.wood[1],x,7,4,2);R(P.wood[0],x,13,1,2);R(P.wood[0],x+3,13,1,2);}
  R(P.ink,7,-14,2,20);
  for(let y=0;y<7;y++){const half=4+y*2;for(let x=-half;x<half;x+=4)R(((x+half)/4|0)%2?t[0]:t[1],8+x,-20+y,4,1);}
  R(P.ink,-6,-13,28,1);R(t[0],-5,-14,26,1);
  R(P.cream[2],4,5,2,1);R('#3d6b39',10,4,2,2);R(P.red[2],5,4,1,1);
 }else if(kind==='plaza-crates'){
  R(P.shade,0,10,17,3);
  for(const [x,y,c] of [[0,4,P.gold[2]],[8,4,P.red[3]],[3,-2,'#a6da19']]){
   R(P.wood[0],x,y,8,7);R(P.wood[1],x+1,y+1,6,5);R(P.wood[2],x,y,8,1);
   for(let i=0;i<5;i++)R(i%2?c:P.cream[2],x+1+i,y-1+(i%2),2,2);
  }
 }else if(kind==='plaza-trough'){
  R(P.shade,-1,10,34,4);
  R(S[0],0,0,32,11);R(S[2],1,0,30,3);R(S[3],1,0,30,1);R(S[1],1,3,30,7);
  R('#0067a4',3,1,26,2);R(P.teal[1],4,1,20,1);R(P.cream[2],8,1,3,1);
  for(let x=4;x<30;x+=7)R(S[0],x,4,1,6);
  R(S[1],13,-6,6,7);R(S[3],13,-6,6,1);R('#c38a3d',15,-3,2,3);R(P.teal[2],15,0,1,1);
  if(s!==3){R(L[2],0,8,3,3);R(L[3],29,8,3,2);}
 }else if(kind==='plaza-railing'){
  R(S[0],0,8,16,2);
  for(let x=1;x<16;x+=3){R(P.ink,x,-1,1,9);R('#6b6070',x,0,1,3);}
  R(P.ink,0,-2,16,2);R('#8f8496',0,-2,16,1);
 }
 return c;
}
export function drawPlazaProp(g,kind,x,y,o={}){
 if(kind==='plaza-note')return true;
 if(!Object.hasOwn(PLATES,kind))return false;
 const s=typeof o.season==='number'?o.season:SEASON[o.season]??0,v=Math.abs(o.seed|0)%6;
 const key=kind+'/'+s+'/'+v;
 if(!cache.has(key))cache.set(key,paintProp(kind,s,v));
 const c=cache.get(key);if(!c)return true;
 const [w,h,ax,ay]=PLATES[kind],smooth=g.imageSmoothingEnabled;
 g.imageSmoothingEnabled=false;
 g.drawImage(c,x-ax*U,y-ay*U,w*U,h*U);
 g.imageSmoothingEnabled=smooth;
 return true;
}

export const isPlazaStair=(map,x,y)=>map==='town'&&PLAZA_STAIRS.some(([u,v])=>u===x&&v===y);
/** Stone flight cut through the retaining wall: treads, risers, side cheeks. */
export function paintPlazaStair(p,x,y,land,season){
 const S=P.stone,left=land(x-1,y)!=='stair',right=land(x+1,y)!=='stair';
 // Four deep treads: bright nosing, lit tread, cool riser in shadow.
 for(let j=0;j<4;j++){
  const v=j*4;
  p(S[4],0,v,16,1);p(S[3],0,v+1,16,1);p('#9a8486',0,v+2,16,1);p(S[0],0,v+3,16,1);
  if(hash(x,y,j)%3===0)p(S[2],1+hash(x,j,y)%11,v+1,4,1);
 }
 // Side cheeks with an iron handrail post: the flight reads at any zoom.
 for(const [on,u] of [[left,0],[right,13]])if(on){
  p(S[0],u,-3,3,19);p(S[2],u+1,-3,1,19);p(S[4],u,-3,3,1);
  p(P.ink,u+1,-9,1,7);p('#6b6070',u+1,-9,1,2);
 }
 if(left&&right)p(P.ink,1,-9,14,1);
 else if(left)p(P.ink,1,-9,16,1);
 else if(right)p(P.ink,0,-9,15,1);
 if(season!==3&&hash(x,y,77)%3===0)p('#5b8a3a',left?3:11,14,2,1);
}
/** Dressed retaining wall for the plaza (replaces the rough ledge in town). */
export const isPlazaWall=(map,x,y)=>map==='town'&&WALL_CELLS.has(x+','+y);
export function paintPlazaWall(p,x,y,season){
 // p(color,u,v,w,h) paints native pixels relative to the tile's top-left.
 const S=P.stone,moss=season===3?'#d7e2dc':season===2?'#a1763a':'#5b8a3a';
 p(S[0],0,0,16,16);
 p(S[4],0,0,16,1);p(S[3],0,1,16,2);p(S[1],0,3,16,1);       // coping
 for(let row=0;row<3;row++){
  const v=4+row*4,shift=(row%2)*5+(x%2)*3;
  for(let u=-shift;u<16;u+=8){
   const n=hash(x*8+u,row,y),tone=S[1+n%3];
   const a=Math.max(0,u+1),b=Math.min(16,u+8);
   if(b>a){p(tone,a,v,b-a,3);p(S[3+((n>>>4)%2)],a,v,Math.min(3,b-a),1);}
  }
 }
 p(S[0],0,15,16,1);
 for(let i=0;i<3;i++){const n=hash(x,y,i+9);if(n%3===0)p(moss,1+n%13,13+(n>>>6)%2,2+(n>>>9)%3,1);}
 if(hash(x,y,31)%5===0&&season!==3){p('#318c26',6,9,2,2);p(P.pink[1],7,8,1,1);}
}
