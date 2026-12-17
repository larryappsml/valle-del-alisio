import {eveningLight} from './local-light.mjs';
import {PLAZA_LAMPS} from './villa-plaza.mjs';
export const STREET_ROWS=Object.freeze({
 farm:[[13,9],[22,9],[28,11]],
 town:[...PLAZA_LAMPS,[16,6],[20,6],[29,5],[33,5]],
 'villa-alta':[[17,27],[20,23],[24,21],[29,19],[27,14],[25,10],[22,8],[12,9],[6,16]],
 'orchard-road':[[12,10],[24,11],[36,11]],
 'pine-pass':[[11,12],[18,10],[29,11],[36,13]],
 river:[[17,13],[25,16]],
 beach:[[16,15],[22,17]],
});
export function addStreetLights(maps,walkable){
 for(const [id,tiles] of Object.entries(STREET_ROWS)){
  const m=maps[id];if(!m)continue;
  const taken=new Set();
  for(let i=0;i<tiles.length;i++){
   const [ax,ay]=tiles[i];
   // Keep the post off every doorstep and existing object; a light never
   // creates a new collision or changes a route in an old save.
   for(const [dx,dy] of [[0,0],[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1]]){
    const x=ax+dx,y=ay+dy,cell=x+','+y;
    if(taken.has(cell)||!walkable(m,x,y)||m.objects.some(o=>o.x===x&&o.y===y||o.backX===x&&o.backY===y))continue;
    taken.add(cell);
    m.objects.push({id:id+'-street-lamp-'+i,kind:'village-lamp',x,y,solid:false,opts:{seed:ax*97+ay}});
    break;
   }
  }
 }
}
export function drawStreetLamp(g,k,x,y,o={},hasGroundContact=false){
 if(k!=='village-lamp'&&k!=='lantern')return false;
 const a=eveningLight(o.minute??700).lamps,w=k==='village-lamp';
 const r=(c,u,v,ww=2,hh=2)=>{g.fillStyle=c;g.fillRect(Math.floor(x+u),Math.floor(y+v),ww,hh);};
 if(w){
  if(!hasGroundContact)r('#35474250',8,25,19,5);r('#353a37',12,10,7,18);r('#7d7859',13,11,2,16);
  r('#583e34',10,24,11,4);r('#9c835c',11,24,9);
  r('#3a4339',9,4,14,4);r('#786348',10,7,12,11);
  r('#43524b',11,8,10,9);r(a>.15?'#dca653':'#7f927a',12,9,8,7);
  r(a>.15?'#fff3b7':'#9aab89',14,9,3,7);r(a>.15?'#ffcd79':'#748775',17,12,2,5);
  r('#413d32',9,16,14,3);r('#ae8b56',12,17,8,1);
  r('#725c43',12,3,8,2);r('#a48353',15,1,2,3);
 }else{
  if(!hasGroundContact)r('#3c52484d',7,26,19,4);r('#5e4940',9,24,14,4);
  r('#6a4a3e',10,14,12,11);r('#a97b49',9,15,13,3);
  r(a>.15?'#efaa5a':'#a0a182',11,18,9,5);r(a>.15?'#fff1a7':'#8c997c',13,18,3,5);
  r('#a47a51',10,13,12,3);r('#b58d50',13,10,6,3);r('#785943',14,11,3,3);
 }
 return true;
}
