/* Seven original Villa de la Sal façades, in local pixels from the front threshold. */
const PALETTES={
 clay:['#783b3b','#a84e40','#ca654b','#e07e56','#f3a268','#ffd395'],
 sienna:['#6d4145','#97554c','#b96c57','#d78769','#eda482','#ffcd99'],
 cool:['#365262','#51737e','#638c91','#7ea59e','#9fbbae','#cdd6b6'],
 rose:['#744652','#9c5e65','#b87872','#cd8d7e','#e5a48a','#ffd1ae']
};
const SEASONS={spring:0,summer:1,autumn:2,winter:3};
const cache=new Map(),W=144,H=124,ANCHOR_X=W/2,ANCHOR_Y=H-12;
const selected=[
 ['Casa del limonero','lemon'],['Casa de Alba','alba'],['Casa de la Loma','slope'],['Casa del Mirador','lookout'],['Casa del Patio','courtyard'],
 ['La Alacena','store'],['Taller','smith']
];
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
const stone=['#736371','#b28f7d','#d5aa8b','#e6c6a1','#f5d9ae'];
const WOOD=['#624052','#855347','#b37352','#dfac77','#f7c188'];
const LEAVES=[
 ['#3b725c','#568361','#70a36c','#a0bd71'],['#507258','#6b8959','#81a460','#b0bd69'],
 ['#6b6b52','#8b8355','#ad965c','#cdb46d'],['#4c6c6c','#6a8680','#8c9f8b','#b0bba0']
];
function sill(g,w){box(g,'#887062',-w,-4,w*2,8);box(g,'#bf9c81',-w+1,-4,2*w-2,3);box(g,'#e1ba91',-w+2,-4,2*w-4,1);}
function wall(g,l,y,w,h,tone='lime',id=0){
 const p=tone==='blush'?['#ad776d','#d4a284','#e8b99a','#f0c9a0','#fff0c8']:tone==='sand'?['#a78666','#ceb292','#ddc7a6','#ead4b0','#fff2c8']:['#998579','#cbb29a','#e9d8b7','#f2e5c7','#fff6da'];
 box(g,p[0],l,y,w,h);box(g,p[2],l+2,y,w-4,h-1);box(g,p[3],l+3,y,w-7,Math.max(1,h-9));
 box(g,p[1],l+2,y+1,w-4,4);box(g,p[4],l+3,y+5,2,Math.max(1,h-8));
 box(g,p[1],l+2,y+h-6,w-4,4);
 for(let i=0;i<38;i++){
  const n=hash(id+i,w),x=l+4+n%Math.max(1,w-9),yy=y+6+((n>>>7)%Math.max(1,h-13));
  if(i%4===0)box(g,p[4],x,yy,1+n%4,1);
  else if(i%3===0){box(g,p[1],x,yy,2+n%6,1);box(g,p[2],x+1,yy+1,2+n%4,1);}
  else box(g,p[2],x,yy,1+n%4,1);
 }
 for(let r=0;r<2;r++)for(let x=l+r*5+2;x<l+w-7;x+=10){
  box(g,stone[1+(hash(x,id+r)%3)],x,y+h-8+r*4,9,3);
  box(g,stone[4],x,y+h-8+r*4,4);
 }
}
function roof(g,l,r,top,eave,c,style='hip',season=0){
 const h=eave-top,seed=hash(top,l),p=PALETTES[c]||PALETTES.clay;
 const slope=style==='gable'?(r-l-7)*.48: style==='hip'?18:style==='lean'?7:0;
 const ends=(f)=>style==='lean'?[l+Math.floor(slope*(1-f)),r-Math.floor(slope*(1-f)*.4)]:
  [Math.round(l+slope*(1-f)),Math.round(r-slope*(1-f))];
 for(let y=top;y<eave;y++){
  const f=(y-top)/h,[aa,bb]=ends(f),pp=(y-top)%5,row=Math.floor((y-top)/5),start=Math.floor((aa+row%2*4)/8)*8;
  box(g,pp===4?p[0]:p[2],aa,y,bb-aa+1,1);
  for(let i=start;i<=bb;i+=8){
   const q=hash(i+seed,row),xx=Math.max(i+1,aa+1),ww=Math.min(bb,i+7)-xx+1;
   if(ww>0){
    box(g,p[(pp===0?4:pp===4?1:2)+(q%4===0&&pp>0&&pp<4?1:0)],xx,y,ww,1);
    if(pp===0)box(g,p[q%5===0?5:3],xx,y,Math.min(ww,3));
    if(pp===1||pp===2)box(g,p[4],xx,y,1);
    if(season===3&&row<2&&q%5===0&&pp<2)box(g,'#e2ebdb',xx,y,Math.min(ww,4));
   }
  }
 }
 const [a,b]=ends(0);
 if(style==='flat'||style==='hip'||style==='lean'){box(g,p[0],a-2,top-2,b-a+5,4);box(g,p[5],a-1,top-2,b-a+2);}
 box(g,p[0],l-2,eave,r-l+5,5);box(g,p[1],l-2,eave,r-l+5,2);box(g,p[4],l+1,eave,r-l-1,1);
 for(let x=l+3;x<r-1;x+=8)box(g,p[3],x,eave+3,4);
}
function glass(g,x,y,w,h,shutter='teal',arch=false){
 const p=shutter==='blue'?['#304d6d','#4b7599','#83aac3']:shutter==='green'?['#426154','#678466','#9eaf76']:['#3c5a62','#4b8789','#8bb7a4'];
 box(g,stone[0],x-1,y+1,w+2,h);box(g,'#53526b',x,y+1,w,h);
 box(g,'#70a6ac',x+2,y+2,w-4,h-5);box(g,'#9bcec2',x+2,y+2,w-5,3);
 line(g,'#c8d6b7',x+2,y+7,x+5,y+4,1);box(g,'#e5c48f',x+Math.round(w/2),y+2,1,h-3);
 box(g,'#e5c48f',x+1,y+Math.round(h/2),w-2,1);
 if(arch)poly(g,stone[2],[[x-2,y+2],[x,y-2],[x+3,y-4],[x+w-3,y-4],[x+w,y-2],[x+w+2,y+2],[x+w-1,y+2],[x+w-4,y],[x+4,y],[x+1,y+2]]);
 else{
  for(const u of [x-6,x+w+1]){
   box(g,p[0],u,y+1,5,h-2);
   for(let v=y+2;v<y+h-2;v+=3){box(g,p[1],u+1,v,4,2);box(g,p[2],u+1,v,3,1);}
  }
 }
 box(g,stone[0],x-3,y+h,w+6,3);box(g,stone[3],x-3,y+h,w+6,1);
}
function woodDoor(g,w=21,h=26,type='wood'){
 const x=-Math.floor(w/2),y=-h;
 const p=type==='blue'?['#314f66','#547b89','#83a799','#b8c5a5','#f4c884']:
  type==='green'?['#425a53','#548473','#79977a','#a7aa81','#f5cb91']:WOOD;
 poly(g,stone[0],[[x-3,0],[x-3,y+2],[x+1,y-2],[x+w-1,y-2],[x+w+3,y+2],[x+w+3,0]]);
 poly(g,p[0],[[x,0],[x,y+4],[x+3,y],[x+w-3,y],[x+w,y+4],[x+w,0]]);
 for(let j=x+2;j<x+w-1;j+=4){
  const u=j-x,dy=Math.max(0,3-Math.min(u,w-u));
  box(g,p[1],j,y+2+dy,3,h-2-dy);box(g,p[2],j,y+3+dy,1,h-4-dy);
 }
 if(type==='blue'||type==='green'){box(g,'#344e5f',x+4,y+4,w-8,8);box(g,'#83b1af',x+5,y+6,w-10,4);box(g,'#d7c89b',-1,y+5,1,6);}
 box(g,p[3],x+1,-10,w-2,2);box(g,p[4],x+w-5,-13,2,2);sill(g,Math.ceil(w/2)+4);
}
function pot(g,x,y,season,type='ivy'){
 const p=LEAVES[season],seed=hash(x,y);
 poly(g,'#97655b',[[x-6,y-9],[x+7,y-9],[x+5,y],[x-4,y]]);
 box(g,'#bd8368',x-6,y-9,13,3);box(g,'#e6a988',x-5,y-9,10,1);
 box(g,'#ca8d70',x-3,y-6,5,4);
 for(let i=0;i<18;i++){
  const n=hash(i,seed),u=x+(n%13)-6,v=y-8-((n>>>8)%Math.max(1,(type==='lemon'?17:13)-Math.abs(u-x)));
  box(g,p[0],u,v,3,2);box(g,p[1+n%3],u,v,2,1);
  if(i%5===0&&season!==3)box(g,type==='lemon'?'#fad483':'#e4a494',u+1,v,2,2);
 }
}
function pipe(g,x,y,w=11,h=28,color='brick'){
 const p=color==='iron'?['#465364','#5e7180','#92a29f','#d3c09d']:['#8f5a53','#ad745d','#d9a681','#f4c798'];
 box(g,p[0],x,y,w,h);box(g,p[1],x+1,y+1,w-3,h-2);
 for(let j=3;j<h-1;j+=4){box(g,p[2],x+2,y+j,w-4,2);if(j%3===0)box(g,p[1],x+w-4,y+j,2,3);}
 box(g,p[0],x-2,y-2,w+4,5);box(g,p[3],x-2,y-2,w+4,1);
}
function rails(g,x,y,w){
 for(let u=x;u<x+w;u+=6){box(g,'#566263',u,y,2,13);box(g,'#a4a69a',u,y+1,1,11);}
 box(g,'#526063',x-2,y,w+4,2);box(g,'#adab96',x-2,y,w+4,1);
 box(g,stone[0],x-3,y+12,w+6,5);box(g,stone[3],x-3,y+12,w+6,2);
}
function beam(g,x,y,w,h){box(g,WOOD[0],x,y,w,h);box(g,WOOD[1],x+1,y+1,w-2,h-1);box(g,WOOD[3],x+1,y,w-2,1);}
function trellis(g,x,y,w,h,seas){
 const p=LEAVES[seas];
 for(let u=x;u<x+w;u+=7)beam(g,u,y,2,h);
 for(let v=y;v<y+h;v+=7)beam(g,x,v,w,2);
 for(let i=0;i<24;i++){
  const n=hash(i,x),u=x+n%w,v=y+((n>>>7)%h);
  box(g,p[n%4],u,v,3,2);if(i%6===0&&seas!==3)box(g,'#dda594',u,v,2,2);
 }
}
function facade(g,id,s){
 // Low hand-pixelled shadow, no ink outline around the whole silhouette.
 for(let i=0;i<7;i++)box(g,i<3?'#3e5b5148':'#53675937',-54+i*2,-i,111-i*3);
 if(id==='lemon'){
  wall(g,-51,-48,102,48,'lime',1);wall(g,-55,-31,29,30,'sand',2);pipe(g,-33,-84,13,21);
  roof(g,-54,49,-73,-46,'clay','hip',s);roof(g,-57,-22,-48,-30,'sienna','lean',s);
  glass(g,-23,-36,12,13,'green');glass(g,22,-34,16,15,'green',true);
  woodDoor(g,20,25,'green');pot(g,-39,-1,s,'lemon');pot(g,43,-1,s,'lemon');
 }else if(id==='alba'){
  wall(g,-50,-51,100,51,'lime',3);wall(g,15,-79,36,68,'lime',4);
  roof(g,-54,16,-65,-46,'sienna','lean',s);
  for(let x=14;x<52;x+=7)box(g,'#efdbc1',x,-86,5,7);
  box(g,'#ad9e98',14,-80,39,3);box(g,'#f3e5ce',13,-81,41,2);
  glass(g,27,-69,11,15,'blue',true);glass(g,-34,-35,16,14,'blue');glass(g,29,-35,11,15,'blue',true);
  poly(g,'#bea6a0',[[-16,-26],[-16,-33],[-10,-37],[10,-37],[16,-33],[16,-26],[12,-28],[10,-31],[-10,-31],[-12,-28]]);
  woodDoor(g,20,26,'blue');pot(g,-44,-1,s);pot(g,45,-1,s);
 }else if(id==='slope'){
  wall(g,-51,-49,103,49,'blush',5);wall(g,-48,-17,95,16,'sand',6);pipe(g,31,-87,12,22);
  roof(g,-55,56,-71,-47,'rose','hip',s);
  glass(g,-32,-36,18,14,'green');glass(g,19,-37,17,15,'green',true);
  for(let x=-53;x<-15;x+=11)box(g,stone[(hash(x,4)%3)+1],x,-11,10,4);
  for(let i=0;i<3;i++){box(g,stone[0],15+i*11,-5+i,12,4);box(g,stone[3],15+i*11,-5+i,11,1);}
  woodDoor(g,21,24);pot(g,-43,-2,s);
 }else if(id==='lookout'){
  wall(g,-48,-66,98,66,'sand',7);wall(g,-54,-80,33,78,'lime',8);
  roof(g,-24,55,-86,-63,'sienna','hip',s);roof(g,-57,-17,-103,-77,'clay','hip',s);
  for(let x=-15;x<=38;x+=18)glass(g,x,-61,13,16,'teal',true);
  rails(g,-18,-47,68);glass(g,-44,-67,12,15,'teal',true);glass(g,-40,-27,14,13,'teal');
  glass(g,27,-27,13,13,'teal');woodDoor(g,20,25,'blue');pot(g,41,0,s);
 }else if(id==='courtyard'){
  wall(g,-53,-40,106,40,'blush',9);wall(g,-53,-50,37,44,'sand',10);wall(g,19,-48,34,41,'lime',11);
  roof(g,-56,-14,-65,-45,'sienna','hip',s);roof(g,16,57,-60,-44,'clay','lean',s);
  for(let i=0;i<5;i++)beam(g,-16+i*7,-43,5,4);
  trellis(g,-15,-40,30,12,s);glass(g,-39,-35,13,14,'green',true);glass(g,26,-32,13,14,'green',true);
  woodDoor(g,26,27,'green');pot(g,-23,-1,s);pot(g,23,-1,s);pot(g,47,-2,s);
 }else if(id==='store'){
  wall(g,-51,-46,103,46,'lime',12);wall(g,-23,-55,47,19,'sand',13);pipe(g,30,-82,12,19);
  roof(g,-55,55,-66,-44,'clay','hip',s);
  box(g,WOOD[0],-16,-45,33,9);box(g,'#dee3bb',-15,-44,31,6);
  for(const u of [-12,-6,0,6,12])box(g,'#688778',u,-42,3,1);
  for(let j=0;j<12;j++){
   const x=-54+j*9,p=j%2?['#c2af8c','#eddec0','#f8eaca']:['#4d746b','#789b84','#a7b49a'];
   poly(g,p[0],[[x,-34],[x+9,-34],[x+8,-26],[x+1,-26],[x+1,-24],[x+7,-24],[x+8,-26],[x+8,-28]]);
   box(g,p[1],x,-35,9,8);box(g,p[2],x,-35,8,2);box(g,p[0],x+1,-27,7,2);
  }
  glass(g,-41,-21,23,12,'green');glass(g,18,-21,23,12,'green');
  woodDoor(g,20,24,'green');
  for(const x of [-49,34]){beam(g,x,-7,15,7);for(let j=0;j<5;j++)box(g,['#ddae63','#789877','#d78f73'][j%3],x+1+j*2,-9-(j%2),3,3);}
 }else if(id==='smith'){
  wall(g,-50,-46,103,46,'sand',14);wall(g,-51,-26,20,26,'sand',15);
  pipe(g,24,-95,17,36,'iron');pipe(g,45,-67,12,36,'iron');
  roof(g,-54,56,-69,-42,'cool','lean',s);
  for(let x=-51;x<55;x+=12)beam(g,x,-41,5,5);
  for(let x=-50;x<50;x+=10)box(g,stone[1+hash(x,9)%3],x,-35,8,3);
  glass(g,-41,-32,17,14,'blue');glass(g,22,-34,16,15,'teal',true);
  woodDoor(g,27,27,'wood');
  box(g,'#696674',25,-15,21,3);line(g,'#5b6268',29,-15,29,-3,2);line(g,'#5b6268',34,-15,34,-8,2);
  box(g,'#929d98',28,-12,2,4);box(g,'#b3b8a2',38,-12,3,2);
  beam(g,-47,-8,13,7);box(g,'#707a79',-44,-11,6,3);
 }
}
function find(k,o){
 if(o?.map!=='town'||!['farmhouse','shop','villa','forge'].includes(k))return null;
 return selected.find(([label])=>o.label===label||o.label?.startsWith(label+' '))?.[1]||null;
}
export function drawVillageHouse(g,k,x,y,o={},season=o.season){
 const id=find(k,o);if(!id)return false;
 const s=typeof season==='number'?Math.max(0,Math.min(3,season|0)):SEASONS[season]??0,key=id+'/'+s;
 if(!cache.has(key)){
  let c=null;
  if(typeof OffscreenCanvas==='function')c=new OffscreenCanvas(W,H);
  else if(typeof document!=='undefined'&&typeof document.createElement==='function'){
   c=document.createElement('canvas');c.width=W;c.height=H;
  }
  const pen=c?.getContext('2d');if(!pen)return false;
  pen.translate(ANCHOR_X,ANCHOR_Y);facade(pen,id,s);cache.set(key,c);
 }
 g.drawImage(cache.get(key),x+16-ANCHOR_X,y+26-ANCHOR_Y);
 return true;
}
