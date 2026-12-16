# Avance | Atlas del Alisio

1. **Análisis:** orden de carga y punto de partida revisados: versión 0.32 del atlas. Coexisten mapa ilustrado y mundo de juego. Se registraron las 15 regiones del plano y un primer conjunto de sitios y geometrías editables. Resta terminar el inventario fino y verificar cada conexión.
2. **Prueba artística:** 0.32.1 de desarrollo. Puestos de mercado repintados y comparados de día, de noche y con zoom real de juego; la plaza completa todavía no supera la referencia. No se toca la versión pública.
3. **Geografía, arquitectura, decoración y juego:** aún sin migración al plano definitivo. Los sistemas heredados permanecen utilizables en la rama.
4. **Pruebas:** véase [control visual](VISUAL_QA.md). No se declara terminada ninguna de las 15 regiones por este avance.

## 0.32.2 de desarrollo · punto de relevo
- Cuatro fachadas originales en sus ubicaciones existentes: Casa del Limonero, La Alacena, Herrería y Casa de Alba. Aún falta adaptar el trazado de la plaza y los desniveles al plano.
- Cerezos, cipreses, arbustos floridos y lavanda: biblioteca estacional nativa, con primeras colocaciones junto al Mirto.
- Lago del Mirto y Puerto del Candil: contornos locales curvos, accesos, puente oriental y embarcaderos. Las coordenadas de las zonas y las entradas de edificios siguen siendo compatibles con las partidas. La isla y la lonja tienen dos nuevas inspecciones.
- Estación: tren dibujado en azul y crema, con llegadas, paradas y salidas visuales; reloj ligado a la hora del juego. No se modificó la lógica de billetes.
- 44 residentes existentes, con destinos por oficio, horarios, lluvia, visitas y fiestas. Los destinos se eligen sobre el mapa actual.
- Captura panorámica nativa automatizada, 15 recortes de distrito y comparativa del panorama sin deformarlo. Todavía no se corresponde geográficamente con el plano de referencia.

## 0.33 de desarrollo · Villa de la Sal (bloque 1)
Rama `claude/villa-de-la-sal`, creada desde `codex/atlas-cartografia` @6ae5601.
- Plaza recompuesta según el plano maestro: 11 edificios con puerta real, 12 puertas en la villa (incluida la estación) y 12 interiores. Tres interiores nuevos (Ayuntamiento, Taberna, Consultorio) con su vecino dentro según la hora.
- Migración: las partidas guardadas en la villa con `plazaVersion` menor que 33 se recolocan en la casilla libre más cercana a su antigua puerta (tabla `LEGACY_TOWN_DOORS`). Probado en Chromium con una partida colocada en la antigua puerta de la Herrería: aparece en la nueva y puede entrar. La clave de guardado sigue siendo `valle-del-alisio-v1`.
- Rutas de vecinos, paradas de plaza y mercado y faroles salen de la misma tabla de la plaza, así que no quedan destinos dentro de muros.
- `node --test`: 104/104.

## 0.33 de desarrollo · Atlas (bloque 2)
Distritos recolocados según el plano, caminos retrazados, relleno con mar, lagos, río, sierra y bosque, y migración de partidas en camino. `node --test`: 107/107. Detalle en [plano maestro](WORLD_MASTERPLAN.md) y [control visual](VISUAL_QA.md).

## 0.34 de desarrollo · Arrabal de las Salinas
Barrio nuevo junto a la villa con salinas, plazuela, montones de sal dibujados a mano y dos casas con interior: Inés atiende su mostrador de suministros (10:00–12:00 y 13:30–14:30, cuando ya ha vuelto al valle) y Hugo trabaja en su taller (8:00–12:00, con el banco de encargos). `node --test`: 107/107.

## Rama `claude/alisio-relieve` (sobre 0.37) · versión de Claude
Hecha en paralelo a la de Codex, para acercar el mundo a la imagen de referencia (`assets/alisio-valle.png`). `node --test`: 114/114.
- **Relieve:** la peña se pinta como acantilado visto de frente: labio de hierba, columnas de piedra con luz a la izquierda, grietas, pie oscuro y sombra arrojada. Las masas altas se escalonan en repisas, como la sierra del plano (`cliffPx` en `plano-suelo.mjs`). Las escaleras de piedra sustituyen a las losas grises.
- **Villa:** casas sin puerta forman manzanas en los huecos de adoquín. Cada una se prueba antes de fijarla: no tapa piezas ni corta el paso a puertas, escaleras o umbrales. El adoquín lejano se convierte en césped con borde interpolado.
- **Lago y río:** corona de cantos alrededor del lago, marisma con islotes y juncos bajo él, y hoz de peña hacia la cascada.
- **Costa:** escollos (material `reef`, no pisable) de cantos con espuma en agua turquesa y cinturón de peña en el cabo del faro.
- **Prados:** manchas de flores en los claros.
