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
 shade(p,17,35,54,8);
 el(C.cool,16,30,55,11);el(C.stone,16,29,54,11);el(C.shade,16,27,53,11);
 basin(p,16,21,53,19);
 for(const x of [-27,-15,-2,15,32,45,58]){b(C.stone,x,33+Math.round(5*Math.cos((x-15)/24)),2,3);b(C.plaster,x+2,35+Math.round(5*Math.cos((x-15)/24)),4);}
 // Ivory ceramic seams and the cold side of the glazed trough.
 for(const [u,v] of [[-16,35],[-9,37],[0,38],[10,39],[22,40],[33,38],[44,36]]){
  b(C.stone,u,v,3);b(C.plaster,u,v+1,4);
 }
 el(C.aqua[1],16,22,10,5);el(C.plaster,16,20,8,4);
 el(C.cream,16,19,7,3);b(C.shade,10,-16,12,35);
 b(C.stone,18,-15,4,34);b(C.cream,10,-16,5,34);b(C.light,10,-15,2,32);
 b(C.plaster,12,12,7);b(C.stone,13,16,6);
 basin(p,16,-16,19,8);
 el(C.plaster,16,-23,4,3);
 b(C.clay[1],13,-36,7,11);b(C.clay[3],14,-35,4,9);
 el(C.clay[0],16,-35,4,3);el(C.clay[3],16,-36,3,2);b(C.clay[4],15,-38,3);
 b(C.aqua[3],12,-32,2,2);b(C.aqua[1],18,-31,2,2);
 for(const [x,y,flip] of [[-29,25,1],[62,22,-1]]){
  b('#6f8b65',x,y,4,2);ln('#8b945d',x+2,y,x+2+flip,y-5);
  ln('#709362',x+1,y,x+1-flip,y-7);b('#bb8e70',x+1-flip,y-7,2);
 }
 if(winter){b('#d5e0d4',-22,22,8);b('#e2e8d4',44,25,6);b('#c6d5c9',4,-19,4);}
}
function droplets(p,phase){
 const {b,ln}=p;
 ln(C.aqua[4],10,-26,4,-15);ln(C.aqua[5],9,-24,5,-16);
 ln(C.aqua[3],21,-25,28,-17);
 for(let j=0;j<5;j++){
   const k=(phase+j*3)%17,v=-11+k*2.15;
   const shift=(j%3)-1;
   b(j%2?C.aqua[4]:C.aqua[5],-4+shift,v,1,1+k%2);b(C.aqua[4],36-shift,v+1,1,2);
 }
 for(let j=0;j<4;j++){
   const w=2+(phase+j*3)%8, y=18+(j%2)*7;
   b(j%2?C.aqua[4]:C.aqua[2],-18+j*20-w/2,y,w);
   b(C.aqua[4],-15+j*20,y+3,2);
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
 shade(p,16,27,24,4);
 for(const x of [-1,32]){
  b(C.cool,x,5,3,21);b(C.anvil,x+1,8,1,13);
  ln(C.cool,x,23,x-4,28);ln(C.cool,x,23,x+4,28);
  b(C.cool,x-1,13,8,2);b(C.aqua[4],x+1,13,5);
 }
 for(const y of [4,10]){
  b(C.darkWood,-6,y,44,5);b(C.lightWood,-5,y,42,3);b(C.sawn,-4,y,40);
 }
 b(C.darkWood,-8,17,48,7);b(C.wood,-7,16,46,5);b(C.sawn,-7,16,45);
 for(const x of [-1,33]){b(C.cool,x,6);b(C.cool,x,12);b(C.cool,x,18);}
 if(winter){b('#bdcebd',-4,16,19);b('#dde3cd',-3,15,9);}
}
const stalls=Object.freeze({
 'stall-fruta':{cloth:['#8e372f','#c95a38','#f28b54'],goods:'fruta'},
 'stall-verdura':{cloth:['#936324','#d69b36','#ffd268'],goods:'verdura'},
 'stall-loza':{cloth:['#2d536d','#427f9f','#70b8cc'],goods:'loza'},
 'stall-flores':{cloth:['#a33f78','#e868a8','#ffb2dc'],goods:'flores'},
 'stall-pan':{cloth:['#4d6b3b','#79a04b','#b8d36a'],goods:'pan'},
});
function stall(p,{cloth:[shadeColor,mid,lit],goods}){
 const {b,ln,el}=p;
 shade(p,17,28,21,5);
 b(C.darkWood,-1,-1,3,28);b(C.lightWood,0,-1,1,25);
 b(C.darkWood,31,-1,3,28);b(C.lightWood,32,-1,1,25);
 b(C.darkWood,-5,18,42,10);b(C.wood,-4,19,40,8);b(C.sawn,-3,19,38,2);
 for(let j=0;j<4;j++)b(j%2?C.lightWood:C.darkWood,-2,21+j*2,36);
 for(const x of [1,29]){b(C.umber,x,20,2,8);b(C.plaster,x,21,1);}
 b(C.umber,-6,16,43,3);b(C.sawn,-6,15,43,2);
 for(let y=-10;y<=7;y++){
  const inset=Math.max(0,Math.floor((-y+2)/4));
  for(let x=-5+inset;x<=36-inset;x++){
   if(y===7&&((x+5)%8===0||(x+6)%8===0))continue;
   const band=(x+5+Math.floor(y/5)+2)%8<4;
   const ramp=y<-7?2:y<4?1:0;
   b(band?[C.sand,C.cream,C.light][ramp]:[shadeColor,mid,lit][ramp],x,y);
  }
 }
 b(shadeColor,-3,4,36);ln(lit,2,-9,31,-9);
 for(const x of [3,15,27]){
  if(goods==='flores'){
   b(C.darkWood,x-3,11,8,6);b(C.aqua[0],x-2,12,6,4);b(C.aqua[3],x-2,12,6,1);
   for(const [j,dy,c] of [[-2,0,'#f477be'],[0,-2,'#fff8dc'],[2,-1,'#ffcf5a'],[4,0,'#c39cca'],[1,1,'#ee6736']]){b('#318c26',x+j,8+dy,1,4);b(c,x+j-1,7+dy,2,2);}
  }else if(goods==='pan'){
   b(C.darkWood,x-4,12,10,5);b(C.sawn,x-4,12,10,1);
   for(const [j,dy] of [[-3,0],[1,-1],[3,1]]){el('#8a5128',x+j,11+dy,3,2);b('#d99a52',x+j-2,10+dy,4,1);b('#f2c37a',x+j-1,10+dy,2,1);}
  }else if(goods==='loza'){
   el(C.aqua[0],x,13,4,3);el(C.light,x,12,3,2);
   b(C.aqua[3],x-2,12,4);b(C.aqua[0],x-1,12,2);
   b(C.aqua[1],x+4,11,3,4);b(C.aqua[4],x+4,10,3);b(C.light,x+4,12,1,2);
  }else{
   b(C.darkWood,x-4,10,10,6);b(C.sawn,x-4,14,10,2);b(C.wood,x-3,15,8);
   for(const [j,dy] of [[-2,0],[1,-1],[4,0]]){
    const c=goods==='fruta'?(x===15?['#bc4e45','#f68863']:['#c76628','#ffae4f']):(x===15?['#67486d','#b180aa']:['#356339','#93b65e']);
    el(c[0],x+j,11+dy,1,1);b(c[1],x+j-1,10+dy);b('#476843',x+j,9+dy);
   }
  }
 }
 if(goods==='flores'||goods==='pan'){b(C.cream,20,20,8,4);b(mid,21,21,5);}
 else if(goods==='loza') {b(C.cream,13,20,10,5);b(C.aqua[2],13,22,10);b(C.aqua[0],17,21,2,4);}
 else {b(C.cream,20,20,8,4);b(mid,21,21,5);b(C.darkWood,23,22,3);}
}
function table(p,work){
 const {b,ln}=p;
 shade(p,16,27,23,5);legs(p,-7,4,47,24,work===false);
 b(C.darkWood,-8,-3,49,12);b(C.lightWood,-7,-3,47,10);
 b(C.sawn,-6,-3,45,3);b(C.wood,-6,1,46);b(C.sawn,-6,2,43);b(C.wood,-7,7,48);
 b(C.umber,-6,6,46);
 if(work){
  b(C.darkWood,1,8,30,5);b(C.wood,2,9,28,4);b(C.lightWood,3,9,26);
  b(C.anvil,26,-4,9,7);b(C.cool,25,-3,11,5);b(C.base,26,1,8,4);b(C.aqua[4],26,-3,8);
  ln(C.darkWood,2,2,6,-3);ln(C.cream,2,1,6,-4);b(C.anvil,3,-4,6,3);b(C.aqua[3],3,-4,4);
  b(C.shade,14,-1,5,4);b(C.plaster,14,-1,4,3);b(C.light,14,-1,3);
 } else {
  b(C.aqua[1],13,-3,4,9);b(C.aqua[3],13,-3,2,7);
  plate(p,3,0);plate(p,29,0);
  b(C.clay[1],15,-6,4,6);b(C.clay[3],15,-5,2,4);
  b('#7f975d',16,-9,1,4);b('#d39ca0',15,-10,3,2);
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
  if(o.id==='town_stall_flores')return 'stall-flores';
  if(o.id==='town_stall_pan')return 'stall-pan';
  if(o.id==='town_table_27_17'||x===864&&y===544)return 'stall-verdura';
  if(o.id==='town_table_29_17'||x===928&&y===544)return 'stall-loza';
  if(o.market||o.id==='town_table_23_16'||x===736&&y===512)return 'stall-fruta';
  return 'cafe';
 }
 if(k==='table'&&(o.map==='house'||/trabajo/i.test(o.label||'')))return 'work';
 if(k==='bench'&&o.map==='town')return 'bench';
 if(k==='sign'&&o.map==='town'&&/plaza/i.test(o.label||''))return 'board';
 return null;
}
const bm=new Map();
function makeCanvas(){
 if(typeof OffscreenCanvas!=='undefined')return new OffscreenCanvas(144,112);
 if(typeof document!=='undefined'){const c=document.createElement('canvas');c.width=144;c.height=112;return c;}
 return null;
}
function draw(p,m,season){
 switch(m){
  case 'fountain':fountain(p,season===3);break;
  case 'bed':bed(p);break;
  case 'board':board(p);break;
  case 'bench':bench(p,season===3);break;
  case 'stall-fruta':case 'stall-verdura':case 'stall-loza':case 'stall-flores':case 'stall-pan':stall(p,stalls[m]);break;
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
  const cv=makeCanvas();if(cv){const cg=cv.getContext('2d');if(cg){cg.translate(58,52);draw(pen(cg,seed),m,season);bm.set(key,cv);}}
 }
 const image=bm.get(key);
 if(image&&typeof g.drawImage==='function')g.drawImage(image,px-58,py-52);
 else{g.save();g.translate(px,py);draw(pen(g,seed),m,season);g.restore();}
 if(m==='fountain'&&o.time>0&&season!==3){
   g.save();g.translate(px,py);droplets(pen(g,1),Math.floor(o.time/130)%17);g.restore();
 }
 return true;
}
