/* Props of Finca del Alisio: hand-painted pixel clusters anchored to 32-unit ground tiles. */
const snow=['#4f6978','#7ca4ad','#bfdbd8','#e7f2e7'];
const wood=['#63483e','#795344','#90654f','#aa7957','#c59461','#d8ae76','#e9c68a'];
const iron=['#4f5c5b','#667b78','#84928c','#b2bab0'];
const green=[['#496b49','#62814d','#8ca64a'],['#546f47','#78884c','#a0a353'],['#695f46','#8e753d','#b5994d'],snow];
function shader(g,seed){
 let n=(seed|0)||1289;
 const r=(max)=>((n=Math.imul(n,1664525)+1013904223>>>0)>>>9)%max;
 const b=(c,x,y,w=1,h=1)=>{if(w<=0||h<=0)return;g.fillStyle=c;g.fillRect(Math.floor(x),Math.floor(y),w,h);};
 const mask=(x,y,row,colors)=>{for(let j=0;j<row.length;j++){let i=0;while(i<row[j].length){let a=row[j][i],end=i+1;while(row[j][end]===a)end++;if(colors[a])b(colors[a],x+i,y+j,end-i);i=end;}}};
 function oval(c,cx,cy,rx,ry){for(let j=-ry;j<=ry;j++){const h=Math.floor(rx*Math.sqrt(1-(j/(ry+.51))**2));b(c,cx-h,cy+j,h*2+1);}}
 function line(c,x,y,u,v){let a=Math.max(Math.abs(u-x),Math.abs(v-y),1);for(let i=0;i<=a;i++)b(c,x+(u-x)*i/a,y+(v-y)*i/a);}
 return {b,mask,r,oval,line};
}
function shadow(p,x,y,rx,ry){
 p.oval('#45585729',x+2,y,rx+2,ry+1);
 p.oval('#434c5428',x,y+1,rx,ry);
 p.b('#344e4619',x-rx+1,y+1,Math.max(1,rx-2));
}
function grasses(p,x,y,season,flip=false){
 const {b,r}=p,c=green[season]||green[0],k=flip?-1:1;
 b(c[0],x-2,y+2,6);b(c[0],x-1*k,y,1,3);b(c[1],x,y-1,1,3);b(c[1],x+2*k,y+1,1,2);
 b(c[2],x-1*k,y-1-r(2));b(c[2],x+2*k,y);
}
function beams(p,x,y,w,h,tone=0){
 const {b,r}=p,c=wood;
 b(c[0],x+1,y,w-2,h);
 b(c[1],x,y+1,w,h-2);b(c[2+tone],x+1,y+1,w-2,h-2);
 b(c[4+tone],x+2,y+1,w-4);
 b(c[2],x+1,y+h-2,w-2);
 if(w>12){for(let j=0;j<4;j++){const u=2+r(w-7),v=2+r(Math.max(1,h-3));b(c[j%2?3:2],x+u,y+v,1+r(4));}} 
}
function post(p,x,y,w,h,s){
 const {b,r}=p;
 b(wood[0],x+1,y,w-2,h);
 b(wood[1],x,y+1,w,h-2);
 b(wood[3],x+1,y+1,w-2,h-3);
 b(wood[2],x+w-2,y+3,1,h-5);
 b(wood[4],x+1,y+3,1,h-6);
 b(wood[5],x+1,y,w-2,2);
 b(wood[6],x+1,y+1,2);
 b(wood[1],x+2,y+4+r(Math.max(1,h-7)),1,2);
 if(w>4)b(wood[0],x+2,y+h-6,2);
 if(s===3)b(snow[2],x+1,y,w-2);
}
function fence(p,vertical,s){
 const {b}=p;
 if(vertical){
   shadow(p,19,25,5,4);
   b(wood[0],14,-5,3,36);b(wood[2],14,-4,2,35);
   b(wood[4],14,-4,1,30);
   b(wood[0],18,-7,4,36);b(wood[3],18,-6,3,34);b(wood[4],18,-4,1,30);
   post(p,13,-4,9,10,s);post(p,13,16,9,11,s);
   b(iron[0],17,1,2);b(iron[2],17,0);b(iron[0],17,20,2);b(iron[2],17,19);
   grasses(p,16,27,s,true);
 }else{
   shadow(p,6,24,7,3);shadow(p,28,24,4,2);
   beams(p,1,10,31,5,1);beams(p,1,17,31,5);
   post(p,1,6,7,21,s);
   b(iron[0],4,13,2);b(iron[2],4,12);
   b(iron[0],4,20,2);b(iron[2],4,19);
   b(wood[1],27,13,5);b(wood[2],26,20,6);
   grasses(p,5,24,s);
 }
}
function plankFace(p,x,y,w,h,c=2){
 const {b,r}=p;
 b(wood[0],x,y,w,h);
 for(let j=1;j<h-1;j++){
  const color=j%5===0?c:j%5===1?Math.min(c+2,6):c+1;
  b(wood[color],x+1,y+j,w-2);
  if(w>10&&r(4)===1)b(wood[c],x+2+r(w-7),y+j,2+r(4)); 
 }
}
function brace(p,x,y,w,h){
 const {b}=p;
 b(wood[0],x,y,w,h);
 b(wood[3],x+1,y,w-2,h-1);
 b(wood[4],x+1,y,1,h-2);
 b(iron[0],x+1,y+2,2);
}
function chest(p,shipping,s){
 const {b,r}=p;
 if(shipping){
  shadow(p,17,27,15,4);
  brace(p,4,10,4,18);brace(p,24,10,4,18);
  plankFace(p,4,10,24,15,2);
  b(wood[1],3,7,26,6);b(wood[3],4,6,24,5);
  b(wood[4],5,5,22,6);b(wood[5],6,5,20,2);b(wood[2],5,10,22,1);
  b(wood[0],6,11,20,2);b('#67504a',7,12,18,1);
  b(wood[4],5,15,22,1);b(wood[1],5,22,22,2);
  brace(p,5,12,3,12);brace(p,24,12,3,12);
  b(iron[0],12,16,8,7);b(iron[1],13,16,6,6);b(iron[3],14,17,4,4);
  b('#687866',15,18,2,3);b('#9da269',14,19,4);
  grasses(p,7,26,s,true);grasses(p,26,25,s);
 }else{
  shadow(p,17,27,14,4);
  b(wood[0],5,9,24,16);
  plankFace(p,6,11,22,13,2);
  b(wood[1],5,7,23,5);b(wood[4],6,6,22,5);b(wood[5],8,6,17,2);
  b(wood[0],7,12,21,2);b(wood[4],6,14,22,1);
  for(const x of [8,24]){b(iron[0],x,7,2,7);b(iron[1],x,7,1,6);b(iron[2],x,8);}
  b(iron[0],14,12,5,7);b('#c7a86f',15,13,3,5);b(wood[0],16,15,1,2);b(wood[5],15,13,2);
  b(wood[5],6,22,4);b(wood[3],19,21,7);b(wood[5],11+r(4),20,2);
 }
}
function barrel(p,s){
 const {b,oval}=p;
 shadow(p,16,27,12,4);
 for(let j=0;j<20;j++){
  const trim=Math.max(0,Math.abs(j-10)-5)>>1,x=5+trim,w=22-trim*2;
  b(wood[0],x,7+j,w);b(wood[2],x+1,7+j,w-2);
  b(wood[3],x+2,7+j,w-5);
  for(let i=0;i<5;i++){const u=x+2+i*Math.max(1,Math.floor(w/5));b(i%3?wood[2]:wood[4],u,7+j,1);}
 }
 oval(wood[1],16,8,11,4);oval(wood[5],16,7,10,3);oval(wood[4],16,7,8,2);
 b(wood[6],10,5,10);b(wood[5],10,8,9);b(wood[1],20,8,3);
 for(const y of [12,22]){b(iron[0],5,y,22,3);b(iron[1],6,y,20);b(iron[2],8,y,11);b(iron[3],9,y);b(iron[0],22,y+1,2);}
 b(wood[4],11,16,4,2);b(wood[1],15,17,2);b(wood[5],12,16,2);
 if(s===3){b(snow[2],8,5,9);b(snow[3],9,4,5);}
}
function bench(p,s){
 const {b}=p;
 shadow(p,16,27,13,3);
 for(const x of [6,23])brace(p,x,17,4,10);
 for(const x of [5,23]){b(wood[0],x,12,3,7);b(wood[3],x+1,12,1,7);}
 beams(p,4,12,25,5,1);
 beams(p,3,17,27,5,1);
 b(wood[5],5,18,22);b(wood[0],5,21,24);
 if(s===3){b(snow[2],5,12,9);b(snow[3],5,11,6);}
}
function pot(p,x,y,s){
 const {b}=p,c=green[s]||green[0],terr=['#834e4b','#b86a55','#dd9365','#efb079'];
 b(terr[0],x+1,y+1,7,5);b(terr[2],x+2,y,5,6);
 b(terr[1],x+4,y+2,3,3);b(terr[3],x+2,y+2,1,3);
 b(terr[1],x,y,9,2);b(terr[3],x+1,y,7);
 b('#644d3e',x+2,y,5);
 b(c[0],x+4,y-5,1,5);b(c[0],x+2,y-3,2,2);b(c[1],x+6,y-4,2,3);
 b(c[1],x+3,y-5,1,3);b(c[2],x+6,y-4);
 b(s===3?snow[3]:'#e99b9a',x+3,y-6,3,2);b('#f4bf98',x+3,y-6);
}
function table(p,s){
 const {b,r}=p;
 shadow(p,17,26,17,4);
 for(const x of [2,27])brace(p,x,14,4,13);
 b(wood[0],5,20,23,2);b(wood[3],6,20,21);
 b(wood[1],-2,9,36,7);b(wood[0],-2,14,36,3);
 b(wood[4],-2,8,35,6);b(wood[5],-1,8,34,2);b(wood[3],-2,11,35);
 b(wood[2],-1,14,32);b(wood[5],1,13,25);b(wood[4],-1,15,34);
 for(let i=0;i<6;i++)b(wood[4+r(2)],r(27),9+r(4),2+r(5));
 // Open notebook, ink wash and a terracotta nursery pot.
 b('#84654f',4,9,15,3);b('#ab8c6b',4,8,15,3);
 b('#dfc69a',5,7,13,3);b('#f4dfb1',5,7,6,2);b('#f3d9aa',13,7,4,2);
 b('#ceb28a',11,7,1,3);b('#bd9c75',6,8,3);b('#bc9c78',13,8,3);
 pot(p,21,7,s);
}
function log(p,x,y,body,right=false){
 const {b,oval}=p;
 b(wood[0],x+2,y+1,body,8);b(wood[2],x+2,y+1,body-1,7);
 b(wood[3],x+1,y+1,body,2);b(wood[4],x+2,y+1,body-1);
 b(wood[1],x+2,y+5,body-1);b(wood[3],x+5,y+4,body-6);
 b(wood[3],x+3,y+7,body-4);b(wood[2],x+body-1,y+6,3);
 const u=right?x+body:x+2;
 oval(wood[0],u,y+4,4,4);oval(wood[4],u,y+4,3,3);oval(wood[5],u-1,y+3,2,2);
 b(wood[3],u,y+3,1,3);b(wood[2],u-1,y+6,2);b(wood[6],u-2,y+2,2);
}
function woodpile(p,s){
 shadow(p,17,25,13,3);
 log(p,6,15,18,true);log(p,4,17,19);log(p,7,11,17);log(p,10,16,16,true);
 if(s===3){p.b(snow[2],10,12,9);p.b(snow[3],10,11,4);}
 grasses(p,6,25,s,true);
}
function rock(p,s){
 const {b,oval,r}=p;
 const c=['#62606e','#76767d','#92918e','#aaa59c','#c3b4a0','#d3c6b0'];
 shadow(p,15,25,13,3);
 oval(c[0],17,20,11,6);oval(c[1],10,20,7,4);
 oval(c[1],17,19,10,6);oval(c[2],14,18,8,5);oval(c[3],13,16,6,3);
 oval(c[4],12,15,4,2);b(c[5],11,14,3);b(c[3],17,16,4,2);
 for(let j=0;j<7;j++){const v=7+r(16),w=16+r(7);b(c[j%2?2:1],v,w,1+r(3));}
 b(c[0],20,23,4);b(c[1],19,21,2);b(c[1],14,23,4);
 if(s===3){b(snow[2],10,14,7);b(snow[3],10,13,4);}
 else {b('#7f8e6e',8,20,4,2);b('#afac76',8,20,2);b('#879679',21,22,3);grasses(p,6,25,s);}
}
function plaque(p,s){
 const {b}=p;shadow(p,16,25,10,3);post(p,13,10,5,17,s);beams(p,3,7,26,11);
 b(wood[1],8,11,13);b(wood[2],8,14,10);b(iron[0],5,11,2);b(iron[2],5,10);b(iron[0],25,12,2);b(iron[2],25,11);
 grasses(p,15,26,s,true);
}
const KEYS=new Set(['fence','rail','table','bench','chest','shipping','shippingBin','barrel','wood','woodpile','rock','sign','pot']);
const meshes=new Map();
function canvas(){
 if(typeof OffscreenCanvas!=='undefined')return new OffscreenCanvas(48,49);
 if(typeof document!=='undefined'){const c=document.createElement('canvas');c.width=48;c.height=49;return c;}
 return null;
}
function direct(g,k,seed,season,vertical,shipping){
 const p=shader(g,seed);
 if(k==='fence'||k==='rail')fence(p,vertical,season);
 else if(k==='chest'||k==='shipping'||k==='shippingBin')chest(p,shipping,season);
 else if(k==='barrel')barrel(p,season);
 else if(k==='bench')bench(p,season);
 else if(k==='table')table(p,season);
 else if(k==='wood'||k==='woodpile')woodpile(p,season);
 else if(k==='rock')rock(p,season);
 else if(k==='sign')plaque(p,season);
 else if(k==='pot'){shadow(p,16,25,8,3);pot(p,12,19,season);}
}
export function drawFarmObject(g,k,x,y,o={},season=0){
 if(!KEYS.has(k))return false;
 if(typeof season==='string')season=['spring','summer','autumn','winter'].indexOf(season);
 season=season>=0&&season<=3?season:0;
 const seed=1+Math.abs(Math.trunc(o.seed??x*39+y*71))%9;
 const vertical=k==='rail'||['down','up','vertical','v'].includes(o.dir);
 const shipping=k!=='chest'||o.shipping===true||o.id==='shipping'||/env[ií]os/i.test(o.label||'');
 const key=[k,seed,season,vertical,shipping].join('/');
 const px=Math.round(x),py=Math.round(y);
 if(!meshes.has(key)){
   const c=canvas();if(c){
     const layer=c.getContext('2d');layer.translate(7,12);direct(layer,k,seed,season,vertical,shipping);meshes.set(key,c);
   }
 }
 const c=meshes.get(key);
 if(c&&typeof g.drawImage==='function')g.drawImage(c,px-7,py-12);
 else{g.save();g.translate(px,py);direct(g,k,seed,season,vertical,shipping);g.restore();}
 return true;
}
