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
 const ready=sprite?.complete&&sprite.naturalWidth;
 let count=0;
 for(const [id,x,y,w,h,u,v] of WATERWORKS){
  if(x>box.right+1||y>box.bottom+1||x+w<box.left||y+h<box.top)continue;
  // The last 16 columns of the original southern panel contain a flat
  // gravel strip. Stop on the stone abutment; the engine draws the approach.
  const width=id==='ribera-sur'?16:w;
  if(ready){g.drawImage(sprite,u,v,width*16,h*16,x*32,y*32,width*32,h*32);count++;}
 }
 g.save();g.scale(2,2);
 if(box.left<=50&&box.right>=47&&box.top<=151&&box.bottom>=148)quayLink(g);
 if(ready&&box.left<=144&&box.right>=142&&box.top<=153&&box.bottom>=150)southLanding(g);
 g.restore();
 return count;
}

// A two-tile north–south link uses the timber already present on Candil's
// orthogonal finger piers. It carries the walking surface over the old gap.
function quayLink(g){
 const x=48*16,y=149*16;
 const b=(c,u,v,w,h)=>{g.fillStyle=c;g.fillRect(x+u,y+v,w,h);};
 b('#604332',0,-2,32,22);
 for(let v=0;v<20;v+=3){
  b(v%2?'#b78256':'#c39264',0,v,32,2);
  b('#dfb284',3,v,26,1);b('#734b39',16,v+1,1,1);
 }
 for(const u of [0,30]){
  b('#664937',u,-1,2,21);b('#ad7950',u+(u===0?1:0),-1,1,21);
 }
 for(const u of [0,28]){
  b('#6f4a36',u,-2,4,4);b('#dab287',u+1,-2,2,2);
 }
}
// Intact final stones from the same authored plate cross the old crop.
// Blend only the first dry tile into the native dirt below it, pixel by pixel.
// No data or overlay changes to the playable bridge or bank beyond this tile.
let southApron;
function southLanding(g){
 if(!southApron){
  const c=document.createElement('canvas');c.width=16;c.height=38;
  const layer=c.getContext('2d');layer.imageSmoothingEnabled=false;
  layer.drawImage(sprite,256,140,16,38,0,0,16,38);
  const out=layer.getImageData(0,0,16,38),pixels=out.data;
  for(let y=0;y<38;y++)for(let x=0;x<16;x++){
   const k=(y*16+x)*4+3;
   // Keep the outside posts intact; where stone becomes packed earth
   // gradually hand off to the gravel/dirt tile, not a row of brick dashes.
   const rough=((x*29+y*17+(y>>2)*13)%19)/19-.5;
   const east=1-Math.max(0,x-3+rough*2.7)/11.5;
   const taper=x<4?1:Math.min(1,Math.min(y+1,38-y)/3);
   pixels[k]=Math.round(pixels[k]*Math.max(0,Math.min(1,east))*taper);
  }
  layer.putImageData(out,0,0);southApron=c;
 }
 g.imageSmoothingEnabled=false;
 g.drawImage(southApron,143*16,151*16-4);
}
