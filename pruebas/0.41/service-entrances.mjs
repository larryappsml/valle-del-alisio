/** Native doorway decals for two civic façades, with the original door triggers unchanged. */
let image=null;
if(typeof Image!=='undefined'){
 image=new Image();
 image.src=new URL('./assets/service-entrances.png',import.meta.url).href;
 try{await image.decode()}catch{image=null}
}
export function paintServiceEntrance(g,o,u,v){
 if(o.type!=='house'||o.x!==110||!image)return;
 if(o.id===54&&o.y===96){
  // The door fits between the two smithing arches; their fire bowls and plaque remain.
  g.drawImage(image,0,0,15,19,u-7,v-19,15,19);
 }else if(o.id===117&&o.y===16){
  // Keep the cable car unobstructed. A separate door and saw sign mark the right wing.
  g.drawImage(image,21,0,18,39,u+23,v-40,18,39);
 }
}
