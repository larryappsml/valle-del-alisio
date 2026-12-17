# Valle del Alisio · 0.40

[Panorama del motor a 4608 × 3072](valle-040.png) · [Plano de referencia](mapa-referencia.jpg) · [Proyectos editables](../../mapa-editor/LEEME.md)

## A escala de juego

La columna izquierda muestra 0.39.2 y la derecha 0.40. Los vecinos y la animación pueden variar entre capturas.

![Mina, villa, finca y sierra](taller-norte.png)

![Cala, bosque, escaleras y torre](taller-sur.png)

## Arte exterior

Las 15 láminas de IA se procesan con Python, Pillow y NumPy. Desde la raíz, ejecuta `python tools/taller.py ruta/a/fuentes-arte` con las fuentes del ZIP entregado por separado. El juego incluye los resultados y funciona sin el ZIP.

El atlas contiene 310 entradas, incluidas máscaras de luz y variantes. Las 179 sustituciones numeradas conservan el marco y el anclaje del atlas anterior. La zona opaca varía con la silueta. Los 16 modelos de árbol tienen versiones de 44, 56, 68 y 76 píxeles. Las nueve muestras de terreno de 64 × 64 se aplican sobre el trazado de casillas de 16 × 16.

## Verificación

Pasaron 153 pruebas con `node --test`. En el navegador se situó al personaje al inicio de cada tramo, con pasos desbloqueados. Se usaron flechas en cuatro escaleras y cuatro puentes y teclado y ratón para entrar y salir de la mina. Ambas mitades abrieron en TileMap Studio. Se cotejaron 110592 casillas entre las dos capas y las dos mitades.

Queda arte anterior en personajes, interiores y fases de crecimiento. La reducción a tamaño de juego simplifica detalles finos. La prueba por tramos no cubre una partida completa ni todas las combinaciones de estación, hora y progreso.
