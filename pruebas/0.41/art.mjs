/* Original art primitives for Valle del Alisio. Public, world-pixel coordinates; any sprite can draw outside its anchor tile. */
export const TILE=32;
const f=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h));};
const hash=(x,y,n=0)=>((Math.imul((Math.floor(x)+127+n*193)^Math.imul(Math.floor(y)+191,63689),73856093)^Math.imul(Math.floor(y)+149,19349663))>>>0)%131071;
const palettes={
 spring:{grass:['#7bc064','#87c972','#6cae59','#a1d47a','#51844e'],sea:['#369fab','#47bac0','#7dd4c6','#327b90'],soil:['#e6c58e','#d7b478','#f0d7a3']},
 summer:{grass:['#89c862','#a1cf70','#72b14c','#b3df76','#598950'],sea:['#3c9eac','#52b7ba','#72cac2','#368398'],soil:['#e9c28a','#d7ad71','#f4d8a0']},
 autumn:{grass:['#b8b16b','#c4bc77','#a69b58','#d6c57f','#847b52'],sea:['#568fa1','#67a5ad','#8eb9b6','#486d84'],soil:['#d6a874','#c89965','#e6bd84']},
 winter:{grass:['#b5ced0','#c1d9d9','#a4bdc3','#dfeded','#789aa8'],sea:['#5387a6','#699fb8','#8cc3cc','#406f90'],soil:['#d5cac2','#c6b6ad','#e6dcd5']},
};
const get=s=>palettes[{primavera:'spring',verano:'summer',otoño:'autumn',invierno:'winter'}[s]||s]||palettes.spring;
function lines(g,body,x,y,w,h,shade,hi){
 f(g,shade,x+2,y,w-4,h);f(g,shade,x,y+2,w,h-4);f(g,body,x+2,y+2,w-4,h-4);if(hi){f(g,hi,x+4,y+2,w-8,2);f(g,hi,x+2,y+4,2,Math.max(1,h-8));}
}
function stepped(g,cx,cy,spans,c){
 for(let j=0;j<spans.length;j++){let w=spans[j];if(w)f(g,c,cx-Math.floor(w/2),cy+j*2,w,2);}
}
function shade(g,x,y,w,h=8){
 const a=g.globalAlpha;g.globalAlpha*=.25;stepped(g,x+w/2,y,[w-9,w,w,w-7].slice(0,Math.ceil(h/2)),'#203c55');g.globalAlpha=a;
}
const tileAlias={flowerGrass:'grass',clover:'grass',grassEdge:'grass',shore:'sand',shallows:'water',slate:'stone',cobbles:'stone',lawn:'grass',grassy:'grass',dirt:'path',road:'path',trail:'path',paved:'stone',cobble:'stone',sea:'water',river:'water',pond:'water',tidal:'water',dock:'bridge',floor:'woodFloor',soil:'tilled',wetSoil:'wet',wetTilled:'wet',mineFloor:'mine',wall:'mineWall',meadow:'grass',deepGrass:'darkGrass'};
export function drawTile(g,kind,x,y,o={}){
 if(typeof o==='number')o={time:o};kind=tileAlias[kind]||kind;
 const v=get(o.season),h=hash(o.seed??x,y),t=Math.floor((o.time||0)/220),r=(i,m)=>hash(h+i*65,i*129+21)%m;
 if(kind==='water'||kind==='deepWater'){
   const [q,l,s,d]=v.sea;f(g,kind==='deepWater'?d:q,x,y,32,32);
   for(let j=0;j<5;j++){let u=r(j,21)+(t+j)%5,z=r(j+8,26)+3,w=3+r(j+16,7);f(g,(j+h)%3===0?s:l,x+u,y+z,w,1);if(j%2===0)f(g,l,x+Math.min(29,u+5),y+z+1,3,1);}
   const e=o.edge||o.edges||{};if(e.n||e.up){f(g,l,x,y,32,3);f(g,s,x+((h+t)%5),y+2,21,1);}if(e.s||e.down){f(g,l,x,y+29,32,3);f(g,s,x+4,y+29,20,1);}if(e.w||e.left){f(g,l,x,y,3,32);f(g,s,x+2,y+5,1,18);}if(e.e||e.right){f(g,l,x+29,y,3,32);f(g,s,x+29,y+6,1,15);}
   return;
 }
 if(kind==='bridge'||kind==='woodFloor'){
   const outside=kind==='bridge';f(g,outside?'#a37456':'#cc9b73',x,y,32,32);
   for(let j=0;j<4;j++){let z=y+8*j;f(g,(j+h)%2?'#d4a47b':'#dfb285',x,z,32,6);f(g,'#eac699',x,z+1,32,1);f(g,'#bc8b64',x+r(j,19),z+4,8,1);if(outside){f(g,'#765646',x+2,z+2,1,1);f(g,'#765646',x+29,z+2,1,1);}}
   return;
 }
 if(kind==='tilled'||kind==='wet'){
   const [b,l,d]=kind==='wet'?['#885c58','#a57060','#694b49']:['#ae7655','#c79265','#8a614c'];
   f(g,d,x,y,32,32);f(g,b,x+1,y+1,30,30);
   for(let j=0;j<4;j++){let z=y+4+j*7;f(g,l,x+3,z,25,2);f(g,d,x+2+(j%2),z+4,27,1);f(g,b,x+5+r(j,16),z,4,1);}
   return;
 }
 if(kind==='stone'||kind==='mine'||kind==='mineWall'||kind==='interior'){
   const [b,l,d,e]=kind==='mineWall'?['#575b70','#737489','#424858','#8c8899']:kind==='mine'?['#424b5b','#515b68','#384251','#646779']:kind==='interior'?['#e3cfad','#f1dfbf','#c9ad8b','#fae8c7']:['#c8b89d','#ded1b2','#aa9e89','#e9dfc5'];
   f(g,b,x,y,32,32);
   for(let row=0;row<4;row++){const z=y+row*8;f(g,d,x,z+7,32,1);for(let col=-1;col<3;col++){const a=col*15+((row%2)*7);const u=Math.max(0,a),w=Math.min(a+13,32)-u;if(w<1)continue;f(g,l,x+u,z,w,1);if(a+13<32&&a+13>=0)f(g,d,x+a+13,z,1,8);if((row+col+h)%3===0)f(g,e,x+u+1,z+2,Math.min(w-1,4),1);}}
   if(kind==='mineWall'){f(g,d,x,y+24,32,8);f(g,l,x,y+23,32,2);}
   return;
 }
 if(kind==='path'||kind==='sand'){
   let [b,d,l]=v.soil;if(kind==='sand'){b='#e7d09f';d='#d0b985';l='#f1deaf';}f(g,b,x,y,32,32);
   for(let j=0;j<10;j++){let u=r(j,28)+1,z=r(j+11,28)+1;f(g,j%3?l:d,x+u,y+z,2+j%3,1);if(kind==='sand'&&j%6===0)f(g,d,x+u+1,y+z+1,1,1);}return;
 }
 f(g,kind==='darkGrass'?v.grass[2]:v.grass[0],x,y,32,32);
 for(let j=0;j<4;j++){const u=r(j+24,26)+2,z=r(j+46,27)+2;f(g,v.grass[j%3?1:2],x+u,y+z,2+j%3,2);f(g,v.grass[j%2?1:3],x+u+1,y+z-1,2,1);}
 for(let j=0;j<11;j++){
   const u=r(j,29),z=r(j+13,29);f(g,j%3?v.grass[1]:v.grass[2],x+u,y+z,j%3+1,1);
   if(j===0||j===4){f(g,v.grass[4],x+u+1,y+z+2,1,2);f(g,v.grass[3],x+u+2,y+z+1,1,2);f(g,v.grass[2],x+u,y+z+3,4,1);}
 }
 if(o.decor!==false&&h%10===0){f(g,v.grass[4],x+10,y+17,1,4);f(g,'#f9d99d',x+9,y+15,3,2);f(g,'#fff0c7',x+10,y+14,1,1);}
}
/* Woodland canopy silhouettes. All dimensions below are integer pixel stamps. */
function shadeOak(g,x,y,w){
 const a=g.globalAlpha;
 g.globalAlpha=a*.14;stepped(g,x+w/2,y,[w-10,w-2,w,w-2,w-10],'#284a45');
 g.globalAlpha=a*.16;stepped(g,x+w/2-2,y+2,[w-18,w-12,w-14],'#304245');
 g.globalAlpha=a;
}
const foliageThemes={
 spring:[ ['#32584c','#3e7354','#548e52','#71ac57','#97c968','#cae78e'],['#355b50','#467e59','#4d9d63','#6bb168','#8cce76','#b7df8b'],['#425947','#658357','#7ba356','#9eb660','#c3d476','#e0e794'] ],
 summer:[ ['#335846','#49764a','#608d4e','#81a656','#a8be61','#c5ce78'],['#3d614f','#528054','#659954','#80ae5d','#a0c573','#c7d68c'],['#406354','#5a875c','#6a9c5d','#8cad66','#a6c078','#ccd590'] ],
 autumn:[ ['#624638','#865538','#af7544','#c99154','#e1b06a','#f0c77d'],['#654843','#8c6250','#b17c55','#c68e58','#d7ad71','#edcb88'],['#5d5244','#886c52','#a18451','#bb994c','#d8b15f','#ebc782'] ],
 winter:[ ['#496164','#627b78','#77968d','#8eaaa0','#adc9c0','#d3e2d9'],['#425b63','#627f84','#739293','#96aca8','#b9cebf','#d7e3cf'],['#52676c','#617c81','#7f9a99','#a1b9b0','#cad8c6','#edf0dd'] ],
};
const seasonId=s=>({primavera:'spring',verano:'summer',otoño:'autumn',invierno:'winter'}[s]||s||'spring');
function ell(g,x,y,rx,ry,c){
 if(rx<=0||ry<=0)return;
 for(let j=-ry;j<=ry;j++){const h=Math.floor(rx*Math.sqrt(Math.max(0,1-(j/ry)**2)));if(h>=1)f(g,c,x-h,y+j,2*h+1,1);}
}
function cluster(g,x,y,rx,ry,cols,n,under=false){
 const [edge,d,m,l,h,b]=cols;
 ell(g,x,y,rx,ry,edge);
 ell(g,x-1,y-1,rx-2,ry-1,d);
 ell(g,x-2,y-2,rx-3,ry-3,m);
 ell(g,x-3,y-3,rx-6,ry-5,l);
 for(let i=0;i<7;i++){
  const u=(hash(n,i)%19-9)*(rx/14),v=(hash(n+i,i+3)%14-7)*(ry/10);
  if(u*u/(rx*rx)+v*v/(ry*ry)>.62)continue;
  const px=x+Math.floor(u),py=y+Math.floor(v);
  f(g,i%4===0?h:i%3===0?d:m,px,py,i%3+3,1+(i%2));
  if(!under&&i%3===0)f(g,b,px,py,2,1);
 }
}
function tree(g,x,y,o,pine=false){
 const h=hash(x,y,o.seed??0),sid=seasonId(o.season),s=Math.max(.82,Math.min(1.38,o.size||1));
 const q=foliageThemes[sid]||foliageThemes.spring;
 const cx=x+16,cy=y+24;
 const a=(h>>2)%3;
 shadeOak(g,x-8,y+24,50);
 // Trunk base, bark seams and the fork are all visible from below the canopy.
 f(g,'#5e4d45',cx-5,y-7,10,34);
 f(g,'#7c5e48',cx-3,y-5,6,30);
 f(g,'#aa8055',cx-3,y+1,3,21);
 f(g,'#c59864',cx-3,y+8,1,7);
 f(g,'#6b5144',cx+1,y+13,2,7);
 f(g,'#684d42',cx-7,y+24,7,3);f(g,'#795b49',cx+3,y+23,4,3);
 f(g,'#80604b',cx-6,y-2,3,15);f(g,'#9b7955',cx-9,y-4,4,4);
 if(pine){
  const c=sid==='winter'?['#42646b','#508079','#729f87','#96b9a2','#c6d9c8','#f4e8d5']:['#2e5b54','#3e7965','#4f9574','#6bac83','#8ac396','#b3d2a0'];
  const n=3+a%2;
  for(let j=n-1;j>=0;j--){
   const z=y-40+j*12,rad=8+(j+1)*3;
   stepped(g,cx+(j%2),z,[3,7,9,13,16,rad*2-2,rad*2+2,rad*2+4,rad*2,rad*2-4],c[0]);
   stepped(g,cx-1,z+1,[3,7,9,12,16,rad*2-5,rad*2-3,rad*2-7],c[1]);
   stepped(g,cx-3,z+2,[3,6,8,11,13,Math.max(14,rad*2-13),Math.max(12,rad*2-16)],c[2]);
   f(g,c[3],cx-7,z+11,7,2);f(g,c[4],cx-6,z+8,5,1);
   if(sid==='winter'){f(g,c[5],cx-6,z+11,11+j,2);f(g,c[4],cx-8,z+13,11+j,1);}
  }
  return;
 }
 const col=q[a],form=a===1?[[0,4,24,14],[-16,-3,14,12],[12,-5,18,14],[-6,-17,17,14],[10,-20,13,13],[-4,-3,14,13]]:
  a===2?[[0,4,21,15],[-14,-3,17,13],[15,-4,16,13],[-13,-18,14,12],[1,-23,18,14],[14,-14,13,14],[-6,-9,15,12]]:[[0,2,23,14],[12,-9,16,14],[-13,-8,17,14],[-8,-22,13,12],[6,-24,14,11],[-3,-13,15,12]];
 for(let i=0;i<form.length;i++){const [dx,dy,rx,ry]=form[i];cluster(g,cx+Math.round(dx*s),y-6+Math.round(dy*s),Math.round(rx*s),Math.round(ry*s),col,h+i,i<3);}
 for(let i=0;i<12;i++){
  const u=(hash(h,i)%37)-18,v=(hash(h+23,i)%31)-31;
  if(u*u*.58+(v+15)*(v+15)>315)continue;
  const color=i%4===0?col[5]:col[4];
  f(g,color,cx+u,y+v,i%3+2,1);if(i%3===0)f(g,col[3],cx+u+1,y+v+2,4,1);
 }
 const fruit=o.fruit||o.kind==='orchard'||(h%7===0&&sid!=='winter');
 if(fruit)for(let i=0;i<9;i++){
   const u=hash(h+40,i)%37-18,v=hash(h+13,i)%23-23;
   if(u*u*.65+(v+13)*(v+13)>300)continue;
   f(g,'#855950',cx+u+1,y+v-1,1,2);
   f(g,sid==='spring'?'#d57f7b':'#c27743',cx+u,y+v,4,4);
   f(g,sid==='spring'?'#fac8a1':'#f8cb66',cx+u,y+v,3,2);
   f(g,'#fae3ba',cx+u+1,y+v,1,1);
 }
}
function building(g,kind,x,y,o){
 const w=o.w||o.width||(kind==='farmhouse'?108:kind==='shop'?114:101),h=o.h||o.height||91;
 const lx=Math.round((o.anchor==='left'||o.w||o.width)?x:x+(32-w)/2),by=y+31,ty=by-h;
 const mode=kind==='farmhouse'?'farm':kind==='shop'?'store':kind==='barn'?'barn':kind==='temple'?'temple':'home';
 const hsh=hash(x,y,o.seed??0);
 const roofing=[
 ['#72424a','#a85850','#ce6d50','#e89164','#f2b081'],
 ['#6b4c58','#946579','#aa7887','#c4919f','#daa9a7'],
 ['#565c55','#7a825e','#97a073','#b3b485','#d1c896'],
 ['#345760','#457f78','#61a194','#85baaa','#a0cfbf'],
 ['#5b5369','#7e7590','#9893ae','#b2adc6','#c9bfd1'],
 ];
 const roof=mode==='store'?roofing[hsh%2?3:4]:mode==='temple'?roofing[4]:roofing[(mode==='farm'&&o.label?.includes('Dormir'))?0:hsh%3];
 const [edge,d,m,l,b]=roof;
 const dark='#775f5b',stone='#a78c79',wall='#e8c89c',light='#ffdeb0',light2='#f7d8a6';
 const innerL=lx+10,innerR=lx+w-9, frontage=by-47;
 shadeOak(g,lx-6,by-1,w+14);
 f(g,dark,lx+6,ty+32,w-10,h-31);
 f(g,stone,lx+8,ty+33,w-14,h-34);
 f(g,wall,innerL+1,ty+35,innerR-innerL-2,h-37);
 f(g,light2,innerL+2,ty+36,innerR-innerL-9,h-48);
 // Old whitewash has a little translucency near stone corners.
 for(let i=0;i<26;i++){
  const n=hash(w+i,hsh),u=innerL+3+n%(innerR-innerL-7),v=ty+38+(n>>6)%(h-44);
  f(g,i%4===0?'#ead1a8':'#f1d8a9',u,v,1+n%5,1+(i%6===0?1:0));
 }
 for(let i=0;i<4;i++){const sy=by-12-i*7;f(g,'#bd9b82',lx+8,sy,7+i%2,3);f(g,'#ddbc9b',lx+9,sy,6,1);f(g,'#ad8b78',lx+w-13,sy+2,6,3);}
 f(g,'#b49580',lx+7,by-10,w-13,9);
 for(let i=0;i<w-19;i+=8){f(g,'#ccb096',lx+11+i,by-7,5,3);f(g,'#e1c4a0',lx+11+i,by-7,4,1);}
 const ridge=ty-1,span=Math.floor(w/2),courses=10,lip=ty+37;
 // Stepped cheeks rather than a mathematically triangular plastic roof.
 for(let row=0;row<courses;row++){
  const j=row/(courses-1),margin=Math.round((1-j)*(span-7)+Math.cos(row*.74)*1.5);
  const a=lx+margin,z=ridge+row*4,width=w-2*margin+2;
  f(g,edge,a-1,z+2,width+2,6);
  f(g,d,a,z,width,5);
  for(let col=0;col<width;col+=7){
   const q=hash(row,hsh+col),starter=a+col+(row%2?2:0);
   if(starter>=a+width)continue;const tw=Math.min(6,a+width-starter);
   f(g,q%5===0?l:m,starter,z+1,tw,2);
   if(tw>2)f(g,q%4===0?b:l,starter+1,z,tw-2,1);
   if(q%5===0&&tw>4)f(g,d,starter+3,z+2,1,1);
  }
  f(g,l,a,z,5,1);f(g,d,a+width-4,z+3,4,2);
 }
 f(g,edge,lx-1,lip,w+4,6);f(g,l,lx,lip,w+1,1);f(g,d,lx+1,lip+2,w,2);f(g,'#906d61',lx+6,lip+7,w-9,3);
 const vent=lx+span-4;
 lines(g,'#806653',vent,ty+20,10,9,edge,'#d3a181');
 f(g,'#664d52',vent+2,ty+23,6,3);f(g,'#b4806c',vent+4,ty+22,1,5);
 if(mode!=='store'){
  const c=lx+w-29;
  f(g,'#765559',c-1,ty+2,12,17);f(g,'#b47861',c,ty+1,9,14);
  f(g,'#cf9370',c+1,ty+3,7,2);f(g,'#98665b',c+4,ty+6,5,1);f(g,'#d19b75',c+2,ty+10,5,1);
  f(g,'#edc096',c-2,ty,13,3);f(g,'#987065',c-1,ty+2,12,1);
  if(o.time&&hsh%2===0){const t=Math.floor(o.time/240);for(let j=0;j<3;j++){const v=(t+j*3)%10;f(g,v%3===0?'#e7d8b8':'#eadfc5',c+1+j+v/2,ty-4-v,3+v%3,1+v%2);}}
 }
 const shutters=mode==='store'?'#598d89':hsh%2?'#8f7666':'#759386';
 function windowAt(u,vy){
  f(g,'#584c57',u-4,vy-1,23,21);
  f(g,shutters,u-4,vy,4,18);f(g,shutters,u+15,vy,4,18);
  for(let j=0;j<5;j++){f(g,'#baa888',u-3,vy+3+j*3,2,1);f(g,'#baa888',u+16,vy+3+j*3,2,1);}
  f(g,'#d5a77d',u-1,vy,17,17);f(g,'#eee0b3',u,vy+1,15,16);
  f(g,'#527680',u+2,vy+3,11,12);f(g,'#86ada8',u+2,vy+3,11,5);f(g,'#cad9bd',u+3,vy+4,3,7);
  f(g,'#cfb08c',u+7,vy+3,2,13);f(g,'#e6c9a0',u+2,vy+9,11,1);
  f(g,'#826256',u-1,vy+16,19,3);
  f(g,'#a86d56',u-1,vy+17,19,5);
  f(g,'#cf916a',u,vy+18,17,2);
  for(let n=0;n<6;n++){const q=(n*7+hsh)%3,c=q===0?'#ffe991':q===1?'#ee9aaa':'#d6a6d9';f(g,'#678365',u+n*3,vy+15,2,4);f(g,c,u+n*3-1,vy+13+(n%2),3,2);f(g,'#ffe2ad',u+n*3,vy+13+(n%2),1,1);}
 }
 if(w>=79){windowAt(lx+23,frontage+8);windowAt(lx+w-38,frontage+8);}
 const dx=lx+span-8,ddy=by-32;
 f(g,'#a17a65',dx-4,ddy+1,24,32);
 f(g,'#624d4c',dx-2,ddy+1,20,30);
 f(g,'#865d51',dx,ddy+3,16,27);
 f(g,'#bd8967',dx+1,ddy+4,3,25);
 f(g,'#a8745d',dx+6,ddy+4,4,26);f(g,'#996b56',dx+11,ddy+4,2,25);
 f(g,'#e7b778',dx+11,ddy+16,3,3);f(g,'#904e42',dx+12,ddy+18,1,1);
 f(g,'#c7ab8e',dx-5,by-4,28,5);f(g,'#ad9280',dx-7,by,31,3);
 if(mode==='store'){
  f(g,'#694f4e',lx+span-20,frontage+1,40,9);f(g,'#efd3a0',lx+span-19,frontage+2,38,7);
  f(g,'#5d746e',lx+span-11,frontage+4,22,1);f(g,'#8e7967',lx+span-8,frontage+6,16,1);
 }else{
  const side=hsh%2?lx+10:lx+w-16;
  f(g,'#af7458',side,by-12,9,8);f(g,'#ce9270',side-1,by-13,11,2);f(g,'#5d7b58',side+3,by-21,2,10);f(g,'#85a76d',side,by-20,4,3);f(g,'#9bba77',side+4,by-23,5,4);
 }
}
function rocks(g,x,y,o,ore=false){
 const h=hash(x,y,o.seed??0);
 const colors=ore?['#39445b','#526375','#768995','#9caeb0']:['#59615f','#797f73','#9f9e84','#beb69a'];
 const [d,b,l,a]=colors;
 shadeOak(g,x+1,y+23,31);
 stepped(g,x+16,y+11,[8,14,20,23,26,25,24,21],d);
 stepped(g,x+15,y+11,[7,12,16,19,21,19,16,7],b);
 stepped(g,x+12,y+11,[6,9,13,14,12,7],l);
 f(g,a,x+10,y+12,7,2);f(g,l,x+12,y+16,7,2);f(g,b,x+14,y+16,2,2);
 f(g,d,x+18,y+20,7,2);f(g,b,x+19,y+18,5,2);
 f(g,d,x+11,y+23,4,2);f(g,b,x+9,y+22,4,1);
 for(let j=0;j<7;j++){
  const q=hash(h,j),u=7+q%16,v=15+(q>>4)%8;
  f(g,j%3===0?l:b,x+u,y+v,j%3+1,1);
 }
 if(!ore&&h%3!==0){f(g,'#6e8360',x+6,y+20,6,2);f(g,'#8e9b65',x+7,y+20,4,1);f(g,'#6e8360',x+15,y+23,3,2);if(h%2===0)f(g,'#b3b480',x+17,y+23,2,1);}
 if(ore){
  const c=o.color||'#dd9e74';
  for(const [u,v,w] of [[10,14,3],[16,18,5],[21,20,3],[11,22,2]]){
   f(g,'#77606a',x+u-1,y+v+1,w+2,3);f(g,c,x+u,y+v,w,3);f(g,'#f2dfad',x+u,y+v,w-1,1);
  }
  if(Math.floor((o.time||0)/180)%7===2){f(g,'#fff5cd',x+20,y+15,3,1);f(g,'#fff5cd',x+21,y+14,1,3);}
 }
}
function crops(g,x,y,o){
 let n=Math.max(0,Math.min(3,Number(o.stage??o.growth??0))),r=String(o.crop||o.name||'').toLowerCase(),cx=x+16,cy=y+24;
 const cropColors={nabo:'#f3b4b2',turnip:'#f3b4b2',radish:'#f3b4b2',tomate:'#e96f69',tomato:'#e96f69',fresa:'#e86b79',strawberry:'#e86b79',calabaza:'#eea564',pumpkin:'#eea564',maiz:'#f8d67e',corn:'#f8d67e',melón:'#f0b879',melon:'#f0b879',uva:'#b79ad8',grape:'#b79ad8',col:'#86b873',cabbage:'#86b873',patata:'#e7ba78',potato:'#e7ba78'};
 const c=cropColors[r]||'#eeb08b',big=['calabaza','pumpkin','melon','melón'].includes(r),slender=['maiz','corn','girasol','sunflower','wheat','trigo'].includes(r);
 shadeOak(g,cx-9,cy-2,18);
 if(n===0){f(g,'#715365',cx-3,cy-3,6,2);f(g,'#dab482',cx-2,cy-3,4,1);return;}
 const stem='#536e56',leaf='#649460',lit='#a7c679',leaf2='#7da965';
 for(let i=0;i<Math.min(n+1,3);i++){
   const u=cx-6+i*5,h=5+n*(slender?5:3)+(i%2),v=cy-h;
   f(g,stem,u,v,3,h);f(g,leaf,u-3,v+2,4,3);f(g,lit,u-2,v+2,3,1);f(g,leaf2,u+2,v+4,4,2);
   if(n>=2){f(g,leaf,u-4,v+5,4,2);f(g,lit,u-4,v+5,3,1);f(g,stem,u+1,v+2,1,7);}
 }
 if(n===3){
   if(big){
    stepped(g,cx,cy-9,[6,13,16,16,13,8],'#976e57');stepped(g,cx,cy-9,[5,12,14,14,11,7],c);
    f(g,'#fbd093',cx-5,cy-7,8,2);f(g,'#cc8c5c',cx-3,cy-6,1,7);f(g,'#c28a60',cx+3,cy-6,1,7);f(g,stem,cx+1,cy-12,3,4);
   }else if(slender){
    for(const [u,z] of [[-5,-16],[6,-13]]){stepped(g,cx+u,cy+z,[2,5,6,6,5,4],c);f(g,'#ffecb1',cx+u-1,cy+z+3,2,4);f(g,stem,cx+u+2,cy+z+6,3,4);}
   }else{
    for(const [u,z] of [[-6,-6],[5,-10]]){stepped(g,cx+u,cy+z,[4,8,9,7],'#9c6060');stepped(g,cx+u-1,cy+z,[4,8,7,5],c);f(g,'#ffe0a6',cx+u-3,cy+z+1,3,1);f(g,stem,cx+u,cy+z-2,2,2);}
   }
 }
}
const alias={orchard:'fruitTree',olive:'tree',cypress:'pine',fruitOak:'fruitTree',log:'wood',branch:'wood',stick:'wood',stone:'rock',boulder:'rock',grass:'weeds',weedsTall:'weeds',wildflower:'flower',flowers:'flower',conifer:'pine',oak:'tree',fruitTree:'tree',cottage:'house',farmHouse:'farmhouse',market:'shop',store:'shop',generalStore:'shop',community:'temple',questBoard:'sign',marketBoard:'sign',shippingBin:'chest',bin:'chest',bed:'bench',exit:'portal',stairs:'portal',ladder:'portal',slime:'enemy',monster:'enemy',copper:'ore',iron:'ore',fishBobber:'bobber',spark:'sparkle'};
function drawObjectDirect(g,kind,x,y,o={}){
 if(typeof o==='number')o={time:o};if(['fruitTree','orchard','fruitOak'].includes(kind))o={...o,fruit:true};kind=alias[kind]||kind;if(kind==='fruitTree')kind='tree';
 const h=hash(x,y),cx=x+16;
 if(['tree','pine'].includes(kind))return tree(g,x,y,o,kind==='pine');
 if(['farmhouse','house','shop','barn','temple'].includes(kind))return building(g,kind,x,y,o);
 if(kind==='rock'||kind==='ore')return rocks(g,x,y,o,kind==='ore');
 if(kind==='crop')return crops(g,x,y,o);
 if(kind==='wood'){
  shade(g,x+3,y+22,27,6);f(g,'#715345',x+8,y+13,17,12);f(g,'#8e624c',x+5,y+18,24,7);f(g,'#c38b63',x+9,y+16,16,5);lines(g,'#e1ad72',x+4,y+17,9,10,'#7f5946','#e9c38b');f(g,'#97664b',x+7,y+21,3,2);f(g,'#d7b485',x+10,y+13,9,2);f(g,'#957256',x+13,y+20,10,1);f(g,'#6e594b',x+12,y+23,9,1);f(g,'#e1bb86',x+18,y+18,6,1);f(g,'#bc8f63',x+5,y+20,3,1);f(g,'#846652',x+6,y+23,2,1);if(h%3===0){f(g,'#7f9268',x+19,y+15,7,2);f(g,'#a8a777',x+20,y+14,4,1);}return;
 }
 if(kind==='weeds'||kind==='flower'||kind==='bush'){
  const v=get(o.season).grass;const flower=kind==='flower';shade(g,x+4,y+22,25,7);
  if(kind==='bush'){stepped(g,cx,y+8,[8,17,21,24,25,24,20,14],v[4]);stepped(g,cx-3,y+8,[7,14,18,21,18,14],v[2]);stepped(g,cx-3,y+9,[6,11,15,12,8],v[0]);f(g,'#f1a294',x+10,y+14,3,2);f(g,'#f2c586',x+20,y+19,3,2);return;}
  for(let i=0;i<5;i++){const u=5+i*5,z=11+hash(h,i)%9;f(g,v[4],x+u,y+z,2,25-z);f(g,v[2],x+u+1,y+z+3,2,22-z);f(g,v[3],x+u-2,y+z+1,2,3);
  if(flower&&i%2===0){f(g,i%4===0?'#e7a5a9':'#f8dd9e',x+u-2,y+z-2,5,4);f(g,'#fff0c4',x+u,y+z-1,2,2);}}
  return;
 }
 if(kind==='fence'||kind==='gate'){
  if(kind==='fence'){for(const k of [1,29]){f(g,'#8d6454',x+k,y+6,3,23);f(g,'#dcac81',x+k,y+5,2,21);}f(g,'#936d55',x,y+12,32,4);f(g,'#d1a17c',x,y+12,32,2);f(g,'#936d55',x,y+20,32,4);f(g,'#d1a17c',x,y+20,32,2);}
  else{f(g,'#8d6454',x+1,y-7,4,36);f(g,'#9b7562',x+26,y-7,4,36);f(g,'#cb9d76',x+3,y-8,25,6);f(g,'#deb498',x+4,y-8,23,2);}
  return;
 }
 if(kind==='sign'||kind==='bench'||kind==='chest'||kind==='table'||kind==='barrel'){
  shade(g,x+2,y+23,28,5);
  if(kind==='sign'){f(g,'#7a594c',cx-2,y+11,4,18);f(g,'#b38360',cx-1,y+12,2,14);lines(g,'#e5bd90',x+3,y+8,26,12,'#8e685a','#f7d8a4');f(g,'#9f775e',x+8,y+12,16,1);f(g,'#9f775e',x+11,y+15,12,1);}
  else if(kind==='bench'||kind==='table'){f(g,'#775447',x+6,y+19,3,10);f(g,'#775447',x+23,y+19,3,10);lines(g,'#cf986c',x+3,y+13,26,11,'#845849','#e2b183');f(g,'#b6825f',x+7,y+20,18,2);}
  else {lines(g,'#bd8b66',x+4,y+12,24,15,'#765245','#e0b78c');f(g,'#976349',x+5,y+18,22,2);for(let i=0;i<2;i++)f(g,'#a37456',x+9+i*13,y+15,2,10);f(g,'#dec493',x+14,y+18,4,3);f(g,'#896349',x+15,y+20,2,2);}
  return;
 }
 if(kind==='portal'||kind==='cave'){
  shade(g,x-5,y+22,42,6);
  stepped(g,cx,y-9,[12,20,28,31,34,36,38,38,39,40,40,40,40,39,40,40,38,38,36],kind==='cave'?'#646677':'#9e7f70');
  stepped(g,cx,y+3,[10,15,18,20,23,23,23,23,23,23,23,22,21],'#394b5a');
  stepped(g,cx,y+6,[9,14,17,19,19,19,19,19,19,19,19,18],'#253a4a');
  f(g,'#b5b1a0',x+2,y+19,4,4);f(g,'#aeb4ac',x+23,y+7,4,2);f(g,'#bdab90',x+5,y+9,4,2);f(g,'#8397a0',x+7,y+28,18,2);return;
 }
 if(kind==='enemy'){
   const t=Math.floor((o.time||0)/130)%6,b=[0,1,3,5,3,1][t],cy=y+17-b;
   const c=o.color||'#9b86c2';shade(g,x+4,y+23,23,6);stepped(g,cx,cy-5,[9,15,20,23,24,23,20],o.hit?'#fdf1ae':'#605b81');stepped(g,cx-1,cy-4,[9,14,17,20,20,17],c);f(g,'#d7bacb',x+9,cy-2,7,2);f(g,'#414060',x+11,cy+4,2,3);f(g,'#414060',x+20,cy+4,2,3);f(g,'#efb9af',x+9,cy+8,3,1);f(g,'#efb9af',x+21,cy+8,3,1);return;
 }
 if(kind==='bobber'||kind==='sparkle'){
   const t=Math.floor((o.time||0)/210)%5;
   if(kind==='bobber'){f(g,'#89d4c9',x+7-t,y+17,18+t*2,1);f(g,'#f9e3b4',cx-2,y+12,4,3);f(g,'#e98276',cx-2,y+15,4,3);}
   else{f(g,o.color||'#fff3bd',cx-1,y+10,2,10);f(g,o.color||'#fff3bd',cx-5,y+14,10,2);}
   return;
 }
 if(kind==='loom'||kind==='furnace'||kind==='silo'||kind==='statue'){
  shade(g,x+2,y+23,28);lines(g,'#b48271',x+5,y+6,23,22,'#815f60','#d7ad91');lines(g,'#55444d',x+10,y+15,13,10,'#9a695e','#edbd94');if(kind==='furnace')f(g,'#f0a66f',x+13,y+19,7,3);return;
 }
}
const citizens={
 player:{dress:['#476372','#6b9390','#8caaa1'],skin:['#bc8265','#f0b586','#f9d1a2'],hair:['#504d58','#bf935c','#f3d28a'],accent:'#f2b467',cap:'hat',item:'strap'},
 vera:{dress:['#70647a','#b37e91','#cf99a5'],skin:['#996553','#d29676','#f2b99a'],hair:['#544a57','#654f5e','#8b6771'],accent:'#e2b478',cap:'bun',item:'scarf'},
 maia:{dress:['#556e81','#759da7','#9cbfbb'],skin:['#ad705e','#db9d79','#efb78d'],hair:['#73504d','#966051','#bd8164'],accent:'#e6ab83',cap:'braid',item:'apron'},
 elio:{dress:['#735b4e','#a78365','#c19b77'],skin:['#995e55','#c78b72','#e5ad87'],hair:['#57494f','#645354','#95817b'],accent:'#8fb792',cap:'flat',item:'strap'},
 lena:{dress:['#6d6c9b','#8989b1','#b2a1c4'],skin:['#a87161','#da9a7a','#f0be98'],hair:['#5c5260','#8c6571','#ac8087'],accent:'#e8bc83',cap:'bun',item:'apron'},
 bruno:{dress:['#5e6572','#8f777d','#b79794'],skin:['#9b6158','#ce8b71','#e1b095'],hair:['#504653','#735d66','#9b7d7a'],accent:'#edc987',cap:'flat',item:'scarf'},
 ines:{dress:['#6b674f','#94a269','#bcc38a'],skin:['#a7735f','#cc9478','#ecc1a0'],hair:['#655458','#865e57','#bd8264'],accent:'#edbf86',cap:'braid',item:'strap'},
};
const unknownCitizens=Object.values(citizens).slice(1);
export function drawPerson(g,x,y,o={}){
 let dir=o.dir||'down';const d=[ 'down','left','right','up'];if(Number.isInteger(dir))dir=d[dir%4]||'down';
 if(dir==='north')dir='up';if(dir==='south')dir='down';if(dir==='east')dir='right';if(dir==='west')dir='left';
 const style=String(o.style||o.id||'player').toLowerCase();
 const p=o.look||citizens[style]||unknownCitizens[hash(style.length,style.charCodeAt(0)||3)%unknownCitizens.length];
 const [coat,mid,lit]=p.dress,[sDark,skin,sLit]=p.skin,[hDark,hBase,hLit]=p.hair;
 const frame=Math.floor((o.time||0)/111)%4,step=o.moving?[0,2,0,-2][frame]:0,bob=o.moving?frame%2:0;
 const t=y-bob,dx=dir==='right'?2:dir==='left'?-2:0,cx=x+16+dx,side=dir==='left'||dir==='right',fl=dir==='left'?-1:1;
 shadeOak(g,x+4,y+24,25);
 const shoe='#634e54';
 f(g,'#4c4d60',x+9,t+22+Math.max(0,step),5,7);f(g,'#4c4d60',x+18,t+22+Math.max(0,-step),5,7);
 f(g,coat,x+10,t+23+Math.max(0,step),3,4);f(g,coat,x+19,t+23+Math.max(0,-step),3,4);
 f(g,shoe,x+8,t+27+Math.max(0,step),7,3);f(g,shoe,x+17,t+27+Math.max(0,-step),7,3);
 f(g,'#947060',x+9,t+28+Math.max(0,step),3,1);f(g,'#947060',x+19,t+28+Math.max(0,-step),3,1);
 const tx=x+8+dx*.5;
 lines(g,coat,tx,t+12,17,13,'#504f60',mid);
 f(g,mid,tx+2,t+15,10,6);f(g,lit,tx+2,t+16,4,3);
 f(g,sDark,tx-1,t+19+step/2,3,4);f(g,skin,tx-1,t+20+step/2,2,2);
 f(g,sDark,tx+15,t+19-step/2,3,4);f(g,skin,tx+16,t+20-step/2,2,2);
 if(p.item==='apron'){f(g,p.accent,tx+5,t+16,8,7);f(g,lit,tx+6,t+16,5,4);f(g,p.accent,tx+9,t+20,3,2);}
 else if(p.item==='scarf'){f(g,p.accent,tx+3,t+14,10,2);f(g,p.accent,tx+11,t+14,2,5);}
 else {for(let j=0;j<7;j++)f(g,p.accent,tx+4+j,t+14+j,2,1);if(dir==='up'){f(g,p.accent,tx+4,t+16,8,6);f(g,hBase,tx+6,t+19,5,2);}}
 lines(g,skin,cx-7,t+2,15,13,hDark,sLit);
 if(dir==='up'){f(g,hBase,cx-5,t+6,10,8);f(g,hLit,cx-4,t+8,7,2);}
 else{
  f(g,sLit,cx-4,t+6,7,4);f(g,sDark,cx+3,t+11,3,2);
  if(!side){f(g,'#514e61',cx-3,t+9,1,2);f(g,'#514e61',cx+3,t+9,1,2);f(g,'#dc9e83',cx-4,t+12,2,1);f(g,'#dc9e83',cx+3,t+12,2,1);}
  else{f(g,'#514e61',cx+2*fl,t+9,1,2);f(g,skin,cx+6*fl,t+10,2,2);}
 }
 if(p.cap==='hat'){
  f(g,hDark,cx-8,t+2,17,5);f(g,hBase,cx-7,t+2,15,2);f(g,hLit,cx-6,t,13,3);f(g,'#ffe7a4',cx-4,t,7,1);
  f(g,'#ab865c',cx-9,t+5,19,2);f(g,hLit,cx-9,t+5,19,1);
 }else{
  f(g,hDark,cx-7,t+1,15,6);f(g,hBase,cx-6,t+1,13,4);f(g,hLit,cx-5,t+2,10,1);
  if(p.cap==='bun'){f(g,hDark,cx-2,t-2,7,5);f(g,hBase,cx-1,t-2,4,4);f(g,p.accent,cx,t+1,4,1);f(g,hBase,cx-6,t+6,3,4);}
  else if(p.cap==='braid'){const k=dir==='left'?cx-8:cx+6;f(g,hDark,k,t+5,4,12);f(g,hBase,k+1,t+6,2,9);f(g,p.accent,k+1,t+14,2,2);}
  else {f(g,mid,cx-7,t+1,14,2);f(g,coat,cx-8,t+3,16,2);f(g,lit,cx-6,t+1,7,1);}
 }
 const action=o.action||o.tool;if(!action||action==='idle')return;
 const ux=x+14+8*fl;
 if(action==='fish'||action==='fishing'||action==='rod'){
  for(let i=0;i<8;i++)f(g,i%2?hBase:'#865c50',ux+i*fl,t+19-i*2,2,3);
  f(g,'#efe0b3',ux+9*fl,t+7,1,11);f(g,'#e7a38f',ux+9*fl,t+17,2,2);
 }else{
  for(let i=0;i<7;i++)f(g,i%2?'#b88964':'#8c645b',ux+i*fl,t+18-i,2,2);
  if(action==='water'||action==='watering_can'){
   f(g,'#628b8b',ux+3*fl,t+11,7,6);f(g,'#86b7ad',ux+3*fl,t+11,7,2);f(g,'#638e8c',ux+10*fl,t+14,4,2);
   for(let j=0;j<3;j++)f(g,'#c7e2c6',ux+(13+j)*fl,t+14+2*j+frame,1,2);
  }else if(action==='axe'){f(g,'#737983',ux+5*fl,t+9,7,5);f(g,'#c4c6b7',ux+8*fl,t+9,3,4);}
  else if(action==='pickaxe'||action==='mine'||action==='pick'){f(g,'#818a94',ux+3*fl,t+9,9,2);f(g,'#aab6b7',ux+9*fl,t+10,3,3);}
  else if(action==='sword'||action==='attack'){
   for(let j=0;j<6;j++)f(g,j%2?'#dce2c4':'#9cabb2',ux+(6+j)*fl,t+12-j,2,2);
   f(g,'#f1cb85',ux+4*fl,t+12,4,2);
  }else{f(g,'#8c9097',ux+4*fl,t+10,8,3);f(g,'#c3c4ad',ux+8*fl,t+10,5,1);}
 }
}

/* Paint scenery as one bitmap per item per frame; maintain LRU so Safari does
   not pay thousands of state changes for static leaves and shingles. */
const sceneryCache=new Map();
const drawingCanvas=(w,h)=>{
 if(typeof OffscreenCanvas!=='undefined')return new OffscreenCanvas(w,h);
 if(typeof document!=='undefined'&&document.createElement){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
 return null;
}
export function drawObject(g,kind,x,y,o={}){
 if(typeof o==='number')o={time:o};
 const keyKind=alias[kind]||kind;
 const volatile=['enemy','bobber','sparkle','furnace','ore'].includes(keyKind);
 if(volatile||typeof g.drawImage!=='function')return drawObjectDirect(g,kind,x,y,o);
 const isBuilding=['farmhouse','house','shop','barn','temple'].includes(keyKind);
 const isTree=['tree','pine','fruitTree'].includes(keyKind);
 const smoke=isBuilding?Math.floor((o.time||0)/480)%4:0;
 const stable=[kind,x,y,o.seed??'',o.season??'',o.size??'',o.crop??'',o.stage??'',o.growth??'',o.name??'',o.dir??'',o.color??'',o.fruit??false,o.label??'',o.w??o.width??'',o.h??o.height??'',o.anchor??'',smoke].join('|');
 let row=sceneryCache.get(stable);
 if(row){
  sceneryCache.delete(stable);sceneryCache.set(stable,row);
 }else{
  const w=o.w||o.width||128,h=o.h||o.height||91;
  const left=isBuilding?Math.ceil(w/2)+12:isTree?34:10;
  const height=isBuilding?h+25:isTree?65:14;
  const cw=isBuilding?w*2+30:isTree?101:53,ch=isBuilding?h+75:isTree?105:59;
  const c=drawingCanvas(cw,ch);
  if(!c)return drawObjectDirect(g,kind,x,y,o);
  const cctx=c.getContext('2d',{alpha:true});
  if(!cctx)return drawObjectDirect(g,kind,x,y,o);
  cctx.translate(left-x,height-y);cctx.imageSmoothingEnabled=false;
  drawObjectDirect(cctx,kind,x,y,isBuilding?{...o,time:smoke*480}:o);
  row={c,left,height};sceneryCache.set(stable,row);
  if(sceneryCache.size>190)sceneryCache.delete(sceneryCache.keys().next().value);
 }
 return g.drawImage(row.c,x-row.left,y-row.height);
}
