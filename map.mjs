
/** Hand-authored 40×30 tile districts for Valle del Alisio. Positions are tile coordinates. */
export {TILE_PIXELS as GROUND_SIZE} from './pixel-grid.mjs';
export const SPAWN=Object.freeze({map:'farm',x:17,y:9});
export const BRIDGE=Object.freeze({map:'river',x:19,y:15,cost:{wood:18,stone:10}});
const W=40,H=30;
function map(id,name,spawn={x:20,y:15}){
 return {id,name,w:W,h:H,tiles:Array.from({length:H},()=>Array(W).fill('grass')),objects:[],exits:[],spawn};
}
function rect(m,k,x,y,w,h){
 for(let v=Math.max(0,y);v<Math.min(H,y+h);v++)
  for(let u=Math.max(0,x);u<Math.min(W,x+w);u++)m.tiles[v][u]=k;
}
function ellipse(m,k,cx,cy,rx,ry){
 for(let y=Math.max(0,cy-ry);y<=Math.min(H-1,cy+ry);y++)
 for(let x=Math.max(0,cx-rx);x<=Math.min(W-1,cx+rx);x++)
 if(((x-cx)/rx)**2+((y-cy)/ry)**2<=1)m.tiles[y][x]=k;
}
function path(m,points,width=2,k='path'){
 for(let i=1;i<points.length;i++){
  const [a,b]=points[i-1],[x,y]=points[i];
  const n=Math.max(Math.abs(x-a),Math.abs(y-b),1);
  for(let j=0;j<=n;j++){
   const u=Math.round(a+(x-a)*j/n),v=Math.round(b+(y-b)*j/n);
   rect(m,k,u-Math.floor((width-1)/2),v-Math.floor((width-1)/2),width,width);
  }
 }
}
function obj(m,kind,x,y,o={}){
 m.objects.push({id:o.id||m.id+'_'+kind+'_'+x+'_'+y,kind,x,y,...o});
}
function building(m,kind,x,y,width=3,depth=2,label='',action=''){
 obj(m,kind,x,y,{solid:true,label,action,hitbox:{x:x-Math.floor(width/2),y:y-depth+1,w:width,h:depth},opts:{label}});
}
function actor(m,npc,x,y,label){
 obj(m,'npc',x,y,{id:npc,npc,action:'talk',label});
}
function spot(m,x,y,id,label){
 const kind=id==='lake'?'fishBank':id==='sea'&&y>=23?'fishRock':'fishDock';
 const facing=m.id==='river'&&x>=24?'left':m.id==='beach'&&kind==='fishDock'?'up':'right';
 obj(m,kind,x,y,{id:'fish_'+id,spot:id,label,opts:{facing}});
}
function connect(m,x,y,to,tx,ty,label){
 const e={id:m.id+'_'+to,x,y,to,tx,ty,label,action:'travel'};
 m.exits.push(e);obj(m,'portal',x,y,e);
}
function scatter(m,kind,coords,solid=false){
 for(const [x,y,size] of coords)obj(m,kind,x,y,{solid,opts:{seed:x*187+y*19,size:size||1}});
}
function hedge(m){
 rect(m,'darkGrass',0,0,W,2);rect(m,'darkGrass',0,H-2,W,2);
 rect(m,'darkGrass',0,1,2,H-2);rect(m,'darkGrass',W-2,1,2,H-2);
}
function woods(m,n,seed,allow){
 for(let i=0;i<n;i++){
  const x=2+((i*73+seed*3)%36),y=2+((i*47+seed*7+Math.floor(i/9)*3)%26);
  if(!allow(x,y)||m.tiles[y][x]!=='grass'||m.objects.some(o=>o.x===x&&o.y===y))continue;
  const kind=i%8===0?'pine':i%4===0?'tree':i%3===0?'bush':'flower';
  obj(m,kind,x,y,{solid:kind==='pine'||kind==='tree',opts:{seed:i+seed,size:i%11===0?1.18:1}});
 }
}
const farm=map('farm','Finca del Alisio',{x:17,y:9});hedge(farm);
// Courtyard between stone and wood: the clear opens diagonally toward the south-west.
ellipse(farm,'darkGrass',4,15,7,13);ellipse(farm,'darkGrass',7,26,10,5);
ellipse(farm,'darkGrass',33,6,9,7);ellipse(farm,'darkGrass',35,26,8,7);
ellipse(farm,'darkGrass',26,5,6,5);ellipse(farm,'grass',15,11,13,8);
ellipse(farm,'grass',17,20,12,8);ellipse(farm,'grass',27,18,8,8);
ellipse(farm,'sand',17,7,6,3);ellipse(farm,'stone',17,7,4,2);
path(farm,[[17,7],[17,8],[17,9],[20,9],[23,9],[26,10],[30,11],[39,11]],2);
path(farm,[[28,11],[29,14],[29,17],[28,20],[27,23],[27,25],[26,27],[26,29]],2);
path(farm,[[17,9],[15,9],[12,8],[9,8],[6,9],[4,9]],1);
ellipse(farm,'sand',33,21,5,4);ellipse(farm,'water',33,21,4,3);
building(farm,'farmhouse',17,6,3,2,'Entrar en casa','home');
farm.objects.at(-1).id='farm_farmhouse_9_6';
obj(farm,'chest',15,8,{action:'shipping',id:'shipping',label:'Cajón de envíos'});
obj(farm,'sign',19,9,{action:'quests',id:'farm_sign_6_9',label:'Tablón de encargos'});
for(const x of [11,12,13,21,22,23])obj(farm,'fence',x,7,{opts:{seed:x*21}});
for(const y of [11,12,15,16,19,20])obj(farm,'fence',5,y,{opts:{dir:'down'}});
const farmSigns=[
 {id:'farm-sign-yard',x:12,y:9,label:'Patio y molino',notice:'Al norte quedan la casa, el pozo y el molino. Las tierras de labor se abren al sur.'},
 {id:'farm-sign-town',x:30,y:10,label:'Villa de la Sal →',notice:'Sigue el camino hacia levante para llegar a la plaza de la Villa de la Sal.'},
 {id:'farm-sign-river',x:25,y:25,label:'↓ Ribera de los Álamos',notice:'La senda baja hacia el río. Rodea el estanque por el lado del sendero.'}
];
for(const {x,y,id,label,notice} of farmSigns)obj(farm,'sign',x,y,{id,label,notice,action:'notice',opts:{signpost:true}});
// Wild trunks are pale oak and dark stone pine; orchard fruit is never placed by the map.
const grove=[['tree',3,5],['pine',5,4],['tree',8,3],['pine',12,3],['tree',10,5],['tree',4,11],['pine',3,13],['tree',4,16],['tree',3,18],['pine',5,20],['tree',4,22],['pine',3,25],['tree',6,26],['pine',8,27],['tree',10,25],['tree',12,27],['pine',15,27],['tree',19,27],['tree',22,26],['pine',22,23],['tree',24,23],['tree',27,21],['pine',35,25],['tree',37,24],['tree',37,18],['pine',36,15],['tree',34,16],['pine',33,8],['tree',34,6],['pine',36,5],['tree',32,3],['pine',29,5],['tree',30,7],['tree',26,7],['pine',26,3],['tree',23,3],['tree',20,3]];
for(const [kind,x,y] of grove)obj(farm,kind,x,y,{solid:true,opts:{seed:x*41+y*103,wildTree:true,fruit:false,scale:1+(x%3)*.07}});
for(const [x,y,size] of [[4,7,1.3],[3,15,1.4],[5,23,1.6],[7,26,1.4],[13,26,1.45],[22,25,1.65],[25,23,1.40],[36,25,1.45],[37,16,1.3],[33,7,1.6],[30,4,1.5],[27,6,1.5],[12,4,1.35]]){
 obj(farm,'rock',x,y,{solid:true,opts:{seed:x*21+y*37,size,resource:'rock'}});
}
scatter(farm,'bench',[[30,19],[30,20]]);
connect(farm,39,11,'town',1,12,'Villa de la Sal');
connect(farm,26,29,'river',10,1,'Ribera de los Álamos');

const town=map('town','Villa de la Sal',{x:4,y:12});hedge(town);
ellipse(town,'darkGrass',11,4,7,4);ellipse(town,'darkGrass',31,24,7,5);
path(town,[[0,12],[12,12],[19,12],[19,2],[28,0]],2);
path(town,[[19,12],[27,12],[33,13],[39,13]],2);
path(town,[[19,12],[19,19],[20,24],[20,29]],2);
rect(town,'stone',12,9,13,10);
rect(town,'sand',13,10,11,8);
rect(town,'stone',16,12,5,3);
ellipse(town,'water',18,13,1,1);
obj(town,'fountain',18,13);
for(const [x,y,label] of [[7,9,'Casa del limonero'],[29,11,'Casa de Alba'],[33,12,'Casa de la Loma'],[10,20,'Casa del Mirador'],[26,21,'Casa del Patio']])building(town,'farmhouse',x,y,3,2,label);
building(town,'shop',14,8,3,2,'La Alacena • Comprar','shop');
building(town,'shop',23,8,3,2,'Herrería • Herramientas y minerales','upgrade');
obj(town,'sign',13,11,{action:'quests',label:'Tablón de la plaza'});
actor(town,'vera',14,10,'Vera');
actor(town,'maia',23,10,'Maia');
actor(town,'elio',21,16,'Elio');
scatter(town,'bench',[[15,13],[21,13],[9,17],[23,15]]);
scatter(town,'flower',[[11,11],[12,10],[15,10],[15,16],[19,16],[21,11],[23,11],[24,13],[24,15],[22,17],[23,17],[9,16],[10,14],[10,18],[29,14],[28,17],[5,12],[6,12]]);
scatter(town,'tree',[[3,8],[7,7],[9,9],[26,8],[29,8],[31,10],[3,20],[8,22],[27,23],[34,18],[32,8],[34,8]],true);
scatter(town,'bush',[[8,9],[13,9],[15,9],[22,9],[24,9],[27,12],[30,11],[34,12],[28,20]]);
woods(town,120,7,(x,y)=>y<6||y>24||x>33&&y>16||x<8&&y>16);
connect(town,0,12,'farm',38,11,'Finca del Alisio');
connect(town,39,13,'ridge',1,13,'Senda de la cantera');

const river=map('river','Ribera de los Álamos',{x:10,y:1});hedge(river);
for(let y=0;y<H;y++){
 let a=y>=10&&y<=20?20:19+(y%9>4?1:0);
 rect(river,'sand',a-2,y,9,1);
 rect(river,'water',a,y,5,1);
}
ellipse(river,'darkGrass',8,8,7,5);ellipse(river,'darkGrass',12,23,7,5);
ellipse(river,'darkGrass',32,5,7,4);ellipse(river,'darkGrass',32,24,5,4);
path(river,[[10,0],[10,6],[12,9],[11,15],[19,15]],2);
path(river,[[4,0],[4,6],[7,10],[11,15],[11,21],[8,26]],2);
path(river,[[24,15],[29,15],[36,17],[39,17]],1);
rect(river,'water',20,10,4,11);rect(river,'sand',24,10,1,11);
rect(river,'path',19,15,1,1);rect(river,'path',24,15,1,1);
obj(river,'bridgeRepair',19,15,{action:'repair',label:'Puente de madera',opts:{facing:'right'}});
obj(river,'bridgeRepair',24,15,{action:'repair',label:'Puente de madera',opts:{facing:'left'}});
spot(river,18,8,'river','Pescar en la ribera');
spot(river,18,21,'river','Pescar desde el embarcadero');
spot(river,25,11,'river','Pescar en la orilla este');
actor(river,'nil',16,18,'Nil');
scatter(river,'bench',[[16,7],[16,20],[29,13]]);
scatter(river,'tree',[[15,6],[11,5],[13,8],[9,9],[6,10],[14,11],[12,18],[15,20],[16,23],[12,24],[6,25],[29,15],[30,17],[35,14],[35,21]],true);
scatter(river,'pine',[[6,8],[4,12],[9,20],[6,21],[16,26],[28,5],[35,8]],true);
scatter(river,'flower',[[11,11],[12,14],[14,12],[8,16],[10,19],[13,25],[15,17],[15,18],[20,26],[30,14],[33,18],[35,15]]);
woods(river,130,13,(x,y)=>x<3||x>27&&y<12||x<8&&y>18||x>27&&y>=22);
connect(river,10,0,'farm',26,28,'Finca del Alisio');
connect(river,39,17,'beach',1,16,'Playa de los Veleros');

const ridge=map('ridge','Sierra Bermeja',{x:8,y:27});hedge(ridge);
ellipse(ridge,'darkGrass',16,9,13,8);ellipse(ridge,'darkGrass',29,17,9,8);
ellipse(ridge,'stone',27,7,9,6);ellipse(ridge,'stone',14,10,5,3);
path(ridge,[[8,29],[8,24],[11,18],[15,15],[21,13],[24,9],[27,8]],2);
path(ridge,[[0,13],[7,13],[11,15],[15,15],[21,13]],2);
rect(ridge,'stone',26,7,4,3);
obj(ridge,'portal',28,8,{action:'mine',id:'mine',label:'Mina Bermeja'});
obj(ridge,'sign',27,10,{action:'mine',label:'Entrada a la mina'});
actor(ridge,'maia',23,13,'Maia');
scatter(ridge,'rock',[[25,5],[26,5],[27,5],[28,5],[29,5],[30,5],[31,5],[24,6],[28,6],[30,6],[31,6],[32,6],[25,7],[30,7],[31,7],[17,12],[20,10],[24,13],[32,13],[27,18],[33,19]],true);
scatter(ridge,'ore',[[26,6],[30,8],[19,12],[21,8],[12,9]]);
scatter(ridge,'pine',[[3,10],[6,10],[9,12],[16,12],[18,10],[22,10],[15,17],[18,17],[22,18],[17,21],[8,21],[5,21],[10,26],[6,26],[29,10],[32,8]],true);
scatter(ridge,'flower',[[8,14],[14,14],[14,18],[17,15],[20,13],[21,15],[26,11],[24,10],[21,12],[26,8]]);
woods(ridge,160,29,(x,y)=>x<12&&y<11||x>24&&y>13||y>22&&x>11||x>23&&y<4);
connect(ridge,8,29,'town',28,1,'Villa de la Sal');
connect(ridge,0,13,'town',38,13,'Villa de la Sal');

const beach=map('beach','Playa de los Veleros',{x:2,y:16});hedge(beach);
for(let y=0;y<H;y++){
 const coast=23+Math.round(Math.cos(y*.19)*4);
 rect(beach,'sand',coast-7,y,10,1);rect(beach,'water',coast,y,40-coast,1);
}
path(beach,[[0,16],[8,16],[13,18],[16,17],[20,16]],2);
path(beach,[[19,16],[28,16]],1,'bridge');
rect(beach,'bridge',28,15,1,3);
spot(beach,28,17,'sea','Pescar en el mar');
spot(beach,18,23,'sea','Pescar desde las rocas');
scatter(beach,'flower',[[4,14],[5,16],[9,14],[11,13],[9,21],[12,21],[10,25],[19,8],[17,25],[20,26],[18,5]]);
scatter(beach,'rock',[[18,22],[19,22],[16,24],[21,20],[21,6],[22,6]],true);
scatter(beach,'tree',[[8,13],[13,14],[10,19],[14,22],[15,12],[14,8],[5,23]],true);
scatter(beach,'bench',[[15,17],[14,17],[18,19]]);
obj(beach,'sign',15,15,{label:'Paseo de los Veleros'});
woods(beach,92,17,(x,y)=>x<13&&y<11||x<10&&y>19);
connect(beach,0,16,'river',38,17,'Ribera de los Álamos');

const house=map('house','Casa del Alisio',{x:20,y:17})
rect(house,'void',0,0,40,30)
rect(house,'wall',13,9,15,3)
rect(house,'woodFloor',13,12,15,7)
obj(house,'bed',15,13,{action:'sleep',label:'Dormir y obras',solid:true})
obj(house,'chest',18,12,{action:'chest',label:'Cofre de casa',solid:true})
obj(house,'table',24,13,{action:'craft',label:'Banco de trabajo',solid:true})
for(const x of [23,25])obj(house,'bench',x,14)
for(const x of [13,27])obj(house,'flower',x,12)
connect(house,20,18,'farm',17,7,'Salir a la finca')
building(farm,'mill',21,6,3,2,'Molino del Alisio','mill')
export const MAPS=Object.freeze({farm,town,river,ridge,beach,house})
actor(town,'alba',11,17,'Alba');
actor(river,'bruna',10,13,'Bruna');
actor(beach,'simon',15,16,'Simón');
const homes=[]
for(const m of Object.values(MAPS))for(const o of m.objects.filter(o=>o.npc))homes.push({o,m,x:o.x,y:o.y})
export function schedule(minute){
 const late=minute>=840
 for(const {o,m,x,y} of homes){
  o.away=o.npc==='maia'&&((m===town)===late)
  const dest={vera:[16,16],elio:[18,10],nil:[17,21],alba:[24,18],bruna:[14,17],simon:[24,16]}[o.npc]
  ;[o.x,o.y]=late&&dest?dest:[x,y]
 }
}
export const getMap=id=>MAPS[id]||farm;
function resolve(map){return typeof map==='string'?getMap(map):map||farm;}
export function groundAt(map,x,y,state){
 const m=resolve(map);
 if(m.id==='river'&&y===15&&x>=20&&x<=23&&state?.bridge)return 'bridge';
 return m.tiles[y]?.[x]||'darkGrass';
}
export function canWalk(map,x,y,state){
 const m=resolve(map);
 if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||x>=m.w||y<0||y>=m.h)return false;
 const k=groundAt(m,x,y,state);
 return k!=='void'&&k!=='wall'&&k!=='water'&&k!=='mineWall'&&k!=='cliff'&&k!=='cliff-low'&&!m.objects.some(o=>o.solid&&(o.hitbox?(x>=o.hitbox.x&&x<o.hitbox.x+o.hitbox.w&&y>=o.hitbox.y&&y<o.hitbox.y+o.hitbox.h):(x===o.x&&y===o.y)));
}
export function interactAt(map,x,y){
 const m=resolve(map);
 return m.objects.find(o=>!o.away&&o.action&&o.x===x&&o.y===y)||null;
}
export function exitAt(map,x,y){
 return resolve(map).exits.find(o=>o.x===x&&o.y===y)||null;
}

spot(farm,30,19,'lake','Pescar en el estanque');


// Landscape composition, separate from the playable routes and crop grid.
const cropBox=(x,y)=>x>=6&&x<=21&&y>=10&&y<=20;
const natural=(m,x,y)=>m.tiles[y]?.[x]==='grass'||m.tiles[y]?.[x]==='darkGrass';
function patch(m,kind,cx,cy,rx,ry,filter=()=>true){
 for(let y=Math.max(1,cy-ry);y<=Math.min(H-2,cy+ry);y++)for(let x=Math.max(1,cx-rx);x<=Math.min(W-2,cx+rx);x++){
  if(((x-cx)/rx)**2+((y-cy)/ry)**2<=1&&natural(m,x,y)&&filter(x,y)&&!(m===farm&&cropBox(x,y)))m.tiles[y][x]=kind;
 }
}
function garden(m,kind,coords,options={}){
 for(const [x,y] of coords){
  if(x<=0||x>=W-1||y<=0||y>=H-1||m===farm&&cropBox(x,y)||m.tiles[y][x]==='water'||m.tiles[y][x]==='bridge')continue;
  if(m.objects.some(o=>o.x===x&&o.y===y||o.hitbox&&x>=o.hitbox.x&&x<o.hitbox.x+o.hitbox.w&&y>=o.hitbox.y&&y<o.hitbox.y+o.hitbox.h))continue;
  obj(m,kind,x,y,{opts:{seed:127+x*41+y*109,...options}});
 }
}
function stagger(m,cx,cy,points){
 for(const [kind,x,y,extra] of points)garden(m,kind,[[cx+x,cy+y]],extra);
}
const flowerBed=[['flower',-1,0],['flower',0,0],['flower',1,1],['flower',2,1],['bush',2,-1],['flower',3,0],['weeds',-2,0]];
const wildBank=[['weeds',-1,0],['weeds',0,-1],['flower',0,0],['bush',1,-1],['flower',1,1],['flower',2,0]];
// Southwest scrub and orchard-clearing glades, separate from planted trees and crop state.
const allFarmPlots=(x,y)=>(x>=6&&x<=21&&y>=10&&y<=24)||(x>=22&&x<=26&&y>=13&&y<=20);
function farmEdge(kind,cx,cy,rx,ry){
 for(let y=Math.max(1,cy-ry);y<=Math.min(H-2,cy+ry);y++)for(let x=Math.max(1,cx-rx);x<=Math.min(W-2,cx+rx);x++){
  if(((x-cx)/rx)**2+((y-cy)/ry)**2<=1&&natural(farm,x,y)&&!allFarmPlots(x,y))farm.tiles[y][x]=kind;
 }
}
farmEdge('darkGrass',3,17,3,7);farmEdge('darkGrass',9,27,6,2);farmEdge('darkGrass',25,24,3,4);
farmEdge('darkGrass',33,7,6,3);farmEdge('darkGrass',37,22,3,4);
farmEdge('stone',24,8,3,2);farmEdge('sand',27,19,2,2);
const farmPaint=(kind,coords)=>{
 garden(farm,kind,coords.filter(([x,y])=>!allFarmPlots(x,y)));
};
farmPaint('wood',[[10,7],[11,8],[9,6],[24,7],[25,7]]);
farmPaint('barrel',[[12,8],[22,8],[23,8],[30,18],[36,24]]);
farmPaint('table',[[20,8],[31,19]]);
farmPaint('bench',[[21,8],[30,18]]);
farmPaint('pot',[[15,7],[19,7],[24,6],[27,9],[29,19]]);
farmPaint('bush',[[8,7],[10,6],[11,6],[5,8],[6,7],[4,12],[4,14],[4,18],[5,21],[4,24],[7,25],[9,25],[11,27],[17,26],[20,26],[22,24],[23,22],[25,22],[25,24],[27,22],[30,22],[31,25],[35,24],[36,20],[35,16],[32,16],[31,8],[33,6],[28,7],[26,8],[22,7]]);
farmPaint('flower',[[7,7],[8,8],[9,7],[11,9],[12,7],[13,8],[14,8],[16,7],[19,8],[20,7],[22,9],[25,9],[26,9],[28,10],[29,12],[31,12],[32,12],[35,12],[4,10],[4,13],[3,14],[4,17],[4,19],[4,21],[5,24],[6,25],[7,25],[8,25],[11,26],[14,25],[18,26],[20,25],[22,22],[24,22],[25,21],[27,24],[28,23],[30,23],[31,25],[34,23],[36,23],[32,17],[33,17],[34,18],[34,9],[32,10]]);
farmPaint('weeds',[[3,12],[2,14],[3,16],[3,17],[2,20],[4,20],[3,22],[5,22],[6,26],[8,26],[10,26],[11,25],[12,25],[16,25],[17,25],[19,25],[21,25],[22,21],[23,21],[23,23],[24,24],[26,22],[27,22],[27,26],[28,18],[28,19],[29,23],[31,23],[31,24],[35,23],[36,22],[36,17],[34,19],[32,18],[32,7],[31,6],[34,8],[35,7],[33,4],[32,3],[28,4],[27,5]]);

// Town: broad calçada, flowered fountain perimeter, plaza market and shaded cafe.
patch(town,'stone',8,11,3,3);patch(town,'stone',30,14,4,3);
patch(town,'grass',25,20,5,2);patch(town,'stone',26,19,3,2);
rect(town,'stone',14,12,2,4);rect(town,'stone',21,12,2,4);rect(town,'stone',17,15,3,2);
garden(town,'tree',[[12,8],[20,8],[25,11],[26,15],[12,15],[10,17],[31,17],[30,18],[24,22],[22,20],[15,20]],{fruit:true});
garden(town,'flower',[[13,9],[14,9],[15,9],[16,10],[17,11],[19,11],[20,11],[23,9],[22,11],[23,13],[22,15],[20,16],[17,16],[16,15],[15,14],[14,14],[13,15],[12,16],[15,17],[18,18],[21,18],[23,18],[26,16],[30,15],[32,15],[8,10],[6,10]]);
garden(town,'barrel',[[12,12],[12,13],[12,17],[14,6],[14,7],[16,8],[16,9],[22,9],[24,10],[26,10],[11,18],[28,14],[29,15]]);
garden(town,'table',[[13,17],[14,17],[23,16],[24,16],[27,17],[28,17],[29,17]]);
garden(town,'bench',[[16,11],[20,15],[13,18],[14,18],[25,18],[27,18],[28,18]]);
garden(town,'bush',[[12,14],[13,16],[16,16],[19,18],[21,17],[25,12],[25,14],[23,19],[26,18],[31,13],[11,9],[9,14],[11,15]]);
// Riverside: alternating dark copses, reed islands and furnished angling spots.
patch(river,'darkGrass',14,5,4,3);patch(river,'darkGrass',7,13,5,4);patch(river,'darkGrass',13,22,6,5);
patch(river,'darkGrass',30,12,4,4);patch(river,'stone',16,8,2,2);patch(river,'stone',17,20,2,2);
patch(river,'sand',19,14,4,3);patch(river,'sand',26,15,3,4);
for(const [x,y] of [[15,8],[16,12],[13,19],[16,23],[28,10],[27,16],[29,21],[31,24],[8,25],[8,5],[15,4]])stagger(river,x,y,wildBank);
garden(river,'tree',[[15,3],[16,6],[13,9],[9,13],[3,12],[13,15],[16,16],[11,18],[10,22],[14,24],[16,27],[27,6],[35,9],[28,11],[32,13],[34,20],[33,24],[37,25]]);
garden(river,'pine',[[12,6],[6,12],[3,16],[12,19],[13,25],[5,26],[32,7],[36,22]]);
garden(river,'barrel',[[16,7],[17,8],[17,9],[17,19],[18,20],[28,16],[25,16]]);
garden(river,'bench',[[17,7],[17,22],[15,20],[28,15]]);
garden(river,'rock',[[18,6],[18,7],[18,14],[18,24],[18,25],[19,26],[25,12],[25,20],[25,24],[29,19]]);
// Red hills: outcrops and scrub pockets open onto the approach plaza.
patch(ridge,'stone',22,8,5,4);patch(ridge,'stone',31,7,4,4);patch(ridge,'stone',28,13,6,4);patch(ridge,'sand',11,15,3,2);
patch(ridge,'darkGrass',15,18,6,5);patch(ridge,'darkGrass',33,20,4,6);
for(const [x,y] of [[15,10],[15,16],[19,16],[24,16],[23,20],[29,15],[34,13],[34,23],[12,22]])stagger(ridge,x,y,wildBank);
garden(ridge,'rock',[[24,5],[23,6],[26,4],[30,4],[32,5],[32,8],[31,9],[33,9],[24,8],[34,10],[25,12],[25,13],[29,12],[30,13],[28,15],[32,13],[18,8],[17,9],[12,11],[12,14],[14,16],[13,20],[26,21],[31,24],[32,26]]);
garden(ridge,'pine',[[9,8],[11,10],[7,11],[14,10],[9,16],[11,17],[16,19],[21,19],[24,14],[31,10],[34,11],[35,15],[29,20],[26,23]]);
garden(ridge,'barrel',[[26,8],[26,9],[30,8],[30,9],[29,10]]);garden(ridge,'wood',[[23,14],[24,12],[25,8],[24,9],[32,9]]);
// Coast: separate sheltered picnic terrace from the open sand and harbour.
patch(beach,'darkGrass',12,13,4,3);patch(beach,'darkGrass',9,23,5,3);
patch(beach,'stone',14,16,3,2);patch(beach,'sand',18,18,4,4);patch(beach,'sand',20,8,5,3);
for(const [x,y] of [[10,14],[13,12],[15,19],[14,21],[11,23],[13,25],[18,10],[19,21],[20,25]])stagger(beach,x,y,wildBank);
garden(beach,'tree',[[4,11],[7,12],[10,10],[8,18],[8,21],[13,8],[13,20],[16,10]],{fruit:true});
garden(beach,'barrel',[[14,15],[17,16],[18,17],[20,17],[21,17],[27,16]]);
garden(beach,'table',[[13,17],[15,18],[16,19]]);garden(beach,'bench',[[13,18],[13,16],[16,18],[14,19]]);
garden(beach,'rock',[[17,8],[20,7],[20,9],[18,11],[23,12],[20,13],[20,20],[22,21],[20,22],[17,25],[18,26],[18,27],[19,28]]);

// Optional valley landmarks use the existing interaction radius without reserving any walkable tile.
export const LANDMARKS=Object.freeze([
 {id:'lime-well',map:'farm',x:14,y:7,label:'Pozo de Cal',description:'Un pozo de piedra clara y madera, bajo un tejadillo que da sombra entre el patio y el molino.',notice:'Por dentro, la cuerda todavía huele a cáñamo. El agua siempre está más fresca al alba.'},
 {id:'salt-pavilion',map:'town',x:17,y:17,label:'Pabellón de la Sal',description:'Un banco a la sombra, junto al extremo sur de la plaza de la Villa de la Sal.',notice:'En una esquina del banco, alguien talló el dibujo de una barca pequeña.'},
 {id:'reed-lookout',map:'river',x:19,y:13,label:'Mirador de los Juncos',description:'El embarcadero alcanza los juncos más altos. Las marcas de su baranda sirven para seguir las crecidas.',notice:'Desde estas tablas se ve cómo cambia la corriente detrás de la curva.'},
 {id:'survey-hut',map:'ridge',x:21,y:9,label:'Caseta de Agrimensura',description:'Oculta en la ladera, una caseta de mampostería guarda los primeros planos de la cantera.',notice:'Hay marcas claras en los minerales; el mapa enseña dónde la veta cambia de color.'},
 {id:'sailors-rest',map:'beach',x:17,y:14,label:'Refugio de los Veleros',description:'Una lona, cuerdas y un banco reparado con tablas de una vieja embarcación.',notice:'En la última tabla queda un mensaje: «Aquí amarramos cuando sopla el alisio».'}
].map(site=>Object.freeze({...site,kind:'landmark',action:'landmark',solid:false,opts:Object.freeze({landmark:site.id})})));
for(const landmark of LANDMARKS)MAPS[landmark.map].objects.push(landmark);
// Small compositions frame the new landmarks without adding collisions to old saves.
garden(farm,'pot',[[14,6],[16,8]]);garden(farm,'barrel',[[13,8]]);
garden(town,'pot',[[16,17],[18,17]]);garden(town,'flower',[[16,18],[17,18]]);
garden(river,'weeds',[[19,12],[19,14]]);garden(river,'barrel',[[18,13]]);
garden(ridge,'wood',[[20,9],[22,9]]);garden(ridge,'rock',[[20,8],[22,8]]);
garden(beach,'barrel',[[16,14],[18,14]]);garden(beach,'weeds',[[18,13],[17,13]]);

// Short stone approaches meet the centres of front doors. Decorations and hitboxes keep their identifiers.
export const DOOR_PATHS=Object.freeze([
 {map:'town',id:'limonero',points:[[7,12],[7,10]]},
 {map:'town',id:'alacena',points:[[14,11],[14,9]]},
 {map:'town',id:'herrería',points:[[23,11],[23,9]]},
 {map:'town',id:'archivo',points:[[27,12],[27,8]]},
 {map:'town',id:'alba',points:[[29,13],[29,12]]},
 {map:'town',id:'loma',points:[[33,14],[33,13]]},
 {map:'town',id:'mirador',points:[[19,23],[16,23],[13,22],[10,22],[10,21]]},
 {map:'town',id:'patio',points:[[20,22],[26,22]]},
 {map:'beach',id:'faro',points:[[14,16],[15,15],[16,14],[16,13],[17,13]]},
].map(o=>Object.freeze(o)));
for(const road of DOOR_PATHS){
 const m=MAPS[road.map],walk=[];
 for(let i=1;i<road.points.length;i++){
  const [ax,ay]=road.points[i-1],[bx,by]=road.points[i],steps=Math.max(Math.abs(ax-bx),Math.abs(ay-by),1);
  let prev=null;
  for(let j=0;j<=steps;j++){
   const x=Math.round(ax+(bx-ax)*j/steps),y=Math.round(ay+(by-ay)*j/steps);
   if(prev&&prev[0]!==x&&prev[1]!==y)walk.push([x,prev[1]]);
   walk.push([x,y]);prev=[x,y];
  }
 }
 const [frontX,frontY]=road.points.at(-1);
 for(const [x,y] of walk){
  if(!canWalk(m,x,y))continue;
  m.tiles[y][x]=road.map==='town'?'stone':'path';
 }
 for(const x of [frontX-1,frontX+1]){
  if(canWalk(m,x,frontY)&&groundAt(m,x,frontY)!=='water')m.tiles[frontY][x]=road.map==='town'?'stone':'path';
 }
 // A flower away from a threshold is handsome; a flower hiding an entry is not.
 const low=new Set(['bush','flower','weeds']);
 m.objects=m.objects.filter(o=>!(o.x===frontX&&o.y===frontY&&!o.solid&&!o.action&&low.has(o.kind)));
}

// Keep props and fishing signs on the dry side of the newly rounded shores.
for(const o of farm.objects){
 if(o.kind==='bench'&&o.x===30&&o.y===19){o.x=28;o.y=20;}
 else if(o.kind==='bench'&&o.x===30&&o.y===20)o.x=29;
 else if(o.action==='fish'&&o.spot==='lake'){o.x=29;o.y=18;}
 else if(o.kind==='flower'&&o.x===31&&o.y===22)o.x=30;
}
for(const o of beach.objects){
 if(o.kind==='barrel'&&o.y===17&&(o.x===20||o.x===21)){o.y+=o.x===21?1:0;o.x=12;}
 else if(o.kind==='fishDock'&&o.x===27&&o.y===17)o.x=28;
}
for(let x=19;x<=21;x++)if(beach.tiles[17][x]==='path')beach.tiles[17][x]='bridge';

// Compatibility helper for old avatars saved on a new obstacle. Normal safe spots never move.
export function farmLanding(x,y,state){
 if(canWalk('farm',x,y,state))return {x,y};
 if(Number.isInteger(x)&&Number.isInteger(y)){
  for(let d=1;d<=6;d++){
   for(let v=-d;v<=d;v++)for(const u of new Set([d-Math.abs(v),Math.abs(v)-d])){
    if(canWalk('farm',x+u,y+v,state))return {x:x+u,y:y+v};
   }
  }
 }
 return {x:SPAWN.x,y:SPAWN.y};
}

rect(town,'darkGrass',26,0,5,2);
rect(town,'darkGrass',19,28,4,2);
rect(river,'darkGrass',3,0,4,2);
