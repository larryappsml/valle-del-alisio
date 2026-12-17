import {residents,returning} from './valley-life.mjs';
import {canWalk} from './map.mjs';
import {PLAZA_STOPS,PLAZA_SPOTS} from './villa-plaza.mjs';
/** Outdoor residents of the expanded valley. Stable local coordinates. */
const local=(id,x,y,label)=>Object.freeze({id,npc:id,kind:'npc',x,y,label,action:'talk',solid:false});
export const ROUTE_RESIDENTS=Object.freeze({
 'orchard-road':local('mateo',24,16,'Mateo'),
 beach:local('ines',15,24,'Inés')
});
export function installRouteResidents(maps){
 for(const n of residents){
  if(returning.has(n.id))continue;
  const district=maps[n.location];
  if(!district||district.objects.some(o=>o.npc===n.id))continue;
  const p=space(district,n.x,n.y);
  district.objects.push({...local(n.id,p.x,p.y,n.name),resident:true});
 }
 for(const [map,actor] of Object.entries(ROUTE_RESIDENTS)){
  const district=maps[map];
  if(district&&!district.objects.some(o=>o.id===actor.id))district.objects.push({...actor});
 }
}
import {extras,districtObject} from './districts.mjs';
import {profiles,chapter} from './valley-life.mjs';
function space(m,x,y,valid=()=>true){
 for(let d=0;d<40;d++)for(let v=y-d;v<=y+d;v++)for(let u=x-d;u<=x+d;u++){
  if(Math.abs(x-u)+Math.abs(y-v)!==d||u<2||v<2||u>37||v>27)continue;
  if(canWalk(m,u,v)&&!m.objects.some(o=>o.x===u&&o.y===v)&&valid(u,v))return {x:u,y:v};
 }
 throw Error('Sin espacio en '+m.id);
}
export function installSites(maps){
 for(const [id,locations] of Object.entries(extras)){
  const m=maps[id];
  for(const [type,x,y,label] of locations){
   const object=districtObject(id,type,x,y,label);
   const p=space(m,x,y,(u,v)=>{
    const free=(i,j)=>canWalk(m,i,j)&&!m.objects.some(o=>o.x===i&&o.y===j||o.backX===i&&o.backY===j)
      &&!(id==='farm'&&i>=6&&i<=21&&j>=10&&j<=24);
    if(!free(u,v)||!free(u,v+1))return false;
    if(!object.hitbox)return true;
    for(let i=u-1;i<=u+1;i++)for(let j=v-1;j<=v;j++)
     if(!free(i,j)||['path','bridge','stair','slope'].includes(m.tiles[j][i]))return false;
    return true;
   });
   m.objects.push(districtObject(id,type,p.x,p.y,label));
  }
 }
}
export function marketDay(s){return [7,14,21,28].includes(s.seasonDay)}
const stop=(location,x,y,routine)=>Object.freeze({location,x,y,routine});
const venues=Object.freeze({
 plaza:stop('town',...PLAZA_STOPS.plaza,'En la plaza'),
 mercado:stop('town',...PLAZA_STOPS.mercado,'En el mercado'),
 barrio:stop('villa-alta',21,22,'Paseando por el Barrio Alto'),
 lavadero:stop('villa-alta',25,23,'Junto al lavadero'),
 rancho:stop('ranch',24,19,'Cerca del establo'),
 vinos:stop('ranch',11,11,'En el camino de las viñas'),
 huertos:stop('orchard-road',22,18,'En los huertos comunes'),
 refugio:stop('ridge',9,22,'Junto al refugio'),
 cornisa:stop('ridge',23,14,'En el sendero de la cantera'),
 collado:stop('pine-pass',26,15,'En el teleférico del collado'),
 anden:stop('station',21,16,'En el andén'),
 termas:stop('station',29,10,'En las termas'),
 hospederia:stop('station',11,10,'Junto a la hospedería'),
 junco:stop('river',9,17,'Observando los humedales'),
 lago:stop('lake',10,25,'En la orilla del lago'),
 isla:stop('lake',22,17,'Junto al templete del Mirto'),
 lonja:stop('port',13,17,'En la lonja'),
 muelle:stop('port',14,22,'En el muelle'),
 puerto:stop('port',23,14,'En el paseo del puerto'),
 faro:stop('port',6,16,'En el faro'),
 ruinas:stop('ruins',20,12,'Recorriendo las ruinas'),
 torre:stop('ruins',30,22,'Cerca de la torre'),
 pinar:stop('festival',11,15,'En el campamento'),
});
// A destination is an intentional visit, not a random offset from the workplace.
// Omitted residents stay near their homes or join the same public events.
const routes=Object.freeze({
 adrian:['mercado','barrio'],clara:['plaza','ruinas'],mateo:['mercado','cornisa'],
 lucia:['plaza','vinos'],bruno:['mercado','puerto'],vera:['mercado','lavadero'],
 gabriel:['plaza','termas'],ines:['mercado','lonja'],hugo:['mercado','barrio'],
 nora:['lavadero','isla'],samuel:['barrio','mercado'],alba:['lavadero','junco'],
 elisa:['lavadero','isla'],nicolas:['barrio','huertos'],celia:['lavadero','puerto'],
 marina:['rancho','vinos'],dario:['rancho','huertos'],leonardo:['vinos','mercado'],
 olivia:['vinos','huertos'],hector:['huertos','vinos'],valentina:['vinos','huertos'],
 tomas:['huertos','rancho'],ulises:['cornisa','ruinas'],aitana:['refugio','collado'],
 erik:['cornisa','anden'],gael:['collado','refugio'],esteban:['anden','hospederia'],
 amalia:['termas','hospederia'],iris:['hospederia','anden'],elias:['lago','muelle'],
 lia:['isla','junco'],ismael:['junco','lago'],rodrigo:['lonja','muelle'],
 mia:['lonja','puerto'],baltasar:['faro','muelle'],alex:['muelle','lago'],
 candela:['lonja','mercado'],noa:['puerto','mercado'],felix:['faro','muelle'],
 silvana:['ruinas','junco'],leandro:['ruinas','plaza'],abril:['pinar','junco'],
 sira:['torre','isla'],bruna:['junco','huertos'],
});
const gathering=new Set(['adrian','lucia','bruno','vera','marina','dario','leonardo','olivia','hector','valentina','tomas','noa','candela','abril']);
const shelter=Object.freeze({station:'hospederia',ridge:'refugio','pine-pass':'collado',port:'lonja',festival:'pinar'});
function open(s,loc){
 return !(['port','beach'].includes(loc)&&!s.bridge||loc==='umbria'&&!s.umbriaOpen);
}
const atHome=n=>({...n,routine:'En su zona habitual'});
export function destination(s,n){
 const home=atHome(n),[midday,outing]=routes[n.id]||[];
 const stopAt=key=>{
  if(!venues[key]||!open(s,venues[key].location))return home;
  const spots=PLAZA_SPOTS[key];if(!spots)return venues[key];
  const [x,y]=spots[n.index%spots.length];return {...venues[key],x,y};
 };
 if(s.rain)return shelter[n.location]?stopAt(shelter[n.location]):{...home,routine:'Cerca de su puerta por la lluvia'};
 const t=s.minute,day=s.day||1,week=(day-1)%7;
 if(marketDay(s)&&t>=960&&t<1200&&(gathering.has(n.id)?n.index%2===day%2:n.index%5===day%5))
  return stop('festival',22+n.index%12,14+n.index%6,'En la verbena');
 if(n.id==='rodrigo'&&t>=420&&t<690)return stopAt('muelle');
 if(n.id==='baltasar'&&t>=1080)return stopAt('faro');
 if(n.id==='sira'&&t>=1110)return stopAt('torre');
 if(n.id==='esteban'&&[480,780,1080].some(at=>Math.abs(t-at)<=20))return stopAt('anden');
 if(t>=720&&t<810)return stopAt(midday);
 if(t>=870&&t<1010){
  if(week%2===n.index%2||s.season==='summer'&&n.location==='lake')return stopAt(outing);
 }
 const friend=profiles[n.friend];
 if(friend&&t>=1020&&t<1110&&open(s,friend.location)&&chapter(s,friend)>0&&(n.index+day)%2===0)
  return {...friend,routine:'Visitando a '+friend.name};
 return home;
}
const shiftCache=new WeakMap();
export function setShifts(s,maps){
 const placements=[];
 for(const n of residents){
  if(returning.has(n.id)&&!secondShift(s,n.id))continue;
  const target=destination(s,n);
  placements.push([n,target]);
 }
 const signature=JSON.stringify(placements.map(([n,d])=>[n.id,d.location,d.x,d.y,d.routine]));
 if(shiftCache.get(maps)===signature)return;
 for(const m of Object.values(maps))m.objects=m.objects.filter(o=>!o.resident);
 for(const [n,target] of placements){
  const m=maps[target.location]||maps[n.location];
  if(!m)continue;
  const p=space(m,target.x,target.y);
  m.objects.push({...local(n.id,p.x,p.y,n.name),resident:true,routine:target.routine});
 }
 shiftCache.set(maps,signature);
}
export function secondShift(s,id){
 return returning.has(id)&&s.minute>=480&&s.minute<1080;
}
