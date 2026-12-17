import {drawTaller} from './taller.mjs';
import {villaSprites} from './villa-oficios-sprites.mjs';
let image=null;
if(typeof Image!=='undefined'){
 image=new Image();image.src=new URL('./assets/villa-oficios.png',import.meta.url).href;
 try{await image.decode()}catch{image=null}
}
export const SHOPS=[
 {id:'villa-zapateria-dintel',x:32,y:61,w:5,label:'Zapatería del Dintel',text:'Remi cose las suelas mirando al lavadero. En el umbral siempre hay hilo de cáñamo.'},
 {id:'villa-patio-alfarero',x:27,y:98,w:6,label:'Patio de las Orzas',text:'Las jarras claras se orean al norte. Las de esmalte azul se ponen a secar junto al mercado.'},
 {id:'villa-despensa-acequia',x:95,y:70,w:4,label:'Despensa de la Acequia',text:'El pan de la mañana se enfría en el alféizar. Los ajos cuelgan para que corra el aire.'},
 {id:'villa-callejon-del-candil',x:43,y:100,w:6,label:'Pasaje del Candil',text:'El tabernero guarda aquí las sillas de la verbena. Cuando se enciende el farol, el patio parece otro.'}
];
export const THRESHOLDS=[
 [20.6,87,'villa-alcoba-azulejos'],[41.8,86.5,'villa-hornacina-farol'],[36.8,88,'villa-umbral-felpudo-y-escoba'],
 [54.6,86.7,'villa-mesita-de-azulejos-con-taza'],[75.1,81.2,'villa-jardinera-de-geranios'],
 [94.2,81.6,'villa-maceta-buganvilla'],[107.8,84.6,'villa-celosia-buganvilla'],
 [109.3,96,'villa-banco-forja-y-castano'],[97.7,99.9,'villa-ristra-de-ajos'],[52.9,102.8,'villa-balanza-de-laton']
];
// Objects are grouped by their square; no evenly scattered decorative grid.
export const HABITATS=[
 // Lavadero de arriba y patio del alfarero
 [48,64,'villa-lavadero-caliza',2,1],[44.2,64,'villa-pila-de-patio-con-cantaro'],[47,65,'villa-tiesto-lavanda-esmaltado'],
 [55,56,'villa-parra-del-pasaje',3,1],[26,57,'villa-pila-de-patio-con-cantaro'],[26,62,'villa-estante-orzas-esmaltadas'],[32,63,'villa-umbral-felpudo-y-escoba'],[34,62,'villa-tiesto-lavanda-esmaltado'],[56,65,'villa-bancal-cipreses',2,1],[58,67,'villa-banco-forja-y-castano'],[55,68,'villa-jardinera-de-geranios'],
 [26.2,99,'villa-estante-orzas-esmaltadas'],[29.6,98.8,'villa-pila-de-patio-con-cantaro'],[30,100,'villa-tiesto-lavanda-esmaltado'],
 // Principal market: leave the through path in front of counters open.
 [66.8,100.3,'villa-carretilla-del-frutero'],[70.1,100.7,'villa-mesa-citricos-y-brevas'],[72.6,100.8,'villa-balanza-de-laton'],
 [75.2,101.4,'villa-mesa-de-pan-caliente'],[78,99,'villa-jardinera-de-geranios'],[84,98.8,'villa-tendedero-patio'],[90,99,'villa-estante-orzas-esmaltadas'],[83.8,100.4,'villa-textiles-mercado'],
 [88.8,99.7,'villa-estante-orzas-esmaltadas'],[89.6,101.3,'villa-maceta-albahaca'],
 [81,104,'villa-bancal-cipreses',2,1],[86,104,'villa-banco-forja-y-castano',2,1],
 // Terraces and quiet dead-end passages
 [17,76,'villa-parra-del-pasaje',3,1],[20,78,'villa-mesita-de-azulejos-con-taza'],
 [40,77,'villa-bancal-cipreses',2,1],[44,76,'villa-jardinera-limonero'],[89,76,'villa-bancal-cipreses',2,1],
 [100,77,'villa-bancal-cipreses',2,1],[96,74,'villa-tendedero-de-lino'],
 [89,69,'villa-banco-forja-y-castano',2,1],[90,69.9,'villa-maceta-albahaca'],
 [44,101.3,'villa-tendedero-patio'],[37,100,'villa-parra-del-pasaje',3,1],[39,97.3,'villa-tendedero-de-lino'],[45,104,'villa-jardinera-limonero'],[46,103,'villa-celosia-buganvilla'],[47,102,'villa-tendedero-de-lino'],
 [52,112,'villa-parra-del-pasaje',3,1],[55,113,'villa-tiesto-lavanda-esmaltado'],[49,113,'villa-maceta-buganvilla'],
 [90,83,'villa-jardinera-de-geranios'],[98,88,'villa-celosia-buganvilla'],[94,89,'villa-mesita-de-azulejos-con-taza'],[92,108,'villa-bancal-cipreses',2,1],[94,109,'villa-banco-forja-y-castano',2,1],
 [29,113,'villa-jardinera-de-geranios'],[22,108,'villa-bancal-cipreses',2,1]
];
export function drawVillaPropArt(g,id,x,y,dx=0,dy=0){
 const q=villaSprites[id];if(!q||!image?.naturalWidth)return false;
 const [u,v,w,h,ax,ay]=q;
 g.save();g.scale(2,2);
 if(!drawTaller(g,id,x*16+8+dx,y*16+15+dy))g.drawImage(image,u,v,w,h,Math.round(x*16+8-ax+dx),Math.round(y*16+15-ay+dy),w,h);
 g.restore();return true;
}
