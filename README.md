# Valle del Alisio

[Jugar gratis en el navegador](https://larryappsml.github.io/valle-del-alisio/). Simulador original de granja y vida tranquila en un valle mediterráneo. Arte de píxeles y código propios; no usa recursos de Stardew Valley. [Consulta las referencias y decisiones de diseño](research.md).

## Valle del Alisio 0.26

El mundo usa casillas nativas de **16 × 16 píxeles**, ampliadas sin suavizado. Protagonista y vecinos de **16 × 32**, cosechas, iconos y animales pequeños de **16 × 16**, retratos de **64 × 64**. Las partidas y proporciones del mapa se conservan. [Guía de escala](docs/REJILLA-16.md) · [Galería viva de los sprites](docs/galeria.html).

La estación de la villa lleva a Puerto Albor al ganar el abono. Los vecinos ofrecen encargos propios, y el hacha de nivel 2 abre el Bosque de la Umbría. [Guía de desbloqueos](docs/ESTUARIO-V26.md).

Los Huertos de la Acequia separan la finca de la Villa de la Sal. Al este, las rutas del Collado del Pinar llevan al taller de Nora, a la Casa de los Recuerdos y a la sierra. Visita la Cala del Nácar al sur con marea baja, recupera el Bancal del Norte o abre la cueva de la finca. Las partidas anteriores conservan sus cultivos, objetos y mejoras. [Guía de rutas y mejoras](docs/EXPLORAR-V25.md).

- Finca, villa, ribera, sierra y playa están conectadas por caminos directos y movimiento libre en diagonal. Repara el puente para llegar a la costa.
- Catorce cultivos, cuatro frutales que tú plantas, estaciones, riego y un corral. Recupera los bancales y limpia troncos y rocas por golpes.
- Nueve interiores diseñados y nueve vecinos con retrato propio, diálogos, regalos y amistad. Las tiendas tienen un mostrador físico.
- Siembra semillas concretas, fabrica máquinas en casa, transforma cosechas y minerales, vende en La Alacena, en la herrería o por el cajón de envíos.
- Pesca, seis especies y lugares de agua dulce y salada. Mina de treinta pisos con vetas, criaturas y ascensor cada cinco pisos alcanzados.

### Cómo jugar

**Ordenador:** WASD o flechas para moverte libremente (también en diagonal), Mayús para correr, E o espacio para interactuar, Q para el inventario, M para el mapa y J para el cuaderno. También puedes pulsar con el ratón. Del 1 al 9 eliges el bolsillo del cinturón.

**Móvil:** toca una casilla para ir a ella o trabajarla con lo que lleves equipado. Toca una persona o puerta para interactuar. Equipa la caña y toca el agua desde una orilla o un embarcadero. También puedes usar el mando y el botón Usar.

**Para empezar:** Empiezas con un hacha y un pico básicos. Compra una azada en la herrería y una regadera en La Alacena. Asigna las dos herramientas y las semillas que prefieras desde el Inventario. Ara, siembra y riega, luego entra en casa y usa la cama. Verás caer la noche y amanecerás junto a la cama. Repite el riego hasta cosechar. Puedes equipar Auto como ayuda, pero no viene activado. Las partidas anteriores conservan sus herramientas.

El guardado es local al navegador. En Safari, usa **Compartir → Añadir a pantalla de inicio**. No requiere cuenta y no sincroniza la partida entre dispositivos.

## Desarrollo

Canvas 2D y módulos JavaScript estáticos, sin dependencias de ejecución. Sirve la carpeta (por ejemplo `python3 -m http.server 8000`) y ejecuta las pruebas con `node --test tests/*.test.mjs`.
