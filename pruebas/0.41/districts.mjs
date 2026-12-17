import {carveCandil,carveMirto} from './atlas-water-layout.mjs';
// All locations use local coordinates, including saved games.
export const sites = {
 station: ['Estación y termas', [
  ['spa',28,6,'Termas de la Cal'],['inn',9,7,'Hospedería'],['clock',17,13,'Reloj del andén'],
  ['vendor',26,15,'Máquina de bebidas'],['bench',10,16,'Banco del andén'],['board',15,14,'Salidas y encargos'],
  ['shopfront',33,15,'Equipajes'],['bell',16,8,'Campana del expreso']]],
 lake: ['Lago del Mirto', [
  ['gazebo',20,14,'Templete de los vientos'],['statue',18,16,'La barquera'],['flower',23,13,'Mirto de la isla'],
  ['boat',12,24,'Club náutico'],['inn',7,23,'Casa del remo'],['scope',33,10,'Observatorio de Lía'],
  ['bench',12,5,'Banco de los nenúfares'],['inn',27,5,'Estación biológica']]],
 ranch: ['Aldea de las Viñas', [
  ['mill',30,7,'Molino de Leonardo'],['inn',7,8,'Bodega de Olivia'],['press',12,10,'Prensa del viñedo'],
  ['barn',29,21,'Establo de Darío'],['cow',34,23,'Canela'],['horse',25,24,'Lucero'],
  ['hive',9,22,'Colmenar de Valentina'],['shopfront',15,20,'Cooperativa'],['well',23,11,'Pozo de riego'],
  ['inn',6,16,'Casa del rancho'],['vine',16,8,'Uva de sol'],['vine',20,8,'Uva de sombra']]],
 port: ['Puerto del Candil', [
  ['lighthouse',5,15,'Faro del Candil'],['shopfront',12,9,'Lonja'],['inn',20,8,'Casa de comidas'],
  ['barn',30,9,'Astillero'],['boat',24,19,'Barca de Álex'],['barrel',15,17,'Barril de redes'],
  ['inn',6,7,'Casa del buzo'],['export',33,16,'Oficina de exportación'],['scope',8,18,'Catalejo del farero']]],
 ruins: ['Ruinas de la Brisa', [
  ['arch',19,10,'Arco de los alisios'],['sun',13,14,'Sello del sol'],['wave',20,16,'Sello del agua'],
  ['moon',27,14,'Sello lunar'],['cave',32,6,'Gruta de los cristales'],['inn',8,21,'Herbolario'],
  ['tower',31,23,'Torre de Sira'],['scope',28,24,'Telescopio'],['mushroom',11,8,'Setas de pinar']]],
 festival: ['Campamento y verbena', [
  ['tent',7,10,'Tienda de Abril'],['fire',12,14,'Fogata'],['book',8,16,'Recetario de ruta'],
  ['stage',28,9,'Escenario de las estaciones'],['music',25,12,'Guitarra'],['race',28,19,'Concurso de cosecha'],
  ['bench',22,17,'Grada'],['bench',32,17,'Grada'],['swing',17,23,'Columpio'],['board',20,9,'Programa de fiestas'],['forestGate',38,15,'Paso de la Umbría']]]
};
export const extras = {
 farm:[['glass',29,10,'Invernadero'],['barn',35,7,'Establo'],['scarecrow',5,13,'Espantapájaros'],['mail',11,10,'Correo de la finca'],['cart',24,10,'Carretilla']],
 town:[['board',27,11,'Tablón municipal'],['bin',33,18,'Papelera'],['window',36,11,'Escaparate'],['lamp',29,17,'Farola de la plaza'],['swing',9,24,'Columpios'],['music',19,17,'Bandurria']],
 'villa-alta':[['book',17,22,'Archivo familiar'],['painting',23,22,'Óleo de Nora'],['bell',22,8,'Campana del barrio'],['well',12,23,'Pozo de la Cal'],['inn',32,23,'Escuela'],['shopfront',5,22,'Taller de costura']],
 ridge:[['cable',14,14,'Teleférico de la cumbre'],['tent',8,20,'Refugio de Aitana'],['fossil',22,8,'Estrato de ammonites'],['climb',10,10,'Vía del risco']],
 'pine-pass':[['cable',27,15,'Teleférico del collado'],['scope',13,16,'Mirador'],['tent',18,21,'Campamento minero']],
 'orchard-road':[['hive',24,16,'Colmena de los cítricos'],['vine',10,14,'Parra vieja'],['cart',28,18,'Carretilla']],
 river:[['bird',16,12,'Garza real'],['reedbed',17,22,'Juncal'],['insect',14,23,'Libélula'],['tent',8,19,'Observatorio del carrizal']],
 umbria:[['mushroom',15,18,'Setas de umbría'],['fox',23,20,'Zorro rojo'],['cave',25,14,'Cueva del eco']],
 beach:[['chair',12,16,'Tumbona'],['treasure',15,20,'Arena removida'],['shells',18,15,'Orilla de nácar']]
};
export function districtObject(map,type,x,y,label){
 const large=['inn','shopfront','glass','barn','stage','tower','lighthouse','tent','spa','gazebo','arch','mill','cave'].includes(type);
 const id=map+'-'+type+'-'+x+'-'+y;
 return {id,x,y,kind:'valley-site',action:'explore',label,type,opts:{type,id},
   // Las casas de región miden cinco casillas de fachada: el muro entero es sólido, no solo la puerta.
   solid:large,hitbox:large?(type==='inn'||type==='shopfront'||type==='barn'&&map!=='farm'?{x:x-2,y:y-1,w:5,h:2}:{x:x-1,y:y-1,w:3,h:2}):undefined};
}
function create(id,[name,places]){
 const tiles=Array.from({length:30},()=>Array(40).fill('grass'));
 const objects=places.map(args=>districtObject(id,...args));
 const m={id,name,tiles,objects,w:40,h:30,spawn:{x:20,y:25},exits:[]};
 const plot=(x,y,w,h,k)=>{for(let v=y;v<y+h;v++)tiles[v].fill(k,x,x+w)};
 const prop=(kind,x,y,opts={})=>objects.push({kind,x,y,opts:{seed:x*61+y*37,...opts}});
 const oval=(x,y,a,b,k)=>{
  for(let j=0;j<30;j++)for(let i=0;i<40;i++)
   if(((i-x)/a)**2+((j-y)/b)**2<1)tiles[j][i]=k;
 };
 oval(6,7,9,10,'darkGrass');oval(34,24,12,8,'darkGrass');
 plot(0,14,40,3,'path');plot(19,0,3,30,'path');
 if(id==='lake'){
  carveMirto(tiles);
  for(const [x,y] of [[5,13],[5,18],[6,20],[9,9],[11,7],[14,6],[17,5],[26,6],[29,7],[32,9],[35,12],[36,18],[35,20],[31,23],[27,25],[22,26],[18,26],[15,25],[13,23],[10,23],[8,22]])prop('reed',x,y);
  for(const [x,y] of [[16,13],[21,11],[22,13],[22,17],[19,12],[18,17],[23,16],[21,12],[8,8],[11,6],[32,7],[35,24],[29,26]])
   prop('flower',x,y,{species:'lavender'});
  for(const [x,y,species] of [[16,14,'cherry'],[23,12,'cherry'],[20,11,'cypress'],[7,10,'cherry'],[29,4,'cypress'],[35,8,'cherry'],[6,22,'cypress'],[34,24,'cherry']])
   prop(species==='cypress'?'pine':'tree',x,y,{species,fruit:false});
  for(const [x,y] of [[17,18],[21,18],[23,17],[17,16],[17,13],[9,21],[30,22],[24,7],[8,12]])prop('rock',x,y);
  objects.push(districtObject('lake','plaque',23,17,'Placa de la isla'));
  objects.push({id:'mirto-northbank',kind:'fishBank',x:10,y:8,opts:{variant:'bare'}});
  objects.push({id:'mirto-landing',kind:'fishDock',x:12,y:23,opts:{facing:'left'}});

 }
 if(id==='station'){
  plot(4,12,32,7,'stone');plot(9,8,2,6,'path');
  oval(28,9,6,3,'stone');oval(28,9,4,2,'water');
  for(let i=0;i<40;i++)prop('estuary-rail',i,20);
  objects.push({kind:'estuary-station',x:20,y:12,solid:true,hitbox:{x:18,y:10,w:5,h:3},action:'city-train',label:'Estación del Alisio'});
  objects.push({kind:'estuary-sign',x:21,y:13,action:'city-train',label:'Tren a Puerto Albor'});
 }
 if(id==='ranch'){
  plot(12,3,12,6,'tilled');plot(22,18,16,9,'grass');
  for(let j=3;j<=7;j+=2)for(let i=12;i<24;i++)prop('crop',i,j,{name:'berry',crop:'berry',stage:3});
  for(let i=22;i<38;i++)if(i!==29)prop('fence',i,26,{dir:'right'});
  for(let i=7;i<=24;i+=3){prop('flower',i,12);prop('bush',i,18)}
  plot(8,10,23,1,'path');plot(28,10,2,10,'path');
 }
 if(id==='port'){
  carveCandil(tiles);plot(19,9,2,6,'path');
  for(const [x,y] of [[7,16],[10,17],[17,16],[26,16],[29,17],[35,16]])prop('harbor-cargo',x,y);
  for(const [x,y] of [[6,22],[14,22],[26,21],[35,21]])prop('valley-site',x,y,{type:'skiff'});
  for(const [x,y] of [[5,21],[14,24],[24,22],[33,21]])prop('fishDock',x,y);
  for(const [x,y] of [[6,12],[15,12],[23,11],[34,12]])prop('village-lamp',x,y);
  objects.push(districtObject('port','bollard',12,20,'Noray de la lonja'));

 }
 if(id==='ruins'){
  oval(20,14,11,7,'stone');oval(20,14,6,4,'grass');
  for(const x of [14,16,23,25])for(const y of [10,19])prop('valley-site',x,y,{type:'column'});
  plot(29,7,2,16,'path');
 }
 if(id==='festival'){
  oval(10,13,6,5,'sand');oval(28,15,9,8,'grass');
  plot(27,10,2,12,'path');plot(10,12,2,7,'path');
  for(let i=19;i<38;i++)prop('valley-site',i,6,{type:'flag'});
 }
 for(let y=0;y<30;y++)for(let x=0;x<40;x++){
  if(!['grass','darkGrass'].includes(tiles[y][x])||objects.some(o=>Math.abs(o.x-x)<2&&Math.abs(o.y-y)<2))continue;
  const n=Math.abs(Math.floor(Math.sin(x*19+y*73+id.length)*100003));
  const edge=x<3||x>36||y<3||y>26;
  if(edge&&n%4===0){
   prop(id==='ruins'||id==='festival'?'pine':'tree',x,y);objects.at(-1).solid=true;
  }else if(n%14===0)prop(n%3?'flower':'bush',x,y);
 }
 return m;
}
export const regions=Object.fromEntries(Object.entries(sites).map(([id,s])=>[id,create(id,s)]));
