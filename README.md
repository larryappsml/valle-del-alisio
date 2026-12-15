# Valle del Alisio

[Jugar gratis en el navegador](https://larryappsml.github.io/valle-del-alisio/). Simulador original de granja y vida tranquila en un valle mediterráneo. Arte de píxeles y código propios; no usa recursos de Stardew Valley. [Consulta las referencias y decisiones de diseño](research.md).

## Valle del Alisio 0.19

- Finca, pueblo, ribera, sierra y playa forman un mapa que recorres a pie sin cambiar de pantalla. Repara el puente para llegar a la costa.
- Catorce cultivos, cuatro estaciones, lluvia, riego, ampliación de la finca, decoración y corral.
- Nueve interiores diseñados y nueve vecinos con retrato propio, diálogos, regalos y amistad. Las tiendas tienen un mostrador físico.
- Siembra semillas concretas, fabrica máquinas en casa, transforma cosechas y minerales, vende en La Alacena, en la herrería o por el cajón de envíos.
- Pesca, seis especies y lugares de agua dulce y salada. Mina de treinta pisos con vetas, criaturas y ascensor cada cinco pisos alcanzados.

### Cómo jugar

**Ordenador:** WASD o flechas para moverte, Mayús para correr, E o espacio para interactuar, Q para el inventario, M para el mapa y J para el cuaderno. También puedes pulsar con el ratón. Del 1 al 9 eliges el bolsillo del cinturón.

**Móvil:** toca una casilla para ir a ella o trabajarla con lo que lleves equipado. Toca una persona, puerta o letrero para interactuar. También puedes usar el mando y el botón Usar.

**Para empezar:** compra una azada en la herrería y una regadera en La Alacena. Asigna las dos herramientas y las semillas que prefieras desde el Inventario. Ara, siembra y riega, luego entra en casa y usa la cama. Repite el riego hasta cosechar. Puedes equipar Auto como ayuda, pero no viene activado. Las partidas anteriores conservan sus herramientas.

El guardado es local al navegador. En Safari, usa **Compartir → Añadir a pantalla de inicio**. No requiere cuenta y no sincroniza la partida entre dispositivos.

## Desarrollo

Canvas 2D y módulos JavaScript estáticos, sin dependencias de ejecución. Sirve la carpeta (por ejemplo `python3 -m http.server 8000`) y ejecuta las pruebas con `node --test tests/*.test.mjs`.
