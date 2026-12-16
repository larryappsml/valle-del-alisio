# Inventario artístico | Atlas del Alisio

| Recurso | Estado en este hito | Archivo |
|---|---|---|
| Referencia general de 1536 × 1024 | Existente en la rama; vista de trabajo | `assets/alisio-valle.png` |
| Fichas y contornos preliminares | Editables; 15 regiones anotadas, no trazado exhaustivo | `tools/cartografia/plano.json` |
| Puestos de fruta, verdura y loza | Primer pase visible en la plaza, raster nativo y caché | `plaza-art.mjs` |
| Fuente, bancos, faroles y pisos | Recursos existentes; todavía no redibujados para el nuevo atlas | `plaza-art.mjs`, `street-lights.mjs`, `ground-edges.mjs` |
| Cuatro fachadas de referencia | Encuadres registrados; falta redibujo y ubicación definitiva | `tools/cartografia/plano.json` |
| Vecinos | 44 existentes del atlas; no se cambiaron retratos, rutinas ni guardado | `valley-life.mjs`, `valley-residents.mjs` |

Las cantidades indicadas en el encargo son objetivos de producción, no elementos ya entregados. No contabilizar variantes de clima o de color como edificios distintos.

En 0.32.2 de desarrollo: cuatro fachadas jugables redibujadas en `village-houses.mjs`, plantas de cuatro estaciones en `botany-art.mjs`, tren y reloj en `atlas-transport.mjs`. Realizados sobre la distribución existente. No equivalen al catálogo completo solicitado.

## 0.33 de desarrollo
| Recurso | Estado | Archivo |
|---|---|---|
| Composición de la plaza (11 edificios, fuente, 5 puestos, terrazas, escaleras, 13 faroles) | Jugable | `villa-plaza.mjs` |
| Fachadas Ayuntamiento, Taberna El Candil, Consultorio | Nuevas, nativas | `village-houses.mjs` |
| Interiores Ayuntamiento (Adrián), Taberna (Bruno), Consultorio (Gabriel) | Nuevos, con horario de presencia | `village-interiors.mjs`, `interiors-detail.mjs` |
| Puestos de flores y de pan | Nuevos | `plaza-art.mjs` |
| Adoquín irregular y anillo de la fuente | Nuevo | `ground-edges.mjs` |
| Muros y escaleras de sillería de la plaza | Nuevos | `villa-art.mjs` |
| Jardinera, seto, parterre, trepadora, estatua, tobogán, sombrilla, cajas, abrevadero | Nuevos, inspeccionables | `villa-plaza.mjs` |
| 15 casas de región (Establo de Darío, Astillero, Hospedería, Equipajes, Casa del remo, Estación biológica, Bodega de Olivia, Casa del rancho, Cooperativa, Casa de comidas, Casa del buzo, Lonja, Herbolario, Escuela, Taller de costura) | Nuevas, cada una con muro, tejado y rasgo de oficio propios; sustituyen la granja repetida del atlas antiguo | `village-houses.mjs` (`drawRegionHouse`) |
| Arrabal de las Salinas: eras de salina con costra de sal, caballones, plazuela, pozo | Nuevo, jugable | `arrabal.mjs`, `shore-art.mjs` (`brine`) |
| Montón de sal con manta de esparto y estaca | Nuevo, nativo, cambia en otoño | `atlas-geo-art.mjs` |
| Fachadas Suministros de Inés y Taller de Hugo | Nuevas | `village-houses.mjs` |
| Interiores Suministros de Inés (mostrador de tienda) y Taller de Hugo (banco de encargos) | Nuevos, con horario | `village-interiors.mjs`, `interiors-detail.mjs` |
