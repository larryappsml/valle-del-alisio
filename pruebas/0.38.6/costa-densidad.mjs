/** Obra costera y marisma. Las rocas y arbustos son las piezas originales; no se crea suelo invisible. */
const A=[
 // Farallones del Candil: cadenas rotas con afloramientos más pequeños al alejarse del cabo.
 [168,6,157,'water'],[236,3,155,'water'],[168,8,173,'water'],[236,7,177,'water'],[533,15,181,'water'],
 [168,24,182,'water'],[236,29,181,'water'],[168,40,179,'water'],[533,45,177,'water'],[168,49,179,'water'],[236,51,183,'water'],
 [168,62,170,'water'],[533,68,171,'water'],[236,65,167,'water'],[168,79,177,'water'],[236,81,179,'water'],[533,79,180,'water'],
 [168,92,181,'water'],[236,93,185,'water'],[168,106,184,'water'],[236,109,187,'water'],[533,104,181,'water'],
 // Cala: sombrillas con toalla, restos de marea y bancos de acceso.
 [21,85,157,'sand'],[22,92,162,'sand'],[239,89,174,'sand'],[21,97,177,'sand'],[22,108,178,'sand'],[33,91,170,'sand'],
 [247,95,155,'land'],[551,99,164,'land'],[244,74,148,'land'],[155,105,173,'land'],
 // Peñón y vado inferior: caliza y matas costeras que acompañan el sendero al faro.
 [168,10,165,'rock'],[236,12,174,'rock'],[168,33,173,'land'],[155,26,166,'land'],[244,17,163,'land'],[64,34,171,'land'],
 // Juncos en la desembocadura baja del lago, con claros laterales para leer el canal.
 [325,121,112,'wet'],[331,128,112,'wet'],[325,126,116,'wet'],[332,135,112,'wet'],[325,140,111,'wet'],
 [331,138,114,'wet'],[325,142,116,'wet'],[332,141,118,'wet'],[325,117,118,'wet'],[331,129,117,'wet'],
 [33,111,164,'land'],
 // Situaciones del sudeste: feria de claros, campamento y columnas originales junto a la ruina.
 [140,240,153,'land'],[321,268,147,'land'],[322,263,149,'land'],[323,270,146,'land'],
 [319,231,173,'land'],[318,225,172,'land'],[306,248,172,'land'],[306,260,175,'land'],
 [143,190,181,'land'],[142,194,184,'land'],[144,196,186,'land'],[155,188,186,'land'],[321,196,182,'land'],
 [326,199,136,'land'],[321,201,138,'land'],[322,215,144,'land'],[551,217,137,'land'],[559,220,141,'land']
];
function fits(k,c){
 if(!c||c.solid||c.apron||c.paint)return false;
 return k==='wet'?['water','marsh'].includes(c.ground):k==='land'?['grass','path','pave','sand'].includes(c.ground):c.ground===k;
}
export function densitySpots(get,already){
 const seen=new Set(),a=[];
 for(const [sprite,x,y,k] of A){
  const n=[[0,0],[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1]].map(([u,v])=>[x+u,y+v]).find(([u,v])=>fits(k,get(u,v))&&(sprite!==140||get(u,v).ground!=='path')&&!seen.has(u+','+v)&&!already(u,v));
  if(!n)continue;seen.add(n.join());a.push({sprite,x:n[0],y:n[1]});
 }
 return a;
}
