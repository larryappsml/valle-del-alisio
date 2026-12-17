// The illustration is a regional overview. The grid view uses exact collision coordinates.
export const stops=[
 ['ridge',8,20,27,11,'Mina Bermeja'],
 ['pine-pass',35,11,27,16,'Teleférico'],
 ['station',50,15,20,15,'Estación'],
 ['station',62,8,31,11,'Balneario'],
 ['farm',81,14,17,9,'Finca'],
 ['villa-alta',20,32,18,25,'Barrio Alto'],
 ['town',25,46,18,12,'Villa de la Sal'],
 ['lake',53,39,20,17,'Isla del Mirto'],
 ['orchard-road',73,48,15,15,'Huertos'],
 ['ranch',90,40,26,15,'Aldea de las Viñas'],
 ['river',43,69,19,15,'Humedales'],
 ['port',13,78,12,12,'Puerto del Candil'],
 ['beach',34,88,13,16,'Cala del Nácar'],
 ['ruins',73,72,20,13,'Ruinas'],
 ['umbria',91,65,20,28,'Umbría'],
 ['festival',64,92,12,15,'Campamento'],
 ['festival',82,91,28,15,'Verbena']
];
export function guide(host,grid,s,go,where=null){
 const picture=document.createElement('div');
 picture.className='valley-picture';
 const img=document.createElement('img');
 img.src='./assets/mapa-editor/atlas-jugable.png';
 img.alt='Valle del Alisio, desde la sierra a la desembocadura';
 picture.append(img);
 if(where){
  const marker=document.createElement('span');
  marker.title='Estás aquí';marker.className='position-pin';
  marker.style.left=100*(where.x+.5)/288+'%';marker.style.top=100*(where.y+.5)/192+'%';
  picture.append(marker);
 }
 const footer=document.createElement('div');
 footer.className='atlas-actions';
 const pick=document.createElement('select');
 pick.setAttribute('aria-label','Destino a pie');
 const walk=document.createElement('button');
 const toggle=document.createElement('button');
 toggle.textContent='Ver senderos';
 walk.textContent='Ir a pie';
 const select=i=>{
  pick.selectedIndex=i;
  for(const [j,pin] of pins.entries())pin.setAttribute('aria-pressed',String(i===j));
  const map=stops[i][0];
  const locked=!s.bridge&&['beach','port'].includes(map)?'Repara el puente':!s.umbriaOpen&&map==='umbria'?'Despeja el tronco':'';
  walk.textContent=locked||'Ir a pie';
  walk.disabled=!!locked;
 };
 const pins=stops.map(([id,x,y,,,name],i)=>{
  const pin=document.createElement('button');
  pin.type='button';pin.title=name;pin.setAttribute('aria-label',name);
  pin.style.left=x+'%';pin.style.top=y+'%';
  pin.className=id===s.location?'here':'';
  pin.onclick=()=>select(i);
  picture.append(pin);
  pick.add(new Option(name,name));
  return pin;
 });
 pick.onchange=()=>select(pick.selectedIndex);
 walk.onclick=()=>{const [map,,,x,y]=stops[pick.selectedIndex];go(map,x,y,pick.selectedIndex)};
 toggle.onclick=()=>{
  grid.hidden=!grid.hidden;
  picture.hidden=!grid.hidden;
  toggle.textContent=grid.hidden?'Ver senderos':'Ver ilustración';
 };
 grid.hidden=true;
 select(Math.max(0,stops.findIndex(([id])=>id===s.location)));
 footer.append(pick,walk,toggle);
 host.append(picture,grid,footer);
}
