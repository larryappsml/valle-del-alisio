/* Bosque de la Umbría. Art coordinates are logical pixels, snapped to two. */
export const UMBRIA_GATE=Object.freeze({map:'pine-pass',x:20,y:1,approach:{x:20,y:2},level:2});
export const UMBRIA_SHRINE=Object.freeze({map:'umbria',x:17,y:7,threshold:{x:17,y:6}});
export const UMBRIA_CACHE=Object.freeze({map:'umbria',x:26,y:2});
export const UMBRIA_ORIGIN=Object.freeze({x:120,y:-31});
export const UMBRIA_FORAGE=Object.freeze([
 {map:'umbria',x:10,y:15,item:'wood'},{map:'umbria',x:26,y:15,item:'wood'},
 {map:'umbria',x:33,y:9,item:'wood'},{map:'umbria',x:5,y:19,item:'wood'},
 {map:'umbria',x:30,y:2,item:'wood'}
].map(Object.freeze));
const W=40,H=30;
const key=(x,y)=>x+','+y;
const hash=(x,y,n=0)=>{let r=Math.imul(x+925,1597334677)^Math.imul(y+347,3812015801)^Math.imul(n+91,1284865837);r=Math.imul(r^(r>>>16),73244475);return ((r^(r>>>16))>>>0);};
const m={id:'umbria',name:'Bosque de la Umbría',w:W,h:H,tiles:Array.from({length:H},()=>Array(W).fill('darkGrass')),objects:[],exits:[],spawn:{x:20,y:28}};
const path=new Set(),props=new Set(),reserved=new Set(UMBRIA_FORAGE.map(o=>key(o.x,o.y)));
function ground(x,y,k){if(x>=0&&y>=0&&x<W&&y<H)m.tiles[y][x]=k;}
function oval(k,cx,cy,rx,ry){
 for(let x=cx-rx;x<=cx+rx;x++)for(let y=cy-ry;y<=cy+ry;y++)if(((x-cx)/rx)**2+((y-cy)/ry)**2<=1)ground(x,y,k);
}
function trace(pts,k='path',w=1){
 for(let i=1;i<pts.length;i++){
 const [a,b]=pts[i-1],[u,v]=pts[i],n=Math.max(Math.abs(u-a),Math.abs(v-b));
 for(let d=0;d<=n;d++){
 const x=Math.round(a+(u-a)*d/(n||1)),y=Math.round(b+(v-b)*d/(n||1));
 for(let j=1-w;j<w;j++)for(let p=1-w;p<w;p++)if(Math.abs(j)+Math.abs(p)<w){
  ground(x+p,y+j,k);path.add(key(x+p,y+j));
 }
 }}
}
function obj(map,x,y,kind,solid=false,opts={}){
 const id=map+'-'+kind+'-'+x+'-'+y;
 return {id,x,y,kind,solid,opts:{seed:hash(x,y,4)%7603,fruit:false,...opts}};
}
function place(x,y,k,solid=false,options={},force=false){
 const t=m.tiles[y]?.[x],id=key(x,y);
 if(!t||props.has(id)||(!force&&(t==='water'||t==='mineWall'||reserved.has(id)||path.has(id))))return;
 m.objects.push(obj(m.id,x,y,k,solid,options));props.add(id);
}
for(const a of [[19,23,10,7],[11,14,9,6],[24,12,10,6],[32,20,6,6],[25,2,12,2]])oval('grass',...a);
oval('sand',29,19,7,5);oval('water',30,20,5,4);
oval('stone',7,10,6,5);oval('stone',33,8,6,3);oval('stone',19,8,5,3);
for(let x=0;x<W;x++){
 const r=x<8?4:x<16?5:x<23?5:x<34?4:5;
 for(let y=r-1;y<=r+1;y++)ground(x,y,'water');
 ground(x,r+2,'sand');
}
for(let x=0;x<W;x++)if(x!==20)ground(x,29,'mineWall');
for(let y=0;y<28;y++){
 ground(0,y,'mineWall'); ground(39,y,'mineWall');
 if((y>6&&y<11)||(y>18&&y<22))ground(1,y,'mineWall');
 if((y>10&&y<14)||(y>21&&y<27))ground(38,y,'mineWall');
}
trace([[20,29],[20,27],[19,27],[19,23],[16,23],[16,18],[13,18],[13,12],[17,12],[17,7]],'path',2);
trace([[19,24],[23,24],[23,20],[23,15],[22,15],[22,13],[25,13],[25,11],[19,11],[19,10],[17,10]]);
trace([[16,22],[9,22],[9,18],[7,18],[7,14],[10,14],[10,12],[13,12]],'path');
trace([[25,13],[30,13],[32,11],[35,11],[35,8],[32,8]],'stone');
trace([[17,7],[17,3],[16,3],[15,2],[13,2]],'stone');
trace([[17,3],[22,3],[23,2],[32,2]],'stone');
for(const [x,y,k] of [[11,10,'umbriaMoss'],[35,14,'umbriaMoss'],[21,18,'umbriaMoss'],[28,16,'umbriaMoss'],[6,12,'umbriaMoss'],[6,16,'umbriaMoss'],[11,21,'umbriaMoss'],[29,11,'umbriaMoss'],[24,8,'umbriaMoss'],[27,3,'umbriaMoss'],[9,28,'umbriaMoss'],[27,27,'umbriaMoss']])place(x,y,k,false);
for(const [x,y] of [[2,25],[8,24],[12,26],[28,25],[32,26],[37,25],[35,19],[31,14],[5,11],[8,15],[4,21],[14,9],[18,10],[30,10],[33,7],[35,3]])place(x,y,'umbriaRock',true);
for(const [x,y] of [[3,14],[5,15],[3,18],[6,25],[11,25],[13,27],[14,27],[18,28],[23,27],[24,28],[27,28],[29,27],[34,27],[37,27],[38,16],[36,16],[30,8],[28,9],[23,10],[4,23],[3,24],[9,9],[4,9],[8,13],[15,11],[16,13],[20,15],[23,16],[24,21],[26,22],[35,22],[36,18],[38,10],[27,0],[20,1],[9,1],[14,1],[6,1],[33,1],[37,2]])place(x,y,(x+y)%3?'pine':'tree',true);
for(let c=0;c<340;c++){
 const h=hash(c,c*73),x=2+h%36,y=1+(h>>>12)%28,t=m.tiles[y]?.[x];
 if(t==='darkGrass'&&h%11<3){place(x,y,h%6?'pine':'tree',true);continue;}
 if(t==='stone'&&h%7===0){place(x,y,'umbriaRock',h%2===0);continue;}
 if(h%3===0)place(x,y,h%5===0?'umbriaMoss':h%7===0?'flower':h%2===0?'bush':'weeds');
}
for(let x=0;x<W;x++)if(x!==20)ground(x,29,'mineWall');
const shrine={...obj(m.id,17,7,'umbriaShrine'),action:'umbriaShrine',label:'Santuario del Manantial'};
const threshold=obj(m.id,17,6,'umbriaThreshold');
const cache={...obj(m.id,26,2,'umbriaCache'),action:'umbriaCache',label:'Arca del Manantial'};
m.objects.push(shrine,threshold,cache);
m.objects.push({...obj(m.id,21,26,'sign'),action:'notice',label:'Bosque de la Umbría',notice:'Por la senda de los helechos se llega al manantial.'});
export const UMBRIA_MAP=m;
const approach=[[20,0],[20,1],[19,2],[20,2],[21,2],[20,3],[20,4]];
const keepOff=new Set([...approach,[19,0],[21,0],[19,1],[21,1]].map(([x,y])=>key(x,y)));
export function pineUmbria(pine){
 const map={...pine,tiles:pine.tiles.map(row=>row.slice()),objects:pine.objects.filter(o=>!keepOff.has(key(o.x,o.y)))};
 for(const [x,y] of approach)map.tiles[y][x]='path';
 for(const [x,y] of [[19,0],[19,1],[21,0],[21,1]]){
  map.tiles[y][x]='darkGrass';map.objects.push(obj(map.id,x,y,'umbriaRock',true));
 }
 map.objects.push({...obj(map.id,20,1,'umbriaGate'),action:'umbriaGate',label:'Tronco caído'});
 return map;
}
export function umbriaPassable(map,x,y,state){
 const id=typeof map==='string'?map:map?.id;
 if(id==='pine-pass'&&x===20&&y===1)return state?.umbriaOpen===true;
 if(id==='umbria'&&x===17&&y===6)return state?.umbriaShrineOpen===true;
 return true;
}
export function drawUmbriaObject(g,kind,x,y,o,{state,season,time=0}={}){
 const k=kind;
 if(!['umbriaGate','umbriaRock','umbriaMoss','umbriaShrine','umbriaThreshold','umbriaCache'].includes(k))return false;
 const box=(c,a,b,w,h)=>{g.fillStyle=c;g.fillRect(x+a,y+b,w,h);};
 const tier=(parts)=>parts.forEach(p=>box(...p));
 const green=season==='invierno'?'#53705f':season==='otono'?'#a48153':'#55794e';
 if(k==='umbriaGate'){
  const open=state?.umbriaOpen;
  for(const a of open?[0,24]:[0,8,16,24]){
   tier([['#4a332d',a,8,8,14],['#654634',a,10,8,10],['#8a6143',a,10,8,4],['#bb895a',a,12,8,2],['#735037',a,18,8,2],['#3a3330',a,22,10,2]]);
   box(green,a,8,6,2);
  }
  for(const a of open?[2,24]:[2,14,24]){box('#ab774f',a,10,6,10);box('#d2a475',a+2,12,4,6);box('#ac704a',a+2,14,2,4);}
  box('#3c5240',0,6,2,10);box(green,28,8,2,8);
 }
 if(k==='umbriaRock')tier([
  ['#2b453f',0,20,32,12],['#344c46',2,14,28,16],['#415b50',6,8,24,16],['#5d7261',10,4,14,14],['#70816b',10,4,12,4],
  [green,8,8,14,4],[green,4,14,8,4],['#627a57',4,14,6,2],['#93a37c',12,6,8,2],['#30483d',16,20,14,6],['#35483c',14,16,4,8],
  ['#827e69',20,8,4,4],['#547a62',4,22,6,2],['#576d5e',4,26,12,2],['#3c5950',20,24,6,4]
 ]);
 if(k==='umbriaMoss'){
  tier([['#3b5f47',6,24,22,4],['#4f714c',12,20,14,4],['#2d6245',16,12,2,12],['#427d4d',18,12,6,4],['#5e925b',12,16,6,2],['#86a965',10,14,4,2],
  ['#e1c592',18,20,2,6],['#a4593e',14,18,10,4],['#ca8053',16,16,6,4],['#efd19a',18,16,2,2],['#d69563',24,22,4,2],['#3e5b42',4,26,8,2]]);
 }
 if(k==='umbriaShrine'){
  tier([['#3d514a',-8,20,48,10],['#637269',-6,20,44,4],['#718274',-4,16,40,4],['#344943',-2,-2,10,20],['#536b5b',0,-2,8,18],
   ['#344943',24,-2,10,20],['#657c68',24,-2,6,18],['#687d69',2,-10,28,10],['#7c8e72',6,-14,20,8],['#849678',8,-14,16,2],
   ['#536d60',6,4,20,6],['#bfd4af',12,2,6,4],[green,-4,12,4,8],[green,28,8,6,6],['#bcbbaa',4,10,4,4]]);
  const glow=state?.umbriaShrineOpen?(time&&Math.floor(time/500)%2?'#a2e3bf':'#8cd5b3'):'#b9ad79';
  box(glow,12,-8,8,6);box('#e5e9bb',14,-8,2,2);
 }
 if(k==='umbriaThreshold'){
  tier([['#344c45',-4,8,8,18],['#41765d',-4,6,6,4],['#344c45',28,8,8,18],['#557965',30,6,4,4]]);
  if(!state?.umbriaShrineOpen)tier([['#596358',4,8,24,16],['#7e8d70',4,8,24,4],['#495c51',6,14,20,8],[green,6,18,10,4],['#9b9d78',14,12,4,6]]);
 }
 if(k==='umbriaCache'){
  const open=state?.umbriaCacheOpen;
  tier([['#303d39',2,24,28,4],['#5d5c4d',4,12,24,14],['#8d805e',6,14,20,8],['#645f4d',6,22,20,4],['#bba777',4,open?4:10,24,4],['#686a51',4,open?8:14,24,2],[green,4,16,6,4],[green,22,18,6,4]]);
  if(!open)tier([['#514a44',12,14,8,8],['#b9a875',14,14,4,6],['#e1caa3',14,14,2,2]]);
 }
 return true;
}
