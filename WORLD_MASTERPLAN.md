# Plano maestro | Atlas del Alisio

La fuente editable es [plano.json](tools/cartografia/plano.json). Contiene límites preliminares de las 15 regiones, masas de agua, relieves, caminos, conexiones, edificios y puntos de interés con coordenadas normalizadas. Los límites de región son marcos de trabajo que pueden solaparse, no hitboxes. Las cotas del primer trazado no son todavía alturas del juego. El plano de 768 × 512 casillas es una hipótesis; decidir distancia y densidad después de pruebas a pie, no por el número de casillas de la imagen. A 16 píxeles por casilla serían 12.288 × 8.192 píxeles nativos, sin crear un lienzo global a esa resolución.

La rama de partida ya incluye 15 distritos jugables y 44 residentes. Su atlas real (`world-layout.mjs`) ocupa una envolvente de 210 × 152, no corresponde punto por punto al plano y no debe escalarse geométricamente. Interiores, coordenadas locales, desbloqueos y destinos del mapa tienen contratos de guardado. Cualquier relocalización necesita correspondencia de distrito, puerta, punto de reentrada y una migración probada. No sustituir su mapa por el PNG.

## Abrir la mesa de trabajo

Desde la raíz, `python3 -m http.server 8000` y abrir `http://localhost:8000/tools/cartografia/`. En Windows con el lanzador de Python, `py -m http.server 8000`.

- Cuadrícula sobre la imagen original, zoom y coordenadas bajo el cursor.
- Selecciona una ficha y arrastra vértices. Cambia nombre, tipo, cota o extremos de conexión. Para crear una nueva, selecciona «Nueva ficha».
- «Guardar ficha» actualiza la sesión; «Exportar JSON» conserva el plano fuera del navegador. «Abrir trazado JSON» valida esquema y conexiones. No escribe silenciosamente al repositorio.
- «Comparativa 3:2» acepta un panorama de producción del mismo encuadre y ajusta su opacidad. Las capturas corrientes del jugador no equivalen a un panorama georreferenciado.

## Orden

Trazar primero los recorridos y cotas de villa, lago y enlace estación–finca; registrar entradas, estribos y pasos laterales y comprobar rutas alternativas. Cerrar la plaza de muestra antes de congelar el tamaño de casilla lógico o de propagar fachadas. Usar agrupaciones de terreno y caché acotada para regiones visibles; medir en recorridos fríos y calientes. No confundir la herramienta cartográfica con un mapa jugable terminado.

## Tamaño del mundo (decisión de 0.33)
Se descarta 768 × 512. Medidas del plano: una casa mide unos 55 px de referencia y las fachadas del juego ocupan 5 casillas, lo que da unos 0,1 casillas por píxel de referencia; a 768 × 512 una casa tendría unas 27 casillas de ancho. Además, el jugador anda a 6,25 casillas/s y corre a 9,8: cruzar 768 casillas costaría unos 2 minutos andando, y los 15 distritos de 40 × 30 cubrirían menos del 5 % del área, el resto sería relleno vacío.
Se adopta **240 × 160 casillas** (3:2, 0,156 casillas por píxel de referencia): de punta a punta unos 38 s andando y 24 s corriendo, y los distritos cubren cerca de la mitad del área. Son 3.840 × 2.560 píxeles nativos, dentro de lo que ya dibuja la panorámica actual (3.360 × 2.432).

## Atlas 0.33 (bloque 2)
`atlas-geo.mjs` fija el origen de cada distrito en el mundo de 240 × 160 según la caja de su región en el plano (finca al noreste, villa y barrio alto al oeste, lago en el centro con los humedales debajo, puerto al suroeste, cala en la ensenada, ruinas, Umbría y fiesta al sureste). Solo la villa y su barrio alto, y el lago y los humedales, siguen pegados; el resto queda separado por relleno.
- Los 17 caminos y el de la Umbría se trazan con A* desde sus extremos locales de 0.32 (mismas puertas de borde), evitando bordear otros distritos y el agua; donde cruzan agua son pasarelas transitables.
- Relleno: mar y ensenada, lago central y lago alto del plano, desembocadura del río, sierra de roca y nieve con borde ondulado, orla de bosque irregular alrededor de distritos y caminos.
- Partidas: las coordenadas locales de distrito no cambian. Las guardadas en un camino con `atlasVersion` 32 se colocan en la casilla transitable más cercana con los orígenes antiguos; 0.33 guarda `atlasVersion` 33.

## Atlas 0.34 · Arrabal de las Salinas
El pueblo del plano ocupa casi la mitad oeste entre la sierra y el lago; la plaza y el barrio alto se quedaban cortos. `arrabal.mjs` añade un tercer distrito del Pueblo en (66,70), entre la villa y los humedales: calle mayor de oeste a este, plazuela empedrada con pozo, ocho eras de salina con sus caballones y una era de secado con montones de sal, y dos casas con puerta e interior (Suministros de Inés y Taller de Hugo).
- El lago, la aldea, los huertos, los humedales y las ruinas se desplazan entre 2 y 6 casillas al este; la orilla oeste del lago se mueve con su distrito y al sur de la fila 70 queda tierra firme entre arrabal y humedales.
- La ribera ya no rodea: villa (39,18) → arrabal (0,18) y arrabal (39,20) → humedales (0,20). Quedan 18 caminos más el de la Umbría.
- Partidas: Iván decidió el 16-dic que no hace falta trasladar partidas antiguas. Se conserva lo ya hecho (0.32 y 0.33 se recolocan en el borde transitable más cercano con `ORIGINS_33`), sin más esfuerzo en ello.
