# Valle del Alisio 0.41 en TileMap Studio

[Oeste](Alisio-Oeste-0.41.tilemap.json) · [Este](Alisio-Este-0.41.tilemap.json) · [Comparativa del motor](../docs/astra/TIERRAS.md)

Descarga cada archivo con Raw y ábrelo con Open project. Son dos proyectos de 144 × 192 casillas en dos capas. La mitad este arranca en la columna 144. Las partidas y animaciones se gestionan en el motor.

# Valle del Alisio 0.40 en TileMap Studio

[Oeste](Alisio-Oeste-0.40.tilemap.json) · [Este](Alisio-Este-0.40.tilemap.json)

Abre los archivos descargados con Open project. Cada mitad mide 144 × 192 casillas. El Este comienza en la columna 144 del mundo. Son capas visuales estáticas. El motor controla la animación, los accesos y las colisiones.

# Valle del Alisio 0.39 en TileMap Studio

Descarga los JSON con **Raw** y abre cada uno con **Open project** en [TileMap Studio](https://tilemapstudio.app/editor).

- [Oeste 0.39](Alisio-Oeste-0.39.tilemap.json) abarca las columnas 0 a 143.
- [Este 0.39](Alisio-Este-0.39.tilemap.json) abarca las columnas 144 a 287.

Cada mitad contiene terreno, elementos y una capa libre. Las ediciones son visuales y requieren integración en el motor para cambiar la partida. [Panorama, comparativas y pruebas](../docs/astra/BANCALES.md).

## Archivo histórico

### Valle del Alisio 0.38.6 en TileMap Studio

Abre https://tilemapstudio.app/editor, luego **Open project** y selecciona [Oeste](Alisio-Oeste-0.38.6.tilemap.json) o [Este](Alisio-Este-0.38.6.tilemap.json). Descarga el archivo usando **Raw** desde GitHub, no guardes la página de vista previa. El editor limita las dimensiones, por eso hay dos mitades de 144 × 192 casillas de 16 px. Oeste ocupa x=0–143; Este, x=144–287. Las dos se exportaron del mismo exterior y se reabrieron y guardaron en el editor sin perder ninguna casilla ni atlas.

El suelo y los elementos están separados, y la tercera capa está vacía para tus cambios. Las paletas están incrustadas. El relieve calculado por el juego se convierte en teselas visuales corrientes: el archivo no es el terreno paramétrico que interpreta el motor. Los cambios del editor no modifican el juego automáticamente; hay que integrarlos en el código junto con las colisiones y los accesos que correspondan.
