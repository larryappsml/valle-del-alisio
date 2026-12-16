/* Atlas georreferenciado (0.33). Las 15 regiones se colocan en un mundo de
   240 × 160 casillas siguiendo el plano maestro assets/alisio-valle.png
   (1536 × 1024, 0,156 casillas por píxel de referencia). Cada distrito
   conserva sus 40 × 30 casillas y sus coordenadas locales; solo cambia su
   origen en el mundo. El relleno entre distritos (mar, lagos, río, sierra,
   bosque y arena) se calcula aquí a partir de polígonos del plano. */
export const ATLAS_VERSION=34;
export const DISTRICT_W=40,DISTRICT_H=30;
export const GEO_BOUNDS=Object.freeze({minX:0,minY:0,maxX:240,maxY:160,width:240,height:160});

// Orden heredado de 0.32: el índice decidía el origen en una rejilla de 4 columnas.
export const LEGACY_IDS=Object.freeze(['ridge','pine-pass','station','farm','villa-alta','lake','orchard-road','ranch',
 'town','river','ruins','umbria','port','beach','festival']);
export const LEGACY_ORIGINS=Object.freeze(Object.fromEntries(LEGACY_IDS.map((id,i)=>
 [id,Object.freeze({x:(i%4)*52,y:[0,40,70,112][Math.floor(i/4)]})])));

// Región del plano → distrito. Comentario: caja normalizada del plano.
export const GEO_ORIGINS=Object.freeze({
 ridge:{x:2,y:2},            // Cumbres 0–0,27 × 0–0,13
 'pine-pass':{x:48,y:3},     // Minas y pinar 0,01–0,40 × 0,04–0,27
 station:{x:116,y:8},        // Estación 0,38–0,68 × 0,10–0,22
 farm:{x:182,y:6},           // Granja 0,70–0,99 × 0,01–0,28
 'villa-alta':{x:22,y:40},   // Pueblo (barrio alto) 0,01–0,41 × 0,26–0,62
 lake:{x:110,y:46},          // Lago 0,39–0,69 × 0,26–0,61
 'orchard-road':{x:154,y:46},// Huertos, entre lago y aldea
 ranch:{x:200,y:46},         // Aldea 0,68–0,99 × 0,28–0,56
 town:{x:22,y:70},           // Pueblo (plaza), justo bajo el barrio alto
 arrabal:{x:66,y:70},        // Pueblo: arrabal de las salinas, entre la villa y el lago (0.34)
 river:{x:110,y:76},         // Humedales, justo bajo el lago
 ruins:{x:154,y:92},         // Ruinas 0,66–0,82 × 0,65–0,85
 umbria:{x:198,y:88},        // Bosque 0,58–1 × 0,57–0,84
 port:{x:14,y:108},          // Puerto 0,01–0,37 × 0,67–0,92
 beach:{x:64,y:124},         // Cala 0,26–0,51 × 0,79–1
 festival:{x:172,y:128}      // Festival 0,59–0,99 × 0,84–0,99
});

const S=[240,160];
const scale=poly=>poly.map(([x,y])=>[x*S[0],y*S[1]]);
// Costa sur ajustada a la nueva posición del puerto y de la cala.
// La ensenada de la cala recibe el río de los humedales y se cierra al este (plano: costa-sur hasta x≈0,54).
// Orígenes del atlas 0.33 (sin arrabal): sirven para recolocar partidas guardadas en un camino con esa versión.
export const ORIGINS_33=Object.freeze({ridge:{x:2,y:2},'pine-pass':{x:48,y:3},station:{x:116,y:8},farm:{x:182,y:6},'villa-alta':{x:22,y:40},
 lake:{x:104,y:46},'orchard-road':{x:152,y:46},ranch:{x:198,y:46},town:{x:22,y:70},river:{x:104,y:76},ruins:{x:152,y:92},umbria:{x:198,y:88},
 port:{x:14,y:108},beach:{x:64,y:124},festival:{x:172,y:128}});
export const SEA=Object.freeze([[0,103],[11,110],[13,124],[14,138],[58,138],[62,137],[63,157],[90,158],[92,121],[100,119],
 [112,118],[121,116],[131,118],[137,125],[134,140],[129,151],[131,160],[0,160]]);
// El lago se desplaza 6 casillas al este en 0.34, con su distrito; al sur de la fila 70 la orilla
// oeste queda bajo los humedales para dejar tierra firme entre ellos y el arrabal.
export const LAKES=Object.freeze([
 scale([[0.396,0.319],[0.432,0.298],[0.469,0.291],[0.509,0.279],[0.548,0.279],[0.586,0.296],[0.62,0.3],[0.649,0.328],[0.665,0.358],
  [0.649,0.393],[0.659,0.437],[0.654,0.497],[0.636,0.538],[0.614,0.566],[0.585,0.577],[0.548,0.607],[0.512,0.608],[0.472,0.596],
  [0.441,0.571],[0.425,0.524],[0.42,0.467],[0.398,0.427],[0.405,0.388],[0.393,0.362]]).map(([x,y])=>[y>70?Math.max(x+6,112):x+6,y]),
 scale([[0.185,0.145],[0.218,0.136],[0.254,0.143],[0.281,0.152],[0.304,0.16],[0.341,0.173],[0.341,0.213],[0.318,0.226],
  [0.259,0.229],[0.221,0.226],[0.192,0.196]])
]);
// Desagüe de los humedales al mar: sale del cauce del distrito (x local 19–23).
export const RIVER_MOUTH=Object.freeze({x0:129,x1:133,y0:106,y1:120});

function inPoly(poly,x,y){
 let inside=false;
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const [a,b]=poly[i],[c,d]=poly[j];
  if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)inside=!inside;
 }
 return inside;
}
export const hash=(x,y,n=0)=>{let r=Math.imul(x+1009,1597334677)^Math.imul(y+1091,3812015801)^Math.imul(n+29,1284865837);r=Math.imul(r^(r>>>16),73244475);return ((r^(r>>>16))>>>0);};
export function districtAt(x,y,origins=GEO_ORIGINS){
 for(const [id,o] of Object.entries(origins))
  if(x>=o.x&&y>=o.y&&x<o.x+DISTRICT_W&&y<o.y+DISTRICT_H)return id;
 return null;
}
/** Comarca del plano a la que pertenece una casilla de relleno. */
export function biome(x,y){
 // Límite de la sierra ondulado: baja más al oeste y se retira hacia la estación.
 const foot=30+11*smooth(x,y,9,21)-x*.06;
 if(x<104+6*smooth(y,x,8,5)&&y<foot)return 'sierra';
 if(x>138&&y>84&&y<128)return 'bosque';
 if(y>100)return 'costa';
 return 'valle';
}
/** Suelo natural de una casilla de relleno, antes de trazar caminos. */
export function naturalGround(x,y,edgeWater){
 const cx=x+.5,cy=y+.5;
 if(inPoly(SEA,cx,cy)||LAKES.some(p=>inPoly(p,cx,cy)))return 'water';
 if(x>=RIVER_MOUTH.x0&&x<=RIVER_MOUTH.x1&&y>=RIVER_MOUTH.y0&&y<=RIVER_MOUTH.y1)return 'water';
 if(edgeWater?.(x,y))return 'water';
 const b=biome(x,y);
 if(b==='sierra'){
  const ridge=(hash(x>>2,y>>2,7)%100)/100;
  if(y<4+8*smooth(x,y,10,9)||y<14&&ridge>.6)return 'snow';
  return 'rock';
 }
 return 'darkGrass';
}
export {inPoly};
/** Ruido suave 0..1 por interpolación de una rejilla de `cell` casillas. */
export function smooth(x,y,cell,seed=0){
 const gx=x/cell,gy=y/cell,ax=Math.floor(gx),ay=Math.floor(gy),fx=gx-ax,fy=gy-ay;
 const v=(i,j)=>(hash(ax+i,ay+j,seed)%1000)/1000,e=t=>t*t*(3-2*t);
 const a=v(0,0)+(v(1,0)-v(0,0))*e(fx),b=v(0,1)+(v(1,1)-v(0,1))*e(fx);
 return a+(b-a)*e(fy);
}
