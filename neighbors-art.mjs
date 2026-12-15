/* Native half-world-pixel villagers for Alisio. Hand-painted rows; feet at x+16,y+29. */
import {CHARACTER_DENSITY as D} from './hero-art.mjs';
const actor={
  vera:{head:-49,shoulder:-35,width:8.5,hip:7.5,leg:'skirt',skin:['#a66e60','#d89177','#efba96'],hair:['#654756','#845465','#bc7b81'],coat:['#8e6e5d','#c69c76','#eccc95'],lower:['#4b675f','#708c77','#9bb394'],shoe:['#675354','#98765f']},
  nil:{head:-52,shoulder:-37,width:8.9,hip:7,leg:'pants',skin:['#aa7162','#d59877','#f0b78c'],hair:['#596063','#807160','#ae9674'],coat:['#4b6b66','#6c8a83','#a4bcaa'],lower:['#435969','#627d82','#86a0a4'],shoe:['#4c5562','#79877f']},
  maia:{head:-51,shoulder:-36,width:10,hip:8.5,leg:'pants',skin:['#916258','#bc806c','#dfa487'],hair:['#53434e','#734f54','#a16e72'],coat:['#705659','#a07363','#c99172'],lower:['#505367','#727080','#949096'],shoe:['#5c4d58','#976b65']},
  elio:{head:-50,shoulder:-35,width:8.1,hip:6.4,leg:'pants',skin:['#986b63','#c39179','#e6b18f'],hair:['#565761','#7b7784','#aaa2a7'],coat:['#60546b','#816d85','#a18ca3'],lower:['#656178','#857d90','#a9a197'],shoe:['#5a4f5c','#86736a']},
  alba:{head:-50,shoulder:-34,width:9.1,hip:8.3,leg:'skirt',skin:['#946e5c','#c89c78','#e6bc8e'],hair:['#706d6d','#a29a8c','#d5c6aa'],coat:['#845a66','#a97378','#c78e85'],lower:['#43635d','#588474','#8fab8a'],shoe:['#54505a','#9b7866']},
  bruna:{head:-51,shoulder:-36,width:9.8,hip:8.4,leg:'pants',skin:['#90675a','#c59576','#eebc91'],hair:['#604f4e','#8b6555','#bf8f63'],coat:['#9a8059','#c9a775','#e8c99a'],lower:['#586758','#768673','#a0a982'],shoe:['#6c5447','#9d785e']},
  irene:{head:-49,shoulder:-34,width:8.8,hip:8.1,leg:'skirt',skin:['#996b5c','#d0997a','#f0be94'],hair:['#6f525b','#956662','#bf8875'],coat:['#936d68','#b98878','#dfae88'],lower:['#516276','#6f8191','#a2aca6'],shoe:['#665457','#95756a']},
  dario:{head:-51,shoulder:-36,width:9.4,hip:7.7,leg:'pants',skin:['#845e59','#b8886e','#e3ad83'],hair:['#514654','#6c5964','#9b7e7d'],coat:['#5e6a57','#788670','#a3ac82'],lower:['#655963','#887369','#ab9078'],shoe:['#62514d','#8e6c58']},
  simon:{head:-52,shoulder:-37,width:9.6,hip:7.7,leg:'pants',skin:['#865c55','#bd8664','#e7a783'],hair:['#505462','#6d727a','#a29c8d'],coat:['#465f75','#5e8491','#8ba9a4'],lower:['#4a586d','#69788a','#9ba5a2'],shoe:['#574d58','#837068']},
};
const wave=[0,0,-.5,-1,-1,-.5,0,0], hands=[0,.5,1.5,1.5,.75,0,-.5,0];
const mood={
 vera:[0,1.5,1,1.5,0,0,1,0],nil:[0,-.5,-.5,0,2,1.5,1,0],
 maia:[0,-1,-1,0,0,1.5,0,0],elio:[0,-.5,0,.5,1,1.5,0,0],
 alba:[0,1,.5,1,0,-.5,0,0],bruna:[0,0,1.5,1.5,1.5,1,0,0],
 irene:[0,.5,.5,1.5,0,-.5,0,0],dario:[0,-1,.5,1.5,1,.5,0,0],
 simon:[0,-1,-1,0,1,1,.5,0],
};
function brush(g,x,y,flip){
 const pix=n=>Math.round(n*D)/D;
 const b=(c,a,v,w=1,h=1)=>{if(w<=0||h<=0)return;g.fillStyle=c;g.fillRect(pix(x+(flip===1?a:.5-a-w)),pix(y+v),pix(w),pix(h));};
 const row=(v,draw,c,cx=0)=>draw.forEach((w,i)=>b(c,cx-w/2,v+i,w));
 const line=(c,a,v,u,z,w=.5)=>{
  const n=Math.max(Math.abs(a-u),Math.abs(v-z),1)*D;
  for(let i=0;i<=Math.ceil(n);i++){const t=Math.min(1,i/n);b(c,a+(u-a)*t,v+(z-v)*t,w,w);}
 };
 const disc=(c,a,v,rx,ry)=>{for(let i=-ry;i<=ry;i+=.5){const x=Math.floor(rx*Math.sqrt(Math.max(0,1-(i/(ry+.24))**2))*2)/2;b(c,a-x,v+i,2*x+.5,.5);}};
 return {b,row,line,disc};
}
function shoes(p,c,side){
 const {b,row}=p;
 for(const x of side?[-3,3.5]:[-4.5,4.5]){
   row(-5,[4.5,5.5,6.5,7,6.5],c.shoe[0],x);
   b(c.shoe[1],x-2.5,-4,4,1);b(c.shoe[1],x-1.5,-3,3.5,.5);
   b('#a38874',x-2,-3.5,1.5,.5);
   b('#796161',x-2,-.5,5.5,.5);
 }
}
function lower(p,c,side,frame){
 const {b,row,line}=p;
 shoes(p,c,side);
 if(c.leg==='skirt'){
   const k=c.hip-7.5;
   row(-24,[10,11,11,11,12,12,12],c.lower[0]);row(-24,[9,10,10,10,11,11,11],c.lower[1],-.5);
   row(-18,[11,12,13,14,14.5,15,16+k,16.5+k,17+k,17.5+k,18+k,19+k,18+k],c.lower[0]);
   row(-18,[9.5,11,12,13,13.5,14,14.5+k,15.5+k,16+k,16.5+k,17+k,18+k],c.lower[1],-.5);
   line(c.lower[2],-4,-16,-6.5-midi(frame),-7,1);
   line(c.lower[2],1,-17,2.5,-8,.5);
   b(c.lower[2],-6,-7.5,9,.5);b(c.lower[0],-2,-11,1.5,4);
 }else{
   row(-24,[12,13,14,14,14,14,14,14],c.lower[0]);row(-24,[11,12,13,13,13,13,13,13],c.lower[1],-.5);
   for(const x of side?[-3,3.5]:[-4.3,4.4]){
    row(-17,[7,7,7,7,6.5,6,6,6,5.5,5.5,5,5,5],c.lower[0],x);
    row(-16,[6,6,6,5.5,5,5,5,4.5,4.5,4,4],c.lower[1],x-.5);
    b(c.lower[2],x-1.4,-12,1,5);b(c.lower[2],x-.5,-7,2,.5);
   }
 }
}
const midi=n=>n===3||n===4?.5:0;
function arm(p,c,sgn,y,frame,far=false,width=8,raise=0){
 const {b,row,line}=p, dr=hands[frame]??0;
 const x=sgn*(width+(far?.6:.1)),af=far?-.5:0;
 const e=y+4+(far?dr*.28:-dr*.28),h=e+3.5-raise;
 const xc=x+(sgn<0?-.2:0);
 line(c.coat[0],xc-sgn*1.6,y-2,xc+sgn*.6,e,3.5+af);
 line(c.coat[1],xc-sgn*1.45,y-1.5,xc+sgn*.3,e-1,2+af);
 b(c.coat[2],xc+sgn*.25,e-1.5,1.5,.5);
 line(c.skin[0],xc+sgn*.6,e,xc-sgn*.2,h,2.5+af);
 line(c.skin[1],xc+.1,e+.5,xc-.5,h-.25,1.5+af);
 b(c.skin[2],xc-.5,h-.5,1.5,.5);
 b(c.skin[0],xc-.5,h+.5,2,.5);b(c.skin[1],xc-.75,h,2,.5);return [xc,h];
}
function torso(p,c,id,dir,dy,frame){
 const {b,row,line}=p,side=dir==='right',y=c.shoulder+dy,w=c.width,F=side?-1:0;
 arm(p,c,-1,y+3,frame,true,w,side?0:1);
 row(y,[w+1,w+5,w*2-1,w*2,w*2,w*2-.5,w*2-.6,w*2-1,w*2-1.6,w*2-2,w*2-2.8,w*2-3,w*2-2.5,w*2-2,w*2-1.5],c.coat[0],F);
 row(y+.5,[w,w+4,w*2-3,w*2-2,w*2-2,w*2-2.5,w*2-3,w*2-3.5,w*2-4,w*2-4,w*2-4,w*2-4.5,w*2-4,w*2-3.5],c.coat[1],F-.5);
 line(c.coat[2],F-6,y+3,F-6.5,y+7,1.5);b(c.coat[2],F-6,y+3,2,.5);
 line(c.coat[0],F+4,y+6,F+4,y+12,.5);
 b(c.coat[2],F-5,y+11,3.5,.5);b(c.coat[0],F+4,y+13,3,.5);
 arm(p,c,1,y+3,frame,false,w,dir==='up'?.5:1);
 return {y,side,F,front:dir!=='up'};
}
function outfit(p,id,c,info,frame){
 const {b,row,line,disc}=p,{y,side,F,front}=info;
 const hand=mood[id][frame]??0,wx=(side?7:5),h=y+12+hand*.55;
 if(id==='vera'){
  // Sage apron with seed pockets, hands cupping a paper packet.
  if(front){
   line('#9a836c',-4+F,y+1,-2+F,y+9,1.5);line('#b69c7d',5+F,y+1,4+F,y+9,1.5);
   row(y+7,[8,9,10,11,12,12,12,11,10],'#7e977f',F+1);
   row(y+7,[7,8,9,10,11,11,10,9],'#a0b58a',F+1);
   b('#668673',F+2,y+12,4,3);b('#c6bc82',F+2,y+12,3,.5);
  }else{
   line('#9e8065',-6,y+2,3,y+10,1.5);line('#8f7562',5,y+2,-3,y+10,1.5);
   row(y+8,[6,9,9,8,8,7],'#9c7f64',0);b('#bea076',-3,y+9,5,2);
  }
  disc('#8f7057',wx+2,h+.5,4,2.4);b('#c5a36d',wx-.5,h-1,5,2);
  b('#d5b078',wx,h-3,3,3);b('#e1c08d',wx,h-3,2,.5);
  line('#6c8c66',wx+3,h,wx+5,h-3,.5);b('#a3b87c',wx+4,h-3,2,1.5);
 }else if(id==='nil'){
  // Cream Breton yarn broken at the shoulder and by a coral neckerchief.
  for(const z of [y+4,y+7.5,y+11]){b('#b9beaa',F-6.5,z,12.5,1.5);b('#d2c8a9',F-6.5,z,5,.5);}
  if(front){
    row(y+.5,[10,8,6,5,4,3],'#a76561',F+(side?2:0));b('#cf8e76',F-3,y+1,6,.5);
    b('#b97065',F+1,y+4,2,2);
  }else {row(y+3,[6,9,10,10,9,8,6],'#9c8b6c',0);for(let i=0;i<3;i++)b('#736b5b',-4,y+4+i*2,8,.5);}
  line('#87664e',11.5,h-1,14.5,c.head+2+hand*.5,1);
  line('#c5a277',11,h-1,14,c.head+2+hand*.5,.5);
  if(front){line('#b5bdac',15,c.head+3,16,c.head+14,.5);b('#b4746e',15.5,c.head+14,1.5,2);}
  disc('#715b4f',-8,h+2,3.8,2.5);b('#a59478',-10,h+1,4,1);
 }else if(id==='maia'){
  // A leather smith's harness, reinforced seams, hammer in her belt.
  for(const x of [-7,6]){b('#76534f',x+F,y+1,2.5,13);b('#c99874',x+.5+F,y+1,1,7);}
  if(front){
    row(y+6,[8,10,11,12,13,14,14,14,14,13,12,12,11],'#775951',F+1);
    row(y+6,[7,9,10,11,12,13,13,12,12,11,11,10],'#a57764',F+.5);
    line('#d0a079',F-4,y+7,F-5,y+13,1);b('#d3a27c',F-4,y+12,8,1);
    b('#805c54',F+1,y+11,3,2);b('#ae977a',F-4,y+9,2,1.5);
  } else{line('#8d7059',-5,y+4,5,y+12,1);line('#c39471',5,y+4,-5,y+12,1);}
  b('#665150',-8,y+12,16,2);b('#c1a17d',-1,y+12,2.5,1.5);
  line('#8b6956',9,h,11,h+7,1.5);line('#c09470',8.5,h,10.5,h+5,.5);
  b('#596872',7,h-1,6,3);b('#9ea39a',7,h-1,6,1);b('#d4c398',8,h-1,2,.5);
 }else if(id==='elio'){
  // Plum vest, plain linen lapels and bound terracotta ledger.
  if(front){row(y+.5,[7,8,7,5,4,3,2],'#dac1aa',F);b('#677e79',F,y+4,1.5,5);b('#b69c7d',F+1,y+8,1.5,1);}
  else{b('#926d80',-5,y+3,11,2);line('#a58074',-5,y+4,5,y+11,1);}
  const x=front?wx:8;
  b('#604c5b',x-1,h-2,7,8);b('#956f79',x,h-2,5.5,7);
  b('#ccaf8a',x,h-.5,1.5,4.5);b('#b58d83',x+1,h-1,3.5,.5);
  b('#d3ac75',x+2,h+.5,2,1.5);
 }else if(id==='alba'){
  // A shawl and the smallest terracotta planter, freshly pinched herbs.
  row(y+.5,[15,16,14,12,10,8],'#b37f7e',F);
  row(y+.5,[14,15,12,10,8],'#c38d86',F-.5);
  for(const x of [-5,-2,2,5]){b('#e7a690',F+x,y+2+Math.abs(x)*.25,.5,1.5);}
  if(front){
    disc('#a06a59',wx+1,h,3.5,3);b('#cd8b6b',wx-1,h-2,5.5,4);b('#e4ad85',wx-2,h-2,6.5,1.5);
    line('#6d8971',wx,h-2,wx-2,h-8,.5);line('#879363',wx+1,h-2,wx+4,h-7,.5);
    b('#a3ad76',wx-3,h-8,2,1.5);b('#d99e91',wx+3,h-8,2.5,1.5);
  }else{
   line('#ac8a72',-4,y+3,5,y+12,1.5);disc('#a57465',5,h,3.5,3);b('#c29172',3,h-2,3,3);
  }
 }else if(id==='bruna'){
  // Quilted beekeeping jacket, honey jar and linen cuff guards.
  for(const x of [-6,-2,2,6])line('#b2956a',F+x,y+2,F+x,y+12,.5);
  b('#e9c999',F-6,y+9,12,1.5);b('#a88361',F-6,y+10,12,.5);
  disc('#8e704f',wx+2,h+1,3.5,3.5);disc('#c19764',wx+1.5,h,2.5,2.5);
  b('#e0b576',wx-.5,h-2,4.5,1);b('#857456',wx-1,h-3,5.5,1.5);
  b('#f0d7a2',wx+.5,h,2.5,1.5);b('#dbb676',wx-1,h+.5,.5,2);
 }else if(id==='irene'){
  if(front){
   line('#ddc6a9',F-5,y+1,F-3,y+8,1.5);line('#dfccae',F+5,y+1,F+3,y+8,1.5);
   row(y+5,[7,9,10,10,11,12,12,12,12,11,10,9],'#c7ae98',F);
   row(y+5,[6,8,9,9,10,11,11,11,11,10,9],'#e1cfad',F-.5);
   line('#f4dec2',F-3,y+8,F-4,y+14,1);
  }else {line('#d6bea6',-5,y+2,5,y+10,1.5);line('#ccac98',6,y+3,-5,y+11,1);b('#ead2b7',-2,y+11,4,2);}
  disc('#a46b55',wx+2,h,4.5,2.5);disc('#d39e75',wx+1,h-.5,3.8,1.8);
  line('#edd19a',wx-.5,h-1.6,wx+1.8,h+.5,.5);line('#edd19a',wx+2,h-1.6,wx+3.5,h+.3,.5);
 }else if(id==='dario'){
  for(const x of [-6,5]){b('#9f7a5f',x+F,y+1,2,13);b('#c49a71',x+.5+F,y+1,.5,7);}
  if(front){
   row(y+7,[8,10,12,14,14,13,13,12],'#8c6b5b',F);
   row(y+7,[7,9,11,12,12,11,11],'#b48e70',F-.5);
   b('#d2b18a',F-4,y+11,7,1.5);b('#a1715f',F+2,y+11,3,3);
  }else{line('#a28060',-5,y+2,5,y+10,1.5);line('#b49266',4,y+2,-5,y+10,1);}
  b('#696777',wx+1,h-3,2,8);b('#929a96',wx+1,h-3,1,6);
  b('#78574f',wx+1,h+3,5,2);b('#ba9870',wx+2,h+3,4,1);
 }else{
  b('#94aea9',F-7,y+4,13,1.5);b('#b3c1a8',F-5,y+4,7,.5);
  b('#6d8992',F-4,y+8,4,3);b('#a5a890',F+3,y+7,2,2);
  b('#a08267',F-2,y+9,1,6);b('#d2ad71',F-3,y+9,2,1);
  disc('#806b59',wx+2,h,4.2,3.5);disc('#bb9c78',wx+2,h-.3,3.5,2.7);
  disc('#77695a',wx+2,h-.3,2.1,1.5);disc('#c5a888',wx+2,h-.2,1.5,.6);
  line('#b89b78',wx+4,h+1,wx+6,h+5,1);
 }
}
function skull(p,c,id,dir,d,frame){
 const {b,row,line,disc}=p,side=dir==='right',front=dir!=='up',q=side?2:0,
 y=c.head+d,w=id==='maia'||id==='alba'?16.5:id==='nil'||id==='dario'?15.5:16;
 const [cd,cm,ch]=c.hair,[sd,sm,sh]=c.skin;
 row(y,[w-7,w-4,w-2,w-.5,w,w,w,w,w,w-.5,w-1,w-2,w-3,w-4,w-7],cd,q);
 if(front){
   row(y+2,[w-7,w-5,w-3,w-2,w-2,w-2,w-3,w-3,w-4,w-5,w-7,w-9],sd,q+.5);
   row(y+3,[w-8,w-5,w-4,w-4,w-4,w-4,w-5,w-6,w-8,w-9],sm,q-.25);
   b(sh,q-4,y+5,6.5,1.5);b(sh,q-5,y+7,2.5,1);b(sh,q-3.5,y+7.5,2,.5);
   if(side){b(sm,q+6,y+7.5,2,2);b(sh,q+6.5,y+7.5,1,.5);b(sd,q+5.5,y+10.5,2,.5);}
   else{b(sm,q-6.5,y+8.5,1.5,2);b(sd,q-1,y+10,1.5,1);}
   const show=frame===7?.5:1.75;
   for(const a of side?[q+2.5]:[-4,3]){
     b('#4f4855',a,y+7.5,1.5,show);if(show>1)b('#d1bd9f',a,y+8,.5,.5);
   }
   b('#bc8075',side?q+3.5:q-4.5,y+10,2,.5);
   b('#a46e68',side?q+5.5:-.75,y+12,1.5,.5);
 }else{
   row(y+1,[w-7,w-5,w-3,w-2,w-2,w-2,w-2,w-3,w-3,w-4,w-5,w-7],cm,q);
   line(ch,-4,y+3,-2,y+7,1);line(ch,-1,y+2,1.5,y+5,.75);
   b(cd,-5,y+10,9,3);b(cm,-4,y+10,7,1.5);b(sd,-2.5,y+13,5,1.5);
 }
 const blush='#dda494',flower='#df948f',gold='#deaf7f',teal='#647a68';
 if(id==='vera'){
  // Rounded aubergine bob, plant clip on the visible temple.
  row(y-2,[8,12,15,16.5,17,17,16.5],cd,q-.5);
  row(y-1.5,[7.5,11,14,15,15,14,12],cm,q-1);
  line(ch,q-6,y+1,q-2,y+3,.75);line(ch,q-3,y+.5,q+1,y+2,.5);
  b(cm,q-8,y+5.5,3.5,7.5);b(cd,q+5.5,y+4.5,3,8.5);b(cm,q+6,y+3.5,2.5,7);
  b(teal,q-6.5,y+2.5,4,2);disc(flower,q-7,y+2.5,2.3,1.4);b(blush,q-7.5,y+1.5,1.5,.5);
 }else if(id==='nil'){
  // Olive salt-faded cap, two different sides of its cloth brim.
  row(y-4,[5,9,12,14,15,16,16,16,18], '#566b61',q);
  row(y-3.5,[4.5,8,11,13,14,15,15,14], '#7a8a74',q-.5);
  line('#aeab89',q-5,y-2.5,q+1,y-2.5,1);
  b('#a69b7a',q-7.5,y+1.5,15,1);b('#52665f',q-8.5,y+3.5,17,1.5);
  b('#a5a58b',q-7,y+3.5,10,.5);
  if(front){b(cm,q+(side?1:-5),y+11.5,side?5.5:11,1.75);b(ch,q-3.5,y+11.5,3,.5);}
 }else if(id==='maia'){
  row(y-3,[6,10,13,16,17,17,16,15],cd,q);
  row(y-2.5,[5.5,9,12,14,15,15,14],cm,q-.5);line(ch,q-4.5,y,q,y-1.5,1);
  b('#795954',q-8,y+2,16,2.25);b('#a87c65',q-3.5,y+2,10,1);
  if(front)for(const u of side?[q+1]:[-5,2]){
    disc('#685556',u+2,y+1.5,2.75,2.25);disc('#b7976c',u+2,y+1.5,2,1.5);
    b('#b5bdad',u+.7,y+1,2.5,1.5);b('#d9c39c',u+.75,y+1,1,.5);
  }
  for(const u of side?[-7.5]:[-8,7]){
   line(cd,u,y+6.5,u+.3,y+15,2.5);line(cm,u+.4,y+7,u+.5,y+14,1.75);
   b(ch,u+.2,y+9.5,1.5,.5);b(ch,u+.5,y+12,1.5,.5);b(gold,u+.25,y+14.5,1.75,1);
  }
 }else if(id==='elio'){
  row(y-2,[7,11,14,16,16.5,16.5,15,14],cd,q);row(y-1.5,[7,11,13,15,15,14,13],cm,q-.5);
  for(const [u,v] of [[-5,0],[-1,-1],[3,0],[6,2],[-6,4]])b(ch,q+u,y+v,2,.75);
  if(front){
   for(const u of side?[q+1.2]:[-5,2]){b('#5b5266',u,y+7.1,4,2.5);b('#aeb6a1',u+.5,y+7.6,3,1.5);b('#746779',u+1.5,y+7.6,1,1.5);}
   if(!side)b('#745f6e',-1.5,y+8,3.5,.5);
  }
 }else if(id==='alba'){
  disc(cd,q-3,y-2.5,4,3);disc(cm,q-3.7,y-2.75,3.25,2.5);line(ch,q-6,y-3,q-3,y-4,.75);
  row(y-1.5,[8,11,14,16,17,16,15],cd,q);row(y-.5,[7,10,14,15,15,14],cm,q-.5);
  line(ch,q-6.5,y+1,q-1,y+2.5,1.25);b(ch,q+2,y+1,2.75,.75);b(cm,q-7.5,y+5.5,2.5,6);
  if(front){b('#bb7c80',q-5.5,y+10,1.5,1);b(gold,q-6,y+11,1,1.5);}
 }else if(id==='bruna'){
  // Fine veil kept open across the eyes at 2×, with a bright line of catchlight.
  row(y-5,[6,10,13,15,16,17,18,19,19], '#977953',q);row(y-4.5,[5.5,9,12,14,15,16,17,17], '#c8a576',q-.6);
  line('#ecd3a0',q-5,y-3,q+2,y-2.5,1.5);
  b('#6d7869',q-9,y+2,18.5,1.5);b('#e1cb9b',q-8.5,y+3,17.5,1);
  if(front){
   line('#ad9b7c',q-8,y+4,q-7,y+11,.5);line('#b9a98e',q+8.5,y+4,q+7.5,y+11,.5);
   for(const u of [-6.5,-4,-1.5,1,3.5,6])line('#c9b797',q+u,y+4,q+u*.88,y+10,.5);
   b('#e2c6a0',q-5,y+11,11,.5);
  }
 }else if(id==='irene'){
  row(y-4,[7,10,13,17,18,18,18,17],'#9c887e',q);
  row(y-3.5,[6,9,12,16,17,17,16,16],'#dec9aa',q-.65);
  line('#f5e1ba',q-5,y-2,q+2,y-2,1.5);line('#ead6b4',q-5,y+1,q-2,y-1.5,1);
  b('#a47775',q-8,y+2.5,16.5,1.5);b('#ce9e8c',q-7,y+3,11,.5);
  b(cm,q-8,y+6,3,6);b(cd,q+6,y+6,2.5,6);b(ch,q-7.5,y+7,1,3.5);
 }else if(id==='dario'){
  row(y-3,[5,9,13,15,17,17,16.5],cd,q);
  row(y-2,[5,9,12,14,15,15,13],cm,q-.5);line(ch,q-5.5,y+1,q-1,y-1,1.25);
  line(ch,q-4,y+2,q+1,y+.5,.75);line(cm,q+4,y-.5,q+7,y+4,1.25);
  if(front){row(y+10.5,[side?7:10,side?7:10,side?6:9,side?5:6],cd,q+(side?2:0));b(ch,q-4,y+11.5,2,.5);b(cm,q-2.5,y+12.5,5,1);}
 }else{
   row(y-3.5,[5,9,13,16,17,17.5,18], '#78565a',q);
   row(y-3,[4.5,8.5,12,15,16,16.5,16], '#a66b5d',q-.5);
   line('#cf9975',q-4.5,y-2,q+2,y-1.5,1);b('#6e5561',q-8.5,y+2.5,17.5,1.5);
   b('#c5876a',q-7,y+2,8,.5);
   if(front){b(cm,q+(side?1.5:-4.5),y+11.5,side?5:9,1.5);b(ch,q-3.5,y+11.5,2,.5);}
 }
}
const memo=new Map(),W=52,H=68,OX=26,OY=62;
function canvas(){
 if(typeof OffscreenCanvas!=='undefined')return new OffscreenCanvas(W*D,H*D);
 if(typeof document!=='undefined'){const c=document.createElement('canvas');c.width=W*D;c.height=H*D;return c;}
 return null;
}
export function paintNeighbor(g,name,x,y,dir,frame){
 const c=actor[name],d=wave[frame],flip=dir==='left'?-1:1,view=dir==='left'?'right':dir,side=view==='right';
 const p=brush(g,x,y,flip);
 lower(p,c,side,frame);
 const info=torso(p,c,name,view,d,frame);
 outfit(p,name,c,info,frame);
 skull(p,c,name,view,d,frame);
}
export function drawNeighbor(g,x,y,o={}){
 const name=o.style;if(!Object.hasOwn(actor,name))return false;
 const dir=['up','down','right','left'].includes(o.dir)?o.dir:'down';
 const time=Number.isFinite(o.time)&&o.time>0?o.time:0,frame=time?Math.floor(time/250)%8:0;
 const fx=Math.round(x+16),fy=Math.round(y+29);
 const key=name+'/'+dir+'/'+frame;
 if(!memo.has(key)){
   const cv=canvas(),check=cv?.getContext('2d');
   if(check){check.setTransform(D,0,0,D,OX*D,OY*D);paintNeighbor(check,name,0,0,dir,frame);memo.set(key,cv);}
 }
 const img=memo.get(key);
 if(img&&typeof g.drawImage==='function')g.drawImage(img,fx-OX,fy-OY,W,H);
 else paintNeighbor(g,name,fx,fy,dir,frame);
 return true;
}
