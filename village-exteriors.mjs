/* Two visibly distinct civic buildings for the walk-in Archivo and Faro. */
const W=128,H=142,AX=63,AY=124,cache=new Map();
const SEASONS={spring:0,summer:1,autumn:2,winter:3};
const quarry=['#78686d','#a88c82','#cbae91','#e5c7a2','#f4ddba'];
const wood=['#624a58','#805b57','#a37259','#cf9565','#e6b684'];
const navy=['#485364','#5a6c76','#6b858b','#8f9e99','#afbfab'];
const ceramic=['#744652','#a35e59','#c2705d','#dd8c67','#f3ac7f','#ffca90'];
const hash=(n,m=0)=>{let h=Math.imul(n+193,1597334677)^Math.imul(m+191,3812015801);h=Math.imul(h^(h>>>16),73244475);return ((h^(h>>>16))>>>0);};
function box(g,c,x,y,w=1,h=1){if(w>0&&h>0){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h);}}
function line(g,c,x,y,u,v,s=1){
 const n=Math.max(Math.abs(x-u),Math.abs(y-v))||1;
 for(let i=0;i<=n;i++)box(g,c,x+(u-x)*i/n,y+(v-y)*i/n,s,s);
}
function ov(g,c,x,y,rx,ry){
 for(let v=-ry;v<=ry;v++){
  const d=Math.floor(rx*Math.sqrt(1-v*v/((ry+.36)*(ry+.36))));
  box(g,c,x-d,y+v,d*2+1);
 }
}
function poly(g,c,p){
 for(let y=Math.min(...p.map(a=>a[1]));y<Math.max(...p.map(a=>a[1]));y++){
  const hits=[];
  for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[j],b=p[i];
   if((a[1]>y+.5)===(b[1]>y+.5))continue;
   hits.push(Math.ceil(a[0]+(y+.5-a[1])/(b[1]-a[1])*(b[0]-a[0])));
  }
  hits.sort((a,b)=>a-b);
  for(let i=0;i<hits.length;i+=2)box(g,c,hits[i],y,hits[i+1]-hits[i],1);
 }
}
function brick(g,l,y,w,h,cycle=0){
 box(g,quarry[1],l,y,w,h);
 for(let row=0;row<Math.ceil(h/6);row++){
  const v=y+row*6,offset=row%2*4;
  for(let x=l-8+offset;x<l+w;x+=9){
   const u=Math.max(l,x+1),len=Math.min(l+w,x+9)-u,q=hash(x+cycle,v);
   if(len<=0)continue;
   const hh=Math.min(5,y+h-v);
   box(g,quarry[2+q%2],u,v,len,hh);box(g,quarry[4],u,v,Math.min(3,len),1);
  }
 }
}
function arched(g,x,y,w,h,tone='wood'){
 poly(g,quarry[0],[[x-3,y+h],[x-3,y+8],[x+2,y+2],[x+7,y-1],[x+w-7,y-1],[x+w-2,y+2],[x+w+3,y+8],[x+w+3,y+h]]);
 poly(g,quarry[3],[[x-2,y+h],[x-2,y+8],[x+2,y+3],[x+7,y],[x+w-7,y],[x+w-2,y+3],[x+w+2,y+8],[x+w+2,y+h]]);
 const p=tone==='blue'?navy:wood;
 poly(g,p[0],[[x,y+h],[x,y+8],[x+3,y+4],[x+w-3,y+4],[x+w,y+8],[x+w,y+h]]);
 for(let j=2;j<w-2;j+=4){const inset=Math.max(0,4-Math.min(j,w-j));box(g,p[1],x+j,y+6+inset,3,h-6-inset);box(g,p[2],x+j,y+7+inset,1,h-7-inset);}
 box(g,p[2],x+1,y+h-8,w-2,2);box(g,'#f3c878',x+w-5,y+h-12,2,2);
 box(g,quarry[0],x-5,y+h-1,w+10,5);box(g,quarry[3],x-4,y+h-1,w+8,2);
}
function archPane(g,x,y,w,h){
 poly(g,quarry[1],[[x-2,y+h],[x-2,y+6],[x+1,y+1],[x+5,y-2],[x+w-5,y-2],[x+w-1,y+1],[x+w+2,y+6],[x+w+2,y+h]]);
 poly(g,'#566778',[[x,y+h],[x,y+6],[x+3,y+3],[x+w-3,y+3],[x+w,y+6],[x+w,y+h]]);
 box(g,'#83a8aa',x+2,y+6,w-4,h-9);box(g,'#b3c9b4',x+2,y+6,w-4,2);
 box(g,quarry[3],x+w/2,y+4,1,h-5);box(g,quarry[3],x+1,y+11,w-2,1);
 box(g,quarry[0],x-3,y+h,w+6,3);box(g,quarry[3],x-3,y+h,w+6,1);
}
function clamp(a,b,v){return Math.max(a,Math.min(b,v));}
function roof(g,l,r,top,eave,p,s){
 const h=eave-top;
 for(let y=top;y<eave;y++){
  const f=(y-top)/h,a=Math.round(l+15*(1-f)),b=Math.round(r-15*(1-f)),k=(y-top)%5,row=Math.floor((y-top)/5);
  box(g,k===4?p[0]:p[2],a,y,b-a+1);
  for(let u=Math.floor((a+row%2*4)/8)*8;u<b;u+=8){
   const x=Math.max(a+1,u+1),ww=Math.min(b,u+7)-x+1;if(ww<=0)continue;
   const q=hash(u,row);box(g,p[k===4?1:k===0?4:2+(q%3===0?1:0)],x,y,ww,1);
   if(k===0)box(g,p[5],x,y,Math.min(ww,3));
   if(s===3&&row<2&&k<2&&q%5===0)box(g,'#e1e9de',x,y,Math.min(ww,5));
  }
 }
 box(g,p[0],l-2,eave,r-l+5,4);box(g,p[3],l-1,eave,r-l+3,2);
}
function plaque(g,x,y,w,alk){
 box(g,wood[0],x-2,y-2,w+4,10);box(g,alk?'#698782':'#a98165',x,y,w,6);box(g,'#eee0b9',x,y,w,1);
 for(let j=2;j<w-3;j+=4)box(g,'#e4ce9f',x+j,y+3,2+(j%3===0),1+(j%5===0));
}
function archive(g,s){
 ov(g,'#41595049',3,1,55,7);
 box(g,quarry[1],-48,-50,96,50);box(g,'#e9d8b8',-46,-49,92,46);
 box(g,'#c7af9c',-46,-49,92,10);box(g,'#f5e6c6',-45,-37,89,29);
 for(let i=0;i<38;i++){
  const q=hash(i,12);box(g,q%4===0?'#ead6b4':'#e0cbaa',-44+q%87,-37+((q>>>7)%31),1+q%3,1);
 }
 brick(g,-48,-11,96,11,7);brick(g,-47,-48,10,38,5);brick(g,38,-48,10,38,11);
 // Late-medieval pósito, with a second arched reading room over the entrance.
 brick(g,-17,-69,34,32,12);
 roof(g,-50,50,-63,-48,ceramic,s);
 box(g,'#bd9b86',-19,-56,38,26);box(g,'#e5c8a9',-17,-55,34,20);
 for(let i=-16;i<19;i+=8)box(g,'#dfbda1',i,-54,5,4);
 poly(g,'#aa7269',[[-21,-57],[0,-76],[21,-57]]);
 poly(g,'#d7a388',[[-18,-57],[0,-72],[18,-57]]);
 line(g,'#815b62',-22,-57,0,-77,2);line(g,'#8e5c65',0,-77,21,-57,2);
 ov(g,quarry[1],0,-61,5,4);ov(g,'#71919a',0,-61,3,2);box(g,'#eddbad',0,-63,1,5);
 plaque(g,-13,-48,26,true);
 archPane(g,-32,-32,14,20);archPane(g,18,-32,14,20);
 for(const x of [-35,19]){
  box(g,wood[0],x,-10,15,4);box(g,wood[3],x+1,-10,13,1);
  for(let j=0;j<7;j++)box(g,s===3?'#a2af9e':j%3===0?'#54816c':'#76a084',x+1+j*2,-11-j%3,2,2);
 }
 arched(g,-9,-30,18,30);
 box(g,quarry[1],-19,2,38,3);box(g,quarry[4],-18,2,36);
 // Tile panels low on the door jambs, the archive's geometric emblem.
 for(const x of [-14,11])for(let u=0;u<3;u++)for(let y=0;y<4;y++)box(g,(u+y)%2?'#7b9b92':'#c6c7a5',x+u,-7+y,1,1);
}
function lighthouse(g,s){
 ov(g,'#475e6353',4,1,36,8);brick(g,-27,-7,54,9,23);
 for(let v=-85;v<0;v++){
  const w=Math.round(12+(v+85)*.12),band=v>=-48&&v<-31;
  box(g,band?'#965960':'#a39c97',-w,v,w*2+1);
  box(g,band?'#bb746e':'#dfcab0',-w+2,v,w*2-5);
  box(g,band?'#df9180':'#ede0be',-w+3,v,w-2);
  if((v+85)%6===1){
   const a=hash(v,14)%5;box(g,band?'#bd746e':'#c9b9a2',-w+4+a,v,w-5);
   box(g,band?'#f2ae91':'#f6ead0',-w+5+a,v+1,clamp(2,7,w-7));
  }
 }
 for(const v of [-34,-71]){
  box(g,quarry[0],-2,v,7,10);box(g,'#688593',-1,v+2,5,6);
  box(g,'#adbba9',-1,v+2,3,1);box(g,quarry[4],-3,v+10,9,1);
 }
 arched(g,-8,-26,16,27,'blue');
 box(g,quarry[1],-15,3,30,3);box(g,quarry[4],-14,3,28);
 // Upper cupola: octagonal lantern, grated balcony and ochre copper cap.
 box(g,navy[0],-22,-87,44,5);box(g,navy[2],-21,-88,42,3);
 box(g,navy[1],-19,-106,38,18);box(g,'#abc8b4',-17,-104,34,15);
 box(g,'#e7d79a',-7,-103,15,10);box(g,'#fff0bd',-4,-101,8,7);
 line(g,'#d7e3c2',-15,-94,-7,-102);line(g,'#e3e5b7',5,-95,12,-102);
 for(const x of [-16,-8,6,14]){box(g,navy[1],x,-106,2,17);box(g,navy[3],x,-106,1,16);}
 for(const x of [-22,-17,-12,-6,5,12,17,21])box(g,navy[0],x,-92,2,9);
 box(g,navy[0],-23,-92,46,2);box(g,navy[4],-23,-92,45,1);
 poly(g,'#805466',[[-22,-105],[-14,-112],[-9,-116],[9,-116],[15,-112],[22,-105]]);
 poly(g,'#bd796d',[[-20,-106],[-13,-112],[-8,-115],[7,-115],[12,-112],[19,-106]]);
 for(let j=0;j<3;j++)line(g,'#e9a485',-10+j*5,-113,-14+j*8,-106);
 box(g,navy[0],-1,-121,2,6);box(g,'#f1cb85',-2,-121,4,2);
 if(s===3){box(g,'#dbe6dd',-7,-116,14,2);box(g,'#dbe6dd',-19,-87,8,1);}
}
export function drawVillageExterior(g,kind,x,y,o={}){
 if(kind!=='archive-front'&&kind!=='light-front')return false;
 const s=typeof o.season==='number'?clamp(0,3,o.season|0):SEASONS[o.season]??0,key=kind+'/'+s;
 if(!cache.has(key)){
  let c=null;
  if(typeof OffscreenCanvas==='function')c=new OffscreenCanvas(W,H);
  else if(typeof document!=='undefined'&&typeof document.createElement==='function'){
   c=document.createElement('canvas');c.width=W;c.height=H;
  }
  const pen=c?.getContext('2d');if(!pen)return false;
  pen.translate(AX,AY);
  if(kind==='archive-front')archive(pen,s);else lighthouse(pen,s);
  cache.set(key,c);
 }
 g.drawImage(cache.get(key),x+16-AX,y+27-AY);
 return true;
}
