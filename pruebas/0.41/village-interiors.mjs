/** Interiores de la Villa de la Sal. Las casillas conservan las reglas de map.mjs. */
import {residentRoomGeometry} from './resident-room-sizes.mjs';
import {applyResidentInteriorArtLayout} from './resident-interior-art.mjs';
import {paintDetailedInterior,paintDetailedInteriorProp} from './interiors-detail.mjs';
import {PLAZA_DOOR} from './villa-plaza.mjs';
import {ARRABAL_DOORS,ARRABAL_ID} from './arrabal.mjs';
import {LEGACY_HOMES,homeTime} from './resident-homes.mjs';
const W=40,H=30;
const at=(to,label,additional=false)=>['town',...PLAZA_DOOR[to],to,label,additional];
const doors=[
 at('home-limonero','Casa del Limonero'),
 at('home-alba','Casa de Alba'),
 at('home-loma','Casa de la Loma'),
 at('home-mirador','Casa del Mirador'),
 at('home-patio','Casa del Patio'),
 at('store-alacena','La Alacena'),
 at('store-herreria','Herrería de Mateo'),
 at('archive-elio','Archivo de la Sal',true),
 ['beach',17,12,'room-faro','Faro de los Veleros',true],
 at('hall-adrian','Ayuntamiento',true),
 at('inn-candil','Taberna El Candil',true),
 at('clinic-gabriel','Consultorio',true),
 [ARRABAL_ID,...ARRABAL_DOORS['store-ines'],'store-ines','Suministros de Inés',true],
 [ARRABAL_ID,...ARRABAL_DOORS['workshop-hugo'],'workshop-hugo','Taller de Hugo',true],
];
export const VILLAGE_DOORS=Object.freeze(doors.map(([map,x,y,to,label,additional=false])=>Object.freeze({map,x,y,to,label,additional,tx:20,ty:19,backX:x,backY:y+1})));
export const villageDoor=(map,x,y)=>VILLAGE_DOORS.find(d=>d.map===map&&d.x===x&&d.y===y);
const b=(kind,x,y,label=null,text=null,extra={})=>({kind:'room-'+kind,x,y,solid:true,label,text,...(text?{action:'interior-note'}:{}),...extra});
const actor=(npc,x,y,label)=>({id:npc,kind:'npc',npc,x,y,label,solid:false,action:'talk',away:false});
const homes=[
 {id:'home-limonero',size:[14,25],theme:'citron',paint:'produce',npc:actor('lucia',22,15,'Lucía'),props:[
  b('bed',15,13),b('oven',24,13,'Horno de Lucía','Quedan dos bandejas calientes. Lucía les ha dado la vuelta para que se enfríen por igual.'),b('book',19,13,'Libreta de masas','«Con lluvia tarda más». Debajo, en letra más pequeña: «No abrir el horno solo para mirar».'),
  b('knead',17,16,'Mesa de amasar','Un poco de harina se ha quedado en la veta de la madera. En el rodillo hay marcas de cuatro tamaños de pan.'),b('basket',23,17),b('cabinet',14,15),b('breadrack',25,15),b('teaset',15,17,'Merienda de Lucía','Dos tazas y un trapo limpio. A Lucía le gusta esperar a que el pan termine de cantar al enfriarse.')
 ]},
 {id:'home-alba',size:[14,26],theme:'sage',paint:'flowers',npc:actor('alba',21,15,'Alba'),props:[
  b('cabinet',15,13),b('plant',25,13),b('bed',24,14),b('basket',14,16),b('plant',26,17),
  b('nursery',17,16,'Macetas de la plaza','Una de las macetas tiene el nombre de quien la plantó: «Alba, nueve años». Parece haber aguantado bien.'),b('nursery',15,17),b('seedbin',25,16,'Semillas de Alba','Todavía llevan los nombres de los lugares donde las recogió: fuente, puente y tapia vieja.')
 ]},
 {id:'home-loma',size:[13,26],theme:'ink',paint:'map',npc:actor('clara',22,15,'Clara'),props:[
  b('archives',14,13),b('shelf',15,13),b('bed',25,13),b('chair',25,16),b('drafting',19,14,'Plano enrollado','Clara dibuja aquí los caminos que no salen en los planos. Hay una flecha a la finca pintada con tinta verde.'),b('cabinet',13,17),b('chart',23,17,'Polvillo de tinta','La mancha azul se le escapó hace años. Desde entonces pone una piedra encima de cada plano cuando abre la ventana.')
 ]},
 {id:'home-mirador',size:[14,27],theme:'honey',paint:'hills',npc:actor('bruna',22,15,'Bruna'),props:[
  b('bed',15,13),b('honeyjars',25,13),b('cabinet',26,14),b('plant',16,17),b('chair',25,17),b('cask',26,16),b('extractor',24,16,'Centrífuga de miel','Bruna ha dejado un cuenco debajo del grifo. Siempre cae alguna gota antes de guardar la máquina.'),
  b('hive',19,14,'Marco de colmena','Entre dos listones queda una línea de cera dorada. La caja huele a romero, aunque está vacía.')
 ]},
 {id:'home-patio',size:[14,26],theme:'sea',paint:'tools',npc:actor('dario',21,15,'Darío'),props:[
  b('bed',15,13),b('basket',16,15),b('workbench',24,13,'Banco de carpintero','Tiene una prensa, dos formones y tres cuñas hechas con sobras de madera.'),b('cabinet',25,16),b('chair',24,17),
  b('sawbench',19,14,'Piezas de castaño','Dos tablas emparejadas llevan una cruz a lápiz. Darío las ha dejado preparadas para el próximo banco de la plaza.'),b('lumber',26,14),b('lumber',25,18),b('teaset',15,17)
 ]},
 {id:'store-alacena',size:[12,27],theme:'citron',paint:'produce',npc:actor('vera',17,14,'Vera'),props:[
  b('seedrack',13,13),b('seedrack',14,13),b('wares',25,13),b('crate',26,13),b('basket',13,17),b('plant',26,17),b('seedbin',14,16),b('scales',24,15,'Balanza de la tienda','Vera usa un peso de plomo para ajustar el cero. Sobre el plato queda una cáscara de semilla de calabaza.'),
  b('counter',20,15,'Mostrador de semillas y cosechas',null,{action:'shop',hitbox:{x:18,y:15,w:5,h:1}}),
  b('book',25,16,'Lista de la semillería','Semillas de la estación y un trato sencillo: los productos que vendes aquí se pagan en el acto.')
 ]},
 {id:'store-herreria',size:[12,27],theme:'ember',paint:'tools',npc:actor('mateo',17,14,'Mateo'),props:[
  b('toolrack',13,13),b('kiln',25,13,'Fragua del taller','La forja está tibia. Sobre el banco hay una pieza separada del resto, para dejarla enfriar.'),b('crate',26,16),b('anvil',14,17),b('quench',25,16,'Pila de temple','En el agua flotan dos escamas oscuras. El borde está pulido en el sitio donde Mateo apoya las tenazas.'),b('toolrack',14,13),
  b('counter',20,15,'Mostrador de la herrería',null,{action:'upgrade',hitbox:{x:18,y:15,w:5,h:1}}),b('cabinet',13,16),
  b('book',24,17,'Pedidos de Mateo','Un mango corto, dos bisagras y una regadera. Mateo ha subrayado la regadera dos veces.')
 ]},
 {id:'archive-elio',size:[12,27],theme:'ink',paint:'map',npc:actor('clara',22,15,'Clara'),props:[
  b('archives',13,13),b('archives',15,13),b('archives',23,13),b('archives',26,13),b('chair',19,17),b('chair',22,17),b('exhibit',24,16,'Vitrina de hallazgos','Una concha, un cacho de mineral y un sello de cartas. La ficha de la concha dice que se encontró bajo la fuente.'),b('chart',15,17),
  b('book',17,15,'Libro de entrada','La primera aportación fue una piedra sin nombre, encontrada en el pilón de la plaza. El asiento sigue abierto.')
 ]},
 {id:'hall-adrian',size:[12,27],theme:'ink',paint:'map',npc:actor('adrian',19,14,'Adrián'),props:[
  b('archives',13,13),b('archives',26,13),b('chair',16,16),b('chair',18,17),b('chair',22,17),b('chair',24,16),
  b('drafting',20,15,'Mesa del pleno','Un plano de la plaza con tres propuestas para el paso de carros. Las tres tienen el banco de la abuela de Adrián tachado y vuelto a dibujar.'),
  b('exhibit',25,16,'Vara del alcalde','Una vara de olivo con el puño de latón gastado. Adrián la saca solo en la verbena.'),
  b('book',14,16,'Libro de actas','La última entrada: «Se aprueba arreglar el caño norte de la fuente. Se aplaza, otra vez, lo de los carros».'),
  b('chart',23,13,'Plano de la villa','Las casas de la plaza aparecen con su nombre y el año en que se encalaron por última vez.')
 ]},
 {id:'inn-candil',size:[12,27],theme:'citron',paint:'produce',npc:actor('bruno',20,14,'Bruno'),props:[
  b('counter',20,15,'Barra de El Candil','Bruno sirve limonada, sopa del día y una tapa de aceitunas. Hoy la pizarra dice: «Sopa del marinero».',{hitbox:{x:18,y:15,w:5,h:1}}),
  b('cask',13,13),b('cask',14,13),b('cask',26,13),b('breadrack',24,13),
  b('chair',14,17),b('chair',16,17),b('teaset',15,16,'Mesa del dominó','Las fichas están boca abajo. Alguien ha dejado anotada la partida en una servilleta.'),
  b('chair',24,17),b('chair',26,17),b('teaset',25,16,'Mesa junto a la ventana','Desde aquí se ve la fuente. Es la mesa que primero se ocupa.'),
  b('oven',13,15,'Fogón del candil','Un caldero de barro a fuego lento. Huele a laurel y a pescado de roca.')
 ]},
 {id:'clinic-gabriel',size:[13,26],theme:'sage',paint:'flowers',npc:actor('gabriel',21,14,'Gabriel'),props:[
  b('bed',15,13),b('cabinet',25,13),b('plant',26,16),b('chair',23,17),b('chair',24,17),
  b('book',18,13,'Herbario del consultorio','Faltan tres pliegos. En el hueco del musgo azul alguien ha dejado una nota: «En las ruinas, junto al agua».'),
  b('seedbin',14,16,'Botes de infusiones','Manzanilla, tila, poleo y romero. Cada etiqueta lleva la fecha en que se recogió.'),
  b('scales',21,16,'Balanza de boticario','Pesos de latón desde un gramo. El más pequeño se guarda en una caja aparte.')
 ]},
 {id:'store-ines',size:[12,27],theme:'sea',paint:'tools',npc:actor('ines',17,14,'Inés'),props:[
  b('crate',13,13),b('crate',14,13),b('wares',25,13),b('seedrack',26,13),b('net',13,16),b('seedbin',14,17,'Sacos de semilla','Judías, nabos y trigo de la sierra. Inés pesa cada saco antes de cerrarlo y apunta el peso con tiza.'),
  b('counter',20,15,'Mostrador de suministros',null,{action:'shop',hitbox:{x:18,y:15,w:5,h:1}}),b('scales',24,16,'Romana del almacén','El gancho aguanta un saco entero de sal. En el brazo hay marcas de tres pesos distintos.'),
  b('chart',26,17,'Rutas de los barcos','Inés anota qué barco vuelve con fruta y cuál con sal. Junto al nombre de Noa hay una estrella.'),b('cask',13,15)
 ]},
 {id:'workshop-hugo',size:[12,27],theme:'sea',paint:'tools',npc:actor('hugo',19,14,'Hugo'),props:[
  b('workbench',14,13,'Banco de Hugo','Una caja de anzuelos llena de plantillas de madera: las de su abuelo para los encajes de los balcones.'),b('lumber',25,13),b('lumber',26,13),b('toolrack',22,13),
  b('sawbench',20,16,'Encargos del taller',null,{action:'carpenter'}),b('chair',14,17),b('crate',26,16),
  b('drafting',24,17,'Plano del balcón','Un balcón sin un solo clavo, todo a cola de milano. Debajo pone: «Probar primero con castaño».'),b('cabinet',13,15)
 ]},
 {id:'room-faro',size:[15,25],theme:'sea',paint:'light',npc:actor('baltasar',22,15,'Baltasar'),props:[
  b('rope',16,13),b('net',24,13),b('cabinet',25,16),b('telescope',23,16,'Catalejo de Baltasar','La rueda de enfoque tiene sal pegada. Baltasar la limpia con el borde de la manga cuando le hace falta.'),b('cask',15,17),b('lantern',20,13,'Lente del faro','La lente devuelve siete reflejos de cada cosa. Un pequeño golpe en el cristal desvía el último hacia el techo.'),
  b('chart',17,16,'Cuaderno de mar','Jueves: mar de fondo. Viernes: igual, pero el gato sí salió.')
 ]}
];
const EXIT_NAMES={town:'la Villa de la Sal',beach:'la playa',[ARRABAL_ID]:'el Arrabal de las Salinas'};
function box(m,k,a,b,c,d){for(let y=b;y<=d;y++)for(let x=a;x<=c;x++)m.tiles[y][x]=k;}
function make(record){
 const {id,size:[x0,x1],npc,props,theme,paint}=record,d=VILLAGE_DOORS.find(x=>x.to===id);
 const room=residentRoomGeometry(id)||{left:x0,right:x1,back:9,front:20};
 const {left:a,right:z,back,front}=room;
 const m={id,name:d.label,w:W,h:H,tiles:Array.from({length:H},()=>Array(W).fill('void')),objects:[],exits:[],spawn:{x:20,y:19},indoors:true,theme,paint,room};
 box(m,'wall',a-1,back,z+1,front-1);box(m,'woodFloor',a,back+3,z,front-1);box(m,'woodFloor',20,front,20,front);
 for(const [i,p] of [...props,npc].entries())m.objects.push({id:id+'-'+i,opts:{theme,variant:id,seed:i*71},...p});
 const exit={id:id+'-return',x:20,y:20,to:d.map,tx:d.backX,ty:d.backY,label:'Salir a '+(EXIT_NAMES[d.map]||'la calle'),action:'travel'};
 m.objects.push({...exit,kind:'room-exit',opts:{theme,variant:id}});m.exits.push(exit);
 return applyResidentInteriorArtLayout(m);
}
export const VILLAGE_INTERIORS=Object.freeze(Object.fromEntries(homes.map(o=>[o.id,make(o)])));
export const isVillageInterior=id=>Object.hasOwn(VILLAGE_INTERIORS,id);
function resident(npc,minute){
 const t=Number.isFinite(minute)?minute:360;
 if(homeTime(t)&&LEGACY_HOMES[npc])return LEGACY_HOMES[npc];
 switch(npc){
  case 'vera': return t>=375&&t<550?'store-alacena':null;
  case 'alba': return t>=1070||t<430?'home-alba':null;
  case 'clara': return t>=1120?'home-loma':t>=690&&t<830?'archive-elio':null;
  case 'bruna':return t>=1100||t<455?'home-mirador':null;
  case 'lucia':return t<450||t>=1100?'home-limonero':null;
  case 'dario':return 'home-patio';
  case 'mateo':return t>=1120||t<475?'store-herreria':null;
  case 'adrian':return t>=540&&t<690||t>=840&&t<960?'hall-adrian':null;
  case 'bruno':return t>=1110||t<400||t>=660&&t<720?'inn-candil':null;
  case 'gabriel':return t>=480&&t<690||t>=840&&t<990?'clinic-gabriel':null;
  case 'ines':return t>=600&&t<720||t>=810&&t<870?'store-ines':null;
  case 'hugo':return t>=480&&t<720?'workshop-hugo':null;
  case 'baltasar':return t>=1040||t>=425&&t<500?'room-faro':null;
  default:return null;
 }
}
export const villagerIndoors=(npc,minute)=>resident(npc,minute)!==null;
export function scheduleVillageInteriors(minute){
 for(const m of Object.values(VILLAGE_INTERIORS))for(const o of m.objects)if(o.npc)o.away=resident(o.npc,minute)!==m.id;
}
scheduleVillageInteriors(360);

export function drawVillageInterior(g,id){
 const m=VILLAGE_INTERIORS[id];
 return m?paintDetailedInterior(g,id,m.room):false;
}
export function drawVillageInteriorObject(g,k,x,y,o={}){
 return paintDetailedInteriorProp(g,k,x,y,o);
}
