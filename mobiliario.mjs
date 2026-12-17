import {portals} from './portales-rects.mjs';
async function sheet(path){
 if(typeof window==='undefined'||typeof Image!=='function')return;
 const image=new Image();image.src=new URL(path,import.meta.url).href;
 try{await image.decode();return image}catch{return null}
}
const [rooms,wood]=await Promise.all([sheet('./assets/salas-042.png'),sheet('./assets/portales-042.png')]);
const types={breadrack:0,seedrack:1,archives:2,honeyjars:3,toolrack:4,cabinet:5,shelf:6,bed:7,workbench:8,pot:9,flowerpot:9,chest:10,barrel:11};
export function furniture(g,type,x,y,variant){
 if(!rooms||!Object.hasOwn(types,type))return false;
 const i=type==='bed'?({'home-loma':12,'home-alba':13,'home-patio':14,'home-limonero':15}[variant]??7):types[type];
 const a=Math.round(x/2)*2,b=Math.round(y/2)*2;
 g.save();g.imageSmoothingEnabled=false;
 g.fillStyle='#37203245';g.fillRect(a-14,b-4,28,6);
 g.drawImage(rooms,i%4*32,Math.floor(i/4)*32,32,32,a-32,b-64,64,64);
 g.restore();return true;
}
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
