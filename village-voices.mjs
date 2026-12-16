import {profiles,lineFor} from './valley-life.mjs';
/** Conversaciones corrientes. Las escenas, sus regalos y los puntos viven en engine.mjs. */
const voices={
 celia:{
  intro:'Soy Celia. La primera vez que vi el estuario fue desde un tren. Ahora cuido los planos que hicieron posible ese viaje.',
  work:['Mira el reverso de los planos. Ahí es donde los maquinistas se permitían escribir sus propias notas.','Conservo el andén pintado un poco torcido. Si lo pones recto, se pierde el trabajo de quien lo pintó.','El primer tren tardaba tanto en detenerse que la gente se despedía dos veces. A veces en calles distintas.'],
  friend:['Tengo un rincón en la galería para las historias que aún no he oído. Si me traes una, dime si quieres que aparezca tu nombre.','Ahora cuando vuelvo al valle no siento que vaya hacia atrás. Solo que deja de oírse el tren.'],
  rain:['La humedad del puerto se lleva peor con el papel que con las personas. Hoy ha ganado el papel.'],
  season:{spring:'Las ventanas de la galería se abren al mediodía. Es cuando el canal devuelve luz al techo.'}
 },
 julian:{
  intro:'Julián. Si ves una mancha de tinta en un cartel, probablemente lleva mi firma.',
  work:['A los avisos les pongo dibujos. Un pez se entiende antes de llegar al final de la calle.','Tiro de la prensa despacio. Si tengo prisa, acerco la cara y el papel acaba con mi nariz impresa.','Hoy he probado tinta azul de fondo. Al mojarse se ha hecho gris. Ahora lo llamo color de estuario.'],
  friend:['El primer cartel que vendí se lo compré yo a mi madre. No quisimos discutir quién le había hecho el favor a quién.','Me guardo los nombres que no me caben en la prensa. Algún día haré un cartel solo para ellos.'],
  rain:['Con lluvia uso letras gruesas. Así se lee aunque todavía hayas de sacudir el paraguas.'],
  season:{summer:'Cuando calienta la prensa, me llevo las pruebas a la sombra antes de decidir si valen.'}
 },

 nora:{
  intro:'Soy Nora. Si la cocina se te queda pequeña, tráeme madera y piedra. Si es el horno lo que no da más de sí, también te puedo ayudar.',
  work:['El horno de tiro largo usa el mismo calor dos veces. El truco no era avivarlo, sino dejar de desperdiciar lo que ya tenía.','Antes de cortar mido dos veces. Si tiene que encajar en una casa vieja, mido tres y me llevo una cuña.','Deja que asiente el polvo antes de pasar. Si ves una línea hecha con tiza, no la borres: puede que sea tu puerta.'],
  friend:['Dibujo una estrella en el borde de cada plano. Es el rincón donde me habría sentado de niña.','El primer banco que hice temblaba. Me lo llevé a casa y ahora es el banco en el que desayuno. Ya casi no me acuerdo de arreglarlo.'],
  rain:['La madera huele distinto antes de la lluvia. No te sabría decir el olor, pero sí que tengo que entrar las tablas.'],
  season:{spring:'Con el primer sol dejo que se sequen los tablones de afuera.',autumn:'Corto leña antes de que llegue la humedad al taller.'}
 },
 mateo:{
  intro:'Esta senda antes iba por un atajo. Luego plantamos los olivos y decidimos que era mejor pasar despacio.',
  work:['El agua del manantial se oye antes de verse. Si te pierdes, quédate quieto y escucha.','La cuesta del norte te ahorra barro. Por abajo, en cambio, a veces encuentras fruta que nadie ha venido a buscar.','Hay días en que cruzo la acequia solo para sentarme al otro lado. El banco es igual, pero el sol no.'],
  friend:['Nunca tuve prisa por salir de aquí. Los olivos llevan cien años sin dar un paso y se enteran de todo.','En el bancal viejo todavía encuentras cosas que no son piedras. Nosotros les dábamos mucho uso antes de que acabaran debajo de una raíz.'],
  rain:['Si el camino refleja las copas, ve por las piedras. Las moví a propósito para no tener que saltar.'],
  season:{spring:'Vuelve dentro de una semana y verás qué color coge la acequia.',summer:'En verano te presto la sombra. Los olivos nunca me piden que les pregunte.'}
 },
 ines:{
  intro:'Soy Inés. Cuando baja la marea quedan tres pozas en la cala. Agáchate y espera a que se calme el agua.',
  work:['No te lleves todas las conchas si el agua aún cubre la roca. Yo dibujo las que no puedo recoger.','Dibujo la cara de abajo de cada concha. Es lo primero que se pierde cuando alguien la pega a una caja.','El alga roja aparece siempre en la misma poza. Yo ya la tengo anotada, pero cada semana la busco igual.'],
  friend:['Hay días en que sé qué hora es por el agua antes de mirar el reloj. Eso solo me pasa aquí.','De niña me dejaban entrar en el faro si prometía no tocar el cristal. Nunca me dijeron nada de dibujarlo.'],
  rain:['Si el agua de las pozas no se queda quieta, fíjate en el borde. Así puedes ver qué se mueve y qué no.'],
  season:{winter:'En invierno los dibujos me salen con líneas torcidas. Las conchas tienen la culpa de quedarse tan frías.',summer:'Es mejor venir temprano. A media mañana la arena ya se te pega al cuaderno.'}
 },

 vera:{
  intro:'Soy Vera, la de los sobres de semillas. ¿Te has quedado con la finca del molino? Empieza por dos surcos. Ya tendrás tiempo de cansarte.',
  work:[
   'Prueba a sembrar un poco hoy y otro poco unos días después. Así no te cae toda la cosecha encima el mismo martes.',
   'Las judías dan más de una tanda. Recoge lo que esté listo y deja la planta en su sitio. Eso sí, acuérdate de volver.',
   'A final de estación miro el calendario antes de vender un sobre. Me fastidia más una semilla perdida que una venta menos.',
   '¿El cajón de envíos? Deja ahí lo que quieras vender y olvídate hasta la mañana. No hace falta esperar al carro.',
   'Guardo los sobres en latas de galletas, con el nombre bien grande. Aun así, el otro día abrí una buscando la merienda.',
  ],
  friend:[
   'Mi madre marcaba en el marco de la puerta cuánto crecía yo. Luego hacía lo mismo con sus tomateras. Las tomateras ganaban siempre.',
   'De pequeña odiaba separar el trigo de la paja. Ahora, cuando hay poco ruido en la tienda, me doy cuenta de que lo echo de menos.',
   'Me sé lo que planta cada cual con solo oír cómo pide el cambio. Contigo todavía me equivoco. Sigue así.',
   'Si alguna vez vuelve a oler a pan por el camino del molino, avísame. Quiero pasar por allí antes de abrir la tienda.',
  ],
  rain:[
   'Hoy la lluvia te ahorra el riego. A mí me toca poner un trapo en la puerta para que no se me cuele media huerta.',
   'Me gusta la primera lluvia después de varios días de sol. En seguida vienen todos a decirme que siempre supieron que iba a llover.',
  ],
  season:{
   spring:'En primavera todos piden melones. Y en verano, cuando por fin los tengo, me preguntan por las calabazas.',
   summer:'Cierro un rato las contraventanas cuando aprieta el sol. Si ves la tienda oscura, llama igual, que estoy dentro.',
   autumn:'Las calabazas de brasa caben muy bien en el sobre. En el mostrador, cuando vuelven crecidas, ya es otra historia.',
   winter:'En invierno aún puedes sembrar rábanos de nieve y guisantes de escarcha. Pregúntame por ellos antes de guardar la azada.',
  }
 },
 nil:{
  intro:'Nil. Si ves la caña apoyada en la baranda, es mía. Si la ves flotando, también. En ese caso, avísame.',
  work:[
   'Cuando piquen, mira el corcho, no el agua entera. Es mucho más fácil ver qué ha cambiado.',
   'No te fíes del pez que casi has sacado. Es el que mejor se te va a quedar en la memoria y el que más va a crecer cada vez que lo cuentes.',
   'Un poco de cebo ayuda. No hace milagros, que si los hiciera yo no habría traído un bocadillo.',
   'En el estanque pruebo cerca de los juncos. En el río prefiero quedarme donde no estorbo a nadie con la caña.',
   'Si se suelta uno, vuelve a lanzar. Aquí no hay nadie llevando la cuenta. Bueno, salvo los patos, y no dicen nada.',
  ],
  friend:[
   'Mi tío se sentaba en esta orilla con una silla plegable. Un día pescó la silla de otro. Se la quedó porque, según él, era mejor.',
   'Antes venía al río porque en casa éramos nueve. Ahora vengo porque me gusta; en casa ya solo quedamos dos, contando al gato.',
   'Tengo un banco favorito en cada orilla. Si algún día quieres silencio del bueno, te enseño el mejor.',
   'Me enseñaron a hacer nudos para que duraran años. Al final lo que mejor sé hacer es deshacer los que hago con prisa.',
  ],
  rain:[
   'Muchos se van en cuanto llueve. Los peces, por lo que he podido comprobar, no.',
   'Hoy he traído una chaqueta seca de sobra. Eso quiere decir que la que llevo puesta tardará poco en calar.',
  ],
  season:{
   spring:'Con el río crecido, dejo descansar la corriente y pruebo más cerca de la orilla. Así tengo excusa para no mojarme los pies.',
   summer:'Si se te acaba el agua en pleno julio, recoge la caña y vuelve a casa. El pez no tiene prisa y tú tampoco deberías.',
   autumn:'Las hojas flotantes se mueven casi como el corcho. El otro día estuve pendiente de una durante diez minutos. Ni picó ni le faltó mucho.',
   winter:'En invierno hay que saber llevarse algo caliente. Hoy me he acordado de la taza, pero no de llenarla.',
  }
 },
 maia:{
  intro:'Soy Maia. Hago herramientas, las arreglo y, si un mango te hace daño, te lo digo antes de vendértelo.',
  work:[
   'Tráeme cobre si quieres mejorar una herramienta. Importa más con qué estás trabajando cada día que tener todo el taller reluciente.',
   'Si vas a bajar a Bermeja, lleva algo de comer. Volver para buscar el pan que te has dejado ocupa más tiempo del que parece.',
   'Cuando una piedra suena hueca, me fijo en el sitio del que viene el ruido. Cuando me suena hueca la barriga, paro.',
   'Un buen pico no tiene que pesar más. Tiene que caer justo donde lo mandas. Luego ya se encarga la piedra.',
   'Antes de dar por perdido un piso, rompe algunas vetas y mira la escalera. No hace falta bajar más de lo que te apetezca.',
  ],
  friend:[
   'Mi primera colada acabó pareciéndose a una cucharilla. Mi abuela la usó veinte años para medir el café. Yo no le discutí el plano.',
   'Elio me pide que firme las cosas para el archivo. Le he dicho que si pone «Maia» también en las que salen torcidas, me lo pienso.',
   'Tengo una caja con las piezas que no me salieron bien a la primera. Cuando alguien me dice que esto es cuestión de mano, se la enseño.',
   'En el taller puedo saber quién llega por cómo deja las herramientas en el banco. Las tuyas todavía las deja demasiado deprisa. Eso se arregla.',
  ],
  rain:[
   'Si te pilla el chaparrón al salir de la mina, esperas bajo el alero. La piedra mojada resbala; no merece la pena acabar con el culo en el suelo.',
   'Con la humedad se me enfría el café en cuanto lo dejo en el banco. El metal, en cambio, parece hacerlo solo cuando no me corre prisa.',
  ],
  season:{
   spring:'En primavera aparecen azadas que no se han limpiado desde octubre. Las arreglo igual. A algunas las saludo por su nombre.',
   summer:'Dejo la puerta del taller entreabierta para que corra el aire. Si oyes tres golpes seguidos, un momento: no me quedan manos para abrir.',
   autumn:'Antes de las primeras lluvias se nota quién ha usado el pico todo el verano. Traen el mango pulido de tanto agarrarlo.',
   winter:'Con frío me cuesta empezar a trabajar. Enciendo la fragua y me coloco cerca. Eso sí: el café va en una repisa aparte.',
  },
  ridge:[
   'Por la tarde suelo subir a la sierra. En el taller veo cómo se gasta la herramienta. Aquí veo en qué se la gasta la gente.',
   'A esa entrada la llamamos Bermeja por el color de la roca cuando le da el sol. Por dentro, de roja, ya verás que tiene poco.',
  ]
 },
 elio:{
  intro:'Elio. Estoy reuniendo mapas, muestras y recuerdos del valle. Si traes algo y no sabes qué es, lo miramos juntos.',
  work:[
   'En el archivo tengo un mapa con cuatro nombres para el mismo tramo de río. De momento los he apuntado todos. Quien venga a discutirlos, que traiga otro mapa.',
   'Si encuentras un mineral curioso, tráeme una muestra. Para la etiqueta me sirve más saber dónde lo hallaste que cuánto cuesta.',
   'El tablón cuenta bastante bien lo que necesita el pueblo hoy. Para saber lo que necesitaba hace cincuenta años hay que leer los márgenes de los libros.',
   'Los nombres que no salen en los mapas suelen ser los mejores. Hay un camino que aquí todos llaman «por detrás de lo de Vera», y nadie se pierde.',
   'Intento que en el archivo haya sillas cómodas. Quien viene solo a dejar una muestra suele quedarse a contar algo si se puede sentar.',
  ],
  friend:[
   'Mi abuelo me llevaba por el paseo a contar faroles. Cuando no estaba seguro, volvía al anterior. Hacíamos el paseo dos veces sin enterarnos.',
   'La primera historia que escribí para el archivo era la de mi familia. Mi tía la leyó y me pidió que añadiera al perro. Tenía razón.',
   'Estoy guardando, con tu permiso, un hueco para la finca. Cuando ya no te acuerdes de qué parecía imposible, podemos comparar notas.',
   'En el plano viejo del paseo hay marcas de cera al lado de cada farol. Me gusta pensar que quien lo dibujó comprobó el plano de noche.',
  ],
  rain:[
   'Si entras con el mapita mojado, no lo dobles más. Ponlo aquí sobre la mesa. Yo también he perdido nombres por querer guardarlos demasiado pronto.',
   'Tengo un cubo bajo la gotera. Llevo tres inviernos pensando que debería ponerle una etiqueta de inventario.',
  ],
  season:{
   spring:'En el archivo no abro la ventana hasta guardar los papeles sueltos. La primavera pasada un recibo acabó en la tienda de Vera.',
   summer:'En verano algunos vienen al archivo por el fresco. Lo disimulan cogiendo un libro muy gordo, como si fueran a leérselo entero.',
   autumn:'Recojo hojas para separar las páginas mientras trabajo. Luego paso enero sacándolas de los libros y preguntándome para qué las puse.',
   winter:'En invierno se lee mejor cerca de la ventana. Si se hace tarde, avísame y acerco un farol; no pienso echarte a mitad de página.',
  }
 },
 alba:{
  intro:'Soy Alba, la que recoge las hojas de la plaza. Si dejas una maceta fuera de mi casa, doy por hecho que hay que cuidarla.',
  work:['Hoy he movido el banco medio metro. Era eso o podar el limonero. El banco se ha quejado menos.','Dejo crecer un poco de hierba junto a la fuente. Si todo está demasiado limpio, parece que aquí no se sienta nadie.','El compost va en tierra preparada. Cuando me sobra un puñado, lo dejo a la entrada para quien lo necesite.','La regadera de la plaza pierde por el asa. Maia dice que se la lleve; yo digo que mañana. Llevamos así dos primaveras.'],
  friend:['Mi padre ordenaba las macetas por altura. A mí me gusta poner una pequeña delante, para que los críos la vean antes que nosotros.','Te guardé sitio a la sombra del limonero. Es el mismo de siempre, pero hoy te lo digo antes de que me lo quiten.','Cuando llegué, la fuente llevaba años seca. La primera persona que se atrevió a sentarse al lado acabó mojada hasta las rodillas.'],
  rain:['Hoy no gasto ni un viaje a la fuente. Eso sí, luego me toca recoger los caracoles de las losas.'],
  season:{spring:'Las flores de la plaza vienen de esquejes. Si alguna parece repetida es porque sí, es hija de la de al lado.',summer:'En julio muevo las macetas una detrás de otra para que no se frían. Al final me da pena moverme yo y me quedo a pleno sol.',autumn:'Dejo las hojas secas de debajo del limonero hasta que llueva. Son suyas; algo sabrá hacer con ellas.',winter:'Este banco parece el más frío, pero le pega el sol diez minutos antes que al otro. Ya verás cómo en enero eso cuenta.'}
 },
 bruna:{
  intro:'Bruna. Cuido las colmenas de la ribera. No les silbo para que vuelvan; les silbo porque llevo toda la mañana sin hablar con nadie.',
  work:['Hoy han empezado por el romero. Lo sé porque me he quedado oliendo a él de pie, sin haber tocado una rama.','Una abeja se metió en el saquito del desayuno. Esperé a que saliera y luego comprobé que, efectivamente, no había traído desayuno.','Dejo las flores secas hasta que se abran las siguientes. No toda la ribera tiene que estar al día.','Si vienes del puente, guárdate un minuto para la vuelta. A la ida siempre va una pensando dónde pone los pies.'],
  friend:['De pequeña me escondía bajo una mesa al oír un zumbido. La primera colmena la abrí con tanto pulso que una vecina tuvo que sujetarme el cubo.','Mi abuela se orientaba por olores: azahar, agua, humo. Yo me oriento por ella, aunque hace tiempo que no va delante.','Si un día no me ves en la ribera, igual estoy contando sombras. Las colmenas necesitan la suya y los árboles no se mueven por mucho que les insistas.'],
  rain:['Cuando llueve, el campo parece callado. Quédate quieto y verás todas las cosas que siguen cayendo aunque haya dejado de llover.'],
  season:{spring:'Con el primer sol salen antes que yo. Me alegro de que alguien tenga claro qué hacer en cuanto se despierta.',summer:'Les dejo agua en un cuenco con piedras. La primera vez puse una piedra al fondo y me miraron desde arriba, con toda la razón.',autumn:'Hace dos días que las veo volver con las patas de otro color. Es lo más cerca que estoy de que me cuenten por dónde han andado.',winter:'Las colmenas se quedan tranquilas y aprovecho para arreglar tapas. Luego soy yo la que no sabe cuándo parar.'}
 },
 simon:{
  intro:'Soy Simón. Cuido el paseo y lo que deja el mar. Si vienes con arena en los zapatos has entrado por el sitio correcto.',
  work:['Lo primero que miro al llegar es la boya. Si la veo donde toca, ya puedo tomarme el café sentado.','No todas las cuerdas del paseo son mías. Las que están secas y bien enrolladas suelen ser de otro.','Cada semana saco vidrio de la arena. Las piezas redondas me las quedo; en casa tengo un vaso que ya no se usa para otra cosa.','En el muelle prueba a dejar un poco de sitio a tu espalda antes de lanzar. Lo aprendí con un anzuelo en el dobladillo.'],
  friend:['Mi hermana decía que desde el faro se veía nuestra casa. Yo no. Lo que veía era mi madre tendiendo; la casa era lo de menos.','Durante un tiempo me fui a vivir tierra adentro. El primer invierno dormí fatal: me faltaba un ruido que ni siquiera sabía que escuchaba.','Tengo un saco de cosas que el mar ha devuelto sin nombre. Alguna vez alguien ha venido buscando justo eso. Me gusta cuando acierta.'],
  rain:['Después de llover miro el paseo entero. Hay baldosas que parecen nuevas y otras que están esperando a que alguien se confíe.'],
  season:{spring:'Hoy he enderezado el cartel de la playa. Ya estaba torcido cuando empecé, así que a lo mejor el que no sabe verlo recto soy yo.',summer:'En agosto aparezco temprano por el muelle. Cuando llega la gente, lo mejor que puedo hacer es quitarme de en medio.',autumn:'El primer temporal siempre me pilla con algo fuera. Este año ha sido una escoba y, para variar, no era la mía.',winter:'En invierno paseo envuelto hasta las orejas. La única forma de saber que estoy sonriendo es si no paro de hablar.'}
 },
 irene:{
  intro:'Soy Irene. Deja la puerta entornada, ¿quieres? Así se entera todo el paseo de que ya he sacado el pan.',
  work:['Si la masa se pega a los dedos, ayúdate con la rasqueta. Añadir harina a ojo es una forma estupenda de acabar horneando un ladrillo.','La primera hogaza del día es para ver cómo va el horno. Eso les digo a quienes me ven comiéndomela.','Vera venía a buscar pan antes de abrir la Alacena. Ahora viene después. No sé a quién intenta engañar con el cambio.','El trigo del valle tiene la miga algo dorada. Se nota más si esperas a que enfríe. Casi nadie espera.'],
  friend:['Mi abuela dibujaba una raya en cada hogaza para que supiéramos de quién era. La del pan que nos íbamos a comer juntas llevaba dos.','A veces llevo un pan al paseo y lo parto con la mano. Que quede todo desparejo es lo más parecido a librar que se me ocurre.'],
  rain:['He dejado un paño seco junto a la puerta. No es para ti: es para el pan. Bueno, vale, primero úsalo tú.'],
  season:{spring:'He probado ralladura de limón en un pan pequeño. El experimento solo ha sobrevivido hasta media mañana.',summer:'En verano empiezo muy pronto. La única que se levanta antes es la masa.',autumn:'Amasar con tiempo fresco es un gusto. Eso y poder abrir una ventana sin que entre gente pidiendo que no la cierre.',winter:'El horno me calienta las manos incluso antes de encenderlo. Lo difícil es acordarse de calentarlas igual cuando salgo a la calle.'}
 },
 dario:{
  intro:'Darío. Si has venido a por un banco, queda sitio para sentarte mientras acabo el que ya tengo encargado.',
  work:['Antes de hundir un clavo, mira la veta. Si esa franja se abre, te lleva la esquina entera.','Me gustan los muebles que admiten un tornillo nuevo cuando pierden el primero. Para tirar ya tenemos todo lo demás.','A una mesa que cojea siempre le echo la culpa al suelo. El suelo no protesta y a la mesa le sube la moral.','El serrín se mete en todos los bolsillos. Ayer pagué con dos monedas y una astilla. La astilla me la devolvieron.'],
  friend:['Aprendí a afilar un formón intentando arreglar una puerta de casa. La puerta nunca quedó bien, pero aún uso el formón.','Guardo un tablón de la primera verja de la ribera. Tiene las marcas de cuando nos subíamos a ver pasar las crecidas.'],
  rain:['Hoy la madera se toma su tiempo. He puesto la radio baja y no parece que tenga intención de competir con ella.'],
  season:{spring:'Alba quiere dos bancos nuevos al sol. Cuando haga calor me pedirá que los mueva. Le he puesto asas sin decírselo.',summer:'Trabajo con la puerta abierta, pero el gato se empeña en tumbarse en el único sitio donde corre aire.',autumn:'He guardado los recortes grandes para el frío. Los pequeños acabarán en una cuña; siempre aparece algo que calzar.',winter:'Al final del día el banco de trabajo está helado. Dejo el mazo encima para acordarme de que mañana no se empieza con las manos desnudas.'}
 }
};
const offsets={celia:2,julian:7,nora:5,mateo:10,ines:12,vera:0,nil:3,maia:7,elio:11,alba:2,bruna:6,simon:9,irene:4,dario:8};
const cycle=(lines,i)=>lines[((i%lines.length)+lines.length)%lines.length];

/** Stable within a day with unchanged story state. Does not read or write the save itself. */
export function villageVoice(npc,state,fallback='',{turn=0}={}){
 if(profiles[npc]&&!Object.hasOwn(voices,npc))return lineFor(state,profiles[npc],turn||((state.day-1)%3));
 if(!Object.hasOwn(voices,npc))return fallback;
 const v=voices[npc],shift=offsets[npc];
 const day=Math.max(1,Math.floor(Number(state?.day)||1)),points=Number(state?.friendship?.[npc]?.points)||0;
 if(!turn&&points<=9&&!state?.scenes?.[npc])return v.intro;
 if(turn>0)return points>=40&&turn%3===0?cycle(v.friend,day+shift+turn):cycle(v.work,day+shift+turn);
 const k=day+shift,weather=state?.rain===true;
 if(weather&&k%3!==1)return cycle(v.rain,Math.floor(day/3)+shift);
 if(k%7===4&&state?.location==='ridge'&&v.ridge)return cycle(v.ridge,Math.floor(k/7));
 if(k%5===3&&typeof v.season[state?.season]==='string')return v.season[state.season];
 if(points>=40&&k%3!==0)return cycle(v.friend,day-Math.floor(k/3)+shift);
 return cycle(v.work,day+shift);
}
