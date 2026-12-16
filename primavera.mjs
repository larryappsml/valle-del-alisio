// All dimensions are native pixels. The stonework is baked into 16-tile chunks.
const colors=['#593746','#985143','#cf7645','#edb66a','#fff2c7','#267376','#60b6a4','#253e51'];
const draw=(g,x,y,w,h,c)=>{g.fillStyle=typeof c==='number'?colors[c]:c;g.fillRect(Math.floor(x),Math.floor(y),w,h)};
const gardens=[
 [69,85,1.65,.85],[79,85,1.65,.85],[69,92,1.65,.85],[79,92,1.65,.85],
 [50,111,3,1.3],[57,113,2.3,1.7],[64,113,2.3,1.7],[70,111,3,1.3],
 [17,77,4,1.4],[39,76,3,1.3],[90,76,3,1.3],[101,76,3,1.3],
 [15,91,2,1.2],[32,92,2,1],[101,101,2,1],[66,67,2,1],
 [150,76,1.4,.8],[156,76,1.4,.8],[145,80,2,1],[162,81,2,1],
 [166,16,2,1],[180,20,2,1],[133,30,2,1],[157,30,2,1]
];
function bed(g,x,y,w,h,s){
 const ink=(i,j,a,b,c)=>draw(g,x+i,y+j,a,b,c);
 for(let j=-h;j<=h;j++){
  const r=Math.floor(w*Math.min(1,1.65-Math.abs(j/h)));
  ink(-r-3,j+4,2*r+7,2,'#67444088');
  ink(-r-3,j,2*r+7,1,j===h?0:1);
  ink(-r-2,j-1,2*r+5,1,j%5===0?2:3);
  ink(-r-1,j-2,2*r+3,1,4);
  if(Math.abs(j)<h-1)ink(-r,j-2,2*r,1,'#365929');
 }
 for(let i=0;i<w*h/2;i++){
  const n=(Math.imul(i+1,17431)^Math.imul(i+93,681041))>>>0;
  const dx=n%(w*2)-w,dy=(n>>>12)%(h*2)-h;
  if(Math.abs(dx)/w+Math.abs(dy)/h>1.48)continue;
  ink(dx,dy-4,4,3,'#164831');ink(dx-1,dy-5,4,2,'#538727');ink(dx,dy-6,2,1,s==='winter'?'#edfaff':'#b0d638');
  if(i%4||s==='winter')continue;
  ink(dx,dy-8,3,3,s==='autumn'?'#ee762c':i%3?'#e3427d':'#fffaf0');
  ink(dx-1,dy-7,5,1,i%3?'#ffadc3':'#fffbe8');ink(dx+1,dy-7,1,1,'#ffde47');
 }
}
export function courtyard(g,cx,cy,season){
 const ox=cx*256,oy=cy*256;
 // Blue and ochre ceramic wind rose, elliptical in projection.
 const x0=1192-ox,y0=1422-oy;
 if(x0>-121&&y0>-92&&x0<377&&y0<348){
  for(let j=-85;j<=85;j++)for(let i=-116;i<=116;i++){
   const y=j*1.38,d=Math.hypot(i,y);if(d>116||d<47)continue;
   const theta=Math.atan2(y,i),k=theta*8/Math.PI,ray=Math.abs(k-Math.round(k));
   const a=Math.round(k)%2===0?104:83;
   let c;
   if(d>101){
    const t=Math.floor(theta*64/Math.PI);
    c=d>114||d<103?1:d>111||d<105?4:t%2?5:6;
   }else if(ray<.38*(a-d)/50)c=k<Math.round(k)?5:6;
   else if(ray<.42*(a-d)/50)c=4;
   else if(d<62)c=d<54?3:4;
   else if(Math.abs(d-86)<1)c=2;
   if(c!=null)draw(g,x0+i,y0+j,1,1,c);
  }
 }
 for(const [x,y,w,h] of gardens){
  const u=x*16+8-ox,v=y*16+8-oy;
  if(u>=-80&&v>=-48&&u<336&&v<304)bed(g,u,v,Math.round(w*16),Math.round(h*16),season);
 }
 // Paired masonry edging leaves the player plot open on all sides.
 if(cx>=13&&cy<3){
  for(const [x,y,w,h] of [[224,27,16,15],[221,19,9,5]]){
   const u=16*x-ox,v=16*y-oy;
   for(let j=0;j<h*16;j+=8)for(const i of [u-5,u+w*16]){
    if(Math.abs(j-h*8)<20)continue;
    draw(g,i,v+j,5,8,'#886335');draw(g,i+1,v+j,3,7,'#c2935b');draw(g,i+1,v+j,1,7,'#e1ba7d');
   }
   for(let j=0;j<w*16;j+=8)for(const i of [v-4,v+h*16]){
    if(Math.abs(j-w*8)<21||w===16&&j>=155&&j<214)continue;
    draw(g,u+j,i,8,4,'#886335');draw(g,u+j,i,7,3,'#c2935b');draw(g,u+j,i,7,1,'#e1ba7d');
   }
   for(const i of [u-6,u+w*16-1])for(const j of [v-5,v+h*16-5]){
    draw(g,i,j,8,10,0);draw(g,i+1,j+1,6,6,2);draw(g,i+2,j+2,4,3,4);
   }
  }
 }
 // Limestone courses along the terraces, with brass pins between slabs.
 for(const [start,end,y] of [[10,106,73],[10,56,95],[42,102,106],[25,103,145],[119,188,37]]){
  const v=y*16-oy;
  if(v<0||v>=256)continue;
  for(let i=Math.max(start,cx*16);i<Math.min(end,cx*16+16);i++){
   const u=i*16-ox;
   draw(g,u,v,16,6,'#946d60');draw(g,u,v+1,15,3,'#edc290');draw(g,u,v+1,14,1,4);
   draw(g,u+6,v+2,3,3,5);draw(g,u+7,v+3,1,1,3);
  }
 }
}
const emblems={
 'store-alacena':['...yy...','....gg..','..rrrr..','.rrrrrr.','.rprrrr.','.rrrrrr.','..rrrr..'],
 'store-herreria':['.....ww.','....wwww','...ww.w.','..y.....','.y......','y.......'],
 'clinic-gabriel':['...rr...','...rr...','.rrrrrr.','.rrrrrr.','...rr...','...rr...'],
 'archive-elio':['www..www','wwwwwwww','wywwwwyw','wwwwwwww','wwwwwwww','...ww...'],
 'inn-candil':['.wwwww..','.yyyyyw.','.yygy.w.','.yygyyw.','.yyyy...','.wwww...'],
 'hall-adrian':['...yy...','..yyyy..','.yyyyyy.','wwwwwwww','.w.ww.w.','.w.ww.w.','wwwwwwww'],
 'room-faro':['...yy...','.wwwwww.','...rr...','...ww...','..rrrr..','..wwww..']
};
export function accents(g,o,a,time,hero){
 const x=o.x*16+8,y=o.y*16+15,f=Math.floor(time/150),id=o.id;
 const ink=(i,j,w,h,c)=>draw(g,x+i,y+j,w,h,c);
 const icon=emblems[o.interaction?.to];
 if(icon){
  ink(-24,-40,4,17,0);ink(-44,-41,24,3,0);ink(-43,-40,21,1,3);
  for(const u of [-40,-26])ink(u,-39,1,7,0);
  ink(-44,-34,23,20,0);ink(-43,-33,21,18,3);ink(-42,-32,19,16,7);
  icon.forEach((s,j)=>[...s].forEach((k,i)=>{if(k!=='.')ink(-41+i*2,-31+j*2,2,2,({r:'#ff6849',y:'#ffcd46',w:'#fff6df',p:'#ffac88',g:'#90d542'})[k])}));
 }
 if(hero.crest&&id===73){
  for(let i=0;i<8;i++)for(let r=1;r<=8;r++)ink(Math.round(r*Math.sin(i*Math.PI/4)),-43+Math.round(r*Math.cos(i*Math.PI/4)),2,2,r%2?3:4);
 }
 if(id===146&&hero.season==='spring'&&time){
  for(let i=0;i<6;i++){
   const p=(f+i*19+o.x)%43;
   ink((i*37)%57-27+Math.sin(p*.25+i)*7,p-36,2,1,i%2?'#ff99b8':'#fff0ea');
  }
 }
 if(id===16||id===17||id===304){
  const u=Math.floor(a.w*.41);
  for(let i=-u;i<=u;i++){
   const h=Math.round(-a.h*.48+6*Math.cos(i/u*1.57));
   ink(i,h,1,1,0);
   if(i%11===0)for(let k=0;k<6;k++)ink(i-3+k*.5,h+1+k,6-k,1,['#ea4934','#fff0b0','#239ba4'][Math.abs(i/11)%3]);
  }
 }
 if(id===58){
  for(let j=0;j<20;j++){
   const p=(f+j*7)%23;
   ink((j%2?1:-1)*(2+p*.55),-45+p*p/24,1,2,p%2?'#d9ffff':'#69ceed');
  }
 }
 if(id===127||id===128||id===54||id===73){
  const u=id===73?-62:id===54?24:0;
  for(let i=0;i<5;i++){
   const p=(i*7+f)%35;
   const v=id===73?-122:id===54?-76:-12;
   ink(u+Math.cos(p*.23)*4-p*.24,v-p,3+Math.floor(p/5),3,'rgba(250,246,231,'+(.65-p*.017)+')');
  }
 }
 if(id===244||id===318||id===59){
  const on=hero.switches?.[o.key]??hero.night;
  if(on){
   const h=7-a.a[1];
   ink(-5,h-3,11,11,'#ffb83333');ink(-2,h,5,6,'#ffbe3d');ink(-1,h+1,3,4,'#fffad1');
  }
 }
}
// Small shoals, sun flecks, crests and swallows, animated in discrete frames.
export function wildlife(g,box,time,get){
 const f=Math.floor(time/140);
 g.save();g.scale(2,2);
 for(let y=box.top;y<=box.bottom;y++)for(let x=box.left;x<=box.right;x++){
  const c=get(x,y);if(!c||c.ground!=='water')continue;
  const n=((x*289+y*263)^(x*521+y*73))>>>0,u=x*16,v=y*16;
  if(n%17===2){
   const t=(n+f)%16;
   if(t<6){draw(g,u+5,v+6,3+t%3,1,'#e1ffff');draw(g,u+7,v+5,1,3,'#ebffff');}
  }
  if(n%79===0){
   const j=Math.round(3*Math.sin(f*.4+n)),i=Math.round(4*Math.sin(f*.17+n));
   draw(g,u+i+4,v+j+6,7,3,'#003b6277');draw(g,u+i+1,v+j+5+f%2,3,4,'#003b6266');
   draw(g,u+i+6,v+j+6,3,1,'#75dee799');
  }
  if(get(x,y-1)?.ground==='sand'||get(x,y-1)?.ground==='rock'){
   for(let i=0;i<16;i+=2)draw(g,u+i,v+2+Math.sin((u+i+f)*.3)*2,2,1+(i%3===0),'#e3ffffcc');
  }
 }
 g.restore();
}
