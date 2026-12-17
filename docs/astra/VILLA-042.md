# Villa de la Sal · 0.42

[Panorama del motor a 4608 × 3072](valle-042.png) · [Referencia y motor](plano-042.png) · [Reparto](reparto-042.png)

![Comparativa 0.41 y 0.42](cambios-042.png)

![Accesos e interiores](detalle-042.png)

## Recorrido

Desde los caminos del puerto se accede por los arcos de las casillas (48,118) y (82,118). Al norte están los jardines, la escalinata (43,105), la plaza de la fuente y el barrio alto (61,72). Las coordenadas son absolutas.

Los muros siguen las interrupciones del terreno del juego. La altura dibujada cambia entre 33 y 45 píxeles. Las puertas y los desbloqueos conservan sus posiciones. Los arcos, jardineras y linderos agrícolas son ornamentales. El eje de paso sigue determinado por la cuadrícula existente. Se han retirado árboles del centro y se han diferenciado calzadas, patios, plazas y jardines.

La galería aportada de 44 personajes se usa para los retratos y las cuatro orientaciones. Hay un segundo fotograma de respiración. Falta animar la marcha individual y las expresiones de cada retrato. El protagonista conserva el sistema de equipo. Quedan elementos del mobiliario anterior, especialmente en las salas especiales, y algunas mesas muy próximas a los bordes.

## Pruebas

Ejecutar desde la raíz con Node y Playwright instalado y Edge disponible.

```sh
node --test
node tools/pasos-villa.cjs
```

La prueba de navegador inicia una partida aislada con el puente y Umbría abiertos. Sitúa al personaje al inicio de cada tramo, pulsa las flechas y comprueba la llegada. En la mina abre el diálogo con E, hace clic en el primer piso y sale a la sierra. No equivale a recorrer todo el valle en una única ruta ni a verificar cada desbloqueo desde el primer día.

Las dos mitades de mapa-editor son representaciones visuales de 144 × 192 casillas en dos capas. El exportador verifica cada casilla de ambas capas comparándola con el render de origen. La cartografía jugable se mantiene en valle.mjs.

Para recompilar las hojas se necesita Python con Pillow, la carpeta de originales portal42.png, riscos42.png y salas42.png y la galería HTML local de los vecinos como segundo argumento de tools/villa42.py. El juego incluye los resultados y funciona sin esos originales.
