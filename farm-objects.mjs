import {furniture,rail} from './mobiliario.mjs';
/** Finca del Alisio · Original 32px props, built out of integer pixel clusters. */
const C={
 oak:['#573f3e','#784d43','#a16e51','#c58d5f','#e3b57f','#f3cf96'],
 pine:['#465854','#667767','#8e9472','#b6ad81'],
 clay:['#79494b','#9f5d57','#c07d63','#de9c73','#f0ba83'],
 metal:['#475052','#586f70','#7c9590','#a4afa0','#d3c9a9'],
 brass:['#735445','#9c744e','#be935e','#dfb67a','#f0cf91'],
 stone:['#5f5e68','#767880','#92958d','#afa89b','#d1c1a8'],
 fields:[['#597249','#6e9052','#a3ac63'],['#687849','#7f925a','#b5b473'],['#796a4d','#a18552','#bdac70'],['#526d7d','#91b1b8','#d4e5e2']]
};
function pen(g,seed){
 let z=(seed|0)||31387;
 const rnd=n=>((z=(Math.imul(z,1664525)+1013904223)>>>0)>>>9)%Math.max(1,n);
 const px=(c,x,y,w=1,h=1)=>{if(w<=0||h<=0)return;g.fillStyle=c;g.fillRect(Math.floor(x),Math.floor(y),w,h);};
 const el=(c,x,y,rx,ry)=>{for(let v=-ry;v<=ry;v++){const w=Math.round(rx*Math.sqrt(1-(v/(ry+.51))**2));px(c,x-w,y+v,w*2+1);}};
 const ln=(c,x,y,u,v)=>{const n=Math.max(Math.abs(x-u),Math.abs(y-v),1);for(let i=0;i<=n;i++)px(c,x+(u-x)*i/n,y+(v-y)*i/n);};
 const rows=(c,x,y,data)=>{for(let j=0;j<data.length;j++){const row=data[j];if(row)px(c,x+row[0],y+j,row[1]);}};
 return {px,el,ln,rows,rnd};
}
function shade(p,x=16,y=27,a=14,b=3){
 p.el('#494e5939',x+2,y,a+1,b+1);p.el('#424a482e',x,y+1,a-1,b);
}
function turf(p,x,y,s,flip=false){
 const {px,rnd}=p,[d,m,h]=C.fields[s],k=flip?-1:1;
 px(d,x-3,y+1,7);px(d,x,y-2,1,3);px(m,x+k*2,y-2,1,4);px(h,x+k*2,y-3-rnd(2),1);px(m,x-k*3,y-1,2);
}
function timber(p,x,y,w,h,look=0){
 const {px,rnd}=p,c=C.oak;
 px(c[0],x,y+1,w,h-1);px(c[1],x+1,y,w-2,h);
 px(c[2+look],x+1,y+1,w-2,h-2);px(c[4+look],x+1,y+1,w-3);
 px(c[1],x+2,y+h-2,w-4);
 if(w>12)for(let i=0;i<Math.floor(w/9);i++){
  const u=x+2+rnd(w-8),v=y+2+rnd(Math.max(1,h-3));
  px(c[i%2?1:3],u,v,2+rnd(4));
 }
}
function upright(p,x,y,w,h,s=0){
 const {px,rnd}=p,c=C.oak;
 px(c[0],x+1,y,w-2,h);px(c[0],x,y+2,w,h-4);
 px(c[2],x+1,y+1,w-2,h-2);px(c[1],x+w-2,y+3,1,h-4);
 px(c[3],x+1,y+2,1,h-4);px(c[4],x+1,y+1,w-2,2);
 px(c[5],x+1,y+1,w-3);px(c[1],x+2,y+3+rnd(h-8),1,3);
 if(s===3){px('#cde0d9',x+1,y,w-2);px('#e5eadd',x+1,y-1,w-3);}
}
function nail(p,x,y){
 p.px(C.metal[0],x,y,2,2);p.px(C.metal[3],x,y,1);
}
function horizontalFence(p,s){
 const {px}=p,c=C.oak;
 shade(p,4,26,6,3);shade(p,25,25,5,2);
 timber(p,-1,9,34,6);timber(p,-1,17,34,6);
 px(c[3],8,10,19,1);px(c[4],10,10,11,1);px(c[3],8,18,17,1);
 px(c[1],12,12,7);px(c[1],27,20,6);
 upright(p,1,4,7,23,s);nail(p,4,12);nail(p,4,20);
 px(c[0],1,25,7,1);px(c[1],2,25,4,1);turf(p,5,26,s);
}
function verticalFence(p,s){
 const {px}=p,c=C.oak;
 shade(p,18,26,6,3);
 px(c[0],12,-5,4,38);px(c[2],13,-5,2,37);px(c[4],13,-4,1,32);
 px(c[0],18,-7,4,38);px(c[2],19,-6,2,35);px(c[3],19,-4,1,30);
 upright(p,12,-4,10,9,s);upright(p,12,17,10,11,s);
 nail(p,17,0);nail(p,17,20);turf(p,15,27,s,true);
}
function gate(p,vertical,s,open){
 const {px,ln}=p,c=C.oak;
 shade(p,16,27,15,3);
 if(vertical){
  upright(p,11,-4,10,12,s);upright(p,11,18,10,10,s);
  if(open){timber(p,18,8,15,4);timber(p,19,12,13,4);ln(c[3],19,14,30,8);}
  else{px(c[0],13,6,7,13);px(c[2],14,6,5,14);px(c[4],14,7,1,11);ln(c[3],15,17,18,8);nail(p,17,10);}
  turf(p,13,27,s);return;
 }
 upright(p,0,3,7,25,s);upright(p,26,3,7,25,s);
 if(open){
  timber(p,4,8,13,5);timber(p,4,16,11,5);ln(c[0],8,18,16,9);ln(c[3],8,17,16,8);
  px(c[1],15,9,3,12);px(c[4],15,10,1,9);nail(p,6,11);
 }else{
  timber(p,6,9,20,5);timber(p,6,17,20,5);
  for(const x of [7,11,20,24]){px(c[1],x,10,2,11);px(c[4],x,10,1,10);}
  ln(c[0],8,20,23,10);ln(c[3],8,19,23,9);ln(c[4],9,18,22,10);
  nail(p,6,11);nail(p,6,18);px(C.metal[0],22,13,6,4);px(C.brass[3],23,13,4,2);
 }
 turf(p,4,28,s);turf(p,27,28,s,true);
}
function planks(p,x,y,w,h,d=1){
 const {px,rnd}=p,c=C.oak;
 px(c[0],x,y,w,h);
 for(let j=1;j<h-1;j++){
  const k=j%4===0?1:j%4===1?4:2+d;
  px(c[k],x+1,y+j,w-2);
  if(j%4===2&&w>9){const u=x+2+rnd(w-7);px(c[2],u,y+j,3+rnd(3));}
 }
}
function shipping(p,s){
 const {px}=p,c=C.oak;
 shade(p,17,27,14,4);
 px(c[0],3,24,5,5);px(c[0],24,24,5,5);
 planks(p,3,10,27,16);
 px(c[0],2,10,29,4);px(c[1],3,7,27,5);px(c[3],3,6,27,5);
 px(c[4],4,5,25,3);px(c[5],5,5,22,1);
 px(C.clay[1],6,6,21,3);px(C.clay[3],7,6,19,1);px(C.clay[0],6,9,21,1);
 px(c[0],6,11,21,3);px('#413e44',7,11,19,1);px(c[4],7,14,19,1);
 for(const d of [4,25]){px(c[1],d,14,4,11);px(c[4],d,15,1,9);nail(p,d+1,16);nail(p,d+1,22);}
 // Finca del Alisio enamel seal, showing an orchard sprig, not a money glyph.
 px('#584b4b',11,16,11,8);px('#788775',12,16,9,7);px('#e5d7a1',13,17,7,5);
 px('#688766',16,18,1,4);px('#8d9c67',14,17,2,2);px('#688766',17,17,2,2);
 px('#b07954',15,21,4,1);
 if(s===3){px('#cde0d9',5,5,8,1);px('#e5eadd',5,4,6,1);}
 else{turf(p,4,28,s);turf(p,27,27,s,true);}
}
function chest(p,s){
 const {px,rows}=p,c=C.oak;
 shade(p,17,27,13,4);
 planks(p,4,12,25,14,0);
 rows(c[0],4,6,[[5,15],[3,19],[2,21],[1,23],[0,25],[0,25],[0,25],[0,25]]);
 rows(c[2],4,6,[[6,13],[4,17],[3,19],[2,21],[1,23],[1,23],[1,23]]);
 px(c[4],10,7,15);px(c[3],8,9,17);px(c[1],5,12,23,2);
 for(const i of [7,24]){
  px(C.metal[0],i,9,3,14);px(C.metal[1],i+1,9,2,13);px(C.metal[3],i+1,10,1,9);nail(p,i,20);
 }
 px(C.brass[0],13,12,7,8);px(C.brass[2],14,12,5,7);px(C.brass[4],14,13,4,1);
 px(C.brass[0],16,15,1,3);px(c[3],12,21,10,1);
 px(c[0],5,24,4,3);px(c[0],24,24,4,3);
 if(s===3){px('#c3dad7',10,7,8,1);px('#e5eadd',11,6,5,1);}
}
function leg(p,x,y,h,c=C.oak){
 const {px}=p;
 px(c[0],x,y,4,h);px(c[2],x+1,y,2,h-1);px(c[3],x+1,y+1,1,h-3);
 px(c[0],x-1,y+h-2,6,2);px(c[1],x,y+h-2,4,1);
}
function bench(p,s){
 const {px,ln}=p,c=C.oak,m=C.metal;
 shade(p,16,27,24,4);
 for(const x of [0,32]){
  ln(m[0],x,4,x,25);ln(m[0],x,24,x-3,28);ln(m[0],x,24,x+4,28);
  px(m[1],x,5,3,19);px(m[2],x+1,7,1,16);px(m[2],x-3,27,4);
  px(m[0],x-2,15,5,3);px(m[2],x-1,15,4);
 }
 timber(p,-5,4,43,5);timber(p,-5,10,43,5);timber(p,-8,17,49,7,1);
 px(c[0],-7,22,47,3);px(c[5],-6,17,43);px(c[4],-3,5,38);
 for(const x of [0,32]){nail(p,x,6);nail(p,x,12);nail(p,x,19);}
 if(s===3){px('#cde0d9',-2,4,15);px('#e5eadd',-2,3,9);}
}
function roundPot(p,x,y,s,h=0){
 const {px,el,ln}=p,c=C.fields[s];
 el('#62494b54',x,y+7,7,2);
 px(C.clay[0],x-6,y,13,4);px(C.clay[1],x-5,y+2,11,5);px(C.clay[2],x-4,y+1,8,5);
 px(C.clay[3],x-3,y+3,2,3);px(C.clay[4],x-5,y,10,1);
 px('#59493f',x-4,y-1,9,2);ln(c[0],x,y,x-1,y-9-h);
 ln(c[0],x,y,x+4,y-6-h);ln(c[1],x,y-3,x-5,y-7-h);
 el(c[0],x+4,y-7-h,3,2);el(c[1],x-5,y-7-h,3,2);px(c[2],x+4,y-8-h,2);
 for(const [u,v] of [[-1,-10],[3,-7],[-5,-6]]){
  el(s===3?'#dce6e3':'#d99b9a',x+u,y+v-h,2,2);px(s===3?'#f1f0db':'#edbc94',x+u,y+v-h);
 }
}
function table(p,s){
 const {px}=p,c=C.oak;
 shade(p,17,27,24,5);
 leg(p,-1,9,20);leg(p,33,9,20);timber(p,2,20,33,4);
 planks(p,-7,-2,47,14,1);px(c[4],-6,-2,45,2);px(c[1],-6,9,45,3);
 px('#6e9285',1,1,16,7);px('#bed3aa',2,1,13);
 px('#e6c997',2,1,14,4);px('#fff4ca',2,1,7,2);px('#b39274',8,1,1,4);
 roundPot(p,29,0,s);
}
function workbench(p,s){
 const {px,ln}=p,c=C.oak,m=C.metal;
 shade(p,17,27,15,4);
 leg(p,3,13,15);leg(p,26,13,15);timber(p,5,21,23,4);
 planks(p,0,8,34,9,0);px(c[4],1,8,31,2);px(c[1],1,16,31,2);
 px(c[0],4,0,23,9);px(c[2],4,1,23,7);px(c[3],5,1,21,1);
 for(const [x,y,color] of [[7,3,m[2]],[11,4,m[3]],[19,3,C.brass[3]],[24,3,m[2]]]){px('#5c4a49',x,y,2,4);px(color,x,y,1,2);}
 px(m[0],0,11,8,7);px(m[1],1,10,7,5);px(m[3],1,10,6,1);px(m[2],-2,15,9,1);
 px('#e1c99b',14,10,9,4);px('#9ba299',15,11,5,1);
 ln(C.brass[2],26,10,31,12);px(C.brass[4],29,11,3);
 px(c[5],8,13,2);px(c[5],11,12,2);
}
function barrel(p,s){
 const {px,el}=p,c=C.oak,m=C.metal;
 shade(p,16,27,16,4);
 for(let j=0;j<28;j++){
  const wing=j<4||j>23?2:0,x=1+wing,w=30-wing*2;
  px(c[0],x,j,w);px(c[2],x+1,j,w-2);px(c[3],x+3,j,w-9);
  for(const i of [4,9,15,22])if(i<w-1)px(i===9?c[4]:c[1],x+i,j,1);
 }
 el(c[1],16,1,14,5);el(c[4],16,0,13,4);px(c[5],7,-2,17);px(c[2],5,1,23);
 px(c[3],12,0,4);px(c[0],18,1,3);
 for(const y of [8,21]){px(m[0],1,y,30,4);px(m[1],2,y,28,2);px(m[2],3,y,23);nail(p,5,y+1);nail(p,25,y+1);}
 if(s===3){px('#d1e1dc',5,-2,19);px('#e3ebe0',7,-3,10);}
}
function log(p,x,y,len,reverse=false){
 const {px,el}=p,c=C.oak;
 px(c[0],x+2,y+1,len,7);px(c[2],x+2,y+1,len-1,6);
 px(c[3],x+2,y+1,len-2,2);px(c[4],x+4,y+1,len-4);
 px(c[1],x+2,y+5,len-1);px(c[3],x+5,y+4,len-6);
 const u=reverse?x+len:x+2;
 el(c[0],u,y+4,4,4);el(c[3],u,y+4,3,3);el(c[4],u-1,y+3,2,2);
 px(c[2],u-1,y+3,1,3);px(c[5],u-2,y+2,2);px(c[1],u+1,y+5,1,1);
}
function woodpile(p,s){
 const {px}=p;
 shade(p,17,27,14,4);
 log(p,6,18,19,true);log(p,4,18,17);log(p,9,12,16,true);log(p,7,11,16);log(p,10,6,14);
 if(s===3){px('#c5dcd7',11,7,12);px('#e4ede3',12,6,9);}
 else turf(p,7,27,s,true);
}
function rock(p,s){
 const {px,rows,rnd}=p,c=C.stone;
 shade(p,16,26,13,3);
 rows(c[0],4,11,[[10,7],[7,13],[5,18],[4,21],[3,23],[2,24],[1,25],[0,26],[0,26],[0,26],[1,25],[2,23],[4,20],[7,15]]);
 rows(c[1],4,11,[[11,6],[8,11],[6,16],[5,19],[4,20],[3,21],[2,22],[2,22],[2,22],[2,21],[3,19],[4,16]]);
 rows(c[2],4,10,[[11,6],[8,11],[6,15],[5,17],[5,18],[4,18],[3,17],[3,16],[3,15],[3,15],[4,13]]);
 rows(c[3],4,10,[[11,6],[8,10],[7,13],[6,14],[6,14],[5,13],[5,13],[4,11]]);
 px(c[4],13,11,7);px(c[4],11,12,6);px(c[4],10,14,6);
 for(let i=0;i<6;i++)px(c[1+(i%2)],9+rnd(15),17+rnd(5),1+rnd(3));
 px(c[0],20,22,4);px(c[1],16,23,6);
 if(s===3){px('#cde0d9',11,11,10);px('#e5eadd',14,10,6);}
 else{px('#74876e',7,20,8,3);px('#a4a874',9,20,4,1);turf(p,7,25,s);}
}
function sign(p,s){
 const {px}=p,c=C.oak;
 shade(p,16,27,10,2);upright(p,14,10,5,18,s);
 timber(p,3,7,26,12);
 px('#6e786a',5,9,22,8);px('#9da48a',6,10,20,6);
 px('#e2c99e',9,12,12,2);px('#e2c99e',19,11,2,4);px('#e2c99e',21,12,2,2);
 nail(p,5,11);nail(p,25,12);turf(p,16,27,s,true);
}
const KINDS=new Set(['fence','rail','gate','table','workbench','bench','chest','shipping','shippingBin','barrel','wood','woodpile','rock','sign','pot','flowerpot']);
const meshes=new Map(),W=69,H=57,PX=17,PY=17;
function surface(g){
 if(typeof OffscreenCanvas!=='undefined')return new OffscreenCanvas(W,H);
 const doc=g.canvas?.ownerDocument||(typeof document!=='undefined'?document:null);
 if(doc){const c=doc.createElement('canvas');c.width=W;c.height=H;return c;}
 return null;
}
function direct(g,k,seed,s,vertical,ship,open){
 const p=pen(g,seed);
 switch(k){
 case 'fence':case 'rail':(vertical?verticalFence:horizontalFence)(p,s);break;
 case 'gate':gate(p,vertical,s,open);break;
 case 'chest':case 'shipping':case 'shippingBin':(ship?shipping:chest)(p,s);break;
 case 'bench':bench(p,s);break;
 case 'workbench':workbench(p,s);break;
 case 'table':table(p,s);break;
 case 'barrel':barrel(p,s);break;
 case 'wood':case 'woodpile':woodpile(p,s);break;
 case 'rock':rock(p,s);break;
 case 'sign':sign(p,s);break;
 case 'pot':case 'flowerpot':shade(p,16,26,8,2);roundPot(p,16,19,s,3);break;
 }
}
export function drawFarmObject(g,k,x,y,o={},season=0){
 if(!KINDS.has(k))return false;
 if(typeof season==='string')season=['spring','summer','autumn','winter'].indexOf(season);
 season=season>=0&&season<=3?season:0;
 const seed=1+Math.abs(Math.trunc(o.seed??x*39+y*71))%7;
 const vertical=k==='rail'||['down','up','vertical','v'].includes(o.dir);
 const ship=k==='shipping'||k==='shippingBin'||o.shipping===true||o.id==='shipping'||/env[ií]os/i.test(o.label||'');
 const open=k==='gate'&&(o.open===true||o.status==='open');
 if(season!==3&&rail(g,k,Math.round(x),Math.round(y),open,vertical))return true;
 if(!ship&&!open&&!o.open&&!o.status&&furniture(g,k,x+16,y+28))return true;
 const key=[k,seed,season,vertical,ship,open].join('/');
 const px=Math.round(x),py=Math.round(y);
 if(!meshes.has(key)){
   const c=surface(g);
   if(c){const q=c.getContext('2d');q.translate(PX,PY);direct(q,k,seed,season,vertical,ship,open);meshes.set(key,c);}
 }
 const c=meshes.get(key);
 if(c&&typeof g.drawImage==='function')g.drawImage(c,px-PX,py-PY);
 else{g.save();g.translate(px,py);direct(g,k,seed,season,vertical,ship,open);g.restore();}
 return true;
}
