/** Nora's sawmill shop and a functional annex to the farmhouse. */
import {ART_UNITS_PER_PIXEL as U,TILE_PIXELS as T} from './pixel-grid.mjs';
export const NORA_ROOM='room-nora';
export const NORA_PINE={x:31,y:8,backX:31,backY:9};
export const WORK_ORDERS=Object.freeze({
 workroom:{name:'Ala de la casa',cost:{money:420,wood:18,stone:10},description:'Añade una sala de desayuno a la derecha de tu cocina. La despensa repone hasta 30 de energía una vez al día.'},
 industrial_kiln:{name:'Horno de tiro largo',cost:{money:520,stone:18,copper:6,coal:2},description:'El horno de Nora funde dos lingotes con un carbón en 55 minutos. Colócalo en tu parcela.'}
});
export function loadNora(s,raw){
 s.houseAnnex=raw?.houseAnnex===true;
 s.annexDay=Number.isInteger(raw?.annexDay)?Math.max(0,Math.min(s.day,raw.annexDay)):0;
}
export function buyNora(s,id){
 const order=Object.hasOwn(WORK_ORDERS,id)?WORK_ORDERS[id]:null;
 if(!order)return {ok:false,message:'Nora no tiene ese encargo.'};
 if(id==='workroom'&&s.houseAnnex)return {ok:false,message:'El ala de la casa ya está construida.'};
 if(!Object.entries(order.cost).every(([k,n])=>k==='money'?s.money>=n:(s.inventory[k]||0)>=n))return {ok:false,message:'Te faltan soles o materiales.'};
 for(const [k,n] of Object.entries(order.cost))if(k==='money')s.money-=n;else s.inventory[k]-=n;
 if(id==='workroom')s.houseAnnex=true;else s.inventory.industrial_kiln=(s.inventory.industrial_kiln||0)+1;
 return {ok:true,message:id==='workroom'?'Nora ha abierto el ala este de tu casa.':'Llévate el horno de Nora y colócalo en un bancal libre.'};
}
export function eatAnnex(s){
 if(!s.houseAnnex||s.annexDay===s.day||s.energy>=s.maxEnergy)return {ok:false,message:s.annexDay===s.day?'La merienda vuelve mañana.':'No necesitas comer ahora.'};
 const n=Math.min(30,s.maxEnergy-s.energy);s.energy+=n;s.annexDay=s.day;
 return {ok:true,message:'Pan tibio, aceite y sal. Recuperas '+n+' de energía.'};
}
export function installAnnex(house){
 if(house.objects.some(o=>o.id==='annex-food'))return;
 for(let y=12;y<=17;y++)for(let x=28;x<=33;x++)house.tiles[y][x]='woodFloor';
 house.objects.push(
  {id:'annex-food',kind:'annex-tray',x:31,y:14,solid:true,label:'Desayuno de la despensa',action:'workroom-rest'},
  {id:'annex-cup',kind:'nora-cabinet',x:33,y:12,solid:true,label:'Alacena de castaño',action:'interior-note',text:'Nora ha aprovechado los nudos de la madera para que parezcan estrellas.'});
}
const prop=(id,kind,x,y,label,text,extra={})=>({id,kind:'nora-'+kind,x,y,solid:true,label,text,...(text?{action:'interior-note'}:{}),...extra});
export function makeNoraRoom(pin=NORA_PINE){
 const tiles=Array.from({length:30},()=>Array(40).fill('void'));
 for(let y=9;y<=19;y++)for(let x=12;x<=27;x++)tiles[y][x]=y<12?'wall':'woodFloor';
 tiles[20][20]='woodFloor';
 const exit={id:'nora-exit',kind:'room-exit',action:'travel',label:'Volver al pinar',x:20,y:20,to:'pine-pass',tx:pin.backX,ty:pin.backY};
 return {id:NORA_ROOM,name:'Taller de Nora',indoors:true,w:40,h:30,tiles,spawn:{x:20,y:19},exits:[exit],objects:[
   prop('nora-counter','counter',20,15,'Mostrador de Nora',null,{action:'carpenter',hitbox:{x:18,y:15,w:5,h:1}}),
   prop('nora-saw','saw',14,14,'Sierra de banco','La guía está hecha de haya. Nora imprime una marca en cada tabla antes del primer corte.'),
   prop('nora-oven','furnace',25,13,'Prototipo de tiro largo','Dos cámaras comparten el mismo conducto. El calor no se pierde entre tandas.'),
   prop('nora-wood','logs',26,17,'Madera curada','Cada lote lleva una raya que indica el año en que se cortó.'),
   prop('nora-plans','plans',15,17,'Planos de la finca','La primera ampliación aprovecha la sombra de la cocina y abre una habitación hacia el este.'),
   prop('nora-shelf','cabinet',13,12,'Armario de herramientas'),
   {id:'nora',npc:'nora',kind:'npc',x:17,y:14,action:'talk',label:'Nora'},exit]};
}
export function installNora(map,pin=NORA_PINE){
 if(!map)return;
 const {x,y}=pin;
 if(!map.objects.some(o=>o.id==='nora-door'))map.objects.push({
  id:'nora-door',kind:'nora-cabin',x,y,solid:true,hitbox:{x:x-3,y:y-3,w:7,h:4},label:'Entrar · Taller de Nora',action:'door',
  to:NORA_ROOM,tx:20,ty:19
 });
}
const ink='#40373a',oak='#79523f',wood='#a77250',lit='#e8b279',clay='#b96b52',dark='#556553',teal='#638579',mint='#abc195',cream='#ead9aa';
const b=(g,k,x,y,w=1,h=1)=>{if(w>0&&h>0){g.fillStyle=k;g.fillRect(Math.floor(x)*U,Math.floor(y)*U,w*U,h*U);}};
function wafer(g,x,y,w,h,m=[ink,oak,wood,lit]){
 b(g,m[0],x,y,w,h);b(g,m[1],x+1,y+1,w-2,h-2);b(g,m[2],x+2,y+2,w-4,h-4);b(g,m[3],x+3,y+2,w-6,1);
}
function glass(g,x,y,w,h){
 wafer(g,x,y,w,h,[ink,oak,teal,mint]);
 b(g,'#9cc0ae',x+2,y+3,w-4,2);b(g,'#759c99',x+3,y+5,w-6,h-7);
 b(g,cream,x+(w>>1),y+2,1,h-4);b(g,cream,x+2,y+(h>>1),w-4,1);
 b(g,lit,x-2,y+h-1,w+4,2);
}
function planks(g,x,y,w,h,floor=false){
 const pal=floor?['#a37c58','#b1865e','#b48d62','#bc9063']:['#816d57','#9b7d60','#ae9170','#b79a77'];
 b(g,pal[0],x,y,w,h);
 for(let row=0;row<Math.floor(h/5);row++){
   const Y=y+row*5;b(g,pal[(row%3)+1],x,Y,w,4);b(g,floor?'#cf9b6b':'#ccb38a',x,Y,w);
   for(let j=8+(row*7)%21;j<w-3;j+=22){
     b(g,pal[0],x+j,Y,1,4);b(g,pal[0],x+j+2,Y+2,3+((row+j)%7),1);
   }
 }
}
function colouredRug(g,x,y,w,h){
 wafer(g,x,y,w,h,[ink,dark,teal,mint]);
 for(let i=4;i<w-3;i+=4){b(g,cream,x+i,y+2,2,1);b(g,cream,x+i,y+h-3,2,1);}
 for(let j=7;j<h-5;j+=9){b(g,dark,x+5,y+j,w-10,1);b(g,mint,x+(w>>1)-2,y+j-1,5,3);}
}
function wallRack(g,x,y,w){
 wafer(g,x,y,w,16,[ink,oak,'#544641',lit]);
 for(let i=4;i<w-2;i+=6){b(g,lit,x+i,y+4,1,8);b(g,'#aabbab',x+i-1,y+4+(i%3),3,2);b(g,clay,x+i-1,y+10,3,3);}
}
function cabin(g,X,Y){
 g.save();g.translate(X,Y);
 b(g,'#3b373343',-54,8,113,6);
 wafer(g,-52,-45,104,52);
 planks(g,-50,-44,100,51);
 for(const x of [-51,-25,24,49]){b(g,oak,x,-45,3,53);b(g,lit,x+1,-16,1,20);}
 b(g,ink,34,-74,9,38);b(g,clay,35,-73,7,30);b(g,'#e5a464',36,-74,5,2);
 for(let j=0;j<28;j++){
  const w=Math.min(56,j*2+9);
  b(g,ink,-w,-69+j,w*2+1);
  if(w>12){b(g,dark,-w+1,-69+j,w*2-1);b(g,j%4>0?teal:'#829979',-w+3,-69+j,w*2-5);}
 }
 for(let x=-44;x<46;x+=7)for(let y=-44;y>-64;y-=4)if(Math.abs(x)<(y+70)*2+8)
  b(g,(x+y)%3?'#547065':'#abc195',x,y,4,1);
 b(g,oak,-55,-43,111,5);b(g,lit,-53,-44,109,2);
 for(const x of [-42,15])glass(g,x,-33,23,20);
 wafer(g,-9,-28,19,35,[ink,oak,dark,mint]);b(g,'#29333a',-5,-24,12,26);
 b(g,oak,-10,-4,20,11);b(g,lit,-10,0,20,2);b(g,'#b99f7c',-13,6,25,3);
 b(g,ink,25,-40,17,7);b(g,wood,26,-39,15,5);b(g,cream,29,-36,8,1);b(g,'#cfcea2',32,-38,3,2);
 for(let i=0;i<5;i++)wafer(g,-47+i*3,2-(i%3),9,7,[ink,oak,wood,lit]);
 g.restore();
}
export function drawNoraRoom(g){
 g.save();g.translate(12*T*U,9*T*U);
 b(g,'#342f38',-6,-3,268,185);b(g,'#655f57',-5,-2,266,180);
 planks(g,0,0,256,50);planks(g,0,49,256,127,true);
 b(g,'#755543',0,48,256,6);b(g,lit,0,52,256,1);
 for(const x of [0,77,173,252]){b(g,oak,x,0,4,52);b(g,lit,x+1,0,1,49);}
 glass(g,27,17,34,25);glass(g,186,14,39,26);wallRack(g,90,17,69);
 b(g,'#ecc5822e',31,54,24,17);b(g,'#ecc58238',192,54,28,21);
 colouredRug(g,93,115,78,43);planks(g,128,173,16,14,true);
 g.restore();
}
export function drawAnnex(g){
 g.save();g.translate(28*T*U,9*T*U);
 b(g,'#4e4949',-2,-3,102,148);b(g,oak,0,0,96,144);
 planks(g,0,0,96,49);planks(g,0,49,96,93,true);
 b(g,lit,0,48,96,2);glass(g,29,13,35,27);b(g,'#ffeebc40',33,52,27,40);
 for(let i=3;i<88;i+=7){b(g,cream,i,56,2,1);b(g,'#9da98b',i,60,4,2);}
 colouredRug(g,21,63,59,46);b(g,dark,-2,142,101,4);b(g,cream,0,142,97,1);
 b(g,'#b2865d',-5,88,7,49);b(g,lit,-3,87,6,2);
 g.restore();
}
export function drawCarpenter(g,kind,x,y,o={}){
 if(kind==='nora-cabin'){cabin(g,x+16,y+20);return true;}
 if(!['nora-saw','nora-furnace','nora-counter','nora-cabinet','nora-logs','nora-plans','annex-tray','industrial_kiln'].includes(kind))return false;
 g.save();g.translate(x+16,y+22);
 if(kind==='nora-counter'){
  wafer(g,-38,-9,76,15,[ink,oak,wood,lit]);b(g,cream,-39,-9,78,2);
  for(let i=-34;i<29;i+=13){wafer(g,i,-5,9,8);b(g,lit,i+2,-2,6);}
  for(let i=0;i<3;i++){b(g,ink,11+i*5,-13,4,4);b(g,'#f3d9ac',12+i*5,-12,2,2);}
 }else if(kind==='nora-furnace'||kind==='industrial_kiln'){
  const active=kind==='nora-furnace'||o.status==='working',hot=o.status==='ready';
  wafer(g,-8,-19,17,25,[ink,'#705a60','#ab7a68','#d8b099']);
  wafer(g,3,-24,5,9,[ink,dark,teal,mint]);b(g,ink,1,-24,9,2);
  wafer(g,-6,-12,13,7,[ink,dark,'#785543',lit]);b(g,ink,-5,-10,8,4);
  wafer(g,-6,-3,13,6,[ink,dark,'#49434a','#a29b83']);b(g,hot?'#ece7c0':active?'#e57c58':'#4a3d40',-3,-9,5,2);
  if(active){b(g,'#f1ae72',-3,-8,3,1);if(Math.floor((o.time||0)/280)%3===1)b(g,'#f8cb8a',0,-10,2,1);}
  if(hot){b(g,cream,-1,-17,1,5);b(g,cream,-3,-15,5,1);}
 }else if(kind==='nora-saw'){
  wafer(g,-18,-9,36,15);b(g,oak,-15,-2,3,9);b(g,oak,13,-2,3,9);b(g,lit,-15,-10,30,3);
  b(g,ink,-3,-13,14,3);b(g,'#aabad0',-3,-12,12,2);for(let i=-3;i<10;i+=3)b(g,'#d7dbc5',i,-13,1,2);
 }else if(kind==='nora-cabinet'){
  wafer(g,-8,-21,16,27,[ink,dark,teal,mint]);
  for(let j=-16;j<2;j+=6){b(g,ink,-6,j,12,1);b(g,cream,-1,j+2,2,1);}
 }else if(kind==='nora-logs'){
  for(let i=-3;i<=3;i++)wafer(g,i*3-5,1-(i%3)*2,9,5);
 }else{
  wafer(g,-10,-7,20,13);b(g,lit,-10,-8,20,2);
  if(kind==='annex-tray'){
    b(g,cream,-7,-7,12,5);b(g,'#d09052',-6,-8,6,4);b(g,'#79a38a',5,-10,3,5);b(g,'#faf1be',5,-9,2);
  }else{
    b(g,cream,-7,-8,13,6);b(g,teal,-5,-7,6,1);b(g,dark,-2,-6,5,1);b(g,ink,6,-6,4,2);
  }
 }
 g.restore();return true;
}
