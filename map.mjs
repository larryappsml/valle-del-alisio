
/** Hand-authored 40×30 tile districts for Valle del Alisio. Positions are tile coordinates. */
export const GROUND_SIZE=32;
export const SPAWN=Object.freeze({map:'farm',x:10,y:9});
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
 obj(m,'sign',x,y,{id:'fish_'+id,action:'fish',spot:id,label});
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
const farm=map('farm','Finca del Alisio',{x:10,y:9});hedge(farm);
ellipse(farm,'darkGrass',7,8,7,5);ellipse(farm,'darkGrass',21,22,10,5);
rect(farm,'grass',6,10,16,11);ellipse(farm,'grass',14,8,11,5);
path(farm,[[7,7],[13,7],[14,9],[26,9],[32,11],[39,11]],2);
path(farm,[[29,10],[28,15],[26,18],[26,24],[26,29]],2);
ellipse(farm,'sand',33,21,5,4);ellipse(farm,'water',33,21,4,3);
building(farm,'farmhouse',9,6,3,2,'Casa • Dormir','sleep');
obj(farm,'chest',13,8,{action:'shipping',id:'shipping',label:'Cajón de envíos'});
obj(farm,'sign',6,9,{action:'quests',label:'Tablón de encargos'});
for(const x of [5,6,7,8,11,12])obj(farm,'fence',x,7,{solid:x<7});
for(const y of [11,12,13,16,17,18,19])obj(farm,'fence',5,y,{solid:true,opts:{dir:'down'}});
scatter(farm,'tree',[[3,5],[5,4],[12,3],[16,5],[22,5],[27,8],[28,19],[32,17],[36,16],[4,21],[8,24]],true);
scatter(farm,'bush',[[8,7],[11,7],[17,7],[21,8],[30,18],[34,25],[28,23],[6,22]]);
scatter(farm,'flower',[[7,8],[9,8],[11,9],[12,9],[15,8],[17,8],[24,8],[20,21],[7,21],[34,17],[36,24],[31,22],[23,14],[23,16],[3,12]]);
scatter(farm,'bench',[[30,19],[30,20]]);
woods(farm,90,4,(x,y)=>x>28&&y<8||y>23&&x<25||x<5&&y>9);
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
for(const [x,y,label] of [[7,9,'Casa del limonero'],[29,11,'Casa de Alba'],[33,12,'Casa de la Loma'],[10,20,'Casa del Mirador'],[26,21,'Casa del Patio']])building(town,'farmhouse',x,y,3,2,label);
building(town,'shop',14,8,3,2,'La Alacena • Comprar','shop');
building(town,'shop',23,8,3,2,'Taller • Mejorar herramientas','upgrade');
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
connect(town,28,0,'ridge',8,28,'Sierra Bermeja');
connect(town,20,29,'river',4,1,'Ribera de los Álamos');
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
obj(river,'sign',19,15,{action:'repair',label:'Puente de madera'});
obj(river,'sign',24,15,{action:'repair',label:'Puente de madera'});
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
connect(river,4,0,'town',20,28,'Villa de la Sal');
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
spot(beach,27,17,'sea','Pescar en el mar');
spot(beach,18,23,'sea','Pescar desde las rocas');
scatter(beach,'flower',[[4,14],[5,16],[9,14],[11,13],[9,21],[12,21],[10,25],[19,8],[17,25],[20,26],[18,5]]);
scatter(beach,'rock',[[18,22],[19,22],[16,24],[21,20],[21,6],[22,6]],true);
scatter(beach,'tree',[[8,13],[13,14],[10,19],[14,22],[15,12],[14,8],[5,23]],true);
scatter(beach,'bench',[[15,17],[14,17],[18,19]]);
obj(beach,'sign',15,15,{label:'Paseo de los Veleros'});
woods(beach,92,17,(x,y)=>x<13&&y<11||x<10&&y>19);
connect(beach,0,16,'river',38,17,'Ribera de los Álamos');

export const MAPS=Object.freeze({farm,town,river,ridge,beach});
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
 return k!=='water'&&k!=='mineWall'&&!m.objects.some(o=>o.solid&&(o.hitbox?(x>=o.hitbox.x&&x<o.hitbox.x+o.hitbox.w&&y>=o.hitbox.y&&y<o.hitbox.y+o.hitbox.h):(x===o.x&&y===o.y)));
}
export function interactAt(map,x,y){
 const m=resolve(map);
 return m.objects.find(o=>o.action&&o.x===x&&o.y===y)||null;
}
export function exitAt(map,x,y){
 return resolve(map).exits.find(o=>o.x===x&&o.y===y)||null;
}

spot(farm,30,19,'lake','Pescar en el estanque');
