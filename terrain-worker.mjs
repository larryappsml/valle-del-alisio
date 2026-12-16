import {drawOutdoorGround} from './outdoor-ground.mjs';
import {ART_UNITS_PER_PIXEL as U,TILE_PIXELS} from './pixel-grid.mjs';
self.onmessage=({data:{task,info,tiles,water}})=>{
 try{
  const c=new OffscreenCanvas(40*TILE_PIXELS,30*TILE_PIXELS);
  const g=c.getContext('2d',{alpha:false});
  g.scale(1/U,1/U);g.imageSmoothingEnabled=false;
  const land=(x,y)=>tiles[y+3]?.[x+3]??'darkGrass';
  const raw=(x,y)=>water?.[y]?.[x]??land(x,y);
  drawOutdoorGround(g,info,land,raw);
  const bitmap=c.transferToImageBitmap();
  self.postMessage({task,bitmap},[bitmap]);
 }catch{self.postMessage({task,failed:true});}
};
