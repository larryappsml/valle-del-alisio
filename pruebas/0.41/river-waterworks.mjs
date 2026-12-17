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
 if(box.left<=144&&box.right>=142&&box.top<=153&&box.bottom>=150)southLanding(g);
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
// Join the stone span to its already traversable dirt path without extending
// the bridge across the full dry east approach. Align with the native apron.
function southLanding(g){
 const y=151*16,x=143*16;
 const b=(c,u,v,w,h)=>{g.fillStyle=c;g.fillRect(x+u,y+v,w,h);};
 b('#807467',0,1,2,30);
 for(let j=2;j<30;j+=6){
  const n=j%5,w=6+n;
  b('#aa9982',2,j,w,5);b('#c7b49a',2,j,w,1);
  b('#93836e',2,j+4,w,1);
  b('#b5a183',2+w,j+1,3+(j%3),2);
 }
}
