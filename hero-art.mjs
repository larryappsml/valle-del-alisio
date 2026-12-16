/* Alisio characters redrawn on a native 16×32 sprite grid.
 * Coordinates entering this module are original logical world units eight
 * sectors wide; one art texel is two world units, never scaled artwork.
 */
import {anchors} from './anchors.mjs';
export const CHARACTER_DENSITY=.5;
export const CHARACTER_PIXEL=2;
const clips=new Map(),W=58,H=55,OX=29,OY=40;
const colors={
 ink:'#413f51',depth:'#4e4b59',skin:['#a26761','#d89479','#f3bc8e'],teal:['#235f66','#3a9085','#76bba0'],
 denim:['#405269','#577188','#7b8e93'],hat:['#97634a','#dfa65e','#f6cf80'],hair:['#65474d','#8a514e','#b2705c'],
 boot:['#534755','#876052','#b18467'],canvas:['#91634d','#ba8f60','#dfb67c'],
 red:['#925563','#c96d64','#eca180'],gold:'#f0cb8a',
 steel:['#4c6879','#769399','#c0c6a9'],shaft:['#755848','#b18761','#dcb681']
};
export function heroPose(key){
 const m=/^player(down|up|left|right)(idle|walk|run|hoe|clear|pickaxe|sword|plant|harvest|water|fish)(\d+)$/.exec(key);
 if(!m)return null;
 const n=+m[3],when=m[2]==='idle'?8:16;
 if(n>=when)return null;
 return {dir:m[1],action:m[2],n,when,anchor:anchors[key]||null};
}
/* Draw integer pixels just once; b returns an exact native texel. */
export function actorBrush(g,ox=0,oy=0,step=1,flip=false){
 const b=(c,x,y,w=1,h=1)=>{x=Math.round(x);y=Math.round(y);w=Math.round(w);h=Math.round(h);if(w<=0||h<=0)return;g.fillStyle=c;g.fillRect(ox+(flip?-x-w+1:x)*step,oy+y*step,w*step,h*step);};
 const rows=(c,x,y,shape)=>{shape.forEach((v,i)=>{if(v)b(c,x-Math.floor(v/2),y+i,v);});};
 const line=(c,x,y,u,v,r=1)=>{
  const n=Math.max(Math.abs(Math.round(u)-Math.round(x)),Math.abs(Math.round(v)-Math.round(y)),1);
  for(let i=0;i<=n;i++)b(c,x+(u-x)*i/n,y+(v-y)*i/n,r,r);
 };
 const tex=(x,y,s,keys)=>{for(let j=0;j<s.length;j++)for(let i=0;i<s[j].length;i++){const c=keys[s[j][i]];if(c)b(c,x+i,y+j);}};
 return {b,rows,line,tex};
}
const silhouette={
 // Native body exposures: y lift, lean and hand shift, sixteen per motion.
 idle:[[0,0,0,-1,-1,0,0,0],[0,0,0,0,0,0,0,0],[0,0,0,-1,-1,0,0,0]],
 walk:[[0,1,1,0,-1,-1,-1,0,0,1,1,0,-1,-1,-1,0],[1,1,0,0,0,0,0,1,1,1,0,0,0,0,0,1],[0,1,1,1,0,0,-1,-1,0,-1,-1,-1,0,0,1,1]],
 run:[[-1,-1,-2,-2,-3,-2,-2,-1,-1,-1,-2,-2,-3,-2,-2,-1],[1,1,1,2,2,2,1,1,1,1,1,2,2,2,1,1],[0,1,2,3,3,3,2,1,0,-1,-2,-3,-3,-3,-2,-1]],
 hoe:[[0,0,-1,-1,-2,-2,-1,-1,1,2,2,1,1,0,0,0],[0,0,0,-1,-1,-1,-1,0,1,2,2,1,1,1,0,0],[0,0,1,1,2,3,2,1,0,-1,-1,-1,0,0,0,0]],
 clear:[[0,0,-1,-1,-2,-2,-2,-1,1,2,2,1,1,0,0,0],[0,0,-1,-1,-1,-1,-1,0,0,2,2,1,1,0,0,0],[0,1,1,1,2,2,2,1,0,-1,-2,-2,-1,0,0,0]],
 pickaxe:[[0,-1,-1,-2,-2,-3,-2,-1,1,2,2,2,1,0,0,0],[0,0,0,-1,-1,-2,-1,-1,0,1,2,2,1,1,0,0],[0,1,1,2,3,3,2,2,0,-1,-2,-2,-1,-1,0,0]],
 water:[[0,0,0,0,0,1,1,1,1,2,2,1,1,1,0,0],[0,0,0,0,0,1,1,1,1,1,1,1,1,0,0,0],[0,0,0,0,1,1,1,1,1,0,0,0,0,0,0,0]],
 plant:[[0,0,1,1,2,3,4,4,4,4,4,3,2,1,1,0],[0,0,0,0,1,1,2,2,2,2,1,1,1,1,0,0],[0,0,0,0,1,1,1,1,1,0,0,0,0,0,0,0]],
 harvest:[[0,0,1,1,2,3,4,4,4,4,3,3,2,1,1,0],[0,0,0,0,1,1,2,2,2,1,1,1,0,0,0,0],[0,0,0,1,1,1,1,1,1,1,0,0,-1,0,0,0]],
 sword:[[0,0,0,-1,-1,-1,-1,0,1,1,1,0,0,0,0,0],[0,0,0,-1,-1,-1,-1,0,1,2,1,1,0,0,0,0],[0,1,1,2,2,2,2,1,0,-1,-2,-2,-1,0,0,0]],
 fish:[[0,0,-1,-1,-1,-2,-1,-1,0,1,1,1,0,0,0,0],[0,0,0,-1,-1,-1,-1,0,0,1,1,1,1,0,0,0],[0,0,1,1,1,2,2,2,1,0,0,-1,-1,-1,0,0]],
};
/* A full gait cycle is 32 logical px for walking, 48 for running.
 * Each stance moves back by that exact per-exposure distance relative to the
 * travelling pelvis. The planted sole therefore stays in world space.
 * Swing is authored separately (toe-off, knee rise, low heel reach). */
const gait={
 walk:{stance:8,load:4,speed:1,air:[[-4,1],[-4,2],[-3,3],[-1,4],[1,4],[3,3],[4,2],[5,1]],
  knee:[-1,-1,0,1,1,1,1,1,2,3,4,4,4,3,2,1],arm:[-3,-3,-2,-1,0,1,2,3,3,3,2,1,0,-1,-2,-3]},
 run:{stance:6,load:5,speed:1.5,air:[[-4,1],[-5,2],[-5,4],[-4,6],[-1,7],[2,7],[4,6],[5,4],[6,2],[6,1]],
  knee:[0,1,1,2,2,3,3,4,5,6,6,6,5,5,3,2],arm:[-4,-4,-3,-2,0,2,3,4,4,4,3,2,0,-2,-3,-4]}
};
const C=colors;
export function heroGaitFrame(action,phase,dir='right'){
 const data=gait[action];if(!data)return null;
 const n=((Math.trunc(phase)%16)+16)%16,side=dir==='right'||dir==='left';
 return [-1,1].map(sideOfBody=>{
  const i=(n+(sideOfBody<0?8:0))%16,planted=i<data.stance;
  const [advance,lift]=planted?[data.load-i*data.speed,0]:data.air[i-data.stance];
  const lean=data.knee[i],arm=data.arm[i],sole=planted?(i===0?'heel':i===data.stance-1?'push':'flat'):i===data.stance?'toe':'air';
  return {sideOfBody,advance,lift,lean,arm,sole,i,side};
 });
}
/* Face layout follows skin, not the brim. Features are a real native texel.
 * Expressions are intentionally small: pixels can turn, widen, soften or close
 * without making villagers lose the asymmetry that gives them their identity. */
const expression={
 hero:{eyes:[-2,2],brow:'#725052',iris:'#494557',lip:'#9e625e',blush:'#da8e79',base:'warm',bridge:true},
 vera:{eyes:[-2,2],brow:'#78515c',iris:'#544553',lip:'#a2616d',blush:'#de8c87',base:'smile',lashes:true},
 nil:{eyes:[-2,2],brow:'#745e54',iris:'#4f4b51',lip:'#87575b',blush:'#cb8b74',base:'easy',narrow:true},
 maia:{eyes:[-2,2],brow:'#704f52',iris:'#4a4150',lip:'#8d555d',blush:'#c57e70',base:'focus',diagonal:true},
 elio:{eyes:[-2,2],brow:'#625465',iris:'#464756',lip:'#986375',blush:'#d59088',base:'warm',glasses:true},
 alba:{eyes:[-2,1],brow:'#7f6a66',iris:'#594b55',lip:'#b06f76',blush:'#dda492',base:'smile',crease:true},
 bruna:{eyes:[-2,2],brow:'#836a58',iris:'#574b51',lip:'#a06761',blush:'#d38979',base:'curious',veil:true},
 irene:{eyes:[-2,2],brow:'#855a62',iris:'#5f4651',lip:'#a66465',blush:'#e5988a',base:'smile',round:true},
 dario:{eyes:[-2,2],brow:'#694f59',iris:'#4b4452',lip:'#985f64',blush:'#bf8279',base:'easy',beard:true},
 simon:{eyes:[-2,2],brow:'#74635d',iris:'#4a505b',lip:'#956963',blush:'#c48975',base:'focus',oneBrow:true},
};
const explicit={neutral:'warm',calm:'warm',happy:'smile',smile:'smile',focused:'focus',focus:'focus',surprised:'curious',curious:'curious',worried:'concern',sleepy:'yawn',sleep:'yawn'};
export function actorFaceMood(o,byDefault=''){
 const label=typeof o==='string'?o:'';
 return Object.hasOwn(explicit,label)?explicit[label]:byDefault;
}
export function paintActorExpression(p,id,{x=0,y=0,side=false,blink=false,mood='',skin}={}){
 const rule=expression[id]||expression.hero,{b}=p,m=mood||rule.base;
 const [sd,sm,sl]=skin||colors.skin;
 const ey=y, cols=side?[x+2]:rule.eyes.map(k=>x+k);
 if(rule.glasses){
   for(const u of cols){b('#686174',u-1,ey-1,3,3);b('#b2a48f',u-1,ey,3,2);b('#f1c69d',u-1,ey);}
   if(!side)b('#796578',x,ey+1);
 }
 for(let i=0;i<cols.length;i++){
   const u=cols[i],a=rule.eyes[i]<0?-1:1;
   if(!rule.glasses){
    const row=ey-2+(m==='focus'&&a<0?1:0);
    if(!rule.oneBrow||i===0||side)b(rule.brow,u+(m==='curious'&&a<0?-1:0),row);
    if(m==='focus'||rule.diagonal)b(rule.brow,u-a,row+1);
    else if(m==='curious')b(rule.brow,u+a,row,1,1);
   }
   if(blink||m==='yawn'||m==='smile'&&!rule.round&&rule.crease){
    b(rule.brow,u,ey+1,1);if(rule.lashes||rule.crease)b(rule.brow,u+a,ey);
   }else{
    b(rule.round||m==='curious'?'#f4d0a6':sl,u+a,ey);
    b(rule.iris,u,ey,1,rule.narrow&&m!=='curious'?1:2);
    if(rule.lashes)b(rule.iris,u+a,ey);
    if(m==='focus')b(rule.brow,u-a,ey);
   }
 }
 const nose=side?x+4:x;
 b(sl,nose,ey+1);b(sd,nose,ey+2);
 if(side){b(rule.blush,x+1,ey+2);b(sm,x-1,ey+3);}
 else {b(rule.blush,x-3,ey+2);b(rule.blush,x+3,ey+2);}
 if(rule.bridge&&!side){b(sm,x-1,ey+2);b(sl,x-2,ey+2);}
 if(rule.veil){b('#c8b99c',x-4,ey+1);b('#c8b99c',x+4,ey+2);}
 let u=side?x+2:x-1,v=ey+4;
 if(rule.beard){
   b('#6d5256',u-1,v-1,side?4:5);b('#705461',u-1,v,side?4:5,2);
   b('#946f68',u,v+1,2);
 }
 if(m==='smile'){b(rule.lip,u,v,3);b(sl,u+1,v);b(rule.lip,u+2,v-1);}
 else if(m==='easy'){b(rule.lip,u,v,2);b(sl,u+1,v-1);if(!side)b(rule.lip,u+2,v-1);}
 else if(m==='curious'||m==='yawn'){b(rule.lip,u+1,v-1,1,2);if(m==='yawn')b('#bb7e82',u+1,v); }
 else if(m==='concern'){b(rule.lip,u+1,v-1,2);b(rule.lip,u,v);}
 else if(m==='focus'){b(rule.lip,u,v,2);b(sd,u+2,v);}
 else {b(rule.lip,u,v,2);b(sm,u+2,v);}
}
function cap(p,x,y,side,up,blink,dr,mood=''){
 const {b,rows,tex}=p,q=side?x+1:x;
 rows(C.hair[0],x,y+3,[6,8,9,10,10,10,10,10,9,8,7]);
 if(!up){
   tex(q-5,y+5,[
   '..ssssss..','.sHHHHHs..','.sHHHHHs..','.sHHssss..','.ssssssss.',
   '.srsrssss.','..srssss..','..ssssrs..','...ssss...'],{s:C.skin[1],H:C.skin[2],r:C.skin[0]});
   if(side){b(C.hair[1],q-5,y+6,3,4);b(C.skin[1],q+4,y+8,1,3);b(C.skin[0],q-2,y+7,2,2);b(C.hair[2],q-4,y+7);}
   else{b(C.hair[1],q-5,y+6,2,5);b(C.hair[1],q+4,y+6,1,5);b(C.hair[2],q-4,y+6);b(C.skin[1],q-4,y+9,1,2);}
   paintActorExpression(p,'hero',{x:q,y:y+8,side,blink,mood,skin:C.skin});
 }else{
   rows(C.hair[1],x,y+5,[7,9,9,9,8,7,5]);b(C.hair[2],x-3,y+6,3);b(C.hair[2],x-1,y+7,2);b(C.hair[0],x-3,y+11,6);
 }
 tex(q-7,y,[
  '....hHHH......','...hHHHHh.....','...hHhHHh.....','..hhHHHHhh....',
  '..rrrrrrrr....','.ooggggoooo...','ooogdddgooooo.'],{
    h:C.hat[1],H:C.hat[2],o:C.hat[0],d:C.hat[1],g:C.hat[2],r:C.red[1],
 });
 if(dr>0){b(C.hat[2],q-4,y+3,1);b(C.hair[2],q+(side?-4:4),y+11,1);}
}
function legs(p,x,y,side,phase,dir,move){
 const {b,line}=p,seq=heroGaitFrame(move,phase,dir),front=dir==='down';
 if(!seq){
   for(const a of [-1,1]){
    const s=x+a*(side?1:2);
    line(C.denim[0],s-1,y,s-1,-3,3);line(C.denim[1],s,y+1,s,-3,2);
    b(C.denim[2],s,-4);b(C.boot[0],s-1,-2,4,2);b(C.boot[1],s-1,-2,3);b(C.boot[2],s,-2);
   }
   return;
 }
 const foot=(d)=>{
  const t=d.advance,l=d.lift,a=d.sideOfBody;
  return {d,fx:side?t+(a<0?-1:0):a*2+(l>=3?a:0),
   fy:(side?(a<0?-1:0):(front?1:-1)*t)-l,
   hip:x+a*(side?1:2), knee:side?Math.round((t+x)*.43+d.lean*.32+a*.45):a*2
  };
 };
 const ordered=seq.map(foot);
 if(!side)ordered.sort((a,b)=>a.fy-b.fy);
 for(const {d,fx,fy,hip,knee} of ordered){
  const far=side&&d.sideOfBody<0;
  const fy0=Math.round(fy),jx=Math.round(fx);
  const ky=Math.round(y+(fy0-y)*.50-(Math.min(d.lift,4)*.26));
  const jj=side?knee:knee+(d.lift>=3?d.sideOfBody:0),ankle=fy0-2;
  const coat=far?'#46566d':C.denim[1],lit=far?'#637688':C.denim[2];
  line(C.denim[0],hip-1,y,jj-1,ky,3);line(coat,hip,y+1,jj,ky,2);
  line(C.denim[0],jj-1,ky,jx-1,ankle,3);line(coat,jj,ky+1,jx,ankle,2);
  b(lit,jj,ky,2);b(C.denim[0],jx-1,ankle,3);
  const upper=far?'#6c5960':C.boot[1],toe=far?'#956d63':C.boot[2];
  if(side){
   if(d.sole==='heel'){b(C.boot[0],jx-1,fy0-2,3,2);b(upper,jx,fy0-2,3);b(toe,jx+2,fy0-2);}
   else if(d.sole==='push'||d.sole==='toe'){b(C.boot[0],jx-1,fy0-3,3,2);b(C.boot[0],jx+1,fy0-2,2,2);b(upper,jx-1,fy0-3,2);b(toe,jx+1,fy0-2);}
   else{b(C.boot[0],jx-1,fy0-2,4,2);b(upper,jx-1,fy0-2,3);b(toe,jx+2,fy0-2);}
  }else if(d.sole==='push'||d.sole==='toe'){
   b(C.boot[0],jx-1,fy0-3,3,3);b(upper,jx-1,fy0-3,3);b(toe,jx,fy0-2);
  }else{
   b(C.boot[0],jx-1,fy0-2,4,2);b(upper,jx-1,fy0-2,3);b(toe,jx,fy0-2,d.sole==='heel'?1:2);
  }
 }
}
function coat(p,x,y,side,up,lag){
 const {b,rows,line}=p;
 rows(C.teal[0],x,y,[7,9,11,11,11,10,10,10,10,9,9,9]);
 rows(C.teal[1],x-1,y+1,[6,9,9,9,9,8,8,8,8,7]);
 b(C.teal[2],x-4,y+2,3);b(C.teal[2],x-3,y+3,1,3);b(C.teal[0],x+3,y+9,2,2);
 if(up||side){
   const u=side?x-5:x-4;rows(C.canvas[0],u+3,y+2,[6,8,8,8,8,7,6,6]);
   b(C.canvas[1],u,y+4,6,5);b(C.canvas[2],u,y+4,6);b(C.canvas[0],u+1,y+7,5);b(C.gold,u+3,y+7,1,2);
   if(up){line(C.canvas[0],x-4,y+1,x-4,y+9);line(C.canvas[0],x+3,y+1,x+4,y+9);}
 }else{
   b(C.teal[0],x,y+3,1,7);b(C.gold,x,y+5);b(C.gold,x,y+8);
   line(C.canvas[0],x-4,y+1,x-3,y+9);b(C.canvas[1],x-4,y+2,1,3);
   b(C.teal[0],x+2,y+7,2,2);b(C.teal[2],x+2,y+7,2);
 }
 if(!up){
   const u=side?x+1:x;rows(C.red[0],u,y,[7,6,3]);b(C.red[1],u-3,y,6);b(C.red[2],u-2,y,3);
   const v=u+1+Math.sign(lag);line(C.red[1],u,y+2,v,y+4);b(C.red[1],v,y+4);
 }
}
function elbow(p,sx,sy,ex,ey,hx,hy,isFar,glove=false){
 const {b,line}=p,c=isFar?[C.teal[0],'#508377','#74a191']:C.teal;
 line(c[0],sx-1,sy,ex-1,ey,3);line(c[1],sx,sy,ex,ey,2);b(c[2],sx,sy);
 line(C.skin[0],ex,ey,hx,hy,2);line(isFar?C.skin[1]:C.skin[2],ex,ey,hx,hy);
 b(c[0],ex,ey,2);b(c[2],ex,ey);
 if(!glove){b(C.skin[0],hx,hy,2,2);b(C.skin[1],hx,hy,2);b(C.skin[2],hx,hy);}
}
function implement(p,style,x,y,tx,ty,n){
 const {b,line,rows}=p;
 if(style==='plant'||style==='harvest'){
   if((style==='plant')===(n<9)){
    b(C.red[1],tx,ty,2);b(C.gold,tx,ty-1,2);b(C.teal[2],tx+1,ty-1);
   }
   return;
 }
 if(style==='water'){
   line(C.steel[0],x-1,y,tx,ty,2);line(C.steel[1],x-1,y,tx,ty);b(C.steel[2],tx,ty);
   rows(C.steel[0],x-1,y,[5,6,6,5]);b(C.steel[1],x-3,y+1,4,2);b(C.steel[2],x-2,y+1,3);
   b(C.steel[0],x-3,y-1,2);b(C.steel[1],x-1,y-1,1);return;
 }
 const len=Math.max(1,Math.hypot(tx-x,ty-y)),vx=(tx-x)/len,vy=(ty-y)/len,px=-vy,py=vx;
 if(style==='sword'){
   line(C.steel[0],x,y,tx,ty,2);line(C.steel[2],x,y,tx,ty);
   line(C.gold,x-2*px,y-2*py,x+2*px,y+2*py);
 }else if(style==='fish'){
   line(C.shaft[0],x,y,tx,ty,1);if(n<7)line(C.shaft[1],x,y,tx,ty);
   b(C.gold,x,y);b(C.steel[2],tx,ty);
 }else{
   line(C.shaft[0],x,y,tx,ty,2);line(C.shaft[1],x,y,tx,ty);
   const u=tx-2*px,v=ty-2*py,U=tx+3*px,V=ty+3*py;
   if(style==='pickaxe'){
     line(C.steel[0],u,v,U,V,2);line(C.steel[2],u,v,U,V);
     b(C.steel[1],u-vx,v-vy);b(C.steel[1],U-vx,V-vy);
   }else if(style==='clear'){
     line(C.steel[0],tx,ty,U,V,2);
     line(C.steel[1],tx-vx,ty-vy,U-vx*2,V-vy*2,2);
     line(C.steel[2],U,V,U-vx*2,V-vy*2);
   }else{
     line(C.steel[0],u,v,U,V,2);line(C.steel[2],u,v,U,V);b(C.steel[1],U-vx,V-vy,2);
   }
 }
}
function nativeHero(p,{dir,action,n,anchor,mood=''}){
 const up=dir==='up',side=dir==='right'||dir==='left';
 const [floor,drive,sway]=silhouette[action],bob=floor[n],x=side?drive[n]:0;
 const waist=-20+bob,grip=sway[n],work=anchor!==null;
 const dx=(dir==='left'?-1:1),stride=heroGaitFrame(action,n,dir);
 legs(p,x,waist+9,side,n,dir,action);
 if(stride){
   const f=stride[0].arm,u=side?x-4+f:x-6-(Math.abs(f)>=3?1:0),v=waist+(side?7:8)+(up?1:-1)*Math.round(f*.55);
   elbow(p,x-4,waist+2,side?x-5+Math.round(.7*f):x-6,Math.round((v+waist+4)/2),u,v,true);
 }else if(!side)elbow(p,x-5,waist+2,x-6,waist+5,x-7,waist+8,true);
 else elbow(p,x-5,waist+3,x-6+(work?0:-Math.sign(grip)),waist+6,x-7,waist+9,true);
 let hx=x+(side?6:5),hy=waist+8,tx=0,ty=0;
 if(work){
   tx=Math.round(dx*anchor[0]/2);ty=Math.round(anchor[1]/2);
   if(action==='plant'||action==='harvest'){hx=tx;hy=ty;}
   else if(action==='water'){hx=Math.max(-8,Math.min(8,tx-(side?4:3)));hy=Math.max(waist-1,Math.min(waist+9,ty+1));}
   else {hx=Math.max(-8,Math.min(8,Math.round(tx*.43)));hy=waist+(action==='fish'?6:4)-grip;}
 }else if(stride){const f=stride[1].arm;hx=side?x+4+f:x+5+(Math.abs(f)>=3?1:0);hy=waist+(side?8:9)+(up?1:-1)*Math.round(f*.65);}
 else if(side){hx+=Math.sign(grip);hy-=grip;}
 if(work&&up)implement(p,action,hx,hy,tx,ty,n);
 coat(p,x,waist,side,up,grip);
 if(side&&stride){
   const f=stride[0].arm,v=waist+7-Math.round(f*.55),u=x-4+f;
   if(f<=-2||f>=3){p.b(C.teal[0],u,v-1,2);p.b(C.skin[1],u,v,2);p.b(C.skin[0],u,v+1,2);}
 }
 if(side&&!stride){
   p.line(C.teal[0],x-5,waist+5,x-6,waist+7);p.b(C.skin[1],x-7,waist+8);p.b(C.skin[0],x-7,waist+9);
 }
 const ex=stride&&side?Math.round((x+5+hx)/2):x+(side?5:6),ey=Math.round((waist+2+hy)/2)+(stride&&action==='run'?-1:0);
 elbow(p,x+4,waist+2,ex,ey,hx,hy,false,work);
 if(work&&!up)implement(p,action,hx,hy,tx,ty,n);
 p.b(C.skin[0],hx,hy,2,2);p.b(C.skin[2],hx,hy);
 cap(p,x,(action==='idle'?-31:-32)+bob,side,up,action==='idle'&&n===6,grip,mood||(action==='idle'&&n===3?'smile':work&&action!=='fish'?'focus':action==='fish'?'easy':'warm'));
}
export function paintHero(g,pose){
 if(!pose)return;
 nativeHero(actorBrush(g,0,0,CHARACTER_PIXEL,pose.dir==='left'),pose);
}
export function drawHero(g,x,y,key,o={}){
 const pose=heroPose(key);if(!pose)return false;
 const mood=actorFaceMood(o?.mood);
 return actorFrame(clips,g,mood?key+'/'+mood:key,x,y,pose.dir==='left',brush=>nativeHero(brush,{...pose,mood}));
}
/* Reusable native bitmap cache. For graphics-free tests direct stamps paint at
 * the exact same 2-unit logical coordinate grid as the browser texels. */
export function actorFrame(mem,g,key,x,y,flip,paint){
 const fx=Math.round((x+16)/CHARACTER_PIXEL)*CHARACTER_PIXEL;
 const fy=Math.round((y+29)/CHARACTER_PIXEL)*CHARACTER_PIXEL;
 if(!mem.has(key)){
   const cv=typeof OffscreenCanvas==='function'?new OffscreenCanvas(W,H):typeof document==='object'?Object.assign(document.createElement('canvas'),{width:W,height:H}):null;
   const c=cv?.getContext('2d');
   if(c){paint(actorBrush(c,OX,OY,1,flip));mem.set(key,cv);}
 }
 const img=mem.get(key);
 if(img&&typeof g.drawImage==='function')g.drawImage(img,fx-OX*CHARACTER_PIXEL,fy-OY*CHARACTER_PIXEL,W*CHARACTER_PIXEL,H*CHARACTER_PIXEL);
 else paint(actorBrush(g,fx,fy,CHARACTER_PIXEL,flip));
 return true;
}
const rise=[[6,3,-4,-8],[6,3,-5,-9],[5,3,-5,-9],[4,2,-6,-10],[3,2,-6,-13],[1,1,-7,-15],[0,0,-7,-19],[-1,0,-7,-23],[0,0,-7,-23],[0,0,-7,-19],[0,0,-6,-13],[0,0,-6,-11]];
export function drawHeroWake(g,x,y,progress,o={}){
 const n=o.reduced?11:Math.floor(Math.min(.99999,Math.max(0,Number(progress)||0))*rise.length);
 const dir=['up','down','right','left'].includes(o.dir)?o.dir:'down';
 if(n===11)return drawHero(g,x,y,'player'+dir+'idle0');
 const up=dir==='up',side=dir==='right'||dir==='left';
 const [height,spread,armX,armY]=rise[n],waist=-20+height;
 return actorFrame(clips,g,'wake/'+dir+n,x,y,dir==='left',p=>{
  const {b,line}=p;
  for(const s of [-1,1]){
    const f=s*(2+spread);line(C.denim[0],s-1,waist+8,f-1,-3,3);
    b(C.denim[1],f-1,-5,2,3);b(C.boot[0],f-1,-2,4,2);b(C.boot[1],f,-2,2);
  }
  elbow(p,-4,waist+2,-5,Math.min(waist+6,armY+4),armX,armY,true);
  coat(p,0,waist,side,up,0);elbow(p,4,waist+2,5,Math.min(waist+6,armY+4),-armX,armY,false);
  cap(p,0,-32+height,side,up,n<2||n===7,0,n<5?'yawn':n<9?'smile':'warm');
 });
}
