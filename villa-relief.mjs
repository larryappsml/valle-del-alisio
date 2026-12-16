/** Three levels of Villa de la Sal. Layout only: old doors and saves keep their coordinates. */
export const HIGH_VILLA_ID='villa-alta';
export const HIGH_VILLA_ORIGIN=Object.freeze({x:80,y:-31});
export const VILLA_RISES=Object.freeze([
 {id:'escalinata-cal',label:'Escalinata de la Cal',map:'town',x:18,y:5},
 {id:'subida-acequia',label:'Subida de la Acequia',map:'town',x:31,y:4},
 {id:'cuesta-olivos',label:'Cuesta de los Olivos',map:HIGH_VILLA_ID,x:8,y:14},
 {id:'gradas-campana',label:'Gradas de la Campana',map:HIGH_VILLA_ID,x:26,y:13},
]);
const W=40,H=30;
const point=(x,y)=>x+','+y;
const set=(m,x,y,k)=>{if(x>=0&&y>=0&&x<W&&y<H)m.tiles[y][x]=k;};
function trail(m,coords,kind='path',width=1,setCell=set){
 for(let i=1;i<coords.length;i++){
  const [a,b]=coords[i-1],[u,v]=coords[i],n=Math.max(Math.abs(a-u),Math.abs(b-v),1);
  for(let j=0;j<=n;j++){
   const x=Math.round(a+(u-a)*j/n),y=Math.round(b+(v-b)*j/n);
   for(let dy=-width+1;dy<width;dy++)for(let dx=-width+1;dx<width;dx++)
    if(Math.abs(dx)+Math.abs(dy)<width)setCell(m,x+dx,y+dy,kind);
  }
 }
}
function oval(m,k,cx,cy,rx,ry){
 for(let y=cy-ry;y<=cy+ry;y++)for(let x=cx-rx;x<=cx+rx;x++)
  if(((x-cx)/rx)**2+((y-cy)/ry)**2<=1)set(m,x,y,k);
}
const townCrest=x=>x<6?3:x<12?4:x<25?5:x<34?4:3;
const upperCrest=x=>x<5?11:x<11?13:x<17?14:x<22?15:x<24?14:x<29?12:x<33?11:x<36?12:11;
const stairAt=(x,m)=>m==='town'?((x>=17&&x<=19)||(x>=30&&x<=32)):x>=25&&x<=27;
const slopeAt=x=>x>=7&&x<=9;
export function villaGrade(map,x,y){
 if(x<0||x>=W||y<0||y>=H)return 0;
 if(map==='town')return y<townCrest(x)?1:0;
 if(map===HIGH_VILLA_ID)return y<=upperCrest(x)?2:1;
 return 0;
}
export function villaCanStep(from,to){
 const d=Math.abs(villaGrade(from.map,from.x,from.y)-villaGrade(to.map,to.x,to.y));
 return d===0||(d===1&&([from.ground,to.ground].some(k=>k==='stair'||k==='slope')));
}
function obj(m,kind,x,y,extra={}){
 m.objects.push({id:m.id+'-'+kind+'-'+point(x,y),kind,x,y,opts:{seed:x*137+y*41,fruit:false},...extra});
}
const find=(m,x,y)=>m.objects.some(o=>o.x===x&&o.y===y||o.hitbox&&x>=o.hitbox.x&&x<o.hitbox.x+o.hitbox.w&&y>=o.hitbox.y&&y<o.hitbox.y+o.hitbox.h);
export const VILLA_SITES=Object.freeze([
 {id:'villa-lavadero',kind:'villa-wash',x:25,y:21,label:'Lavadero de la Cal',description:'El canal de piedra trae agua desde la ladera. Las losas inclinadas conservan las marcas de años de lavar ropa.',solid:true},
 {id:'villa-olivar',kind:'villa-trellis',x:14,y:20,label:'Jardín de los Aromas',description:'Romero, lavanda y tomillo crecen bajo la pérgola. Algunas macetas llevan nombres en vez de etiquetas.',solid:true},
 {id:'villa-campana',kind:'villa-bell',x:21,y:6,label:'Mirador de la Campana',description:'Desde aquí se distinguen la plaza, los huertos y los tejados de la estación. La campana avisa cuando sopla el levante.',solid:true},
 {id:'villa-merendero',kind:'villa-seat',x:10,y:7,label:'Balconcillo de los Olivos',description:'El banco mira hacia el valle. La madera está más lisa en el extremo donde siempre se sienta alguien.',solid:true},
 {id:'villa-acueducto',kind:'villa-arch',x:32,y:6,label:'Arco del Manantial',description:'Una repisa de piedra conduce el agua a la cascada. El musgo crece donde las piedras nunca llegan a secarse.',solid:true},
]);

export function terraceOldTown(m){
 if(m.villaRelief)return;
 const reserved=new Set();
 const walk=(map,x,y,k)=>{set(map,x,y,k);reserved.add(point(x,y));};
 for(let x=0;x<W;x++){
  const line=townCrest(x);
  for(let y=0;y<line;y++)set(m,x,y,'darkGrass');
  set(m,x,line,stairAt(x,'town')?'stair':'cliff');
  reserved.add(point(x,line));
 }
 const connect=(map,x,y,k)=>{
  if(map.tiles[y]?.[x]==='cliff'||map.tiles[y]?.[x]==='stair')return;
  walk(map,x,y,k);
 };
 trail(m,[[18,0],[18,11]],'stone',2,connect);
 trail(m,[[31,0],[31,6],[32,9]],'stone',2,connect);
 trail(m,[[18,2],[22,2],[26,1],[31,2]],'path',2,connect);
 // Preserve every active doorway, landmark and actor. Clear only dressing/trees from the new upper grade.
 m.objects=m.objects.filter(o=>o.action||(!reserved.has(point(o.x,o.y))&&o.y!==townCrest(o.x)));
 for(const [x,y,k] of [[15,3,'villa-lavender'],[21,3,'villa-lavender'],[23,3,'villa-lavender'],[28,2,'bench'],[15,6,'pot'],[20,6,'pot'],[29,5,'pot'],[33,5,'pot']])
  if(!find(m,x,y))obj(m,k,x,y);
 m.villaRelief=true;
}
export function makeHighVilla(){
 const m={id:HIGH_VILLA_ID,name:'Villa de la Sal · Barrio Alto',w:W,h:H,tiles:Array.from({length:H},()=>Array(W).fill('grass')),objects:[],exits:[],spawn:{x:18,y:28}};
 for(let x=0;x<W;x++)for(let y=0;y<H;y++)
  if(x<=2||x>=37||y<3||(y>=28&&(x<16||x>20)&&(x<29||x>33)))set(m,x,y,'darkGrass');
 for(const [x,y,rx,ry] of [[4,7,5,4],[12,3,7,3],[24,4,5,4],[12,26,6,3],[28,24,4,4],[35,14,4,4],[4,20,4,6]])oval(m,'darkGrass',x,y,rx,ry);
 oval(m,'sand',33,17,5,5);
 const creek=[[34,0],[34,6],[33,8],[33,14],[34,16],[33,21],[31,23],[30,25]];
 trail(m,creek,'water',2);
 oval(m,'water',33,17,3,4);
 oval(m,'water',29,25,3,2);
 for(let x=0;x<W;x++){
  const y=upperCrest(x);
  if(stairAt(x,HIGH_VILLA_ID)){set(m,x,y,'stair');set(m,x,y+1,'stair');}
  else if(slopeAt(x)){set(m,x,y,'slope');set(m,x,y+1,'slope');}
  else if(m.tiles[y][x]!=='water'){set(m,x,y,'cliff');if(x>3&&x<36&&m.tiles[y+1][x]!=='water')set(m,x,y+1,'cliff-low');}
 }
 const road=(map,x,y,k)=>{
  if(['cliff','cliff-low','stair','slope','water'].includes(map.tiles[y]?.[x]))return;
  set(map,x,y,k);
 };
 for(const [line,k,width] of [
  [[[18,29],[18,24],[19,22],[22,21],[26,19],[26,10],[25,8],[21,8]],'stone',2],
  [[[31,29],[31,27],[34,24],[36,21],[37,19],[37,17]],'path',2],
  [[[18,24],[14,24],[11,22],[8,22],[6,20],[7,17],[8,15],[8,11],[10,9],[13,9],[15,8],[21,8]],'path',2],
  [[[22,21],[25,23],[27,23],[28,22],[29,20],[29,19]],'stone',2],
  [[[13,22],[14,21],[16,21],[19,22]],'path',1],
  [[[26,10],[29,9],[31,9],[31,7]],'path',1],
  [[[11,9],[11,7],[12,6],[16,6],[18,7],[21,8]],'path',1],
 ])trail(m,line,k,width,road);
 for(let x=29;x<=37;x++){if(m.tiles[19][x]==='water')set(m,x,19,'bridge');else road(m,x,19,'stone');}
 for(let x=18;x<=24;x++)for(let y=6;y<=9;y++)if((x-21)**2/11+(y-8)**2/5<1)road(m,x,y,'stone');
 for(const o of VILLA_SITES)obj(m,o.kind,o.x,o.y,{...o,action:'landmark',opts:{seed:o.x+o.y,landmark:o.id}});
 for(const [x,y] of [[4,5],[6,6],[8,5],[13,5],[15,4],[17,5],[23,4],[27,5],[29,4],[36,4],[4,17],[5,18],[5,24],[7,26],[8,27],[12,26],[16,27],[21,26],[23,27],[24,25],[28,27],[36,25],[37,22],[38,11],[3,12],[2,22],[1,8]])
  if(!find(m,x,y)&&!['stair','slope','water','path','stone','bridge','cliff','cliff-low'].includes(m.tiles[y][x]))obj(m,x%3?'tree':'pine',x,y,{solid:true,opts:{fruit:false,seed:x*133+y,size:.85+(x%5)*.11}});
 for(const [x,y,k] of [[12,19,'villa-lavender'],[13,19,'villa-lavender'],[15,19,'villa-lavender'],[16,19,'villa-lavender'],[12,20,'villa-lavender'],[16,20,'villa-lavender'],[13,21,'villa-lavender'],[15,21,'villa-lavender'],[23,20,'pot'],[24,21,'pot'],[26,21,'barrel'],[27,21,'bench'],[30,17,'bench'],[31,20,'reed'],[32,22,'reed'],[36,17,'reed'],[36,15,'reed'],[27,9,'villa-lavender'],[30,8,'villa-lavender'],[18,6,'villa-lavender'],[23,6,'villa-lavender'],[19,7,'pot'],[23,7,'pot'],[11,7,'flower'],[16,7,'bench'],[12,8,'villa-lavender'],[7,10,'pot'],[10,12,'bush'],[17,12,'bush'],[20,12,'flower'],[23,11,'pot'],[7,24,'flower'],[10,25,'flower'],[21,24,'flower'],[34,26,'pot'],[33,24,'bench'],[35,22,'barrel']])
  if(!find(m,x,y)&&!['water','cliff','cliff-low','stair','slope','bridge'].includes(m.tiles[y][x]))obj(m,k,x,y);
 // Pockets of scrub, flowers and fallen limestone at the foot of the terraces.
 for(const [x,y,k] of [[5,10,'bush'],[10,12,'villa-lavender'],[12,12,'villa-lavender'],[14,11,'flower'],[16,13,'bush'],[18,12,'rock'],[19,13,'villa-lavender'],[21,12,'bush'],[22,13,'flower'],[24,11,'villa-lavender'],[28,10,'bush'],[30,10,'rock'],[36,11,'bush'],[11,16,'rock'],[12,17,'bush'],[14,17,'villa-lavender'],[16,17,'flower'],[18,17,'rock'],[19,17,'villa-lavender'],[21,17,'villa-lavender'],[22,17,'bush'],[23,18,'villa-lavender'],[24,17,'rock'],[28,15,'rock'],[28,16,'weeds'],[29,16,'villa-lavender'],[30,15,'reed'],[36,14,'reed'],[36,16,'rock'],[35,23,'reed'],[28,25,'reed'],[26,26,'flower'],[15,26,'rock']])
  if(!find(m,x,y)&&['grass','darkGrass','sand'].includes(m.tiles[y][x]))obj(m,k,x,y);
 // A visible garden fence; short gaps at the paths. No action targets on its tiles.
 for(const [x,y] of [[11,18],[12,18],[13,18],[15,18],[16,18],[17,18],[17,19],[17,20],[6,8],[7,8],[8,8],[25,5],[26,5],[27,5]])if(!find(m,x,y)&&['grass','darkGrass'].includes(m.tiles[y][x]))obj(m,'fence',x,y,{solid:true,opts:{dir:x===17?'down':'right'}});
 return m;
}
