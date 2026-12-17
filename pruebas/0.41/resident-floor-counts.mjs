/** Audited stories visible in the exterior art, including ground floor. */
export const MULTISTORY_RESIDENCES=Object.freeze({
 'home-resident-ines':3,'home-alba':3,'home-limonero':2,'home-mirador':2,
 ...Object.fromEntries('adrian bruno vera gabriel hugo nora samuel celia olivia hector aitana esteban iris rodrigo mia candela noa felix silvana abril'.split(' ').map(id=>['home-resident-'+id,2])),
});
/** Upper rooms have small bits of personal world-building, never quest dependencies. */
export const FLOOR_NOTES=Object.freeze({
 'home-resident-ines':[['Baúl de los mercados','La primera cantimplora de Inés conserva una pegatina del mercado de la sierra.'],['Mirador del azahar','Desde la ventana se ve, por encima de los tejados, el primer limonero que plantó Inés.']],
 'home-alba':[['Calendario de floración','Alba anotó dos fechas para el primer jazmín: cuando abrió y cuando lo olió su vecina.'],['Estantería de invierno','Hay pequeños montones de semillas, listos para esperar al sol de febrero.']],
 'home-limonero':[['Moldes de fiesta','Lucía guarda los moldes menos habituales arriba. El más pequeño es una estrella de cinco puntas.']],
 'home-mirador':[['Cuaderno de las abejas','En el margen hay una línea para los días de viento que no dejaron salir a la colmena.']],
 'home-resident-adrian':[['Álbum de la familia','En las fotos más viejas Adrián aún no lleva chaqueta ni consigue estarse quieto.']],
 'home-resident-bruno':[['Dominó de madera de olivo','Bruno guarda aquí las fichas que se hizo a mano. Una lleva la esquina reparada.']],
 'home-resident-vera':[['Flores para el invierno','Los ramos se secan boca abajo. Vera separó uno para el mostrador y dos para sus vecinas.']],
 'home-resident-gabriel':[['Álbum botánico','Gabriel dibuja la hoja y sus nervaduras antes de apuntar dónde la encontró.']],
 'home-resident-hugo':[['Modelos de carpintería','Una silla en miniatura tiene el respaldo curvado al vapor. Hugo anotó el tiempo exacto en la base.']],
 'home-resident-nora':[['Estudio del atardecer','Nora hizo tres pruebas de color para un mismo tejado; en la última ya es de noche.']],
 'home-resident-samuel':[['Patrones doblados','Un patrón de manga conserva alfileres de colores para saber dónde dejar margen.']],
 'home-resident-celia':[['Caja de negativos','En el último retrato, la gente de la plaza se ríe de algo que no salió en la foto.']],
 'home-resident-olivia':[['Vendimias de otros años','La primera ficha quedó manchada de mosto. Olivia nunca la ha vuelto a copiar.']],
 'home-resident-hector':[['Semillas para la sequía','Los sobres de secano llevan dos vueltas de cordel. En otro cajón hay semillas para compartir.']],
 'home-resident-aitana':[['Cimas en invierno','En el mapa solo están marcados los refugios a los que se llega aun con nieve.']],
 'home-resident-esteban':[['Reloj de la primera estación','Marca cinco minutos menos a propósito. Esteban dice que allí siempre le sobraba tiempo.']],
 'home-resident-iris':[['Colcha de invitados','Iris guardó una de las viejas cortinas para remendar el mismo dibujo.']],
 'home-resident-rodrigo':[['Cuaderno de mareas','Solo dibuja peces con los que se volvió a cruzar después de soltarlos.']],
 'home-resident-mia':[['Muestrario de corcho','Mía ordena las piezas por el tacto, no por el color. Hay una sin pulir junto a las muestras.']],
 'home-resident-candela':[['Recetas para días de fiesta','Una receta pide el doble de naranjas «si venís todos». La palabra todos está subrayada.']],
 'home-resident-noa':[['Etiquetas de otros puertos','Noa guarda una etiqueta de cada envío que acabó llegando por una ruta inesperada.']],
 'home-resident-felix':[['Vidrios de la cala','Hay una concha en el hueco donde Félix todavía espera colocar un cristal verde.']],
 'home-resident-silvana':[['Secadero de la planta alta','El último ramo lleva una nota: «Sacar al patio si cambia el viento».']],
 'home-resident-abril':[['Guía de huellas','Abril dibujó al lado de cada huella otra que suele confundirse con ella.']],
});
