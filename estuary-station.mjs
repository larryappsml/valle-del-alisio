/** Apeadero de la Sal. Original shapes on a 16 px/tile native art grid. */
const KINDS=new Set(['estuary-station','estuary-rail','estuary-buffer','estuary-locomotive','estuary-sign']);
export const TRAIN_STATION=Object.freeze({
 id:'salt-railway-station',map:'town',x:32,y:24,
 kind:'estuary-station',action:'city-train',label:'Apeadero de la Sal',
 solid:true,hitbox:Object.freeze({x:30,y:22,w:5,h:3}),
 opts:Object.freeze({station:true})
});
export const STATION_ARRIVAL=Object.freeze({map:'town',x:32,y:25});
const props=[
 ...Array.from({length:14},(_,i)=>({id:'salt-rail-'+(26+i),kind:'estuary-rail',x:26+i,y:28,solid:false})),
 {id:'salt-rail-buffer',kind:'estuary-buffer',x:26,y:28.02,solid:false},
 {id:'salt-rail-loco',kind:'estuary-locomotive',x:36,y:28.07,solid:false},
 {id:'salt-rail-sign',kind:'estuary-sign',x:34,y:25,solid:false}
].map(Object.freeze);

/** Install once without moving doors, original actors, flora or route coordinates. */
export function installStation(town){
 if(!town?.objects||!town?.tiles)return false;
 if(town.objects.some(o=>o.id===TRAIN_STATION.id))return true;
 town.objects.push({...TRAIN_STATION,opts:{...TRAIN_STATION.opts},hitbox:{...TRAIN_STATION.hitbox}},...props.map(o=>({...o})));
 const pave=(x,y,k='stone')=>{if(town.tiles[y]?.[x]&&town.tiles[y][x]!=='water')town.tiles[y][x]=k;};
 for(let x=21;x<=34;x++)pave(x,26,x<=27?'path':'stone');
 for(let x=29;x<=34;x++)pave(x,25);
 for(let x=26;x<=39;x++)pave(x,28,'sand');
 for(let x=30;x<=38;x++)pave(x,27,'stone');
 return true;
}

const C={ink:'#433943',stoneShadow:'#786557',stone:'#b19778',light:'#e6c19a',plaster:'#dfbc94',
 white:'#f0d7b3',red:'#9c5e51',clay:'#b87359',clayLight:'#d09874',gutter:'#664a48',
 wood:'#846354',paleWood:'#ba8f68',lamp:'#efd59b',tealD:'#354f54',teal:'#54736e',
 sage:'#768a6b',tealL:'#97a796',brass:'#cda571'};
const r=(g,c,x,y,w=1,h=1)=>{if(w>0&&h>0){g.fillStyle=c;g.fillRect(Math.floor(x),Math.floor(y),w,h);}};
function p(g,c,pts){
 const lo=Math.min(...pts.map(v=>v[1])),hi=Math.max(...pts.map(v=>v[1]));
 for(let y=lo;y<hi;y++){
  const xs=[];
  for(let i=0,j=pts.length-1;i<pts.length;j=i++){
   const [x0,y0]=pts[j],[x1,y1]=pts[i],v=y+.5;
   if((y0>v)!==(y1>v))xs.push(x0+(v-y0)*(x1-x0)/(y1-y0));
  }
  xs.sort((a,b)=>a-b);
  for(let i=0;i<xs.length-1;i+=2){const u=Math.ceil(xs[i]-.5);r(g,c,u,y,Math.ceil(xs[i+1]-.5)-u,1);}
 }
}
function oval(g,c,x,y,a,b){
 for(let j=-b;j<=b;j++){const w=Math.floor(a*Math.sqrt(1-j*j/(b+.4)**2));r(g,c,x-w,y+j,2*w+1);}
}
function bind(g,x,y,w,h,body,hi,vert=false){
 r(g,C.ink,x,y,w,h);r(g,body,x+1,y+1,w-2,h-2);
 r(g,hi,x+1,y+1,vert?1:w-2,vert?h-2:1);
}
function legs(g,x,y,w,h,color=C.wood){
 bind(g,x,y,4,h,color,C.paleWood,true);bind(g,x+w-4,y,4,h,color,C.paleWood,true);
 r(g,color,x+4,y+h-5,w-8,2);
}
function letter(g,x,y,k,c){
 const m={S:['111','100','111','001','111'],A:['010','101','111','101','101'],L:['100','100','100','100','111'],T:['111','010','010','010','010'],R:['110','101','110','101','101'],E:['111','100','110','100','111'],N:['101','111','111','111','101']};
 for(const [j,row] of m[k].entries())for(const [i,v] of Array.from(row).entries())if(v==='1')r(g,c,x+i,y+j);
}
function stucco(g,x,y,w,h){
 r(g,C.plaster,x,y,w,h);
 r(g,'#cb9e82',x+w-5,y,5,h);r(g,'#f1cb9f',x+2,y,1,h);
 for(let i=0;i<18;i++){
  const a=3+(i*37)%(w-6),b=2+(i*17)%(h-4);
  r(g,i%4?'#d1ac88':'#eed0a6',x+a,y+b,2+(i%3),1);
 }
}
function window(g,x,y,open){
 r(g,C.ink,x-1,y-2,16,19);r(g,C.light,x,y-2,14,2);
 r(g,open?'#79948d':'#5f615f',x+1,y+1,12,13);
 if(open){
  r(g,'#dcd3a0',x+2,y+2,10,5);r(g,'#a8b7a0',x+2,y+8,10,4);
  r(g,C.tealD,x+6,y+1,2,13);r(g,C.tealD,x+1,y+6,12,2);
  r(g,'#bfc4a2',x+3,y+3,1,2);r(g,'#d6b38b',x+9,y+8,2,1);
 }else{
  bind(g,x+1,y+1,7,13,C.teal,C.tealL,true);bind(g,x+7,y+1,6,13,C.teal,C.tealL,true);
  r(g,C.tealD,x+2,y+7,10,2);r(g,'#b89c71',x+6,y+8,2,1);
 }
 r(g,C.stone,x-2,y+15,18,3);r(g,C.light,x-2,y+15,18,1);
}
function lantern(g,x,y,open){
 r(g,C.ink,x+2,y-2,6,3);r(g,C.stoneShadow,x+6,y-2,3,1);
 r(g,C.tealD,x,y+1,7,8);r(g,open?'#dca95e':'#8c8568',x+1,y+2,5,6);
 r(g,open?'#f7dc9b':'#b2a581',x+2,y+2,3,4);r(g,C.ink,x-1,y+8,9,2);
 r(g,C.brass,x,y+8,7,1);if(open)r(g,'#fff2b8',x+3,y+3,2,4);
}
function pot(g,x,y){
 p(g,C.ink,[[x-5,y-7],[x+5,y-7],[x+4,y-2],[x+2,y],[x-3,y],[x-4,y-2]]);
 p(g,C.clay,[[x-4,y-6],[x+4,y-6],[x+3,y-2],[x+1,y-1],[x-3,y-1]]);
 r(g,C.clayLight,x-4,y-6,8,1);r(g,'#755752',x-3,y-3,6,1);
 p(g,C.tealD,[[x-5,y-9],[x-5,y-12],[x-2,y-11],[x-3,y-15],[x+1,y-14],[x+2,y-11],[x+5,y-12],[x+5,y-10],[x+1,y-6],[x-2,y-7]]);
 r(g,C.sage,x-3,y-10,3,2);r(g,C.tealL,x-1,y-14,2,2);
}
function platformHouse(g,open){
 // Broad stone-step apron; center of lowest step lines up with approach tile (32,25).
 oval(g,'#51483f65',3,0,45,5);r(g,C.ink,-41,-5,82,9);r(g,C.stoneShadow,-40,-5,80,7);
 r(g,'#b99c7b',-40,-6,80,5);r(g,C.light,-40,-6,80,1);
 for(let i=-38;i<40;i+=8){r(g,'#917765',i,-3,1,3);r(g,'#c6a889',i+1,-1,6,1);}
 r(g,C.ink,-35,-42,70,37);stucco(g,-34,-40,68,33);
 r(g,C.stoneShadow,-35,-10,70,4);r(g,C.stone,-34,-10,68,2);r(g,C.light,-34,-10,68,1);
 for(let v=-39;v<=-12;v+=5)for(const d of [-1,1]){
  const x=d<0?-34:30;r(g,'#bea084',x,v,4,4);r(g,'#e5bf98',x,v,4,1);
 }
 // Short terracotta roof with an off-centre chimney and fascia.
 r(g,C.ink,17,-64,11,29);stucco(g,18,-63,9,26);r(g,C.red,16,-65,13,3);r(g,C.clayLight,16,-65,13,1);
 p(g,C.ink,[[-44,-38],[-36,-47],[-23,-56],[-12,-59],[4,-61],[21,-56],[33,-49],[43,-39],[44,-37],[-44,-36]]);
 p(g,C.clay,[[-42,-39],[-34,-47],[-22,-54],[-11,-57],[4,-60],[20,-55],[32,-48],[41,-39]]);
 for(let j=0;j<4;j++){
  const y=-56+j*5,left=-14-j*7,right=16+j*7;
  for(let x=left;x<right;x+=4){
   r(g,((x*3+y*7)&7)<3?C.red:'#b37159',x,y,3,4);r(g,C.clayLight,x,y,2,1);r(g,'#95594f',x,y+3,3,1);
  }
 }
 p(g,C.gutter,[[-42,-40],[-24,-42],[19,-42],[41,-40],[43,-37],[-43,-37]]);
 r(g,C.clayLight,-39,-40,77,1);
 // Salt-white station tile over the arched doorway.
 bind(g,-9,-38,18,9,C.teal,'#a7b49b');r(g,'#ccbb96',-7,-37,14,7);
 for(const [i,l] of Array.from('SAL').entries())letter(g,-6+i*4,-36,l,C.tealD);
 window(g,-30,-30,open);window(g,16,-30,open);
 // Tall arch: the old station is closed by a cross-brace and visibly red non-signal.
 for(let j=0;j<22;j++){
  const inset=j<6?6-j:0;
  r(g,j<3?C.light:C.stoneShadow,-9+inset,-29+j,18-2*inset);
 }
 for(let j=0;j<19;j++){
  const inset=j<5?5-j:0;
  r(g,open?'#3a4b4d':'#5d4948',-7+inset,-27+j,14-2*inset);
 }
 if(open){
  r(g,'#c79868',-5,-21,10,13);r(g,'#e5bf82',-4,-20,8,7);
  r(g,C.tealD,-6,-22,3,14);r(g,C.teal,-6,-21,1,13);r(g,C.tealD,4,-21,3,13);
  r(g,'#a3735e',-4,-13,8,1);r(g,'#b88564',-3,-10,6,1);r(g,'#f1cb89',-3,-15,6,2);
 }else{
  for(const [x,h,c] of [[-5,15,C.wood],[-3,17,C.paleWood],[-1,17,C.wood],[1,17,C.paleWood],[3,15,C.wood],[5,13,C.wood]])r(g,c,x,-8-h,2,h);
  p(g,'#5d574e',[[-7,-23],[-5,-24],[7,-14],[6,-12],[-7,-21]]);
  p(g,'#b79971',[[-6,-23],[-5,-23],[5,-15],[5,-14],[3,-15],[-6,-22]]);
  r(g,C.brass,4,-19,2,2);
 }
 r(g,C.stoneShadow,-10,-8,20,3);r(g,C.light,-9,-8,18,1);
 lantern(g,-12,-23,open);lantern(g,8,-23,open);
 // Waiting bench, clay planters and worn station slate.
 legs(g,-37,-11,19,9);bind(g,-37,-15,19,6,C.teal,C.tealL);bind(g,-38,-9,21,4,C.teal,C.tealL);
 pot(g,33,-4);pot(g,13,-4);
 if(!open){
  r(g,C.ink,22,-9,7,5);r(g,'#b39a79',23,-9,6,3);r(g,'#8e7861',24,-7,4,1);
 }
}
function ballast(g,seed){
 r(g,'#928473',0,-11,16,12);r(g,'#ad987f',0,-10,16,11);
 for(let i=0;i<8;i++){
  const x=(i*5+seed)%16,y=-9+(i*7)%10;
  r(g,i%3===0?'#807768':i%3===1?'#bdad89':'#9a9480',x,y,i%2?1:2,1);
 }
 for(const x of [2,10]){
  r(g,'#66574e',x,-10,4,10);r(g,'#92705b',x,-9,3,8);r(g,'#b58c69',x,-9,1,8);
 }
 for(const y of [-8,-3]){
  r(g,'#63595a',0,y,16,3);r(g,'#9b9090',0,y,16,1);r(g,'#b1aa9b',2,y,6,1);
 }
}
function buffer(g){
 p(g,C.ink,[[-2,-1],[0,-9],[2,-10],[3,-8],[2,-3],[6,-3],[7,0]]);
 r(g,C.wood,0,-8,2,7);r(g,C.clay,0,-8,3,2);r(g,'#d4ad81',0,-8,3,1);
}
function wheel(g,x,y,a){
 oval(g,C.ink,x,y,a,a);oval(g,'#596361',x,y,a-1,a-1);oval(g,'#8f8276',x,y,a-3,a-3);
 r(g,'#c2af8a',x-1,y-1,2,2);r(g,'#5b605e',x+a-2,y-1,2,1);
}
function loco(g,time){
 // Compact signal-green diesel with a cream band and tiny salt-line number plate.
 oval(g,'#473c3890',-3,-1,46,3);
 r(g,C.ink,-46,-22,85,16);r(g,C.tealD,-45,-20,84,12);
 p(g,C.ink,[[-41,-21],[-34,-28],[-28,-28],[-25,-31],[-6,-31],[-3,-28],[19,-26],[32,-23],[39,-17],[38,-8],[-46,-8]]);
 p(g,C.teal,[[-40,-20],[-34,-26],[-27,-26],[-24,-29],[-7,-29],[-4,-26],[18,-24],[31,-21],[37,-16],[36,-9],[-45,-9]]);
 p(g,'#819d87',[[-39,-20],[-34,-25],[-25,-25],[-22,-28],[-8,-28],[-5,-25],[17,-23],[27,-21],[26,-20]]);
 r(g,C.tealD,-35,-24,24,3);r(g,C.tealL,-34,-24,20,1);
 r(g,C.tealD,-31,-22,14,10);r(g,'#739392',-30,-21,12,8);r(g,'#c6c6a2',-28,-20,8,5);r(g,'#596e6b',-24,-21,1,8);r(g,'#d7cfa8',-29,-20,2,1);
 r(g,'#eadcb1',-43,-13,77,3);r(g,'#c5b88b',-42,-11,73,1);
 for(let i=0;i<5;i++){r(g,'#3e5e5d',-1+i*3,-21,2,6);r(g,'#a2ad8b',-1+i*3,-21,1,5);}
 bind(g,19,-18,8,5,C.red,C.clayLight);r(g,C.lamp,21,-17,4,1);r(g,C.lamp,23,-16,1,1);
 r(g,C.ink,36,-16,3,3);r(g,'#f0d59a',37,-16,2,2);r(g,C.red,36,-9,4,3);
 r(g,C.ink,-40,-8,76,4);r(g,'#7c715e',-38,-7,73,1);
 for(const x of [-34,-20,16,29])wheel(g,x,-4,4);
 r(g,'#ad8e71',-34,-4,15,1);r(g,'#ad8e71',16,-4,14,1);
 r(g,C.ink,4,-29,5,6);r(g,'#889388',4,-30,5,1);r(g,C.tealD,5,-29,3,5);
 if(time>0)for(let i=0;i<3;i++){const f=(Math.floor(time/115)+i*4)%18;oval(g,['#dbc8a166','#ecdabc85','#f3e5ca79'][i],8+f,-30-f,1+(f>>2),1+(f>>3));}
}
function sign(g,open){
 legs(g,-8,-10,17,14);bind(g,-11,-16,23,10,C.tealD,C.tealL);
 for(const [i,l] of Array.from('TREN').entries())letter(g,-9+i*4,-13,l,C.lamp);
 r(g,open?'#b9d3a6':'#d99b76',8,-12,2,3);r(g,C.brass,8,-12,2,1);
}

/** Draw with the existing bridge-unit Art context; the emitted pixels are native 16/tile. */
export function paintStation(g,k,x,y,{unlocked=false,time=0}={}){
 if(!KINDS.has(k))return false;
 if(k==='estuary-locomotive'&&!unlocked)return true;
 g.save();
 if(k==='estuary-rail'){g.translate(x,y+30);g.scale(2,2);ballast(g,Math.abs((x/32|0)*7)%16);}
 else{
  g.translate(x+16,y+30);g.scale(2,2);
  if(k==='estuary-station')platformHouse(g,unlocked);
  else if(k==='estuary-buffer')buffer(g);
  else if(k==='estuary-locomotive')loco(g,time);
  else sign(g,unlocked);
 }
 g.restore();return true;
}
