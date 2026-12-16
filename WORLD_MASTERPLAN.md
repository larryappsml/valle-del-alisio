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
