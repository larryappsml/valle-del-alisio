# Valle del Alisio

[Jugar gratis en el navegador](https://larryappsml.github.io/valle-del-alisio/). Simulador original de granja y vida tranquila en un valle mediterráneo. Arte de píxeles y código propios; no usa recursos de Stardew Valley. [Consulta las referencias y decisiones de diseño](research.md).

## Primera versión jugable

- Cinco zonas conectadas a pie: finca, pueblo, ribera, sierra y playa. Repara el puente para llegar a la costa.
- Ocho cultivos, cuatro estaciones, lluvia, riego, ampliación de la finca, decoración y un gallinero que puedes construir.
- Cajón de ventas, semillas de temporada, herramientas mejorables y fabricación de adornos y lingotes.
- Pesca con una prueba de sincronización, seis especies y lugares de agua dulce y salada.
- Mina de 30 pisos, varios tipos de mineral y criaturas, escaleras que se descubren al explorar, y ascensor cada cinco pisos alcanzados.
- Cuatro vecinos, conversaciones, regalos, amistad, archivo de muestras y doce encargos de progresión.

### Cómo jugar

**Móvil:** toca una casilla para ir a ella y, cuando corresponda, trabajarla. Toca una persona, edificio o letrero para interactuar. También puedes usar el mando de la esquina inferior y el botón Usar. El modo Auto elige entre limpiar, arar, sembrar, regar y cosechar según el estado del suelo.

**Ordenador:** WASD o flechas para moverte, E o espacio para interactuar, Q para la mochila, M para el mapa y J para el cuaderno. También puedes pulsar con el ratón. Del 1 al 7 cambias de herramienta.

**Para empezar:** trabaja tres casillas en la finca, siembra y riega, luego toca la casa para dormir. Repite el riego hasta cosechar. Deja los productos en el cajón de la finca y cobrarás a la mañana siguiente. Si te falta madera, busca leña caída en la ribera; en la sierra hay piedra para recoger sin entrar en la mina.

El guardado es local al navegador. En Safari, usa **Compartir → Añadir a pantalla de inicio**. No requiere cuenta y no sincroniza la partida entre dispositivos.

## Desarrollo

Canvas 2D y módulos JavaScript estáticos, sin dependencias de ejecución. Sirve la carpeta (por ejemplo `python3 -m http.server 8000`) y ejecuta las pruebas con `node --test tests/*.test.mjs`.
