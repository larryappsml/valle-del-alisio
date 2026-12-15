/* Alisio characters redrawn on a native 16×32 sprite grid.
 * Coordinates entering this module are original logical world units eight
 * sectors wide; one art texel is two world units, never scaled artwork.
 */
import {anchors} from './anchors.mjs';
export const CHARACTER_DENSITY=.5;
export const CHARACTER_PIXEL=2;
const clips=new Map(),W=58,H=55,OX=29,OY=40;
const colors={
 ink:'#413f51',depth:'#4e4b59',skin:['#a26761','#d89479','#f3bc8e'],teal:['#295d60','#3f8375','#72aa8d'],
 denim:['#405269','#577188','#7b8e93'],hat:['#92634d','#d5a467','#efcb82'],hair:['#65474d','#8a514e','#b2705c'],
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
 walk:[[0,0,-1,-1,-1,-1,0,0,0,0,-1,-1,-1,-1,0,0],[0,0,1,1,1,0,0,0,0,0,-1,-1,-1,0,0,0],[0,1,2,2,1,1,0,0,0,-1,-2,-2,-1,-1,0,0]],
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
const gait={
 walk:[[-2,-2,-1,-1,0,1,1,2,3,3,2,1,0,-1,-2,-2],[0,0,0,0,0,0,0,0,0,1,1,2,2,1,1,0]],
 run:[[-3,-3,-2,-1,0,1,3,4,4,3,2,0,-2,-3,-4,-4],[0,0,0,0,0,0,0,1,1,2,3,3,2,2,1,1]],
};
const C=colors;
function cap(p,x,y,side,up,blink,dr){
 const {b,rows,tex}=p,q=side?x+1:x;
 rows(C.hair[0],x,y+3,[6,8,9,10,10,10,10,10,9,8,6]);
 if(!up){
   tex(q-5,y+5,[
   '..ssssss..','.sHHHHHs..','.sHHHsss..','.sHesess..','.sssssss..',
   '..sssrs...','...ss.....'],{s:C.skin[1],H:C.skin[2],r:C.skin[0],e:blink?C.skin[0]:C.depth});
   if(side){b(C.hair[1],q-5,y+7,2,4);b(C.skin[1],q+4,y+8,1,2);b(C.skin[0],q+4,y+10);}
   else{b(C.hair[1],q-5,y+9,1,2);b(C.skin[0],q+2,y+9);b(C.skin[0],q-3,y+10);}
 }else{
   rows(C.hair[1],x,y+5,[7,9,9,9,8,7,5]);b(C.hair[2],x-3,y+6,3);b(C.hair[2],x-1,y+7,2);b(C.hair[0],x-3,y+11,6);
 }
 tex(q-7,y,[
  '....hHHH......','...hHHHHh.....','...hHhHHh.....','..hhHHHHhh....',
  '..rrrrrrrr....','.ooggggoooo...','oooggggggoooo.','.oooddddoooo..'],{
    h:C.hat[1],H:C.hat[2],o:C.hat[0],d:C.hat[1],g:C.hat[2],r:C.red[1],
 });
 if(dr>0){b(C.hat[2],q-4,y+3,1);b(C.hair[2],q+4,y+11,1);}
}
function legs(p,x,y,side,phase,dir,move){
 const {b,line}=p,seq=gait[move],front=dir==='down';
 for(const sideOfBody of [-1,1]){
  const i=(phase+(sideOfBody<0?8:0))%16,advance=seq?.[0][i]||0,lift=seq?.[1][i]||0;
  let sx=x+sideOfBody*(side?1:2),fx=side?sx+advance:sx;
  const fy=(side?0:Math.round((front?1:-1)*advance/3))-lift;
  line(C.denim[0],sx-1,y,fx-1,fy-3,3);line(C.denim[1],sx,y+1,fx,fy-3,2);
  b(C.denim[2],fx,fy-4);b(C.boot[0],fx-1,fy-2,4,2);b(C.boot[1],fx-1,fy-2,3);
  b(C.boot[2],fx,fy-2);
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
function nativeHero(p,{dir,action,n,anchor}){
 const up=dir==='up',side=dir==='right'||dir==='left';
 const [floor,drive,sway]=silhouette[action],bob=floor[n],x=side?drive[n]:0;
 const waist=-20+bob,grip=sway[n],work=anchor!==null;
 const dx=(dir==='left'?-1:1);
 legs(p,x,waist+9,side,n,dir,action);
 if(!side)elbow(p,x-5,waist+2,x-6,waist+5,x-7,waist+8,true);
 else elbow(p,x-5,waist+3,x-6+(work?0:-Math.sign(grip)),waist+6,x-7,waist+9,true);
 let hx=x+(side?6:5),hy=waist+8,tx=0,ty=0;
 if(work){
   tx=Math.round(dx*anchor[0]/2);ty=Math.round(anchor[1]/2);
   if(action==='plant'||action==='harvest'){hx=tx;hy=ty;}
   else if(action==='water'){hx=Math.max(-8,Math.min(8,tx-(side?4:3)));hy=Math.max(waist-1,Math.min(waist+9,ty+1));}
   else {hx=Math.max(-8,Math.min(8,Math.round(tx*.43)));hy=waist+(action==='fish'?6:4)-grip;}
 }else if(side){hx+=Math.sign(grip);hy-=grip;}
 if(work&&up)implement(p,action,hx,hy,tx,ty,n);
 coat(p,x,waist,side,up,grip);
 if(side){
   p.line(C.teal[0],x-5,waist+5,x-6,waist+7);p.b(C.skin[1],x-7,waist+8);p.b(C.skin[0],x-7,waist+9);
 }
 const ex=x+(side?5:6),ey=Math.round((waist+2+hy)/2);
 elbow(p,x+4,waist+2,ex,ey,hx,hy,false,work);
 if(work&&!up)implement(p,action,hx,hy,tx,ty,n);
 p.b(C.skin[0],hx,hy,2,2);p.b(C.skin[2],hx,hy);
 cap(p,x,(action==='idle'?-31:-32)+bob,side,up,action==='idle'&&n===6,grip);
}
export function paintHero(g,pose){
 if(!pose)return;
 nativeHero(actorBrush(g,0,0,CHARACTER_PIXEL,pose.dir==='left'),pose);
}
export function drawHero(g,x,y,key){
 const pose=heroPose(key);if(!pose)return false;
 return actorFrame(clips,g,key,x,y,pose.dir==='left',brush=>nativeHero(brush,pose));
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
  cap(p,0,-32+height,side,up,n<2||n===7,0);
 });
}
