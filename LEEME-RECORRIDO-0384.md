# Valle del Alisio · revisión jugable 0.38.4

Esta es una copia de prueba. No sustituye a la rama ni al enlace públicos.
Para abrirla en PC, extrae el ZIP. En la carpeta extraída ejecuta
`py -m http.server 8080` en Windows, o `python3 -m http.server 8080` en macOS/Linux.
Abre http://localhost:8080/ en el navegador. Desplázate con WASD o flechas.
El guardado de este servidor se mantiene separado del del juego público.

## Qué cambió
- El faro tiene un sendero continuo hasta un pequeño banco mirador. Ya no hay dos
  escaleras decorativas sin desnivel útil.
- El acceso superior del puerto, los peldaños de la sierra y la subida a la
  atalaya enlazan mejor con su sendero. La boca de la gruta tiene un acceso legible.
- Escaleras en piedra labrada, variantes de color según la zona y peldaños
  sin troncos o decoración encima en los tramos revisados.
- Los megalitos quedan en un lateral del camino de las ruinas. Parte del
  mobiliario del editor (puestos, parterres, banderines, juncos y detalles de playa)
  se añadió por capas al juego, filtrando las piezas que tapaban accesos.
- Los puentes y las entradas conservan sus recorridos y bloqueos por progreso.
- La panorámica exterior se exporta sin personaje ni HUD, con accesos desbloqueados.
  No incluye interiores ni Puerto Albor, que se carga aparte.

## Pruebas
`node --test` ejecuta la batería. Las pruebas nuevas verifican el paseo del faro,
el acceso a los dieciséis sectores, las pasarelas del río y los límites bloqueados
con una partida sin los desbloqueos. Las comprobaciones a teclado se hicieron en
Chromium en una copia de prueba con los accesos desbloqueados.
