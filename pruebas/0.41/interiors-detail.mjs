import {drawResidentInteriorArt,paintResidentInteriorNote,residentInteriorRevision} from './resident-interior-art.mjs';
import {paintResidentModularProp} from './resident-modular-art.mjs';

/** Talleres y casas de la Villa de la Sal. Pincel nativo de 16 px por casilla. */
const P={
 'home-limonero':{wall:['#896552','#c59665','#e6b781','#f0cd94'],wood:['#65474b','#89594c','#ad7757','#d6a572'],floor:['#7c544b','#91644f','#ac7b56','#ba8d60'],ink:['#714e51','#ae6552','#de9770','#f4bf85'],stone:['#82645a','#ae8a6e','#d1ab83'],accent:['#625c50','#82926a','#b3b577']},
 'home-alba':{wall:['#626a5c','#91967a','#c3c39a','#e4dda9'],wood:['#505b54','#6c7159','#8b8c62','#b5a779'],floor:['#6d6c53','#838263','#959068','#a89d72'],ink:['#355d5b','#578c76','#8ab695','#c4d29a'],stone:['#657a73','#879581','#bbc1a1'],accent:['#6a5868','#a77c82','#deaa9d']},
 'home-loma':{wall:['#605567','#8b7989','#bca4a7','#e4c8ad'],wood:['#503f55','#735369','#916572','#bb886e'],floor:['#604c5f','#795764','#906b73','#a27b79'],ink:['#414d70','#646989','#9693a2','#dfc8a9'],stone:['#625a70','#8a8295','#bfb0ad'],accent:['#8e624f','#bd9264','#e1b481']},
 'home-mirador':{wall:['#77634a','#a58b5d','#c9a674','#ebc78a'],wood:['#59434c','#856347','#ac8051','#d5a569'],floor:['#6c5347','#85664c','#9e7a54','#b58e5a'],ink:['#694b50','#aa714b','#d49a5d','#f7c374'],stone:['#7d7160','#ad987c','#d0b592'],accent:['#5b635b','#788765','#a1b37c']},
 'home-patio':{wall:['#5f6b6d','#7e9791','#afbbb0','#d3c7a6'],wood:['#4d515e','#74716b','#9c896d','#c5a475'],floor:['#625e5a','#827365','#9c8b73','#af9877'],ink:['#42566d','#5f7c87','#8aa39b','#c4c6a9'],stone:['#657477','#879489','#b1b8a0'],accent:['#73504d','#a77957','#cba371']},
 'store-alacena':{wall:['#8a6154','#b28a60','#ddaf77','#f7cd8d'],wood:['#5f444b','#876044','#ac7a50','#d1a26a'],floor:['#795547','#a07655','#c19362','#d3a771'],ink:['#694b48','#91965d','#c7b975','#f4d899'],stone:['#8b745a','#b99b6f','#d8be8d'],accent:['#8d4d52','#c17467','#e9a47e']},
 'store-herreria':{wall:['#524454','#72616c','#91807d','#b89c86'],wood:['#483945','#69515a','#8e6e64','#ac8b70'],floor:['#524651','#6d575a','#896c65','#a17b6e'],ink:['#544654','#786474','#ae867b','#dca480'],stone:['#46404d','#65616b','#8b8081'],accent:['#944a48','#d37853','#f8c770']},
 'archive-elio':{wall:['#615761','#8d8184','#b8a8a0','#ddcab0'],wood:['#4d434e','#6d505d','#977166','#bc9474'],floor:['#5d5059','#7b6665','#a88776','#b99e8b'],ink:['#4b536d','#6d7890','#98a3a3','#e2ceb0'],stone:['#636675','#8f8e98','#b4aca9'],accent:['#6a5372','#926e89','#c49eae']},
 'hall-adrian':{wall:['#5d5a6b','#8b8aa0','#c9c2c4','#efe4cf'],wood:['#4a3a44','#6e4f4f','#9a6e5a','#c99a72'],floor:['#5a4a52','#7a6262','#a18471','#bba08a'],ink:['#3f4f6e','#4b7599','#83aac3','#f1e2be'],stone:['#7b6d70','#a69690','#d4c6b8'],accent:['#87321f','#c74722','#d8b45f']},
 'inn-candil':{wall:['#7a4b3c','#a8684a','#d39461','#f0c48f'],wood:['#4f3330','#79401f','#a8643a','#d49a5f'],floor:['#6b4535','#8a5c40','#a8744c','#c08c5c'],ink:['#5a3a3a','#8b3c3c','#c79a3e','#f8e3a8'],stone:['#7a5c50','#a98a74','#d3b08c'],accent:['#477e5d','#8b3c3c','#c79a3e']},
 'clinic-gabriel':{wall:['#5d6f6c','#87a29c','#bfd3c4','#eaf0dd'],wood:['#4c5458','#6c7468','#94947a','#c2b896'],floor:['#5e6a68','#7c8a84','#9aa79c','#b8c2b0'],ink:['#2f5d6b','#4b7599','#8fc1c9','#eef4ef'],stone:['#6f7d7a','#9cada6','#c8d4cb'],accent:['#6d9b56','#a6da19','#c7b2e8']},
 'store-ines':{wall:['#5b6470','#80919a','#b3bdb7','#e2dcc4'],wood:['#4f4440','#735e4d','#9a7d5e','#c4a479'],floor:['#5e5651','#7a6d60','#988870','#b2a182'],ink:['#3d5468','#5d7f92','#9bb7b8','#efe2bb'],stone:['#6e6e70','#959391','#c4c0b4'],accent:['#3f6d8a','#6ba1b8','#e6c86e']},
 'workshop-hugo':{wall:['#6a5446','#937459','#bd9b72','#dfc192'],wood:['#4c362f','#734f3a','#9c6f49','#c99a62'],floor:['#634a3c','#80614a','#9d7a56','#b99366'],ink:['#4d4a42','#6f6a56','#a59a74','#e8d5a0'],stone:['#5d5551','#827872','#aaa093'],accent:['#7d5a32','#b8864a','#e9c27c']},
 'room-faro':{wall:['#52636d','#768d95','#a9b5b1','#d4c8aa'],wood:['#475564','#656f77','#8f9a94','#b4b4a1'],floor:['#4b5c69','#657d83','#829491','#a2a79b'],ink:['#365669','#567988','#91aeb0','#e3d2a7'],stone:['#4e6673','#6f9297','#a3b7b3'],accent:['#7e604f','#bc9d67','#ffe2a0']},
};
const hash=(x,y,n=0)=>((Math.imul(x+36,1234567)^Math.imul(y+85,14720893)^Math.imul(n+71,71948737))>>>10)%97;
const int=n=>Math.round(n);
function pen(g,X=0,Y=0){
 const r=(c,x,y,w=1,h=1)=>{if(w<=0||h<=0)return;g.fillStyle=c;g.fillRect(X+2*int(x),Y+2*int(y),2*int(w),2*int(h));};
 const l=(c,x,y,u,v)=>{const n=Math.max(Math.abs(x-u),Math.abs(y-v),1);for(let i=0;i<=n;i++)r(c,x+(u-x)*i/n,y+(v-y)*i/n);};
 const e=(c,x,y,rx,ry)=>{for(let v=-ry;v<=ry;v++){const a=Math.round(rx*Math.sqrt(1-v*v/((ry+.36)**2)));r(c,x-a,y+v,a*2+1);}};
 const poly=(c,pts)=>{
  const y0=Math.floor(Math.min(...pts.map(pt=>pt[1]))),y1=Math.ceil(Math.max(...pts.map(pt=>pt[1])));
  for(let y=y0;y<y1;y++){
   const ends=[];
   for(let j=0;j<pts.length;j++){
    const [a,b]=pts[j],[u,v]=pts[(j+1)%pts.length];
    if(b<=y&&y<v||v<=y&&y<b)ends.push(a+(u-a)*(y-b)/(v-b));
   }
   ends.sort((a,b)=>a-b);
   for(let j=0;j+1<ends.length;j+=2){const x=Math.ceil(ends[j]),w=Math.floor(ends[j+1])-x+1;r(c,x,y,w);}
  }
 };
 return {r,l,e,poly};
}
function grain(Q,c,x,y,w,d,n=0){
 const {r}=Q;
 r(c[1],x,y,w,d);r(c[0],x,y+d-1,w);r(c[2],x+1,y+1,w-2);if(d>4)r(c[3],x+2,y+2,Math.max(1,w>>2));
 for(let k=0;k<Math.floor(w/4);k++){
  const a=hash(x+k*7,y,n)%(w-2),b=hash(x,y+k*3,n+4)%Math.max(1,d-2);
  r(c[k%3===0?0:2],x+a,y+b+1,1+(k%2));
 }
}
function panels(Q,p,w,y,h,style){
 const {r}=Q,[d,m,a,b]=p.wall;
 r(m,0,y,w,h);
 if(style==='brick'){
  for(let v=y+1;v<y+h;v+=5){
   r(d,0,v,w);
   for(let u=(v%2)*7;u<w-2;u+=14){r(d,u,v+1,1,4);r(a,u+1,v+2,Math.min(w-u-2,9),1);}
  }
 }else{
  const columns=style==='tile'?13:style==='paper'?9:20;
  for(let x=0;x<w;x+=columns){
   r(a,x,y,1,h);if(style==='tile')r(d,x+1,y+6,columns-1);
   if(style==='paper')r(b,x+4,y+3,1,2);
  }
  r(a,0,y,w);
 }
}
function laid(Q,p,w,style){
 const {r,l}=Q,[d,m,a,b]=p.floor;
 r(m,0,48,w,128); 
 if(style==='strip'){
  for(let y=48;y<175;y+=7){
   r(d,0,y,w);
   const shift=(y%3)*15;
   for(let x=shift-39;x<w;x+=39){
    if(x>=0)r(d,x,y,1,7);
    if(x+4>=0&&x+20<w){const k=hash(x,y)%4;r(k===0?b:a,x+3,y+1,11+k*2);r(m,x+7,y+3,7);}
   }
  }
 }else if(style==='laid'){
  for(let y=48;y<174;y+=9)for(let x=(y%2)*8-16;x<w;x+=16){
   const u=Math.max(0,x),s=Math.min(w,x+15)-u;if(s<=0)continue;
   r(d,u,y+8,s+1);r(d,u,y,1,8);r(hash(x,y)%5>2?a:m,u+1,y+1,s-1,7);r(b,u+2,y+1,Math.min(s-2,hash(x,y,3)%5+3));
   if(hash(x,y,2)%4===0)r(a,u+2,y+4,3);
  }
 }else{
  for(let y=48;y<175;y+=12)for(let x=0;x<w;x+=12){
   const ww=Math.min(w-x,12),hh=Math.min(175-y,12);
   const even=((x/12+(y-48)/12)%2===0);
   r(even?a:m,x,y,ww,hh);r(d,x,y+hh-1,ww);r(d,x+ww-1,y,1,hh);r(even?b:a,x+1,y+1,ww-2);
   if(style==='check'&&even&&ww>8&&hh>8){r(d,x+5,y+5,2);r(b,x+5,y+4,1,3);}
   if(style==='sea'&&even&&ww>8&&hh>8){l(p.ink[1],x+3,y+6,x+8,y+6);r(p.ink[3],x+5,y+5,3);}
  }
 }
 r('#3a354346',0,48,w,6);r('#44363e23',0,54,w,4);r('#47324527',0,58,4,117);r('#423c4522',w-5,58,5,117);
}
function textile(Q,p,x,y,w,h,type){
 const {r,poly,l}=Q,[d,m,a,b]=p.ink;
 const corner=(type==='hex'||type==='round')?Math.min(11,Math.floor(w/5)):0;
 function shape(c,X,Y,W,H,K){
  if(K)poly(c,[[X+K,Y],[X+W-K,Y],[X+W,Y+K],[X+W,Y+H-K],[X+W-K,Y+H],[X+K,Y+H],[X,Y+H-K],[X,Y+K]]);
  else r(c,X,Y,W,H);
 }
 shape('#43324366',x+2,y+3,w,h,corner);shape(d,x,y,w,h,corner);
 shape(m,x+2,y+2,w-4,h-4,Math.max(0,corner-2));
 shape(a,x+4,y+4,w-8,h-8,Math.max(0,corner-4));
 shape(m,x+5,y+5,w-10,h-10,Math.max(0,corner-5));
 for(let u=corner+3;u<w-corner-2;u+=4){
  r(b,x+u,y+2);r(b,x+u,y+h-3);
  if(!corner){r(a,x+u,y-2,1,2);r(a,x+u,y+h,1,2);}
 }
 if(type==='runner'){for(let v=8;v<h-7;v+=10){l(d,x+7,y+v,x+w-8,y+v);r(b,x+w/2-2,y+v-1,5,3);r(d,x+w/2,y+v);}}
 else if(type==='hex'||type==='round'){const u=x+Math.floor(w/2),v=y+Math.floor(h/2);l(b,u-10,v,u+10,v);l(b,u,v-6,u,v+6);r(a,u-4,v-2,9,5);r(d,u-2,v-1,5,3);r(b,u,v);}
 else if(type==='stripe'){for(let v=8;v<h-7;v+=5){r(d,x+7,y+v,w-14);r(a,x+7,y+v+1,w-14);}}
 else for(let v=10;v<h-8;v+=10)for(let u=9;u<w-8;u+=11){r(d,x+u,y+v,3);r(b,x+u+1,y+v-1,1,3);}
}
function window(Q,p,x,y,w,h,type){
 const {r,e,poly,l}=Q;
 const [d,m,a,b]=p.wood,sea=p===P['room-faro'];
 if(type==='port'){
   e(d,x+w/2,y+h/2,w/2+2,h/2+2);e(p.accent[1],x+w/2,y+h/2,w/2,h/2);e('#4d798b',x+w/2,y+h/2,w/2-2,h/2-2);
   r('#93b6b5',x+3,y+h/2,w-6,2);r('#c6cfb5',x+5,y+4,w-10,2);r(a,x+w/2,y+2,1,h-3);r(p.accent[2],x+6,y+h-2,w-12);return;
 }
 r('#493b46a8',x-3,y-3,w+6,h+7);r(d,x-2,y-2,w+4,h+5);r(a,x-1,y-1,w+2,h+2);
 r(sea?'#587889':'#658d98',x,y,w,h);r('#9fbbc0',x+1,y+1,w-2,Math.ceil(h*.29));
 poly('#638983',[[x,y+h-6],[x+w*.31,y+h*.54],[x+w*.62,y+h-5],[x+w*.83,y+h*.59],[x+w,y+h-3],[x+w,y+h],[x,y+h]]);
 if(type==='green'){
   r(p.ink[1],x-5,y,4,h);r(p.ink[1],x+w+1,y,4,h);
   for(let v=1;v<h;v+=4){r(p.ink[2],x-5,y+v,4);r(p.ink[2],x+w+1,y+v,4);}
 }
 r(b,x+w/2,y,1,h);r(b,x,y+h*.56,w,1);r(p.wall[3],x-4,y+h,w+8,2);
 if(type==='curtain'){
  for(const [u,s] of [[x-3,1],[x+w-1,-1]]){r(p.ink[1],u,y-1,4,h+3);r(p.ink[2],u+1,y,1,h);l(p.ink[0],u,y+10,u+s,y+h-3);}
  r(p.ink[0],x-5,y-3,w+10,2);
 }
}
function poster(Q,p,x,y,w,h,type){
 const {r,l,e,poly}=Q;
 r(p.wood[0],x-1,y-1,w+2,h+2);r(p.wood[3],x,y,w,h);r('#dbb98b',x+2,y+2,w-4,h-4);r('#ebcc9d',x+2,y+2,w-4);
 if(type==='map'){
   poly(p.ink[2],[[x+3,y+3],[x+w-4,y+3],[x+w-7,y+7],[x+w-5,y+h-3],[x+10,y+h-3],[x+5,y+h-6]]);
   l('#6a8e8d',x+4,y+7,x+w-7,y+h-3);l('#745a53',x+5,y+h-5,x+w-6,y+5);
   for(const [a,b] of [[4,4],[8,7],[12,5],[14,9]])r(p.ink[0],x+a,y+b,2);
 }else if(type==='honey'){
   for(let i=0;i<5;i++){e(p.ink[1],x+4+i%3*6,y+5+(i>2?5:0),3,2);e(p.ink[3],x+4+i%3*6,y+5+(i>2?5:0),2,1);}
 }else if(type==='plant'){
   for(let i=0;i<3;i++){l(p.ink[1],x+6+i*5,y+h-4,x+4+i*5,y+5);r(p.ink[2],x+4+i*5,y+7,2,2);r(p.accent[2],x+4+i*5,y+4,2,2);}
 }else if(type==='list'){
   for(let i=0;i<4;i++){r(p.ink[0],x+4,y+4+i*3,2);r(p.ink[1],x+8,y+4+i*3,w-12-i%2*4);}
 }else {
   r(p.ink[2],x+2,y+h/2,w-4,h/2-2);poly(p.wood[0],[[x+4,y+h-7],[x+w-4,y+h-7],[x+w-8,y+h-4],[x+7,y+h-4]]);l(p.wood[0],x+w/2,y+4,x+w/2,y+h-7);poly('#efdcaa',[[x+w/2+1,y+4],[x+w-7,y+h-8],[x+w/2+1,y+h-8]]);
 }
}
function lamp(Q,p,x,y,type='glass'){
 const {r,e}=Q;
 e('#f8c57523',x,y+4,13,type==='glass'?11:8);
 e('#f8c57530',x,y+3,9,type==='glass'?8:6);r(p.wood[0],x-3,y+3,7,2);
 if(type==='sconce'){r(p.wood[0],x,y+2,1,6);r(p.wood[0],x-2,y+6,5,2);}
 r(p.accent[1],x-2,y-4,5,7);r('#f6c471',x-1,y-3,3,5);r('#fff0ac',x-1,y-2,2,3);
 r(p.wood[0],x-2,y-5,5);r(p.wood[2],x-4,y+4,9);
}
function wallShelf(Q,p,x,y,n,type){
 const {r,l,e}=Q;
 r(p.wood[0],x-1,y+n,1,1);grain(Q,p.wood,x,y,43,4,n);
 for(let i=0;i<n;i++){
   const u=x+2+i*6,v=y-5-hash(i,n)%4;
   if(type==='pots'){
    e(p.ink[0],u+2,y-3,2,3);r(p.accent[1],u+1,y-4,3,4);r(p.accent[2],u+1,y-6,3,2);
    l(p.ink[2],u+2,y-7,u+4,y-10);r(p.ink[2],u,y-9,3);
   }else if(type==='copper'){
    r(p.wood[0],u+3,v-4,1,5);e('#89514d',u+2,y-4,3,3);e('#bd795c',u+1,y-5,2,2);r('#e6ab74',u-1,y-5,2);
   }else if(type==='tools'){
    l(p.wood[0],u,v,u,y-1);r(p.stone[2],u-1,v-1,3,2);r(p.wood[3],u,v+2,1,3);
   }else if(type==='books'){
    const c=p.ink[1+i%3];r(c,u,v,3,y-v);r(p.wood[0],u+3,v+1,1,y-v-1);r(p.ink[3],u,v+2,2);
   }else{
    r(p.wood[0],u,v+1,4,y-v-1);r(p.accent[1+i%2],u+1,v+2,2,y-v-3);r(p.wall[3],u,v,4);r(p.ink[3],u+1,v+4,2);
   }
 }
}
function ceiling(Q,p,w,type){
 const {r}=Q;
 r(p.wood[0],0,0,w,5);r(p.wood[1],1,1,w-2,2);r(p.wood[2],3,1,Math.floor(w/3));r(p.wall[0],0,5,w,2);
 if(type==='arches')for(let x=0;x<w;x+=27){r(p.wall[0],x,7,2,37);r(p.wall[3],x+2,7,1,33);}
 else for(const x of [3,w-5]){r(p.wood[0],x,7,2,37);r(p.wood[3],x+2,7,1,34);}
}
function floorLight(Q,w,key){
 const {poly,r,e}=Q,mid=Math.floor(w/2);
 const shafts={
  'home-limonero':[[24,55,26,47], [w-39,61,24,30]],
  'home-alba':[[20,51,38,77],[w-65,52,40,59]],
  'home-loma':[[w-59,51,30,51]],
  'home-mirador':[[24,54,30,56]],
  'home-patio':[[38,52,35,60]],
  'store-alacena':[[mid-25,54,33,65]],
  'archive-elio':[[mid-32,54,13,39],[mid+21,54,13,39]],
 };
 for(const [x,y,a,b] of shafts[key]||[]){
  poly('#f7d49729',[[x,y],[x+a,y],[x+a+20,y+b],[x+10,y+b]]);
  poly('#f6dc9c20',[[x+2,y],[x+a-2,y],[x+a+13,y+b-4],[x+12,y+b-4]]);
  const line=x+Math.floor(a/2);
  poly('#5a4f5b39',[[line,y],[line+2,y],[line+15,y+b-3],[line+13,y+b-3]]);
  r('#6c52654a',x+6,y+(b>>1),a,1);
 }
 if(key==='store-herreria'||key==='room-faro'){
  const x=key==='store-herreria'?w-43:mid+8;
  e('#ffc47323',x,75,29,24);e('#ffbf7933',x,70,20,16);e('#ffce8b24',x,67,13,9);
 }
}
function detail(Q,p,k,w){
 const {r,poly,l}=Q;
 const m=w/2;
 if(k==='home-limonero'){
   window(Q,p,27,13,35,22,'green');wallShelf(Q,p,m-22,29,6,'copper');poster(Q,p,w-48,14,20,20,'list');
   panels(Q,p,w,39,9,'tile');textile(Q,p,21,106,65,41,'stripe');textile(Q,p,m-4,121,26,48,'runner');
   for(let j=0;j<3;j++)r(p.wood[3],w-63+j*11,35,7,1);
 }else if(k==='home-alba'){
   window(Q,p,18,11,45,25,'green');window(Q,p,w-67,10,49,26,'green');
   wallShelf(Q,p,m-22,34,6,'pots');panels(Q,p,w,40,8,'paper');textile(Q,p,23,108,75,45,'round');textile(Q,p,w-57,60,46,54,'stripe');
   for(let i=0;i<20;i++){const x=hash(i,8)%51+14,y=74+(i%7)*7;r(i%3?p.ink[2]:p.accent[1],x,y,i%2?2:1);}
 }else if(k==='home-loma'){
   wallShelf(Q,p,19,32,6,'books');poster(Q,p,m-21,10,33,26,'map');window(Q,p,w-64,11,32,27,'curtain');
   panels(Q,p,w,39,9,'paper');textile(Q,p,29,107,w-55,43,'stripe');textile(Q,p,m-10,149,35,18,'runner');
   lamp(Q,p,m+25,20,'sconce');
 }else if(k==='home-mirador'){
   window(Q,p,22,12,43,26,'curtain');poster(Q,p,m-11,13,23,18,'honey');wallShelf(Q,p,w-62,33,6,'jars');panels(Q,p,w,41,7,'paper');textile(Q,p,26,111,85,54,'hex');
   lamp(Q,p,78,21,'sconce');
 }else if(k==='home-patio'){
   window(Q,p,37,12,37,25,'green');wallShelf(Q,p,w-77,34,7,'tools');poster(Q,p,m-22,12,24,17,'map');panels(Q,p,w,38,10,'paper');
   textile(Q,p,18,102,57,51,'stripe');textile(Q,p,w-75,72,61,83,'runner');
   for(let i=0;i<22;i++){const x=w-77+hash(i,12)%59,y=67+hash(i,2)%42;r(i%3?p.wood[3]:p.wall[3],x,y,i%2?2:1);}
 }else if(k==='store-alacena'){
   wallShelf(Q,p,20,31,7,'jars');window(Q,p,m-26,11,42,25,'curtain');poster(Q,p,w-78,12,30,22,'list');
   panels(Q,p,w,38,10,'tile');textile(Q,p,m-25,108,57,53,'runner');
   r(p.ink[0],w-50,9,17,5);r(p.ink[2],w-48,10,13,2);
   for(let j=0;j<9;j++){r(p.accent[1],16+j*18,9,9,2);r(p.ink[3],20+j*18,11,5);}
 }else if(k==='store-herreria'){
   wallShelf(Q,p,24,31,7,'tools');poster(Q,p,m-25,11,21,21,'list');window(Q,p,w-57,9,25,26);panels(Q,p,w,37,11,'brick');
   lamp(Q,p,m+36,24,'sconce');textile(Q,p,m-27,117,64,43,'stripe');
   for(let i=0;i<24;i++){const x=w-71+hash(i,12)%47,y=60+hash(i,24)%39;r(i%4?p.stone[0]:p.accent[0],x,y,i%2?2:1);}
 }else if(k==='archive-elio'){
   wallShelf(Q,p,17,31,7,'books');wallShelf(Q,p,w-60,31,7,'books');poster(Q,p,m-19,10,34,22,'map');
   panels(Q,p,w,37,11,'paper');textile(Q,p,m-48,110,94,49,'round');lamp(Q,p,m+33,18,'sconce');lamp(Q,p,m-34,18,'sconce');
 }else if(k==='hall-adrian'){
   window(Q,p,22,11,30,26,'curtain');window(Q,p,w-52,11,30,26,'curtain');poster(Q,p,m-17,9,34,26,'map');
   panels(Q,p,w,37,11,'paper');textile(Q,p,m-40,104,80,60,'runner');lamp(Q,p,m-28,18,'sconce');lamp(Q,p,m+28,18,'sconce');
   for(let j=0;j<5;j++)r(p.accent[j%2],m-20+j*9,7,6,3);
 }else if(k==='inn-candil'){
   window(Q,p,w-58,12,30,24,'green');wallShelf(Q,p,18,30,8,'jars');poster(Q,p,m-12,12,24,18,'list');
   panels(Q,p,w,39,9,'brick');textile(Q,p,22,110,62,44,'stripe');textile(Q,p,w-78,110,62,44,'stripe');
   lamp(Q,p,m,20,'sconce');lamp(Q,p,30,20,'sconce');
   for(let j=0;j<6;j++){r(p.ink[j%3],w-44+j*5,33,3,6);r(p.ink[3],w-43+j*5,33,1,1);}
 }else if(k==='clinic-gabriel'){
   window(Q,p,24,11,36,26,'curtain');wallShelf(Q,p,w-70,31,7,'jars');poster(Q,p,m-10,12,20,22,'list');
   panels(Q,p,w,40,8,'tile');textile(Q,p,m-30,112,60,46,'round');lamp(Q,p,m+30,19,'sconce');
   for(let i=0;i<14;i++){const x=w-66+hash(i,5)%50,y=26+hash(i,9)%4;r(i%2?p.accent[0]:p.accent[2],x,y,2,2);}
 }else if(k==='store-ines'){
   window(Q,p,m-24,11,40,25,'port');wallShelf(Q,p,18,31,7,'jars');poster(Q,p,w-74,12,28,22,'ship');
   panels(Q,p,w,38,10,'tile');textile(Q,p,m-30,110,62,48,'runner');lamp(Q,p,m+30,19,'sconce');
   for(let i=0;i<18;i++){const x=w-74+hash(i,4)%52,y=64+hash(i,7)%36;r(i%3?p.stone[2]:p.accent[2],x,y,i%2?2:1);}
 }else if(k==='workshop-hugo'){
   window(Q,p,22,11,34,26,'green');wallShelf(Q,p,w-70,32,7,'tools');poster(Q,p,m-14,12,26,20,'map');
   panels(Q,p,w,38,10,'paper');textile(Q,p,m-36,112,70,44,'stripe');lamp(Q,p,m+32,20,'sconce');
   for(let i=0;i<30;i++){const x=16+hash(i,3)%(w-32),y=70+hash(i,11)%70;r(i%3?p.wood[3]:p.wood[2],x,y,i%2?3:1,1);}
 }else if(k==='room-faro'){
   window(Q,p,30,11,24,22,'port');window(Q,p,w-62,11,24,22,'port');poster(Q,p,m-11,14,24,18,'ship');panels(Q,p,w,39,9,'brick');
   textile(Q,p,m-45,112,85,45,'hex');lamp(Q,p,12,21,'sconce');lamp(Q,p,w-12,21,'sconce');
 }
}
const floorKind={'home-limonero':'laid','home-alba':'strip','home-loma':'strip','home-mirador':'laid','home-patio':'strip','store-alacena':'check','store-herreria':'laid','archive-elio':'check','room-faro':'sea','hall-adrian':'check','inn-candil':'laid','clinic-gabriel':'strip','store-ines':'check','workshop-hugo':'strip'};
function homeDetail(Q,p,w,s){
 const {r}=Q,mid=Math.round(w/2),n=s.index;
 const left=n%2===0;
 const wx=left?23:w-65,px=left?w-66:21;
 window(Q,p,wx,11+n%3,38+(n%3)*3,24,s.window);
 if(n%7===2)window(Q,p,mid-14,12,28,21,s.window);
 wallShelf(Q,p,px,31+n%4,6+n%3,s.shelf);
 poster(Q,p,mid-11+n%5,8+n%4,22,17+n%7,s.poster);
 panels(Q,p,w,39,9,s.wall);
 lamp(Q,p,left?mid+28:mid-27,19+n%3,'sconce');
 const ry=106+n%5*4,rw=60+n%5*7;
 textile(Q,p,left?25:w-rw-23,ry,rw,40+n%4*3,s.rug);
 if(n%3===0)textile(Q,p,left?w-66:12,73,53,43,'stripe');
 for(let i=0;i<5;i++){
  const u=(left?w-28:17)-i*2;
  r(p.accent[i%3],u,35+(i+n)%4,2);
 }
}
const rooms=new Map();
function backdrop(g,k,w,d,decor){
 const Q=pen(g),{r,poly}=Q,p=P[decor?.palette||k], [dark,mid,light,hi]=p.wall;
 r('#26313b',0,0,w+30,191);
 r('#4d4651',1,1,w+28,186);
 r(dark,3,3,w+24,181);
 // Translate the painting to the traversable inner edge.
 const inner=pen(g,30,0),b=inner.r;
 b(mid,0,5,w,43);b(light,0,7,w,9);b(light,0,21,w,16);b(mid,0,34,w,14);
 if(decor)panels(inner,p,w,7,35,decor.wall);
 else if(k==='store-herreria'||k==='room-faro')panels(inner,p,w,7,35,'brick');
 else if(k==='home-loma'||k==='archive-elio')panels(inner,p,w,7,34,'paper');
 ceiling(inner,p,w,k==='archive-elio'?'arches':'flat');
 laid(inner,p,w,decor?.floor||floorKind[k]);floorLight(inner,w,decor?.palette||k);
 if(decor)homeDetail(inner,p,w,decor);else detail(inner,p,k,w);
 b(dark,0,46,w,2);b(hi,0,45,w);
 for(const x of [3,w+15]){
   r(p.wood[0],x,6,12,169);r(dark,x+1,7,9,167);r(mid,x+2,8,2,165);r(light,x+4,8,1,165);
   r(p.wood[1],x,9,11,4);r(p.wood[2],x+1,9,10);
   for(let y=24;y<171;y+=61){r(p.wood[0],x+1,y,10,2);r(p.wood[2],x+1,y+2,10);}
 }
 b(p.wood[0],0,175,d,4);b(p.wood[0],d+16,175,w-d-16,4);
 b(p.wood[2],0,175,d);b(p.wood[2],d+16,175,w-d-16);
 b(p.wall[0],d,175,16,11);b(p.wall[2],d+1,176,14,2);b(p.wood[3],d+2,182,12,2);
 for(let x=3;x<w;x+=11)if(x<d-2||x>d+18)b(p.wood[1],x,177,6);
}
export function paintDetailedInterior(g,id,room){
 if(drawResidentInteriorArt(g,id,room))return true;
 const decor=room?.decor;
 if(!P[decor?.palette||id])return false;
 const a=room.left*32,z=(room.right+1)*32,w=(z-a)/2,d=(20-room.left)*16;
 let c=rooms.get(id);
 if(!c){
  const W=(w+30)*2,H=382;
  if(typeof OffscreenCanvas!=='undefined')c=new OffscreenCanvas(W,H);
  else if(typeof document!=='undefined'){c=document.createElement('canvas');c.width=W;c.height=H;}
  if(c){backdrop(c.getContext('2d'),id,w,d,decor);rooms.set(id,c);}
 }
 const base=room.back*32,height=(room.front-room.back)*32+30;
 if(c)g.drawImage(c,a-30,base,(w+30)*2,height);
 else if(g.save){g.save();g.translate(a-30,base);g.scale(1,height/382);backdrop(g,id,w,d,decor);g.restore();}
 return true;
}
function pottery(Q,p,x,y,type,c){
 const {r,e}=Q, ink=c||p.accent;
 const w=type==='vase'?2:type==='pot'?3:4,h=type==='vase'?5:type==='pot'?4:4;
 e(p.wood[0],x,y,w+1,h);e(ink[0],x,y-1,w,h);
 e(ink[1],x-1,y-2,w-1,h-1);r(ink[2],x-w+1,y-3,1,2);
 r(p.wood[0],x-2,y-h-1,5,2);r(p.wall[3],x-2,y-h-1,4);
}
function papers(Q,p,x,y,type='book'){
 const {r,l}=Q;
 if(type==='scroll'){
  r('#6f5361',x-6,y-2,14,7);r('#cda779',x-6,y-3,14,6);r('#ead0a1',x-5,y-2,11,4);r('#a87c65',x-6,y-2,1,6);r('#967062',x+6,y-3,1,7);l(p.ink[1],x-4,y,x+2,y-2);r('#97755f',x+3,y+1,2);
 }else{
  r(p.ink[0],x-7,y-3,15,7);r('#d5b68f',x-6,y-4,13,6);r('#eed7a9',x-5,y-3,11,4);r(p.wood[1],x,y-3,1,5);r('#ad9b7a',x-4,y-2,3);r('#aa8c77',x+2,y,3);
 }
}
function loaf(Q,p,x,y){
 const {r,e}=Q;
 e('#815049',x,y,5,3);e('#ab6f4a',x-1,y-1,4,3);e('#e5ad68',x-1,y-2,3,2);r('#f0c881',x-4,y-2,2);
 for(let i=0;i<3;i++){r('#83574d',x-3+i*3,y-1,1,2);r('#f4cb85',x-2+i*3,y-2,1,2);}
}
function table(Q,p,w=16,h=7){
 const {r,e}=Q;
 const x=-Math.floor(w/2);
 e('#3d31475f',1,1,Math.floor(w*.56),2);
 r(p.wood[0],x,-h+1,w,5);r(p.wood[1],x+1,-h+2,w-2,3);grain(Q,p.wood,x,-h-2,w,4,9);
 for(const u of [x+2,x+w-4]){r(p.wood[0],u,-h+5,2,h-2);r(p.wood[3],u,-h+6,1,h-3);}
}
function bole(Q,p,x,y,w,h,mode){
 const {r,e,l}=Q;
 r(p.wood[0],x-1,y-1,w+2,h+3);grain(Q,p.wood,x,y,w,h,13);
 for(let u=x+2;u<x+w-2;u+=4){
  r(p.wood[0],u,y+2,1,h-3);r(p.wood[2],u+1,y+2,1,h-3);
 }
 if(mode==='cask'){for(const v of [y+3,y+h-4]){r(p.stone[0],x-1,v,w+2,2);r(p.stone[2],x,v,w,1);}r(p.wood[3],x+(w>>1),y+h-6,5);}
 else if(mode==='crate'){r(p.wood[1],x-1,y+2,w+2,2);l(p.wood[1],x+2,y+h-2,x+w-3,y+3);}
 else {for(let v=y+2;v<y+h-3;v+=3){r(p.wood[3],x,v,w);for(let u=x+2;u<x+w;u+=3)r(p.wood[0],u,v+1,1);}}
}
function rack(Q,p,w,h,contents){
 const {r,e}=Q;
 const x=-Math.floor(w/2);
 e('#43364761',1,1,Math.floor(w*.56),3);
 r(p.wood[0],x,-h,w,h+1);r(p.wood[1],x+1,-h+1,w-2,h-1);
 for(let v=-h+4;v<=-3;v+=7){
   r(p.wood[0],x+2,v-1,w-4,7);
   for(let i=0,u=x+3;u<x+w-4;i++,u+=4){
    if(contents==='loaves'&&u+5<x+w-4&&i%2===0)loaf(Q,p,u+2,v+2);
    else if(contents==='jars'&&i%2===0){r(p.ink[1],u,v,w<18?2:3,4);r(p.accent[i%3],u,v-1,3,2);}
    else if(contents==='glass'){r('#7da4a6',u,v+1,3,3);r('#aabebb',u+1,v,1,3);}
    else if(contents==='seed'){r(p.ink[3],u,v+1,3,4);r(p.accent[i%3],u,v+2,3);r(p.wall[1],u,v);}
    else if(contents==='bars'){r(p.stone[2],u,v+3,4,2);r(p.accent[0],u+1,v+2,3);}
    else if(!['loaves','jars'].includes(contents)){
      const h=3+hash(u,v)%4;r(i%3===0?p.accent[1]:p.ink[i%4],u,v+4-h,3,h);r(p.ink[3],u,v+6-h,2);
    }
   }
   grain(Q,p.wood,x+1,v+5,w-2,2,v);
 }
 r(p.wood[3],x,-h,w);r(p.wood[2],x+1,-h+1,1,h-1);
}
function burning(Q,p,k){
 const {r,e,poly}=Q,iron=k==='kiln';
 const w=iron?18:22,h=iron?27:23,x=-w/2,y=-h;
 e('#4733426a',1,2,Math.floor(w*.63),3);
 poly('#60515b',[[x,y+4],[x+3,y],[x+w-2,y],[x+w+1,y+5],[x+w+1,0],[x,1]]);
 r(iron?p.stone[1]:p.wall[1],x+1,y+5,w-2,h-6);
 r(p.wall[0],x+1,y+5,w-2,2);r(p.wall[3],x+2,y+2,w-4,2);
 for(let v=y+6;v<-3;v+=4){r(p.stone[0],x+1,v,w-2);for(let u=x+1+(v%3)*3;u<x+w-2;u+=5)r(p.stone[0],u,v+1,1,3);}
 r('#473d4c',-6,-13,13,10);r('#473d4c',-4,-16,9,3);r('#473d4c',-5,-14,11,2);r('#b65e49',-5,-7,11,3);r('#e28850',-3,-8,7,3);r('#ffd283',-2,-8,4,2);
 r(p.stone[0],x-2,-3,w+4,3);r(p.stone[2],x-1,-3,w+2);
 if(iron){r('#634e5d',3,y-8,6,9);r('#8f756e',4,y-8,4,8);r('#ac8b76',4,y-9,5,2);e('#f5a46d22',0,-7,18,8);}
}
function specimen(Q,p,type){
 const {r,e,l,poly}=Q;
 if(type==='lens'){
   e('#f9c56942',0,-19,16,14);e('#f5ce8647',0,-19,11,10);
   table(Q,p,18,7);r('#40586b',-5,-22,11,13);e('#759797',0,-18,8,7);e('#c1c6a9',0,-18,6,6);
   for(let v=-23;v<=-13;v+=3){r('#6f989c',-5,v,11);r('#dfa967',-4,v+1,9);}
   r('#f8df99',-2,-24,5,12);r('#fff0ad',-2,-21,2,5);r('#b18b5c',-7,-11,15,2);r('#506373',-3,-26,7,2);
 }else if(type==='telescope'){
   table(Q,p,19,7);for(const d of [-1,1])l('#6a5a58',0,-14,d*6,-7);
   poly(p.wood[0],[[-7,-15],[-7,-19],[6,-26],[10,-20],[7,-17],[-5,-12]]);
   l('#c49c64',-6,-17,8,-23);l('#eee0a1',-5,-16,8,-21);r('#344b64',7,-25,3,5);r(p.accent[1],-6,-17,2,5);
 }else{
   table(Q,p,23,8);r('#80a7a579',-10,-20,20,10);r('#c3cdb381',-10,-21,20,2);r(p.stone[1],-10,-12,20,2);
   e(p.stone[0],-2,-14,4,3);e(p.accent[2],-3,-15,2,2);r(p.ink[3],2,-16,5,4);r(p.wood[1],3,-15,3);r('#e6d3ac',-8,-21,4);
 }
}
const furnitureFallback=Object.freeze({
 wardrobe:'cabinet',dresser:'cabinet',bookcase:'archives',sideboard:'cabinet',
 bench:'chair',armchair:'chair','floor-lamp':'lantern',camera:'exhibit','darkroom-table':'workbench',
 'photo-prints':'chart',easel:'drafting',apothecary:'scales',sewing:'workbench',beehive:'hive',
 minerals:'exhibit',barrel:'cask',saddle:'toolrack','lighthouse-lens':'lantern',
});
export function paintDetailedInteriorProp(g,k,x,y,o={}){
 if(!k.startsWith('room-'))return false;
 if(o.artModular||o.modular){
  const symbol=String(o.artSprite??o.sprite??k.slice(5));
  const old=symbol.startsWith('bed-')?'bed':furnitureFallback[symbol]??k.slice(5);
  const drawn=paintResidentModularProp(g,k,x,y,o)||paintLegacyInteriorProp(g,'room-'+old,x,y,o);
  if(o.artNote)paintResidentInteriorNote(g,x,y);
  return drawn||o.artNote===true;
 }
 if(o.artModularRoom)return k==='room-exit'||paintLegacyInteriorProp(g,k,x,y,o);
 if(!o.artAnnex&&residentInteriorRevision(o.map))return o.artNote?paintResidentInteriorNote(g,x,y):true;
 return paintLegacyInteriorProp(g,k,x,y,o);
}
function paintLegacyInteriorProp(g,k,x,y,o){
 const p=P[o.variant]||P['home-limonero'],type=k.slice(5);
 const Q=pen(g,Math.round((x+16)/2)*2,Math.round((y+24)/2)*2),{r,e,l,poly}=Q;
 const yes=()=>true;
 if(type==='exit'){r(p.wood[0],-7,-11,15,3);r(p.wood[2],-6,-11,13);return yes();}
 if(type==='oven'||type==='kiln'){burning(Q,p,type);return yes();}
 if(type==='bed'){
   e('#3e31455e',2,1,13,4);r(p.wood[0],-9,-20,19,22);grain(Q,p.wood,-8,-21,17,5);r('#dbc5a3',-7,-16,15,15);r('#e8d6b0',-6,-15,9,4);r('#fff0c8',-5,-15,8,2);
   r(p.ink[0],-8,-10,17,10);r(p.ink[1],-7,-10,15,9);
   if(o.variant==='home-loma'){for(let u=-6;u<8;u+=4)r(p.ink[3],u,-9,1,8);}
   else if(o.variant==='home-patio'){for(let v=-9;v<=-2;v+=3)r(p.ink[3],-7,v,15);}
   else if(o.variant==='home-alba'){for(let u=-6;u<8;u+=4)r(p.ink[2],u,-8,1,6);}
   else {for(let u=-6;u<8;u+=4){r(p.ink[2],u,-8,3);r(p.ink[3],u+1,-9,1,3);}r(p.ink[2],-7,-3,15);}
   grain(Q,p.wood,-9,0,19,3);return yes();
 }
 if(type==='shelf'||type==='breadrack'||type==='seedrack'||type==='archives'||type==='toolrack'||type==='honeyjars'){
   const archive=['archive-elio','home-loma'].includes(o.variant);
   rack(Q,p,type==='archives'?26:type==='breadrack'?23:17,type==='archives'?27:23,type==='breadrack'?'loaves':type==='seedrack'?'seed':type==='honeyjars'?'jars':type==='toolrack'?'bars':archive?'books':'seed');
   return yes();
 }
 if(type==='cabinet'){
   table(Q,p,18,13);grain(Q,p.wood,-9,-18,18,5);
   for(const u of [-7,1]){r(p.wood[0],u,-13,7,10);r(p.wood[1],u+1,-12,5,8);r(p.wood[2],u+1,-12,5);r(p.accent[2],u+3,-8,2);}
   if(o.variant==='room-faro'){pottery(Q,p,1,-17,'vase');r(p.ink[3],-5,-18,4,2);}
   return yes();
 }
 if(type==='counter'){
   const food=o.variant==='store-alacena';
   table(Q,p,77,9);
   r(p.wood[0],-37,-5,75,7);r(p.wood[1],-36,-4,73,4);
   for(let u=-35;u<36;u+=9){r(p.wood[2],u,-4,1,3);r(p.wood[3],u+1,-4,5);}
   r(p.wood[0],-38,1,77,2);
   papers(Q,p,-21,-10,food?'book':'scroll');
   if(food){
    for(let i=0;i<5;i++){r(p.ink[3],7+i*5,-17+(i%2),4,7);r(p.accent[1],8+i*5,-15+(i%2),2,3);r(p.ink[1],8+i*5,-11+(i%2),2);}
    pottery(Q,p,0,-12,'pot');
   }else{
     l(p.stone[2],10,-16,15,-11);r(p.wood[3],14,-12,5,2);r(p.stone[0],24,-13,8,3);r(p.stone[2],24,-13,7);r(p.accent[0],24,-12,2,2);r(p.stone[2],3,-14,4,2);
   }
   return yes();
 }
 if(type==='chair'){
   table(Q,p,10,5);r(p.wood[0],-4,-13,9,7);r(p.wood[1],-3,-12,7,5);r(p.wood[3],-3,-12,7);
   r(p.ink[2],-3,-5,7,2);r(p.ink[3],-3,-5,5);return yes();
 }
 if(type==='plant'||type==='nursery'){
   if(type==='nursery'){table(Q,p,22,6);for(let i=0;i<3;i++){const u=-7+7*i,v=-9+(i%2);pottery(Q,p,u,v,'pot');l(p.ink[0],u,v-2,u-1,v-9);e(p.ink[2],u-1,v-9,3,2);r(p.accent[2],u-2,v-11,2);}}
   else {
    e('#45384761',1,1,7,2);pottery(Q,p,0,-4,'pot');l(p.ink[0],0,-5,1,-15);
    for(const [u,v] of [[-4,-12],[4,-15],[-3,-17],[3,-10]]){e(p.ink[0],u,v,3,2);e(p.ink[2],u-1,v-1,2,1);r(p.accent[2],u,v-2,2);}
   }
   return yes();
 }
 if(type==='rope'||type==='net'){
    e('#443c4a60',1,2,9,2);
    if(type==='rope'){e('#7a6858',0,-3,8,4);e('#ad9368',-1,-5,7,3);e('#c6b082',0,-5,5,3);e('#9f8560',0,-5,3,2);e('#6d5f57',0,-5,2,1);l('#b39a70',4,-3,10,0);}
    else{poly('#6a817b',[[-8,-4],[-5,-9],[6,-8],[9,-4],[4,2],[-7,1]]);for(let k=-7;k<8;k+=3){l('#a4a582',k,-6,k+3,1);l('#a4a582',k,-6,k-4,0);}r(p.wood[3],-8,-6,16);r(p.accent[1],-6,-7,2,2);r(p.accent[1],1,-7,2,2);}
    return yes();
 }
 if(['basket','crate','cask','lumber','wares','seedbin'].includes(type)){
   e('#4c394b59',1,1,10,3);
   if(type==='lumber'){
    for(const [u,v] of [[-7,1],[-4,-3],[-1,-7]]){r(p.wood[0],u,v-3,16,4);grain(Q,p.wood,u,v-4,15,4,v);r(p.wood[3],u+13,v-3,2,2);}
   }else if(type==='seedbin'||type==='wares'){
    bole(Q,p,-10,-10,20,11,'crate');r(p.wood[0],-9,-12,18,4);
    for(let i=0;i<5;i++){const u=-9+i*4;r(type==='seedbin'?p.ink[3]:p.accent[i%3],u,-13+i%2,3,4);r(p.ink[2],u,-11+i%2,2);}
    r(p.wood[3],-11,-9,22);
   }else bole(Q,p,-7,type==='cask'?-14:-7,15,type==='cask'?15:9,type);
   return yes();
 }
 if(type==='lantern'||type==='telescope'||type==='exhibit'){specimen(Q,p,type==='lantern'?'lens':type);return yes();}
 if(type==='anvil'||type==='quench'){
   table(Q,p,20,6);
   if(type==='anvil'){poly(p.stone[0],[[-11,-14],[10,-14],[7,-10],[3,-9],[3,-7],[-4,-7],[-4,-9],[-7,-10]]);r(p.stone[2],-10,-14,19,2);r('#bac2b9',-6,-14,7);r(p.accent[1],1,-11,4);}
   else {bole(Q,p,-7,-13,15,13,'cask');e(p.stone[0],0,-13,8,3);e('#688991',0,-13,7,2);r('#a2c2bd',-5,-13,6);l(p.stone[2],-3,-13,3,-18);}
   return yes();
 }
 if(['table','book','workbench','hive','knead','drafting','extractor','sawbench','teaset','chart','scales'].includes(type)){
   const wide=['knead','drafting','workbench','sawbench','chart'].includes(type)?22:17;
   table(Q,p,wide,7);
   if(['book','chart','drafting'].includes(type)){
      papers(Q,p,type==='book'?0:-2,-9,type==='book'?'book':'scroll');
      if(type==='chart'){r(p.ink[0],5,-13,4,5);r(p.accent[2],6,-12,2,2);}
      if(type==='drafting'){l(p.ink[3],-8,-13,-4,-16);r('#b88659',5,-14,4,2);l(p.wood[0],5,-14,7,-16);r(p.ink[1],7,-17,2,2);}
   }else if(['hive','extractor'].includes(type)){
      if(type==='hive'){r(p.wood[0],-8,-19,17,13);r(p.ink[1],-7,-18,15,11);for(let i=0;i<4;i++){r(p.ink[2+i%2],-5+i,-17+i*2,9,1);r(p.ink[1],-6+i,-16+i*2,5);}}
      else {bole(Q,p,-6,-17,13,12,'cask');e(p.wood[0],0,-17,7,3);e(p.ink[2],0,-18,6,2);r(p.wood[0],0,-21,1,4);r(p.wood[2],0,-21,5,2);}
   }else if(type==='workbench'||type==='sawbench'){
      grain(Q,p.wood,-10,-10,19,4);r(p.stone[0],6,-14,6,5);r(p.stone[2],7,-14,6,2);l(p.stone[2],-8,-10,0,-14);r(p.ink[0],-9,-11,3,2);
      if(type==='sawbench'){l(p.wood[0],-8,-13,-3,-18);l(p.stone[2],-3,-18,4,-13);r(p.wood[3],-9,-14,3,3);}
   }else if(type==='knead'){
      r('#ddbc90',-8,-12,16,5);e('#f0d7a4',-3,-10,4,2);e('#f7dfa9',-4,-11,2,1);r('#ad774f',3,-13,7,2);r('#774d49',8,-13,3);r('#f1d0a1',-7,-8,3); 
   }else if(type==='scales'){
      l(p.wood[0],0,-18,0,-7);r(p.accent[2],-6,-17,13);l(p.wood[2],-6,-16,-7,-12);l(p.wood[2],6,-16,7,-12);r(p.ink[0],-9,-11,6,2);r(p.ink[0],4,-11,6,2);
   }else if(type==='teaset'){pottery(Q,p,-3,-10,'pot');r(p.ink[3],2,-12,5,4);r(p.ink[1],7,-11,2,2);r(p.accent[2],-5,-15,2);}
   else if(o.variant==='home-limonero'){loaf(Q,p,-4,-10);loaf(Q,p,4,-10);}
   else if(o.variant==='home-mirador'){pottery(Q,p,4,-10,'pot');pottery(Q,p,-4,-11,'pot');}
   else{pottery(Q,p,-4,-10,'pot');r(p.ink[3],1,-11,5,3);}
   return yes();
 }
 return false;
}
