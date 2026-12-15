// Sprites del Alisio. Coordenadas locales en píxeles desde el pie del objeto.
function brushes(g,seed){
 let n=seed|0
 const rand=m=>((n=Math.imul(n,1664525)+1013904223>>>0)>>>8)%m
 const box=(c,x,y,w=1,h=1)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)}
 function oval(c,x,y,w,h){
  for(let i=-h;i<=h;i++){
   const a=Math.round(w*Math.sqrt(1-i*i/((h+.4)**2)))
   box(c,x-a,y+i,a*2+1)
  }
 }
 function line(c,x,y,u,v,r=1){
  const k=Math.ceil(Math.max(Math.abs(u-x),Math.abs(v-y)))||1
  for(let i=0;i<=k;i++)box(c,x+(u-x)*i/k,y+(v-y)*i/k,r,r)
 }
 return [box,oval,line,rand]
}
const ink='#422e40', timber='#743d34',honey='#df9352',cream='#ffdf98'
import {illustrated} from './illustration.mjs'
import {drawCrop,drawFurrow} from './farm-crops.mjs'
import {stampPerson} from './farm-actors.mjs'
import {drawFarmObject} from './farm-objects.mjs'
import {drawPlazaObject} from './plaza-art.mjs'
import {drawGrottoOre,drawGrottoTile} from './grotto-art.mjs'
import {drawHero} from './hero-art.mjs'
import {drawNeighbor} from './neighbors-art.mjs'
import {drawVillageHouse} from './village-houses.mjs'
import {drawWildlife} from './wildlife-art.mjs'
import {frameKey} from './motion.mjs'
import {frames} from './frames.mjs'
import {frames as triple} from './frames3.mjs'
const atlas=new Image(),large=new Image()
atlas.src=new URL('./atlas.png',import.meta.url).href
await atlas.decode()
let density=2,loaded=false
export function resolution(zoom){
 density=zoom===3?3:2
 if(density===3&&!large.src){
  large.onload=()=>{loaded=true}
  large.src=new URL('./atlas3.png',import.meta.url).href
 }
 return density===3&&loaded?3:2
}
function stamp(g,key,x,y){
 const scale=density===3&&loaded?3:2
 const frame=(scale===3?triple:frames)[key]
 if(!frame)return false
 const [u,v,w,h,cx,cy]=frame
 g.drawImage(scale===3?large:atlas,u,v,w,h,Math.round(x-cx),Math.round(y-cy),w/scale,h/scale)
 return true
}
export function sprite(g,k,x,y,o){
 const t=o.time||0
 if(k==='mill'){mill(g,x+16,y+24,o);return true}
 const season=['spring','summer','autumn','winter'].indexOf(o.season)
 let id=k
 if(k==='flower'&&o.seed%6)id+=''+(o.seed%6)
 if(k==='tree')id=(o.fruit?'fruit':o.seed%2?'oak':'tree')+season
 if(k==='pine'||k==='bush')id+=season
 if(k==='crop'){if(drawCrop(g,x,y,o))return true;id=o.crop+o.stage}
 if(k==='ore'){if(drawGrottoOre(g,x,y,o))return true;id=o.ore||'copper'}
 if(k==='fence'&&o.dir==='down')id='rail'
 if(k==='farmhouse'&&o.label?.startsWith('Casa de'))id='villa'
 if(k==='shop'&&o.label?.includes('Taller'))id='forge'
 if(drawVillageHouse(g,k,x,y,o,season))return true
 if(drawWildlife(g,k,x,y,o))return true
 if(illustrated(g,['villa','forge'].includes(id)?id:k,x,y,o,season))return true
 if(drawPlazaObject(g,k,x,y,o,season))return true
 if(drawFarmObject(g,k,x,y,o,season))return true
 if(k==='enemy'){
  id=o.type;y+=t?Math.round((o.alert?1:2)*Math.sin(t*(o.alert?.024:.009))):0
  if(o.alert){
   const [b]=brushes(g,1)
   if(t)y-=Math.round(2*Math.sin(t*.019))
   b('#ff521e',x+14,y-20,5,11);b(cream,x+15,y-19,2,7);b('#ff521e',x+14,y-7,5,4)
  }
 }
 if(k==='torch'||k==='lantern'){
  const glow=g.createRadialGradient(x+16,y,1,x+16,y,65)
  glow.addColorStop(0,'#ffb441a8');glow.addColorStop(1,'#ff942500')
  g.fillStyle=glow;g.fillRect(x-49,y-65,130,130)
  if(t)y+=Math.round(Math.sin(t*.013))
 }
 if(['flower','weeds','crop'].includes(k)&&t)x+=Math.round(Math.sin(t*.003+o.seed))
 const building=['shop','farmhouse','barn'].includes(k)
 return stamp(g,id,x+16,y+(building?15:k==='fish'?20:25))
}
export function person(g,x,y,o){
 const key=frameKey(o)
 const [,oval]=brushes(g,0)
 oval('#182e4255',x+16,y+28,12,4)
 if(drawHero(g,x,y,key)||drawNeighbor(g,x,y,o))return key
 const scale=density===3&&loaded?3:2
 stampPerson(g,scale===3?large:atlas,(scale===3?triple:frames)[key],key,scale,x+16,y+29)
 return key
}
export function terrain(g,k,x,y,o){
 const [b,e,l,r]=brushes(g,o.seed*17713)
 const detail=()=>stamp(g,'tile'+k+(o.seed%8),x+16,y+16)
 if(k==='stone'){
  // Hand-cut limestone: staggered joints, lit top lip and subdued moss.
  const grout='#877967';b(grout,x,y,32,32)
  g.save();g.beginPath();g.rect(x,y,32,32);g.clip()
  for(let row=0;row<3;row++){
   const Y=y+[0,10,21][row],h=[9,10,10][row],shift=row%2?6:0
   for(let i=-1;i<3;i++){
    const u=x+i*15+shift,w=14,p=['#cabe9b','#d3c4a0','#b9ac8c','#cdb899'][r(4)]
    b('#a39479',u,Y+1,w,h);b(p,u+1,Y,w-2,h)
    b('#e5d6ae',u+2,Y,w-4,1);b('#94866e',u+2,Y+h-1,w-4,1)
    b('#9d927c',u+1+r(9),Y+2+r(4),1+r(3),1)
    if(r(4)===1)b('#9d9a74',u+4+r(6),Y+h-2,2,1)
   }
  }
  g.restore();return true
 }
 if(k==='bridge'){
  const {n,s,w,e}=o.bridge||{},vert=(n||s)&&!(w||e)
  const plank=['#aa734f','#b67d52','#c2915f','#b9855a']
  b('#735044',x,y,32,32)
  if(vert){
   for(let i=0;i<32;i+=8){
    b(plank[r(4)],x+i,y,7,32);b('#d6a477',x+i,y+1,1,29);
    for(let j=0;j<3;j++){b('#9a6b50',x+i+2,y+2+r(25),1,3+r(3));}
    if(r(2))b('#6e5f54',x+i+4,y+2,1,2)
   }
  }else{
   for(let i=0;i<32;i+=8){
    b(plank[r(4)],x,y+i,32,7);b('#d6a477',x+1,y+i,29,1)
    for(let j=0;j<3;j++){b('#9a6b50',x+2+r(25),y+i+2,3+r(3),1);}
    if(r(2))b('#6e5f54',x+2,y+i+4,2,1)
   }
  }
  if(!n){b('#8f6249',x,y,32,2);b('#d4a36f',x+1,y,29,1)}
  if(!s){b('#755041',x,y+29,32,3);b('#98694d',x,y+29,32,1)}
  if(vert&&!w)b('#835742',x,y,2,32);
  if(vert&&!e)b('#835742',x+30,y,2,32);
  return true
 }
 if(k==='woodFloor'){
  // Wide, worn honey-toned planks instead of repeating blocks.
  const boards=['#b5794e','#bd8758','#c19162','#b77f54']
  b('#80593f',x,y,32,32)
  for(let j=0;j<4;j++){
   const Y=y+j*8,offset=4+((y>>5)*17+j*11+(x>>5)%2*13)%24;
   b(boards[(r(4)+j)%4],x,Y,32,7)
   b('#d5a676',x,Y,32)
   if(((x>>5)+j)%3!==1){b('#91674e',x+offset,Y+1,1,6);b('#d2a379',x+offset+1,Y+2,1,4)}
   for(let i=0;i<4;i++){const u=2+r(25);b(i===0?'#976747':'#a87955',x+u,Y+2+r(4),2+r(4));}
  }
  return true
 }
 if(k==='water'){
  const t=(o.time||0)/800
  b('#209eab',x,y,32,32);detail()
  for(let i=0;i<9;i++){
   let u=x+3+r(20)+Math.round(3*Math.sin(t+i)),v=y+r(31)
   b(i%3?'#3ac0bc':'#137f9e',u,v,3+r(7),2)
   if(i%4===0)b('#a4f3dc',u+1,v,4)
  }
  return true
 }
 if(k==='void'||k==='wall'){
  b('#242336',x,y,32,32)
  if(k==='wall'){
   b('#e3ab6d',x,y,32,32)
   for(let i=0;i<32;i+=8){b('#ae6746',x,y+i,32);b('#ffcf89',x,y+i+1,32)}
   b(timber,x,y,4,32)
   if(y===320&&x%128===0){b(ink,x+5,y,23,30);b('#62b8c2',x+7,y+2,19,25);b(cream,x+16,y+2,2,25);b(cream,x+7,y+14,19,2)}
  }
  return true
 }
 if(drawGrottoTile(g,k,x,y,o))return true
 if(k==='wet'||k==='tilled'){drawFurrow(g,x,y,o,k==='wet');return true}
 if(!['grass','darkGrass','path','sand'].includes(k)||!['spring','summer'].includes(o.season))return false
 let grass=k.endsWith('rass')
 let c=grass?k==='grass'?'#99cb4a':'#76b64a':k==='sand'?'#f8d793':'#ecb970'
 b(c,x,y,32,32);detail()
 for(let j=0;j<10;j++){
  const u=x+r(27),v=y+r(28)
  b(j%2?'#ffffff19':'#77353013',u,v,r(5)+1,2)
  if(grass&&j%4===0){
   b('#488b4777',u,v,1,3);b('#e2f872',u+2,v-1,1,3);b('#518c4788',u+3,v+1,2)
  }
 }
 return true
}
import {faces,palette} from './molino.mjs'
let tower
function mill(g,x,y,o){
 const [b,e,l]=brushes(g,1)
 if(!tower){
  tower=document.createElement('canvas');tower.width=96;tower.height=144
  const p=tower.getContext('2d')
  for(const [color,pts] of faces){
   p.fillStyle=palette[color]
   const ys=pts.map(a=>a[1])
   for(let v=Math.min(...ys);v<Math.max(...ys);v++){
    const xs=[]
    pts.forEach(([a,h],i)=>{
     const [u,w]=pts[(i+1)%pts.length]
     if((h>v)!==(w>v))xs.push(Math.round(a+(u-a)*(v+.5-h)/(w-h)))
    })
    if(xs.length===2)p.fillRect(48+Math.min(...xs),126+v,Math.abs(xs[0]-xs[1]),1)
   }
  }
 }
 e('#24343d55',x+6,y,42,12)
 g.drawImage(tower,x-48,y-126)
 // Pixel details on the curved façade
 e(ink,x,y-9,11,10);b(ink,x-11,y-9,22,22)
 e('#a45130',x,y-9,9,8);b(timber,x-9,y-9,18,21)
 for(let j=0;j<5;j++)b('#be6638',x-9+j*4,y-8,3,20)
 b(ink,x-9,y-6,19,2);b(cream,x+5,y+2,3,3);b('#864037',x-13,y+12,26,3)
 for(let i=0;i<16;i++)b('#b65b3944',x+12+i%4*4,y-16+(i*7)%23,4,2)
 if(!o.fixed){
  for(let i=0;i<5;i++)l('#774639',x-24+i%2*4,y-42+i*5,x-20-i%2*4,y-37+i*5,2)
  l(timber,x-12,y-12,x+13,y-20,5);l(honey,x-12,y-12,x+13,y-20,2)
 }
 y-=86
 for(let d=0;d<4;d++){
  const a=d*Math.PI/2+(o.fixed?o.time*.00055:.61)
  const point=(u,v)=>[x+u*Math.cos(a)-v*Math.sin(a),y+u*Math.sin(a)+v*Math.cos(a)]
  const end=!o.fixed&&d%2?18:54
  for(let i=12;i<end;i++){
   l(i%8===0?timber:o.fixed?cream:'#b88963',...point(i,0),...point(i,10),2)
  }
  l(ink,x,y,...point(end,0),4);l(honey,x,y,...point(end,0),2)
 }
 e(ink,x,y,6,6);e(honey,x-1,y-1,4,4)
}
export function interior(g){
 const [b,e,l,r]=brushes(g,197)
 g.save();g.translate(416,384)
 // Woven carpets
 function rug(x,y,w,h,body){
  b('#60343b77',x+2,y+3,w,h)
  for(let i=0;i<5;i++)b([ink,cream,body,'#eda951',body][i],x+i*2,y+i*2,w-4*i,h-4*i)
  for(let i=12;i<w-10;i+=8){
   b(cream,x+i,y+4,3,2);b(cream,x+i,y+h-6,3,2)
   b('#e9b873',x+i,y-2,2,3);b('#e9b873',x+i,y+h,2,3)
  }
  for(let i=0;i<3;i++)for(let d of [-1,1])for(let f of [-1,1])
   l(i%2?body:cream,x+w/2,y+h/2+d*(20-i*4),x+w/2+f*(31-i*6),y+h/2,2)
 }
 rug(135,85,210,90,'#ac4344');rug(297,18,126,78,'#337b76')
 b('#653443',0,-6,480,9)
 for(let x of [0,468]){
  b(ink,x,0,12,224);b(timber,x+1,0,10,224);b(honey,x+1,0,2,224)
 }
 for(let x of [14,282]){
  b(ink,x,-39,52,61);b(timber,x+2,-37,48,57)
  for(let j=0;j<3;j++){
   let y=-24+j*18
   b('#432c36',x+4,y-10,44,13)
   for(let i=0;i<10;i++){
    let h=r(6)+6
    b(['#ce5b32','#dfb250','#549788','#80435a'][r(4)],x+5+i*4,y+3-h,3,h)
    b(cream,x+5+i*4,y,3)
   }
   b(honey,x+1,y+3,50,2)
  }
 }
 for(let x of [112,240,368]){
  for(let d of [-1,1]){
   b('#92313c',x+16*d-3,-69,7,40)
   b('#eb7343',x+16*d-2,-69,3,38)
   b(cream,x+16*d-4,-44,9,3)
  }
  b(timber,x-22,-70,44,3);b(honey,x-18,-31,36,3)
 }
 for(let i=0;i<4;i++)b(i%2?timber:honey,214,199+i*6,52,6)
 for(let x of [50,401]){
  b(ink,x,172,40,32);b(timber,x+2,174,36,27)
  for(let j=0;j<5;j++)b('#c66737',x+3,174+j*4,34,3)
  b(cream,x+10,176,19,14);e('#368072',x+28,184,6,6)
 }
 g.restore()
}
