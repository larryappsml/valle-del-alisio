/** Outdoor residents of the expanded valley. Stable local coordinates. */
const local=(id,x,y,label)=>Object.freeze({id,npc:id,kind:'npc',x,y,label,action:'talk',solid:false});
export const ROUTE_RESIDENTS=Object.freeze({
 'orchard-road':local('mateo',24,16,'Mateo'),
 beach:local('ines',15,24,'Inés')
});
export function installRouteResidents(maps){
 for(const [map,actor] of Object.entries(ROUTE_RESIDENTS)){
  const district=maps[map];
  if(district&&!district.objects.some(o=>o.id===actor.id))district.objects.push({...actor});
 }
}
