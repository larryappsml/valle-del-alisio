/** Native test artwork. Only exact world object coordinates are replaced.
 * No terrain, collision, entrances, shops, interiors or saves live here. */
const frames=Object.freeze({"43":{"name":"piedra","x":86,"y":80,"w":55,"h":80,"ax":27,"ay":80,"feet":[1,54]},"38":{"name":"higuera","x":54,"y":79,"w":87,"h":105,"ax":42,"ay":105,"feet":[2,78]},"40":{"name":"posada","x":66,"y":81,"w":112,"h":106,"ax":56,"ay":106,"feet":[4,108]}});
const images=new Map();
if(typeof Image==='function')for(const [id,p] of Object.entries(frames)){
 const im=new Image();
 im.src=new URL('./assets/plaza-fachadas/'+p.name+'.png?v=plaza01',import.meta.url).href;
 images.set(Number(id),im);
}
export function plazaFrame(o){
 const p=frames[o.id],im=images.get(o.id);
 return p&&o.type==='house'&&o.x===p.x&&o.y===p.y
  &&im?.complete&&im.naturalWidth===p.w&&im.naturalHeight===p.h?p:null;
}
export function drawPlazaFacade(g,o,p,u,v){
 if(!p)return false;
 g.drawImage(images.get(o.id),Math.round(u-p.ax),Math.round(v-p.ay));
 return true;
}
export function plazaHouseContact(o,x,y){
 const p=plazaFrame(o); if(!p)return null;
 return {x,y:y-1,l:Math.max(3,p.ax-p.feet[0]-5),r:Math.max(3,p.feet[1]-p.ax-5),rows:7,drift:7,alpha:.40};
}
