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
  const vine=['bean','snowpea','corn'].includes(o.crop)
  if(vine&&a)beam(-2,-h-9,4,h+8)
  for(let i=0;i<3+a*3;i++){
   let x=r(16)-8,y=-r(h)
   l('#244639',0,-1,x,y,2);leaf(x-2,y,i%2?'#7fbd27':'#389643')
  }
  if(o.ready){
   if(vine)for(let i=0;i<4;i++){
    let x=i%2?5:-9,y=-h-4+i*3
    l('#29523d',x,y,x+2,y+9,4);l(o.crop==='corn'?'#ffb631':'#bbdf38',x,y,x+2,y+8,3);b(cream,x,y+1,1,6)
   }
   else if(o.crop==='berry')for(let i=0;i<9;i++)bloom(r(18)-9,-5-r(16),'#ff3e68')
   else{
    const c=({radish:'#ed3450',pumpkin:'#f5751f',melon:'#80c040'})[o.crop]||'#fff3bd'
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
  let u=6+hit*7,v=-20+hit*(low?11:5)
  l(ink,2,-20,u,v,5);l('#ffc58b',3,-19,u,v,3)
  if(water){b(ink,u,v,13,10);b('#51bfc9',u+1,v+1,11,7);l('#447d9b',u+10,v+4,u+19,v+hit*5,3)}
  else if(low)e('#f5cf54',u,v+4,3,3)
  else{
   let angle=fish?-1:cut?-2+p*3.4:-2.3+hit*3.1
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
