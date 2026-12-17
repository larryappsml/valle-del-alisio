/** Casa de los Recuerdos. Original world art (16 pixels per tile) and save-safe collection. */
export const RELIC_HOUSE_ID='room-relics';
export const RELIC_HOUSE_NAME='Casa de los Recuerdos';
export const RELIC_HOUSE_SITE=Object.freeze({map:'pine-pass',x:18,y:8,backX:18,backY:9});
const defs=[
 ['relic_tile','Azulejo de la Era','farm',25,8,'Finca del Alisio','Busca por el camino al este de la casa, donde acaba el empedrado.','Un rombo azul que señalaba el norte en el suelo de la era.'],
 ['relic_seal','Sello del Riego','orchard-road',12,17,'Huertos de la Acequia','Baja al primer bancal del camino de los huertos.','Sellaba los turnos de riego antes de que hubiesen relojes en todos los campos.'],
 ['relic_spindle','Lanzadera de Álamo','river',12,16,'Ribera de los Álamos','En la orilla oeste, entre el camino del puente y los álamos del sur.','El roce de las urdimbres le ha dejado un surco suave.'],
 ['relic_compass','Brújula de Pastor','pine-pass',29,19,'Collado del Pinar','Mira junto al mojón que queda al este del camino.','La aguja aún gira, incluso después de tantos inviernos.'],
 ['relic_bell','Campanilla del Zaguán',RELIC_HOUSE_ID,16,16,RELIC_HOUSE_NAME,'Entra en la casa y busca la campanilla en el rincón izquierdo.','Antes de que hubiera puerta, quien venía llamaba con esta campana.'],
 ['relic_shell','Ficha de la Lonja','beach',16,18,'Playa de los Veleros','Cerca del paseo, al sur del banco que mira al mar.','Una ficha perforada con la marca de los antiguos pescadores.']
];
export const RELICS=Object.freeze(Object.fromEntries(defs.map(([id,name,map,x,y,region,hint,story])=>[id,Object.freeze({id,name,map,x,y,region,hint,story})])));
const tiers=[
 ['open-shutters',2,'La primera luz',140,{seed_beet:5},'Se abren las contraventanas', '140 soles y 5 semillas de remolacha'],
 ['mended-room',4,'Un sitio para quedarse',350,{lantern:2,fence:8},'Se repara la sala y se extiende la alfombra', '350 soles, 2 faroles y 8 vallas'],
 ['valley-archive',6,'La memoria del valle',650,{sapling_lemon:1,flowerpot:2},'La sala queda restaurada y se encienden los faroles', '650 soles, un plantón de limonero y 2 macetas']
];
export const RELIC_TIERS=Object.freeze(tiers.map(([id,count,title,coins,items,restore,reward])=>Object.freeze({id,count,title,coins,items:Object.freeze(items),restore,reward})));
const ids=Object.keys(RELICS);
const own=(r,k)=>r!=null&&Object.hasOwn(r,k);
const trueFlag=(r,k)=>own(r,k)&&r[k]===true;
const qty=(r,k)=>own(r,k)&&Number.isSafeInteger(r[k])&&r[k]>0?r[k]:0;
const money=s=>Number.isSafeInteger(s?.money)&&s.money>=0?s.money:0;
const records=s=>s.relicHouse??(s.relicHouse={shown:{},claimed:{}});
const inventory=s=>s.inventory??(s.inventory={});
const result=(ok,message,fields={})=>({...fields,ok,message});
export function installRelics(items){
 for(const {id,name} of Object.values(RELICS))if(!own(items,id))items[id]={id,name,sell:0,price:0,kind:'collectible',isRelic:true};
 return items;
}
export function loadRelics(s,raw){
 const old=raw?.relicHouse;
 const shown=Object.fromEntries(ids.filter(id=>trueFlag(old?.shown,id)).map(id=>[id,true]));
 const count=Object.keys(shown).length;
 const claimed=Object.fromEntries(RELIC_TIERS.filter(t=>t.count<=count&&trueFlag(old?.claimed,t.id)).map(t=>[t.id,true]));
 s.relicHouse={shown,claimed};return s.relicHouse;
}
export function relicIsCollected(s,id){
 return own(RELICS,id)&&(trueFlag(s?.relicHouse?.shown,id)||qty(s?.inventory,id)>0||qty(s?.chest,id)>0);
}
export function relicProgress(s){
 const shown=ids.filter(id=>trueFlag(s?.relicHouse?.shown,id));
 const count=shown.length,total=ids.length,stage=RELIC_TIERS.filter(t=>t.count<=count).length;
 return {shown,count,total,stage,tiers:RELIC_TIERS.map(t=>({...t,claimed:trueFlag(s?.relicHouse?.claimed,t.id),available:count>=t.count&&!trueFlag(s?.relicHouse?.claimed,t.id)})),
  finds:ids.map(id=>({...RELICS[id],displayed:shown.includes(id),carried:qty(s?.inventory,id)>0,stored:qty(s?.chest,id)>0}))};
}
export function collectRelic(s,id){
 const item=own(RELICS,id)&&RELICS[id];
 if(!item)return result(false,'No se reconoce esa pieza.');
 if(relicIsCollected(s,id))return result(false,'Ya has recogido esa pieza.');
 inventory(s)[id]=1;
 return result(true,'Has encontrado: '+item.name+'. Llévalo a la Casa de los Recuerdos.',{id});
}
export function depositRelic(s,id){
 const item=own(RELICS,id)&&RELICS[id];
 if(!item)return result(false,'Esta pieza no pertenece a la colección.');
 if(trueFlag(s?.relicHouse?.shown,id))return result(false,'Esa pieza ya está expuesta.');
 if(!qty(s?.inventory,id))return result(false,qty(s?.chest,id)?'Guardaste esa pieza en el cofre. Llévala en la mochila.':'Esa pieza no está en la mochila.');
 const before=relicProgress(s).stage;
 if(--s.inventory[id]===0)delete s.inventory[id];
 records(s).shown[id]=true;
 const progress=relicProgress(s),tier=progress.stage>before?RELIC_TIERS[progress.stage-1]:null;
 return result(true,tier?item.name+' expuesto. '+tier.restore+'. Tienes un premio por recoger.':item.name+' expuesto.',{id,progress,tier:tier?.id??null});
}
export function claimRelicTier(s,id){
 const t=RELIC_TIERS.find(level=>level.id===id);
 if(!t)return result(false,'No existe ese premio.');
 const progress=relicProgress(s);
 if(trueFlag(s?.relicHouse?.claimed,id))return result(false,'Ya recogiste ese premio.');
 if(progress.count<t.count)return result(false,'Para este premio faltan '+(t.count-progress.count)+' pieza(s).');
 s.money=money(s)+t.coins;
 const bag=inventory(s);
 for(const [item,n] of Object.entries(t.items))bag[item]=qty(bag,item)+n;
 records(s).claimed[id]=true;
 return result(true,'Has recibido: '+t.reward+'.',{id,coins:t.coins,items:{...t.items}});
}
const pick=({id,name,map,x,y})=>({id:'find-'+id,kind:'relic-pickup',action:'relic-pickup',relic:id,map,x,y,label:'Recoger · '+name,opts:{relic:id}});
export function relicSites(){return Object.values(RELICS).filter(r=>r.map!==RELIC_HOUSE_ID).map(pick);}
const inProp=(kind,x,y,label,extra={})=>({id:'relic-room-'+kind+'-'+x+'-'+y,kind:'relic-'+kind,x,y,label,solid:true,...extra});
export function createRelicHouse(site=RELIC_HOUSE_SITE){
 const {map,x,y,backX=x,backY=y+1}=site;
 const to=RELIC_HOUSE_ID, label='Entrar · '+RELIC_HOUSE_NAME;
 const door={id:'relic-house-door',kind:'relic-exterior',action:'door',map,x,y,to,tx:20,ty:19,label,solid:true,hitbox:{x:x-2,y:y-2,w:5,h:3}};
 const exit={id:'relic-house-exit',kind:'relic-exit',action:'travel',label:'Salir al Collado del Pinar',x:20,y:20,to:map,tx:backX,ty:backY,solid:false};
 const room={id:to,name:RELIC_HOUSE_NAME,w:40,h:30,tiles:Array.from({length:30},(_,v)=>Array.from({length:40},(_,u)=>
   u===20&&v===20?'wood':u>=15&&u<=25&&v>=13&&v<=19?'wood':u>=14&&u<=26&&v>=11&&v<=20?'wall':'void'
 )),spawn:{x:20,y:19},exits:[exit],objects:[
   inProp('cabinet',20,13,'Expositor de recuerdos',{action:'relic-display',hitbox:{x:18,y:13,w:5,h:1}}),
   inProp('ledger',16,14,'Libro de la Casa',{action:'relic-display'}),
   inProp('drapery',24,13,'Banco de la ventana',{hitbox:{x:23,y:13,w:3,h:1}}),
   inProp('crate',25,16,'Cajas de la vieja lonja',{action:'interior-note',text:'En estas cajas se guardaba de todo: fichas de sal, turnos de agua y botones sin pareja.'}),
   inProp('jar',15,18,'Tinaja agrietada'),
   inProp('wallnote',24,18,'Nota doblada',{action:'interior-note',text:'«Si encuentras algo que merezca ser recordado, tráelo aquí. Que no se pierda otro invierno.»'}),
   pick(RELICS.relic_bell),exit
 ]};
 return {room,door};
}

/* Native drawing primitives: every visible cluster falls on the 16-px-per-tile grid. */
const C={ink:'#433944',shadow:'#62524e',moss:'#657254',mossL:'#8d9764',stone:'#b69b7a',stoneLight:'#d4b28c',plaster:'#d5b48c',roof:'#9b6150',roofLight:'#bc7b5d',roofDark:'#6b4c4a',tealD:'#405657',teal:'#607d71',tealL:'#8d9f7d',wood:'#805e4d',woodL:'#ad8060',woodP:'#d3a779',dark:'#332f37',paper:'#edcd93'};
const r=(g,c,x,y,w=1,h=1)=>{if(w>0&&h>0){g.fillStyle=c;g.fillRect(Math.floor(x),Math.floor(y),w,h);}};
function p(g,c,points){
 const hi=Math.max(...points.map(a=>a[1])),lo=Math.min(...points.map(a=>a[1]));
 for(let y=lo;y<hi;y++){
  const xs=[];
  for(let i=0,j=points.length-1;i<points.length;j=i++){
   const [x0,y0]=points[j],[x1,y1]=points[i],v=y+.5;
   if((y0>v)!==(y1>v))xs.push(x0+(v-y0)*(x1-x0)/(y1-y0));
  }
  xs.sort((a,b)=>a-b);
  for(let i=0;i<xs.length-1;i+=2){const u=Math.ceil(xs[i]-.5);r(g,c,u,y,Math.ceil(xs[i+1]-.5)-u,1);}
 }
}
function line(g,c,x,y,u,v){
 const n=Math.max(Math.abs(x-u),Math.abs(y-v),1);
 for(let i=0;i<=n;i++)r(g,c,Math.round(x+(u-x)*i/n),Math.round(y+(v-y)*i/n));
}
function diamond(g,c,x,y,k=2){for(let j=-k;j<=k;j++){const w=k-Math.abs(j);r(g,c,x-w,y+j,2*w+1);}}
function oval(g,c,x,y,a,b){for(let j=-b;j<=b;j++){const w=Math.floor(a*Math.sqrt(1-j*j/(b+.4)**2));r(g,c,x-w,y+j,2*w+1);}}
const palette=['#6c5960','#7e655e','#8d735e','#a48669','#c29f78','#8a8864'];
function masonry(g,x,y,w,h,restored=false){
 r(g,restored?'#c5a77e':'#a58c73',x,y,w,h);
 for(let v=0;v<h;v+=5)for(let u=-((v/5)%2)*3;u<w;u+=10){
  const shift=((u+41)*(v+13)%6),i=Math.max(0,u),right=Math.min(w,u+9);
  if(right<=i)continue;
  const col=palette[(shift+(restored?2:0))%palette.length];
  r(g,col,x+i,y+v,right-i,Math.min(4,h-v));
  r(g,restored?'#dbc091':'#b99b80',x+i+1,y+v,Math.min(5,right-i-1),1);
 }
}
function vine(g,x,y,d=-1){
 line(g,'#566353',x,y,x+2*d,y-24);line(g,'#69745b',x+2*d,y-12,x+11*d,y-25);
 for(const [u,v,w] of [[1,-2,4],[1,-7,3],[2,-9,4],[3,-13,4],[5,-17,5],[6,-19,4],[8,-22,4],[10,-25,3]]){
  const a=x+u*d;r(g,C.moss,a,y+v,w,2);r(g,C.mossL,a+1,y+v-1,w-1,1);
 }
}
function shutter(g,x,y,stage){
 r(g,C.shadow,x-2,y-2,17,17);
 r(g,C.stoneLight,x-1,y-2,15,2);r(g,C.stoneLight,x-2,y+13,17,2);
 r(g,'#303f43',x,y,13,13);
 if(stage){
  r(g,stage>=3?'#e1ac68':'#829c89',x+2,y+1,9,10);
  r(g,stage>=3?'#f4d28c':'#b4b898',x+3,y+2,7,5);r(g,'#4e625e',x+6,y+1,1,11);r(g,'#4e625e',x+1,y+6,11,1);
  r(g,C.tealD,x-4,y,4,13);r(g,C.tealD,x+13,y,4,13);r(g,C.tealL,x-3,y+1,1,10);r(g,C.tealL,x+14,y+1,1,10);
 }else{
  r(g,C.tealD,x+1,y+1,11,11);for(let u=2;u<11;u+=3){r(g,u%2?C.teal:C.tealL,x+u,y+1,2,11);r(g,'#485c54',x+u+1,y+2,1,8);}
  r(g,'#6a5448',x-1,y+7,15,3);r(g,'#947b5e',x-1,y+7,14,1);r(g,'#d0a474',x+2,y+8);r(g,'#d0a474',x+11,y+8);
 }
}
function exterior(g,stage){
 oval(g,'#45453465',6,-4,40,5);oval(g,'#5b514859',-5,-3,31,5);
 r(g,C.ink,-36,-42,72,37);masonry(g,-35,-38,70,30,stage>=2);
 r(g,'#6c5955',-36,-9,72,4);r(g,C.stone,-36,-10,72,3);r(g,C.woodL,-35,-10,70,1);
 p(g,C.plaster,[[-27,-36],[-16,-35],[-11,-26],[-15,-17],[-31,-18],[-33,-29]]);
 p(g,stage>=2?'#e2c29b':'#c3a281',[[12,-36],[31,-33],[31,-19],[23,-16],[11,-23]]);
 p(g,stage>=2?'#d8b28a':'#aa8c73',[[-8,-37],[10,-36],[11,-23],[5,-21],[-9,-24],[-14,-32]]);
 if(stage<2){
  line(g,C.shadow,-18,-34,-16,-28);line(g,C.shadow,-16,-28,-19,-25);line(g,'#9b795e',-19,-25,-19,-22);
  line(g,'#93765f',22,-32,23,-25);line(g,'#93765f',23,-25,19,-22);
 }
 // Old kiln chimney behind the roof.
 r(g,C.ink,18,-65,11,27);masonry(g,19,-63,9,23,stage>=2);r(g,C.roofDark,16,-66,15,3);r(g,C.roofLight,17,-66,13,1);
 p(g,C.ink,[[-45,-37],[-38,-43],[-32,-49],[-23,-56],[-12,-60],[-2,-67],[10,-63],[21,-57],[31,-49],[43,-39],[43,-36]]);
 p(g,C.roof,[[-42,-38],[-33,-47],[-23,-54],[-11,-58],[-2,-65],[8,-62],[20,-55],[29,-48],[40,-39],[40,-37]]);
 for(let j=0;j<5;j++){
  const y=-60+j*5,w=12+j*6;
  for(let x=-w;x<w;x+=5){
   const q=((x*7+y*13)&7);
   r(g,q<2&&stage<2?'#81785e':q>4?'#b47a61':C.roof,x,y,4,2);
   r(g,C.roofDark,x,y+2,4,1);r(g,C.roofLight,x+1,y,2,1);
  }
 }
 p(g,'#754e4c',[[-41,-39],[-34,-43],[-10,-42],[5,-43],[32,-42],[42,-38],[42,-36],[-42,-36]]);
 line(g,'#cf8d70',-38,-39,31,-39);
 r(g,C.stoneLight,-29,-34,11,2);r(g,C.stoneLight,17,-34,11,2);
 shutter(g,-27,-29,stage);shutter(g,15,-29,stage);
 // Arched doorway with recessed dark plank, bronze latch and a double stone doorstep.
 for(let j=0;j<23;j++){const inset=j<6?6-j:0;r(g,j<3?C.stoneLight:C.shadow,-9+inset,-30+j,18-2*inset);}
 for(let j=0;j<19;j++){const i=j<5?5-j:0;r(g,'#363a3c',-7+i,-27+j,14-2*i);}
 for(const [x,h,c] of [[-5,15,C.wood],[-3,17,C.woodL],[-1,17,C.wood],[1,17,C.woodL],[3,15,C.wood],[5,13,C.wood]])r(g,c,x,-8-h,2,h);
 r(g,C.roofDark,-6,-17,12,2);r(g,'#e1b06a',3,-16,2,2);
 r(g,C.ink,-10,-7,20,2);r(g,C.stoneLight,-10,-8,20,2);r(g,C.stone,-13,-5,26,2);r(g,C.stoneLight,-11,-5,23,1);
 r(g,'#dfba81',-6,-35,12,3);r(g,'#785d53',-4,-34,8,1);diamond(g,C.tealD,0,-34,1);
 for(const side of [-1,1]){const x=side*33;
  vine(g,x,-7,side);if(stage<2)vine(g,x-side*4,-5,side);
  p(g,C.moss,[[x-5,-4],[x-3,-8],[x+2,-9],[x+6,-6],[x+9,-4],[x+7,-2],[x-4,-2]]);
  r(g,'#be996a',x+2,-5,2,1);r(g,C.mossL,x-1,-5,3,1);
 }
}
function weave(g,x,y,w,h,stage){
 const mid=x+Math.floor(w/2),cy=y+Math.floor(h/2);
 r(g,stage>=2?'#574b50':'#645950',x,y,w,h);
 r(g,stage>=2?'#b47960':'#8c705f',x+1,y+1,w-2,h-2);
 r(g,stage>=2?'#d5a77b':'#a48c6b',x+2,y+2,w-4,h-4);
 r(g,stage>=2?'#708273':'#797766',x+4,y+4,w-8,h-8);
 for(let i=7;i<w-7;i+=3){r(g,stage>=2?'#87947b':'#827863',x+i,y+4,1,h-8);}
 for(let j=5;j<h-4;j+=7){r(g,'#6a6659',x+5,y+j,w-10,1);}
 diamond(g,'#564e51',mid,cy,6);diamond(g,'#c29e76',mid,cy,4);diamond(g,stage>=2?'#a76d60':'#9a7661',mid,cy,2);
 if(stage<2){r(g,'#8e775f',x+2,y+h-5,13,2);r(g,'#8e775f',x+w-7,y+3,4,6);}
}
function innerWindow(g,x,y,stage){
 r(g,'#705a58',x-3,y-2,23,24);r(g,'#ba9b7d',x-2,y-2,21,22);
 r(g,'#4a4b50',x,y,17,19);
 if(stage){
  r(g,stage>=3?'#b4bf97':'#86988c',x+1,y+1,15,16);r(g,'#bdc9a1',x+2,y+2,13,6);
  p(g,'#708d78',[[x+2,y+11],[x+6,y+6],[x+10,y+11],[x+15,y+9],[x+15,y+17],[x+2,y+17]]);
  r(g,C.tealD,x+8,y,1,18);r(g,C.tealD,x,y+7,17,2);r(g,C.tealL,x+9,y+1,1,17);
  if(stage>=2){for(const i of [1,3,13,15])r(g,i%4===1?'#e0bd88':'#c79e75',x+i,y,2,13);}
 }else{
  for(const yy of [2,8,13]){r(g,'#817160',x-1,y+yy,19,4);r(g,'#a18a69',x-1,y+yy,18,1);r(g,'#5d655b',x+3,y+yy+1,1,2);}
  line(g,'#a78e71',x+1,y+15,x+15,y+2);line(g,'#8a765e',x+1,y+16,x+15,y+3);
 }
 r(g,'#ac8c6b',x-2,y+17,21,3);r(g,stage>=2?'#d4ad7e':'#bea989',x-2,y+17,21,1);
}
export function drawRelicHouseInterior(g,{stage=0}={}){
 const s=Math.max(0,Math.min(3,stage|0));
 g.save();g.scale(2,2);
 const x=14*16,y=11*16;
 r(g,'#38323b',x-3,y-5,214,170);
 r(g,'#5f4e4a',x,y,208,160);
 r(g,'#9e866c',x+2,y+3,204,154);
 masonry(g,x+3,y+4,202,31,s>=2);
 r(g,s>=2?'#ceb08a':'#b19a7d',x+16,y+13,176,19);
 r(g,s>=2?'#dac398':'#bda789',x+16,y+14,175,8);
 r(g,'#69584e',x+4,y+30,200,4);r(g,C.woodP,x+4,y+30,200,1);
 for(let yy=0;yy<112;yy+=4){
  const v=y+32+yy;
  for(let i=-((yy/4)%3)*17;i<176;i+=22){
   const a=Math.max(0,i),b=Math.min(176,i+21),color=(Math.imul(i+60,yy+11)&3);
   r(g,(s>=2?['#a77b5c','#b68b65','#bd946b','#bc9169']:['#8f745f','#a18668','#a5876d','#987e65'])[color],x+16+a,v,b-a,4);
   r(g,s>=2?'#cba77d':'#ad9277',x+16+a,v,b-a,1);
   if(b-a>14)r(g,'#765d525f',x+17+a,v+2,7,1);
  }
 }
 // Stone skirting, terracotta entry and central strip clear for walking.
 masonry(g,x+3,y+32,13,111,s>=2);masonry(g,x+192,y+32,13,111,s>=2);
 r(g,'#554746',x+1,y+143,206,15);r(g,C.stone,x+4,y+143,86,11);r(g,C.stone,x+112,y+143,92,11);
 r(g,s>=2?'#b78365':'#98715c',x+96,y+143,16,16);r(g,'#d1a878',x+96,y+157,16,2);
 innerWindow(g,x+23,y+8,s);innerWindow(g,x+168,y+8,s);
 r(g,'#574d58',x+93,y+6,22,17);r(g,stage>=2?'#c29a6d':'#98826a',x+94,y+7,20,15);
 r(g,stage>=2?'#648378':'#6d7770',x+97,y+9,14,10);
 diamond(g,stage>=2?'#e3bf84':'#a5a18a',x+104,y+14,4);diamond(g,'#665b53',x+104,y+14,2);
 weave(g,x+79,y+77,50,59,s);
 if(s<2)for(const [a,b] of [[24,69],[157,43],[46,102],[164,121],[118,45],[57,112]]){r(g,'#65584c6f',x+a,y+b,7,1);r(g,'#c0a184',x+a+1,y+b+1,3,1);}
 g.restore();
}
export function drawRelicGlyph(g,id,x=0,y=0){
 if(!own(RELICS,id))return false;
 switch(id){
 case 'relic_tile':
  p(g,C.ink,[[1,4],[4,2],[9,2],[12,4],[12,10],[9,12],[3,12],[1,10]]);r(g,'#c8b787',2,3,9,8);
  r(g,'#97a58a',3,4,7,6);diamond(g,'#3f6b6d',6,7,3);diamond(g,'#ead2a0',6,7,1);r(g,'#f1d8a1',3,4,2,1);break;
 case 'relic_seal':
  r(g,C.ink,4,2,5,8);r(g,C.ink,2,8,9,5);r(g,'#9a6d56',5,3,3,6);r(g,'#b67d56',3,9,7,3);r(g,'#e1b17a',3,9,7,1);r(g,'#d49c6a',5,3,2,2);break;
 case 'relic_spindle':
  p(g,C.ink,[[1,10],[3,7],[8,3],[12,2],[12,5],[10,8],[6,11],[1,12]]);
  p(g,'#ad805b',[[2,10],[5,7],[9,4],[11,3],[11,5],[8,8],[5,10],[2,11]]);line(g,'#e2b37d',3,10,10,4);r(g,'#956556',6,7,2,2);break;
 case 'relic_compass':
  oval(g,C.ink,6,7,6,5);r(g,'#785649',6,1,3,2);oval(g,'#a87d57',6,7,5,4);oval(g,'#e8c585',6,7,4,3);
  diamond(g,'#729386',6,7,2);r(g,'#a66052',6,5,1,3);r(g,'#585853',6,8);break;
 case 'relic_bell':
  p(g,C.ink,[[3,11],[5,8],[5,5],[6,3],[8,2],[10,4],[10,8],[12,10],[11,12],[4,12]]);
  p(g,'#bc8b5a',[[4,10],[6,8],[6,4],[8,3],[9,5],[9,8],[11,10],[10,11],[5,11]]);r(g,'#ebc780',6,5,2,4);r(g,'#87634f',7,12,2,1);break;
 default:
  oval(g,C.ink,6,7,5,5);oval(g,'#86695a',6,7,4,4);oval(g,'#d4ac76',6,6,4,3);
  r(g,C.ink,6,4,2,2);r(g,'#a87b56',4,8,4,1);r(g,'#edc68d',3,6,2,1);
 }
 return true;
}
function glyphAt(g,id,x,y){g.save();g.translate(x,y);drawRelicGlyph(g,id);g.restore();}
function cabinet(g,shown,stage){
 const wood=stage>=2?'#a67a55':'#7e6657',bg=stage>=2?'#627971':'#7d7564';
 r(g,'#4b403c80',-40,-3,81,5);r(g,'#493f44',-39,-33,78,32);
 r(g,C.woodP,-38,-34,76,3);r(g,wood,-36,-30,72,28);r(g,bg,-36,-28,72,21);
 r(g,C.woodP,-37,-29,74,1);r(g,C.woodP,-37,-8,74,2);r(g,'#655046',-37,-5,74,2);
 r(g,'#6d5448',-33,-7,5,8);r(g,'#6d5448',28,-7,5,8);
 for(let i=0;i<ids.length;i++){
  const xi=-36+i*12;
  r(g,'#544e4f',xi,-26,11,17);r(g,shown.includes(ids[i])?'#b19874':'#7a806c',xi+1,-25,10,15);
  r(g,C.woodP,xi+1,-11,10,1);
  if(shown.includes(ids[i])){
   glyphAt(g,ids[i],xi-1,-24);
   if(stage>=3)diamond(g,'#eed296',xi+8,-23,1);
  }else{r(g,'#9b9074',xi+3,-21,3,1);r(g,'#9b9074',xi+4,-22,1,3);}
 }
}
export function drawRelicHouseObject(g,kind,x,y,{stage=0,shown=[],relic,time=0}={}){
 if(!['relic-exterior','relic-cabinet','relic-pickup','relic-ledger','relic-drapery','relic-crate','relic-jar','relic-wallnote','relic-exit'].includes(kind))return false;
 g.save();g.translate(x+16,y+30);g.scale(2,2);
 const S=Math.max(0,Math.min(3,stage|0));
 switch(kind){
 case 'relic-exterior': exterior(g,S);break;
 case 'relic-pickup':
  oval(g,'#4b454558',0,0,6,2);glyphAt(g,relic,-6,-13);
  diamond(g,Math.floor(time/300)%2?'#e9ca8a':'#fff0ae',3,-14,2);
  r(g,'#ecd295',-7,-11,1,1);break;
 case 'relic-cabinet':cabinet(g,Array.isArray(shown)?shown:[],S);break;
 case 'relic-ledger':
  r(g,'#51454a',-7,-13,14,14);r(g,'#9a755a',-6,-12,12,8);r(g,'#d5ad7f',-5,-12,10,1);
  r(g,'#704e4d',-5,-4,2,4);r(g,'#704e4d',4,-4,2,4);
  p(g,C.paper,[[-6,-13],[-4,-17],[0,-16],[3,-17],[7,-14],[4,-10],[0,-11],[-3,-10]]);
  r(g,'#ad8d68',-3,-15,2,1);r(g,'#ad8d68',2,-14,3,1);r(g,'#a86d5e',0,-15,1,4);break;
 case 'relic-drapery':
  r(g,C.ink,-19,-6,39,8);r(g,S>=2?C.teal:C.wood,-18,-6,37,5);
  r(g,C.woodP,-18,-6,37,1);r(g,C.wood,-17,0,2,3);r(g,C.wood,15,0,2,3);
  if(S>=3){r(g,'#bc785d',-11,-9,11,4);r(g,'#dda582',-9,-10,8,1);r(g,'#bc785d',6,-8,7,4);}
  else if(S===0){r(g,'#aba08b',5,-7,12,4);r(g,'#c3ab84',6,-6,11,1);} break;
 case 'relic-crate':
  r(g,C.ink,-7,-12,14,13);r(g,C.wood,-6,-11,12,11);r(g,C.woodP,-6,-11,12,1);
  r(g,C.woodL,-6,-8,12,1);r(g,C.woodP,-6,-4,12,1);line(g,'#674d47',-5,-10,5,-2);
  if(S<2)r(g,'#ac9b7f',-5,-9,4,3);break;
 case 'relic-jar':
  oval(g,C.ink,0,-5,6,6);oval(g,'#a3735d',0,-5,5,5);oval(g,'#ba8b6a',-1,-6,3,4);
  r(g,'#765a51',-4,-11,8,2);r(g,'#c79c75',-4,-11,7,1);line(g,'#7f6256',0,-8,2,-3);
  if(S>=3){vine(g,-1,-10,1);r(g,'#d49c77',-1,-29,2,2);}break;
 case 'relic-wallnote':
  r(g,'#594e4f',-6,-10,12,11);r(g,C.woodL,-5,-9,10,9);r(g,C.paper,-4,-8,8,7);r(g,'#998061',-3,-6,5,1);r(g,'#998061',-3,-4,4,1);break;
 case 'relic-exit':
  r(g,'#ac8266',-8,-4,16,5);r(g,'#d4a57b',-7,-4,14,1);
  p(g,'#f0d496',[[-2,-3],[3,-3],[3,-1],[5,-1],[0,2],[-5,-1],[-2,-1]]);break;
 }
 // At full restoration visible light rests behind the bench and over the display.
 if(S>=3&&kind==='relic-cabinet')for(const x of [-35,34]){r(g,'#4e4549',x,-25,3,6);r(g,'#dce2a7',x,-28,2,4);r(g,'#f5d894',x+1,-27,1,2);}
 g.restore();return true;
}
