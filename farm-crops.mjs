// Original field illustrations, in world pixels. A crop is rooted at (16,25)
// inside its cell. All stages keep the same root and footprint.
export const cropArtIds=Object.freeze(['turnip','radish','berry','wild','bean','snowpea','wheat','corn','melon','pumpkin','frost','beet','eggplant','potato']);
const cache=new Map(), soilCache=new Map();
const greens={
 turnip:['#244a49','#326a52','#4b8c56','#79a85c','#b2ca75'],
 radish:['#264e52','#346d65','#538d73','#7bb38b','#b2ca97'],
 berry:['#273f4e','#315b50','#498158','#73a057','#a9bd73'],
 wild:['#334b3c','#4f7150','#739650','#a1b364','#d0ca7f'],
 bean:['#2c4c49','#3c6b4c','#5a8b51','#86ad58','#bdd376'],
 snowpea:['#254c52','#3b6d6a','#548b7a','#7fada0','#b2ceaa'],
 wheat:['#374d3c','#59704a','#7d9255','#a5b266','#c4c487'],
 corn:['#2a4d3e','#44734b','#61964c','#87af57','#b7cb69'],
 melon:['#2f594d','#497b53','#679653','#97b260','#c4ca82'],
 pumpkin:['#39483d','#5f6c45','#888a4c','#a8a557','#d6c778'],
 frost:['#3d4d69','#5b6d8b','#7b91a2','#a5b2bf','#d3cdd5'],
 beet:['#324a45','#497459','#639365','#94b479','#c1cc90'],
 eggplant:['#3f4b51','#596d5e','#758c62','#9ca66f','#bec184'],
 potato:['#3b513e','#527345','#71965a','#98b067','#bdcb87']
};
const produce={
 turnip:['#956260','#c79977','#e8c190','#f7deaa','#fff2c7'],
 radish:['#843857','#b4596b','#d77c87','#e9a29d','#f6c7ae'],
 berry:['#6d354f','#a33d60','#c94f6a','#e07582','#ffb3a5'],
 wild:['#733e4f','#ad4552','#d86157','#ee8768','#fbd1aa'],
 beet:['#62314d','#873950','#a94759','#c76569','#e99583'],
 eggplant:['#45345b','#674677','#926397','#b580a5','#d7acb4'],
 potato:['#785745','#ab794d','#c89662','#deb279','#f3d299'],
 melon:['#346254','#52866b','#81aa76','#adbd7c','#dbd691'],
 pumpkin:['#864d4f','#b96042','#d98247','#eea65a','#fad073'],
 frost:['#525777','#7e7c9a','#a4a4b8','#d0bac7','#ecd4d5'],
 wheat:['#82704c','#a78a4f','#c8a05a','#e7bf73','#f9dda0'],
 corn:['#856b42','#b69046','#d5a74d','#ecc367','#f9df92'],
 bean:['#365a44','#597a4b','#80a454','#a8c069','#d7db83'],
 snowpea:['#315951','#42806c','#64a28a','#96c09c','#bfe0ac']
};
function mix(a,b,c=0){
 let n=Math.imul(a|0,1597334677)^Math.imul(b|0,3812015801)^Math.imul(c|0,1013904223);
 return ((Math.imul(n^(n>>>16),2246822519)>>>0)%65536)/65536;
}
function pen(g){
 const b=(c,x,y,w=1,h=1)=>{if(w>0&&h>0){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h);}};
 function p(c,points){
  const lo=Math.ceil(Math.min(...points.map(a=>a[1]))),hi=Math.floor(Math.max(...points.map(a=>a[1])));
  for(let y=lo;y<=hi;y++){
   const ends=[];
   for(let i=0;i<points.length;i++){
    const [x0,y0]=points[i],[x1,y1]=points[(i+1)%points.length];
    if((y0<=y&&y<y1)||(y1<=y&&y<y0))ends.push(x0+(x1-x0)*(y-y0)/(y1-y0));
   }
   ends.sort((a,b)=>a-b);
   for(let i=0;i+1<ends.length;i+=2){const x=Math.ceil(ends[i]),w=Math.floor(ends[i+1])-x+1;if(w>0)b(c,x,y,w);}
  }
 }
 function e(c,x,y,rx,ry){
  for(let i=-ry;i<=ry;i++){
   const k=Math.round(rx*Math.sqrt(1-i*i/(ry+.35)**2));b(c,x-k,y+i,2*k+1);
  }
 }
 function l(c,x,y,u,v,size=1){
  const n=Math.max(Math.abs(x-u),Math.abs(y-v),1);
  for(let i=0;i<=n;i++)b(c,x+(u-x)*i/n,y+(v-y)*i/n,size,size);
 }
 return {b,p,e,l};
}
const petal={
 lance:[[0,0],[.28,-.43],[.5,-.88],[.74,-.62],[.98,-.10],[.8,.40],[.53,.61],[.22,.44]],
 lobed:[[0,0],[.23,-.52],[.36,-.45],[.42,-.97],[.58,-.71],[.68,-1],[.81,-.55],[1,-.08],[.89,.44],[.71,.42],[.6,.81],[.36,.63],[.28,.34]],
 heart:[[0,0],[.13,-.65],[.38,-1],[.57,-.61],[.65,-.72],[1,-.05],[.79,.54],[.58,.65],[.4,1],[.15,.62]],
 blade:[[0,0],[.28,-.45],[.57,-.54],[.79,-.36],[1,0],[.71,.14],[.42,.51],[.2,.36]],
 spoon:[[0,0],[.36,-.35],[.53,-.77],[.76,-.85],[.92,-.52],[1,-.09],[.92,.55],[.73,.79],[.5,.58],[.28,.29]]
};
function leaf(P,c,x,y,dx,dy,w,type='lance'){
 const d=Math.hypot(dx,dy)||1, nx=dy/d*w,ny=-dx/d*w, shape=petal[type];
 const point=(u,v)=>[x+dx*u+nx*v,y+dy*u+ny*v];
 const points=list=>list.map(([u,v])=>point(u,v));
 P.p(c[0],points(shape));P.p(c[2],points(shape.map(([u,v])=>[.07+.8*u,.75*v])));
 P.p(c[3],points([[.12,0],[.48,-.56],[.74,-.48],[.89,-.1],[.64,.04],[.41,.2]]));
 if(d>6){P.l(c[3],...point(.18,.16),...point(.77,-.04));P.l(c[4],...point(.42,-.39),...point(.63,-.43));}
 if(type==='lobed'&&d>8){P.l(c[1],...point(.36,.3),...point(.58,.41));P.l(c[1],...point(.66,-.05),...point(.74,.37));}
}
function stalk(P,c,x,y,u,v,thick=1){
 P.l(c[0],x,y,u,v,thick);P.l(c[2],x-1,y-1,u-1,v);
 if(thick>1)P.l(c[3],x-1,y-2,u-1,v+2);
}
function blossom(P,x,y,c=['#b27a8b','#e6adb7','#f4e0b0'],s=1){
 const {b}=P;
 b(c[0],x-2*s,y-s,5*s,3*s);b(c[0],x-s,y-2*s,3*s,5*s);
 b(c[1],x-s,y-s,3*s,3*s);b(c[1],x-s,y-2*s,2*s,s);
 b(c[2],x-s,y-s,2*s,s);
}
function flesh(P,c,x,y,rx,ry,type='round'){
 const {p,e,l,b}=P;
 if(type==='taper'){
   const f=(t,q)=>[x+Math.round(t*rx),y+Math.round(q*ry)];
   p(c[0],[f(-.9,-.68),f(-.3,-1),f(.74,-.88),f(1,-.47),f(.67,.42),f(.18,.85),f(0,1.3),f(-.22,.84),f(-.67,.43),f(-1,-.18)]);
   p(c[2],[f(-.8,-.56),f(-.26,-.86),f(.66,-.72),f(.63,-.34),f(.3,.4),f(-.22,.74),f(-.61,.14)]);
   p(c[3],[f(-.73,-.5),f(-.33,-.74),f(.29,-.65),f(.22,-.26),f(-.33,.13),f(-.61,.04)]);
 }else{
   e(c[0],x,y,rx,ry);e(c[1],x,y-1,Math.max(1,rx-1),Math.max(1,ry-1));
   e(c[2],x-1,y-1,Math.max(1,rx-2),Math.max(1,ry-2));
   e(c[3],x-2,y-2,Math.max(1,rx-3),Math.max(1,ry-3));
 }
 b(c[4],x-Math.max(1,rx-2),y-Math.max(1,ry-1),Math.max(1,rx-3));
 if(type==='bulb'){l(c[1],x+1,y+ry-1,x+1,y+ry+2);b(c[3],x,y+ry,2);}
}
const rootFans={
 turnip:[[-9,-12,4],[-5,-18,4],[4,-17,4],[10,-12,4]],
 radish:[[-11,-10,3],[-7,-18,3],[0,-19,3],[7,-14,3],[10,-9,3]],
 beet:[[-10,-12,4],[-5,-20,4],[3,-22,4],[7,-16,4],[11,-12,3]]
};
function roots(P,id,stage,c,q,sway){
 const {b,l}=P;
 const fans=rootFans[id],scale=[.34,.62,.86,1][stage],hp=stage>=2?-5:-1;
 for(let i=0;i<fans.length;i++){
   if(stage===0&&i!==1&&i!==fans.length-2)continue;
   const [u,v,w]=fans[i],a=Math.round(u*scale*.43),t=Math.round(v*scale*.57);
   stalk(P,id==='beet'?q:c,0,hp,a,t,stage===3?2:1);
   leaf(P,c,a,t,Math.round(u*scale*.75)+(i%2?sway:0),Math.round(v*scale*.50),Math.max(1.7,w*scale),id==='beet'?'spoon':id==='radish'?'lobed':'spoon');
   if(id==='beet'&&stage>=2)l(q[3],a,t,a+Math.round(u*.26),t+Math.round(v*.31));
 }
 if(stage>=2){
   const shapes={turnip:[10,5,'bulb'],radish:[6,6,'taper'],beet:[8,5,'bulb']},[rx,ry,shape]=shapes[id],r=stage===2?.55:1;
   flesh(P,q,0,-Math.max(2,Math.round(ry*r)+1),Math.round(rx*r),Math.round(ry*r),shape);
   if(id==='turnip'){b('#96725e',-4,-10,8);b('#d39d86',-3,-9,6,2);}
   if(id==='radish'&&stage===3){b('#f2c7ad',-2,-2,3,2);b('#ed9e95',0,0,1,2);}
 }
}
function berries(P,id,stage,c,q,sway){
 const {b,l}=P;
 const branch=id==='berry'?[[-9,-11],[-4,-18],[5,-17],[11,-12],[4,-10]]:[[-10,-11],[-5,-8],[0,-15],[6,-10],[11,-7]];
 const scale=[.38,.67,.91,1][stage];
 for(let i=0;i<branch.length;i++){
  if(stage===0&&i!==1&&i!==2)continue;
  const [dx,dy]=branch[i],u=Math.round(dx*scale)+sway,v=Math.round(dy*scale),kind=id==='wild'?'lobed':'spoon';
  stalk(P,c,0,0,u,v,stage===3?2:1);
  leaf(P,c,u,v,dx<=0?-Math.round(5*scale):Math.round(6*scale),-Math.round(4*scale),2.6*scale,kind);
  leaf(P,c,Math.round(u*.73),Math.round(v*.64),dx<=0?4:-5,-4,2.1*scale,kind);
 }
 if(stage<2)return;
 const fruits=id==='wild'?[[-8,-7],[-2,-10],[3,-6],[9,-7]]:[[-8,-10],[-5,-7],[3,-13],[6,-10],[3,-6],[11,-8]];
 for(let i=0;i<fruits.length;i++){
  if(stage===2&&i%2)continue;
  const [u,v]=fruits[i],x=u+sway;
  if(stage===2){blossom(P,x,v,id==='wild'?['#b7897a','#f6d8ac','#ffffcf']:undefined);continue;}
  flesh(P,q,x,v,id==='wild'?3:2,id==='wild'?4:2,id==='wild'?'taper':'round');
  b(c[1],x-2,v-(id==='wild'?4:3),4);b(c[3],x-1,v-(id==='wild'?4:3),2);
  if(id==='wild'){b('#f8c381',x+1,v);b('#facb90',x-1,v+1);}
  else if(i%2===0)l(q[4],x-1,v-1,x,v-2);
 }
}
function legumes(P,id,stage,c,q,sway){
 const {b,l}=P,pea=id==='snowpea';
 if(!stage){stalk(P,c,0,0,pea?-2:1,-6);leaf(P,c,0,-4,-5,-4,2,'heart');leaf(P,c,pea?-2:1,-5,4,-3,2,pea?'spoon':'heart');return;}
 const top=[0,-14,-21,-27][stage],high=stage>=2;
 if(pea){
   l('#745452',-9,1,-7,top+3,2);l('#b28662',-10,0,-8,top+3);
   l('#745452',10,1,8,top+2,2);l('#bc956f',9,0,7,top+2);
   l('#947754',-8,top+6,10,top+7);l('#947754',-8,top+12,10,top+13);
 }else{
   l('#624448',-1,1,2,top,3);l('#b6865c',-1,0,2,top);
   if(high){l('#835d49',-8,top+5,9,top+3,2);l('#c7a677',-7,top+5,9,top+3);}
 }
 const vine=pea?[-8,2,5,-2,-5]:[1,-3,1,4,0];
 let u=0,v=0;
 for(let i=0;i<stage+2;i++){
   const x=vine[i]+(i>1?sway:0),y=-5-i*(pea?4:5)+(i>=3&&!pea?2:0),dir=(i%2?1:-1);
   stalk(P,c,u,v,x,y,2);u=x;v=y;
   leaf(P,c,x,y,dir*(pea?5:7),-4,pea?2.5:3.3,pea?'spoon':'heart');
   leaf(P,c,x,y,dir*-5,pea?-5:-3,2.5,pea?'spoon':'heart');
   if(i===stage+1){P.l(c[3],x,y,x+2,y-3);b(c[4],x+1,y-4,2);}
   if(high&&(i===1||i===2||i===3)){
     const a=x+dir*4,z=y-1;
     if(stage===2){blossom(P,a,z,pea?['#a38c9a','#e0c6d1','#f5e4ce']:undefined);continue;}
     P.p(q[0],[[a,z-2],[a+2,z-1],[a+dir*3+2,z+4],[a+dir*2+1,z+8],[a+dir*2-2,z+6],[a-1,z+1]]);
     l(q[2],a,z-1,a+dir*2,z+5,2);l(q[3],a,z,a+dir*2,z+4);
     if(pea)for(let k=1;k<5;k+=2)b(q[4],a+Math.trunc(dir*k*.4),z+k);
   }
 }
}
function grain(P,id,stage,c,q,sway){
 const {b,p,l}=P,maize=id==='corn';
 const top=[8,15,23,29][stage],rows=maize?[[-7,4],[2,0],[8,7]]:[[-9,6],[-5,2],[-1,0],[4,4],[8,1],[11,7]];
 for(let j=0;j<rows.length;j++){
  if(stage===0&&j!==0&&j!==1&&j!==2||stage===1&&!maize&&j===5)continue;
  const [u,drop]=rows[j],x=Math.round(u*[.4,.74,.92,1][stage])+sway,y=-top+Math.min(stage?drop:2,drop),d=j%2?1:-1;
  stalk(P,stage===3&&!maize?q:c,Math.round(x*.48),0,x,y+1,maize&&stage>1?2:1);
  leaf(P,c,Math.round(x*.77),Math.round(y*.35),d*(maize?9:4),-5,maize?3.5:1.75,'blade');
  if(maize&&stage){leaf(P,c,x,Math.round(y*.61),-d*(6+stage),-7,2.6,'blade');}
  if(stage<2)continue;
  if(maize){
   const v=y+9+(j%2?1:-1),u0=x+(j===0?-1:2);
   p(q[stage===3?0:1],[[u0,v-5],[u0+3,v-4],[u0+4,v-1],[u0+3,v+5],[u0,v+7],[u0-2,v+2]]);
   for(let r=-3;r<=4;r+=2){b(q[2],u0-1,v+r,4);b(q[3],u0,v+r,2);}
   if(stage===3)b(q[4],u0,v-2,2,3);
   leaf(P,c,u0+1,v+5,d*3,-5,1.8,'blade');leaf(P,c,u0+1,v+5,-d*3,-6,1.8,'blade');l(q[1],u0+1,v-4,u0,v-7);
   l(stage===3?q[4]:c[4],x,y+3,x+d*3,y);
  }else{
   const k=stage===3?q:c;
   l(k[3],x,y-2,x,y+8);
   for(let i=0;i<4;i++){const Y=y+i*2;b(k[1],x-2,Y,5,2);b(k[2],x-2,Y,4);b(k[3],x-1+(i%2),Y,2);}
   b(k[4],x-1,y,2);b(k[4],x+1,y+4,2);
  }
 }
}
function vines(P,id,stage,c,q,sway){
 const {b,l,p}=P,orange=id==='pumpkin',s=[.36,.66,.9,1][stage];
 const fans=orange?[[-12,-11],[-5,-15],[8,-13],[13,-6]]:[[-12,-6],[-8,-12],[0,-15],[9,-11],[13,-5]];
 for(let i=0;i<fans.length;i++){
  if(stage===0&&i!==1&&i!==2)continue;
  const [u,v]=fans[i],x=Math.round(u*.61*s),y=Math.round(v*.54*s);
  stalk(P,c,0,-1,x,y,stage>=2?2:1);leaf(P,c,x,y,Math.round(u*.56*s)+sway,Math.round(v*.62*s),Math.max(2,s*(orange?5:4)),orange?'lobed':'heart');
 }
 if(stage<2)return;
 if(stage===2){blossom(P,-1,-8,['#b07153','#dfa77a','#ffdd96'],orange?2:1);if(!orange)blossom(P,8,-4,['#b19563','#d9c779','#f4e2a2']);return;}
 const x=orange?1:-1,y=orange?-7:-6;
 if(orange){
   for(const [u,v,a,k] of [[-6,1,5,5],[6,0,5,6],[-3,0,6,7],[3,0,6,7],[0,0,4,8]])flesh(P,q,x+u,y+v,a,k);
   b(q[4],x-3,y-6,3,2);b(q[3],x+3,y+3,3,2);
 }else{
   flesh(P,q,x,y,11,7);
   for(let i=-2;i<=2;i++){const X=x+i*4;l(q[1],X,y-5,X+i,y+4);l(q[2],X-1,y-5,X+i-1,y+3);}
   b(q[4],x-4,y-8,6,2);p(q[3],[[x-9,y-4],[x-5,y-7],[x-3,y-6],[x-6,y-2],[x-8,y]]);
 }
 stalk(P,c,x,y-7,x+2,y-11,3);b(c[4],x+1,y-12,3,2);
}
function frost(P,stage,c,q,sway){
 const {b,l}=P;
 const r=[.39,.69,.88,1][stage];
 for(const [u,v,w] of [[-11,-9,4],[-5,-15,4],[5,-14,4],[10,-7,3],[9,-3,3],[-8,-3,3]]){
  if(stage===0&&Math.abs(u)>6)continue;
  leaf(P,c,0,-2,Math.round(u*r)+sway,Math.round(v*r),Math.max(1.5,w*r),'spoon');
  if(stage>=2){const x=Math.round(u*r*.65)+sway,y=Math.round(v*r*.66)-1;l(c[4],x,y,x+Math.sign(u)*2,y-1);}
 }
 if(stage<2)return;
 const centers=stage===2?[[0,-9,4]]:[[-4,-12,4],[4,-11,5],[0,-17,5],[0,-10,7]];
 for(const [x,y,a] of centers){
  flesh(P,q,x+sway,y,a,a-1);
  b(q[4],x-2+sway,y-2,2);b(q[3],x+sway,y-4,2);
 }
}
function nightshades(P,id,stage,c,q,sway){
 const {b,l}=P,egg=id==='eggplant';
 const y=[0,-9,-18,-24][stage],pods=egg?[[-7,-12],[6,-15],[-7,-19],[7,-22]]:[[-10,-11],[-6,-15],[4,-15],[10,-9],[3,-19]];
 if(stage===0){if(egg){stalk(P,c,0,0,0,-5);leaf(P,c,0,-3,-5,-4,2,'heart');leaf(P,c,0,-4,6,-5,2.2,'heart');}else{leaf(P,c,0,-1,-5,-4,2.2,'spoon');leaf(P,c,0,-1,6,-3,2.2,'spoon');leaf(P,c,0,-3,1,-5,2,'spoon');}return;}
 if(egg)stalk(P,c,0,0,2+sway,y,3);
 const s=[.4,.65,.82,1][stage];
 for(let i=0;i<pods.length;i++){
   const [u,v]=pods[i],x=Math.round(u*s)+sway,Y=Math.round(v*s);
   stalk(P,c,egg?1:0,egg?Y+7:0,x,Y,2);
   leaf(P,c,x,Y,Math.sign(u)*(egg?7:5),-Math.round((egg?4:5)*s),stage===1?2.4:3.7,egg?'heart':'spoon');
   if(!egg||i>1)leaf(P,c,x,Y+2,-Math.sign(u)*5,-4,2.0,'spoon');
   if(stage===2&&i%2===0)blossom(P,x,Y-1,egg?['#95698f','#c598b5','#e7c6ab']:['#aab0a6','#ece1bf','#f0c271']);
   if(stage!==3||!egg||i>=3)continue;
   flesh(P,q,x,Y+6,4,i===1?6:5);
   l(q[4],x-2,Y+4,x-2,Y+7);
   b(c[0],x-2,Y,5,2);b(c[3],x-2,Y,3);b(c[2],x+1,Y+1,2,2);
 }
 if(stage===3&&!egg){
   for(const [u,v,a,k] of [[-7,-3,5,3],[5,-3,6,4],[-1,-1,5,3]]){
     flesh(P,q,u,v,a,k);b(q[1],u+1,v,2);b(q[0],u+2,v+1);b(q[4],u-1,v-1);
   }
 }
}
function bunch(P,id,stage,seed,sway){
 const c=greens[id],q=produce[id],jitter=seed%3-1;
 const off=(x)=>x+jitter;
 const p={b:(k,x,y,...d)=>P.b(k,off(x),y,...d),l:(k,x,y,u,v,...d)=>P.l(k,off(x),y,off(u),v,...d),p:(k,pts)=>P.p(k,pts.map(([x,y])=>[off(x),y])),e:(k,x,y,...d)=>P.e(k,off(x),y,...d)};
 p.e('#372d4270',2,1,[4,6,9,11][stage],2);
 p.e('#332e3a58',0,0,[3,5,7,8][stage],1);
 if(Object.hasOwn(rootFans,id))roots(p,id,stage,c,q,sway);
 else if(id==='berry'||id==='wild')berries(p,id,stage,c,q,sway);
 else if(id==='bean'||id==='snowpea')legumes(p,id,stage,c,q,sway);
 else if(id==='wheat'||id==='corn')grain(p,id,stage,c,q,sway);
 else if(id==='melon'||id==='pumpkin')vines(p,id,stage,c,q,sway);
 else if(id==='frost')frost(p,stage,c,q,sway);
 else nightshades(p,id,stage,c,q,sway);
}
export function drawCrop(g,x,y,o){
 const id=o.crop;if(!cropArtIds.includes(id))return false;
 const stage=Math.max(0,Math.min(3,o.stage|0)),seed=((o.seed|0)%9+9)%9;
 const sway=stage>0&&o.time?Math.round(Math.sin(o.time*.002+seed*3)*.65):0;
 const key=[id,stage,seed,sway].join('/');
 if(!cache.has(key)){
  const c=document.createElement('canvas');c.width=36;c.height=40;
  const ctx=c.getContext('2d');ctx.translate(18,34);
  bunch(pen(ctx),id,stage,seed,sway);cache.set(key,c);
 }
 g.drawImage(cache.get(key),x-2,y-9);
 return true;
}
export function drawFurrow(g,x,y,o,wet){
 const sides=o.soil||{},seed=((o.seed|0)%23+23)%23;
 const mask=(sides.n?1:0)|(sides.s?2:0)|(sides.w?4:0)|(sides.e?8:0);
 const key=seed+23*(mask+(wet?16:0));
 if(!soilCache.has(key)){
  const c=document.createElement('canvas');c.width=c.height=32;
  furrowTexture(c.getContext('2d'),0,0,sides,seed,wet);
  soilCache.set(key,c);
 }
 g.drawImage(soilCache.get(key),x,y);
}
function furrowTexture(g,x,y,{n,s,w,e},seed,wet){
 const {b}=pen(g);
 const p=wet?['#805448','#735148','#674543','#543e40','#91634e']:['#b97d4f','#ad7048','#a36743','#91563d','#c8915e'];
 for(let yy=0;yy<32;yy++){
  const left=w?0:Math.floor(mix(seed,yy>>1,1)*3)+(yy<2&&!n||yy>29&&!s?2:0);
  const right=e?0:Math.floor(mix(seed,yy>>1,2)*3)+(yy<2&&!n||yy>29&&!s?2:0);
  const a=n?0:Math.floor(mix(seed,3,yy)*2),z=s?0:Math.floor(mix(seed,4,yy)*2);
  if(yy<a||yy>31-z)continue;
  const row=yy%8;
  b(row===3||row===4?p[2]:row===5?p[3]:row===6?p[1]:p[0],x+left,y+yy,32-left-right);
  // Interrupt a few edges with small terraces and turned clods.
  for(let k=0;k<4;k++){
   let u=2+k*8+(mix(seed,yy>>1,k+37)*3|0);
   if(u>=left&&u+5<32-right&&mix(seed,yy,k+43)>.40)b(p[(row+1+k%2)%4],x+u,y+yy,2+(mix(seed,k,yy)*4|0));
  }
  if(!w&&yy%3!==1)b(p[4],x+left,y+yy,1);
  if(!e&&yy%3===1)b(p[3],x+31-right,y+yy,1);
 }
 for(let j=0;j<35;j++){
  const u=3+(mix(seed,j,5)*26|0),v=2+(mix(seed,j,7)*28|0);
  b(j%5===0?p[4]:p[j%4],x+u,y+v,1+(mix(seed,j,8)*4|0));
 }
 if(!s)for(let j=2;j<30;j+=2){
  const v=1+(mix(seed,j,9)*2|0);b(p[3],x+j,y+32-v,1+(j%4===0?1:0));
 }
}
