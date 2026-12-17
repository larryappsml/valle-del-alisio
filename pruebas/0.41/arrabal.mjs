/* Arrabal de las Salinas (0.34): la villa crece hacia el lago como en el plano.
   Calle mayor de oeste a este, salinas con sus caballones al norte y dos casas
   con puerta e interior real al sur. Todo en coordenadas locales de 40 × 30. */
export const ARRABAL_ID='arrabal';
export const ARRABAL_DOORS=Object.freeze({'store-ines':[12,23],'workshop-hugo':[27,23]});
export const ARRABAL_ENTRIES=Object.freeze({west:[0,18],east:[39,20]});
const W=40,H=30;
export function makeArrabal(){
 const tiles=Array.from({length:H},()=>Array(W).fill('grass'));
 const set=(x,y,k)=>{if(tiles[y]?.[x]!==undefined)tiles[y][x]=k;};
 const fill=(x,y,w,h,k)=>{for(let v=y;v<y+h;v++)for(let u=x;u<x+w;u++)set(u,v,k);};
 const objects=[];
 const put=(kind,x,y,extra={})=>objects.push({id:'arrabal-'+kind+'-'+x+'-'+y,kind,x,y,opts:{seed:x*61+y*37,...(extra.opts||{})},...extra});
 // Orla verde y monte bajo en los bordes que no son entradas.
 fill(0,0,40,2,'darkGrass');fill(0,28,40,2,'darkGrass');
 // Calle mayor: entra por el oeste a la altura de la villa y sale al este hacia los humedales.
 fill(0,17,22,3,'path');fill(20,18,20,3,'path');fill(18,17,4,4,'stone');
 // Plazuela de la cruz con su pozo.
 fill(16,15,8,8,'stone');
 // Salinas: cuatro eras de agua somera separadas por caballones transitables.
 fill(2,3,36,11,'path');                        // caballones de tierra apisonada
 for(const [x,y] of [[4,4],[12,4],[24,4],[32,4],[4,9],[12,9],[24,9],[32,9]])fill(x,y,6,3,'water');
 fill(19,3,3,11,'sand');                       // era de secado con los montones de sal
 // Cuadra de huertos detrás de las casas y senda al sur.
 fill(3,25,8,3,'darkGrass');fill(31,25,6,3,'darkGrass');fill(19,23,2,5,'path');
 // Casas con puerta real: la colisión cubre las cinco casillas de fachada.
 for(const [to,label] of [['store-ines','Suministros de Inés'],['workshop-hugo','Taller de Hugo']]){
  const [x,y]=ARRABAL_DOORS[to];
  fill(x-2,y+1,5,1,'stone');
  objects.push({id:to,kind:'valley-site',x,y,type:'inn',label,solid:true,hitbox:{x:x-2,y:y-1,w:5,h:2},opts:{type:'inn',id:to,label}});
 }
 // Montones de sal y útiles de la salina.
 for(const [x,y] of [[19,4],[21,6],[19,8],[21,10],[19,12],[3,8],[37,7]])put('salt-heap',x,y,{solid:true,label:'Montón de sal',action:'notice',text:'Sal de la última cosecha, tapada con esparto por si llueve. Cruje al pisarla.'});
 put('plaza-crates',23,16,{solid:true,label:'Sacos de sal',action:'notice',text:'Sacos cosidos a mano con la marca de las salinas: una ola y una estrella.'});
 put('plaza-trough',16,21,{solid:true,label:'Pozo de la cruz',action:'notice',text:'El agua sale dulce aunque el mar esté tan cerca. Dicen que viene de la sierra por debajo del lago.'});
 for(const [x,y] of [[17,15],[23,21],[6,16],[33,21],[12,21],[27,21]])put('village-lamp',x,y,{solid:true});
 for(const [x,y] of [[15,16],[24,19]])objects.push({id:'arrabal-bench-'+x+'-'+y,kind:'bench',x,y,solid:true});
 for(const [x,y] of [[8,15],[13,15],[29,15],[34,15],[5,22],[34,23]])put('plaza-planter',x,y,{solid:true});
 for(const [x,y] of [[2,15],[37,15],[2,22],[37,24],[8,27],[30,27],[15,27],[25,27]])objects.push({id:'arrabal-tree-'+x+'-'+y,kind:'tree',x,y,solid:true,opts:{seed:x*13+y,fruit:false,species:(x+y)%3?null:'cherry'}});
 for(const [x,y] of [[1,1],[6,1],[13,1],[27,1],[34,1],[39,1],[0,8],[39,8],[0,25],[39,26]])objects.push({id:'arrabal-pine-'+x+'-'+y,kind:'pine',x,y,solid:true,opts:{seed:x*7+y*3}});
 for(const [x,y] of [[4,26],[6,26],[8,26],[32,26],[34,26]])objects.push({id:'arrabal-bed-'+x+'-'+y,kind:'plaza-bed',x,y,solid:true,opts:{seed:x+y}});
 return {id:ARRABAL_ID,name:'Arrabal de las Salinas',tiles,objects,w:W,h:H,spawn:{x:20,y:19},exits:[]};
}
