import {groundBeneath,paintPaving} from './ground-edges.mjs';

/** Puerto Albor. Original pixel-built city, isolated from valley paths and collision. */
const W=40,H=30;
const P={ink:'#34424a',slate:'#495864',shadow:'#47545565',chalk:'#e8d4a9',sun:'#f6e5bb',sand:'#cfad8c',
 olive:'#798970',teal:'#42675e',mint:'#82a08e',ocean:'#607e8a',copper:'#b77862',rust:'#84564a',plum:'#6a5569',gold:'#c69b6b',
 steel:'#87979d',navy:'#405864'};
const mk=(id,name,x,y,k='grass')=>({id,name,w:W,h:H,tiles:Array.from({length:H},()=>Array(W).fill(k)),objects:[],exits:[],spawn:{x,y}});
const box=(m,k,x,y,w,h)=>{for(let v=Math.max(0,y);v<Math.min(H,y+h);v++)for(let u=Math.max(0,x);u<Math.min(W,x+w);u++)m.tiles[v][u]=k;};
const object=(m,id,kind,x,y,o={})=>{m.objects.push({id,kind,x,y,...o});};
const label=(label,text)=>({action:'interior-note',label,text,description:text});
const building=(m,id,kind,x,y,w,d,o={})=>object(m,id,kind,x,y,{solid:true,hitbox:{x:x-Math.floor(w/2),y:y-d+1,w,h:d},opts:{w,d},...o});
const door=(to,tx,ty,label)=>({action:'door',to,tx,ty,label});
function exit(m,to,x,y,tx,ty,label){
 const e={id:m.id+'-exit',kind:'city-threshold',action:'travel',x,y,to,tx,ty,label};
 m.exits.push(e);m.objects.push(e);
}
const city=mk('puerto-albor','Puerto Albor',8,24);
box(city,'void',0,0,40,1);box(city,'void',0,0,1,30);
box(city,'water',35,1,5,29);box(city,'bridge',34,10,2,6);
box(city,'stone',2,3,33,23);box(city,'stone',12,10,15,12);box(city,'path',2,21,32,8);
box(city,'stone',5,21,25,5);box(city,'bridge',33,3,2,24);box(city,'stone',31,5,3,22);
box(city,'grass',3,3,7,5);box(city,'grass',17,3,5,4);box(city,'grass',29,3,4,4);
box(city,'grass',4,13,7,5);box(city,'grass',27,10,4,3);
box(city,'grass',12,23,5,2);box(city,'grass',28,23,3,2);
box(city,'path',1,27,34,2);box(city,'wall',1,29,39,1);
building(city,'estacion-albor','city-station',8,21,7,3,label('Estación de Puerto Albor','Las agujas del reloj y los remaches del andén llevan la marca de los antiguos talleres del estuario.'));
building(city,'galeria-albor','city-gallery-building',13,7,5,3,door('albor-gallery',20,22,'Galería de las Mareas'));
building(city,'bolsa-albor','city-exchange',20,11,7,4,label('Lonja de las Letras','Aquí se reunían los comerciantes del puerto. Todavía se conservan los tablones de los antiguos fletes y precios de la cosecha.'));
building(city,'salon-albor','city-arcade-building',25,9,5,3,door('albor-arcade',20,22,'Salón del Faro'));
building(city,'mercado-albor','city-market-building',30,17,5,3,door('albor-market',20,22,'Mercado del Estuario'));
building(city,'albor-observatorio','city-workshop',8,11,5,2,label('Taller de relojería','Los relojes de esta calle se montan por dentro mirando a la estación. Algún día puedes traer al valle la forma de sus campanas.'));
building(city,'albor-finance-two','city-workshop',5,7,3,2,label('Casa de las Cuentas','En el ladrillo se ve el relieve de una balanza y un barco de carga.'));
building(city,'albor-finance-three','city-workshop',30,7,3,2,label('Casa del Comercio','Detrás de los visillos se conservan las primeras cartas náuticas del estuario.'));
building(city,'albor-waterfront','city-workshop',27,22,3,2,label('Almacén de las Mareas','Las marcas de cal en la entrada señalan hasta dónde llegó la última gran crecida.'));
object(city,'albor-salida','city-ticket',8,25,{action:'city-return',label:'Tren de vuelta al valle'});
object(city,'albor-fountain','city-fountain',19,16,{solid:true,...label('Plaza de los Catavientos','El agua de esta fuente llega desde la sierra por un canal antiguo, antes de desembocar en el estuario.')});
object(city,'albor-prom','city-lookout',32,20,label('Paseo del Estuario','Las barandillas guardan la memoria de las barcazas que cruzaban la plaza antes de que existiera el tren.'));
object(city,'albor-train','city-train',20,27);
for(const [x,y] of [[5,4],[8,5],[18,4],[21,4],[29,4],[32,5],[6,14],[9,16],[28,11],[29,12],[13,23],[16,23],[28,24],[31,24]])
 object(city,'albor-planter-'+x+'-'+y,'city-planter',x,y,{solid:true,opts:{seed:x*11+y}});
for(const [x,y] of [[4,8],[6,13],[11,8],[14,14],[23,14],[21,18],[15,19],[27,10],[34,8],[34,14],[34,21],[34,25],[11,25],[23,24]])
 object(city,'albor-lamp-'+x+'-'+y,'city-lamp',x,y,{opts:{seed:x*11+y}});
for(const [x,y] of [[13,16],[22,17],[28,19],[30,21],[11,22],[5,18],[20,5],[32,12]])
 object(city,'albor-seat-'+x+'-'+y,'city-seat',x,y);
for(const [x,y] of [[27,18],[28,18],[31,18],[32,18],[21,11],[22,11],[17,11],[18,11],[6,20],[10,20]])
 object(city,'albor-banner-'+x+'-'+y,'city-banner',x,y,{opts:{variant:x%3}});

function baseRoom(id,title,motif){
 const m=mk(id,title,20,22,'void');
 m.indoors=true;
 box(m,'wall',6,7,28,4);
 box(m,'woodFloor',6,11,28,13);
 box(m,'stone',18,22,5,2);
 return m;
}
const games=baseRoom('albor-arcade','Salón del Faro');
box(games,'path',8,12,24,7);
object(games,'salon-stage','city-stage',20,11);
object(games,'salon-tablero','city-game',20,16,{solid:true,action:'city-arcade',label:'Juego de las boyas'});
object(games,'salon-mesa-luz','city-game',15,16,{solid:true,opts:{variant:1},...label('Mesa de puntuaciones','Los vecinos juegan por marcas de habilidad; las fichas no se compran ni tienen valor fuera del salón.')});
object(games,'salon-observa','city-game',25,16,{solid:true,opts:{variant:2},...label('Tablero del estuario','Tres boyas dibujadas a mano: alinea sus luces para pasar la ronda.')});
for(const [x,y] of [[9,11],[13,11],[17,11],[23,11],[27,11],[31,11]])object(games,'luz-'+x,'city-lamp',x,y);
object(games,'salon-retiro','city-cabinet',30,18,{solid:true,opts:{variant:0}});
object(games,'salon-cabinet','city-cabinet',10,18,{solid:true,opts:{variant:0}});
exit(games,'puerto-albor',20,23,25,10,'Volver a la Calle del Faro');
const gallery=baseRoom('albor-gallery','Galería de las Mareas');
box(gallery,'stone',8,13,24,7);
object(gallery,'albor-mural','city-mural',20,11);
object(gallery,'albor-vitrina','city-display',20,15,{solid:true,action:'city-gallery',label:'Exposición de las Mareas'});
object(gallery,'albor-mapa','city-display',12,14,{solid:true,opts:{variant:1},...label('Mapa de la primera dársena','La dársena que ahora contiene la plaza se excavó cuando Puerto Albor aún no tenía tren.')});
object(gallery,'albor-ceramica','city-display',27,14,{solid:true,opts:{variant:2},...label('Cerámica azul de la ribera','Las vetas de cobalto cambian de color al recorrer la galería. Está hecha con arcillas de la sierra.')});
for(const [x,y] of [[9,11],[13,11],[17,11],[23,11],[27,11],[31,11]])object(gallery,'pieza-'+x,'city-picture',x,y,{opts:{variant:x%3}});
exit(gallery,'puerto-albor',20,23,13,8,'Volver a la Plaza de los Catavientos');
const market=baseRoom('albor-market','Mercado del Estuario');
box(market,'stone',8,12,24,8);
object(market,'albor-despensa','city-shelves',20,11);
object(market,'albor-cestos','city-shelves',10,11,{opts:{variant:1}});
object(market,'albor-fardos','city-shelves',30,11,{opts:{variant:2}});
object(market,'albor-puesto','city-stall',20,15,{solid:true,action:'city-market',label:'Mostrador de especialidades'});
object(market,'albor-fruta','city-stall',12,15,{solid:true,opts:{variant:1},...label('Almáciga del Estuario','Las mejores semillas viajan en bolsitas de lino numeradas.')});
object(market,'albor-tejido','city-stall',28,15,{solid:true,opts:{variant:2},...label('Cestos de la ribera','La cestería de aquí alterna hebras de junco lavadas con fibra de lino.')});
for(const [x,y] of [[9,19],[13,19],[27,19],[31,19]])object(market,'puesto-caja-'+x,'city-cabinet',x,y,{solid:true,opts:{variant:1}});
exit(market,'puerto-albor',20,23,30,18,'Volver al Paseo del Estuario');

export const CITY_MAPS=Object.freeze(Object.fromEntries([city,games,gallery,market].map(m=>[m.id,m])));
export const CITY_IDS=Object.freeze(Object.keys(CITY_MAPS));
export const CITY_ARRIVAL=Object.freeze({to:city.id,tx:city.spawn.x,ty:city.spawn.y,label:'Puerto Albor'});

const hash=(x,y,n=0)=>{let a=Math.imul(x+1038,1597334677)^Math.imul(y+1081,3812015801)^Math.imul(n+71,1284865837);a=Math.imul(a^(a>>>13),73244475);return ((a^(a>>>16))>>>0)/4294967296;};
const fill=(g,c,x,y,w,h)=>{if(w>0&&h>0){g.fillStyle=c;g.fillRect(x,y,w,h);}};
function pen(g,x,y){
 const X=Math.round(x/2)*2,Y=Math.round(y/2)*2;
 return (c,a,b,w=1,h=1)=>fill(g,c,X+a*2,Y+b*2,w*2,h*2);
}
function poly(p,c,verts){
 const ys=verts.map(i=>i[1]);
 for(let y=Math.min(...ys);y<Math.max(...ys);y++){
  const k=y+.5,h=[];
  for(let i=0,j=verts.length-1;i<verts.length;j=i++){const [x,v]=verts[j],[u,b]=verts[i];
   if(v<=k&&b>k||b<=k&&v>k)h.push(x+(k-v)*(u-x)/(b-v));
  }
  h.sort((a,b)=>a-b);
  for(let i=0;i+1<h.length;i+=2){const u=Math.round(h[i]),v=Math.round(h[i+1]);p(c,u,y,v-u,1);}
 }
}
function stone(p,x,y,cityPlaza,mode){
 const colors=cityPlaza?['#c6b7a0','#d3c3a9','#dacbb4','#e0d1b6']:['#a8a99d','#b3b0a1','#bcb7a7','#c3bdad'];
 const row=mode==='albor-gallery'?'#d9ccaa':mode==='albor-market'?'#82918a':mode==='albor-arcade'?'#8f797f':'#a59581';
 p(colors[1],0,0,16,16);
 for(let j=0;j<4;j++)for(let i=-1;i<3;i++){
   const off=i*8+(j%2?4:0),a=Math.max(0,off),b=Math.min(16,off+8),c=colors[Math.floor(hash(x*5+i,y*4+j)*4)];
   if(b<=a)continue;
   p(c,a,j*4,b-a,3);p(cityPlaza?'#e7d6b7':'#d0c8b7',a,j*4,Math.min(3,b-a),1);
   if(y%3===0&&i!==1)p(row,b-1,j*4+1,1,2);
 }
 if(cityPlaza&&x%3===0&&y%3===0){p('#a6aa95',6,6,4,1);p('#abb29c',7,7,2,2);p('#a6aa95',6,9,4,1);}
}
function innerLight(g,mode){
 if(mode==='puerto-albor')return;
 const pal=mode==='albor-arcade'?['#493c56','#a77f77','#d6ae81']:mode==='albor-gallery'?['#508079','#99ad8b','#e2c89d']:['#776458','#aa8c6d','#dfba83'];
 for(let x=6;x<34;x++)for(let y=7;y<=11;y++){
  const p=pen(g,x*32,y*32);
  if(y===7){p(pal[1],0,1,16,2);p(pal[2],0,3,16,1);}
  if(y===10){p(pal[0],0,12,16,2);p(pal[1],0,12,11,1);}
  if(y===11){p('#302e3a34',0,0,16,6);}
 }
}
/** Statically paint the complete chunk. Return false for all other worlds. */
export function drawCityGround(g,land,mapId,opts={}){
 if(!Object.hasOwn(CITY_MAPS,mapId))return false;
 const exterior=mapId==='puerto-albor',natural=exterior?groundBeneath(land):land;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const p=pen(g,x*32,y*32),k=natural(x,y),plaza=x>=12&&x<27&&y>=10&&y<22;
  if(k==='void'){p('#354453',0,0,16,16);continue;}
  if(k==='stone')stone(p,x,y,plaza||!exterior,mapId);
  else if(k==='water'){
    const c=['#50828a','#53878c','#568a8c'][Math.floor(hash(x,y,9)*3)];
    p(c,0,0,16,16);
    for(let i=0;i<5;i++){
      const X=Math.floor(hash(x,y,i*2+10)*11),Y=Math.floor(hash(x,y,i*2+11)*16);
      p(i%2?'#679a97':'#77a4a0',X,Y,2+Math.floor(hash(x,y,i+39)*4),1);
    }
  }else if(k==='bridge'||k==='woodFloor'){
    const rr=k==='bridge'?['#856956','#9d7e63','#a98b6f']:['#9b795f','#aa886c','#b59575'];
    p(rr[0],0,0,16,16);
    for(let z=0;z<4;z++){const c=rr[Math.floor(hash(x,y,z+22)*3)];p(c,0,z*4,16,3);p(k==='bridge'?'#c5a27c':'#d2ac7e',1,z*4,10,1);}
    if(k==='bridge'){p('#b0a48d',0,0,2,16);p('#71645d',0,3,1,12);}
  }else if(k==='path'){
    if(exterior&&y>=27){p('#9d9586',0,0,16,16);p('#c3b4a0',0,3,16,9);p('#837f77',0,5,16,1);p('#6f6b66',0,11,16,1);for(let z=2;z<16;z+=7){p('#765d50',z,4,2,9);p('#a29784',z,4,1,6);}}
    else if(exterior){
     p('#c7af92',0,0,16,16);
     for(let i=0;i<8;i++){
      const a=Math.floor(hash(x*7+i,y,61)*14),b=Math.floor(hash(x,y*7+i,62)*15);
      p(i%3?'#d4ba97':'#bca689',a,b,1+i%3,1);
     }
    }else{
     p(mapId==='albor-arcade'?'#755d70':'#c3ab8d',0,0,16,16);
     p('#8c6f7d',0,3,16,1);p('#947184',0,12,16,1);p('#d8b485',4+(x%2)*5,6,4,1);
    }
  }else if(k==='grass'){
    p('#7d9273',0,0,16,16);
    for(let z=0;z<4;z++){const a=1+Math.floor(hash(x,y,z+4)*12),b=1+Math.floor(hash(x+z,y,z+12)*12);p('#a0aa7e',a,b,2,1);p('#687e6f',a+1,b+1,1,1);}
  }else{
    p(exterior?'#5e6a71':'#6d7376',0,0,16,16);p(exterior?'#898e8b':'#9a8b7b',0,1,16,2);p('#7f8282',0,10,16,1);p('#555b65',0,15,16,1);
  }
 }
 if(exterior){
   paintPaving(g,land,mapId,opts.season);
   const b=pen(g,0,0);
   for(let x=33*16;x<35*16;x+=5){
     b('#4f6269',x,6*16,1,2);b('#bbad8d',x+1,6*16,2,1);
   }
   for(let y=3*16;y<27*16;y++)if(y%16===3||y%16===11){
     b('#46575b',34*16+14,y,2,7);b('#d5b78d',34*16+14,y,2,1);
   }
 }else innerLight(g,mapId);
 return true;
}
const facades={
 'city-station':{wall:'#c0bba4',lit:'#e5d7af',line:'#858c84',roof:'#59747c',trim:'#ae8d69',window:'#587584',w:7,h:43,type:0},
 'city-gallery-building':{wall:'#d7c6a9',lit:'#efdeb6',line:'#a39480',roof:'#638677',trim:'#a68168',window:'#517879',w:5,h:50,type:1},
 'city-exchange':{wall:'#c4bca3',lit:'#efdbab',line:'#9b9282',roof:'#6e7c84',trim:'#ac8f72',window:'#536e78',w:7,h:54,type:2},
 'city-arcade-building':{wall:'#c5a5a2',lit:'#e1bab0',line:'#a38188',roof:'#7b5f74',trim:'#a46f6a',window:'#584e69',w:5,h:45,type:3},
 'city-market-building':{wall:'#d8ba91',lit:'#ebcca0',line:'#9a8b76',roof:'#829276',trim:'#ac7c58',window:'#52716d',w:5,h:39,type:4},
 'city-workshop':{wall:'#c6ab91',lit:'#e9c297',line:'#b29480',roof:'#9b796f',trim:'#9a735c',window:'#597579',w:3,h:35,type:5},
};
function portico(p,left,right,top,bottom,c){
 const c0=c.window;
 p(P.ink,left-2,top-5,right-left+4,bottom-top+6);
 p(c.line,left-1,top-4,right-left+2,3);
 p(c.lit,left,top-4,right-left,1);
 p(c.trim,left,top-1,right-left+1,bottom-top+2);
 p(c0,left+2,top,right-left-3,bottom-top-1);
 p('#8ba496',left+3,top+2,right-left-5,1);
 p(c.line,Math.round((left+right)/2),top,1,bottom-top-1);
 p(c.lit,left+1,bottom,right-left-1,1);
}
function rooftile(p,L,R,top,c){
 for(let y=1;y<11;y+=3){
  const inset=Math.max(0,7-Math.floor((y+2)*.71)),u=L+inset,v=R-inset;
  p(y%2===0?c.line:c.roof,u,top+y,v-u,2);
  p('#c8b49b55',u+1,top+y,v-u-2,1);
  for(let x=u+((y%4)+1);x<v-2;x+=4) p('#35424b4d',x,top+y+1,1,1);
 }
}
function facade(p,k,o){
 const c=facades[k],width=Math.min(c.w,Math.max(3,o.w||c.w))*16-8;
 const L=-Math.floor(width/2),R=Math.ceil(width/2),H=c.h,T=-H,B=-2;
 poly(p,P.shadow,[[L-3,B-1],[R+3,B-1],[R+5,4],[R-1,7],[L,6],[L-6,4]]);
 poly(p,P.ink,[[L-1,B],[L-1,T+14],[L+7,T],[R-8,T],[R+2,T+13],[R+2,B+1]]);
 poly(p,c.wall,[[L,B],[L,T+15],[R,T+15],[R,B],[R-2,B+1],[L+2,B+1]]);
 p('#827970',L,T+17,width,2);p(c.lit,L,T+18,width,1);
 p(c.line,L,B-2,width,2);p(c.lit,L+2,B-5,width-4,2);
 poly(p,c.roof,[[L-2,T+14],[L+7,T+1],[R-8,T+1],[R+2,T+14],[R-1,T+17],[L+1,T+17]]);
 rooftile(p,L,R,T,c);
 p(c.lit,L+6,T+1,width-14,1);p('#e0bca3',L+1,T+15,width-2,1);
 // Surface brick hints and large connected window groups.
 for(let i=0;i<13;i++){
  const x=L+2+Math.floor(hash(i,40,c.type)*Math.max(3,width-9));
  const y=T+18+Math.floor(hash(i,51,c.type)*(H-23));
  p(i%3?'#92867470':'#f6dab7ad',x,y,i%3+2,1);
 }
 const doorway=c.type===2?25:c.type===4?20:c.type===0?23:15;
 const E=Math.floor(doorway/2);
 for(let x=L+9;x<R-7;x+=12){
   if(x>-E-4&&x<E+2)continue;
   portico(p,x-3,x+4,T+25+(c.type===0?1:0),B-8,c);
   p(c.line,x-4,B-8,11,1);p(c.lit,x-3,B-9,9,1);
 }
 portico(p,-E,E,T+25,B,c);
 p(c.trim,-E,T+24,doorway,2);p(c.lit,-E,T+23,doorway,1);p(c.line,-E-1,B+1,doorway+2,1);
 p(c0(c),-4,B-11,4,1);p(c.lit,2,B-9,1,2);
 if(c.type===0){
   p(c.lit,-10,T+6,21,10);p(c.trim,-9,T+7,19,8);p(P.navy,-8,T+8,17,6);
   p(P.sun,-2,T+8,5,6);p(P.ink,0,T+10,1,3);p(P.ink,0,T+12,2,1);
   p(c.roof,L-3,T+25,8,2);p(c.roof,R-5,T+25,8,2);
   p(c.trim,L-3,T+27,1,H-28);p(c.trim,R+2,T+27,1,H-28);
 }else if(c.type===1){
   poly(p,c.trim,[[-18,T+19],[0,T+9],[18,T+19],[17,T+23],[-16,T+23]]);
   poly(p,c.lit,[[-15,T+19],[0,T+10],[15,T+19],[14,T+21],[-14,T+21]]);
   p(c.roof,-3,T+16,7,3);p(c.wall,-6,T+18,12,1);
   for(const x of [-15,-10,11,16]){p(c.lit,x,T+24,2,H-27);p(c.line,x+2,T+25,1,H-28);}
 }else if(c.type===2){
   poly(p,P.ink,[[-11,T+8],[-9,T-1],[0,T-5],[10,T-1],[12,T+8],[7,T+13],[-8,T+13]]);
   poly(p,c.roof,[[-9,T+8],[-8,T],[0,T-4],[8,T],[10,T+7],[7,T+11],[-7,T+11]]);
   p(c.lit,-4,T+2,9,6);p(c.trim,0,T+3,1,4);p(P.teal,-6,T+8,13,2);
   for(const x of [-24,-17,-10,10,17,24]){p(c.line,x+2,T+21,2,H-23);p(c.lit,x,T+21,2,H-23);}
 }else if(c.type===3){
   p(c.trim,-14,T+12,29,9);p('#be897a',-13,T+13,27,6);p('#59495b',-11,T+14,23,4);
   for(const [j,Y] of [[-8,15],[-4,16],[0,14],[4,16],[8,15]]){p('#e7c68b',j,T+Y,2,2);}
   p('#db9987',-18,T+29,37,2);p('#eec7a1',-17,T+28,35,1);
   p('#b58d83',L+2,B-9,7,1);p('#b58d83',R-9,B-9,7,1);
 }else if(c.type===4){
   p(c.line,L+2,T+20,width-4,2);
   for(let j=L+2;j<R-2;j+=5){const col=(j-L)%10===2?'#a56e62':'#6d8978';p(col,j,T+21,5,4);p(j%2?'#d7b285':'#adb18b',j,T+21,4,1);}
   p(c.trim,L+5,T+26,1,H-30);p(c.trim,R-6,T+26,1,H-30);
   p('#bd9c74',L+3,B-6,8,4);p('#baa47b',R-12,B-5,8,3);
 }else if(c.type===5){
   p('#7d7771',L+4,T-3,6,9);p('#ad907e',L+4,T-4,7,2);p('#c1a28c',L+3,T-4,2,1);
   p(c.trim,-8,T+18,17,5);p(c.lit,-7,T+19,15,2);p(c.line,-6,T+19,2,1);p(P.teal,1,T+19,5,1);
 }
}
const c0=()=> '#b9bb9d';
function gear(p,k,o){
 const v=o.variant|0,time=Number.isFinite(o.time)?o.time:0;
 if(k==='city-planter'){
   p(P.shadow,-7,0,15,3);p(P.ink,-7,-5,15,6);p('#a88874',-6,-4,13,4);p('#cfb58b',-5,-2,11,2);
   poly(p,'#55746a',[[-6,-4],[-5,-8],[-1,-13],[3,-12],[7,-8],[6,-4]]);
   poly(p,'#849b78',[[-5,-5],[-4,-9],[0,-12],[4,-10],[5,-7],[2,-5]]);
   p('#acac7e',-1,-9,4,1);p('#bd9c81',2,-11,2,2);p('#e2aa87',-4,-6,2,1);p('#d99e83',4,-6,2,1);
 }else if(k==='city-seat'){
   p(P.shadow,-13,0,27,3);
   for(const x of [-10,9]){p(P.ink,x,-12,2,13);p(P.steel,x+1,-10,1,7);p(P.navy,x-1,-1,4,2);}
   p(P.ink,-12,-12,25,5);p(P.rust,-11,-12,23,2);p(P.gold,-10,-12,21,1);p(P.rust,-11,-9,23,2);
   p(P.ink,-13,-5,27,4);p('#956c58',-12,-6,25,3);p('#d3ae7d',-12,-6,24,1);
   p(P.navy,-12,-8,3,3);p(P.navy,10,-8,3,3);p(P.steel,-12,-8,2,1);p(P.steel,10,-8,2,1);
 }else if(k==='city-banner'){
   p(P.shadow,-3,0,7,2);p(P.ink,-3,-18,2,18);
   p(P.gold,-3,-20,11,2);p(v===0?P.plum:v===1?P.teal:P.copper,-1,-18,8,8);
   p('#cda88a',0,-16,5,1);p('#ecd6a5',1,-15,2,4);p(P.sun,4,-12,1,1);
 }else if(k==='city-lamp'){
   p(P.shadow,-3,0,7,2);p(P.ink,-1,-15,2,16);p('#768a89',-1,-11,1,7);
   const on=o.map==='albor-arcade'||o.minute>=1100||o.minute<365;
   p(P.navy,-2,-18,4,5);p(on?'#e1ae6e':'#8e9e89',-1,-17,2,4);p(on?'#fff1ba':'#b0b6a0',0,-17,1,3);
   p(P.ink,-3,-19,6,1);p(P.gold,-2,-20,4,1);
   if(time&&o.minute>=1120)p('#e3b4786e',-3,-17,6,4);
 }else if(k==='city-fountain'){
   poly(p,P.shadow,[[-24,-4],[-18,-16],[18,-16],[24,-4],[20,4],[-18,4]]);
   poly(p,'#889894',[[-23,-4],[-17,-16],[17,-16],[23,-4],[19,2],[-18,2]]);
   poly(p,'#4e817f',[[-18,-4],[-12,-14],[12,-14],[18,-4],[14,0],[-14,0]]);
   p('#adc5aa',-14,-12,28,1);p('#a3bfaa',-9,-6,18,1);p('#c1bc9e',-16,1,32,1);
   p(P.slate,-3,-26,6,22);p('#c3b28e',-3,-27,6,2);p('#93a99a',-7,-25,14,2);
   const shift=time?Math.floor(time/350)%3:0;
   p('#c7e0b7',0,-15,1,8-shift);p('#a3c4ad',-3,-12+shift,1,5);p('#b9d1b4',4,-11-shift,1,4);p('#b1d0b2',-6+shift,-3,4,1);
 }else if(k==='city-lookout'||k==='city-threshold'){
   p(P.shadow,-6,1,14,2);
   p(P.ink,-8,-6,2,7);p(P.ink,7,-6,2,7);p(P.copper,-8,-8,17,3);p('#d8b287',-7,-8,15,1);
   p('#b69982',-5,-4,11,2);p('#dbc19b',-4,-1,9,1);
 }else if(k==='city-ticket'){
   p(P.shadow,-8,0,17,3);p(P.ink,-7,-10,15,11);p(P.navy,-6,-10,13,10);
   p(P.copper,-8,-11,17,3);p(P.chalk,-6,-8,5,4);p('#d99d72',-4,-7,2,1);
   p(P.gold,2,-6,4,2);p('#a96f54',3,-7,2,1);p('#394452',-5,-1,13,1);
 }else if(k==='city-train'){
   for(let car=-1;car<=1;car++){
     const x=car*31,main=car===1?'#805a63':'#577583';
     poly(p,P.ink,[[x-15,-4],[x-15,-12],[x-11,-16],[x+10,-16],[x+15,-12],[x+15,-4],[x+13,1],[x-13,1]]);
     p(main,x-14,-12,28,8);p('#9d9e91',x-11,-15,22,2);p('#d8bea0',x-13,-8,26,1);
     for(const z of [-8,-1,6]){p('#344e63',x+z,-11,5,4);p('#8da69f',x+z,-11,4,1);}
     for(const z of [-10,8]){p(P.ink,x+z,0,4,3);p(P.steel,x+z+1,1,2,1);}
   }
 }else if(k==='city-stage'){
   poly(p,'#41374b',[[ -42,1],[-42,-15],[-38,-19],[37,-19],[42,-14],[42,1]]);
   p('#6b5064',-40,-17,80,15);p('#966b72',-38,-15,76,11);
   p('#d1a588',-38,-16,75,1);p('#6b4c61',-36,-5,72,3);p('#45394b',-35,-3,70,2);
   p('#473e58',-17,-14,34,11);p('#8b7584',-15,-13,30,9);
   p('#50475e',-14,-12,28,8);p('#b3958c',-12,-11,24,1);
   for(const [a,c] of [[-8,'#a8b591'],[-2,'#e3ac87'],[4,'#cfc184']]){
     p(c,a,-9,4,4);p(P.sun,a+1,-9,1,1);
   }
   for(const b of [-39,-36,-33,32,35,38]){p('#bf8b8b',b,-14,1,9);p('#674d63',b+1,-13,1,8);}
   p('#d2a287',-29,-11,3,2);p('#e2aa87',26,-11,3,2);
 }else if(k==='city-mural'){
   p('#4a5b61',-37,-16,74,16);p('#a88874',-36,-15,72,14);p('#d8bf93',-35,-14,70,12);
   p('#9ba9a1',-33,-13,66,8);p('#7e9d99',-33,-7,66,5);
   poly(p,'#617e80',[[-31,-8],[-22,-11],[-20,-9],[-11,-12],[-5,-8],[4,-10],[11,-8],[20,-10],[28,-7],[28,-5],[-31,-5]]);
   poly(p,'#c9b698',[[-10,-5],[-9,-10],[-5,-9],[-1,-5]]);
   poly(p,'#dbc5a0',[[3,-5],[4,-11],[8,-9],[11,-5]]);
   p('#587885',-12,-5,15,2);p('#587885',2,-5,12,2);
   p('#bfba99',19,-12,3,2);p('#c3b691',20,-13,2,1);p('#b8ba9e',24,-6,9,1);p('#dec8a1',-34,-14,68,1);
 }else if(k==='city-shelves'){
   const B=v?24:48;
   p('#594941',-B/2,-13,B,14);p('#957560',-B/2+1,-12,B-2,12);
   p('#bd9c75',-B/2,-14,B,2);p('#b89a72',-B/2,-8,B,1);p('#b89a72',-B/2,-2,B,1);
   for(let j=0;j<B-4;j+=4){
    const c=['#8c997a','#b48b75','#a6a47e','#c29a72'][j%9%4];
    p(c,-B/2+2+j,-12,3,4);p('#dcc39a',-B/2+2+j,-12,2,1);
    p(j%3===0?'#687c74':'#b29174',-B/2+3+j,-6,2,4);
   }
 }else if(k==='city-game'){
   p(P.shadow,-10,1,21,3);p(P.ink,-9,-11,19,13);p(v===1?'#446760':v===2?'#715d72':'#8c6269',-8,-10,17,12);
   p(P.copper,-11,-13,22,9);p(P.chalk,-10,-13,20,1);p('#65495d',-9,-11,18,5);
   for(const [a,c] of [[-6,'#a8b591'],[-1,'#e3ac87'],[4,'#cfc184']]){p(c,a,-10,3,3);p(P.sun,a+1,-9,1,1);}
   p('#d0a180',-10,-6,19,1);p('#4c5369',-8,-3,17,1);p(P.gold,-3,-1,7,1);
 }else if(k==='city-display'){
   p(P.shadow,-11,0,23,4);p(P.ink,-10,-8,21,10);p('#a49a83',-9,-7,19,9);
   poly(p,'#759390',[[-9,-7],[-7,-13],[7,-13],[10,-7],[7,-5],[-6,-5]]);
   p('#c8c1a3',-6,-12,12,1);p('#b8c5ac',-7,-10,2,1);
   p(v===1?'#dfc99e':v===2?'#66918c':'#b48975',-4,-10,8,4);p('#e7cf9f',-4,-10,5,1);
   p('#626761',-8,-3,17,1);
 }else if(k==='city-picture'){
   p(P.ink,-8,-18,17,12);p(P.copper,-7,-17,15,10);p('#ebcd9d',-6,-16,13,8);
   poly(p,v===0?'#d3a28a':v===1?'#77928e':'#8b9275',[[-6,-12],[-3,-15],[0,-12],[3,-14],[5,-12],[5,-9],[-6,-9]]);
 }else if(k==='city-stall'){
   p(P.shadow,-13,0,27,4);p(P.ink,-12,-10,25,11);p('#9c785c',-11,-7,23,8);
   p('#c89f71',-13,-9,27,4);p('#e3be8a',-12,-9,25,1);
   for(let i=0;i<5;i++){p(v===1?'#889173':v===2?'#b38969':'#b17f73',-11+i*5,-12,3,3);p('#d8be8d',-10+i*5,-12,1,1);}
   p(P.ink,-8,-3,4,1);p(P.ink,5,-3,4,1);p('#d3b27e',-3,-3,7,1);
 }else if(k==='city-cabinet'){
   p(P.shadow,-8,0,16,2);p(P.ink,-7,-12,14,13);p(v===1?'#a58263':'#687f78',-6,-11,12,12);
   p('#c5a47b',-7,-12,14,2);p('#bea282',-5,-5,10,1);p('#cab28e',-2,-3,4,1);
 }else return false;
 return true;
}
export function drawCityDetail(g,kind,x,y,o={}){
 if(typeof kind!=='string'||!kind.startsWith('city-'))return false;
 const p=pen(g,x+16,y+25);
 if(Object.hasOwn(facades,kind)){facade(p,kind,o);return true;}
 return gear(p,kind,o);
}
