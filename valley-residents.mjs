import {residents,returning} from './valley-life.mjs';
import {canWalk} from './map.mjs';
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
export function destination(s,n){
 const friend=profiles[n.friend];
 if(marketDay(s)&&s.minute>=960&&s.minute<1200&&n.index%3===s.day%3)
  return {location:'festival',x:22+n.index%12,y:14+n.index%6};
 if(n.id==='mateo'&&s.minute<660)return n;
 const lunch=s.minute>=720&&s.minute<840;
 const visit=chapter(s,friend)>0&&s.minute>=1020&&s.minute<1140;
 const allowed=friend.location!=='port'||s.bridge;
 if(visit&&allowed&&(n.index+s.day)%2===0)return friend;
 if(n.id==='rodrigo'&&s.minute<1020)return {...n,x:13,y:22};
 if(s.rain)return n;
 if(lunch)return {...n,x:Math.round((n.x+20)/2),y:16};
 if(s.minute>=1140)return {...n,x:n.x+2,y:n.y+2};
 return n;
}
export function setShifts(s,maps){
 for(const m of Object.values(maps))m.objects=m.objects.filter(o=>!o.resident);
 for(const n of residents){
  if(returning.has(n.id)&&!secondShift(s,n.id))continue;
  const target=destination(s,n),m=maps[target.location];
  const p=space(m,target.x,target.y);
  m.objects.push({...local(n.id,p.x,p.y,n.name),resident:true});
 }
}
export function secondShift(s,id){
 return returning.has(id)&&s.minute>=480&&s.minute<1080;
}
