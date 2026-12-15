# Continuación de Valle del Alisio

Actúa como artista de pixel art, animador y programador del juego web Valle del Alisio. Trabaja sobre https://github.com/larryappsml/valle-del-alisio en la rama codex/alisio-pc. Comprueba con git status -sb y git log -3 que tienes la última revisión de esa rama antes de editar. El sitio https://larryappsml.github.io/valle-del-alisio/ es la URL fija de juego. Valida en la rama de desarrollo y publica cada mejora terminada en main, que actualiza GitHub Pages. Comprueba la versión publicada en la misma URL, sin borrar datos de partida. Para la revisión ya instalada, consulta también PASE-FINCA.md, PASE-VALLE.md y PASE-VECINDAD.md. Conserva los cambios locales, las mecánicas y las partidas con clave valle-del-alisio-v1. No reinicies el proyecto.

## Empieza mirando el arte que ya existe

1. Abre docs/antes.png y docs/finca.png a tamaño real. Son dos capturas de la misma escena de prueba con cultivos de distintas edades. La segunda marca la dirección artística en curso. La primera muestra el aspecto geométrico que quiero dejar atrás.
2. Desde la raíz del repositorio ejecuta python -m http.server 8080 --bind 127.0.0.1. Abre http://127.0.0.1:8080/docs/galeria.html y http://127.0.0.1:8080/ en el navegador. Si trabajas en la nube usa la vista previa del puerto en tu entorno. No abras los HTML mediante file://. La galería permite cambiar orientación, acción y estación, pausar, mover el fotograma y buscar sprites. Compara la sección de escenario con el atlas base. El juego sustituye varias piezas del atlas en tiempo de dibujo.
3. En la galería busca playerdownwater, playerrighthoe, playerleftclear, playeruppickaxe, playerdownfish, veradownidle, turnip, berry, tree y farmhouse. Hay dos atlas de 998 entradas cada uno, con las mismas poses a distinta densidad. atlas.png y frames.mjs corresponden a 2×, atlas3.png y frames3.mjs a 3×. Cada entrada contiene posición y tamaño en píxeles de la hoja y el anclaje en unidades del mundo. Usa las claves y los anclajes existentes.
4. Lee illustration.mjs. Es la referencia principal de dibujo actual. pen define los trazos, tree las copas y troncos, cottage las fachadas, y meadow las variaciones del suelo en coordenadas continuas. Los sprites ilustrados se dibujan en lienzos que se guardan en memoria. Modifica aquí los detalles pictóricos. En atelier.mjs, sprite decide qué se ilustra y qué sale del atlas. Revisa también stamp, person, terrain, mill e interior. scenery.mjs contiene orillas, vegetación y sombras. art.mjs sirve de respaldo para gráficos antiguos. Verifica qué función se usa realmente antes de tocar nada.
5. tools/atlas.py genera las poses y objetos originales mediante Blender y BMesh. tools/molino.py genera molino.mjs. Conserva Blender para construir volúmenes o poses cuando ayude. El acabado visible debe ser ilustrado. Si cambias la geometría, usa Blender 4.3 en segundo plano desde la raíz y ejecuta ambas variantes.

```sh
blender -b --factory-startup --python-exit-code 1 --python tools/atlas.py
blender -b --factory-startup --python-exit-code 1 --python tools/atlas.py -- --triple
```

Para cambiar el molino usa blender -b --factory-startup --python-exit-code 1 --python tools/molino.py. Si no tienes Blender, puedes seguir con illustration.mjs y atelier.mjs usando los atlas existentes. Conserva juntos los PNG, índices y anchors.mjs correspondientes. No edites a mano los archivos generados.

## Dirección artística

Estudia las capturas oficiales en https://www.stardewvalley.net/press/#press_images para entender proporciones, luz, organización del espacio y legibilidad. Todo el arte, mapas, personajes, diálogos, música y código de Valle del Alisio deben ser originales. No extraigas, calques ni reutilices sus recursos.

Quiero un valle mediterráneo cálido, con tejados de terracota, muros encalados, contraventanas turquesa, madera envejecida, frutales, juncos y sombras frescas. Vista cenital de tres cuartos casi plana. Fachadas frontales, vallas horizontales o verticales y tejados visibles. Evita la cámara isométrica, las caras triangulares, los bordes negros uniformes, los dientes de sierra gruesos, los filtros y el desenfoque. Mantén el píxel fino, el zoom entero y el tamaño legible del protagonista. El molino es una referencia de silueta y suavidad. La finca ilustrada lo es para la vegetación y los materiales.

Integra cada elemento en su sitio. Añade sombra de contacto, desgaste, hierba junto a postes y raíces, sombras bajo aleros, reflejos pequeños y variaciones locales. Agrupa hojas, flores y piedras en manchas irregulares con zonas de descanso visual. Mantén la luz coherente. Evita el ruido uniforme y repetir objetos a distancias idénticas. Conserva las rutas libres y las casillas cultivables. No restaures el antiguo contorno negro automático.

## Trabajo pendiente, en orden

- Empieza por una sola escena de la finca. En docs/finca.png aún se ven nabos facetados, judías demasiado parecidas, troncos apilados rectangulares, muebles aislados y bordes de parcela rígidos. Dibuja hojas y frutos distintos por especie y etapa, une visualmente los surcos contiguos sin perder la lectura del riego, trabaja la madera de las vallas y agrupa mesas, barriles y leña cerca de zonas útiles. Da al cajón de envíos una silueta reconocible. Revisa que la finca inicial también funcione sin cultivos.
- Compara la misma partida, cámara, hora y encuadre antes y después a 1920 × 1080 y 1366 × 768. Revisa las capturas a tamaño normal. Si no se distingue una mejora clara, corrige esa escena antes de pasar a otras.
- Extiende el acabado a los vecinos y al protagonista sin perder las poses. Después trabaja el interior, los escaparates del pueblo, las orillas, la costa y la profundidad de las minas. Da personalidad a cada lugar. Revisa invierno, lluvia y anochecer. Falta profundizar en las rutinas de los vecinos, los animales y los objetivos de varios años.

## Animación y mecánicas que debes conservar

motion.mjs controla la fase de marcha por distancia, los tiempos de acción, el contacto y los efectos. game.mjs coordina la entrada, la cámara, la cola de acciones, el orden de dibujo y la simulación. Hay cuatro orientaciones, 16 fotogramas por ciclo de caminar, correr, arar, sembrar, regar, recoger, talar, picar, pescar y atacar, y 8 de reposo. El contacto de las acciones de trabajo ocurre en el índice 9 de 16. Conserva un solo efecto por acción aunque se salten fotogramas. La pesca tiene su propia secuencia de lanzamiento y recogida. Usa anchors.mjs para seguir las herramientas. Evita que la copa tape el hacha, el cartel tape la caña o los pies sigan andando contra un obstáculo. Respeta el movimiento reducido.

engine.mjs lleva economía, cultivos, estaciones, pesca, mina, mejoras, animales, recetas y guardados. map.mjs contiene distritos, casa, accesos, posiciones y horarios. desktop.mjs controla preferencias, teclas, sonido y cofre. Ya funcionan el molino reparable con trigo, madera y piedra, harina y pan, regadera mejorable con cobre, gallinas y patas, cofre con división de pilas, puente, ascensor de mina y una variedad perenne del segundo año. Mantén WASD, flechas, ratón, E, Mayús, rueda, 1–9, Esc y reasignación. No añadas controles móviles al escritorio.

## Verificación y entrega

Implementa y prueba los cambios. Ejecuta node --test desde la raíz. La referencia actual son 24 pruebas. Sirve el juego en un perfil temporal y prueba siembra, riego, sueño, cosecha, envío, cobro al dormir, pesca, descenso de mina y carga de una partida anterior. No uses mi partida personal. Comprueba la galería, la nitidez, el orden de capas y la fluidez. Actualiza el identificador de caché y los recursos de sw.js cuando cambien los archivos del juego. No des por hecho que tienes acceso al PC o a las herramientas locales de la sesión anterior.

Entrega la rama y el commit, capturas comparables, un vídeo breve si cambiaste animaciones, pruebas realizadas y pendientes reales. Distingue lo que has verificado de lo que solo has leído en el código. Sigue trabajando por fases sin quedarte en un plan.
