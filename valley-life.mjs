// Home, meeting point, collaborator, personal request, contribution, three chapters.
export const returning=new Set(['mateo','nora','alba','ines','vera','celia','bruna','dario']);
const previous={nil:'rodrigo',maia:'ulises',elio:'clara',irene:'lucia',simon:'baltasar',julian:'esteban'};
export function migrateCast(saved){
 if(!saved)return;
 for(const [from,to] of Object.entries(previous)){
  for(const key of ['friendship','personalQuests','chatTurns','scenes']){
   const group=saved[key];
   if(group?.[from]!==undefined&&group[to]===undefined)group[to]=group[from];
  }
 }
 for(const q of Object.values(saved.personalQuests||{})){
  if(q?.flags?.['talk:simon'])q.flags['talk:baltasar']=true;
 }
}
const stories=[
 ['Adrián','Alcalde · Ayuntamiento','town',18,12,'Hugo','stone','path','Quiero que entren carros en la plaza. Mi abuela dice que antes tendré que mover su banco.','Probé la ruta con un carro prestado. La curva se lleva dos rosales por delante.','Hemos desviado los carros por el mercado. El banco se queda.'],
 ['Clara','Archivera · Biblioteca','town',24,12,'Leandro','quartz','lantern','Hay un lago raspado en este mapa. Alguien quiso borrarlo.','La luz al trasluz deja ver tres sellos. El sol va antes que la ola.','En el reverso aparece la luna. Prueba esa secuencia en las ruinas.'],
 ['Mateo','Herrero · La fragua','town',27,10,'Erik','copper','copper_bar','Hace años quebré una campana al templarla. Ahora solo acepto bisagras.','Una bisagra también canta si sabes escuchar. Voy a volver al horno.','Ya suena la campana nueva. Dejé la primera grieta a la vista.'],
 ['Lucía','Panadera · Horno de leña','town',9,14,'Leonardo','flour','loaf','La masa de mi padre ya no sube igual. Creo que ha cambiado la molienda.','La he dejado dormir en barro toda la noche. Huele a manzana.','El pan aguanta hasta la feria. Te reservo el primer pico.'],
 ['Bruno','Tabernero · El Candil','town',13,19,'Candela','lemon','snack','En las mesas del fondo todos hablan de la mar y nadie pide pescado.','Anoche hicimos una cata a oscuras. ¡Ganó la sopa del muelle!','El jueves dejo las mesas largas para la gente del puerto.'],
 ['Vera','Florista · Patio del mercado','town',14,11,'Elisa','wild','flowerpot','El viento me mezcla los pólenes. Una flor ha salido con dos colores.','He separado los esquejes pálidos del resto.','Ya hay flores bicolores para los balcones del barrio.'],
 ['Gabriel','Médico · Consultorio','town',31,16,'Silvana','moss','snack','Faltan páginas en el herbario del consultorio. Busco el dibujo del musgo azul.','Encontré un pliego prensado bajo la tapa.','Vamos a dejar copias en la escuela para que nadie arranque la última planta.'],
 ['Inés','Comerciante · Suministros','town',12,12,'Noa','shell','seed_bean','Si compro cajas enteras, ¿quién se va a quedar con tanta semilla?','Un barco acepta media carga si vuelve con fruta.','Ya puedo vender sobres pequeños. Me guardo uno para mi balcón.'],
 ['Hugo','Carpintero · Taller','town',29,19,'Adrián','wood','fence','Los balcones nuevos se pudren por debajo. Echo de menos los encajes de mi abuelo.','Encontré la plantilla en una caja de anzuelos.','He hecho un banco sin un solo clavo. Ven a probarlo.'],
 ['Nora','Pintora · Estudio de la Cal','villa-alta',14,22,'Celia','coal','flowerpot','Después del taller pinto tejados. Jamás acierto el rojo de las cinco.','He probado a mezclar polvo de teja con aceite.','Cuelgo mis vistas en el barrio alto. Hasta el marco lo hice yo.'],
 ['Samuel','Sastre · Aguja fina','villa-alta',6,22,'Valentina','fiber','lantern','Mi máquina se come el hilo de lino. Necesito que resbale mejor.','Un poco de cera y la aguja cruza hasta la lona.','He cosido los banderines de la fiesta con retales.'],
 ['Alba','Maestra · Escuela del jardín','villa-alta',31,24,'Ismael','reed','seed_turnip','Quiero que mi clase salga del jardín. En el libro todas las aves son grises.','Hicimos prismáticos con tubos de caña.','Cada pupitre lleva el nombre de un ave que vimos en la excursión.'],
 ['Elisa','Botánica jubilada · Plaza','villa-alta',12,20,'Vera','flowerpot','seed_wild','Juraría que aquí crecía el mirto de sal. Hace veinte años que no lo veo.','Ha salido un brote en el patio del lavadero.','Tengo tres plantas madre. Una se queda en la plaza.'],
 ['Nicolás','Inventor · Barrio Alto','villa-alta',27,20,'Héctor','copper_bar','fertilizer','Mi reloj de riego adelanta cada vez que llueve.','Le puse un flotador. Ayer cerró solo la compuerta.','El huerto ahorra dos cubos por surco y por mañana.'],
 ['Celia','Fotógrafa · Casa del jardín','villa-alta',16,19,'Nora','quartz','shell','Desde la galería traigo fotos antiguas. Me falta localizar este balcón.','La sombra de la campana coincide a mediodía.','He colgado las dos vistas juntas. Han pasado cuarenta años y sigue la misma maceta.'],
 ['Marina','Ganadera · Rancho','ranch',33,22,'Darío','grain','egg','Canela no quiere separarse del caballo. Me tiene loca.','Junté los dos cercados para que duerman cerca.','La cría ya sigue a Lucero por el prado.'],
 ['Darío','Entrenador · Establo','ranch',25,22,'Marina','corn','grain','Lucero se asusta con el ruido de la feria.','Hemos dado una vuelta entre los puestos vacíos.','Hoy ha pasado al trote bajo las banderas.'],
 ['Leonardo','Molinero · Molino del este','ranch',30,9,'Lucía','wheat','flour','Mi piedra muele tan fino que la harina parece humo.','He abierto un poco la separación de las muelas.','Prueba el pan nuevo. Se nota cada grano.'],
 ['Olivia','Enóloga · Bodega','ranch',8,9,'Tomás','berry','seed_berry','La cepa vieja da cuatro racimos. Mi familia quiere arrancarla.','Injerté una yema en la hilera de sombra.','Vamos a embotellar el primer mosto de la cepa recuperada.'],
 ['Héctor','Agricultor · Huerto común','orchard-road',15,14,'Nicolás','seed_bean','seed_wheat','Guardo las semillas por año, pero se me emborronan las etiquetas.','Ahora marco la cosecha con muescas en el tarro.','Cualquiera puede empezar su huerto con una cucharada de este banco.'],
 ['Valentina','Apicultora · Casa del campo','ranch',9,23,'Bruna','wild','honey','La miel de este lado del valle sabe a corteza.','He llevado dos cajas a los azahares.','Hay tarros de dos colores. Los dejo a la luz para que se vea.'],
 ['Tomás','Agricultor · Cooperativa','ranch',16,21,'Olivia','turnip','seed_berry','Te apuesto una cesta a que cosecho antes que tú.','Una helada me ha dejado sin media hilera. Me cuesta pedir ayuda.','Si juntamos la cosecha llenamos el carro. ¿Socios?'],
 ['Ulises','Geólogo · Mina','ridge',26,11,'Leandro','stone','quartz','Esta veta tiene la curva de una concha. Aquí arriba, imagínate.','El estrato continúa bajo el camino.','La montaña fue fondo marino. He enviado una muestra al archivo.'],
 ['Aitana','Guía · Refugio','ridge',8,21,'Gael','loaf','lantern','Se han borrado las marcas del paso alto.','He atado cintas rojas en la subida.','Hasta con niebla veo el refugio desde la última curva.'],
 ['Erik','Ingeniero · Taller minero','ridge',21,15,'Mateo','copper_bar','copper','El ascensor tiembla en la tercera parada.','Una polea está ovalada. La llevé a la fragua.','Ahora bajo las muestras sin perder ni una esquirla.'],
 ['Gael','Guarda · Teleférico','pine-pass',27,16,'Aitana','wood','snack','Me retiré del rescate, pero cuento a todos los que suben.','El refugio ya tiene un libro de llegadas.','Cuando cierran la última página puedo cenar tranquilo.'],
 ['Esteban','Jefe de estación','station',19,14,'Iris','coal','copper','Mi primer tren llegaba vacío. Aun así me ponía la gorra.','Me han pedido parar aquí el expreso de costa.','Por fin vendo billetes de ida y vuelta el mismo día.'],
 ['Amalia','Termas · Balneario','station',31,10,'Gabriel','lemon','snack','El vapor me empaña hasta las cuentas de la caja.','He abierto la galería para ventilar.','Ahora hay una hora tranquila para quienes salen del turno de noche.'],
 ['Iris','Anfitriona · Hospedería','station',10,9,'Esteban','loaf','lemon','Las habitaciones del norte llevan meses cerradas.','Han reservado para la semana de la feria.','Me faltan toallas, pero sobran historias en el desayuno.'],
 ['Elías','Constructor · Club náutico','lake',9,24,'Álex','wood','bait','El bote de mi hermano deriva a la derecha.','He cambiado los remos de lado. Era mi brazo.','Ya llego al templete sin dar vueltas.'],
 ['Lía','Bióloga · Caseta del lago','lake',28,5,'Ismael','minnow','bait','Han desaparecido los alevines de la orilla.','Hay burbujas bajo la pasarela.','Usan las tablas de techo. Dejaremos la sombra en paz.'],
 ['Ismael','Naturalista · Humedales','river',9,18,'Alba','fiber','seed_wild','La garza se va al oír crujir las tablas.','Cubriré el suelo con juncos secos.','Hoy se ha quedado incluso con toda la clase mirando.'],
 ['Rodrigo','Pescador · Lonja','port',12,11,'Mía','bait','minnow','Mi padre echaba las redes al alba. Últimamente vuelven vacías.','Probé al caer la tarde, cuando cambia el viento.','Vuelvo con el último sol y la cesta llena.'],
 ['Mía','Tienda marítima','port',17,12,'Rodrigo','fiber','bait','El cebo se me suelta en las corrientes fuertes.','He trenzado el lino como una pequeña cesta.','Se acabó regalar comida a todos los peces del puerto.'],
 ['Baltasar','Farero · Punta del Candil','port',6,18,'Félix','lantern','amber','En el diario de mi abuelo falta el nombre de un barco.','Dos destellos y una pausa. Era su señal.','Ya sé dónde buscar el casco. Mira al sur desde la linterna.'],
 ['Álex','Carpintero de ribera · Astillero','port',30,11,'Elías','wood','path','Quiero botar una barca que quepa en esa cala tan estrecha.','La quilla ya pasa entre las rocas.','La bautizamos La Aguja. Cose las dos orillas.'],
 ['Candela','Chef · Restaurante del puerto','port',21,10,'Bruno','trout','loaf','Me niego a tirar las cabezas de pescado.','El caldo lleva tres horas al fuego.','He ganado el concurso con lo que antes se tiraba.'],
 ['Noa','Exportadora · Muelle','port',34,16,'Inés','fig','seed_beet','Me devuelven las cajas de fruta por un golpe en la piel.','Probamos a envolverlas en hojas de parra.','La primera remesa llegó entera. Ya piden otra.'],
 ['Félix','Buzo · Casa costera','port',7,9,'Baltasar','shell','quartz','He visto una campana verde en el fondo.','Limpié una letra. Parece una A.','Era la del Alondra. El farero tenía razón.'],
 ['Silvana','Herbolaria · Cabaña','ruins',9,22,'Gabriel','oyster_mushroom','fertilizer','Busco un tinte que aguante la lluvia.','Probé con piel de seta y agua del pozo.','Mira mis mangas. Tres lavados y siguen azules.'],
 ['Leandro','Arqueólogo · Ruinas','ruins',19,12,'Clara','amber','gem','Creía que este arco era una puerta. No hay bisagras.','Al amanecer la sombra toca el primer sello.','Es un calendario. Sol, ola y luna señalan la siembra.'],
 ['Abril','Guardabosques · Campamento','festival',8,11,'Silvana','seed_wild','moss','El claro se ha quedado sin flores desde la última verbena.','He movido las mesas hacia el escenario.','Han vuelto los zorros. Se oyen desde la tienda.'],
 ['Sira','Investigadora · Torre','ruins',31,24,'Ulises','gem','amber','Hay una luz bajo la colina que se enciende al anochecer.','Anoche la seguí con el telescopio.','Es la luna reflejada en una geoda. La cueva respira luz.'],
 ['Bruna','Apicultora · Ribera','river',12,17,'Valentina','wild','honey','Las abejas cruzan el río antes de que yo pueda seguirlas.','Una volvió con polen blanco.','He localizado los azahares. Compartiremos las colmenas de ambas orillas.']
];
const key=name=>name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
export const residents=stories.map(([name,role,location,x,y,friend,want,give,...lines],index)=>({
 id:key(name),name,role,location,x,y,friend:key(friend),want:want==='reed'?'fiber':want,give,lines,index,
 likes:[want==='reed'?'fiber':want,'loaf']
}));
export const profiles=Object.fromEntries(residents.map(n=>[n.id,n]));
export function chapter(s,n){
 const progress=s.personalQuests?.[n.id]?.completedDay?4:0;
 return Number(s.day+progress>=4+n.index%4)+Number(s.day+progress>=11+n.index%7);
}
export function lineFor(s,n,turn=0){
 const friend=profiles[n.friend];
 const moment=chapter(s,n);
 const options=[n.lines[moment],friend.name+' me ha contado algo. «'+friend.lines[chapter(s,friend)]+'»',
  s.rain?'Hoy me quedo a cubierto. '+n.lines[moment]:'Hoy busco a '+friend.name+'. '+n.lines[moment]];
 if(s.personalQuests?.[friend.id]?.completedDay)options.push('Gracias por echar una mano a '+friend.name+'. Aquí lo hemos notado enseguida.');
 return options[turn%options.length];
}
export const costumeBases=['simon','vera','mateo','irene','nil','alba','julian','ines','dario','nora','elio','celia','bruna','julian','vera','maia','dario','elio','irene','mateo','bruna','julian','elio','nora','dario','simon','simon','vera','irene','nil','ines','elio','mateo','maia','simon','dario','irene','celia','julian','alba','elio','nora','ines','bruna'];
