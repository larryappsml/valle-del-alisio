# Valle del Alisio: revisión del mapa 0.38.2

Copia de trabajo basada en 0.37.0-dev (`78bc429`). No altera el juego publicado.

## Cómo probarla en PC
1. Descomprime el ZIP en una carpeta.
2. En esa carpeta ejecuta `py -m http.server 8080` en Windows, o `python3 -m http.server 8080` en macOS o Linux. Requiere Python.
3. Abre http://localhost:8080/ en el navegador. El guardado de esta prueba está separado del de GitHub Pages.

## Qué mirar
- Villa de la Sal: callejones, patios y jardines, cuatro fachadas de oficio examinables, y muros de contención conectados por escaleras. Las fachadas nuevas no son tiendas funcionales.
- Sierra: frentes de acantilado escalonados, repisas, pinar, cumbre nevada. Parte del relieve es gráfico; no es un sistema nuevo de altura física.
- Lago del Mirto: laguna redondeada, isla, desembocadura, marismas y puentes diferenciados.
- Sureste: senderos que conectan los claros, ruinas, monolitos, cristales, feria y campamento.
- Costa: bajíos turquesa, espigones, bajada a la playa, rocas marinas y sombrillas.
- Arte: integración de piezas compatibles del pack con los estados actuales del juego, no de todo el atlas.

Verificado: 130 pruebas automáticas; comprobación en Chromium de los 16 accesos existentes de la villa, las cuatro fachadas nuevas, el guardado de una partida de prueba y la recarga sin conexión.
