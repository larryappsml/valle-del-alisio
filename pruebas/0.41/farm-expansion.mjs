import {drawTaller} from './taller.mjs';
/** Bancal recuperable y despensa de umbría. Sin dependencias del motor ni del DOM. */
const OBJ=Object.freeze;
export const TERRACE=OBJ({id:'terrace',name:'Bancal del Norte',x1:3,y1:2,x2:11,y2:6,plots:45,gate:OBJ({x:8,y:7})});
export const CAVE=OBJ({id:'farm-cave',name:'Cueva de la finca',x:34,y:3,backX:34,backY:4,entryX:20,entryY:20,exitX:20,exitY:21});
export const FARM_FEATURES=OBJ({
 terrace:OBJ({id:'terrace',name:TERRACE.name,cost:OBJ({money:235,wood:14,stone:18}),description:'Repara los muretes y recupera 45 casillas de cultivo. Después se trabajan como el resto de la finca.',object:OBJ({id:'farm-terrace',kind:'terrace-gate',x:8,y:7,solid:false,action:'farm-terrace',label:TERRACE.name})}),
 cave:OBJ({id:'cave',name:CAVE.name,cost:OBJ({money:90,wood:8,stone:10}),description:'Afianza la entrada y habilita el primer lecho de setas. Podrás volver a recolectar cada tres días.',object:OBJ({id:'farm-cave-door',kind:'farm-cave-door',x:CAVE.x,y:CAVE.y,solid:true,hitbox:OBJ({x:33,y:2,w:3,h:2}),to:CAVE.id,tx:CAVE.entryX,ty:CAVE.entryY,action:'farm-cave-door',label:CAVE.name})}),
 mycology:OBJ({id:'mycology',name:'Lechos de humus',requires:'cave',cost:OBJ({money:120,wood:6,fiber:5}),description:'Prepara un segundo lecho de setas y un semillero silvestre. Ambos se regeneran solos.',object:OBJ({id:'farm-cave-cultivate',kind:'farm-cave-cultivate',x:22,y:19,solid:true,action:'farm-cave-upgrade',label:'Preparar los lechos de humus'})}),
});
export const CAVE_BEDS=OBJ({
 oyster:OBJ({id:'oyster',name:'Lecho de setas de chopo',feature:'cave',item:'oyster_mushroom',qty:2,days:3,x:15,y:14,kind:'farm-cave-mushrooms'}),
 lantern:OBJ({id:'lantern',name:'Lecho de setas de cobre',feature:'mycology',item:'copper_mushroom',qty:2,days:4,x:25,y:17,kind:'farm-cave-mushrooms'}),
 seedbed:OBJ({id:'seedbed',name:'Semillero de fresas de monte',feature:'mycology',item:'seed_wild',qty:2,days:4,x:17,y:18,kind:'farm-cave-seedlings'}),
});
export const EXPANSION_ITEMS=OBJ({
 oyster_mushroom:OBJ({id:'oyster_mushroom',name:'Seta de chopo',sell:27,price:0,kind:'material'}),
 copper_mushroom:OBJ({id:'copper_mushroom',name:'Seta de cobre',sell:40,price:0,kind:'material'}),
});
export function registerFarmExpansionItems(items){Object.assign(items,EXPANSION_ITEMS);return items;}
const day=s=>Math.max(1,Math.floor(Number(s.day)||1));
const flag=(data,id)=>data?.[id]===true;
const fail=(code,message,extra={})=>({ok:false,code,message,...extra});
const good=(message,extra={})=>({ok:true,message,...extra});
const fresh=()=>({debris:null,debrisHP:null,tilled:false,watered:false,crop:null,age:0,decor:null,compost:false});
const base=()=>({terrace:false,cave:false,mycology:false,harvests:{}});
export const featureOpen=(s,id)=>flag(s.farmExpansion,id);
export function isTerraceTile(x,y){
 return Number.isInteger(x)&&Number.isInteger(y)&&x>=TERRACE.x1&&x<=TERRACE.x2&&y>=TERRACE.y1&&y<=TERRACE.y2;
}
export function canPlantTerrace(s,x,y){return featureOpen(s,'terrace')&&isTerraceTile(x,y);}
export function syncTerraceTiles(s){
 if(!featureOpen(s,'terrace'))return 0;
 s.tiles??={};
 let n=0;
 for(let y=TERRACE.y1;y<=TERRACE.y2;y++)for(let x=TERRACE.x1;x<=TERRACE.x2;x++){
  const k=x+','+y;if(!s.tiles[k]){s.tiles[k]=fresh();n++;}
 }
 return n;
}
/** Call before the engine's normal saved-tile/fruit-tree decoding loop. */
export function loadFarmExpansion(s,raw){
 const source=raw?.farmExpansion,r=base();
 for(const k of Object.keys(FARM_FEATURES))r[k]=flag(source,k);
 if(!r.cave)r.mycology=false;
 for(const [id,b] of Object.entries(CAVE_BEDS)){
   const d=source?.harvests?.[id];
   if(r[b.feature]&&Number.isInteger(d)&&d>0&&d<=day(s))r.harvests[id]=d;
 }
 s.farmExpansion=r;syncTerraceTiles(s);
 return r;
}
export function unlockFarmFeature(s,id){
 const f=Object.hasOwn(FARM_FEATURES,id)?FARM_FEATURES[id]:null;
 if(!f)return fail('feature','No se conoce esta obra.');
 if(featureOpen(s,id))return fail('already','Ya está preparado.',{id});
 if(f.requires&&!featureOpen(s,f.requires))return fail('locked','Abre primero la cueva.');
 const missing={};
 for(const [k,n] of Object.entries(f.cost)){
   const have=Math.max(0,Number(k==='money'?s.money:s.inventory?.[k])||0);
   if(have<n)missing[k]=n-have;
 }
 if(Object.keys(missing).length)return fail('cost','Aún faltan materiales y/o soles.',{id,missing,cost:f.cost});
 for(const [k,n] of Object.entries(f.cost)){
   if(k==='money')s.money-=n;
   else if((s.inventory[k]-=n)===0)delete s.inventory[k];
 }
 (s.farmExpansion??=base())[id]=true;
 const plots=syncTerraceTiles(s);
 const msg={terrace:'Bancal abierto. Ya puedes preparar las 45 casillas de cultivo.',cave:'La entrada queda firme. Ya puedes bajar a la cueva.',mycology:'Has preparado los dos nuevos lechos de humus.'};
 return good(msg[id],{id,plots});
}
export function caveYield(s,id){
 const b=Object.hasOwn(CAVE_BEDS,id)?CAVE_BEDS[id]:null;
 if(!b)return null;
 const enabled=featureOpen(s,b.feature),last=s.farmExpansion?.harvests?.[id]||0;
 const remaining=enabled&&last?Math.max(0,last+b.days-day(s)):0;
 return {...b,enabled,ready:enabled&&remaining===0,remaining};
}
export function harvestCave(s,id){
 const y=caveYield(s,id);
 if(!y)return fail('bed','No hay un lecho aquí.');
 if(!y.enabled)return fail('locked','Prepara este lecho antes de recolectar.',{id});
 if(!y.ready)return fail('growing',y.remaining===1?'Podrás recoger mañana.':'Aún necesita '+y.remaining+' días.',{id,days:y.remaining});
 s.inventory??={};s.inventory[y.item]=(s.inventory[y.item]||0)+y.qty;
 (s.farmExpansion.harvests??={})[id]=day(s);
 const name=EXPANSION_ITEMS[y.item]?.name.toLowerCase()||'semilla de fresa de monte';
 return good('Recoges '+y.qty+' × '+name+'.',{id,item:y.item,qty:y.qty,days:y.days});
}
const bedObject=b=>({id:'farm-cave-'+b.id,bed:b.id,kind:b.kind,x:b.x,y:b.y,solid:true,action:'farm-cave-harvest',label:b.name,opts:{bed:b.id}});
const exit={id:'farm-cave-exit',kind:'farm-cave-exit',label:'Salir a la finca',x:CAVE.exitX,y:CAVE.exitY,to:'farm',tx:CAVE.backX,ty:CAVE.backY,action:'travel'};
const W=40,H=30;
const depths={
  10:[16,22],11:[15,24],12:[14,25],13:[13,26],14:[13,26],
  15:[13,27],16:[13,27],17:[14,26],18:[14,26],19:[15,25],
  20:[17,23],21:[20,20],
};
function terrain(){
 const g=Array.from({length:H},()=>Array(W).fill('void'));
 for(const [R,[a,b]] of Object.entries(depths)){
   const y=+R;for(let x=a;x<=b;x++)g[y][x]='woodFloor';
 }
 for(const [x,y] of [[22,13],[23,13],[24,13],[22,14],[23,14],[24,14],[25,14],[22,15],[23,15],[24,15],[23,16],[24,16]])g[y][x]='water';
 return g;
}
export const FARM_CAVE={
 id:CAVE.id,name:CAVE.name,w:W,h:H,tiles:terrain(),indoors:true,
 spawn:{x:CAVE.entryX,y:CAVE.entryY},exits:[exit],
 objects:[
  ...Object.values(CAVE_BEDS).map(bedObject),
  {...FARM_FEATURES.mycology.object},
  {id:'farm-cave-log',kind:'farm-cave-log',x:18,y:11,solid:true,action:'interior-note',label:'Apunte de la despensa',text:'«Coge solo las setas grandes. Dejando las pequeñas, el próximo cesto se llena solo». La humedad no cambia con las estaciones.'},
  {id:'farm-cave-pool',kind:'farm-cave-pool',x:24,y:12,solid:true,action:'interior-note',label:'Remanso',text:'Una gotera mantiene el agua en movimiento. El suelo mojado llega hasta el musgo de la pared.'},
  exit,
 ],
};

/** Arte a 16 píxeles por casilla, expresado en las coordenadas lógicas del mundo. */
function pixelPen(g,X=0,Y=0){
 const r=(c,x,y,w=1,h=1)=>{if(w<=0||h<=0)return;g.fillStyle=c;g.fillRect(X+2*Math.round(x),Y+2*Math.round(y),2*Math.round(w),2*Math.round(h));};
 const l=(c,x,y,a,b)=>{const n=Math.max(Math.abs(x-a),Math.abs(y-b),1);for(let i=0;i<=n;i++)r(c,x+(a-x)*i/n,y+(b-y)*i/n);};
 const e=(c,x,y,rx,ry)=>{for(let v=-ry;v<=ry;v++){const a=Math.round(rx*Math.sqrt(1-v*v/((ry+.36)**2)));r(c,x-a,y+v,a*2+1);}};
 const p=(c,pts)=>{
  const y0=Math.floor(Math.min(...pts.map(pt=>pt[1]))),y1=Math.ceil(Math.max(...pts.map(pt=>pt[1])));
  for(let y=y0;y<y1;y++){
    const ends=[];
    for(let i=0;i<pts.length;i++){
      const [a,b]=pts[i],[u,v]=pts[(i+1)%pts.length];
      if(b<=y&&y<v||v<=y&&y<b)ends.push(a+(u-a)*(y-b)/(v-b));
    }
    ends.sort((a,b)=>a-b);
    for(let i=0;i+1<ends.length;i+=2){const x=Math.ceil(ends[i]),w=Math.floor(ends[i+1])-x+1;r(c,x,y,w);}
  }
 };
 return {r,e,p,l};
}
const hash=(x,y,n=0)=>((Math.imul(x+36,1234567)^Math.imul(y+85,14720893)^Math.imul(n+71,71948737))>>>10)%97;
const stone=['#303f52','#44536a','#5b6878','#788285','#9b9f92'];
const slate=['#2d3349','#414455','#565864','#6d696b','#8b7b76'];
const shore=['#344b58','#45636e','#5c7881','#7a9495','#a0b2a1'];
const moss=['#3c565a','#546d5d','#6d8464','#899769'];
function rock(B,x,y,rx,ry,seed=0,wet=false){
 const {r,p,l}=B,c=wet?shore:stone;
 const shape=[[-1,.3],[-.83,-.2],[-.57,-.76],[-.16,-.95],[.34,-.81],[.72,-.63],[1,.09],[.86,.68],[.28,.85],[-.51,.79]];
 const form=(k,ofx,ofy)=>shape.map(([u,v],i)=>[Math.round(x+u*rx*k+ofx),Math.round(y+v*ry*k+ofy+(i%3===0?(seed%3-1):0))]);
 p(c[0],form(1,1,1));p(c[1],form(.94,0,0));p(c[2],form(.79,-1,-1));p(c[3],form(.58,-2,-2));
 if(rx>5){r(c[4],x-rx*.54,y-ry*.68,Math.max(1,rx*.36));l(c[1],x+rx*.31,y+ry*.2,x+rx*.58,y+ry*.48);}
 for(let k=0;k<Math.floor(rx/3);k++){
  const u=x-rx*.5+hash(seed,k,2)%Math.max(1,Math.floor(rx*.92)),v=y-ry*.37+hash(seed,k,9)%Math.max(1,Math.floor(ry*.78));
  r(k%2?c[3]:c[1],u,v,1+k%2);if(k%3===0&&wet)r(moss[2],u,v-1,2);
 }
}
function lamp(B,x,y,warm=true){
 const {r,e}=B;
 e(warm?'#fad49427':'#c3dca528',x,y+3,11,8);
 e(warm?'#fdac6b32':'#9fcc973d',x,y+3,7,5);
 r('#3a4559',x-3,y-3,7,9);r('#8f7561',x-2,y-2,5,7);
 r(warm?'#dca366':'#a3bb86',x-1,y-1,3,5);r(warm?'#ffe7a4':'#e0e6ad',x-1,y,2,3);
 r('#344253',x-3,y+5,7,2);r('#9f8c6b',x-2,y+5,5);
}
function fungi(B,x,y,k=0,size=0){
 const {r,e}=B;
 const c=[['#6f5756','#a38b73','#d1b894','#eed2a2'],['#754c56','#a76051','#d88458','#efb27b'],['#586c71','#7b8b76','#a2ae87','#d8cfa1']][k];
 const a=3+size,b=2+Math.floor(size/2);
 e('#3e414d',x,y+2,a+1,2);
 r(c[0],x-1,y-2,3,5+Math.floor(size/3));r(c[2],x,y-1,1,4);
 e(c[0],x,y-2,a,b);e(c[1],x-1,y-3,a-1,b);e(c[2],x-1,y-4,a-2,Math.max(1,b-1));
 r(c[3],x-2,y-4,2);
 if(size>0){r(c[1],x+1,y-3,2);r(c[3],x-1,y-5,1);}
}
function herb(B,x,y,ready){
 const {r,l}=B;
 l('#435f57',x,y,x+1,y-(ready?7:4));l('#4e7e64',x-1,y-2,x-3,y-5);r('#689976',x-2,y-4,2);
 l('#84a478',x,y-3,x+3,y-5);
 if(ready){r('#ab7068',x+2,y-5,3,2);r('#df9a81',x+3,y-6,1,2);}else r('#a3ae7a',x+1,y-4,2);
}
function caveDoor(B,ready){
 const {e,r,l,p}=B;
 e('#394f4761',1,5,26,6);
 rock(B,-14,-7,14,9,23,true);rock(B,15,-8,14,10,11,true);
 rock(B,-17,-17,13,13,14);rock(B,15,-18,14,15,16);
 rock(B,-11,-26,15,14,23);rock(B,7,-31,17,13,18);rock(B,16,-24,14,13,22);
 p('#344356',[[ -19,0],[-18,-14],[-15,-24],[-8,-29],[6,-30],[15,-24],[20,-15],[19,0]]);
 p('#222d42',[[-15,0],[-14,-13],[-11,-22],[-7,-26],[4,-27],[12,-22],[16,-14],[17,0]]);
 p('#303a50',[[-12,0],[-11,-8],[-7,-13],[9,-14],[13,-7],[14,0]]);
 r('#817d6e',-18,0,38,3);r('#a7a28a',-16,1,34,2);r('#6c7267',-16,3,34,2);
 for(let i=0;i<9;i++){
   const x=-21+i*5,y=(i%3)-3;
   r(moss[i%4],x,y,(i%3)+2);r(moss[1],x+2,y+1,2);
 }
 if(!ready){
  for(const [x,y,a,b] of [[-13,-15,14,-11],[-13,-7,15,-5],[-10,-2,10,-16]]){
    l('#493f49',x,y+2,a,b+2);l('#946950',x,y,a,b);l('#bc956c',x+1,y-1,a-2,b-1);r('#6d5960',a-1,b);
  }
  for(const [x,y] of [[-13,-7],[-8,-4],[4,-5],[12,-8]])r('#8e7564',x,y,2,3);
 }else{
   r('#604c4d',-15,-22,2,21);r('#a37b58',-14,-22,1,20);r('#604c4d',13,-22,2,20);r('#a37b58',13,-22,1,20);
   r('#66504d',-16,-23,32,3);r('#aa815b',-15,-23,30);lamp(B,-17,-12);
 }
}
export function drawFarmExpansionObject(g,kind,x,y,o={}){
 const B=pixelPen(g,x+16,y+24),{r,l,e,p}=B;
 const state=o.state,open=o.unlocked??(state&&featureOpen(state,kind==='terrace-gate'?'terrace':kind==='farm-cave-cultivate'?'mycology':'cave'));
 if(kind==='farm-cave-door'){
  if(!open&&g.save){
   g.save();g.scale(2,2);
   const painted=drawTaller(g,'cave',x/2+8,y/2+12);
   g.restore();
   if(painted)return true;
  }
  caveDoor(B,open);return true;
 }
 if(kind==='terrace-gate'){
  e('#46574454',0,2,13,3);
  for(const u of [-12,11]){r('#614e4e',u,-11,3,13);r('#9d7958',u,-10,2,11);r('#b99464',u-1,-12,5,2);}
  if(open){r('#856953',-13,-8,7,2);r('#a9895e',-12,-8,5);r('#856953',7,-8,7,2);r('#a9895e',8,-8,5);}
  else {r('#584952',-12,-8,24,7);r('#956c52',-11,-8,22,2);r('#b89164',-10,-8,20);r('#a98058',-11,-4,22,2);}
  r('#4f4a50',-7,-16,13,6);r('#a58157',-6,-16,11,5);r('#d8b27b',-6,-16,10);r('#684b4b',-4,-14,7);
  return true;
 }
 if(kind==='farm-cave-exit'){
   r('#292d42',-8,-10,16,10);r('#586364',-8,-5,16,2);r('#8a8e7d',-7,-5,14);r('#656f6a',-8,-1,16,2);r('#a5a58b',-7,-1,14);
   return true;
 }
 if(kind==='farm-cave-log'||kind==='farm-cave-cultivate'){
   e('#34364965',1,1,10,2);r('#453d4b',-7,-9,15,7);r('#7e6256',-6,-9,13,4);r('#a78361',-7,-9,14);
   for(const u of [-6,5]){r('#493e49',u,-4,2,6);r('#91715b',u,-5,1,5);}
   if(kind==='farm-cave-log'){r('#a57e64',-6,-12,11,3);r('#ceb286',-5,-12,10,3);r('#6d5660',-1,-12,1,3);r('#82696a',1,-11,3);}
   else {
    r('#655b55',-7,-13,15,4);r(open?'#6c8365':'#91765b',-6,-13,13,3);
    for(let i=0;i<5;i++)r(open?moss[2]:'#a99269',-5+i*2,-13,1,2);
   }
   return true;
 }
 if(kind==='farm-cave-mushrooms'||kind==='farm-cave-seedlings'){
  const bed=o.bed,stateBed=state&&caveYield(state,bed),ready=o.ready??stateBed?.ready??false,enabled=o.enabled??stateBed?.enabled??(bed==='oyster');
  e('#2534437d',0,1,12,4);p('#3c4651',[[-12,-1],[-9,-9],[9,-9],[13,-1],[9,4],[-11,3]]);
  e(enabled?'#635850':'#514c54',0,-2,9,4);r('#88796a',-8,-1,5);r('#7e7064',6,-1,4);
  if(!enabled){r('#686060',-4,-3,8,2);r('#867667',-2,-5,6);return true;}
  if(kind==='farm-cave-seedlings')for(const [u,v] of [[-5,-4],[2,-5],[6,-3],[-2,0]])herb(B,u,v,ready);
  else{
   const k=bed==='lantern'?1:0;
   fungi(B,-5,-3,k,ready?2:0);fungi(B,4,-3,k,ready?3:0);
   if(ready){fungi(B,0,-6,k,1);fungi(B,-1,0,k,0);if(bed==='lantern')e('#d599552b',3,-7,10,5);}
  }
  return true;
 }
 if(kind==='farm-cave-pool'){rock(B,-3,-5,9,5,4,true);rock(B,5,-4,6,5,9,true);return true;}
 return false;
}
const caveBounds={x:12,y:9,w:17,h:14};
let caveArt;
function caveBack(g){
 const {x:x0,y:y0}=caveBounds;
 const B=pixelPen(g),{r,l,p,e}=B,tx=x=>(x-x0)*16,ty=y=>(y-y0)*16;
 for(const [key,[a,b]] of Object.entries(depths)){
   const y=+key,Y=ty(y);
   r(slate[0],tx(a)-8,Y-6,(b-a+1)*16+16,27);
 }
 // Uneven lower ledges and roof shelves. All edges follow the same walkable map.
 for(const [key,[a,b]] of Object.entries(depths)){
   const y=+key,Y=ty(y);
   for(let x=a;x<=b;x++){
    const X=tx(x),n=hash(x,y);
    r(stone[n%4===0?1:2],X,Y,16,16);r(stone[1],X,Y+15,16);
    r(stone[3],X+1,Y+1,Math.max(2,n%10));r(slate[2],X+8,Y+12,6);
    for(let i=0;i<7;i++){
     const a=1+hash(x+i,y,4)%14,b=1+hash(x,y+i,7)%14;
     r([stone[1],stone[2],stone[3],slate[2]][i%4],X+a,Y+b,i%3+1);
    }
    if(n%7===0){r(moss[0],X+3,Y+6,5,2);r(moss[2],X+4,Y+5,4);}
    if(n%4===2){l(stone[1],X+5,Y+2,X+8,Y+6);l(stone[1],X+8,Y+6,X+5,Y+8);r(stone[3],X+8,Y+7,2);}
   }
 }
 for(const [key,[a,b]] of Object.entries(depths)){
   const y=+key,Y=ty(y);
   if(y!==21){
    for(const [x,d] of [[a,-1],[b+1,1]]){
     const u=tx(x),q=hash(x,y);
     r('#343f52',u+(d<0?-5:0),Y,5,16);
     rock(B,u+d*3,Y+3,5+q%5,4+q%6,q,q%4===0);
     if(q%2)rock(B,u+d*3,Y+11,4+q%3,6,q+1,false);
    }
   }
   const above=depths[y-1]||[99,-1];
   for(let x=a;x<=b;x++)if(x<above[0]||x>above[1]){
    const X=tx(x),q=hash(x,y,13);
    rock(B,X+8,Y-4,9,7+(q%4),q,false);rock(B,X+1,Y-1,6,5,q+9,true);
    if(q%4===0)p('#566b77',[[X+2,Y-3],[X+8,Y-3],[X+6,Y+7],[X+4,Y+8]]);
    if(q%5===0){r(moss[2],X+5,Y+4,4);r(moss[1],X+4,Y+6,6);}
   }
 }
 const water=FARM_CAVE.tiles;
 for(let y=12;y<=17;y++)for(let x=21;x<=26;x++)if(water[y]?.[x]==='water'){
  const X=tx(x),Y=ty(y),above=water[y-1]?.[x],east=water[y]?.[x+1],west=water[y]?.[x-1],south=water[y+1]?.[x];
  r('#30495e',X,Y,16,16);r('#3f6678',X+1,Y+1,14,14);
  if(above!=='water')r('#637f80',X,Y+1,16,3);
  if(east!=='water')r('#405560',X+14,Y+1,2,16);
  if(west!=='water')r('#5e7a80',X,Y,3,16);
  if(south!=='water')r('#455e66',X,Y+13,16,3);
  if(above==='water')r('#3f6678',X+1,Y,14,3);
  if(east==='water')r('#3f6678',X+13,Y+2,3,13);
  if(west==='water')r('#3f6678',X,Y+2,3,13);
  if(south==='water')r('#3f6678',X+1,Y+13,14,3);
  for(let i=0;i<5;i++){
   const a=2+hash(x,y+i,6)%10,b=3+hash(x+i,y,9)%10;
   r(['#547988','#75979b','#669292','#526d83','#385b70'][i],X+a,Y+b,1+(i%4));
  }
 }
 for(const [x,y] of [[14,13],[25,12],[26,18],[15,19]])lamp(B,tx(x)+8,ty(y)+9,x!==25);
 for(const [x,y,k] of [[13,16,2],[16,12,2],[20,10,1],[24,18,0],[22,20,2],[18,20,2],[26,15,2],[22,16,2],[16,15,2]]){
  const u=tx(x)+7,v=ty(y)+7;
  fungi(B,u,v,k,1);fungi(B,u+3,v+3,k,0);r(moss[2],u+1,v+4,4);
 }
 e('#ebbd8a2c',tx(20)+8,ty(20)+10,18,13);e('#ebbd8a28',tx(20)+8,ty(21)+1,13,9);
}
// Shared world-stage painter, cached because the cave geology never changes on harvest.
export function drawFarmCave(g){
 const {x,y,w,h}=caveBounds;
 if(!caveArt){
  if(typeof OffscreenCanvas!=='undefined')caveArt=new OffscreenCanvas(w*32,h*32);
  else if(typeof document!=='undefined'){caveArt=document.createElement('canvas');caveArt.width=w*32;caveArt.height=h*32;}
  if(caveArt)caveBack(caveArt.getContext('2d'));
 }
 if(caveArt)g.drawImage(caveArt,x*32,y*32);
 else if(g.save){g.save();g.translate(x*32,y*32);caveBack(g);g.restore();}
 return true;
}
// Static border dressing, kept clear from all new plantable tiles.
export function drawFarmTerrace(g,o={}){
 const B=pixelPen(g,(TERRACE.x1-1)*32,(TERRACE.y1-1)*32),{r}=B;
 const open=o.unlocked??(o.state&&featureOpen(o.state,'terrace')),w=TERRACE.plots/(TERRACE.y2-TERRACE.y1+1)*16;
 for(let u=16;u<16+w;u+=10){
  const y=15+(open?0:hash(u,7)%3-1);
  const a=Math.min(11,16+w-u);
  r(stone[0],u,y-4,a,5);r(open?stone[2]:slate[2],u+1,y-4,a-1,4);
  r(open?stone[4]:moss[2],u+2,y-5,a-3);
 }
 for(let v=17;v<96;v+=10)for(const u of [12,16+w]){
  r(stone[0],u,v,4,8);r(open?stone[2]:slate[2],u,v,3,7);r(open?stone[4]:moss[2],u,v,2,3);
 }
 return true;
}
