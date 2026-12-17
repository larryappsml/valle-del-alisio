/** The homes are real indoor maps, never aliases of shops or quest rooms. */
import {residents} from './valley-life.mjs';
import {applyResidentInteriorArtLayout} from './resident-interior-art.mjs';
import {residentRoomGeometry,residentFurnitureTiles} from './resident-room-sizes.mjs';
export const LEGACY_HOMES=Object.freeze({
 alba:'home-alba',lucia:'home-limonero',clara:'home-loma',bruna:'home-mirador',dario:'home-patio'
});
const people=new Map(residents.map(n=>[n.id,n]));
export const residentHomeId=site=>site.existing||LEGACY_HOMES[site.id]||'home-resident-'+site.id;
export const homeTime=minute=>Number.isFinite(minute)&&(minute>=1140||minute<375);

// Variations use the game's existing hand-painted furniture. Each label is a
// separate examinable object; no career shop actions are borrowed for a home.
const decor={
 celia:['port','exhibit','Cámara de fuelle','En la tapa hay agujas de pino pegadas. Celia ha guardado aparte la foto de la primera nevada.','chart','Negativos del valle','Una tira va del muelle al molino. En el último negativo, todo el mundo parpadea.'],
 nora:['art','drafting','Caballetes de viaje','Aquí prueba mezclas que no enseña en el estudio. Hoy hay un verde hecho con tres ocres.','exhibit','Boceto sin firma','Una mancha azul se convierte en el reflejo del lavadero si miras desde la puerta.'],
 mateo:['forge','anvil','Yunque pequeño','El de la herrería es mucho más grande. Este lo usa para enderezar las cucharas de casa.','toolrack','Herramientas de su padre','El martillo más gastado tiene el nombre de Mateo, escrito con su letra de niño.'],
 ines:['warm','scales','Romana de viaje','Una pesa tiene forma de limón. Inés la lleva en la maleta cuando va a los mercados de la sierra.','book','Llibreta de casa','Hay una receta de coca al reverso de una lista de pedidos. La receta está subrayada.'],
 vera:['garden','nursery','Flores de la ventana','Vera deja que se abran aquí las flores que ya no salen a la venta. Esta noche huelen a miel.','teaset','Taza con una ramita','La ramita es de mirto. La puso en la taza para recordar que debe escribir a su amiga.'],
 adrian:['paper','drafting','Mesa de cartas','Debajo del orden del día guarda una carta de su abuela. La primera línea dice: «Escucha antes de hablar».','book','Libreta sin sello','Es la única libreta de Adrián que no lleva el sello del Ayuntamiento. Tiene dibujos de gatos.'],
 bruno:['warm','teaset','Fichas del dominó','Bruno ha lijado una ficha coja para que no vuelva a delatar el doble seis.','oven','Horno de casa','A diferencia del fogón de la taberna, aquí solo cabe un cuenco de barro. Hoy tiene sopa de cebolla.'],
 gabriel:['garden','book','Herbario particular','No hay fichas clínicas, solo plantas que Gabriel recogió en paseos largos. Una hoja es casi transparente.','scales','Balanza de sobremesa','Los contrapesos están guardados en tapones de corcho. Los más pequeños son para pesar semillas.'],
 hugo:['wood','workbench','Banco de ebanistería','En lugar de encargos hay una silla diminuta. Una nota dice: «Una pierna más y ya».','lumber','Castaño para casa','Hugo marcó con una H los tablones del antiguo banco familiar. Aún conservan una mancha de pintura.'],
 samuel:['art','drafting','Patrones de papel','Entre un patrón de abrigo y otro de guantes hay un corte de tela para una muñeca.','wares','Caja de hilos','Un carrete tiene siete tonos de azul. Samuel asegura que en la tela se distinguen todos.'],
 elisa:['garden','nursery','Esquejes de El Mirto','Tres esquejes, tres vasos: uno para el jardín, otro para Vera y el último para quien pregunte.','book','Cuaderno de botánica','Elisa ha fechado la primera flor de cada primavera desde que se mudó al Barrio Alto.'],
 nicolas:['forge','workbench','Transmisión diminuta','Una rueda mueve otras dos. El cuarto engranaje aún no encaja y Nicolás lo ha marcado con tiza.','exhibit','Invento que no salió','La etiqueta dice «abrelatas silencioso». En la vitrina se ven tres muelles doblados.'],
 marina:['wood','toolrack','Montura de Canela','La correa tiene tres agujeros nuevos. Marina dice que Canela creció más deprisa de lo que pensaba.','book','Cuaderno del establo','Entre las vacunaciones hay dibujos de las manchas de cada potro, para distinguirlos desde lejos.'],
 leonardo:['warm','breadrack','Tarros de harina','Cada tarro lleva el nombre del viento con el que molió el grano: levante, poniente y mistral.','scales','Pesa del molino','Es la menos gastada y solo se usa para la harina que regala al vecindario.'],
 olivia:['vines','cask','Barrica de muestra','Una tablilla anota la primera cosecha de su madre. Olivia no vende el vino de esa barrica.','book','Catas en casa','Hay una nota de una vendimia lluviosa: «huele a la piedra del primer camino».'],
 hector:['garden','seedbin','Reserva de semillas','Las de secano llevan un cordel doble. Héctor las guarda para las primaveras más secas.','chart','Plano de los surcos','En el margen se lee «dejar un paso para los que van al río».'],
 valentina:['warm','honeyjars','Miel del limonar','La miel más clara tiene una ramita de azahar atada al tarro. Es para Bruna.','hive','Cuadro de una colmena','Hay un solo hexágono intacto; Valentina lo usa para enseñar cómo trabajan las abejas.'],
 tomas:['wood','seedrack','Semillero de la cooperativa','Dejó una bandeja sin sembrar. Quiere reservarla a quien traiga una variedad que no conozca.','drafting','Turnos de riego','Tomás ha añadido un hueco libre los domingos, para quien no pueda venir durante la semana.'],
 ulises:['stone','exhibit','Vitrina de cuarzo','Las muestras están ordenadas de menor a mayor transparencia, no por valor.','chart','Corte de la cantera','La veta de cobre acaba justo debajo de una palabra rodeada tres veces: «agua».'],
 aitana:['stone','chart','Croquis de las cumbres','La ruta por el collado está anotada en rojo: «Solo si se ve el segundo hito».','rope','Cuerda del refugio','Aitana practica un nudo diferente en cada tramo. Uno está deshecho para enseñarlo mañana.'],
 erik:['forge','drafting','Sección del túnel','El dibujo tiene notas sobre el eco; Erik marca dónde cambia como si fuera otra medición.','toolrack','Caja de calibres','El más pequeño está envuelto en lana para que la aguja no se oxide.'],
 gael:['wood','toolrack','Roldana del teleférico','Es la primera que cambió Gael. La conserva para acordarse de escuchar cuándo canta un rodamiento.','book','Cuaderno del viento','Los días de niebla anota primero lo que oye y luego lo que ve.'],
 esteban:['paper','chart','Horario del primer tren','Los horarios están impresos, pero la última llegada se añadió a mano. Dice 19:03.','lantern','Lamparilla de andén','La lente roja se gira por la noche. Esteban aún le da cuerda aunque ya no haga falta.'],
 amalia:['spa','teaset','Juego de infusiones','El agua de la casa huele a menta. Amalia deja una taza caliente para quien llegue de las termas.','wares','Toallas bordadas','Cada punto azul corresponde a un caño del balneario. El último aún no se ha arreglado.'],
 iris:['warm','bed','Colcha de la hospedería','La hizo con retales de las cortinas antiguas. Cabe una ventana entera en la esquina.','book','Registro de recetas','En casa no registra huéspedes. Registra las cosas que aprendió a cocinar de ellos.'],
 elias:['port','lumber','Quilla a escala','Armó este modelo sin clavos. Cada sección se puede sacar para ver cómo se apoya la siguiente.','drafting','Plantilla del club náutico','El hueco de la proa tiene una marca de su mano. Mide los remates sin regla.'],
 lia:['spa','exhibit','Muestras del lago','Tres frascos parecen iguales hasta que miras de cerca: al fondo hay tres colores de limo.','chart','Aves de la ribera','Lía cuenta las garzas por la mañana. Una tarjeta dice: «La de la izquierda ya nos conoce».'],
 ismael:['garden','chart','Calendario de las marismas','Solo dibuja las crecidas que traen aves. Los inviernos secos quedan prácticamente en blanco.','net','Rejilla de observación','La usa para contar plantas acuáticas sin llevarse ninguna de la orilla.'],
 rodrigo:['port','net','Red de casa','Es la única red de Rodrigo que no ha tocado el mar. Está rematada para que no se enganche el gato.','book','Cuaderno de capturas','No aparecen los peces más grandes, solo los que consiguió devolver vivos.'],
 mia:['port','wares','Cajones del almacén','Mía ordena en casa muestras de bronce, corcho y loza. Las compra para los pescadores que reparan su propio material.','scales','Balanza de conchas','Al lado tiene conchas pesadas una a una: de dos gramos, cinco gramos y «mucho ruido».'],
 baltasar:['port','lantern','Lente del faro anterior','El vidrio conserva una línea de sal. Baltasar la llama «la marea de la luz».','telescope','Catalejo de balcón','En esta ventana mira tierra adentro. Dice que el mar ya lo ve lo suficiente en el trabajo.'],
 alex:['wood','workbench','Banco de ribera','Una cuchara a medio tallar ocupa el hueco que otras veces usa para el timón de un barco.','lumber','Tablas de una chalupa','Una junta de olivo está marcada con una estrella. Álex la resolvió sin hacer un agujero nuevo.'],
 candela:['warm','oven','Horno de pruebas','Hay una bandeja para la sal, una para el pan y otra con una etiqueta que dice «pregúntame antes».','book','Cuaderno de la abuela','La receta del arroz lleva una línea suelta: «Primero prueba el caldo, luego decide la sal».'],
 noa:['paper','chart','Rutas de los cargamentos','Noa dejó sin subrayar una ruta difícil: el primer envío al puerto de la otra orilla.','drafting','Sellos y etiquetas','Hay una caja de etiquetas con el nombre del valle en cuatro tipos de letra diferentes.'],
 felix:['port','rope','Línea de buceo','Lleva una marca cada dos metros. La más profunda está cosida con hilo rojo.','exhibit','Vidrio pulido por el mar','Félix recogió estos fragmentos en la misma cala. Ninguno tiene ya una esquina afilada.'],
 silvana:['garden','nursery','Secadero de hierbas','Los ramos más finos son de tomillo y poleo. Silvana deja el romero para perfumar la entrada.','book','Recetas sin peso','Las medidas son «un puñado» y «media sombra», pero Silvana siempre acierta con las cantidades.'],
 leandro:['stone','exhibit','Cerámica restaurada','Señaló con una raya las piezas que encontró cerca de la fuente. Falta un hueco del tamaño de una almendra.','drafting','Fichas de la excavación','En el reverso anotó los nombres antiguos de los caminos, preguntando casa por casa.'],
 abril:['wood','chart','Cuadrantes del bosque','Las rutas de Abril llevan símbolos para raíces, puentes y árboles donde anidan las aves.','rope','Nudos de guardabosques','La cuerda no es de trabajo. Es la que deja a los niños practicar antes de salir al campamento.'],
 sira:['paper','archives','Archivo de la torre','Las cajas guardan observaciones, no reliquias. Sira ha dejado la más reciente abierta.','telescope','Lentes de estudio','Un papel indica: «La primera muestra al amanecer. La segunda, cuando da la luz en la pared».']
};
const settings={
 port:{palette:'room-faro',floor:'sea',wall:'brick',window:'port',poster:'ship',rug:'hex',shelf:'tools'},
 art:{palette:'archive-elio',floor:'laid',wall:'paper',window:'curtain',poster:'map',rug:'stripe',shelf:'pots'},
 forge:{palette:'store-herreria',floor:'laid',wall:'brick',window:'green',poster:'list',rug:'runner',shelf:'tools'},
 warm:{palette:'home-mirador',floor:'laid',wall:'brick',window:'curtain',poster:'honey',rug:'hex',shelf:'jars'},
 garden:{palette:'home-alba',floor:'strip',wall:'paper',window:'green',poster:'plant',rug:'round',shelf:'pots'},
 paper:{palette:'home-loma',floor:'check',wall:'paper',window:'curtain',poster:'map',rug:'runner',shelf:'books'},
 wood:{palette:'workshop-hugo',floor:'strip',wall:'paper',window:'green',poster:'map',rug:'stripe',shelf:'tools'},
 vines:{palette:'inn-candil',floor:'check',wall:'brick',window:'green',poster:'plant',rug:'hex',shelf:'jars'},
 stone:{palette:'store-herreria',floor:'check',wall:'brick',window:'curtain',poster:'map',rug:'round',shelf:'tools'},
 spa:{palette:'clinic-gabriel',floor:'sea',wall:'tile',window:'port',poster:'plant',rug:'stripe',shelf:'jars'}
};
const b=(kind,x,y,id,label,text,opts)=>({id,kind:'room-'+kind,x,y,solid:true,label,text,opts,...(text?{action:'interior-note'}:{})});
function make(site,back){
 const n=people.get(site.id);
 const [theme,kind,label,text,second,label2,text2]=decor[site.id];
 const id=residentHomeId(site),d=n.index,m=d%4;
 const room={...residentRoomGeometry(id),decor:{...settings[theme],index:d}};
 const {left:a,right:z,back:top,front}=room;
 const {first,last,left:l,right:r}=residentFurnitureTiles(room);
 const tiles=Array.from({length:30},()=>Array(40).fill('void'));
 for(let y=top;y<front;y++)for(let x=a-1;x<=z+1;x++)tiles[y][x]=y<first||x<a||x>z?'wall':'woodFloor';
 tiles[front][20]='woodFloor';
 // Signature corners swap left/right and rows across the village. Keep open the
 // central lane between the door, the resident, and the back of the house.
 const bed=m%2?l:r,primary=m%2?r:l;
 const opts={variant:settings[theme].palette,house:id,theme,seed:d*113};
 const item=(what,x,y,k,name,story)=>b(what,x,y,id+'-'+k,name,story,opts);
 const objects=[
  item('bed',bed,first+1,'bed',kind==='bed'?label:null,kind==='bed'?text:null),
  item(kind==='bed'?'cabinet':kind,primary,first+3,'signature',kind==='bed'?'Armario de Iris':label,kind==='bed'?'Del cajón asoma un retal de la colcha. Iris lo guarda para cuando haga falta un remiendo.':text),
  item(second,primary+(m%2?-1:1),first+1,'detail',label2,text2),
  item(d%3===0?'chair':'teaset',bed,last-1,'seat'),
  item(d%2===0?'cabinet':'plant',primary,last,'corner')
 ];
 const backDoor={id:id+'-return',x:20,y:20,to:site.map,tx:back.x,ty:back.y,kind:'room-exit',action:'travel',label:'Salir a la calle',opts};
 const actor={id:id+'-resident',npc:n.id,kind:'npc',x:m%2?21:19,y:Math.max(first+1,15+(m%3===0?1:0)),solid:false,label:n.name,action:'talk',away:true};
 objects.push(actor,backDoor);
 return applyResidentInteriorArtLayout({id,name:'Casa de '+n.name,residentId:n.id,room,house:true,indoors:true,w:40,h:30,tiles,objects,exits:[backDoor],spawn:{x:20,y:19}});
}
export function buildResidentInteriors(sites,toLocal){
 return Object.freeze(Object.fromEntries(sites.filter(site=>people.has(site.id)&&!site.existing&&!LEGACY_HOMES[site.id])
   .map(site=>[residentHomeId(site),make(site,toLocal(site))])));
}
export function scheduleResidentHomes(rooms,minute){
 const away=!homeTime(minute);
 for(const room of Object.values(rooms))room.objects.find(a=>a.npc===room.residentId).away=away;
}
export function findResidence(sites,id){return sites.find(s=>s.id===id)||null;}
