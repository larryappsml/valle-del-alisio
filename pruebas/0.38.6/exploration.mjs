import {tiles,collectTile} from './azulejos.mjs';
import {ITEMS,add,itemCount,tick} from './engine.mjs';
import {marketDay} from './valley-residents.mjs';
import {profiles,chapter} from './valley-life.mjs';
import {coastTide} from './coast-expansion.mjs';

export const inspectable={
 tree:'Roble de hoja clara',pine:'Pino de piedra',flower:'Flores silvestres',bush:'Zarzamora',rock:'Roca estriada',
 bench:'Banco',barrel:'Barril',sign:'Indicaciones',reed:'Carrizo',fountain:'Fuente de la plaza',
 'village-lamp':'Farola',farmhouse:'Casa encalada',fence:'Cerca',pot:'Maceta',wood:'Madera',weeds:'Hierbas',
 'villa-bell':'Campana de la Cal','villa-lavender':'Lavanda','estuary-rail':'Vía del tren'
};
export function loadLife(s,raw){
 const saved=raw?.life||{};
 const life={};
 for(const k of ['days','switches','photos','flags'])life[k]={...saved[k]};
 life.sequence=['','sun','sunwave'].includes(saved.sequence)?saved.sequence:'';
 life.harvest=Number.isInteger(saved.harvest)?saved.harvest:0;
 life.mail=profiles[saved.mail]?saved.mail:null;
 life.hat=Number.isInteger(saved.hat)?saved.hat%3:0;
 s.life=life;
}
export function identify(o,map){
 if(!o||o.action||!Object.hasOwn(inspectable,o.kind))return null;
 return {...o,map,action:'explore',type:o.kind,label:o.label||inspectable[o.kind],id:o.id||map+'-'+o.kind+'-'+o.x+'-'+o.y};
}
const nature={
 flower:['Los pétalos guardan olor a limón.','Recolectar','wild'],
 tree:['Las marcas del tronco señalan antiguos turnos de riego.','Sacudir las ramas','wood'],
 pine:['La corteza huele a resina caliente.','Buscar piñas','fiber'],
 rock:['Entre dos láminas hay un pequeño escarabajo.','Levantar una lasca','stone'],
 bush:['Hay ramas dobladas a la altura de un zorro.','Recoger bayas','berry'],
 mushroom:['Sombra, humedad y un tocón viejo.','Cortar una seta','oyster_mushroom'],
 barrel:['Alguien ha dejado una madeja entre las duelas.','Revisar el fondo','fiber'],
 bin:['Un recorte de papel envuelve un ovillo.','Rebuscar','fiber'],
 vine:['Una cepa antigua entrenada sobre alambre.','Vendimiar','grape'],
 reedbed:['Los tallos secos sirven para atar los haces.','Recoger juncos','fiber'],
 fossil:['La roca guarda una espiral de cuando aquí había mar.','Extraer fósil','fossil'],
 cave:['Los cristales devuelven un eco doble.','Explorar la galería','quartz'],
 treasure:['Una esquina de latón sobresale bajo la arena.','Desenterrar','amber'],
 shells:['La marea deja una línea de nácar.','Recoger conchas','shell'],
 hive:['Las obreras vuelven con polen de los huertos.','Recolectar miel','honey']
};
export const seasonFairs={spring:'Feria del azahar',summer:'Noche de los faroles',autumn:'Fiesta de la vendimia',winter:'Encuentro de la nieve'};
export function explore(s,o){
 const life=s.life,flags=life.flags;
 const id=o.id,k=o.type,actions=[];
 const night=s.minute>=1140,day=s.day;
 const text=[];
 const say=line=>text.push(line);
 function offer(label,run,blocked=false){actions.push({label,run,blocked})}
 function daily(label,run,key=id,blocked=false){
  const done=life.days[key]===day;
  offer(done?label+' · mañana':label,()=>{
   if(life.days[key]===s.day||blocked)return 'Vuelve más tarde.';
   const result=run();
   life.days[key]=day;
   return result;
  },blocked||done);
 }
 const receive=(item,n=1)=>{add(s,item,n);return '+'+n+' '+ITEMS[item].name};
 const rest=(n,minutes=15)=>{
  const before=s.energy;
  s.energy=Math.min(s.maxEnergy,before+n);
  tick(s,minutes);
  return 'Recuperas '+(s.energy-before)+' de energía. Han pasado '+minutes+' minutos.';
 };
 const toggle=(key,on,off)=>{life.switches[key]=!life.switches[key];return life.switches[key]?on:off};
 function trade(label,cost,output){
  const possible=Object.entries(cost).every(([key,n])=>(key==='money'?s.money:itemCount(s,key))>=n);
  const price=Object.entries(cost).map(([key,n])=>n+' '+(key==='money'?'soles':ITEMS[key].name)).join(' + ');
  offer(label+' · '+price,()=>{
   for(const [key,n] of Object.entries(cost)){
    if(key==='money')s.money-=n;
    else add(s,key,-n);
   }
   return output();
  },!possible);
 }
 function ride(label,to,tx,ty,minutes=12){
  offer(label,()=>({to,tx,ty,minutes}));
 }
 const natural=nature[k];
 if(natural){
  say(natural[0]);
  const low=coastTide(s.minute);
  const blocked=k==='shells'&&!low.low;
  if(k==='shells')say(low.label);
  daily(natural[1],()=>{
   if(k==='cave'||k==='fossil')tick(s,25);
   return receive(natural[2],k==='hive'&&s.season==='spring'?2:1);
  },natural[2]+'-'+s.location,blocked);
 }else switch(k){
 case 'azulejo':{
  const t=tiles.find(a=>a.id===id);
  say(t.story);
  if(flags[id])say('Ya guardaste el calco en tu cuaderno.');
  else offer('Hacer un calco',()=>collectTile(s,id));
  break;
 }
 case 'fountain':
  say(s.rain?'Las gotas borran el reflejo del campanario.':night?'La luna ilumina unas letras bajo el agua.':'Hay una moneda en el fondo y un gorrión en el borde.');
  daily('Beber',()=>rest(8,3));
  trade('Lanzar una moneda',{money:1},()=>{flags.coin=true;return 'La corriente lleva tu moneda hasta un sol tallado.'});
  offer('Escuchar el agua',()=>night||flags.coin?'El sol despierta la ola. La luna la duerme.':'Se oyen tres golpes bajo las losas.');
  break;
 case 'bench':case 'chair':case 'swing':
  say(night?'La madera aún conserva algo del calor del día.':'Las iniciales de dos viajeros se solapan en la madera.');
  offer(k==='swing'?'Columpiarse':k==='bench'?'Sentarse':'Tumbarse',()=>rest(9));break;
 case 'well':
  say('La cuerda roza un peldaño antiguo.');
  daily('Sacar agua',()=>rest(6,5));
  offer('Escuchar el eco',()=>{flags.echo=true;return 'Un segundo pozo responde desde las ruinas. Hay una escalera bajo la tapa.'});
  if(flags.echo)ride('Cruzar la galería','ruins',20,21);
  break;
 case 'board':case 'clock':case 'sign':case 'estuary-rail':
  say('Trenes a las 08:00, 13:00 y 18:00. El abono se tramita en el andén.');
  say(seasonFairs[s.season]+' · días 7, 14, 21 y 28 desde las 16:00.');
  offer('Ver encargos',()=>({panel:'personal-log'}));break;
 case 'lighthouse':
  say('El diario del farero habla del Alondra. La última entrada huele a sal.');
  offer('Subir al mirador',()=>{flags.wreck=true;return (s.rain?'Bruma en la bocana. ':'Se acerca un velero. ')+'Al sur del muelle asoma un mástil. Álex puede llevarte.'});
  if(!flags.beacon)trade('Reparar la linterna',{copper_bar:1},()=>{flags.beacon=true;return 'El Candil vuelve a guiar a los barcos.'});
  else say('La linterna gira cada noche.');
  break;
 case 'lamp':case 'village-lamp':
  say('Una pequeña palanca regula la llama.');
  offer('Cambiar la luz',()=>{life.switches[id]??=night;return toggle(id,'Farola encendida.','Farola apagada.')});break;
 case 'villa-bell':case 'bell':case 'music':
  say('El metal lleva grabado el nombre de Mateo.');
  offer(k==='music'?'Tocar una melodía':'Hacer sonar',()=>{flags.music=true;return 'La última nota queda suspendida sobre los tejados.'});break;
 case 'mail':
  say(life.mail?'Esperas noticias de '+profiles[life.mail].name+'.':'El buzón de latón tiene una ranura para postales.');
  if(life.mail){
   if(life.days.letter<day)offer('Leer respuesta',()=>{
    const friend=profiles[life.mail];life.mail=null;
    return friend.name+' escribe «'+friend.lines[chapter(s,friend)]+'»';
   });
  }else for(const n of Object.values(profiles).filter(n=>s.friendship[n.id].points>0).slice(-8))
    offer('Escribir a '+n.name,()=>{life.mail=n.id;life.days.letter=day;return 'El correo vuelve mañana.'});
  if(!life.mail&&!actions.length)say('Habla con alguien del valle para poder escribirle.');
  break;
 case 'book':case 'statue':case 'arch':case 'gazebo':case 'painting':
  say(({book:'Sopa del refugio. Una seta de ostra y fuego lento. Se prepara en la fogata.',statue:'A la primera barquera, que guiaba los remos con la luna.',arch:'El sol nace, la ola rompe y la luna vuelve. Tres sellos guardan la memoria del agua.',gazebo:'Aquí se reunían los regantes antes de abrir las compuertas.',painting:'Nora pintó estos tejados con polvo de teja y aceite.'})[k]);
  if(k==='gazebo')daily('Sondear el fondo',()=>receive('amber'));
  if(k==='book')offer('Aprender la receta',()=>{flags.recipe=true;return 'Ya puedes cocinar sopa en la fogata.'});
  break;
 case 'sun':case 'wave':case 'moon':{
  say(flags.ruins?'El arco sigue iluminado.':'Hay tres hendiduras en la piedra. Activadas · '+(life.sequence.length/3));
  if(!flags.ruins)offer('Pulsar el sello',()=>{
   life.sequence+=k;
   if(life.sequence==='sunwavemoon'){flags.ruins=true;life.sequence='';return 'Se abre el archivo de la primera acequia. '+receive('gem')}
   if(!'sunwavemoon'.startsWith(life.sequence)){life.sequence='';return 'Los tres sellos vuelven a apagarse.'}
   return 'Una línea de luz alcanza la siguiente piedra.';
  });break;
 }
 case 'plaque':
  say(s.rain?'El agua oscurece los nombres grabados.':'La placa recuerda a quienes cuidaban las compuertas del Mirto.');
  offer('Leer la inscripción',()=>{flags.mirtoKeepers=true;return '«Primero bebe el valle; después, el mar». Debajo hay grabado un sol, una ola y una luna.'});
  break;
 case 'bollard':
  say(night?'La cuerda mojada brilla bajo el farol.':'Las marcas de sal alcanzan la segunda vuelta de cuerda.');
  offer('Asomarse a la lonja',()=>coastTide(s.minute).label);
  break;
 case 'scope':case 'tower':
  say(night?'Una hilera de estrellas sigue el cauce seco.':'A pleno sol se distingue el campanario.');
  if(night)daily('Cartografiar estrellas',()=>{flags.stars=true;return 'Anotas la posición de la Estrella del Sur.'});
  break;
 case 'tent':case 'spa':case 'inn':
  say(k==='spa'?'Amalia recomienda alternar las piscinas.':'Hay un rincón al abrigo del viento.');
  offer('Descansar media hora',()=>rest(20,30));
  if(k==='spa')trade('Baño termal',{money:15},()=>rest(75,20));
  if(k==='tent'&&night)offer('Acampar hasta mañana',()=>({sleep:true}));
  if(k==='inn')offer('Llamar a la puerta',()=>night?'Una voz te desea buenas noches.':'Dentro están poniendo la mesa.');
  break;
 case 'fire':
  say(life.switches[id]?'Las brasas ya están listas.':'La leña está fría.');
  offer('Atizar o apagar',()=>toggle(id,'Crujen las ramas.','Cubres las brasas.'));
  if(life.switches[id]){
   offer('Calentarse',()=>rest(12,10));
   if(flags.recipe)trade('Preparar sopa',{oyster_mushroom:1},()=>rest(48,20));
   trade('Asar pescado',{minnow:1},()=>receive('snack'));
  }break;
 case 'stage':case 'race':{
  const open=marketDay(s)&&s.minute>=960&&s.minute<1200;
  say(seasonFairs[s.season]+' · días 7, 14, 21 y 28 de 16:00 a 20:00.');
  if(open){
   const crop={spring:'turnip',summer:'melon',autumn:'pumpkin',winter:'snowpea'}[s.season];
   for(const amount of [1,3,5])daily('Presentar '+amount+' × '+ITEMS[crop].name,()=>{
    add(s,crop,-amount);s.money+=amount*ITEMS[crop].sell+amount*20;
    return (amount===5?'Primer premio. ':amount===3?'Segundo premio. ':'Premio de participación. ')+receive('seed_wild',amount);
   },'contest',itemCount(s,crop)<amount);
  }break;
 }
 case 'cable':
  say('Dos cabinas cruzan el desfiladero.');
  if(s.location==='ridge')ride('Bajar al collado','pine-pass',27,16);
  else ride('Subir a la sierra','ridge',14,15);
  break;
 case 'climb':say('El sendero de las cabras llega hasta la mina.');ride('Escalar hasta la cornisa','ridge',27,11,25);break;
 case 'boat':
  if(s.location==='lake')ride('Remar hasta la isla','lake',20,17);
  else{
   ride('Navegar hasta la cala','beach',12,16);
   if(flags.wreck)daily('Bucear en el Alondra',()=>{tick(s,40);return receive('fossil')});
   else say('Desde el faro puedes localizar un pecio.');
  }break;
 case 'glass':
  say(life.harvest?'Plántulas listas el día '+life.harvest+'.':'El cristal conserva el calor incluso en invierno.');
  if(!life.harvest)trade('Multiplicar semillas',{seed_wheat:1},()=>{life.harvest=day+2;return 'El semillero queda regado.'});
  else if(day>=life.harvest)offer('Recoger plántulas',()=>{life.harvest=0;return receive('seed_wild',2)});
  break;
 case 'mill':trade('Moler grano',{wheat:1},()=>receive('flour'));break;
 case 'press':trade('Prensar uvas',{grape:2},()=>receive('must'));break;
 case 'cow':case 'barn':
  say('Canela reconoce el sonido del cubo.');
  daily('Dar grano y ordeñar',()=>{add(s,'grain',-1);return receive('milk')},'milk',!itemCount(s,'grain'));
  if(!flags.calf)trade('Criar una ternera',{grain:5,money:80},()=>{flags.calf=true;return 'Marina lleva una ternera al prado.'});
  else daily('Cuidar a la ternera',()=>receive('fertilizer'),'calf');
  break;
 case 'horse':
  say('Lucero estira el cuello hacia tu mochila.');
  offer('Acariciar a Lucero',()=>rest(4,4));ride('Cabalgar a la finca','farm',17,9);break;
 case 'export':
  for(const item of ['must','honey','milk','inkfish','trout']){
   const price=ITEMS[item].sell+12+(chapter(s,profiles.noa)===2?10:0);
   trade('Exportar por '+price+' soles',{[item]:1},()=>{s.money+=price;return '+'+price+' soles'});
  }break;
 case 'shopfront':case 'vendor':
  trade('Comprar merienda',{money:20},()=>receive('snack'));
  trade('Comprar pienso',{money:9},()=>receive('grain'));break;
 case 'cart':
  say('La carretilla lleva materiales al cofre de casa.');
  offer('Enviar madera y piedra',()=>{
   for(const item of ['wood','stone']){
    const n=itemCount(s,item);s.chest[item]=(s.chest[item]||0)+n;add(s,item,-n);
   }
   return 'Materiales guardados en el cofre.';
  });break;
 case 'scarecrow':offer('Cambiar sombrero',()=>{life.hat=(life.hat+1)%3;return ['Paja','Fieltro','Lana'][life.hat]});break;
 case 'bird':case 'insect':case 'fox':
  say(life.photos[k]?'Ya figura en tu álbum.':'Se detiene al notar tus pasos.');
  offer('Fotografiar',()=>{life.photos[k]=day;return 'Observación guardada · '+Object.keys(life.photos).length+' de 3 especies.'});break;
 case 'window':case 'farmhouse':say(night?'Se enciende una lámpara detrás del visillo.':'Hay sábanas secándose en la ventana.');break;
 default:say('La madera blanqueada por el sol conserva las marcas de la última crecida.');
 }
 return {text:text.join(' '),actions};
}
