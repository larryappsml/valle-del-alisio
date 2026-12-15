/** Conversaciones corrientes. Las escenas, sus regalos y los puntos viven en engine.mjs. */
const voices={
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
 }
};
const offsets={vera:0,nil:3,maia:7,elio:11};
const cycle=(lines,i)=>lines[((i%lines.length)+lines.length)%lines.length];

/** Stable within a day with unchanged story state. Does not read or write the save itself. */
export function villageVoice(npc,state,fallback=''){
 if(!Object.hasOwn(voices,npc))return fallback;
 const v=voices[npc],shift=offsets[npc];
 const day=Math.max(1,Math.floor(Number(state?.day)||1)),points=Number(state?.friendship?.[npc]?.points)||0;
 if(points<=9&&!state?.scenes?.[npc])return v.intro;
 const k=day+shift,weather=state?.rain===true;
 if(weather&&k%3!==1)return cycle(v.rain,Math.floor(day/3)+shift);
 if(k%7===4&&state?.location==='ridge'&&v.ridge)return cycle(v.ridge,Math.floor(k/7));
 if(k%5===3&&typeof v.season[state?.season]==='string')return v.season[state.season];
 if(points>=40&&k%3!==0)return cycle(v.friend,day-Math.floor(k/3)+shift);
 return cycle(v.work,day+shift);
}
