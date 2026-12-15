/** Interiores de la Villa de la Sal. Las casillas conservan las reglas de map.mjs. */
const W=40,H=30,T=32;
const doors=[
 ['town',7,9,'home-limonero','Casa del Limonero'],
 ['town',29,11,'home-alba','Casa de Alba'],
 ['town',33,12,'home-loma','Casa de la Loma'],
 ['town',10,20,'home-mirador','Casa del Mirador'],
 ['town',26,21,'home-patio','Casa del Patio'],
 ['town',14,8,'store-alacena','La Alacena'],
 ['town',23,8,'store-herreria','Herrería de Maia'],
 ['town',27,7,'archive-elio','Archivo de la Sal',true],
 ['beach',17,12,'room-faro','Faro de los Veleros',true],
];
export const VILLAGE_DOORS=Object.freeze(doors.map(([map,x,y,to,label,additional=false])=>Object.freeze({map,x,y,to,label,additional,tx:20,ty:19,backX:x,backY:y+1})));
export const villageDoor=(map,x,y)=>VILLAGE_DOORS.find(d=>d.map===map&&d.x===x&&d.y===y);
const b=(kind,x,y,label=null,text=null,extra={})=>({kind:'room-'+kind,x,y,solid:true,label,text,...(text?{action:'interior-note'}:{}),...extra});
const actor=(npc,x,y,label)=>({id:npc,kind:'npc',npc,x,y,label,solid:false,action:'talk',away:false});
const homes=[
 {id:'home-limonero',size:[14,25],theme:'citron',paint:'produce',npc:actor('irene',22,15,'Irene'),props:[
  b('bed',15,13),b('oven',24,13,'Horno de Irene','Quedan dos bandejas calientes. Irene les ha dado la vuelta para que se enfríen por igual.'),b('book',19,13,'Libreta de masas','«Con lluvia tarda más». Debajo, en letra más pequeña: «No abrir el horno solo para mirar».'),
  b('table',17,16,'Mesa de amasar','Un poco de harina se ha quedado en la veta de la madera. En el rodillo hay marcas de cuatro tamaños de pan.'),b('basket',23,17),b('cabinet',14,15)
 ]},
 {id:'home-alba',size:[14,26],theme:'sage',paint:'flowers',npc:actor('alba',21,15,'Alba'),props:[
  b('cabinet',15,13),b('plant',25,13),b('bed',24,14),b('basket',14,16),b('plant',26,17),
  b('table',17,16,'Macetas de la plaza','Una de las macetas tiene el nombre de quien la plantó: «Alba, nueve años». Parece haber aguantado bien.')
 ]},
 {id:'home-loma',size:[13,26],theme:'ink',paint:'map',npc:actor('elio',22,15,'Elio'),props:[
  b('shelf',14,13),b('shelf',15,13),b('bed',25,13),b('chair',25,16),b('book',19,14,'Plano enrollado','Elio dibuja aquí los caminos que no salen en los planos. Hay una flecha a la finca pintada con tinta verde.'),b('cabinet',13,17)
 ]},
 {id:'home-mirador',size:[14,27],theme:'honey',paint:'hills',npc:actor('bruna',22,15,'Bruna'),props:[
  b('bed',15,13),b('basket',25,13),b('cabinet',26,14),b('plant',16,17),b('chair',25,17),
  b('hive',19,14,'Marco de colmena','Entre dos listones queda una línea de cera dorada. La caja huele a romero, aunque está vacía.')
 ]},
 {id:'home-patio',size:[14,26],theme:'sea',paint:'tools',npc:actor('dario',21,15,'Darío'),props:[
  b('bed',15,13),b('basket',16,15),b('workbench',24,13,'Banco de carpintero','Tiene una prensa, dos formones y tres cuñas hechas con sobras de madera.'),b('cabinet',25,16),b('chair',24,17),
  b('table',19,14,'Piezas de castaño','Dos tablas emparejadas llevan una cruz a lápiz. Darío las ha dejado preparadas para el próximo banco de la plaza.')
 ]},
 {id:'store-alacena',size:[12,27],theme:'citron',paint:'produce',npc:actor('vera',17,14,'Vera'),props:[
  b('shelf',13,13),b('shelf',14,13),b('crate',25,13),b('crate',26,13),b('basket',13,17),b('plant',26,17),
  b('counter',20,15,'Mostrador de semillas y cosechas',null,{action:'shop',hitbox:{x:18,y:15,w:5,h:1}}),
  b('book',25,16,'Lista de la semillería','Semillas de la estación y un trato sencillo: los productos que vendes aquí se pagan en el acto.')
 ]},
 {id:'store-herreria',size:[12,27],theme:'ember',paint:'tools',npc:actor('maia',17,14,'Maia'),props:[
  b('shelf',13,13),b('kiln',25,13,'Fragua del taller','La forja está tibia. Sobre el banco hay una pieza separada del resto, para dejarla enfriar.'),b('crate',26,16),b('anvil',14,17),
  b('counter',20,15,'Mostrador de la herrería',null,{action:'upgrade',hitbox:{x:18,y:15,w:5,h:1}}),b('cabinet',13,16),
  b('book',24,17,'Pedidos de Maia','Un mango corto, dos bisagras y una regadera. Maia ha subrayado la regadera dos veces.')
 ]},
 {id:'archive-elio',size:[12,27],theme:'ink',paint:'map',npc:actor('elio',22,15,'Elio'),props:[
  b('shelf',13,13),b('shelf',15,13),b('shelf',23,13),b('shelf',26,13),b('chair',19,17),b('chair',22,17),
  b('book',17,15,'Libro de entrada','La primera aportación fue una piedra sin nombre, encontrada en el pilón de la plaza. El asiento sigue abierto.')
 ]},
 {id:'room-faro',size:[15,25],theme:'sea',paint:'light',npc:actor('simon',22,15,'Simón'),props:[
  b('rope',16,13),b('basket',24,13),b('cabinet',25,16),b('lantern',20,13,'Lente del faro','La lente devuelve siete reflejos de cada cosa. Un pequeño golpe en el cristal desvía el último hacia el techo.'),
  b('table',17,16,'Cuaderno de mar','Jueves: mar de fondo. Viernes: igual, pero el gato sí salió.')
 ]}
];
function box(m,k,a,b,c,d){for(let y=b;y<=d;y++)for(let x=a;x<=c;x++)m.tiles[y][x]=k;}
function make(record){
 const {id,size:[a,z],npc,props,theme,paint}=record,d=VILLAGE_DOORS.find(x=>x.to===id);
 const m={id,name:d.label,w:W,h:H,tiles:Array.from({length:H},()=>Array(W).fill('void')),objects:[],exits:[],spawn:{x:20,y:19},indoors:true,theme,paint,room:{left:a,right:z,back:9,front:20}};
 box(m,'wall',a-1,9,z+1,19);box(m,'woodFloor',a,12,z,19);box(m,'woodFloor',20,20,20,20);
 for(const [i,p] of [...props,npc].entries())m.objects.push({id:id+'-'+i,opts:{theme,seed:i*71},...p});
 const exit={id:id+'-return',x:20,y:20,to:d.map,tx:d.backX,ty:d.backY,label:'Salir a '+(d.map==='town'?'la Villa de la Sal':'la playa'),action:'travel'};
 m.objects.push({...exit,kind:'room-exit'});m.exits.push(exit);
 return m;
}
export const VILLAGE_INTERIORS=Object.freeze(Object.fromEntries(homes.map(o=>[o.id,make(o)])));
export const isVillageInterior=id=>Object.hasOwn(VILLAGE_INTERIORS,id);
function resident(npc,minute){
 const t=Number.isFinite(minute)?minute:360;
 switch(npc){
  case 'vera': return t>=375&&t<550?'store-alacena':null;
  case 'alba': return t>=1070||t<430?'home-alba':null;
  case 'elio': return t>=1120?'home-loma':t>=690&&t<830?'archive-elio':null;
  case 'bruna':return t>=1100||t<455?'home-mirador':null;
  case 'irene':return 'home-limonero';
  case 'dario':return 'home-patio';
  case 'maia':return t>=1120||t<475?'store-herreria':null;
  case 'simon':return t>=1040||t>=425&&t<500?'room-faro':null;
  default:return null;
 }
}
export const villagerIndoors=(npc,minute)=>resident(npc,minute)!==null;
export function scheduleVillageInteriors(minute){
 for(const m of Object.values(VILLAGE_INTERIORS))for(const o of m.objects)if(o.npc)o.away=resident(o.npc,minute)!==m.id;
}
scheduleVillageInteriors(360);

const tones={
 citron:{wall:'#dbb486',lite:'#efd0a0',edge:'#ad7961',floor:['#a97862','#b68567','#c49670'],rug:['#805f5e','#d19b78','#e9c18d'],wood:['#724f50','#a47a57','#ca9b64']},
 sage:{wall:'#ccb98c',lite:'#e3cfa3',edge:'#998365',floor:['#967a59','#a78860','#b29269'],rug:['#4d7971','#83a286','#c5c892'],wood:['#67574a','#92774f','#b59c64']},
 ink:{wall:'#b9adac',lite:'#d6c6b7',edge:'#8d7680',floor:['#896b61','#9c7969','#ae8b74'],rug:['#59617a','#857a93','#cbac9f'],wood:['#584951','#815e57','#a27863']},
 honey:{wall:'#d6b781',lite:'#f0cd97',edge:'#ad8964',floor:['#a27d57','#b08c5e','#c29c65'],rug:['#875f53','#cf985d','#efbd79'],wood:['#705642','#a57c51','#c99d5d']},
 sea:{wall:'#a0b7ad',lite:'#c9ceaf',edge:'#718d86',floor:['#8e7965','#a0886d','#b29a79'],rug:['#466a83','#6c939b','#c4c7a2'],wood:['#575860','#7d7770','#ab987d']},
 ember:{wall:'#a99b96',lite:'#caafa0',edge:'#7d6869',floor:['#816561','#94756a','#a58572'],rug:['#6d535f','#a37571','#d5a580'],wood:['#624b4e','#86655d','#ad8267']},
};
const R=(g,c,x,y,w=1,h=1)=>{g.fillStyle=c;g.fillRect(Math.floor(x),Math.floor(y),w,h);};
const e=(g,c,x,y,a,b)=>{for(let v=-b;v<=b;v++){const n=Math.round(a*Math.sqrt(1-v*v/((b+.5)**2)));R(g,c,x-n,y+v,n*2+1);}};
function rug(g,x,y,w,h,p){
 const [shade,base,stitch]=p.rug;
 R(g,'#674c4a60',x+2,y+5,w,h);
 R(g,shade,x,y,w,h);R(g,base,x+4,y+4,w-8,h-8);
 R(g,stitch,x+7,y+6,w-14,2);R(g,stitch,x+7,y+h-8,w-14,2);
 for(let u=10;u<w-10;u+=10){R(g,stitch,x+u,y-3,3,3);R(g,stitch,x+u,y+h,3,3);}
 for(let u=13;u<w-9;u+=16)for(let v=13;v<h-8;v+=13){R(g,shade,x+u,y+v,5,1);R(g,stitch,x+u+2,y+v-2,1,5);}
}
function picture(g,x,y,p,name){
 const [sh,md,hi]=p.wood;const [edge,blue,sun]=p.rug;
 R(g,sh,x,y,35,26);R(g,hi,x+1,y+1,33,23);R(g,md,x+3,y+3,29,20);R(g,'#c7c9a9',x+5,y+5,25,16);
 if(name==='flowers'||name==='botany'||name==='produce'){
  for(const [u,v] of [[9,11],[15,9],[22,12]]){R(g,'#639577',x+u+1,y+v,2,18-v);R(g,'#cd8870',x+u,y+v,4,3);R(g,'#e5b283',x+u+1,y+v-1,2);}
 }else if(name==='map'||name==='tools'){
  R(g,'#c09d77',x+5,y+5,25,16);
  for(let i=0;i<17;i++){R(g,blue,x+8+i,y+9+Math.round(4*Math.sin(i/4)),2);if(i%5===0)R(g,edge,x+7+i,y+16,3,2);}
 }else{
  R(g,blue,x+5,y+13,25,8);e(g,sun,x+12,y+10,3,3);
  R(g,edge,x+18,y+15,7,2);R(g,'#f1d8a4',x+20,y+8,2,7);R(g,'#f1d8a4',x+22,y+10,2,4);
 }
}
export function drawVillageInterior(g,id){
 const m=VILLAGE_INTERIORS[id];if(!m)return false;
 const a=m.room.left*T,z=(m.room.right+1)*T,w=z-a,p=tones[m.theme];
 const l=a-27,r=z+27,top=9*T,fy=12*T,bottom=20*T;
 R(g,'#272d36',l-5,top-5,r-l+10,bottom-top+13);
 R(g,'#5d5059',l,top,r-l,bottom-top+3);
 R(g,p.edge,l+3,top+3,r-l-6,bottom-top-2);
 R(g,p.wall,a,top+5,w,fy-top-5);R(g,p.lite,a,top+8,w,20);
 for(let j=top+35;j<fy-9;j+=19) for(let u=a+(((j>>1)%2)*17);u<z-14;u+=37){
  R(g,p.lite,u+5,j,13,1);R(g,p.edge,u+16,j+3,3,1);
 }
 R(g,p.edge,a,fy-13,w,13);R(g,p.lite,a,fy-12,w,2);
 const backShadow=fy+15;
 R(g,p.floor[0],a,fy,w,bottom-fy);R(g,p.floor[1],a,backShadow,w,bottom-backShadow);
 for(let y=fy+1;y<bottom;y+=8){
  const shift=Math.floor(y/8)%4*11;
  R(g,p.floor[0],a,y,w,1);
  for(let x=a-40+shift;x<z;x+=47){
   if(x>a&&x<z)R(g,p.floor[0],x,y,1,8);
   if(x>a+4&&x+17<z)R(g,p.floor[2],x+4,y+2,13+Math.floor(x%5),1);
  }
 }
 R(g,'#5f4b5450',a,fy,w,10);
 for(const x of [a-20,z]){R(g,p.edge,x,top+5,20,bottom-top-5);R(g,p.lite,x+2,top+5,4,bottom-top-5);R(g,p.wall,x+7,top+6,3,bottom-top-11);}
 for(const x of [a+37,z-74]){
  R(g,'#725b62',x-3,top+30,40,44);R(g,'#b68b73',x,top+33,34,38);
  R(g,'#6f91a5',x+3,top+36,28,32);R(g,'#b1cbc3',x+4,top+36,26,10);
  R(g,'#9dacaf',x+4,top+48,25,2);R(g,'#e6c997',x+16,top+35,2,35);R(g,'#e6c997',x+2,top+51,30,2);R(g,p.lite,x-3,top+70,40,3);
 }
 picture(g,20*T-9,top+43,p,m.paint);
 rug(g,20*T-39,16*T+1,111,74,p);
 rug(g,20*T+1,bottom-29,30,25,p);
 R(g,p.wood[0],a,bottom-4,20*T-a,5);R(g,p.wood[0],21*T,bottom-4,z-21*T,5);
 R(g,p.edge,20*T,bottom,32,14);R(g,p.lite,20*T+4,bottom+1,24,2);
 return true;
}
export function drawVillageInteriorObject(g,k,x,y,o={}){
 if(!k.startsWith('room-'))return false;
 const type=k.slice(5),p=tones[o.theme]||tones.citron,[deep,mid,hi]=p.wood;
 x+=16;y+=24;
 const b=(c,u,v,w,h)=>R(g,c,x+u,y+v,w,h);
 const shadow=(rx=13)=>e(g,'#523d4f55',x+2,y+3,rx,4);
 function table(w=26,h=14){
  shadow(w*.6);b(deep,-w/2,-h,w,h);b(mid,-w/2+1,-h+2,w-2,4);b(hi,-w/2,-h-1,w,3);
  for(const u of [-w/2+2,w/2-5]){b(deep,u,-2,3,7);b(hi,u,-2,1,5);}
 }
 if(type==='oven'){
  shadow(18);b('#744f51',-14,-34,29,39);b('#b18168',-12,-33,25,36);b('#d5a77e',-12,-33,25,3);
  b('#53434e',-8,-24,17,17);b('#53434e',-5,-26,11,3);b('#a75d49',-7,-11,15,3);b('#e1a56f',-5,-13,11,2);
  b('#ad8270',-14,-4,29,4);b('#78565b',-11,1,24,3);return true;
 }
 if(type==='workbench'){
  table(38,13);b('#d2a071',-16,-16,26,4);b('#c08a5e',-14,-15,24,2);
  b('#526570',7,-23,7,9);b('#84949b',7,-24,11,2);b('#be9b66',-9,-20,8,2);b('#8a9b97',0,-20,6,2);return true;
 }
 if(type==='exit'){b(p.wood[1],-15,-22,30,6);b(p.wood[2],-13,-21,26,2);return true;}
 if(type==='bed'){
  shadow(18);b(deep,-14,-32,28,35);b(mid,-13,-31,26,31);b(hi,-13,-31,26,3);
  b('#e9d8bd',-10,-24,20,14);b('#f5e2c1',-8,-24,16,6);
  b(p.rug[0],-12,-15,24,18);b(p.rug[1],-10,-15,21,15);
  for(let u=-8;u<11;u+=5){b(p.rug[2],u,-12,1,12);b(p.rug[2],u,-7,4,1);}
  b(deep,-14,-1,28,4);b(mid,-13,0,26,2);
 }else if(type==='shelf'||type==='cabinet'){
  shadow(14);b(deep,-14,-36,28,37);b(mid,-12,-35,24,35);b(hi,-14,-36,28,2);
  if(type==='shelf'){
   for(let v=-31;v<=-3;v+=10){
    b(deep,-10,v,20,8);b(hi,-11,v+7,22,2);
    for(let i=0;i<5;i++){const u=-9+i*4;const h=4+(i+v+35)%3;b([p.rug[1],p.lite,'#648d82','#a77768','#b99c6b'][i],u,v+7-h,3,h);b(hi,u,v+7-h,1,2);}
   }
  }else{
   b(hi,-11,-31,22,18);b(deep,-10,-30,20,16);b(mid,-9,-28,18,14);b(hi,-3,-23,6,2);b(deep,-11,-12,22,11);b(hi,-10,-11,20,9);b(deep,-3,-7,6,2);
  }
 }else if(type==='counter'){
  table(151,17);b(mid,-73,-10,146,11);b(hi,-70,-9,143,3);
  b(deep,-72,0,144,3);
  for(const u of [-70,-46,-22,2,26,50]){b(deep,u,-6,20,5);b(mid,u+1,-6,17,4);b(hi,u+2,-5,2,2);}
  b('#efd4a7',-49,-21,19,4);b('#a89864',-48,-20,17,1);
  b('#aaa8a0',44,-22,13,6);b('#efe0b0',47,-23,6,2);
 }else if(type==='table'||type==='book'||type==='chair'){
  table(type==='chair'?15:34,type==='chair'?9:15);
  if(type==='book'){
   b('#72667b',-9,-22,18,8);b('#e1caa3',-8,-23,16,7);b('#fff0c4',-7,-23,14,2);b('#9c8185',-1,-23,1,7);b('#927e79',-6,-20,4);b('#927e79',2,-19,4);
  } else if(type==='chair'){
   b(deep,-7,-24,14,12);b(hi,-6,-23,12,2);b(mid,-5,-21,10,8);
  }else{
   b('#cebaa3',-8,-19,6,5);b('#e9d4bf',-7,-19,5,1);b('#b97e69',3,-20,7,6);b('#e5b286',4,-20,5,2);
  }
 }else if(type==='plant'){
  shadow();b('#976762',-8,-11,16,12);b('#c69071',-6,-10,12,10);b('#e4aa80',-9,-11,18,2);
  b('#486d5e',-1,-23,2,14);
  for(const [u,v] of [[-5,-17],[-7,-24],[4,-23],[5,-16]]){
   e(g,'#536c60',x+u,y+v,5,3);e(g,'#7fa27f',x+u-1,y+v-1,4,2);
  }
  b('#d5a579',0,-27,4,3);b('#a0a16c',-1,-15,3,4);
 }else if(type==='basket'||type==='crate'||type==='rope'){
  shadow();
  if(type==='rope'){
   e(g,'#866649',x,y-6,13,6);for(let i=0;i<3;i++){e(g,['#be9a67','#887455','#cab286'][i],x,y-8-i,10-i*2,4-i);}e(g,'#72574e',x,y-11,4,1);b('#c69e68',7,-4,12,2);
  }else{
   b(deep,-12,-13,24,16);b(mid,-11,-12,22,13);b(hi,-12,-13,24,3);
   for(let i=-9;i<11;i+=5){b(hi,i,-10,type==='crate'?2:1,11);if(type==='basket')b(deep,i,-5,2,1);}
   b(deep,-11,-2,22,2);
  }
 }else if(type==='hive'||type==='anvil'||type==='kiln'||type==='lantern'){
   shadow(15);
   if(type==='hive'){
    table(23,19);b(deep,-12,-25,24,12);b(hi,-11,-24,22,9);
    for(let v=-23;v<-16;v+=2)for(let u=-9;u<=8;u+=3)b((u+v)%2?'#b8814e':'#d6a461',u,v,2,1);
   } else if(type==='lantern'){
    table(25,13);b('#6b6b65',-9,-41,18,27);b('#b8a96f',-8,-40,16,24);b('#ead093',-6,-38,12,21);b('#faf1bc',-3,-36,6,18);b('#f0b976',-8,-22,16,2);b('#626e71',-11,-40,22,3);
   } else if(type==='kiln'){
    b('#64575d',-14,-35,28,39);b('#827275',-12,-34,24,36);b('#ae9082',-12,-33,24,3);
    b('#533f4b',-8,-20,16,17);b('#a85e47',-7,-8,14,3);b('#d48654',-4,-10,8,2);b('#f0be6b',-1,-11,4,2);
   } else {
    table(23,12);b('#566071',-12,-19,24,7);b('#82949d',-13,-20,26,2);b('#485361',-4,-13,8,5);b('#a8afb1',-4,-20,6);
   }
 }else return false;
 return true;
}
