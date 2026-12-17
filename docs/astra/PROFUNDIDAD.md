# Valle del Alisio · Profundidad 0.39.2

**Izquierda 0.39.1 · Derecha 0.39.2.** Capturas del lienzo del motor en Edge a las 12:20 del juego, con el mismo encuadre y sin interfaz.

## Plaza y escalera de la villa
El adoquín tiene menos contraste. Doce fachadas incorporan sombra bajo el alero. La luz entra por la derecha y las sombras de las fachadas, las farolas y los personajes se extienden hacia la izquierda.

![Plaza y escalera](profundidad-villa.png)

## Sierra y mina
Las caras de roca reciben sombra bajo la cornisa y en el arranque. Los laterales de las escaleras oscurecen los peldaños cercanos.

![Mina y sierra](profundidad-sierra.png)

## Finca y ruinas
Las copas proyectan su silueta a resolución nativa. Se comprueba la opacidad de las hojas sobre el personaje para decidir cuándo transparentar el árbol.

![Finca y ruinas](profundidad-campo.png)

## Cala y acceso a la atalaya
![Cala y escaleras](profundidad-costa.png)

## Comprobaciones
Pasaron 151 pruebas con `node --test`. En Edge se repitieron los [tramos de Bancales](BANCALES.md#verificación) con las flechas, además de la entrada y salida de la mina. Se situó al personaje al inicio de cada prueba con el puente y Umbría habilitados. La revisión afecta al dibujo del exterior y mantiene la geometría, los accesos y el formato de guardado. Los proyectos estáticos de TileMap Studio siguen en la versión 0.39.
