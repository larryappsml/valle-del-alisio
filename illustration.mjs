// Original pixel illustrations. Each drawing uses a local origin at ground level.
const oak=['#193f42','#1b5944','#23734a','#42933f','#70b53d','#aace45','#d4e764']
const leaves=[
 oak,
 ['#1a4244','#186046','#258052','#4b9c44','#81b637','#afcb39','#ffe171'],
 ['#54354a','#823837','#b34d2b','#df7626','#f49324','#ffbd40','#ffe680'],
 ['#26435b','#385b70','#487a8e','#679d9e','#94c4c0','#c7e4dc','#fffcec']
]
const chestnut=['#523045','#793e33','#9d5234','#c47440','#e49d59','#ffcc7c']
const cache=new Map()
function pen(g,seed){
 let h=seed+24831
 function r(n){
  h=(Math.imul(h,1664525)+1013904223)>>>0
  return Math.floor(h/4294967296*n)
 }
 function b(c,x,y,w=1,d=1){
  g.fillStyle=c
  g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(d))
 }
 function e(c,x,y,w,d){
  for(let i=-d;i<=d;i++){
   const j=Math.round(w*Math.sqrt(1-i*i/((d+.3)**2)))
   b(c,x-j,y+i,j*2+1)
  }
 }
 function l(c,x,y,u,v,size=1){
  const n=Math.max(Math.abs(x-u),Math.abs(y-v),1)
  for(let i=0;i<=n;i++)b(c,x+(u-x)*i/n,y+(v-y)*i/n,size,size)
 }
 function berry(x,y,c){
  e('#983346',x,y,2,2);b(c,x-2,y-2,4,3);b('#ffefad',x-1,y-2,2)
 }
 function leaf(x,y,c,dir=1){
  b(c,x-1,y,3);b(c,x+dir-1,y-1,3);b(c,x+dir*2,y-2,2)
 }
 // Split the crown into overlapping sprays with a bright tip and shaded underside.
 function spray(x,y,a,p,s){
  e(p[s],x,y,a,a-2)
  for(let i=0;i<13;i++){
   const t=i*.483,u=x+Math.cos(t)*a,v=y+Math.sin(t)*(a-2)
   e(p[s],u,v,2+r(3),2+r(2))
  }
  for(let j=0;j<3;j++){
   const c=p[s+j+1],w=a-j*2
   e(c,x-j-1,y-j*2-1,w,Math.max(1,w-2))
   for(let i=0;i<12;i++){
    const t=i*.52,u=x-j-1+Math.cos(t)*w,v=y-2*j-1+Math.sin(t)*(w-2)
    e(c,u,v,1+r(3),1+r(2))
    if(i%2)leaf(u,v-1,p[Math.min(6,s+j+2)],r(2)?1:-1)
   }
  }
  for(let i=0;i<a*2;i++){
   const u=x+r(a*2)-a,v=y+r(a+3)-a
   const c=p[Math.min(6,s+(v<y-a*.55?3:1)+r(2))]
   leaf(u,v,c,r(2)?1:-1)
  }
 }
 function beam(x,y,w,d){
  const p=chestnut
  b(p[0],x,y,w,d);b(p[2],x+1,y+1,w-2,d-2)
  b(p[4],x+1,y+1,w-2);b(p[3],x+1,y+2,1,d-3)
  for(let i=0;i<(w+d)/5;i++){
   if(w>d)b(p[1+r(3)],x+1+r(w-4),y+2+r(d-3),3)
   else b(p[1+r(3)],x+2+r(w-3),y+1+r(d-4),1,3)
  }
 }
 function tuft(x,y,p=oak){
  for(let i=-3;i<=3;i++){
   const v=y-r(5)-1
   l(p[2],x+i,y,x+i*2,v)
   b(p[4+r(2)],x+i*2,v,1,2)
  }
 }
 return {r,b,e,l,berry,leaf,spray,beam,tuft}
}

function tree(p,k,season,fruit){
 const {r,b,e,l,spray,berry,tuft}=p,colors=leaves[season]
 if(k==='bush'){
  for(const [x,y,a] of [[-8,-7,6],[9,-7,6],[1,-10,8]])spray(x,y,a,colors,1)
  if(season!==3)for(let i=0;i<7;i++)berry(r(25)-12,-5-r(11),i%3?'#ff785f':'#fff0bb')
  tuft(-9,0,colors);tuft(12,1,colors)
  return
 }
 const bend=r(9)-4
 for(let y=0;y<45;y++){
  const w=Math.round(4+3*Math.exp(-y/10)+Math.max(0,7-y)*.84)
  const x=Math.round(Math.sin(y*.16)*1.6+y*bend/40)
  b('#603747',x-w,-y,2*w)
  b('#965032',x-w+1,-y,w+2)
  b('#ce7640',x-w+2,-y,2)
  if(y%11<8)b('#813e2e',x-1,-y,1)
  if(r(4)===1)b('#fba65b',x-w+2,-y,2)
 }
 for(let d of [-1,1]){
  l('#533441',-3,-20,d*16-3,-43,6)
  l('#b0653b',-2,-20,d*16-2,-43,3)
  l('#704031',-2,-11,d*11,-2,3);l('#dc864a',-2,-11,d*11,-2)
  tuft(d*10,1,colors)
 }
 e('#572d39',0,-14,2,3);b('#eb9652',-1,-13,2)
 if(k==='pine'){
  for(let j=0;j<6;j++){
   let a=28-j*4
   for(let i=-a;i<=a;i+=2){
    let h=-24-j*10-Math.round((a-Math.abs(i))*.7)-r(4)
    for(let n=0;n<6;n++)l(colors[Math.min(6,n+(i<0?1:0))],i,h-n*2,i-Math.sign(i)*6,h-11-n*2,3)
   }
  }
  return
 }
 const tall=r(10),wide=r(5)
 const crown=[[-11,-34,11,0],[10,-34,10,0],[0,-40,13,0],
  [-23,-43,10,0],[23,-45,10,0],[-17,-54,12,1],[15,-56,13,1],
  [0,-54,15,1],[0,-39,8,1],[-20,-44,7,1],[21,-43,6,1],
  [-9,-64,10,2],[9,-65,9,1],[0,-73,8,2],[-5,-54,8,2]]
 for(const [u,v,a,s] of crown){
  const x=u+Math.sign(u)*wide+r(6)-3+bend,y=v+Math.round(tall*(v+30)/50)+r(6)-3
  spray(x,y,a,colors,s)
  if(fruit&&season!==3&&s<2){
   for(let i=0;i<2;i++){
    let fx=x-4+r(10),fy=y+2+r(6)
    e('#924328',fx,fy,3,3);e('#ff9820',fx,fy-1,3,2);b('#ffef8a',fx-2,fy-2,2,2)
   }
  }
 }
}

function cottage(p,k,season){
 const {r,b,e,l,berry,beam,leaf,tuft}=p
 const shop=k==='shop'||k==='forge'
 const roof=k==='forge'?['#34304a','#405577','#377288','#48969d','#6cb5b6','#acd2bb']:
 k==='villa'?['#742f30','#9e4031','#d56935','#e4843a','#f7a94f','#ffd78b']:
 ['#742e37','#a83c2e','#d65032','#eb6736','#ff8b45','#ffb960']
 const pines=leaves[season]
 b('#814039',-53,-52,106,52);b(k==='barn'?'#d58148':'#ffd78b',-51,-49,102,45)
 b('#d98b59',-51,-51,102,12)
 for(let i=0;i<140;i++)b('#ba613430',r(95)-49,-7-r(33),1+r(5),1+r(2))
 for(let i=0;i<2;i++)for(let j=0;j<11;j++){
  const x=-52+j*9+(i?4:0),y=-9+i*4
  b('#88575a',x,y,9,4);b(['#c28a69','#ac7360','#d4996b'][r(3)],x,y,8,3);b('#fbd59a',x,y,6)
 }
 for(let x of [-53,-14,9,47])beam(x,-49,6,45)
 function pane(x,y,w,d){
  b('#753e36',x-2,y-2,w+4,d+4);b('#473347',x,y,w,d)
  b('#24768a',x+1,y+2,w-2,d-3);b('#66c4bb',x+1,y+2,w-2,5)
  l('#e3f6c7',x+2,y+7,x+7,y+2);l('#bce4c6',x+5,y+7,x+10,y+2)
  b('#fff0b0',x+Math.floor(w/2)-1,y,2,d);b('#ffda90',x,y+8,w,2)
 }
 for(let x of [-31,31]){
  for(let d of [-1,1]){
   const u=x+d*14-3
   b('#204a4b',u,-36,7,23)
   for(let i=0;i<7;i++){
    b('#278276',u+1,-35+i*3,5,2);b('#6bc3a1',u+1,-35+i*3,4)
   }
  }
  pane(x-9,-35,18,20)
  beam(x-12,-15,24,7)
  for(let i=0;i<24;i++){
   let u=x-11+r(22),y=-13-r(5)
   leaf(u,y,pines[2+r(3)],r(2)?1:-1)
   if(i%3===0)berry(u,y-1,i%2?'#ff5a6a':'#ffe99b')
  }
 }
 e('#64353a',0,-28,11,10);b('#633139',-10,-30,21,30)
 for(let j=-8;j<=8;j+=4){
  const y=-35+Math.floor(j*j/16)
  b('#bd5d2f',j,y,3,-y-2);b('#df843a',j,y,1,-y-3)
 }
 pane(-5,-30,11,11)
 b('#ffbc43',5,-14,3,3);b('#fff8bf',5,-14,2)
 for(let j=0;j<3;j++)beam(-15-j*2,-4+j*3,30+j*4,5)
 // Limewashed chimney with chipped brick courses.
 b('#763738',26,-106,16,30)
 for(let j=0;j<7;j++){
  b('#e18b58',27,-105+j*4,14,3);b('#b14e38',27+r(7),-105+j*4,6,3)
 }
 beam(23,-107,22,6)
 // Overlapping ceramic tiles, with staggered courses and a lit lip.
 for(let j=0;j<8;j++){
  const y=-94+j*6
  b(roof[0],-60,y,121,9)
  for(let i=0;i<15;i++){
   const x=-59+8*i,v=y+(i%4===0?1:0)
   b(roof[1],x,v,8,6);b(roof[2+r(2)],x+1,v,6,7)
   b(roof[4],x+1,v,2,5);b(roof[5],x+2,v,3)
   b(roof[1],x+2,v+6,5);b(roof[0],x+2,v+7,4)
   if(season===3&&r(3))b('#e1f4ef',x,v,7,3)
  }
 }
 beam(-62,-98,124,6);beam(-62,-45,124,7)
 for(let i=-57;i<59;i+=9)beam(i,-43,4,8)
 // Front gable with an attic window.
 for(let j=0;j<=32;j++){
  const w=Math.round(j*.88)
  b('#98462f',-w,-81+j,w*2+1)
  b('#ffbd69',-w+2,-81+j,Math.max(0,w*2-3))
 }
 for(let d of [-1,1]){
  l('#692d35',-3,-86,d*32-3,-49,7)
  l(roof[2],-2,-86,d*32-2,-49,5)
  l(roof[5],0,-86,d*32,-49,2)
 }
 pane(-7,-66,14,14);beam(-10,-52,21,4)
 if(shop){
  for(let i=0;i<14;i++){
   const c=i%2?'#ffebb0':k==='forge'?'#39818e':'#d43d33'
   b(c,i*8-56,-41,8,10);e(c,i*8-52,-31,4,3)
  }
 }
 for(let j=0;j<46;j++){
  let x=-53+r(12),y=-41+r(21)-Math.round((x+53)*.8)
  leaf(x,y,pines[1+r(4)],r(2)?1:-1)
  if(j%7===0)berry(x,y,'#ff5772')
 }
 for(let d of [-1,1])for(let i=0;i<6;i++)tuft(d*(35+r(20)),r(4),pines)
}

function wildflower(p,k,season,seed){
 const {r,b,e,l,leaf}=p,pal=leaves[season],grasses=season===3?['#465f64','#638382','#a4b7a1']:['#37664f','#61934f','#9fbd62']
 const colors=[
  ['#743f5b','#b76183','#e993a7','#ffd18a'],
  ['#5b517e','#7c78af','#a6a4d5','#e2c6e4'],
  ['#9b4e56','#cf6659','#f38667','#ffcd8b'],
  ['#896653','#c3a265','#f1cd77','#ffe3aa'],
  ['#667968','#a6b69b','#e2e4bb','#fff2c3'],
  ['#584f75','#8b6f9c','#be94bd','#f2bfcc']
 ];
 const petal=colors[seed%6],n=k==='weeds'?8:4+seed%3;
 e('#344e4859',1,1,12,3);
 for(let i=0;i<n;i++){
  const u=Math.floor((i-(n-1)/2)*(k==='weeds'?3.4:5)),h=5+r(7)+(k==='flower'?3:1),d=i%2?1:-1;
  l(grasses[0],u*.5,0,u,-h,2);l(grasses[1],u*.5-1,-1,u-1,-h);
  leaf(u-d,-4,pal[3],-d);leaf(u,-6,pal[5],d);
  if(k==='weeds'){b(grasses[2],u-1,-h,1,2);if(i%3===0)b('#c9a677',u,-h-2,2,2);continue;}
  if(season===3&&i%2===0){b('#d8e3cc',u,-h,3,2);continue;}
  if(seed%6===1||seed%6===5){
   for(let j=0;j<4;j++){b(petal[0],u-j%2,-h-j*2,4-j%2,2);b(petal[2],u-j%2,-h-j*2,3-j%2);}
   b(petal[3],u,-h-6,1);
  }else{
   e(petal[0],u,-h,3,2);e(petal[1],u,-h-1,3,2);
   b(petal[2],u-3,-h-2,3,2);b(petal[2],u+1,-h-2,2,2);b(petal[3],u,-h-1,2);
  }
 }
}
const sizes={tree:[100,128],pine:[84,124],bush:[56,48],flower:[36,40],weeds:[36,40],farmhouse:[144,124],villa:[144,124],shop:[144,124],forge:[144,124],barn:[144,124]}
export function illustrated(g,k,x,y,o,season){
 if(!Object.hasOwn(sizes,k))return false
 const [w,h]=sizes[k],seed=(((o.seed|0)%18)+18)%18,key=[k,seed,o.fruit,season].join('/')
 season=season<0?0:season
 if(!cache.has(key)){
  const c=document.createElement('canvas');c.width=w;c.height=h
  const p=c.getContext('2d');p.translate(w/2,h-12)
  if(w===144)cottage(pen(p,seed%9),k,season)
  else if(k==='flower'||k==='weeds')wildflower(pen(p,seed),k,season,seed)
  else tree(pen(p,seed%9),k,season,o.fruit)
  cache.set(key,c)
 }
 g.drawImage(cache.get(key),x+16-w/2,y+38-h)
 return true
}

function hash(x,y){
 let h=Math.imul(x,1597334677)^Math.imul(y,3812015801)
 h=Math.imul(h^(h>>>16),2246822519)
 return ((h^(h>>>13))>>>0)/4294967296
}
function noise(x,y,w){
 const i=Math.floor(x/w),j=Math.floor(y/w),a=x/w-i,b=y/w-j
 return (hash(i,j)*(1-a)+hash(i+1,j)*a)*(1-b)+(hash(i,j+1)*(1-a)+hash(i+1,j+1)*a)*b
}
const green=[
 ['#62984b','#77af48','#8bc24d','#9ccc50','#afda5e','#cde478'],
 ['#6b9f3c','#88b43b','#9bc43e','#b6d048','#c7d957','#e3eb79'],
 ['#a26939','#b4833b','#cc9c42','#dab84d','#e8c353','#ffdd75'],
 ['#87acbc','#9cbfce','#b5d4de','#c5dee4','#dbf0ed','#f6fffa']
]
export const isWild=k=>['grass','darkGrass','path','sand'].includes(k)
const soil=['#c18a4d','#dba351','#ebaf58','#f4bf66','#f8ca75','#fbd98a']
// Sample the whole district in world coordinates, so the contours continue
// across map tiles. Keep hard edges only where paving or water begins.
export function meadow(g,land,s,offset={x:0,y:0}){
 const surface=document.createElement('canvas')
 surface.width=1280;surface.height=960
 const p=surface.getContext('2d'),img=p.createImageData(1280,960)
 const pixels=new Uint32Array(img.data.buffer)
 const tones=[green[s],soil].map(row=>row.map(c=>{
  const n=parseInt(c.slice(1),16)
  return 0xff000000|((n&255)<<16)|(n&65280)|(n>>16)
 }))
 const ids=Array.from({length:30},(_,y)=>Array.from({length:40},(_,x)=>land(x,y)))
 function sample(x,y){return (x<0||x>=1280||y<0||y>=960)&&offset.across?offset.across(x>>5,y>>5):ids[Math.max(0,Math.min(29,y>>5))][Math.max(0,Math.min(39,x>>5))]}
 for(let y=0;y<960;y++)for(let x=0;x<1280;x++){
  const raw=ids[y>>5][x>>5]
  if(!isWild(raw))continue
  const wx=x+offset.x,wy=y+offset.y;
  const a=hash(wx,wy),warp=(noise(wx,wy,13)-.5)*17
  const u=x+warp+(a-.5)*5,v=y+(noise(wx+369,wy,12)-.5)*18+(hash(wx+311,wy)-.5)*5
  const id=sample(u,v)
  const k=isWild(id)?id:raw
  const dirt=k==='path'||k==='sand'
  const value=noise(wx,wy,45)*.42+noise(wx,wy,12)*.33+noise(wx,wy,4)*.16+a*.09
  let tone=Math.max(0,Math.min(4,Math.floor(value*5.1)+(k==='sand'?1:k==='darkGrass'?-1:0)))
  if(dirt&&sample(u,v-3).endsWith('rass'))tone=0
  pixels[y*1280+x]=tones[Number(dirt)][tone]
 }
 p.putImageData(img,0,0)
 const {b,l,r}=pen(p,418)
 for(let i=0;i<18200;i++){
  const x=3+r(1274),y=4+r(952),k=sample(x,y)
  if(!isWild(k))continue
  if(k.endsWith('rass')){
   if(r(10)>noise(x+offset.x,y+offset.y,54)*10)continue
   const c=green[s]
   for(let j=0;j<3;j++){
    const u=x+2*j,h=1+r(4)
    l(c[r(2)],u,y,u-1,y-h);b(c[4+r(2)],u,y-h)
   }
   if(i%37===0){b('#fff3b1',x-1,y-4,3,2);b('#ffab39',x,y-3)}
  }else if(i%3===0){
   b('#c47b42',x,y,2+r(3));b('#ffe09a',x,y-1,2)
  }
 }
 g.drawImage(surface,0,0)
}


/** World-space continuation of the meadow palette on the walkable links. */
const linkTiles=new Map();
export function trailTile(g,land,tx,ty,season){
 const id=tx+','+ty+'/'+season;let c=linkTiles.get(id);
 if(!c){
  c=document.createElement('canvas');c.width=c.height=32;
  const p=c.getContext('2d'),img=p.createImageData(32,32),px=new Uint32Array(img.data.buffer);
  const s=season<0||season>3?0:season;
  const bg=land(tx,ty);
  const tones=[green[s],soil].map(row=>row.map(v=>{const n=parseInt(v.slice(1),16);return 0xff000000|((n&255)<<16)|(n&65280)|(n>>16)}));
  const neighbors=new Map();
  const sample=(x,y)=>{const a=x>>5,b=y>>5,k=a+','+b;if(!neighbors.has(k))neighbors.set(k,land(a,b));return neighbors.get(k)};
  for(let y=0;y<32;y++)for(let x=0;x<32;x++){
   const wx=tx*32+x,wy=ty*32+y,a=hash(wx,wy),u=wx+(noise(wx,wy,13)-.5)*17+(a-.5)*5,v=wy+(noise(wx+369,wy,12)-.5)*18+(hash(wx+311,wy)-.5)*5;
   const near=sample(u,v),k=isWild(near)?near:bg,dirt=k==='path'||k==='sand';
   const n=noise(wx,wy,45)*.42+noise(wx,wy,12)*.33+noise(wx,wy,4)*.16+a*.09;
   let t=Math.max(0,Math.min(4,Math.floor(n*5.1)+(k==='sand'?1:k==='darkGrass'?-1:0)));
   if(dirt&&sample(u,v-3).endsWith('rass'))t=0;
   px[y*32+x]=tones[Number(dirt)][t];
  }
  p.putImageData(img,0,0);
  linkTiles.set(id,c);
  if(linkTiles.size>800)linkTiles.delete(linkTiles.keys().next().value);
 }
 g.drawImage(c,tx*32,ty*32);
}
