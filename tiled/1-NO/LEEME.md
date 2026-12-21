# Cuadrante 1-NO en Tiled (calco y escala)

Abrir `1-NO.tmx` con Tiled (probado con Tiled 1.8.2: `tmxrasterizer` y carga de tilesets externos).
Mapa de 30×30 casillas de 16×16 px nativos (480×480 px). Regla de escala: personaje real de Alisio 16×32
(`recursos/personaje-16x32.png`, capa `escala`, oculta por defecto).

## Capas (de abajo arriba)
| capa | tipo | contenido |
|---|---|---|
| suelo | tiles | hierba / senda / agua del proyecto, con transición por esquinas (wangsets `hierba-senda`, `hierba-agua`) |
| acantilado-provisional | tiles | roca y escalera del proyecto como marcador de volumen. **Se sustituye** por el arte nuevo |
| sombras | objetos | vacía: pendiente de arte |
| agua | objetos | cascada (pieza animada del proyecto, 3 fotogramas) |
| edificios | objetos | casa superior, boca de mina, casetas, tienda, casas de abajo |
| vegetacion | objetos | árboles y matas en grupos por ladera (nombre del objeto = grupo) |
| detalles | objetos | cajas, vagoneta, farol, vallas |
| tejados | objetos | vacía: los sprites del proyecto llevan el tejado pegado |
| colision | tiles | casillas no transitables (oculta, 50 %) |
| puntos | objetos | puntos fijados del calco (oculta) |
| escala | objetos | personaje 16×32 junto a la puerta y en la primera escalera (oculta) |
| referencia | imagen | PNG original reducido a 480×480, **oculta y bloqueada** (solo para calcar) |

## Herramientas (`tools/`)
- `traza.py` → `traza.json`: terreno, cotas, puntos y eje de la senda en S, calcados del PNG.
- `ver_traza.py` → `capturas/traza-*.png`: calco superpuesto al original.
- `suelo_proyecto.mjs` → `recursos/suelo-proyecto.png`: baldosas sacadas de `plano-suelo.mjs` del juego.
- `montar_tmx.py` → `1-NO.tmx`, `.tsx`, `recursos/piezas/*` (recortes 1:1 de `assets/piezas.png`).
- `pruebas_tmx.py`: referencia oculta, mover casa, editar y deshacer un borde, escala, ruta casa→mina.
- `capturas.py` → `capturas/original-*.png` y `capturas/tiled-3x-*.png` (render de Tiled a 3× NEAREST).

## Diferencias conocidas con el original
- Los frentes de acantilado son una baldosa de roca gris del proyecto, plana: faltan bordes, caras,
  esquinas interiores/exteriores, laterales y la nieve de la sierra. Por eso los salientes se leen como bloques.
- Alrededor de la senda en S asoma hierba donde el original tiene roca: faltan las orillas senda/acantilado.
- La boca de la mina del proyecto es un montículo suelto, no un marco tallado dentro del frente de roca.
- Las casetas, la tienda y las casas de abajo son sprites del proyecto: más pequeñas o de otro estilo.
- Faltan el templete junto a la casa superior, la vía de la vagoneta, el labio de cascada, la espuma y las orillas de la charca.
