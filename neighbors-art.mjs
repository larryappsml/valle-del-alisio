/* Cuatro vecinos del Alisio: silhouettes and garments drawn on the game's 1px grid.
   Local foot point is (0,0), same as old atlas feet x+16,y+29. */
const named=['vera','nil','maia','elio'];
const palette={
 vera:{rim:'#684b59',hair:['#734959','#945667','#b8797f'],skin:['#aa6959','#dd9876','#f4be92'],top:['#9e7155','#d6a86e','#edc586'],skirt:['#5c7972','#779b83','#9eb291'],shoe:['#675253','#8c6957']},
 nil:{rim:'#485d6c',hair:['#596162','#77715f','#a8966d'],skin:['#ac725f','#d69b77','#eab58c'],top:['#57736d','#688980','#8ca696'],skirt:['#465e69','#657d83','#87a3a1'],shoe:['#4f5c64','#798782']},
 maia:{rim:'#5d4b52',hair:['#503f4d','#6d4e54','#95676a'],skin:['#926255','#bd806a','#d7a185'],top:['#614e56','#926558','#bb8160'],skirt:['#524d61','#6b6176','#878497'],shoe:['#5b4a57','#826764']},
 elio:{rim:'#5f5561',hair:['#565761','#7a7581','#a09ba0'],skin:['#9b675d','#c98e75','#edaf8e'],top:['#584b66','#816b85','#a18ca0'],skirt:['#666171','#827b84','#a7a08e'],shoe:['#5a4f5a','#84716b']},
};
function p(g,x,y,flip=1){
 const box=(c,a,b,w=1,h=1)=>{if(w<=0||h<=0)return;g.fillStyle=c;g.fillRect(Math.floor(x+(flip===1?a:1-a-w)),Math.floor(y+b),w,h);};
 const rows=(top,spans,c,center=0)=>{for(let i=0;i<spans.length;i++){const w=spans[i];if(w)box(c,center-(w>>1),top+i,w,1);}};
 const ln=(c,a,b,u,v)=>{const n=Math.max(Math.abs(a-u),Math.abs(b-v),1);for(let i=0;i<=n;i++)box(c,a+(u-a)*i/n,b+(v-b)*i/n);};
 return {box,rows,ln};
}
function foot(a,c,x,b=0,w=6){
 a.rows(-8+b,[w-1,w,w,w,w,w+2,w+2,w+1],c[0],x);
 a.box(c[1],x-2,-7+b,3,4);a.box(c[1],x-3,-2+b,w-2,1);
}
function face(a,n,top,dir,blink){
 const {box:b,rows:q,ln}=a, c=palette[n],side=dir==='right';
 const [t,s,h]=c.skin,[hd,hm,hl]=c.hair;
 const center=side?2:0,w=n==='maia'?16:n==='nil'?15:17;
 q(top,[w-7,w-3,w-1,w,w,w,w,w,w,w,w-1,w-2,w-4,w-7],hd,center);
 q(top+2,[w-6,w-3,w-2,w-1,w-1,w-1,w-1,w-2,w-3,w-3,w-6,w-8],t,center);
 if(dir==='up'){
  q(top+1,[w-7,w-3,w-2,w-1,w-1,w-1,w-2,w-3,w-4,w-6],hm,center);
  b(hl,-5,top+3,7,2);b(hd,4,top+5,3,4);b(hl,-4,top+7,2,3);
  b(s,-3,top+11,7,2);
 }else{
  q(top+3,[w-8,w-5,w-4,w-4,w-3,w-3,w-4,w-7,w-8],s,center-1);
  b(h,-4+(side?2:0),top+5,7,2);b(h,-5+(side?2:0),top+7,4,2);
  if(side){
   b(s,8,top+7,2,2);b(t,7,top+10,2);b(h,7,top+7,1);
   b(t,-3,top+6,3,4);b(s,-3,top+6,2,2);
   b(c.rim,4,top+7,2,blink?1:2);if(!blink)b('#403b46',5,top+8,1,1);
   b('#a46a67',7,top+11,1);
  }else if(n==='elio'){
   for(const u of [-5,2]){b('#59485a',u,top+7,4,3);b('#b8bca7',u+1,top+8,2);b(c.rim,u+2,top+8);}
   b('#735d67',-2,top+8,4);
  } else {
   for(const u of [-4,3]){b(c.rim,u,top+7,2,blink?1:2);if(!blink)b('#4a414b',u+1,top+8);}
  }
  if(!side){b('#b8766f',-5,top+10,2);b('#b8766f',4,top+10,2);b(t,-1,top+9,2,2);b('#985f60',-1,top+12,3,1);}
 }
 if(n==='vera'){
  q(top-2,[8,13,16,18,18,18,17],hd,center-1);
  q(top-1,[8,13,15,16,14,9],hm,center-2);
  b(hl,-7,top+1,7,2);b(hl,-5,top+3,3,1);
  b(hm,7,top+4,3,9);b(hd,7,top+7,3,7);b(hm,-8,top+5,4,7);
  const x=side?-6:-7;b('#6c8c6b',x+2,top+2,4,2);b('#dc9c8b',x,top+1,4,3);b('#efbc98',x+1,top+1,2);
 }else if(n==='nil'){
  q(top-5,[6,11,15,16,17,17,18,19], '#526759',center-1);
  q(top-4,[6,11,13,15,15,16], '#728271',center-2);
  b('#a1a081',-6,top-3,8,2);b('#b6a677',-7,top,17,2);b('#556961',-9,top+2,20,2);
  b('#8d9783',-8,top+2,12);
  if(dir!=='up'){b(hm,side?2:-5,top+12,side?5:12,2);b(hl,side?3:-4,top+12,3);}
 }else if(n==='maia'){
  q(top-4,[5,9,13,16,17,18,17,15],hd,center);
  q(top-3,[5,9,12,15,15,14,12],hm,center-1);
  b(hl,-5,top-1,7,2);b(hd,6,top+2,3,5);
  b('#704d4e',-8,top+1,17,3);b('#976957',-3,top+1,11,2);
  if(dir!=='up'){
   for(const u of side?[2]:[-5,3]){b('#654c4c',u,top-1,5,5);b('#b18260',u+1,top,3,3);b('#acbcb6',u+1,top+1,3,2);b('#d9c9a1',u+1,top+1);}
  }
  b(hd,-8,top+7,3,11);b(hm,-7,top+8,2,8);b(hl,-8,top+10,2);b(hl,-7,top+13,2);b('#cb9868',-7,top+16,2);
  if(!side){b(hd,7,top+8,3,11);b(hm,7,top+9,2,8);b(hl,8,top+12,2);b('#cb9868',7,top+17,2);}
 }else{
  q(top-2,[7,11,15,16,17,16,16],hd,center);
  q(top-1,[7,11,15,15,15],hm,center-1);
  b(hl,-6,top+1,3,2);b(hl,-1,top,4,2);b(hl,4,top+2,3,2);b(hm,-7,top+3,4,3);b(hl,-7,top+5,2);
  if(dir!=='up'&&side){b('#59485a',2,top+7,6,3);b('#a8b6a3',4,top+8,3);b('#615160',4,top+8);ln('#715968',0,top+7,3,top+8);}
 }
}
function vera(a,dir,d,rest,blink){
 const {box:b,rows:q,ln}=a,c=palette.vera,side=dir==='right';
 foot(a,c.shoe,side?-1:-4);foot(a,c.shoe,side?3:4);
 const hem=side?15:19;
 q(-19,[10,13,14,15,16,16,17,17,18,hem,hem,hem,hem-2],c.skirt[0]);
 q(-19,[9,12,12,13,14,15,15,16,17,hem-2,hem-2,hem-4],c.skirt[1],-1);
 b(c.skirt[2],-5,-14,2,7);b(c.skirt[2],3,-13,2,6);b(c.skirt[0],6,-13,2,6);
 b('#b5bd91',-7,-9,side?12:15);b(c.skirt[2],-7,-11,2,4);
 q(-29+d,[10,13,17,18,18,17,16,15,14,13,12,13,12],c.top[0],side?-1:0);
 q(-28+d,[10,13,16,16,16,15,13,12,11,11],c.top[1],side?-1:0);
 b(c.top[2],-7,-26+d,6,2);b(c.top[2],-5,-24+d,3,4);
 if(dir==='up'){
  ln('#8f7563',-5,-26+d,3,-19);ln('#8f7563',4,-26+d,-4,-19);
  q(-17,[7,9,10,9,8],'#a7886a',1);
  b('#d5ac71',-1,-16,5,3);
 }else{
  q(-22+d,[8,10,11,12,13,13,12,12,11],'#c6a674',side?3:0);
  q(-21+d,[7,9,9,10,10,11,10],'#e8c592',side?3:-1);
  b('#a38569',side?4:1,-17+d,4,3);
 }
 b(c.skin[0],-9,-22+d,3,6);b(c.skin[1],-8,-21+d,2,4);
 if(dir!=='up'){
  const u=side?7:6,v=-18+(rest?1:0);
  b('#745641',u-1,v+2,7,5);b('#b18a57',u,v+2,6,4);b('#ccab6c',u,v+3,4);
  b('#647e59',u,v+1,6,2);b('#aab47a',u+1,v,2,3);b('#eaaf9a',u+3,v,2,2);
  b(c.skin[1],u-1,v+2,2,2);
 }
 face(a,'vera',-42+d,dir,blink);
}
function nil(a,dir,d,rest,blink){
 const {box:b,rows:q,ln}=a,c=palette.nil,side=dir==='right';
 foot(a,c.shoe,side?-2:-5,0,7);foot(a,c.shoe,side?3:5,0,7);
 for(const x of [-6,2]){
  q(-21,[7,7,7,7,6,6,6,5,5,5,5,5,5,5,5],c.skirt[0],x+2);
  b(c.skirt[1],x,-20,4,12);b(c.skirt[2],x,-9,4,1);
 }
 q(-33+d,[11,14,17,19,19,18,17,17,16,15,14,14,15,15,14],c.top[0],-1);
 q(-32+d,[10,13,16,17,17,16,16,15,14,14,13,13,14,13],c.top[1],-1);
 for(const y of [-30,-26,-22]){
  b('#b0b29b',-7,y+d,side?13:15,2);b('#8d9f8b',-7,y+d+1,side?13:15);
 }
 b(c.top[2],-8,-30+d,2,9);b(c.skin[0],-10,-24+d,3,7);b(c.skin[1],-9,-23+d,2,5);
 if(dir==='up'){q(-29+d,[6,9,10,10,10,9,7],'#9c8b69');for(let j=0;j<3;j++)b('#736c5c',-4,-28+d+j*2,9);}
 else{
  // Pull the red neckcloth snug against the sailor's stripes.
  b('#a9695f',-4,-31+d,9,4);b('#c98472',-4,-31+d,7,2);b('#98625c',3,-28+d,3,4);
  b(c.skin[1],8,-22+d,2,6);
 }
 const w=side?9:10;
 ln('#65584e',w,-17,w+2,-41+(rest?1:0));ln('#9b805d',w-1,-17,w+1,-41+(rest?1:0));
 if(dir!=='up'){ln('#b8b9a2',w+3,-40-rest,w+4,-28);b('#b8766a',w+3,-28,2,2);}
 q(-14,[3,6,7,7,5,3],'#847556',-9);b('#b0a17b',-11,-11,4,2);b('#a4926c',-10,-14,3,1);
 face(a,'nil',-44+d,dir,blink);
}
function maia(a,dir,d,rest,blink){
 const {box:b,rows:q,ln}=a,c=palette.maia,side=dir==='right';
 foot(a,c.shoe,side?-2:-5,0,8);foot(a,c.shoe,side?4:5,0,8);
 for(const x of [-8,2]){b(c.skirt[0],x,-18,8,11);b(c.skirt[1],x+1,-17,6,9);b(c.skirt[2],x+1,-13,3,4);}
 q(-34+d,[10,15,19,21,21,21,20,19,18,18,18,17,17,17,18,18],c.top[0]);
 q(-33+d,[9,13,17,19,19,18,18,17,17,16,16,16,16,17,16],c.top[1],-1);
 b(c.top[2],-8,-32+d,6,2);b(c.top[2],-7,-30+d,3,5);
 for(const u of [-10,8]){b('#65737c',u,-27+d,4,5);b('#98a096',u,-26+d,3,1);b(c.skin[0],u,-23+d,3,4);b(c.skin[1],u,-23+d,2,2);}
 if(dir==='up') {
   ln('#654e4b',-6,-30+d,6,-20+d);ln('#b28666',-6,-29+d,5,-21+d);
   ln('#654e4b',6,-30+d,-6,-20+d);
 }else{
   const u=side?3:0;
   q(-28+d,[8,9,11,12,13,14,14,15,15,15,15,15,15,14,13,12],'#674f51',u);
   q(-27+d,[7,8,10,11,12,13,13,14,13,13,13,12,12,11],'#9c725e',u-1);
   b('#c59870',u-4,-26+d,7,2);b('#d2a176',u-5,-18+d,9,2);b('#795952',u-2,-18+d,4,3);
   b('#b4a07e',u+1,-26+d,2,2);b('#c9b297',u+1,-16+d,2);
 }
 b('#5d4c50',-9,-20,19,3);b('#bd9c75',-4,-20,3,2);
 ln('#795f52',9,-20,10,-10);ln('#bc8c64',9,-20,10,-13);
 b('#69767c',7,-23+rest,6,4);b('#8e9893',7,-23+rest,6);b('#c5ba9e',8,-23+rest,2);
 face(a,'maia',-46+d,dir,blink);
}
function elio(a,dir,d,rest,blink){
 const {box:b,rows:q,ln}=a,c=palette.elio,side=dir==='right';
 foot(a,c.shoe,side?-2:-4);foot(a,c.shoe,side?3:4);
 for(const x of [-6,1]){b(c.skirt[0],x,-15,6,8);b(c.skirt[1],x,-15,4,7);}
 q(-30+d,[8,11,13,15,17,17,17,16,15,14,13,13,13,13,14],c.top[0]);
 q(-29+d,[8,10,12,13,14,14,14,13,13,12,12,12],c.top[1],-1);
 b(c.top[2],-6,-24+d,3,8);b(c.top[2],4,-25+d,2,6);
 b('#a99a92',-9,-24+d,4,8);b('#dac0a2',-8,-24+d,2,6);b(c.skin[1],-8,-17+d,2,3);
 if(dir==='up'){
   b('#836675',-6,-29+d,13,3);b('#a78b94',-5,-29+d,6,1);ln('#ad8c73',-5,-26+d,6,-19);
   b('#816252',5,-20,5,9);b('#b89476',6,-19,4,5);
 }else{
   q(-29+d,[6,7,6,5,4,3,2],'#dac1aa',side?2:0);
   b('#69817d',side?2:0,-24+d,2,7);b('#a58d76',side?2:-2,-17+d,2);
   const v=-18+rest,u=side?6:5;
   b('#554958',u-1,v,9,8);b('#886a77',u,v,7,7);
   b('#c6ad94',u,v+1,2,5);b('#ab9090',u+1,v,5);
   b('#ceae7b',u+3,v+2,3,2);
   b(c.skin[1],u+4,v+3,3,3);
 }
 face(a,'elio',-42+d,dir,blink);
}
const newNeighbors={
 alba:{skin:['#91664e','#cca174','#eac18a'],hair:['#6d6b69','#a59a89','#d9c6a9'],top:['#805963','#a66e72','#c08580'],legs:['#3e665c','#568575','#8fa88b'],shoe:['#484649','#816758']},
 bruna:{skin:['#885c50','#c59373','#edb78a'],hair:['#544749','#75594b','#a77856'],top:['#8f774a','#c8a562','#e7c584'],legs:['#4c6356','#69816d','#929b77'],shoe:['#6a5441','#9d7752']},
 irene:{skin:['#976654','#d39c76','#f2c08d'],hair:['#6d4c51','#92625b','#b9826c'],top:['#977168','#bc8c75','#dfad89'],legs:['#475b70','#667889','#a1a39c'],shoe:['#675653','#947459']},
 dario:{skin:['#805954','#b9856c','#e4ab7f'],hair:['#4b4352','#695260','#92807d'],top:['#586758','#74826b','#9c9b70'],legs:['#594e59','#816c64','#ac8c75'],shoe:['#615049','#8d6a53']},
 simon:{skin:['#865a50','#bd845f','#e3a578'],hair:['#494d5c','#6a6e76','#9b9686'],top:['#415d72','#557f87','#7aa09d'],legs:['#425262','#5a6b75','#879291'],shoe:['#574949','#85705e']}
};
function dailyNeighbor(a,id,dir,d,rest,blink){
 const {box:b,rows:q,ln}=a,c=newNeighbors[id],side=dir==='right',front=dir!=='up';
 const shirt=-32+d,head=-46+d;
 foot(a,c.shoe,side?-1:-5,0,id==='simon'?8:6);foot(a,c.shoe,side?3:4,0,id==='simon'?8:6);
 if(id==='alba'){
   q(-21,[9,12,13,14,15,16,16,17,18,18,18,18,16,14],c.legs[0]);
   q(-20,[9,11,12,13,14,15,15,16,17,16,15,14,12],c.legs[1],-1);
   b(c.legs[2],-5,-14,2,6);b(c.legs[2],2,-16,2,8);
 }else{
   for(const u of [-7,1]){
    q(-17,[7,7,6,6,6,5,5,5,5,4,4],c.legs[0],u+3);
    b(c.legs[1],u+1,-16,4,8);b(c.legs[2],u+2,-12,1,4);
   }
 }
 q(shirt,[9,13,16,19,19,19,18,18,17,17,17,16,16,15,14,13],c.top[0],side?-1:0);
 q(shirt+1,[9,13,15,17,17,16,16,15,14,14,13,14,13,12],c.top[1],-1);
 b(c.top[2],-7,shirt+3,4,5);b(c.top[2],-8,shirt+6,3,3);
 b(c.skin[0],-9,shirt+8,3,6);b(c.skin[1],-8,shirt+9,2,4);
 if(!side)b(c.skin[1],7,shirt+8,2,5);
 const faceX=side?2:0;
 q(head,[8,12,15,16,17,17,17,16,16,15,13,11,9,7],c.hair[0],faceX);
 q(head+3,[8,11,12,14,15,15,14,13,12,10,8],front?c.skin[1]:c.hair[1],faceX);
 b(front?c.skin[2]:c.hair[2],-4+faceX,head+6,5,2);
 if(front){
   for(const u of side?[5]:[-4,3]){b('#534a49',u,head+8,2,blink?1:2);if(!blink)b('#403b46',u+1,head+9);}
   b(c.skin[0],side?7:-1,head+11,side?2:3,1);
 }
 if(id==='alba'){
   q(head-6,[3,7,9,9,7,7,9,13,16,18],c.hair[0],-2);
   q(head-5,[3,6,7,7,5,5,7,11,14],c.hair[1],-3);b(c.hair[2],-5,head-4,5,2);b(c.hair[2],-6,head,9,2);
   b('#b75c60',-6+faceX,head+12,2,2);
   const v=-20+rest,u=side?5:3;
   q(v,[4,7,8,7,6,5,5,3],'#bd7256',u);b('#e1a275',u-4,v+2,8,2);
   ln('#56846a',u,v+1,u-2,v-5);ln('#8b955f',u,v+1,u+4,v-4);b('#d39172',u-4,v-6,4,3);b('#e6bb85',u+1,v-5,4,2);
 } else if(id==='bruna'){
   q(head-5,[7,12,15,18,20,20,20,17], '#9b7955',faceX);q(head-4,[7,11,14,16,18,18], '#d6b77c',faceX-1);b('#ece0b3',-6+faceX,head-3,8,2);
   b('#6d755e',-9+faceX,head+2,19);b('#d9cd9b',-9+faceX,head+3,19);
   if(front){for(const x of [-7,-4,-1,2,5,8])ln('#bcaf86',x+faceX,head+4,x+faceX,head+10);}
   b('#a98159',-7,shirt+2,14,2);b('#e3ce9c',-6,shirt+5,9,2);
   b('#5d6850',3,-17,9,7);b('#82765b',4,-17,7,6);b('#b19a65',4,-16,7,2);ln('#7d7651',4,-18,6,-21);ln('#bcaa76',6,-21,10,-18);
 } else if(id==='irene'){
   q(head-7,[7,11,15,18,18,19,18], '#aa9283',faceX);
   q(head-7,[6,10,14,16,17,17], '#ead7ac',faceX-1);b('#f8e6bf',-5+faceX,head-6,9,2);
   b('#a47670',-8+faceX,head+1,19,2);b('#906057',-7,head+6,3,7);
   q(shirt+6,[7,9,11,12,12,13,13,14,14,14,13,12], '#e0cfac',side?2:0);
   b('#bc9c88',-6,shirt+14,11,2);b('#eadbb6',-4,shirt+11,7,2);
   b('#ad7855',6,-16,8,5);b('#d5a46f',7,-17,5,3);b('#edc487',8,-18,4,2);
 } else if(id==='dario'){
   q(head-4,[5,9,14,16,17,17,17], c.hair[0],faceX);q(head-3,[5,9,13,14,15,15],c.hair[1],faceX-1);
   b(c.hair[2],-5+faceX,head-1,8,2);
   if(front){b(c.hair[1],side?2:-5,head+11,side?6:11,3);b(c.hair[2],side?3:-4,head+12,3,1);}
   b('#926f58',-6,shirt+4,2,11);b('#a98863',5,shirt+4,2,10);b('#7f6858',-7,shirt+8,15,8);b('#ac8663',-5,shirt+8,12,5);
   b('#d5b38a',-3,shirt+11,7,2);b('#776a6d',8,-18,5,4);b('#acaaa0',8,-19,6,2);b('#673f49',-2,shirt+2,3,2);
 } else {
   q(head-5,[4,10,14,16,17,18,18], '#835752',faceX);q(head-5,[3,8,13,14,15], '#b57258',faceX-1);
   b('#e19865',-4+faceX,head-4,8,2);b('#764f5b',-8+faceX,head+1,18,2);
   if(front){b(c.hair[1],side?3:-5,head+11,side?5:11,2);b(c.hair[2],side?4:-4,head+11,3);}
   b('#acb2a1',-7,shirt+4,13,2);b('#a48763',-2,shirt+10,1,6);b('#d0ad73',-3,shirt+9,3,2);
   q(-20+rest,[4,8,10,8,6,5,4],'#b09469',side?9:7);q(-19+rest,[5,6,4,1,0,2],'#695e55',side?9:7);b('#cab488',side?7:5,-16+rest,4);
 }
}
const draw={vera,nil,maia,elio,
 alba:(a,dir,d,rest,blink)=>dailyNeighbor(a,'alba',dir,d,rest,blink),
 bruna:(a,dir,d,rest,blink)=>dailyNeighbor(a,'bruna',dir,d,rest,blink),
 irene:(a,dir,d,rest,blink)=>dailyNeighbor(a,'irene',dir,d,rest,blink),
 dario:(a,dir,d,rest,blink)=>dailyNeighbor(a,'dario',dir,d,rest,blink),
 simon:(a,dir,d,rest,blink)=>dailyNeighbor(a,'simon',dir,d,rest,blink)
};

const memo=new Map();
function canvas(){
 if(typeof OffscreenCanvas!=='undefined')return new OffscreenCanvas(48,60);
 if(typeof document!=='undefined'){const c=document.createElement('canvas');c.width=48;c.height=60;return c;}
 return null;
}
export function drawNeighbor(g,x,y,o={}){
 const name=o.style;if(!Object.hasOwn(draw,name))return false;
 const d=['up','down','right','left'].includes(o.dir)?o.dir:'down';
 const dir=d==='left'?'right':d,flip=d==='left'?-1:1;
 // Eight idle phases, body breathes but shoes never leave the anchored contact.
 const time=Number.isFinite(o.time)&&o.time>0?o.time:0;
 const frame=time?Math.floor(time/250)%8:0, rise=frame===3||frame===4?-1:0;
 const blink=frame===7,rest=frame===3||frame===4?1:0;
 const fx=Math.round(x+16),fy=Math.round(y+29);
 const key=name+'/'+d+'/'+frame;
 if(!memo.has(key)){
   const cv=canvas();
   if(cv){const check=cv.getContext('2d');if(check){draw[name](p(check,24,55,flip),dir,rise,rest,blink);memo.set(key,cv);}}
 }
 const img=memo.get(key);
 if(img&&typeof g.drawImage==='function')g.drawImage(img,fx-24,fy-55);
 else draw[name](p(g,fx,fy,flip),dir,rise,rest,blink);
 return true;
}
