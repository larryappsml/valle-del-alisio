# Control visual | Atlas del Alisio

[Comparación de la Villa de la Sal](docs/cartografia/comparativa-plaza.jpg): recorte de la ilustración a la izquierda y captura real del juego en Chromium a la derecha. Los encuadres son comparables por contenido, no están alineados todavía por proyección. La captura del juego no usa la imagen maestra como terreno.

**Resultado:** los tres toldos y la mercancía se leen de cerca y mantienen el anclaje de las mesas. A escala regional, la plaza del juego sigue pareciendo un poblado abierto: menor masa edilicia, calles menos cerradas y terrazas mucho menos marcadas. La plaza no supera el control de fidelidad. La densidad y estructura faltantes no se remedian solo aumentando la saturación.

**Comprobado:** día, noche y dos zooms en Chromium; editor con selección de ficha, creación, descarga JSON, importación y superposición con opacidad; carga offline del juego con servicio de caché y saldo de la partida de prueba intacto. Los tests del proyecto incluyen la conectividad de distritos, los 44 residentes y una migración de relaciones de un guardado antiguo. Los dos tests nuevos verifican geometría y coordenadas. No se ha comprobado el nuevo editor en Safari ni en un PC físico.

La panorámica real de todo el mundo, las comparativas registradas por región y los porcentajes de fidelidad están pendientes. No asignar porcentajes sin un método reproducible.

## Relevo 0.32.2
`tools/atlas-panorama/` exporta el mapa del renderizador real (3360 × 2432 nativos), los 15 recortes y una variante de aspecto 3:2 con márgenes transparentes. La comparación del atlas demuestra que el juego todavía conserva distritos relativamente rectangulares y corredores separadores. Una vez cambie la distribución se necesitarán pares georreferenciados de puntos de control para comparar trazado y posiciones. Los 16 píxeles por casilla deben conservarse tanto en el render nativo como en las referencias a escala de juego.

## 0.33 de desarrollo · Plaza
Capturas en Chromium real con el mismo encuadre (centro en la fuente): día a zoom 1, día a zoom 2 y noche. Comparativa con 0.32.2 en el mismo encuadre.
**Mejora comprobada:** la plaza tiene ahora masa edilicia continua al norte, dos terrazas legibles con muros y escaleras, fuente y mercado en el centro y jardines al sur. Los faroles iluminan la plaza de noche.
**Todavía no resuelto:** quedan zonas de adoquín vacías en los flancos; la estatua y el tobogán se leen pequeños; a zoom 1 el HUD tapa parte de la fila norte. No se asigna porcentaje de fidelidad.
