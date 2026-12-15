# Finca del Alisio · pasada gráfica PC

Base: `9fbbd73`, rama `codex/alisio-pc`. El juego de Pages se mantiene separado.

## Qué cambió

- Once plantas originales con cuatro etapas: brote, hojas, crecimiento y cosecha. Los tutores, masas de follaje y frutos distinguen las variedades por silueta, no solo por color.
- Surcos continuos, con tierra regada y seca claramente distinta. Las juntas de bancal se dibujan según las casillas vecinas, sin cambiar cómo se ara, riega o cosecha.
- Valla en ambos sentidos, barricas, mesa, banco, cajón de envíos distinto del cofre, rocas, leña y plantas decorativas redibujadas. Agrupación del patio alrededor de dos usos: leñera al oeste y mesa de trabajo/envíos al este.
- Plantas silvestres de colores locales y losas claras con juntas y desgaste. Sombreado más frío y un acabado de tela, paja y herrajes sobre las poses originales de Blender. Los fotogramas, la silueta, los anclajes y los tiempos de impacto se mantienen.
- La [galería](galeria.html) conserva las poses y ofrece los cuatro estadios de cada cultivo en una fila. Servir por HTTP.

Para decidir siluetas y legibilidad de materiales se revisaron las capturas oficiales de [ConcernedApe](https://www.stardewvalley.net/press/#press_images) y [Steam](https://store.steampowered.com/app/413150/Stardew_Valley/). No se incluyen recursos de Stardew Valley.

## Comprobaciones

`node --test`: 22 pruebas, incluidas las 20 anteriores. Además, se compararon terreno, colisión y acción de todas las casillas con la revisión de referencia; las diferencias son decorativas. Las capturas se prepararon con la misma partida sintética, posición, hora y encuadre por resolución: 1920 × 1080 y 1366 × 768.

El acabado comparte algunos objetos con otras zonas. Queda por hacer una pasada de composición específica del pueblo, interiores, ribera, costa y mina, y una revisión completa con lluvia, invierno y anochecer. No se modificaron las reglas de guardado ni el atlas de movimientos.
