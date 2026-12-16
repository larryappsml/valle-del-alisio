/** The same native-pixel terrain painter runs locally or in a module worker. */
import {meadow,isWild} from './illustration.mjs';
import {groundBeneath,paintPaving} from './ground-edges.mjs';
import {drawGroundPlate} from './ground-plates.mjs';
import {drawTile as baseTile} from './art.mjs';
import {drawGrottoTile} from './grotto-art.mjs';
import {decorateTile} from './scenery.mjs';
import {paintWater,waterUnderlay} from './shore-art.mjs';
import {reliefGround,reliefMeadow,paintVillaRelief} from './villa-art.mjs';
import {drawFarmTerrace} from './farm-expansion.mjs';
import {ART_UNITS_PER_TILE as T,TILE_PIXELS} from './pixel-grid.mjs';
const waterMaps=new Set(['lake','port','station','farm','river','beach','orchard-road','pine-pass','umbria','villa-alta','arrabal']);
const seasons=['spring','summer','autumn','winter'];
export function drawOutdoorGround(g,{map,season,ox,oy,terrace},land,raw=land){
 const under=groundBeneath(waterUnderlay(land,map));
 const natural=(x,y)=>reliefMeadow(under(x,y));
 meadow(g,natural,seasons.indexOf(season),{x:ox*T,y:oy*T,across:natural});
 paintPaving(g,land,map,season,{x:ox*TILE_PIXELS,y:oy*TILE_PIXELS});
 for(let y=0;y<30;y++)for(let x=0;x<40;x++){
  const id=land(x,y);
  if(isWild(id)||id==='water'||id==='stone'||reliefGround(id))continue;
  const bridge=id==='bridge'?{n:land(x,y-1)==='bridge',s:land(x,y+1)==='bridge',w:land(x-1,y)==='bridge',e:land(x+1,y)==='bridge'}:null;
  const o={map,floor:0,season,seed:x*127+y,bridge};
  if(!drawGroundPlate(g,id,x*T,y*T,o)&&!drawGrottoTile(g,id,x*T,y*T,o))baseTile(g,id,x*T,y*T,o);
  decorateTile(g,id,x,y,land,season,map);
 }
 if(waterMaps.has(map))paintWater(g,raw,season,map);
 paintVillaRelief(g,land,map,season);
 if(map==='farm')drawFarmTerrace(g,{unlocked:terrace});
}
