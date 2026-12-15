/* Villa de la Sal. Original one-pixel details, anchor-compatible with the atlas. */
const C={
 cool:'#486060',base:'#706b6d',umber:'#77574d',stone:'#938778',shade:'#b7a48a',
 plaster:'#d1bd9b',cream:'#e8d2a7',light:'#f6e5bb',sand:'#c4a07e',
 darkWood:'#624940',wood:'#916247',lightWood:'#b77e53',sawn:'#d09b64',
 clay:['#804e45','#a05b49','#bf7456','#d78f66','#eca473'],
 aqua:['#3b5f64','#437b7c','#509795','#6bb0a6','#9acbb7','#d6e5c4'],
 rust:'#a86d55',anvil:'#687c7e'
};
function pen(g,seed){
 let z=(seed|0)||1;
 const r=(max)=>((z=Math.imul(z,1664525)+1013904223>>>0)>>>8)%max;
 const b=(c,x,y,w=1,h=1)=>{if(w<=0||h<=0)return;g.fillStyle=c;g.fillRect(Math.floor(x),Math.floor(y),w,h);};
 const el=(c,x,y,rx,ry)=>{for(let v=-ry;v<=ry;v++){const w=Math.round(rx*Math.sqrt(1-(v/(ry+.6))**2));b(c,x-w,y+v,w*2+1);}};
 const ln=(c,x,y,u,v)=>{const n=Math.max(Math.abs(x-u),Math.abs(y-v),1);for(let i=0;i<=n;i++)b(c,x+(u-x)*i/n,y+(v-y)*i/n);};
 return {b,el,ln,r};
}
function shade(p,x,y,w,h){
 p.el('#46575924',x+2,y,w,h);
 p.el('#43515120',x,y+1,w-2,Math.max(1,h-1));
}
function cracks(p,x,y,rx){
 const {b,ln}=p;
 for(const [u,v] of [[-rx+7,2],[-rx+12,6],[-rx+20,8],[rx-20,8],[rx-12,6],[rx-7,1]]){
  ln(C.stone,x+u,y+v,x+u+Math.sign(u)*2,y+v+3);
  b(C.light,x+u-1,y+v-1,2);
 }
}
function basin(p,x,y,rx,ry){
 const {b,el,r}=p;
 el(C.cool,x,y+4,rx+1,ry+1);
 el(C.stone,x,y+3,rx+1,ry);
 el(C.shade,x,y+1,rx,ry);
 el(C.cream,x,y,rx,ry);
 el(C.light,x,y-1,rx-2,ry-1);
 el(C.aqua[0],x,y+1,rx-5,ry-3);
 el(C.aqua[2],x,y+1,rx-7,ry-4);
 el(C.aqua[3],x-2,y+1,rx-8,ry-6);
 for(let j=0;j<20;j++){
  const u=r(rx*2-12)-rx+6,v=r(Math.max(2,ry*2-8))-ry+5;
  if(u*u/(rx*rx)+v*v/((ry-2)**2)<.55)b(C.aqua[j%3+2],x+u,y+v,1+r(5));
 }
 cracks(p,x,y,rx);
}
function fountain(p,winter=false){
 const {b,el,ln}=p;
 shade(p,17,35,39,5);
 el(C.cool,16,30,40,9);el(C.stone,16,29,39,9);el(C.shade,16,27,39,9);
 basin(p,16,23,39,14);
 // Ivory ceramic seams and the cold side of the glazed trough.
 for(const [u,v] of [[-16,35],[-9,37],[0,38],[10,39],[22,40],[33,38],[44,36]]){
  b(C.stone,u,v,3);b(C.plaster,u,v+1,4);
 }
 el(C.aqua[1],16,22,10,5);el(C.plaster,16,20,8,4);
 el(C.cream,16,19,7,3);b(C.shade,11,-8,10,27);
 b(C.stone,18,-7,4,26);b(C.cream,11,-8,5,26);b(C.light,11,-7,2,24);
 b(C.plaster,12,12,7);b(C.stone,13,16,6);
 basin(p,16,-7,16,6);
 el(C.plaster,16,-13,4,3);
 b(C.clay[1],13,-26,7,11);b(C.clay[3],14,-25,4,9);
 el(C.clay[0],16,-25,4,3);el(C.clay[3],16,-26,3,2);b(C.clay[4],15,-28,3);
 b(C.aqua[3],12,-22,2,2);b(C.aqua[1],18,-21,2,2);
 for(const [x,y,flip] of [[-17,25,1],[49,22,-1]]){
  b('#6f8b65',x,y,4,2);ln('#8b945d',x+2,y,x+2+flip,y-5);
  ln('#709362',x+1,y,x+1-flip,y-7);b('#bb8e70',x+1-flip,y-7,2);
 }
 if(winter){b('#d5e0d4',-22,22,8);b('#e2e8d4',44,25,6);b('#c6d5c9',4,-9,4);}
}
function droplets(p,phase){
 const {b,ln}=p;
 ln(C.aqua[4],10,-16,4,-4);ln(C.aqua[5],9,-14,5,-6);
 ln(C.aqua[3],21,-15,28,-6);
 for(let j=0;j<5;j++){
   const k=(phase+j*3)%17,v=-1+k*1.6;
   const shift=(j%3)-1;
   b(j%2?C.aqua[4]:C.aqua[5],-1+shift,v,1,1+k%2);b(C.aqua[4],33-shift,v+1,1,2);
 }
 for(let j=0;j<4;j++){
   const w=2+(phase+j*3)%8, y=18+(j%2)*7;
   b(j%2?C.aqua[4]:C.aqua[2],-12+j*14-w/2,y,w);
   b(C.aqua[4],-9+j*14,y+3,2);
 }
}
function board(p){
 const {b,ln}=p;
 shade(p,16,26,10,2);
 b(C.darkWood,13,11,6,16);b(C.lightWood,14,12,2,14);
 b(C.darkWood,3,6,26,18);b(C.wood,4,7,24,16);
 b(C.sawn,5,8,22,14);b(C.lightWood,4,19,24,3);b(C.wood,7,12,18);b(C.wood,5,16,20);
 b(C.sand,8,9,9,10);b(C.light,8,9,8,8);b(C.shade,10,11,3);b(C.shade,10,13,5);
 b('#aa7579',17,12,7,7);b('#e7c39e',18,12,6,5);b(C.stone,19,14,3);b(C.rust,18,12);
 ln(C.clay[1],3,7,6,4);b(C.clay[1],6,4,20,3);b(C.clay[2],5,4,23,2);b(C.clay[4],6,4,21);
}
function legs(p,x,y,w,h,tile=false){
 const {b}=p;
 for(const u of [x+3,x+w-5]){
  b(C.darkWood,u,y,4,h);b(tile?C.stone:C.wood,u+1,y,2,h-1);
  b(tile?C.shade:C.lightWood,u+1,y+1,1,Math.max(1,h-4));
 }
}
function plate(p,x,y){
 const {el,b}=p;
 el(C.base,x,y+1,4,2);el(C.cream,x,y,4,2);el(C.light,x,y,3,1);
 b(C.aqua[2],x+1,y,2);b(C.aqua[1],x-2,y,1);
}
function bench(p,winter){
 const {b,ln}=p;
 shade(p,16,26,12,3);
 for(const x of [6,25]){
  b(C.cool,x,16,2,10);b(C.anvil,x,17,1,6);
  ln(C.cool,x,23,x-3,26);ln(C.cool,x,23,x+3,26);
 }
 b(C.darkWood,4,13,24,4);b(C.lightWood,5,12,22,3);b(C.sawn,6,12,19);
 b(C.darkWood,3,19,26,3);b(C.wood,4,17,24,3);b(C.sawn,4,17,24);
 for(const x of [6,25]){b(C.cool,x,16);b(C.aqua[4],x,15);}
 if(winter){b('#bdcebd',5,17,11);b('#dde3cd',5,16,6);}
}
function stall(p){
 const {b,ln}=p;
 shade(p,16,26,16,3);
 legs(p,-2,14,36,13);
 for(const x of [0,31]){
  b(C.darkWood,x,-3,3,28);b(C.wood,x+1,-2,1,25);
 }
 b(C.clay[0],-2,0,36,8);b(C.clay[3],-2,-3,36,6);b(C.clay[1],-2,3,36,2);
 for(const x of [1,11,21,31]){
  b(C.cream,x,-2,4,8);b(C.light,x,-3,3,2);b(C.sand,x,5,4);
 }
 for(let x=-2;x<34;x+=5)b(C.clay[0],x,7,3);
 b(C.darkWood,-1,15,34,8);b(C.wood,0,16,32,8);b(C.lightWood,0,18,32,4);
 b(C.sawn,0,15,33,2);b(C.wood,1,22,30);
 for(const x of [4,16,26]){
  b(C.darkWood,x-2,12,8,3);b(C.wood,x-1,13,7,2);
  b(C.clay[2],x,10,4,3);b(C.clay[4],x,10,2);b('#82945c',x+3,10,3);
 }
 b(C.aqua[0],20,18,8,4);b(C.aqua[2],20,18,7,3);b(C.cream,21,19,4);
 ln(C.wood,3,24,8,19);ln(C.wood,28,21,30,24);
}
function table(p,work){
 const {b,ln}=p;
 shade(p,16,26,15,4);legs(p,-2,12,36,15,work===false);
 b(C.darkWood,-2,7,36,10);b(C.lightWood,-1,7,34,8);
 b(C.sawn,0,7,32,3);b(C.wood,0,11,33);b(C.sawn,0,12,30);b(C.wood,-1,15,35);
 b(C.umber,0,14,33);
 if(work){
  b(C.darkWood,1,16,25,5);b(C.wood,2,17,23,4);b(C.lightWood,3,17,21);
  b(C.anvil,22,6,9,7);b(C.cool,21,7,11,5);b(C.base,22,11,8,4);b(C.aqua[4],22,7,8);
  ln(C.darkWood,6,12,10,7);ln(C.cream,6,11,10,6);b(C.anvil,7,6,6,3);b(C.aqua[3],7,6,4);
  b(C.shade,14,9,5,4);b(C.plaster,14,9,4,3);b(C.light,14,9,3);
 } else {
  b(C.aqua[1],13,6,4,9);b(C.aqua[3],13,6,2,7);
  plate(p,7,10);plate(p,24,10);
  b(C.clay[1],15,3,4,6);b(C.clay[3],15,4,2,4);
  b('#7f975d',16,0,1,4);b('#d39ca0',15,-1,3,2);
 }
}
function bed(p){
 const {b,ln}=p;
 shade(p,16,29,12,4);
 b(C.darkWood,5,-9,22,17);b(C.wood,6,-9,20,16);b(C.lightWood,8,-8,16,11);
 b(C.sawn,8,-8,14,2);b(C.wood,10,-4,12,2);
 for(const x of [4,26]){
  b(C.darkWood,x,-10,3,19);b(C.sawn,x,-10,2,3);b(C.lightWood,x,-7,1,13);
  b(C.darkWood,x,25,3,7);b(C.wood,x+1,26,1,5);
 }
 b(C.darkWood,5,1,22,28);b(C.shade,6,3,20,24);b(C.cream,6,2,19,23);
 b(C.light,7,2,17,4);b(C.sand,7,6,18,1);
 b(C.aqua[0],5,10,22,17);b(C.aqua[1],6,10,20,16);
 b(C.aqua[2],6,10,17,14);b(C.aqua[3],6,10,18,3);
 for(const y of [15,20,24]){b(C.aqua[4],7,y,16);b(C.aqua[1],7,y+1,16);}
 for(const x of [9,15,21]){ln(C.aqua[2],x,13,x+2,15);b(C.aqua[3],x,14);}
 b(C.wood,6,26,20,3);b(C.sawn,7,26,18);
}
function mode(k,x,y,o){
 if(k==='fountain')return k;
 if(k==='bed')return k;
 if(k==='table'&&o.map==='town'){
  if(o.market||o.id==='town_table_23_16'||x===736&&y===512)return 'stall';
  return 'cafe';
 }
 if(k==='table'&&(o.map==='house'||/trabajo/i.test(o.label||'')))return 'work';
 if(k==='bench'&&o.map==='town')return 'bench';
 if(k==='sign'&&o.map==='town'&&/plaza/i.test(o.label||''))return 'board';
 return null;
}
const bm=new Map();
function makeCanvas(){
 if(typeof OffscreenCanvas!=='undefined')return new OffscreenCanvas(104,88);
 if(typeof document!=='undefined'){const c=document.createElement('canvas');c.width=104;c.height=88;return c;}
 return null;
}
function draw(p,m,season){
 switch(m){
  case 'fountain':fountain(p,season===3);break;
  case 'bed':bed(p);break;
  case 'board':board(p);break;
  case 'bench':bench(p,season===3);break;
  case 'stall':stall(p);break;
  case 'work':table(p,true);break;
  case 'cafe':table(p,false);break;
 }
}
export function drawPlazaObject(g,k,x,y,o={},season=0){
 const m=mode(k,x,y,o);if(!m)return false;
 if(typeof season==='string')season=['spring','summer','autumn','winter'].indexOf(season);
 const key=m+'_'+(season===3?1:0),seed=m.charCodeAt(0)*1337;
 const px=Math.round(x),py=Math.round(y);
 if(!bm.has(key)){
  const cv=makeCanvas();if(cv){const cg=cv.getContext('2d');if(cg){cg.translate(38,39);draw(pen(cg,seed),m,season);bm.set(key,cv);}}
 }
 const image=bm.get(key);
 if(image&&typeof g.drawImage==='function')g.drawImage(image,px-38,py-39);
 else{g.save();g.translate(px,py);draw(pen(g,seed),m,season);g.restore();}
 if(m==='fountain'){
   g.save();g.translate(px,py);droplets(pen(g,1),Math.floor((o.time||0)/95)%17);g.restore();
 }
 return true;
}
