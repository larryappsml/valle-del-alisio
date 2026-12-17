
/* Original hand-pixelled landmark silhouettes, tuned to the Alisio town sprites. */
const W=116,H=102,AX=56,AY=89,cache=new Map();
const SEASONS={spring:0,summer:1,autumn:2,winter:3};
const WOOD=['#544450','#75534d','#986b52','#bd8a61','#e2b27a','#f7ce96'];
const STONE=['#666775','#887e81','#a89080','#c6ab90','#dcc3a2','#f6ddae'];
const TEAL=['#3c5a68','#507b82','#6e9692','#8db1a5','#b1c9b0','#d3dbb7'];
const CLAY=['#683942','#944b48','#b76150','#d37b58','#e69b68','#ffc48c'];
const MOSS=[
 ['#3b6859','#518361','#7ba060','#a6b96d'],
 ['#476d57','#5e8a61','#83a85d','#acb86d'],
 ['#666c50','#827952','#aa965b','#d0b972'],
 ['#596e6e','#768781','#91a195','#bdc8a9']
];
const IDS=['lime-well','salt-pavilion','reed-lookout','survey-hut','sailors-rest'];
const hash=(n,m=0)=>{let h=Math.imul(n+193,1597334677)^Math.imul(m+191,3812015801);h=Math.imul(h^(h>>>16),73244475);return ((h^(h>>>16))>>>0);};
function box(g,c,x,y,w=1,h=1){if(w>0&&h>0){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h);}}
function line(g,c,x,y,u,v,s=1){
 const n=Math.max(Math.abs(x-u),Math.abs(y-v))||1;
 for(let i=0;i<=n;i++)box(g,c,x+(u-x)*i/n,y+(v-y)*i/n,s,s);
}
function poly(g,c,p){
 const y0=Math.min(...p.map(a=>a[1])),y1=Math.max(...p.map(a=>a[1]));
 for(let y=y0;y<y1;y++){
  const hits=[];
  for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[j],b=p[i];
   if((a[1]>y+.5)===(b[1]>y+.5))continue;
   hits.push(Math.ceil(a[0]+(y+.5-a[1])/(b[1]-a[1])*(b[0]-a[0])));
  }
  hits.sort((a,b)=>a-b);
  for(let i=0;i<hits.length;i+=2)box(g,c,hits[i],y,hits[i+1]-hits[i],1);
 }
}
function oval(g,c,x,y,rx,ry){
 for(let v=-ry;v<=ry;v++){
  const d=Math.floor(rx*Math.sqrt(1-v*v/((ry+.36)*(ry+.36))));
  box(g,c,x-d,y+v,d*2+1);
 }
}
function beam(g,x,y,w,h,p=WOOD){
 box(g,p[0],x,y,w,h);box(g,p[2],x+1,y+1,w-2,h-1);
 box(g,p[4],x+1,y,w-2,1);if(w>4&&h>12)box(g,p[3],x+2,y+2,1,h-4);
}
function rubble(g,x,y,w,h,p=STONE){
 box(g,p[1],x,y,w,h);
 for(let row=0;row<Math.ceil(h/5);row++){
  const v=y+row*5,off=(row%2)*4;
  for(let px=x-8+off;px<x+w;px+=9){
   const u=Math.max(x,px+1),len=Math.min(x+w,px+9)-u,q=hash(px,v);
   if(len<=0)continue;
   box(g,p[2+q%3],u,v+1,len,Math.min(4,y+h-v-1));box(g,p[5],u,v+1,Math.min(3,len),1);
  }
 }
}
function roof(g,l,r,top,eave,p,season,point=false){
 const h=eave-top,slope=point?(r-l-9)*.50:(r-l)*.25;
 for(let y=top;y<eave;y++){
  const f=(y-top)/h,a=Math.round(l+slope*(1-f)),b=Math.round(r-slope*(1-f)),k=(y-top)%5,row=Math.floor((y-top)/5);
  box(g,k===4?p[0]:p[2],a,y,b-a+1,1);
  for(let u=Math.floor((a+row%2*4)/7)*7;u<b;u+=7){
   const x=Math.max(a+1,u+1),w=Math.min(b,u+6)-x+1;if(w<=0)continue;
   const q=hash(u,row);
   box(g,p[k===4?1:k===0?4:2+(q%3===0?1:0)],x,y,w,1);
   if(k===0||k===1)box(g,p[k===0?5:3],x,y,Math.min(w,2));
   if(season===3&&row<2&&k<2&&q%5===0)box(g,'#e1e9de',x,y,Math.min(w,5));
  }
 }
 box(g,p[0],l-2,eave,r-l+5,4);box(g,p[3],l-1,eave,r-l+3,2);
 for(let x=l;x<r;x+=6)box(g,p[4],x,eave,3,1);
}
function tufts(g,x,y,s,reeds=false){
 const p=MOSS[s];
 for(let i=0;i<8;i++){
   const q=hash(x+i,y),u=x+(q%13)-6,v=5+((q>>>7)%(reeds?13:6)),d=(q%3)-1;
   line(g,p[0],u,y,u+d*2,y-v);line(g,p[2],u+1,y-1,u+d*2+1,y-v+1);box(g,p[3],u+d*2,y-v,1,1);
   if(reeds&&i%3===0){box(g,'#9b7955',u+d*2,y-v-3,2,4);box(g,'#c7a375',u+d*2,y-v-3,1,2);}
 }
}
function bench(g,x,y,w){
 for(const off of [1,w-5])beam(g,x+off,y+4,4,10);
 beam(g,x,y,w,7);box(g,WOOD[5],x+2,y,w-4,2);
}
function well(g,s){
 oval(g,'#36585052',0,1,31,7);
 beam(g,-25,-42,6,40);beam(g,21,-42,6,40);
 line(g,WOOD[2],-24,-38,-12,-29,3);line(g,WOOD[2],21,-38,12,-29,3);
 beam(g,-20,-35,42,4);oval(g,'#765c54',0,-32,7,5);oval(g,'#ca9763',0,-33,4,3);
 line(g,'#d7ad72',0,-32,0,-12);line(g,'#684d50',1,-31,1,-11);
 oval(g,STONE[0],0,-3,25,7);rubble(g,-24,-14,49,12);
 oval(g,STONE[2],0,-13,27,9);oval(g,STONE[5],-1,-14,25,8);
 oval(g,'#335568',0,-13,20,6);oval(g,'#638e95',0,-12,16,3);box(g,'#a8cdc0',-8,-10,12,1);
 poly(g,WOOD[0],[[-4,-13],[5,-13],[4,-6],[-3,-6]]);box(g,WOOD[3],-3,-12,7,4);box(g,TEAL[3],-2,-12,5,1);
 roof(g,-36,37,-61,-41,CLAY,s);beam(g,-25,-40,6,4);beam(g,21,-40,6,4);
 tufts(g,-22,-1,s);tufts(g,24,1,s);
}
function pavilion(g,s){
 oval(g,'#3b565148',0,0,39,7);rubble(g,-38,-8,76,12);
 for(const x of [-32,27]){beam(g,x,-39,6,33,STONE);box(g,STONE[1],x-2,-8,10,5);box(g,STONE[4],x-2,-9,10,2);}
 for(const x of [-20,15])beam(g,x,-39,4,21);
 box(g,'#53696a8c',-28,-31,56,19);
 beam(g,-21,-22,43,4);beam(g,-22,-18,45,5);bench(g,-25,-12,50);
 roof(g,-39,39,-63,-37,TEAL,s,true);
 for(const x of [-9,9]){line(g,WOOD[0],x,-35,x,-29);box(g,'#7b695d',x-3,-30,7,6);box(g,'#ebc07f',x-2,-29,4,3);}
 box(g,STONE[4],-2,-64,5,4);tufts(g,-32,-4,s);tufts(g,32,-4,s);
}
function lookout(g,s){
 oval(g,'#2d6c6d55',8,2,31,7);
 for(const x of [-21,33])beam(g,x,-17,5,24);
 poly(g,WOOD[0],[[-23,0],[-13,-18],[39,-18],[43,2]]);
 for(let j=0;j<7;j++){
  const y=-16+j*2,u=-14-Math.ceil(j*1.1),w=52+Math.ceil(j*1.36);
  box(g,WOOD[2+(j%3===0?1:0)],u,y,w,2);box(g,WOOD[4],u+1,y,9+j%4,1);
 }
 for(const x of [-14,3,23,37])beam(g,x,-27,4,15);
 line(g,WOOD[1],-13,-26,40,-26,3);line(g,WOOD[4],-12,-26,39,-26);
 line(g,'#d3b381',-12,-21,39,-21);box(g,'#e4bf87',34,-24,5,4);
 beam(g,24,-29,5,8);box(g,'#6cab9e',26,-27,2,3);
 tufts(g,-17,2,s,true);tufts(g,36,3,s,true);
}
function hut(g,s){
 oval(g,'#4552534d',1,1,30,7);
 rubble(g,-31,-37,59,38);beam(g,-31,-37,5,37,STONE);beam(g,23,-37,5,37,STONE);
 for(let x=-28;x<28;x+=6)beam(g,x,-36,3,7);
 beam(g,-11,-25,19,25);box(g,'#66505a',-8,-22,13,16);
 for(let u=-7;u<5;u+=3)box(g,WOOD[2],u,-21,2,13);
 box(g,'#e7be79',3,-11,2,2);
 box(g,STONE[0],12,-26,10,10);box(g,TEAL[2],13,-25,8,7);box(g,TEAL[4],14,-25,5,2);
 roof(g,-36,32,-61,-36,STONE,s);
 beam(g,14,-73,5,18,TEAL);beam(g,12,-75,10,4,TEAL);
 line(g,'#6c685d',-28,-56,-28,-76,2);poly(g,'#bc7f60',[[-26,-76],[-12,-74],[-15,-68],[-26,-70]]);
 beam(g,30,-15,3,15);box(g,'#73675c',30,-13,12,7);box(g,'#d9b685',31,-13,10,5);
 tufts(g,-28,2,s);tufts(g,22,1,s);
}
function shelter(g,s){
 oval(g,'#796c5c4d',2,1,38,7);
 for(const x of [-30,28]){beam(g,x,-42,5,42);box(g,WOOD[0],x-1,-16,7,3);box(g,'#d5af76',x-1,-15,7,1);}
 poly(g,'#8e775f',[[-35,-43],[-17,-54],[29,-52],[36,-37],[-35,-37]]);
 for(let i=0;i<8;i++){
  const x=-35+i*9,top=-52+Math.max(0,2-i)*4+(i===7?4:0),p=i%2?['#ded3ad','#f4e3b2']:['#668f93','#a3b8a3'];
  poly(g,p[0],[[x,-37],[x+9,-37],[x+9,top],[x+4,top-1],[x,top+2]]);
  line(g,p[1],x+2,top+2,x+2,-38,1);box(g,p[1],x+1,-38,7,1);
  if(s===3&&i%3===0)box(g,'#dce6d8',x+2,top+2,3,1);
 }
 beam(g,-29,-38,61,3);
 line(g,WOOD[2],-28,-36,-13,-24,2);line(g,WOOD[2],29,-36,14,-25,2);
 bench(g,-21,-12,42);
 for(let y=-13;y<-5;y+=2)box(g,'#d9b78a',-31,y,8,1);
 beam(g,23,-12,12,12,TEAL);box(g,'#d1a878',23,-13,12,2);
 line(g,'#ad885f',-15,-22,14,-22);poly(g,'#9eb1a1',[[13,-22],[10,-18],[5,-18],[8,-21]]);
 tufts(g,-31,1,s);tufts(g,34,2,s);
}
const draw={'lime-well':well,'salt-pavilion':pavilion,'reed-lookout':lookout,'survey-hut':hut,'sailors-rest':shelter};
export function drawLandmark(g,k,x,y,o={},season=o.season){
 const id=o.landmark||o.id;if(k!=='landmark'||!IDS.includes(id))return false;
 const s=typeof season==='number'?Math.max(0,Math.min(3,season|0)):SEASONS[season]??0,key=id+'/'+s;
 if(!cache.has(key)){
  let c=null;
  if(typeof OffscreenCanvas==='function')c=new OffscreenCanvas(W,H);
  else if(typeof document!=='undefined'&&typeof document.createElement==='function'){
   c=document.createElement('canvas');c.width=W;c.height=H;
  }
  const pen=c?.getContext('2d');if(!pen)return false;
  pen.translate(AX,AY);draw[id](pen,s);cache.set(key,c);
 }
 g.drawImage(cache.get(key),x+16-AX,y+26-AY);
 return true;
}

