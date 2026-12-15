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
const cache=new Map()
function paint(g,k,o){
 const [b,e,l,r]=brushes(g,o.seed)
 function beam(x,y,w,h){
  b(ink,x,y,w,h);b(timber,x+1,y+1,w-2,h-2);b(honey,x+1,y+1,w-2,1)
  if(h>w)b('#ae5a37',x+1,y+2,1,h-3)
 }
 function leaf(x,y,c='#649e38'){
  l('#235746',x,y,x+4,y-4,3);l(c,x,y-1,x+4,y-5,2);b('#d6e959',x+3,y-5,2)
 }
 function bloom(x,y,c){
  e('#86394a',x,y,2,2);e(c,x,y-1,2,1);b('#fff6a5',x-1,y-2,2)
 }
 if(k==='farmhouse'||k==='shop'){
  e('#27364655',5,-1,60,8)
  b(ink,-53,-54,106,54);b('#dfa06a',-51,-52,102,49)
  b('#ffdc97',-50,-39,98,30)
  for(let i=0;i<56;i++)b('#efbb78',r(95)-49,r(27)-37,r(5)+1,2)
  for(let i=-50;i<48;i+=9){
   b('#866064',i,-8,8,7);b('#bf8773',i,-8,7,4);b('#ffd99c',i,-8,6)
  }
  for(const x of [-52,-14,10,47])beam(x,-49,6,47)
  function windowAt(x,y,w,h){
   b(timber,x-2,y-2,w+4,h+5);b('#493451',x,y,w,h)
   b('#328291',x+1,y+2,w-2,h-3);b('#78cebe',x+1,y+2,w-2,4)
   for(let i=2;i<w-5;i+=8)l('#fef1bc',x+i,y+7,x+i+4,y+3)
   b(cream,x+w/2-1,y,2,h);b(cream,x,y+7,w)
   beam(x-3,y+h,w+6,4)
  }
  for(const x of [-32,31]){
   for(const u of [x-15,x+10]){
    b('#254348',u,-35,6,19)
    for(let i=0;i<6;i++)b('#419483',u+1,-34+i*3,4,2)
   }
   windowAt(x-9,-34,18,16)
   beam(x-12,-15,24,6)
   for(let i=0;i<17;i++){let u=x+r(21)-11,y=-14-r(5);leaf(u-2,y);if(i%2)bloom(u,y-3,i%3?'#ff6460':'#fff4c4')}
  }
  e(ink,0,-28,11,10);b(ink,-11,-29,22,29)
  e('#ad5530',0,-28,8,8);b(timber,-8,-28,16,27)
  for(let x=-7;x<8;x+=4)b('#bf6535',x,-28,3,26)
  windowAt(-5,-31,10,10);b('#ffd36a',5,-13,3,3)
  for(let i=0;i<3;i++)beam(-14-i*2,-3+i*3,28+i*4,4)
  b(ink,24,-100,16,39);b('#b85741',26,-98,12,35)
  for(let i=0;i<7;i++)b('#ef9861',26+r(5),-97+i*4,7,3)
  beam(21,-102,22,6)
  function roof(x,y,w,h){
   for(let i=0;i<h;i++){
    const a=w+Math.floor(i*.57)
    b(ink,x-a-3,y+i,2*a+7)
    b(['#ffab60','#ef7640','#e15a33','#cc4732','#b83a30','#842e34'][i%6],x-a,y+i,2*a+1)
    for(let j=-w+2;j<w;j+=8){
     let u=x+Math.round(j*a/w)
     b('#963034',u,y+i,2);b(i%6<3?'#ffbd70':'#f5743e',u+2,y+i,2)
    }
   }
   beam(x-w-2,y-3,2*w+5,5)
   let a=w+Math.floor(h*.57)
   beam(x-a-3,y+h,2*a+7,7)
   for(let j=-a+3;j<a;j+=8)b('#562d37',x+j,y+h+4,4,5)
  }
  roof(0,-91,37,43)
  for(let i=0;i<35;i++){
   let w=Math.floor(i*.79)
   b(ink,-w-3,-82+i,2*w+7)
   b('#f3b368',-w,-82+i,2*w+1)
  }
  for(let d of [-1,1]){
   l(ink,-3,-86,d*29-3,-50,7);l('#b13b2c',-2,-86,d*29-2,-50,5);l('#ffb15e',0,-86,d*29,-50,2)
  }
  windowAt(-7,-66,14,14)
  for(let i=0;i<28;i++)leaf(-53+r(10),-38+r(16),'#81b636')
  if(k==='shop')for(let j=0;j<14;j++){
   let c=j%2?cream:o.label.includes('Taller')?'#317884':'#df4938'
   b(c,j*8-56,-45,8,11);e(c,j*8-52,-34,4,3)
  }
 }else if(k==='tree'||k==='bush'){
  const small=k==='bush'
  e('#16434455',3,0,small?16:27,5)
  if(!small){
   for(let d of [-1,1]){
    l(ink,-5,-34,d*11-4,-6,9);l(timber,-3,-33,d*10-3,-6,6)
    l(ink,-3,-26,d*19,-47,6);l(honey,-2,-26,d*19,-47,2)
   }
   beam(-7,-45,14,44);l('#bb6535',-5,-23,-10,-2,3)
  }
  const cols=({autumn:['#79344a','#b54230','#ed702b','#ffa631','#ffe05a'],winter:['#294156','#487582','#79a6a6','#c5dfdf','#f4faff']})[o.season]||['#154444','#206445','#388442','#79b534','#c3df43']
  const clusters=small?[[0,-10,14]]:[[0,-39,24],[-17,-43,16],[18,-45,17],[9,-57,20],[-13,-58,18],[0,-71,15]]
  for(let [x,y,a] of clusters){
   x+=r(7)-3
   e(cols[0],x,y,a+2,a-2)
   for(let j=0;j<4;j++){
    const w=a-j*2
    e(cols[j+1],x-j,y-3*j,w,Math.max(2,w-4))
    for(let i=0;i<32;i++){
     let u=r(w*2)-w,v=Math.floor(Math.sqrt(w*w-u*u)*.7)
     e(cols[j+1],x+u-j,y+v-j*3+r(4)-2,2+r(3),2)
     b(cols[Math.min(4,j+2)],x+u-j,y+v-j*3-r(6),3,2)
    }
   }
  }
  for(let i=0;i<(small?22:128);i++){
   const x=r(small?26:57)-(small?13:28),y=small?-r(13)-5:-r(38)-33
   if(!small&&Math.abs(x)>19&&y<-59)continue
   const c=r(3)
   l(cols[c+1],x,y,x+2,y-2,3);l(cols[c+2],x,y-1,x+2,y-3,2)
  }
  if(o.fruit||small)for(let i=0;i<9;i++){
   let x=r(small?23:46)-(small?12:23),y=small?-7-r(9):-32-r(28)
   bloom(x,y,small?'#ff7670':'#ff922d')
  }
 }else if(k==='flower'||k==='weeds'){
  for(let i=0;i<11;i++){
   let x=r(24)-12,y=-3-r(13)
   l('#317043',x,0,x+i%4-2,y,2);l('#a9d841',x,-2,x+i%4-2,y-2)
   if(k==='flower'&&i%2)bloom(x,y-2,['#ff7478','#fffce4','#ffa629'][o.seed%3])
  }
 }else if(k==='crop'){
  const a=o.stage,h=5+a*5
  e('#46233766',0,-1,10,3)
  const vine=['bean','snowpea','corn','wheat'].includes(o.crop)
  if(vine&&a)beam(-2,-h-9,4,h+8)
  for(let i=0;i<3+a*3;i++){
   let x=r(16)-8,y=-r(h)
   l('#244639',0,-1,x,y,2);leaf(x-2,y,i%2?'#7fbd27':'#389643')
  }
  if(o.ready){
   if(vine)for(let i=0;i<4;i++){
    let x=i%2?5:-9,y=-h-4+i*3
    l('#29523d',x,y,x+2,y+9,4);l(['wheat','corn'].includes(o.crop)?'#ffb631':'#bbdf38',x,y,x+2,y+8,3);b(cream,x,y+1,1,6)
   }
   else if(o.crop==='berry'||o.crop==='wild')for(let i=0;i<9;i++)bloom(r(18)-9,-5-r(16),'#ff3e68')
   else{
    const c=({frost:'#a463b7',radish:'#ed3450',pumpkin:'#f5751f',melon:'#80c040'})[o.crop]||'#fff3bd'
    e(ink,0,-6,9,7);e('#b84d38',0,-6,8,6);e(c,-1,-7,7,5)
    for(let i=-4;i<=4;i+=4)b('#ffffff73',i,-10,2,6)
    leaf(-2,-12)
   }
  }
 }else if(k==='fence'){
  if(o.dir==='down'){beam(-3,-34,6,34);beam(-5,-20,10,22)}
  else{beam(-16,-14,32,5);beam(-16,-7,32,5);beam(-14,-19,7,20);b(cream,-14,-19,7,2);b('#ffc475',-11,-12)}
 }else if(k==='rock'||k==='ore'){
  for(let [x,y,a] of [[3,-7,10],[-7,-4,6],[9,-2,4]]){
   e(ink,x,y,a,a-2);e('#575267',x,y-1,a-1,a-3);e('#91879a',x-1,y-2,a-2,a-3)
   b('#d5c6b6',x-a+3,y-a+3,a-2,2)
   if(o.color)l(o.color,x-2,y,x+1,y-5,3)
  }
 }
}
const kinds=['farmhouse','shop','tree','bush','crop','flower','weeds','fence','rock','ore']
export function sprite(g,k,x,y,o){
 if(other(g,k,x,y,o))return true
 if(!kinds.includes(k))return false
 const id=[k,o.seed%19,o.crop,o.stage,o.fruit,o.dir,o.season,o.label,o.color].join('/')
 if(!cache.has(id)){
  const c=document.createElement('canvas'),big=k==='farmhouse'||k==='shop',tree=k==='tree'
  c.width=big?144:tree?88:40;c.height=big?120:tree?108:52
  const p=c.getContext('2d');p.translate(c.width/2,c.height-10)
  paint(p,k,{...o,seed:o.seed%19});cache.set(id,c)
 }
 const c=cache.get(id)
 const sway=['flower','weeds','crop'].includes(k)?Math.round(Math.sin(o.time*.003+o.seed)):0
 const cut=c.height-17
 if(sway){
  g.drawImage(c,0,0,c.width,cut,x+16-c.width/2+sway,y+38-c.height,c.width,cut)
  g.drawImage(c,0,cut,c.width,17,x+16-c.width/2,y+21,c.width,17)
 }else g.drawImage(c,x+16-c.width/2,y+38-c.height)
 return true
}

export function person(g,x,y,o){
 g.save();g.translate(Math.round(x+16),Math.round(y+29))
 const [b,e,l]=brushes(g,1),side=['left','right'].includes(o.dir),back=o.dir==='up'
 if(o.dir==='left')g.scale(-1,1)
 const stride=o.moving?Math.sin(o.time/(o.run?32:51)):0
 const step=Math.round(stride*(o.run?7:4)),a=o.action,p=o.progress||0
 const hit=Math.sin(Math.PI*p),bend=['plant','harvest','hoe'].includes(a)?8:3
 e('#172e424f',0,-1,12,3)
 for(let d of [-1,1]){
  const u=d*(side?step:4),v=Math.min(0,d*step)
  l(ink,d*3-3,-13,u-3,v-6,6);l('#46538b',d*3-2,-13,u-2,v-7,4)
  b(ink,u-3,v-5,7,5);b('#ac5536',u-2,v-4,5,2)
 }
 g.translate(side?Math.round(hit*5)+(o.run?2:0):0,Math.round(hit*bend-Math.abs(stride)*2))
 const shirt=({vera:'#b63f60',nil:'#478ba0',maia:'#994344',elio:'#7e5993'})[o.style]||'#16877f'
 e(ink,0,-18,8,9);b(shirt,-6,-23,13,12);b('#33446a',-6,-15,13,5)
 b('#f9ad46',-6,-23,13,3);b('#e14e2e',-5,-21,8,2)
 for(let d of [-1,1]){
  const u=side?-step*d:d*8,v=-14+(side?0:Math.round(d*step/2))
  l(ink,(side?0:d*6)-2,-21,u-2,v,5);l(shirt,(side?0:d*6)-1,-20,u-1,v,3);e('#ffb575',u,v+2,2,2)
 }
 e(ink,0,-31,10,9);e('#833e2e',0,-31,9,8)
 if(!back){
  const u=side?4:0
  e('#df774b',u,-29,side?6:8,6);e('#ffc48a',u,-30,side?6:8,6)
  for(let d of side?[1]:[-1,1]){b(ink,u+d*4,-31,2,4);b('#fff7ce',u+d*4,-31);b('#ef855f',u+d*5,-27,2)}
  b('#76382c',u,-25,2)
 }
 for(let i=-8;i<8;i+=4)b('#65322b',i,-37,4,back?11:4+i%3)
 if(o.style==='player'||o.style==='nil'){
  e(ink,0,-36,14,4);e(honey,0,-37,13,3);e(ink,0,-40,9,6)
  e(o.style==='nil'?'#308493':'#f6b740',0,-40,8,5)
  b('#ffdf73',-6,-43,10,2);b('#bb452b',-8,-39,17,3);b('#ffcf53',-12,-36,25,2);b(cream,-11,-36,8)
 }else{e(ink,0,-38,10,6);e(shirt,0,-39,9,5);e(cream,-6,-37,2,2)}
 if(a){
  const water=a==='water',fish=a==='fish',cut=a==='sword',low=['plant','harvest'].includes(a)
  let u=side?6+hit*7:4,v=-20+hit*(low?11:5)+(back?-8:side?0:4)
  l(ink,2,-20,u,v,5);l('#ffc58b',3,-19,u,v,3)
  if(water){b(ink,u,v,13,10);b('#51bfc9',u+1,v+1,11,7);l('#447d9b',u+10,v+4,u+19,v+hit*5,3)}
  else if(low)e('#f5cf54',u,v+4,3,3)
  else{
   let angle=fish?-1:cut?-2+p*3.4:a==='clear'?-1.4+hit*1.98:a==='pickaxe'?-2.8+hit*3.45:-2.3+hit*3.1
   if(!side)angle+=back?-1.95:.73
   let tx=u+Math.cos(angle)*21,ty=v+Math.sin(angle)*21
   l(ink,u-1,v-1,tx-1,ty-1,4);l(cut?'#d8fbff':honey,u,v,tx,ty,2)
   if(fish)l('#fff9db',tx,ty,37,2)
   else if(!cut){l(ink,tx-4,ty+3,tx+4,ty-5,4);l('#a9c5ce',tx-3,ty+4,tx+5,ty-4,2);if(a!=='pickaxe')b('#7590a1',tx-4,ty,6,a==='hoe'?5:8)}
  }
 }
 g.restore()
}
export function terrain(g,k,x,y,o){
 const [b,e,l,r]=brushes(g,o.seed*17713)
 if(k==='water'){
  const t=(o.time||0)/800
  b('#209eab',x,y,32,32)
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
 if(k==='mine'||k==='mineWall'){
  const wall=k==='mineWall',a=o.floor>=10?2:o.floor>=5?1:0
  b(wall?'#201d34':['#665464','#78454a','#34506b'][a],x,y,32,32)
  for(let i=0;i<12;i++){
   const u=x+r(27),v=y+r(24)
   b('#130f2733',u,v,5,wall?8:3);b('#ffddaa20',u,v,4)
  }
  return true
 }
 if(['wet','tilled'].includes(k)){
  const wet=k==='wet'
  b(wet?'#704046':'#a65132',x,y,32,32)
  for(let i=0;i<42;i++){
   let u=r(28),v=r(30)
   b(i%2?wet?'#904e42':'#c37341':wet?'#5c3941':'#91442c',x+u,y+v,1+r(4),2)
  }
  return true
 }
 if(!['grass','darkGrass','path','sand'].includes(k)||!['spring','summer'].includes(o.season))return false
 let grass=k.endsWith('rass')
 let c=grass?k==='grass'?'#99cb4a':'#76b64a':k==='sand'?'#f8d793':'#ecb970'
 b(c,x,y,32,32)
 for(let j=0;j<20;j++){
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
 e(ink,x-10,y-9,11,10);b(ink,x-21,y-9,22,22)
 e('#a45130',x-10,y-9,9,8);b(timber,x-19,y-9,18,21)
 for(let j=0;j<5;j++)b('#be6638',x-19+j*4,y-8,3,20)
 b(ink,x-19,y-6,19,2);b(cream,x-5,y+2,3,3);b('#864037',x-23,y+12,26,3)
 for(let i=0;i<16;i++)b('#b65b3944',x+4+i%4*5,y-16+(i*7)%23,4,2)
 if(!o.fixed){
  for(let i=0;i<5;i++)l('#774639',x-24+i%2*4,y-42+i*5,x-20-i%2*4,y-37+i*5,2)
  l(timber,x-22,y-12,x+3,y-20,5);l(honey,x-22,y-12,x+3,y-20,2)
 }
 x-=10;y-=86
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
export function other(g,k,x,y,o){
 const [b,e,l,r]=brushes(g,o.seed)
 if(k==='mill'){mill(g,x+16,y+24,o);return true}
 if(!['enemy','torch','lantern','bed','table','bench','chest','duck','fish'].includes(k))return false
 g.save();g.translate(Math.round(x+16),Math.round(y+27))
 if(k==='torch'||k==='lantern'){
  const glow=g.createRadialGradient(0,-18,1,0,-18,58)
  glow.addColorStop(0,'#ffb44199');glow.addColorStop(1,'#ff942500')
  b(glow,-58,-76,116,116);b(timber,-2,-18,5,18);b(ink,-5,-19,11,4)
  e('#ff7022',0,-22,4,6);e('#ffeb79',0,-22,2,3+Math.round(Math.sin(o.time/90)))
 }else if(k==='enemy'){
  const t=Math.round(2*Math.sin(o.time*.009))
  g.translate(0,t)
  if(o.type==='bat')for(let d of [-1,1]){l(ink,0,-11,d*13,-18+t*3,5);l('#87569c',d*5,-10,d*14,-18+t*3,3)}
  if(o.type==='spirit')for(let i=-6;i<=6;i+=3)l(o.color,i,-6,i+t,2+r(5),3)
  e(ink,0,-9,10,9);e(o.color,0,-9,9,8);e('#ffffff88',-3,-14,3,1)
  for(let d of [-1,1])b(ink,d*4,-10,2,4)
  if(o.alert){b('#ff5328',-2,-35,5,10);b(cream,-1,-34,2,7);b('#ff5328',-2,-23,5,4)}
 }else if(k==='fish'||k==='duck'){
  e(ink,0,-9,10,6);e(k==='duck'?cream:'#47bfbb',0,-10,9,5)
  if(k==='duck'){e('#21705e',6,-16,5,5);b('#ffa326',9,-15,6,2);b(cream,7,-18)}
  else{for(let d of [-1,1])l('#dc6750',-8,-10,-14,-10+d*5,3);b(ink,5,-12,2,2);b(cream,-5,-8,10,2)}
 }else{
  const w=k==='table'?21:14,h=k==='bed'?40:k==='bench'?12:21
  b(ink,-w,-h,2*w, h);b(timber,1-w,1-h,2*w-2,h-3)
  for(let j=0;j<h-4;j+=4)b(j%3?honey:'#c2703e',2-w,1-h+j,2*w-4,3)
  if(k==='chest'){b(ink,-14,-11,28,3);for(let i of [-10,8])b('#714332',i,-20,3,18);b('#ffc544',-3,-12,6,7);b(ink,-1,-11,2,3)}
  if(k==='bed'){b('#f9efce',-11,-36,22,10);b('#277879',-12,-25,24,20);b('#74c6af',-12,-24,24,4);b(cream,-12,-9,24,2)}
  if(k==='table'||k==='bench'){
   b(ink,-w,-6,w*2,2)
   for(let j of [-w+1,w-5]){b(timber,j,-4,4,7);b(honey,j,-4,1,6)}
   for(let i=0;i<6;i++)b('#78343880',r(w)+i-w+2,-h+2+r(4),5)
  }
  if(k==='table'){b(cream,-13,-19,16,10);b('#a16b58',-10,-17,9);e('#347d79',9,-12,4,4)}
 }
 g.restore();return true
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
