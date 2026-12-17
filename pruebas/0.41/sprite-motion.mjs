/** Low-FPS native-pixel motion for the actual 0.41 sprite layers.
 * Time zero is the exact still image (including reduced-motion mode).
 * No world state, collisions or artistic palette are changed. */
const calm=[0,0,1,1,0,0,-1,-1,0,0];
const gust=[0,1,2,2,1,0,-1,-2,-1,0];
export function breezeFrame(time,seed=0,rain=false){
 if(!Number.isFinite(time)||time<=0)return 0;
 const wave=rain?gust:calm;
 const offset=(Math.abs(Math.trunc(seed))*7)%wave.length;
 return wave[(Math.floor(time/(rain?105:160))+offset)%wave.length];
}
export function drawRootedSprite(g,im,sx,sy,w,h,x,y,frame,mul=1){
 const stamp=(row,rows,shift)=>{if(rows>0)g.drawImage(im,sx,sy+row,w,rows,x+shift*mul,y+row*mul,w*mul,rows*mul)};
 if(!frame||h<8){stamp(0,h,0);return;}
 const top=Math.max(2,Math.floor(h*.24)),mid=Math.max(top+2,Math.floor(h*.58));
 stamp(0,top,frame);
 stamp(top,mid-top,Math.sign(frame)*(Math.abs(frame)===2?1:0));
 stamp(mid,h-mid,0);
}
export function drawMovingFabric(g,im,sx,sy,w,h,x,y,frame,profile){
 const stamp=(col,cols,dy=0)=>{if(cols>0)g.drawImage(im,sx+col,sy,cols,h,x+col,y+dy,cols,h)};
 if(!frame||!profile){stamp(0,w);return;}
 const [left,right]=profile;
 stamp(0,left);
 const inner=w-left-right;
 const first=Math.floor(inner/3),second=Math.floor((inner-first)/2),third=inner-first-second;
 stamp(left,first,profile[2]?0:frame);
 stamp(left+first,second,frame);
 stamp(left+first+second,third,profile[2]?0:frame);
 stamp(w-right,right);
}
export function millRotorFrame(time){
 return Number.isFinite(time)&&time>0?Math.floor(time/112)%24:0;
}

