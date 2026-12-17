// A keepsake of the six trades. IDs survive rearrangements of the map.
export const tiles=[
 ['brisa',68,89,'Brisa','Junto a la fuente de la villa','Un soplador de vidrio dibujó aquí el viento con tres trazos de cobalto.'],
 ['savia',231,26,'Savia','A la izquierda de tu casa','Alguien grabó una semilla y una fecha en el barro aún húmedo. Es el primer azulejo de la finca.'],
 ['cobre',24,37,'Cobre','Entre los cobertizos de la mina','El verde de esta pieza procede del cobre que sacaban de la sierra.'],
 ['lirio',153,79,'Lirio','Al sur del templete de la isla','Cada primavera, la flor de esmalte y su reflejo vuelven a encontrarse.'],
 ['vela',67,150,'Vela','En el muelle de la lonja','La barca tiene una sola vela. Su costurera dejó una puntada de oro en la esquina.'],
 ['eco',207,141,'Eco','Al pie de la rotonda de las ruinas','Las seis marcas forman una estrella. Era la firma de las familias que levantaron el valle.']
].map(([key,x,y,name,hint,story],i)=>({id:'azulejo-'+key,x,y,name,hint,story,i}));
export function album(s){
 const left=tiles.filter(t=>!s.life.flags[t.id]);
 return {count:tiles.length-left.length,hint:left[0]?.hint||'La estrella de los seis oficios luce sobre la puerta de tu finca.'};
}
export function collectTile(s,id){
 const t=tiles.find(a=>a.id===id);
 if(!t||s.life.flags[id])return 'Ya tienes este calco.';
 s.life.flags[id]=true;
 const a=album(s);
 return a.count===tiles.length?a.hint:'Calco de '+t.name+' · '+a.count+' de '+tiles.length;
}
const glyphs=[
 ['00110','00001','11110','00101','00010'],
 ['00011','11011','01100','00100','00100'],
 ['00100','01110','11111','01010','00100'],
 ['00100','10101','11111','01110','00100'],
 ['00100','01100','11110','00000','01110'],
 ['11111','10001','10101','10011','11111']
];
export function ceramic(g,x,y,i,seen,time){
 g.fillStyle='#452e38';g.fillRect(x-9,y-20,18,20);
 g.fillStyle='#bd7248';g.fillRect(x-8,y-19,16,18);
 g.fillStyle='#fff4bf';g.fillRect(x-8,y-19,16,16);
 g.fillStyle=seen?'#447e71':'#17577f';g.fillRect(x-7,y-18,14,14);
 g.fillStyle=seen?'#fee479':'#efffff';
 glyphs[i].forEach((row,v)=>{for(let u=0;u<5;u++)if(row[u]==='1')g.fillRect(x+u*2-5,y+v*2-16,2,2)});
 if(!seen&&Math.floor(time/300)%4<2){
  g.fillStyle='#fff8bb';g.fillRect(x+4,y-21,7,1);g.fillRect(x+7,y-24,1,7);
 }
}
