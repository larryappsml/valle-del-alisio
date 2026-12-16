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

## 0.33 · Atlas georreferenciado
[Comparativa con el plano](docs/cartografia/comparativa-atlas-033.png): panorámica nativa 3.840 × 2.560 en Chromium, sin usar el PNG como suelo.
**Coincide:** orientación general de las 15 regiones, lago en el centro, costa al sur y suroeste, río de los humedales hasta la ensenada. Las orillas del relleno usan el mismo tono que el agua de los distritos y ya no se ve el rectángulo de la cala.
**No coincide todavía:** la villa ocupa mucha menos superficie que en el plano; los distritos siguen siendo rectángulos de 40 × 30 por dentro; la sierra es una franja de peñascal, no un macizo; en la panorámica la noche apenas oscurece (el sombreado nocturno es de cámara, no del render nativo). Sin porcentajes.
**Migración probada en Chromium:** partida 0.32 en el antiguo andén → borde del Collado del Pinar; en el antiguo camino de la cala → Ribera; en la antigua puerta de la Herrería → nueva Herrería; partida 0.31 en camino → finca, como antes. Dinero e inventario intactos.

## 0.33 · Pulido
- Interiores nuevos comprobados en Chromium: Adrián en el Ayuntamiento a las 10:00, Bruno en la taberna a las 20:00, Gabriel en el consultorio a las 10:00.
- Plaza: estatua de 1,5 personas de alto sobre pedestal; arriates y jardineras en los flancos que quedaban vacíos; los vecinos del mercado y la plaza se reparten en seis sitios en vez de amontonarse.
- Sierra: cumbres y peñascos nativos sobre la roca y nieve de borde irregular. Puerto: el mar llega hasta su borde y ya no se ve el rectángulo de agua.
- Pendiente: los distritos siguen teniendo borde rectangular por dentro; la villa es más pequeña que en el plano.

## 0.34 · Arrabal
- Capturas en Chromium del arrabal (1× y 2×), de sus dos interiores y panorámica completa. Las salinas se leen como agua somera y lechosa con borde de sal, no como estanques; los caballones son de tierra.
- Hugo aparece en su taller a las 8:28. Inés no está en una partida nueva porque aún no ha vuelto al valle (misma regla que en el resto del juego).
- La villa ya no termina en bosque: la calle sigue hacia el arrabal y de allí a los humedales sin pasarela.
- No coincide todavía: la mitad sur del arrabal tiene poco detalle; el borde oeste del lago sigue siendo recto donde toca su distrito.

## Rama `claude/alisio-relieve`
Comparativas a tres columnas (referencia, 0.37 y rama) de la sierra, la villa, el río y la costa, sacadas con `tools/atlas-panorama/capture.mjs` en Chromium a las 12:00 en primavera. Pendiente: las casas de la villa siguen siendo más pequeñas que en la referencia.
