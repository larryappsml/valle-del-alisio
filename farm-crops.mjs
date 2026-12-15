// Original field illustrations, in world pixels. A crop is rooted at (16,25)
// inside its cell. All stages keep the same root and footprint.
export const cropArtIds=Object.freeze(['turnip','radish','berry','wild','bean','snowpea','wheat','corn','melon','pumpkin','frost','beet','eggplant','potato']);
const cache=new Map(), soilCache=new Map();
const leafColors={
 green:['#244a48','#33724a','#4f934a','#79b14e','#acd269','#d9e78c'],
 sage:['#29514f','#39796a','#57a086','#81b496','#b8d5a5','#dde7b2'],
 vine:['#315137','#477849','#679b48','#93ba49','#bdd463','#e1e886'],
 gold:['#655242','#978052','#c39955','#deb665','#f6d78e','#ffe9b0'],
 frost:['#493d67','#6a5782','#88759a','#a591b3','#c8b3cb','#f5d6e0']
};
const produce={
 beet:['#562c57','#7e3762','#9c436c','#c25d78','#e3878e','#f2ac9b'],
 eggplant:['#402e57','#563869','#724684','#9964a0','#bc8ab9','#d9adc7'],
 potato:['#735242','#9a6e46','#c99a5c','#dabb78','#edcf96','#f6dfab'],
 turnip:['#a35f59','#cf9472','#e1aa7a','#f0cd8b','#ffe6ab','#fff2c3'],
 radish:['#813c55','#a04b69','#c97588','#e89591','#f1c2a8','#fff0c8'],
 berry:['#783449','#a23858','#c94c68','#e46579','#fb8b97','#ffd2a6'],
 wild:['#713943','#923749','#b75050','#de6554','#fa8970','#ffe2a2'],
 melon:['#396955','#558963','#7aa773','#aabf75','#dce298','#f4e7a5'],
 pumpkin:['#8e4946','#bf653e','#d98042','#ee9d4c','#f9bd63','#ffe29b'],
};
function mix(a,b,c=0){
 let n=Math.imul(a|0,1597334677)^Math.imul(b|0,3812015801)^Math.imul(c|0,1013904223);
 return ((Math.imul(n^(n>>>16),2246822519)>>>0)%65536)/65536;
}
function pen(g){
 const b=(c,x,y,w=1,h=1)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h);};
 function p(c,points){
  // Integer scanlines give crisp, hand-shaped pixel clusters at every zoom.
  const lo=Math.min(...points.map(a=>a[1])),hi=Math.max(...points.map(a=>a[1]));
  for(let y=lo;y<=hi;y++){
   const ends=[];
   for(let i=0;i<points.length;i++){
    const [x0,y0]=points[i],[x1,y1]=points[(i+1)%points.length];
    if((y0<=y&&y<y1)||(y1<=y&&y<y0))ends.push(x0+(x1-x0)*(y-y0)/(y1-y0));
   }
   ends.sort((a,b)=>a-b);
   for(let i=0;i+1<ends.length;i+=2){const x=Math.ceil(ends[i]),w=Math.floor(ends[i+1])-x+1;if(w>0)b(c,x,y,w);}
  }
 }
 function e(c,x,y,rx,ry){
  for(let i=-ry;i<=ry;i++){
   const k=Math.round(rx*Math.sqrt(1-i*i/(ry+.35)**2));b(c,x-k,y+i,2*k+1);
  }
 }
 function l(c,x,y,u,v,size=1){
  const n=Math.max(Math.abs(x-u),Math.abs(y-v),1);
  for(let i=0;i<=n;i++)b(c,x+(u-x)*i/n,y+(v-y)*i/n,size,size);
 }
 return {b,p,e,l};
}
function stem(P,c,x,y,u,v){P.l(c[0],x,y,u,v,2);P.l(c[2],x,y-1,u,v-1);}
function leaf(P,c,x,y,dx,dy,w=3,tilt=1){
 const {p,l,b}=P,u=x+dx,v=y+dy,m=x+Math.round(dx*.54),n=y+Math.round(dy*.56);
 const h=Math.abs(dx)>Math.abs(dy),a=h?0:w,z=h?w:1;
 p(c[0],[[x,y],[m-a,n-z],[u,v-1],[u+tilt,v+1],[m+a+1,n+z+1],[x+1,y+1]]);
 p(c[2],[[x,y-1],[m-a,n-z],[u,v],[m+a,n+z],[m,n+1]]);
 p(c[3],[[x,y-1],[m-a,n-z],[u,v],[m,n+1]]);
 l(c[4],m,n,u,v);
 if(w>2){b(c[5],m-1,n-1,2);b(c[1],m+1,n+2,2);}
}
function rounded(P,c,x,y,rx,ry,grooves=false){
 const {e,b,l}=P;
 e(c[0],x,y,rx,ry);
 e(c[1],x,y-1,rx-1,ry-1);
 e(c[2],x-1,y-2,rx-2,ry-2);
 e(c[3],x-2,y-2,Math.max(1,rx-3),Math.max(1,ry-3));
 b(c[4],x-3,y-ry+1,3,2);b(c[5],x-3,y-ry+1,2);
 if(grooves){for(const i of [-1,1]){l(c[1],x+i*4,y-ry+1,x+i*5,y+1);l(c[2],x+i*5,y+1,x+i*4,y+ry-1);}}
}
function bunch(P,id,stage,seed,sway){
 const {b,e,l,p}=P;
 const c=leafColors[(['radish','snowpea','frost'].includes(id)?'sage':(['pumpkin','melon','corn'].includes(id)?'vine':'green'))];
 const dir=seed%2?1:-1;
 const shift=(mix(seed,4)*3|0)-1;
 const grown=stage===3;
 const size=stage===0?5:stage===1?8:11;
 const x=shift,y=0;
 e('#45334a55',x,1,stage===0?5:stage===1?7:10,2);
 if(stage===0){
  stem(P,c,x,y,x+dir,-5);leaf(P,c,x,-3,-5,-3,2);leaf(P,c,x+dir,-4,4,-3,2);
  if(id==='wheat'||id==='corn')leaf(P,c,x,-2,dir*2,-7,1);
  return;
 }
 if(id==='beet'){
  const q=produce.beet;
  if(stage>=2){rounded(P,q,x,-3,grown?7:4,grown?5:3);l(q[1],x+1,0,x+3,2);}
  for(const [u,v] of [[-8,-10],[8,-13],[-4,-17],[3,-19]].slice(0,stage+1)){
   const yy=stage===1?v+3:v;stem(P,c,x,-4,Math.trunc(u*.65),yy+4);
   l(q[1],x,-4,u,yy+1);leaf(P,c,Math.trunc(u*.5)+sway,yy+3,u*.5,-4,3);l(q[3],u*.5+sway,yy+3,u*.8,yy+1);
  }
  return;
 }
 if(id==='potato'){
  const q=produce.potato;
  for(let i=0;i<stage+1;i++){
   const k=i===0?0:(i%2?-1:1)*(i<3?6:9),yy=-9-(i%3)*3;
   stem(P,c,x,0,k+sway,yy);leaf(P,c,k+sway,yy,k>0?5:-5,-3,3);
   leaf(P,c,k+sway,yy+4,k>0?-4:4,-3,2);
   if(stage>=2&&i%2===0){b('#bcc6b0',k+sway,yy-3,2,2);b('#eedebc',k+sway,yy-3);}
  }
  if(grown){for(const [u,v] of [[-5,-2],[4,-1],[-1,0]]){rounded(P,q,x+u,v,4,3);b(q[1],x+u+1,v,1,1);}}
  return;
 }
 if(id==='eggplant'){
  const q=produce.eggplant;
  const stemTop=-6-stage*5+sway;
  stem(P,c,x,0,x+1+sway,stemTop);
  for(const [j,k] of [[0,-1],[1,1],[2,-1],[3,1]].slice(0,stage+1)){
   const a=x+k*3+sway,b0=stemTop+3+j*4;
   leaf(P,c,a,b0,k*(6+j%2),-4,4);stem(P,c,x,b0+3,a,b0);
   if(stage>=2&&j<3){
    const u=a+k*4,v=b0+2;
    if(grown){rounded(P,q,u,v+3,4,6);l(q[3],u-1,v,u-2,v+5);l(q[4],u+1,v,u+1,v+4);b(c[0],u-2,v-3,5,3);b(c[3],u-1,v-4,2,2);}
    else {b('#d6a5bd',u-1,v-2,3,3);b('#eace9d',u,v-1);}
   }
  }
  return;
 }
 if(id==='bean'||id==='snowpea'){
  const pole=dir*3+shift,head=stage===1?-15:stage===2?-21:-25;
  l('#5f403e',pole,0,pole+dir*2,head,2);l('#b68a5d',pole-1,-1,pole+dir*2-1,head,1);
  if(stage>=2){l('#805748',pole-8,-20,pole+8,-21,1);b('#d2b37b',pole-5,-21,10);}
  stem(P,c,x,0,pole-dir,-Math.abs(head)+3);
  for(let j=0;j<(stage===1?3:5);j++){
   const d=(j%2?1:-1)*dir,Y=-5-j*3-(grown?j:0),X=pole+(j>2?sway:0);
   if(stage>=2){
    const U=X+d*(3+j%2),V=Y-1
    e(c[1],U,V,3,2);e(c[2],U+d,V-1,3,2);
    b(c[3],U-1,V-2,3);b(c[4],U+d,V-2,2);
    if(grown&&j<3){e(c[1],U+d*2,V,3,2);e(c[3],U+d*2,V-2,3,1)}
   }
   leaf(P,c,X,Y,d*(6+j%3),-3,3);
   if(stage>=2&&j%2===0){b('#dcafd0',X+d*2,Y-3,2,2);b('#ffe5bd',X+d*2,Y-3);}
   if(grown&&j<4){
    const u=X+d*(4+j%2),v=Y-1;
    l(c[0],u,v,u+d*2,v+6,3);l(id==='snowpea'?'#9bd9ab':'#b8d76c',u,v,u+d*2,v+5,2);
    b(c[4],u+1,v+2,1,2);
   }
  }
  return;
 }
 if(id==='wheat'||id==='corn'){
  for(let j=0;j<(id==='wheat'?5:3);j++){
   const a=j*(id==='wheat'?3:7)-6+shift,high=-size-4-(grown?5:0)-(j%2)*2+(mix(seed,j)*3|0);
   const upper=a+(j-2)+sway;
   stem(P,c,Math.round(a*.6),0,upper,high);
   leaf(P,c,Math.round(a*.7),-5,(j%2?1:-1)*(id==='corn'?9:5),-5,id==='corn'?3:1);
   if(id==='corn'&&stage>=2){
    leaf(P,c,a,-9,j%2?-8:7,-5,3);
    b('#66583e',upper-2,high+3,4,8);b(grown?'#edb75d':'#b8a967',upper-1,high+3,3,6);
    b('#f9d784',upper-1,high+4,2,3);b('#9a673e',upper,high+2,1,3);
    leaf(P,c,upper,high+9,4,-5,2);
   }
   if(id==='wheat'&&stage>=2){
    const q=grown?leafColors.gold:c;
    for(let i=0;i<4;i++){const X=upper+(i%2?1:-2),Y=high+i*2;b(q[1],X,Y,3,2);b(q[4],X,Y,2);}
    b(q[4],upper,high-2,1,2);
   }
  }
  return;
 }
 if(id==='frost'){
  const f=leafColors.frost;
  for(let j=0;j<6;j++){
   const a=j*1.14,bx=Math.round(Math.cos(a)*size),by=Math.round(Math.sin(a)*size*.48);
   leaf(P,j%2?c:f,x,-4,bx,by-1,3+(j%3===0?1:0));
  }
  if(stage>=2){
   e(f[0],x,-9,stage===2?5:7,5);e(f[2],x-1,-10,5,4);e(f[3],x-2,-11,3,2);
   l(f[4],x-4,-10,x,-13);
   if(grown){l(f[4],x+4,-10,x+1,-7);b(f[5],x-3,-13,2);}
  }
  return;
 }
 if(id==='melon'||id==='pumpkin'){
  for(let j=0;j<3;j++){
   const d=j%2?1:-1,u=x+d*(4+j*2),v=-5-j*2;
   stem(P,c,x,-1,u,v);
   leaf(P,c,u,v,d*5,-3+sway,3);
  }
  if(stage>=2){
   const q=produce[id],u=x+dir*3,rx=grown?(id==='pumpkin'?11:10):4,ry=grown?7:3;
   rounded(P,q,u,-ry+1,rx,ry,true);
   if(grown&&id==='pumpkin'){e(q[2],u,-6,3,5);b(q[4],u-1,-10,2,3);}
   if(grown&&id==='melon')for(let j of [-3,2])l(q[1],u+j,-10,u+j+2,-4);
   l(c[1],u,-2*ry+2,u+2,-2*ry-1,2);b(c[4],u+2,-2*ry,2);
  }
  return;
 }
 if(id==='berry'||id==='wild'){
  if(stage>=2){
   // A leafy mound, not a row of individual stems. Fruit sits in the pockets.
   for(const [u,v,w] of [[-5,-5,5],[5,-5,5],[-5,-10,5],[4,-10,5],[0,-13,4],[0,-7,4]]){
    const X=x+u+sway,Y=v+(id==='wild'?1:0);
    e(c[0],X,Y,w,3);e(c[1],X,Y-1,w,3);e(c[2],X-1,Y-2,w-1,2);
    e(c[3],X-1,Y-3,w-2,1);b(c[4],X-2,Y-4,2);b(c[1],X+1,Y+1,2);
   }
  }
  for(let j=0;j<5;j++){
   const d=j%2?1:-1,u=d*(3+j%3*3),v=-4-(j%3)*3;
   stem(P,c,x,0,u,v);leaf(P,c,u,v,d*(2+j%3),-2+(j>2?sway:0),3);
   if(stage===2&&j%2===0){
    b('#fff0c1',u-1,v-2,3,3);b('#f5bc76',u,v-1);
   }
   if(grown&&j!==3){
    const q=produce[id],rx=3,ry=id==='wild'?4:3;
    e(q[0],u,v+2,rx,ry);e(q[3],u-1,v+1,rx-1,ry-1);
    b(q[4],u-1,v+1,2);b(q[5],u-1,v+1);
    if(id==='wild'){b('#f3ca86',u+1,v+2);b('#fcab85',u-1,v+3);}
   }
  }
  return;
 }
 if(stage>=2){
  const q=produce[id],rx=grown?(id==='turnip'?9:6):3,ry=grown?(id==='turnip'?5:7):3;
  rounded(P,q,x,-ry+1,rx,ry);
  l(q[1],x+1,0,x+dir*3,2);
  b(q[4],x-3,0,2);
 }
 const top=stage>=2?-8:-4;
 for(const [dx,dy,w] of [[-size,-4,3],[size-1,-4,3],[-4,-size+2,3],[4,-size+2,3]]){
  const u=x+Math.round(dx*.43),v=top-2;
  stem(P,c,x,top,u,v);leaf(P,c,u,v,Math.round(dx*.68)+sway,dy,w);
 }
}
export function drawCrop(g,x,y,o){
 const id=o.crop;if(!cropArtIds.includes(id))return false;
 const stage=Math.max(0,Math.min(3,o.stage|0)),seed=((o.seed|0)%9+9)%9;
 const sway=stage>0&&o.time?Math.round(Math.sin(o.time*.002+seed*3)*.65):0;
 const key=[id,stage,seed,sway].join('/');
 if(!cache.has(key)){
  const c=document.createElement('canvas');c.width=36;c.height=40;
  const ctx=c.getContext('2d');ctx.translate(18,34);
  bunch(pen(ctx),id,stage,seed,sway);cache.set(key,c);
 }
 g.drawImage(cache.get(key),x-2,y-9);
 return true;
}
export function drawFurrow(g,x,y,o,wet){
 const sides=o.soil||{},seed=((o.seed|0)%23+23)%23;
 const mask=(sides.n?1:0)|(sides.s?2:0)|(sides.w?4:0)|(sides.e?8:0);
 const key=seed+23*(mask+(wet?16:0));
 if(!soilCache.has(key)){
  const c=document.createElement('canvas');c.width=c.height=32;
  furrowTexture(c.getContext('2d'),0,0,sides,seed,wet);
  soilCache.set(key,c);
 }
 g.drawImage(soilCache.get(key),x,y);
}
function furrowTexture(g,x,y,{n,s,w,e},seed,wet){
 const {b}=pen(g);
 const p=wet?['#805448','#735148','#674543','#543e40','#91634e']:['#b97d4f','#ad7048','#a36743','#91563d','#c8915e'];
 for(let yy=0;yy<32;yy++){
  const left=w?0:Math.floor(mix(seed,yy>>1,1)*3)+(yy<2&&!n||yy>29&&!s?2:0);
  const right=e?0:Math.floor(mix(seed,yy>>1,2)*3)+(yy<2&&!n||yy>29&&!s?2:0);
  const a=n?0:Math.floor(mix(seed,3,yy)*2),z=s?0:Math.floor(mix(seed,4,yy)*2);
  if(yy<a||yy>31-z)continue;
  const row=yy%8;
  b(row===3||row===4?p[2]:row===5?p[3]:row===6?p[1]:p[0],x+left,y+yy,32-left-right);
  // Interrupt a few edges with small terraces and turned clods.
  for(let k=0;k<4;k++){
   let u=2+k*8+(mix(seed,yy>>1,k+37)*3|0);
   if(u>=left&&u+5<32-right&&mix(seed,yy,k+43)>.40)b(p[(row+1+k%2)%4],x+u,y+yy,2+(mix(seed,k,yy)*4|0));
  }
  if(!w&&yy%3!==1)b(p[4],x+left,y+yy,1);
  if(!e&&yy%3===1)b(p[3],x+31-right,y+yy,1);
 }
 for(let j=0;j<35;j++){
  const u=3+(mix(seed,j,5)*26|0),v=2+(mix(seed,j,7)*28|0);
  b(j%5===0?p[4]:p[j%4],x+u,y+v,1+(mix(seed,j,8)*4|0));
 }
 if(!s)for(let j=2;j<30;j+=2){
  const v=1+(mix(seed,j,9)*2|0);b(p[3],x+j,y+32-v,1+(j%4===0?1:0));
 }
}
