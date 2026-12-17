/* Two hand-built 40×30 outdoor districts; local tiles remain save-compatible. */
const W=40,H=30;
const frozen=o=>Object.freeze(o);
const hash=(x,y,n=0)=>{let r=Math.imul(x+6151,1597334677)^Math.imul(y+4081,3812015801)^Math.imul(n+13,1284865837);r=Math.imul(r^(r>>>16),73244475);return ((r^(r>>>16))>>>0);};
const orchardRoad=frozen([
 [0,11],[6,11],[6,9],[13,9],[13,12],[22,12],[22,11],[39,11]
]);
const orchardNorth=frozen([
 [0,5],[9,5],[9,3],[16,3],[16,5],[27,5],[27,4],[33,4],[33,5],[39,5]
]);
const orchardSouth=frozen([
 [0,21],[7,21],[7,22],[16,22],[16,20],[26,20],[26,22],[39,22]
]);
const pineRoad=frozen([
 [0,13],[8,13],[8,11],[16,11],[16,13],[24,13],[24,12],[31,12],[31,13],[39,13]
]);
const pineNorth=frozen([
 [0,5],[9,5],[9,7],[14,7],[14,4],[25,4],[25,3],[39,3]
]);
const pineSouth=frozen([
 [0,23],[7,23],[7,22],[13,22],[13,24],[23,24],[23,22],[33,22],[33,23],[39,23]
]);
export const TRANSIT_ROUTES=frozen({orchardRoad,orchardNorth,orchardSouth,pineRoad,pineNorth,pineSouth});
export const TRANSIT_HOMES=frozen({
 relicHouse:frozen({map:'pine-pass',x:18,y:8,returnX:18,returnY:9}),
 noraCabin:frozen({map:'pine-pass',x:31,y:8,returnX:31,returnY:9}),
 mateo:frozen({map:'orchard-road',x:24,y:16}),
 orchardRelic:frozen({map:'orchard-road',x:12,y:17}),
 passRelic:frozen({map:'pine-pass',x:29,y:19})
});
const reserved={
 'orchard-road':[[11,16,3,3],[22,14,4,4],[7,28,3,2]],
 'pine-pass':[[15,5,7,5],[26,4,10,6],[28,18,3,3]]
};
const inBox=(x,y,b)=>x>=b[0]&&y>=b[1]&&x<b[0]+b[2]&&y<b[1]+b[3];
function zone(id,name,x,y){
 return {id,name,w:W,h:H,tiles:Array.from({length:H},()=>Array(W).fill('grass')),objects:[],exits:[],spawn:{x,y},paved:new Set()};
}
function ground(m,x,y,k){
 if(x>=0&&y>=0&&x<W&&y<H)m.tiles[y][x]=k;
}
function ellipse(m,k,cx,cy,rx,ry,fn=()=>true){
 for(let y=cy-ry;y<=cy+ry;y++)for(let x=cx-rx;x<=cx+rx;x++)
  if((x-cx)*(x-cx)/(rx*rx)+(y-cy)*(y-cy)/(ry*ry)<=1&&fn(x,y))ground(m,x,y,k);
}
function face(m,x,y,kind,solid=false,extra={}){
 if(x<0||y<0||x>=W||y>=H||m.tiles[y][x]==='water'||m.tiles[y][x]==='mineWall')return;
 if(reserved[m.id].some(b=>inBox(x,y,b))||m.objects.some(o=>o.x===x&&o.y===y))return;
 if(solid&&(m.paved.has(x+','+y)||['path','bridge'].includes(m.tiles[y][x])))return;
 m.objects.push({id:m.id+'-'+kind+'-'+x+'-'+y,x,y,kind,solid,opts:{seed:hash(x,y,3)%5000,fruit:false,...extra}});
}
function trace(m,points,material='path',width=2){
 for(let i=1;i<points.length;i++){
  const [a,b]=points[i-1],[u,v]=points[i],n=Math.max(Math.abs(u-a),Math.abs(v-b));
  for(let j=0;j<=n;j++){
   const x=Math.round(a+(u-a)*(j/(n||1))),y=Math.round(b+(v-b)*(j/(n||1)));
   for(let dy=-width+1;dy<=width-1;dy++)for(let dx=-width+1;dx<=width-1;dx++){
    if(Math.abs(dx)+Math.abs(dy)<width){ground(m,x+dx,y+dy,material);m.paved.add((x+dx)+','+(y+dy));}
   }
  }
 }
}
function scatter(m,spec,count,n){
 for(let j=0;j<count;j++){
  const a=hash(j,n),x=1+a%38,y=1+(a>>>9)%28,k=m.tiles[y][x];
  const item=spec(x,y,k,a);if(item)face(m,x,y,...item);
 }
}
const orchard=zone('orchard-road','Huertos de la Acequia',4,11);
ellipse(orchard,'darkGrass',5,9,6,6);ellipse(orchard,'darkGrass',10,25,9,5);
ellipse(orchard,'darkGrass',26,5,8,6);ellipse(orchard,'darkGrass',32,25,10,6);
ellipse(orchard,'darkGrass',37,12,5,8);
ellipse(orchard,'sand',29,16,7,5);ellipse(orchard,'water',30,16,5,3);
ellipse(orchard,'stone',12,17,5,3);ellipse(orchard,'sand',25,16,4,3);
for(const p of [orchardRoad,orchardNorth,orchardSouth])trace(orchard,p);
for(const [p,w] of [
 [[[9,5],[9,9]],1],
 [[[16,5],[16,8],[19,8],[19,12]],1],
 [[[31,5],[31,8],[34,8],[34,11]],1],
 [[[3,11],[3,15],[5,15],[5,21]],1],
 [[[10,9],[10,15],[12,17],[12,22]],1],
 [[[20,12],[20,15],[22,15],[22,20]],1],
 [[[24,11],[24,16],[23,16],[23,20]],1],
 [[[35,11],[35,14],[36,14],[36,22]],1],
 [[[7,22],[7,25],[8,25],[8,29]],2]
])trace(orchard,p,'path',w);
for(let x=3;x<=8;x++)for(let y of [6,17,26])if(hash(x,y,3)%5!==0)face(orchard,x,y,'tree',true);
for(const [x,y] of [[15,14],[17,14],[16,15],[18,16],[21,17],[7,25],[9,25],[11,24],[12,24],[32,24],[34,24],[31,26],[33,26],[35,26],[36,24],[25,6],[28,6],[28,3],[36,7],[38,6],[36,19],[38,19]])face(orchard,x,y,'tree',true);
for(const [x,y] of [[19,17],[21,16],[27,18],[26,18],[26,13],[35,15],[34,19],[33,20],[29,20],[3,27],[2,25],[3,17],[1,9]])face(orchard,x,y,'flower');
for(const [x,y,k] of [[14,17,'bench'],[13,17,'table'],[14,16,'barrel'],[14,18,'pot'],[20,18,'fence'],[19,18,'fence'],[24,18,'bench'],[25,18,'flower'],[35,16,'bench'],[35,17,'barrel'],[2,14,'fence'],[3,14,'fence'],[28,21,'wood'],[29,21,'wood']])face(orchard,x,y,k);
scatter(orchard,(x,y,k,a)=>{
 if(k==='path'||k==='stone'||k==='water')return null;
 if(k==='darkGrass'&&a%11<3)return [a%4===0?'pine':'tree',true];
 return [a%5===0?'flower':a%7===0?'rock':a%2===0?'bush':'weeds',false];
},155,35);

const pass=zone('pine-pass','Collado del Pinar',4,13);
ellipse(pass,'darkGrass',6,8,8,8);ellipse(pass,'darkGrass',20,3,11,5);
ellipse(pass,'darkGrass',8,26,10,6);ellipse(pass,'darkGrass',35,24,7,7);
ellipse(pass,'darkGrass',35,12,6,5);ellipse(pass,'darkGrass',23,20,7,4);
ellipse(pass,'stone',17,12,8,5);ellipse(pass,'stone',30,7,7,6);
ellipse(pass,'stone',32,19,7,5);
ellipse(pass,'sand',9,17,5,4);ellipse(pass,'water',9,17,3,2);
for(const p of [pineRoad,pineNorth,pineSouth])trace(pass,p);
for(const [p,w,k] of [
 [[[3,5],[3,9],[5,9],[5,13]],1,'path'],
 [[[10,7],[10,9],[12,9],[12,11]],1,'path'],
 [[[21,4],[23,4],[23,10],[22,10],[22,13]],1,'path'],
 [[[34,3],[35,3],[35,9],[34,9],[34,13]],1,'path'],
 [[[18,9],[18,11],[17,11],[17,13]],1,'stone'],
 [[[31,9],[31,12]],1,'stone'],
 [[[13,11],[13,17],[13,18],[12,18],[12,22]],1,'path'],
 [[[19,13],[19,18],[21,18],[21,23],[22,23],[22,24]],1,'path'],
 [[[27,12],[27,17],[29,17],[29,19],[29,22]],1,'stone'],
 [[[37,13],[37,17],[35,17],[35,23]],1,'path']
])trace(pass,p,k,w);
for(const [cx,cy] of [[5,7],[4,20],[7,29],[12,27],[22,0],[24,6],[26,11],[24,17],[20,22],[33,14],[32,24],[36,25],[37,8]]){
 for(let i=0;i<5;i++){
  const a=hash(cx+i,cy,8),x=cx+a%5-2,y=cy+((a>>>6)%5)-2;
  face(pass,x,y,a%8?'pine':'tree',true);
 }
}
for(const [x,y] of [[13,10],[15,11],[16,10],[17,17],[28,16],[30,16],[30,17],[31,18],[32,17],[32,19],[33,18],[37,19],[36,20],[25,10],[26,10],[26,9],[38,4],[39,6],[11,8],[8,21],[9,21]])face(pass,x,y,'rock',true);
for(const [x,y,k] of [[14,14,'barrel'],[15,14,'bench'],[17,12,'pot'],[19,11,'flower'],[31,12,'flower'],[33,10,'bench'],[32,12,'barrel'],[14,23,'wood'],[15,23,'wood'],[26,21,'fence'],[27,21,'fence'],[32,20,'barrel'],[33,20,'bench']])face(pass,x,y,k);
scatter(pass,(x,y,k,a)=>{
 if(k==='path'||k==='water')return null;
 if(k==='darkGrass'&&a%7<2)return ['pine',true];
 if(k==='stone'&&a%8<3)return ['rock',false];
 return [a%5===0?'flower':a%3===0?'bush':'weeds',false];
},175,47);

export const TRANSIT_MAPS=frozen({[orchard.id]:orchard,[pass.id]:pass});
