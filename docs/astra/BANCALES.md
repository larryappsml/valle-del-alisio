# Valle del Alisio · Bancales 0.39

[Panorama del motor a 4608 × 3072](valle-039.png) · [Plano de referencia](mapa-referencia.jpg) · [Proyectos de TileMap Studio](../../mapa-editor/LEEME.md)

| Plano | Exterior jugable |
| --- | --- |
| ![Referencia](mapa-referencia.jpg) | ![Mapa de la rama](valle-039.png) |

## Comparativas a escala de juego

Cada par reúne dos capturas de la misma zona. Abre el PNG a tamaño completo para comparar la base 0.38.6 a la izquierda y la revisión 0.39 a la derecha.

### Sierra Bermeja y mina
La cornisa de caliza, los estratos y la sombra al pie siguen un mismo perfil. Las piezas de prospección dejan libres los peldaños.

![Mina](par-mina.png)
![Sierra](par-sierra.png)

### Villa y bajada al puerto
Los muros tienen remates y esquinas de mampostería. Se acortaron los tramos de escalera que continuaban sobre el pavimento llano. Las sombras de contacto se dibujan bajo los edificios y el mobiliario.

![Villa](par-villa.png)
![Bajada](par-bajada.png)

### Marisma y paso del sur
Se ajustaron las uniones de grava, ribera y camino. El camino del este continúa desde el extremo del puente sur.

![Marisma](par-marisma.png)
![Sur](par-sur.png)

## Verificación

Para jugar, ejecuta `python -m http.server 8080` en la raíz y abre http://localhost:8080. Con `node --test` pasaron 144 pruebas.

En Edge con Playwright se colocó al personaje al inicio de cada tramo independiente y se mantuvo la flecha indicada hasta alcanzar la casilla final. Se habilitaron el puente y Umbría en la partida de prueba. Las restricciones de progreso se comprobaron en la suite. No se usó una partida personal.

| Tecla | Inicio | Llegada |
|---|---|---|
| ↓ | 22,29 | 22,36 |
| ↓ | 61,71 | 61,73 |
| ↓ | 43,104 | 43,111 |
| ↓ | 255,123 | 255,129 |
| → | 166,82 | 191,82 |
| → | 120,121 | 147,121 |
| → | 120,137 | 150,137 |
| → | 129,151 | 157,151 |

En la mina se avanzó desde (18,35) hasta (18,34), se pulsó E y se eligió el piso 1 con el ratón. Al salir se volvió a la sierra en (18,34).

El exportador reconstruyó las dos capas con contenido desde los proyectos y comparó las 110.592 teselas contra las capas del motor, incluido el empalme entre las columnas 143 y 144. En Brave, TileMap Studio 2.4.0 abrió ambos proyectos de 144 × 192 casillas con sus paletas.
