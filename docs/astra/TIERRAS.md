# Valle del Alisio · 0.41

[Panorama del juego, 4608 × 3072](valle-041.png) · [Referencia](mapa-referencia.jpg) · [Mapas editables](../../mapa-editor/LEEME.md)

## Antes y después

Izquierda 0.40, derecha 0.41. Capturas del motor a escala nativa. Los vecinos y el tren pueden cambiar de posición.

![Sierra, villa, finca y estación](tierras-norte.png)

![Cala, bosque, granero y puerto](tierras-sur.png)

## Suelos y producción

Las 16 muestras del nuevo atlas incluyen pradera, otoño, nieve, musgo, sendero, dos pavimentos, arena, dos tierras de labor, roca, suelo de mina y cuatro aguas. El dibujo de las cuatro franjas sigue la distancia a los bordes del mapa para integrar los caminos, los adoquines, los campos y el oleaje costero. La orientación del dibujo se simplifica en curvas cerradas. Las parcelas del jugador conservan las máscaras de sus vecinos, incluidas las esquinas interiores.

Las 14 especies tienen cuatro etapas en casillas de 16 × 16. Aquí se muestran ampliadas cuatro veces.

![Cultivos](brotes-041.png)

El molino roto y el reparado responden al estado de la partida. Se renovaron frutales, vetas, maquinaria, accesos mineros y detalles exteriores. Se mantienen los personajes y parte de los interiores, estructuras y animaciones de las versiones anteriores.

## Reproducción

Los resultados están incluidos en el juego. Para regenerarlos, desde la raíz con Python, Pillow, NumPy y Node, extrae el paquete gráfico aparte y ejecuta primero `python tools/taller.py ruta/fuentes-arte` y luego `python tools/tierras.py ruta/fuentes-arte`. El segundo proceso usa también los marcos y máscaras existentes en el repositorio.

Ejecuta `node --test`. Las pruebas de terreno comparan el resultado de pintar dos casillas contiguas juntas y por separado. La prueba de navegador sitúa al jugador al principio de cada tramo con los accesos desbloqueados y usa las flechas en cuatro escaleras y cuatro puentes. Incluye entrada y salida de la mina. No cubre una campaña completa.
