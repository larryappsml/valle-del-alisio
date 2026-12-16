import {profiles,residents,returning} from './valley-life.mjs';
import {ITEMS} from './engine.mjs';
/** Historias breves de vecindad. Sin efectos antes de aceptar ni cobros automáticos. */
const freeze=Object.freeze;
const stat=(key,total,label)=>({type:'stat',key,total,label});
const event=(type,key,label)=>({type,key,total:1,label});
const visit=(key,label)=>event('visit',key,label);
const talk=(key,label)=>event('talk',key,label);
const inspect=(key,label)=>event('inspect',key,label);
const supplies=(options,label)=>({type:'supplies',options,total:1,label});
const cash=(money,friendship,items={})=>freeze({money,friendship,items:freeze(items)});
const story=(title,offer,progressLine,closing,reward,goals)=>freeze({
 title,offer,progressLine,closing,reward,goals:freeze(goals.map(g=>freeze(g.options?{...g,options:freeze(g.options.map(freeze))}:g))),
});
const requests=residents.filter(n=>!returning.has(n.id)&&!['rodrigo','ulises','clara','lucia','baltasar','esteban'].includes(n.id)).map(n=>{
 const friend=profiles[n.friend];
 return [n.id,story(n.name+' · '+n.role.split(' · ')[0],n.lines[0]+' ¿Hablarías con '+friend.name+'? Me vendría bien algo de '+ITEMS[n.want].name.toLowerCase()+'.',
  n.lines[1],n.lines[2],cash(35+n.index%6*5,14,{[n.give]:1}),[
   talk(n.friend,'Habla con '+friend.name),
   supplies([{[n.want]:1}],'Trae '+ITEMS[n.want].name.toLowerCase())
  ])];
});
export const PERSONAL_QUESTS=freeze({
 ...Object.fromEntries(requests),
 vera:story('Tres surcos con nombre',
  'Mi madre apartaba un puñado de semillas para quien estrenaba tierra. Nunca les ponía etiqueta. Decía que así preguntaban al volver. ¿Te apetece probarlo con tres surcos?',
  'Anota lo que plantaste. Luego me cuentas cuál salió primero.',
  'Mi madre apostaba siempre por el último. Decía que los otros dos ya tenían quien creyera en ellos. Guarda estas semillas para cuando te hagan falta.',
  cash(35,12,{seed_wild:2}),[
   stat('planted',3,'Siembra tres semillas después de aceptar'),
   stat('harvested',2,'Recoge dos piezas de cualquier cosecha'),
  ]),
 rodrigo:story('El pez que no sale en el dibujo',
  'De crío dibujé una carpa con ocho bigotes. Baltasar me hizo borrarle seis. Ahora necesito uno que haya pescado de verdad para contarme si los peces siguen saliendo igual en los dibujos.',
  'Pesca dos veces y pide a Baltasar que te cuente lo de la carpa. A ver cuántos bigotes le pone hoy.',
  '¿Que eran seis en el dibujo? Mira, ya no discutimos por peces. Discutimos por quién recuerda peor. Mañana le llevo el papel original.',
  cash(50,13,{bait:4}),[
   stat('fished',2,'Pesca dos peces con la caña'),
   talk('baltasar','Habla con Baltasar en la costa o el faro'),
  ]),
 ulises:story('La piedra de prueba',
  'Mi padre probaba el filo en una piedra apartada, jamás en un encargo. No he encontrado esa piedra, pero ya va siendo hora de elegir la mía. Si bajas a la mina, me sirve un trozo de mena o de carbón.',
  'Con tres piezas extraídas te da para elegir. Una muestra pequeña me basta; puedes guardar el resto.',
  'Me gusta que no la hayas pulido. Así se ve por dónde se partió. La dejo junto al yunque, donde pueda encontrarla aunque no tenga la lámpara encendida.',
  cash(74,14,{coal:2}),[
   stat('mined',3,'Extrae tres piezas de mineral de la mina'),
   supplies([{copper:1},{quartz:1},{coal:1}],'Trae una muestra: cobre, cuarzo o carbón'),
  ]),
 clara:story('La primera página',
  'En el libro del Archivo falta el nombre de quien trajo la primera piedra. No quiero inventarlo. Ve a mirar esa página y recorre el camino de los olivos. Quizá podamos añadir de dónde venía, aunque nunca sepamos quién fue.',
  'El libro está abierto en el Archivo; no hace falta que lo saques de allí. Después toma el camino al este de la villa.',
  'Eso haré: escribiré «del camino de los olivos» a lápiz. Y al lado dejaré espacio para un nombre. Borrar no tiene nada de malo si has dejado dónde corregir.',
  cash(47,15),[
   inspect('archive-elio-8','Examina el Libro de entrada en el Archivo de la Sal'),
   visit('orchard-road','Recorre el Huertos de la Acequia'),
  ]),
 alba:story('La maceta que aguantó',
  'Hay una maceta mía que lleva media vida perdiendo color y aún no se ha roto. Está en casa. Mira la marca del fondo y coloca algo tuyo en la finca. Dentro de años te gustará saber quién lo puso.',
  'No tiene que ser una maceta. Una losa, una valla o un farol también se quedan cuando tú te vas a dormir.',
  'Con la primera siempre da apuro elegir sitio. La siguiente ya encuentra dónde ponerse sola. Tengo otra maceta para ti; me sobró al arreglar la plaza.',
  cash(41,15,{flowerpot:1}),[
   inspect('home-alba-5','Examina las Macetas de la plaza en casa de Alba'),
   stat('built',1,'Coloca una decoración nueva en la finca'),
  ]),
 bruna:story('Un nudo que no aprieta',
  'En la ribera el viento me aflojó dos cuerdas de la caja de transporte. Se lo agradecí: me había pasado apretando. ¿Podrías traerme un poco de fibra y echar un vistazo al sitio donde baja la corriente?',
  'Dos puñados de fibra me bastan. Vuelve por la ribera; se nota enseguida dónde deja de soplar.',
  'Ese recodo es el sitio. Allí puedo abrir la caja sin que se me vuelen hasta las notas. Lo de hacer nudos flojos me lo vas a tener que recordar.',
  cash(33,13,{fertilizer:1}),[
   visit('river','Pasa por la Ribera de los Álamos'),
   supplies([{fiber:2}],'Lleva 2 fibras a Bruna'),
  ]),
 baltasar:story('El séptimo reflejo',
  'En la lente del faro hay un reflejo que no debería estar ahí. Mi abuelo me dijo que no lo arreglara, pero nunca explicó por qué. Mira la lente tú también. Inés sabrá decirte dónde cae la luz al bajar la marea.',
  'No toques el cristal; para eso le puse el taburete. Si ves a Inés, dile que pregunto por la luz, no por el tiempo.',
  'En la poza de la izquierda, claro. Mi abuelo usaba ese destello para saber qué roca quedaba seca antes de bajar. Casi lo arreglo por no preguntar.',
  cash(45,15,{bait:2}),[
   inspect('room-faro-5','Examina la Lente del faro'),
   talk('ines','Habla con Inés en la costa'),
  ]),
 lucia:story('El pan del mantel pequeño',
  'La libreta dice «dos» y no aclara si son panes o personas. Voy a hacer uno y partirlo en dos. Lee el apunte y, si andas sin trigo ni harina, unas astillas también me ayudan a calentar el horno.',
  'La libreta está cerca del horno. Con dos trigos, una harina o tres maderas puedo seguir.',
  'Ya me acuerdo de quién lo apuntó. Mi tía contaba los comensales para no quedarse hablando sola. Tú llévate un trozo; así hoy le salen las cuentas.',
  cash(42,14,{snack:2}),[
   inspect('home-limonero-2','Lee la Libreta de masas en Casa del Limonero'),
   supplies([{wheat:2},{flour:1},{wood:3}],'Trae 2 trigos, 1 harina o 3 maderas'),
  ]),
 dario:story('El lado que no se mueve',
  'Remendé el banco de la plaza dos veces por el mismo lado. A la tercera me agaché y vi que lo torcido era el suelo. Coloca algo sencillo en tu finca y reserva tres maderas para que podamos hacerle una prueba a este banco.',
  'Sitúa una pieza donde quede firme, valla o losa. Si vas a retocar la posición, hazlo antes de clavar.',
  'Esta madera para las cuñas va bien. Voy a dejar un lápiz debajo del banco, para que el siguiente que lo arregle apunte qué lado bailaba.',
  cash(63,14,{path:2}),[
   stat('built',1,'Coloca una losa, valla u otra decoración en la finca'),
   supplies([{wood:3}],'Lleva 3 maderas a Darío'),
  ]),
 nora:story('La estrella en el borde',
  'He marcado con una estrella el rincón de tus planos donde bajaría el techo. Antes de decidir, mira los planos y ve a la sierra. Desde allí se entiende por qué quiero que dejes una ventana libre.',
  'No tienes que comprarme nada. Mira el plano en mi taller y sube a la sierra por el paso de los pinos.',
  'Desde abajo parece que la montaña tapa toda la luz. Desde arriba se ve que solamente la encuadra. Ese es el dibujo que faltaba.',
  cash(53,15,{wood:3}),[
   inspect('nora-plans','Examina los Planos de la finca en el taller de Nora'),
   visit('ridge','Llega a Sierra Bermeja'),
  ]),
 mateo:story('La hilera que dejó de dar sombra',
  'Replanté el olivo que faltaba y, al año siguiente, Alba me preguntó quién necesitaba más la sombra: el camino o la gente que espera. No le supe contestar. ¿Te acercas a preguntarle a qué gente se refería?',
  'Vuelve por el camino de los olivos y habla con Alba. Si está en casa, igual te cuenta más.',
  'Los que esperan a quien viene del pueblo. No había caído. El siguiente banco lo pondré al otro lado de la curva, donde llegue la sombra primero.',
  cash(36,12,{snack:1}),[
   visit('orchard-road','Pasa por el Huertos de la Acequia'),
   talk('alba','Habla con Alba sobre la sombra'),
  ]),
 ines:story('La concha con una esquina rota',
  'Dibujé una concha como si fuera perfecta. Luego me di cuenta de que lo único que recordaba de ella era una muesca. Si bajas a las pozas con marea baja y encuentras una, me gustaría dibujarla como es.',
  'En la cala, la roca deja de cubrirse cuando baja la marea. Con una concha cualquiera me basta.',
  'A esta le falta un trocito también. Se lo voy a dibujar primero, antes de hacer el borde. Gracias por no venir con un puñado entero.',
  cash(60,14),[
   visit('beach','Visita la costa'),
   supplies([{shell:1}],'Recoge una concha en las pozas con marea baja y llévasela a Inés'),
  ]),
 celia:story('La vía que no cruza el papel',
  'En este plano antiguo la vía se corta justo donde hoy está el Mercado. La gente dice que el dibujante se equivocó. Mira ambas salas y dime si al callejón le sobra sitio o le falta papel.',
  'Primero puedes ver el plano en la Galería. En el Mercado fíjate en el ancho del paso, no en los puestos.',
  'Lo dejaron sin tinta para que se pudiera dibujar una vía nueva encima. Voy a contarlo en la cartela; me convence bastante más que llamar torpe al dibujante.',
  cash(76,15),[
   visit('albor-gallery','Entra en la Galería de las Mareas'),
   visit('albor-market','Entra en el Mercado del Estuario'),
  ]),
 esteban:story('La letra que se caía',
  'La imprenta de billetes me deja la última letra torcida. Me han dicho que todos los tipos están bien, así que empiezo a sospechar del banco. Deja una pieza instalada en tu finca y tráeme un poco de fibra o madera para calzar el mío.',
  'Lo mismo me sirve una valla colocada en el suelo que una losa. Para el calzo, dos fibras o una madera.',
  'No era la letra. Era la pata de atrás. Te guardo la primera hoja que ha salido recta. La segunda ya dice lo que tenía que decir, pero la primera me gusta más.',
  cash(64,14,{path:1}),[
   stat('built',1,'Coloca una decoración nueva en tu finca'),
   supplies([{fiber:2},{wood:1}],'Lleva 2 fibras o 1 madera a Esteban'),
  ]),
});
const extractId=value=>typeof value==='string'?value:value?.id;
const own=(o,k)=>Object.hasOwn(o,k);
const plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const whole=(v,max=1e9)=>Number.isFinite(v)?Math.max(0,Math.min(max,Math.floor(v))):0;
const day=s=>Math.max(1,whole(s.day,112000));
const eventTypes=new Set(['visit','talk','inspect']);
const draft=(s,q)=>({
 acceptedDay:day(s),completedDay:0,
 baseline:Object.fromEntries(q.goals.filter(x=>x.type==='stat').map(x=>[x.key,whole(s.stats?.[x.key])])),
 flags:{},
});
const code=(type,key)=>type+':'+key;
const result=(ok,message,details={})=>({ok,message,...details});
/** Loads only recognized objectives and accepted/completed dates; never awards anything. */
export function loadPersonalQuests(s,raw){
 const out={},source=raw?.personalQuests;
 if(plain(source))for(const [id,q] of Object.entries(PERSONAL_QUESTS)){
  const r=source[id];if(!plain(r)||!Number.isInteger(r.acceptedDay)||r.acceptedDay<1||r.acceptedDay>day(s))continue;
  const entry=draft(s,q);
  entry.acceptedDay=r.acceptedDay;
  if(Number.isInteger(r.completedDay)&&r.completedDay>=r.acceptedDay&&r.completedDay<=day(s))entry.completedDay=r.completedDay;
  for(const g of q.goals){
   if(g.type==='stat'&&Number.isFinite(r.baseline?.[g.key]))entry.baseline[g.key]=whole(r.baseline[g.key]);
   if(eventTypes.has(g.type)&&r.flags?.[code(g.type,g.key)]===true)entry.flags[code(g.type,g.key)]=true;
  }
  out[id]=entry;
 }
 s.personalQuests=out;return out;
}
function held(s,items){return Object.entries(items).every(([k,n])=>whole(s.inventory?.[k])>=n);}
function progress(s,g,r){
 const current=!r?0:g.type==='stat'?Math.max(0,whole(s.stats?.[g.key])-whole(r.baseline?.[g.key])):g.type==='supplies'?Number(g.options.some(o=>held(s,o))):Number(r.flags?.[code(g.type,g.key)]===true);
 const met=!!r?.completedDay||current>=g.total;
 return {...g,current:met?g.total:Math.min(g.total,current),met};
}
export function personalQuest(s,npcId){
 const npc=extractId(npcId);
 if(!own(PERSONAL_QUESTS,npc))return null;
 const q=PERSONAL_QUESTS[npc],r=s.personalQuests?.[npc],goals=q.goals.map(g=>progress(s,g,r));
 const phase=!r?'offer':r.completedDay?'done':goals.every(g=>g.met)?'ready':'active';
 return {...q,id:npc,npc,goals,phase,status:phase,acceptedDay:r?.acceptedDay??null,completedDay:r?.completedDay||null};
}
export function listPersonalQuests(s){return Object.keys(PERSONAL_QUESTS).map(id=>personalQuest(s,id));}
export function completedPersonalQuestCount(s){
 return Object.keys(PERSONAL_QUESTS).filter(id=>whole(s.personalQuests?.[id]?.completedDay)>0).length;
}
export function acceptPersonalQuest(s,npcId){
 const view=personalQuest(s,npcId);if(!view)return result(false,'No hay un encargo de este vecino.',{code:'quest'});
 if(view.phase!=='offer')return result(false,view.phase==='done'?'Este encargo ya está terminado.':'Ya tienes este encargo en el cuaderno.',{code:'already'});
 (s.personalQuests??={})[view.npc]=draft(s,PERSONAL_QUESTS[view.npc]);
 // If an offer is made in its target district, that visit already happened.
 if(typeof s.location==='string')notePersonalQuestEvent(s,'visit',s.location);
 return result(true,'Apuntas «'+view.title+'» en el cuaderno.',{quest:personalQuest(s,view.npc)});
}
export function notePersonalQuestEvent(s,type,key){
 if(!eventTypes.has(type)||typeof key!=='string')return false;
 let updated=false;
 const eventId=code(type,key);
 for(const [id,q] of Object.entries(PERSONAL_QUESTS)){
  const entry=s.personalQuests?.[id];
  if(!entry||entry.completedDay||!q.goals.some(g=>g.type===type&&g.key===key)||entry.flags?.[eventId])continue;
  (entry.flags??={})[eventId]=true;updated=true;
 }
 return updated;
}
// Plans payment without mutating state. Handles alternate and overlapping supplies.
function payment(s,goals){
 const pick=goals.filter(g=>g.type==='supplies');
 function resolve(index,debts){
  if(index===pick.length)return debts;
  for(const choice of pick[index].options){
   const sum={...debts};
   for(const [k,n] of Object.entries(choice))sum[k]=(sum[k]||0)+n;
   if(held(s,sum)){const later=resolve(index+1,sum);if(later)return later;}
  }
  return null;
 }
 return resolve(0,{});
}
export function turnInPersonalQuest(s,npcId){
 const q=personalQuest(s,npcId);
 if(!q||q.phase!=='ready')return result(false,q?.phase==='done'?'Ya cerraste este encargo.':'Todavía queda algo por hacer.',{code:q?.phase==='done'?'done':'not-ready'});
 const debt=payment(s,q.goals);
 if(!debt)return result(false,'Ya no llevas todo lo que hace falta.',{code:'supplies'});
 s.inventory??={};
 for(const [k,n] of Object.entries(debt))if((s.inventory[k]=whole(s.inventory[k])-n)<=0)delete s.inventory[k];
 for(const [k,n] of Object.entries(q.reward.items))s.inventory[k]=whole(s.inventory[k])+n;
 s.money=whole(s.money)+q.reward.money;
 const friends=(s.friendship??={}),f=(friends[q.npc]??={points:0,talkDay:0,giftDay:0});
 f.points=Math.min(1000,whole(f.points)+q.reward.friendship);
 if(s.stats)s.stats.hearts=Math.max(whole(s.stats.hearts),Math.floor(f.points/40));
 s.personalQuests[q.npc].completedDay=day(s);
 const ally=friends[profiles[q.npc]?.friend];
 if(ally)ally.points=Math.min(1000,ally.points+4);
 return result(true,q.closing,{money:q.reward.money,friendship:q.reward.friendship,reward:q.reward,quest:personalQuest(s,q.npc)});
}
