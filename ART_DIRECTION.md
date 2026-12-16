# Dirección artística | Atlas del Alisio

Referencia cartográfica y cromática: `assets/alisio-valle.png`, 1536 × 1024. Es una ilustración de proyecto, no una textura del suelo ni evidencia del aspecto del juego. En este hito solo se usa como referencia en la mesa cartográfica y se conserva la guía ilustrada preexistente. El terreno jugable continúa dibujándose con sus recursos propios.

**Escala:** casillas de 16 × 16 píxeles gráficos nativos, personaje de 16 × 32 y perspectiva cenital 3/4. Los 32 puntos internos por casilla no equivalen a píxeles. En PC, escalar a múltiplos enteros, sin suavizar. Un edificio ocupa varias casillas; la textura de las tejas se dibuja a escala nativa, no aumentando la resolución de una casilla.

**Luz:** sol cálido arriba a la izquierda; salientes cálidos y sombras violetas/frías; evitar una capa de saturación para todo. La atmósfera dinámica debe respetar el contraste de lectura. Preferir píxeles agrupados que describan material, no ruido de un píxel por toda la imagen.

**Primer pase de mercado:** rojo terracota para fruta, ocre amarillento para verdura y azul para loza. El toldo, los cajones, el contenido y la sombra se distinguen a zoom de juego. Loza y productos agrícolas tienen siluetas diferentes. Se conservan las posiciones, las interacciones y las colisiones existentes de las mesas. Aún no se consideran equivalentes a la referencia las fachadas, el relieve ni la organización de la plaza.

**Siguiente ensayo:** dibujar de forma independiente las cuatro fachadas trazadas (porche al oeste, balcones al norte, fachada oriental y local de arcos), incluyendo silueta, aleros, azulejos, yeso, sombras de contacto y umbrales de puertas comprobables. Comparar después de colocar los edificios, no solo en un catálogo de sprites.

## 0.33 de desarrollo · Villa de la Sal
- La plaza se compone en `villa-plaza.mjs` sobre la cuadrícula nativa de 16 px: fila norte de fachadas (Limonero, Alacena, Archivo, Ayuntamiento, Alba), terraza alta con muro de sillería en la fila 11, plaza empedrada con fuente central y mercado, y terraza baja (fila 21) con jardines y tres casas.
- Fachadas nuevas dibujadas a mano en `village-houses.mjs`: Ayuntamiento (reloj, campanario, arcos, balcón, banderolas), Taberna El Candil (pérgola, rótulo con candil, ventana de botellas) y Consultorio. Ninguna fachada se repite: cada casa usa su propio dibujo y anchura.
- Suelo: adoquín irregular por celdas con juntas (`cobbles()` en `ground-edges.mjs`) y un anillo radial alrededor de la fuente; sustituye a las hiladas rectas en villa y Villa Alta.
- Desniveles: muros de sillería con albardilla y escaleras con huella, contrahuella, zancas y barandilla de hierro. No hay paredes invisibles: todo lo que bloquea se ve.
- Atrezo nativo con contacto en el suelo: jardineras, setos, parterres, trepadoras, estatua, tobogán, sombrillas, cajas, abrevadero, puestos de flores y pan. Todo se puede inspeccionar y responde a la noche, la lluvia y el invierno.
- Casas de región (0.33): puerta de 32 px nativos, igual que una persona; una planta mide unos 45 px. Acabados por comarca: ladrillo en la estación, entramado en el lago y el taller, cal y teja en la aldea, zócalo azul en el puerto, sillar en las ruinas. Su colisión cubre las cinco casillas de fachada.
- Salinas (0.34): el agua de las eras se mezcla con un blanco azulado y lleva una costra de sal irregular en la orilla y cristales sueltos; sin juncos ni hojas. Los montones de sal son conos nativos de 30 × 22 px con la cara de sombra cubierta de esparto.
