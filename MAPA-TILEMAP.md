# Valle del Alisio · Original de TileMap Studio
Esta rama está separada de `main` y de `astra/alisio-0.38.6`. Parte del commit 51f890aa0bea557eab068aa0e32ac9886ad0805c y no cambia GitHub Pages.

Para jugar: abre un servidor con `python -m http.server 8080` desde la raíz y visita http://localhost:8080/. En Windows puede ser `py -m http.server 8080`. La partida y ajustes de esta versión usan claves propias.

## Qué se importa
Archivos originales guardados desde TileMap Studio en `mapa-editor/original-online`. Se han compactado sin cambiar sus datos. Cada mitad tiene 144 × 192 casillas de 16 px. Se importan las 55.296 celdas del suelo, sus retoques de piedra y escaleras, y otras 1.183 teselas decorativas distribuidas en 357 grupos. Las capas de suelo se componen desde las teselas de la fuente y el juego dibuja solo el rectángulo visible. Los objetos que colocamos en el navegador se dibujan por profundidad; no es una captura plana puesta detrás del personaje.

Se mantiene el dibujo nativo de casas, árboles, farolas y entidades de la capa base de construcciones, en vez de sobreimprimir esa imagen estática: así se conservan orden de profundidad, interacciones, personajes animados y los cultivos de la partida. Se conservan las puertas y compuertas; roca y agua siguen el contorno de la base jugable con la que se preparó el proyecto online. El atlas muestra la captura real de esta rama. El terreno importado usa el dibujo diurno de primavera del editor; la luz de día/noche sigue siendo dinámica.

## Repetir la importación
Con Python y Pillow, desde la raíz:
```sh
python tools/mapa-editor/importar.py mapa-editor/original-online/Alisio-Oeste-original.tilemap.json mapa-editor/original-online/Alisio-Este-original.tilemap.json mapa-editor/original-online/piezas-y-posiciones.json
```
El manifiesto de decoración se genera desde los archivos nativos; cuida el corte global x=144 y no uses la herramienta Terrain de cuadrícula desplazada para estas capas normales. Tras modificar y probar, vuelve a generar la captura del mundo para el atlas interno. La importación no convierte un muro o una puerta nuevos en interacciones automáticamente.

Validación: 143 pruebas, empalme x=144, recorrido de dos puentes y dos escaleras en Chromium. Comparación visual con el export original del editor; los personajes animados y algunos objetos interactivos se ven en su posición de juego.
