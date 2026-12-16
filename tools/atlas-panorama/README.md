# Capturar y comparar el mundo real

La captura abre el juego local en un navegador Chromium aislado. Recorre con la
cámara todos los exteriores contiguos y pega los fragmentos nativos de 16 px por
casilla, sin interfaz ni jugador. Se usa una partida de prueba fija, movimiento
reducido y una hora fija; cada fragmento solapa al siguiente para que un objeto
que cruza la costura no se corte. El programa no toca ni lee tus partidas.

Instala Playwright y Chromium en el entorno de trabajo si no los tienes
(`npm install --no-save playwright`, luego `npx playwright install chromium`).
Puedes indicar `PLAYWRIGHT_MODULE` y `CHROMIUM_BIN` como rutas absolutas para usar
una instalación existente. Después, desde la raíz del proyecto:

```sh
node tools/atlas-panorama/capture.mjs --out /tmp/alisio-dia --regions
node tools/atlas-panorama/capture.mjs --out /tmp/alisio-noche --minute 1260
```

En Windows puedes elegir una carpeta local en lugar de `/tmp`. Opciones:
`--season summer`, `--minute 480`, `--locked` para dejar los accesos del puente
y bosque cerrados y `--regions` para exportar cada distrito exterior por su
huella real. La estación usa los nombres internos `spring`, `summer`, `autumn`
y `winter`; la hora se indica en minutos desde medianoche.

- **mundo-nativo.png**: mapa extraído del render, con su proporción real.
- **superposicion-3x2.png**: mismo mapa centrado con relleno transparente, sin
  estirar. Cárgalo en «Comparativa 3:2» de la [mesa cartográfica](../cartografia/)
  y cambia la opacidad. Revela diferencias de distribución; no es una
  superposición georreferenciada mientras las dos composiciones difieran.
- **comparativa.png**: referencia y render en una sola página, cada uno a su proporción.
- **captura.json**: versión, origen visible, hora, número de fragmentos y relleno.

La captura no incluye interiores ni Puerto Albor porque no forman parte del
exterior continuo. Se omite el degradado que en juego va pegado al borde de la
cámara (causaría costuras); sí se conserva la luz ambiental y la de los elementos
del mundo. No es una prueba de navegación. La herramienta instrumenta únicamente
una copia servida a localhost y se detiene si cambia el código que ancla esa
instrumentación, en lugar de generar un resultado engañoso.
