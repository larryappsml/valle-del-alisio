/** Native overlay for the Mirto crossing, three river bridges, and Candil piers.
 * There is intentionally no interaction, terrain/world mutation, elevation or gate logic.
 */
export const WATERWORKS = Object.freeze([
 ['ribera-norte',112,119,38,7,0,0],
 ['ribera-mediana',117,135,38,7,608,0],
 ['ribera-sur',127,149,34,7,0,112],
 ['paso-del-mirto',163,80,31,7,608,112],
 ['puerto-candil',11,145,62,20,0,224],
].map(Object.freeze));
const sprite=typeof Image==='undefined'?null:new Image();
if(sprite)sprite.src='./assets/river-waterworks.png';
export function paintWaterworks(g,box){
 if(!sprite?.complete||!sprite.naturalWidth)return 0;
 let count=0;
 for(const [id,x,y,w,h,u,v] of WATERWORKS){
  if(x>box.right+1||y>box.bottom+1||x+w<box.left||y+h<box.top)continue;
  // The last 16 columns of the original southern panel contain a flat
  // gravel strip. Stop on the stone abutment; the engine draws the approach.
  const width=id==='ribera-sur'?16:w;
  g.drawImage(sprite,u,v,width*16,h*16,x*32,y*32,width*32,h*32);count++;
 }
 return count;
}
