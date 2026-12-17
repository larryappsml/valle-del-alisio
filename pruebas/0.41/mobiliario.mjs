import {portals} from './portales-rects.mjs';
async function sheet(path){
 if(typeof window==='undefined'||typeof Image!=='function')return;
 const image=new Image();image.src=new URL(path,import.meta.url).href;
 try{await image.decode();return image}catch{return null}
}
const wood=await sheet('./assets/portales-042.png');
export function rail(g,k,x,y,open,vertical){
 if(!wood||!['gate','rail','fence'].includes(k))return false;
 g.save();g.imageSmoothingEnabled=false;
 if(vertical){
  if(!open){g.fillStyle='#633420';g.fillRect(x+12,y-4,8,32);g.fillStyle='#cc8243';g.fillRect(x+14,y-4,4,32)}
  g.drawImage(wood,...portals.poste,x+10,y-4,12,34);
 }else{
  g.drawImage(wood,...portals[open?'hoja':k==='gate'?'cancela':'cerca'],x,y-6,open?16:32,36);
 }
 g.restore();return true;
}
