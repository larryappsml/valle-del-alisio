/* Original art primitives for Valle del Alisio. Public, world-pixel coordinates; any sprite can draw outside its anchor tile. */
export const TILE=32;
const f=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h));};
const hash=(x,y,n=0)=>((Math.imul((Math.floor(x)+127+n*193)^Math.imul(Math.floor(y)+191,63689),73856093)^Math.imul(Math.floor(y)+149,19349663))>>>0)%131071;
const palettes={
 spring:{grass:['#79b96a','#83c274','#6bad61','#96cf7d','#548b58'],sea:['#439eab','#4fb1b7','#6dc6c3','#347b91'],soil:['#e6c58e','#d7b478','#f0d7a3']},
 summer:{grass:['#84be66','#96c871','#73aa53','#a8d779','#598950'],sea:['#3c9eac','#52b7ba','#72cac2','#368398'],soil:['#e9c28a','#d7ad71','#f4d8a0']},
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
const tileAlias={lawn:'grass',grassy:'grass',dirt:'path',road:'path',trail:'path',paved:'stone',cobble:'stone',sea:'water',river:'water',pond:'water',tidal:'water',dock:'bridge',floor:'woodFloor',soil:'tilled',wetSoil:'wet',wetTilled:'wet',mineFloor:'mine',wall:'mineWall',meadow:'grass',deepGrass:'darkGrass'};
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
 for(let j=0;j<11;j++){
   const u=r(j,29),z=r(j+13,29);f(g,j%3?v.grass[1]:v.grass[2],x+u,y+z,j%3+1,1);
   if(j===0||j===4){f(g,v.grass[4],x+u+1,y+z+2,1,2);f(g,v.grass[3],x+u+2,y+z+1,1,2);f(g,v.grass[2],x+u,y+z+3,4,1);}
 }
 if(o.decor!==false&&h%10===0){f(g,v.grass[4],x+10,y+17,1,4);f(g,'#f9d99d',x+9,y+15,3,2);f(g,'#fff0c7',x+10,y+14,1,1);}
}
function tree(g,x,y,o,pine=false){
 const v=get(o.season),cx=x+16,h=hash(x,y),H=pine?58:55;
 const b=o.season==='autumn'||o.season==='otoño'?['#786748','#a37d4e','#d2a35c','#e6bb6c']:o.season==='winter'||o.season==='invierno'?['#47666b','#638986','#8fb6ab','#d6e5d6']:pine?['#33685d','#408372','#5b9e79','#9fbd83']:['#467858','#5a9a62','#78ac65','#a2c877'];
 shade(g,x-6,y+23,45);f(g,'#715541',cx-3,y-9,7,37);f(g,'#997552',cx-1,y-6,3,32);f(g,'#6f5947',cx+3,y+13,3,5);
 if(pine){
   for(let j=0;j<3;j++){const z=y-H+25+j*12,s=12+j*4;stepped(g,cx,z,[2,6,s-3,s+2,s+8,s+12,s+16,s+12],b[0]);stepped(g,cx-1,z+2,[4,7,s-2,s+2,s+7,s+10],b[1]);stepped(g,cx-3,z+4,[3,5,s-3,s-2,s+2],b[2]);f(g,b[3],cx-4,z+8,s-4,2);}
   return;
 }
 stepped(g,cx,y-30,[12,21,30,39,45,46,48,48,47,45,40,36,31,26,18],b[0]);
 stepped(g,cx-2,y-29,[10,20,29,39,43,43,43,42,38,34,32,28,21,12],b[1]);
 stepped(g,cx-8,y-28,[10,16,24,27,30,30,27,23,17,11],b[2]);
 stepped(g,cx+11,y-22,[10,15,20,22,22,19,17,11],b[2]);
 for(let j=0;j<18;j++){const q=hash(h,j),rx=q%35-17,ry=(q>>6)%20-23;if(Math.abs(rx)+(Math.abs(ry+14))<25)f(g,j%4?b[2]:b[3],cx+rx,y+ry,2+q%5,1+(q>>9)%2);}
 if(o.fruit)for(const [u,z] of [[-13,-15],[3,-24],[10,-12],[15,-4],[-6,-3]]){f(g,'#af5a59',cx+u,y+z,4,4);f(g,'#ffe184',cx+u+1,y+z,2,2);}
}
function building(g,kind,x,y,o){
 const w=o.w||o.width||(kind==='farmhouse'?128:kind==='shop'?112:98),h=o.h||o.height||91;
 const lx=(o.anchor==='left'||o.w||o.width)?x:x+(32-w)/2,by=y+31,ty=by-h;
 const mode=kind==='farmhouse'?'farm':kind==='shop'?'store':kind==='barn'?'barn':kind==='temple'?'temple':'home';
 const terra=mode==='farm'?['#b95d57','#d87563','#e79473','#8f5053']:mode==='store'?['#398c85','#52a99a','#78baab','#32666c']:mode==='barn'?['#996157','#bc7767','#d59a7a','#70484b']:['#60799c','#7f95ad','#9eafbf','#485f7e'];
 shade(g,lx-4,by-1,w+11);
 f(g,'#9b806d',lx+6,ty+32,w-12,h-31);
 f(g,'#ebd3a9',lx+9,ty+33,w-18,h-36);
 f(g,'#f1dfbd',lx+11,ty+34,w-22,h-48);
 for(let j=0;j<14;j++){let i=hash(j,w);f(g,'#ddd0ae',lx+11+i%(w-23),ty+33+(i>>5)%(h-39),2+i%4,1);}
 f(g,'#bd9b81',lx+6,by-7,w-10,6);f(g,'#d7b69a',lx+9,by-7,w-16,2);
 for(let j=0;j<8;j++){const p=j/7,z=ty+j*4,margin=Math.round((1-p)*(w*.42));f(g,terra[3],lx+margin-2,z,w-margin*2+4,7);f(g,terra[0],lx+margin,z+1,w-margin*2,4);f(g,terra[1],lx+margin+2,z+1,w-margin*2-4,2);for(let u=lx+margin+8+(j%2)*2;u<lx+w-margin-5;u+=10){f(g,terra[3],u,z+2,1,3);if(j%2)f(g,terra[2],u-6,z+1,4,1);}}
 f(g,terra[3],lx,ty+30,w,7);f(g,terra[1],lx+3,ty+30,w-6,2);f(g,'#8c685b',lx+6,ty+33,w-12,4);
 if(mode!=='store'){const c=lx+w-27;f(g,'#9a695c',c,ty-5,10,19);f(g,'#b5816a',c+1,ty-2,7,9);f(g,'#e1ac88',c-1,ty-5,12,3);if(o.time){const p=(Math.floor(o.time/200)%7)*2;f(g,'#f4e3ba',c+4+(p>>1),ty-8-p,3,2);}}
 const wx=lx+19,wy=by-41,dw=mode==='store'?24:17;
 function windowAt(u){lines(g,u===wx?'#4e8290':'#548a90',u,wy,dw,19,'#97725f','#ffe6bc');f(g,'#a6d8d1',u+4,wy+5,dw-8,3);f(g,'#b0d7ca',u+3,wy+9,dw-6,2);f(g,'#cfb08c',u+(dw>>1),wy+3,2,14);f(g,'#866357',u-2,wy+17,dw+4,3);f(g,'#bc7a60',u-1,wy+19,dw+2,4);for(let n=0;n<4;n++){f(g,'#5e9869',u+2+n*4,wy+16,3,2);f(g,n%2?'#f0ab91':'#fae3a9',u+3+n*4,wy+15,2,2);}}
 if(w>=79){windowAt(wx);windowAt(lx+w-(mode==='store'?40:34));}
 const dx=lx+w/2-9;
 f(g,'#8b6656',dx-2,by-31,22,31);f(g,'#724d45',dx,by-29,18,29);f(g,'#97675a',dx+2,by-26,14,24);
 if(mode==='store'){f(g,'#75a9a8',dx+4,by-25,10,10);f(g,'#e1c4a4',dx+8,by-26,1,21);}else{f(g,'#aa7b63',dx+3,by-26,3,24);f(g,'#654945',dx+10,by-27,1,26);}
 f(g,'#ffdc84',dx+13,by-13,2,2);f(g,'#cfb28f',dx-5,by-4,28,5);f(g,'#ac8f80',dx-6,by,30,3);
 if(mode==='store'){f(g,'#f4e6b9',lx+w/2-17,ty+40,34,9);f(g,'#5a7d6b',lx+w/2-13,ty+43,26,2);f(g,'#5a7d6b',lx+w/2-9,ty+46,18,1);}
}
function rocks(g,x,y,o,ore=false){
 const colors=ore?['#394c62','#60758a','#91a3ae','#7bd4c8']:['#59696e','#788888','#a9b5a3','#bac4ae'];
 shade(g,x+3,y+22,27,6);stepped(g,x+16,y+11,[8,14,20,23,24,24,20],colors[0]);
 stepped(g,x+14,y+11,[7,13,16,20,20,16],colors[1]);stepped(g,x+12,y+11,[6,9,10,12,9],colors[2]);
 f(g,colors[3],x+13,y+12,4,2);f(g,colors[2],x+19,y+18,5,3);
 if(ore){const c=o.color||'#dd9e74';for(const [u,v,w] of [[10,14,3],[16,18,5],[21,20,3],[11,22,2]]){f(g,c,x+u,y+v,w,3);f(g,'#f2dfad',x+u,y+v,w-1,1);}}
}
function crops(g,x,y,o){
 let n=Math.max(0,Math.min(3,Number(o.stage??o.growth??0))),r=String(o.crop||o.name||'').toLowerCase(),cx=x+16,cy=y+24;
 const cropColors={nabo:'#f3b4b2',turnip:'#f3b4b2',radish:'#f3b4b2',tomate:'#e96f69',tomato:'#e96f69',fresa:'#e86b79',strawberry:'#e86b79',calabaza:'#f2a456',pumpkin:'#f2a456',maiz:'#f8d67e',corn:'#f8d67e',melón:'#f0b879',melon:'#f0b879',uva:'#b79ad8',grape:'#b79ad8',col:'#86b873',cabbage:'#86b873',patata:'#e7ba78',potato:'#e7ba78'};
 const c=cropColors[r]||'#eeb08b';
 shade(g,cx-9,cy-2,18,4);
 if(n===0){f(g,'#715365',cx-3,cy-3,6,2);f(g,'#dab482',cx-2,cy-3,4,1);return;}
 const stem='#4c8759',leaf='#68b968',lit='#a8cf72';
 for(let i=0;i<Math.min(n+1,3);i++){const u=cx-5+i*5,h=5+n*3+(i%2);f(g,stem,u,cy-h,2,h);f(g,leaf,u-3,cy-h+2,4,3);f(g,lit,u-2,cy-h+2,3,1);f(g,leaf,u+2,cy-h+4,3,2);}
 if(n===3){for(const [i,z] of [[-4,-6],[5,-10]]){stepped(g,cx+i,cy+z,[4,8,8,6],c);f(g,'#ffe1ad',cx+i-2,cy+z+1,3,1);f(g,stem,cx+i,cy+z-2,2,2);}}
}
const alias={log:'wood',branch:'wood',stick:'wood',stone:'rock',boulder:'rock',grass:'weeds',weedsTall:'weeds',wildflower:'flower',flowers:'flower',conifer:'pine',oak:'tree',fruitTree:'tree',cottage:'house',farmHouse:'farmhouse',market:'shop',store:'shop',generalStore:'shop',community:'temple',questBoard:'sign',marketBoard:'sign',shippingBin:'chest',bin:'chest',bed:'bench',exit:'portal',stairs:'portal',ladder:'portal',slime:'enemy',monster:'enemy',copper:'ore',iron:'ore',fishBobber:'bobber',spark:'sparkle'};
export function drawObject(g,kind,x,y,o={}){
 if(typeof o==='number')o={time:o};kind=alias[kind]||kind;
 const h=hash(x,y),cx=x+16;
 if(['tree','pine'].includes(kind))return tree(g,x,y,o,kind==='pine');
 if(['farmhouse','house','shop','barn','temple'].includes(kind))return building(g,kind,x,y,o);
 if(kind==='rock'||kind==='ore')return rocks(g,x,y,o,kind==='ore');
 if(kind==='crop')return crops(g,x,y,o);
 if(kind==='wood'){
  shade(g,x+3,y+22,27,6);f(g,'#715345',x+8,y+13,17,12);f(g,'#8e624c',x+5,y+18,24,7);f(g,'#c38b63',x+9,y+16,16,5);lines(g,'#e1ad72',x+4,y+17,9,10,'#7f5946','#e9c38b');f(g,'#97664b',x+7,y+21,3,2);f(g,'#d7b485',x+10,y+13,9,2);return;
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
 player:['#445e6f','#559298','#e4c47f','#bd805f','#a26354'],
 farmer:['#445e6f','#559298','#e4c47f','#bd805f','#a26354'],
 lola:['#9f615f','#d18f80','#7e5761','#c89271','#f2d5a5'],
 marina:['#936481','#bc8ba9','#5c596f','#a7735f','#c6bd72'],
 teo:['#68724f','#92a36a','#6e564b','#9c7058','#f4be8b'],
 ines:['#5c7599','#86a7be','#966755','#d19a76','#e0a57b'],
 bruno:['#725967','#a47b7c','#6e5858','#986b58','#e8bd80'],
 nora:['#6c70a1','#a09ac7','#b57965','#d99b73','#8eb1a6'],
};
export function drawPerson(g,x,y,o={}){
 let dir=o.dir||'down';const d=[ 'down','left','right','up'];if(Number.isInteger(dir))dir=d[dir%4]||'down';
 if(dir==='north')dir='up';if(dir==='south')dir='down';if(dir==='east')dir='right';if(dir==='west')dir='left';
 const style=String(o.style||o.id||'player').toLowerCase(),isPlayer=style==='player'||style==='farmer';
 const p=citizens[style]||Object.values(citizens).filter((_,i)=>i>1)[hash(...[style.length,style.charCodeAt(0)||3])%6];
 const [coat,light,cap,skin,detail]=p;const frame=Math.floor((o.time||0)/122)%4;
 const step=o.moving?[0,2,0,-2][frame]:0,bob=o.moving?frame%2:0,dx=dir==='right'?2:dir==='left'?-2:0;
 const t=y-bob;shade(g,x+4,y+24,24,6);
 f(g,'#425664',x+8,t+22+Math.max(0,step),5,7);f(g,'#425664',x+19,t+22+Math.max(0,-step),5,7);
 f(g,'#604f55',x+7,t+26+Math.max(0,step),7,3);f(g,'#604f55',x+18,t+26+Math.max(0,-step),7,3);
 lines(g,coat,x+7,t+13,19,12,'#4e5864',light);f(g,light,x+10,t+16,6,6);f(g,detail,x+18,t+18,3,2);
 if(dir==='up'){f(g,detail,x+12,t+16,10,8);f(g,coat,x+13,t+22,8,2);}
 lines(g,skin,x+8+dx,t+3,16,13,'#6d585f','#edba8e');
 f(g,isPlayer?'#937557':cap,x+7+dx,t+2,18,7);
 f(g,cap,x+8+dx,t+1,14,6);f(g,isPlayer?'#f5db8a':detail,x+10+dx,t,11,2);f(g,isPlayer?'#f0d384':cap,x+6+dx,t+6,20,2);
 if(dir!=='up'){f(g,'#42545f',x+(dir==='left'?10:13)+dx,t+10,1,2);if(dir==='down'||dir==='right')f(g,'#42545f',x+19+dx,t+10,1,2);f(g,'#e1a58b',x+14+dx,t+13,5,1);}
 const action=o.action||o.tool;
 if(action==='fish'||action==='fishing'||action==='rod'){
  f(g,'#745647',x+23,t+12,2,10);f(g,'#513f51',x+24,t+11,2,2);f(g,'#f5edbd',x+27,t+12,1,6);f(g,'#d4aa79',x+21,t+17,4,4);
 }else if(action&&action!=='idle'){
  const flip=dir==='left'?-1:1,ax=x+16+7*flip;
  f(g,skin,ax,t+17,4,4);f(g,'#8e644f',ax+2,t+8,2,12);f(g,action==='water'?'#8dc7bf':'#b0c1b6',ax-2,t+6,9,3);
  if(action==='water'||action==='watering_can'){const s=(frame+1)*2;f(g,'#a3d8d1',ax+6,t+13+s,2,2);f(g,'#c9e6d3',ax+9,t+17+s,2,2);}
 }
}
