/* Painted, original in-world sprites for Valle del Alisio.
 * Pixel coordinates share the game’s 32×32 tile origin. Creature silhouettes follow
 * the old atlas footprint and feet stay within a pixel of their old ground anchor.
 */
const avian={
 chicken:{shadow:'#967558',flank:'#d7aa74',wing:'#eac685',back:'#f5d69c',curl:'#fff1c1',deep:'#b28c65',bill:'#e5a84e',billTip:'#ffd279',feet:'#b68554'},
 duck:{shadow:'#7d9d89',flank:'#c4cfad',wing:'#d1e4c5',back:'#eef1d3',curl:'#fcf8de',deep:'#a4bca7',bill:'#c99b58',billTip:'#f5cb73',feet:'#a87d51'},
};
const fishColors={
 fish:['#496d7c','#6ca29c','#b3cfa9','#dce9bd','#d8997a'],
 trout:['#506e77','#80a691','#baceaa','#e5e9c2','#db967e'],
 carp:['#785a57','#ba835f','#dcad70','#f0d696','#efc17d'],
 smelt:['#456e80','#77acc2','#b6d2cf','#e3efd7','#a1b7ab'],
 inkfish:['#4c3b64','#745a89','#b194a4','#ded4bf','#e39a98'],
 minnow:['#587381','#8b9b9d','#c2cabc','#e6e9d8','#aeb7a7'],
 eel:['#3c6468','#618e78','#9fb298','#e0e0a6','#a2b17c'],
};
const drawKinds=new Set(['chicken','duck','enemy','slime','bat','spirit','fish','trout','carp','smelt','inkfish','minnow','eel','torch','ladder','stairs','portal']);
const pulse=(t,period,a,offset=0)=>t?Math.round(a*Math.sin(t/period+offset)):0;

function poly(p,c,verts,dx=0,dy=0){
 const lo=Math.min(...verts.map(k=>k[1])),hi=Math.max(...verts.map(k=>k[1]));
 for(let y=lo;y<hi;y++){
   const k=y+.5,h=[];
   for(let i=0,j=verts.length-1;i<verts.length;j=i++){
     const [a,b]=verts[j],[u,v]=verts[i];
     if((b<=k&&v>k)||(v<=k&&b>k))h.push(a+(k-b)*(u-a)/(v-b));
   }
   h.sort((a,b)=>a-b);
   for(let i=0;i+1<h.length;i+=2){const u=Math.round(h[i]),v=Math.round(h[i+1]);p(c,u+dx,y+dy,v-u,1);}
 }
}

function bird(p,isDuck,t,seed){
 const b=avian[isDuck?'duck':'chicken'];
 const step=pulse(t,210,1,seed),head=pulse(t,300,1,seed),tail=pulse(t,310,1,seed*1.23);
 p('#2736223b',10,24,16,2);p('#2b38282a',13,26,10,1);
 if(isDuck){
   p('#a87548',12,22,2,2+step);p('#cb9a58',12,23+step,5,1);
   p('#a87548',21,22,2,3-step);p('#cf9d5a',21,24-step,5,1);
   poly(p,'#566b58',[[4,14],[7,15],[10,14],[19,14],[21,11],[21,6],[24,4],[28,4],[30,7],[30,11],[28,13],[27,18],[24,21],[18,23],[10,23],[6,21],[5,18]]);
   poly(p,'#a5b596',[[5,15+tail],[10,16],[13,13],[21,14],[24,16],[26,18],[23,21],[18,22],[10,21],[7,19]]);
   poly(p,'#decc9b',[[8,16],[12,14],[19,15],[22,17],[20,19],[15,20],[10,18]]);
   p('#efe1b3',11,15,7,1);p('#c4b786',11,18,4,1);p('#d8c29a',15,18,4,1);
   p('#8a9b91',8,20,7,1);p('#7ea09d',17,17,5,1);p('#4f777d',18,18,3,1);p('#b6c4a0',17,19,4,1);
   poly(p,'#396966',[[21,10],[21,6],[23,4],[27,4],[29,6],[29,10],[27,12],[23,12]],0,head);
   p('#588479',23,5+head,5,2);p('#6c9c84',24,5+head,3,1);
   p('#e6d3a8',23,11+head,4,2);p('#f4e3b7',24,11+head,3,1);
   p('#e1b063',28,8+head,5,2);p('#f2cc7d',29,8+head,4,1);p('#b98250',30,10+head,2,1);
   p('#304e4d',26,7+head,2,2);p('#f6dea4',26,7+head,1,1);
 }else{
   p(b.feet,15,21,1,4+step);p(b.feet,14,24+step,5,1);p(b.billTip,17,24+step,2,1);
   p(b.feet,21,21,1,4-step);p(b.feet,20,24-step,5,1);p(b.bill,23,24-step,1,1);
   poly(p,'#74574a',[[4,8+tail],[7,8+tail],[9,10],[10,13],[16,12],[20,10],[20,7],[22,5],[26,5],[28,8],[30,10],[27,13],[26,17],[24,21],[20,23],[12,23],[7,20],[5,16]]);
   poly(p,'#ce9e70',[[6,9+tail],[9,12],[11,14],[15,13],[20,12],[24,13],[25,17],[22,21],[16,22],[10,20],[7,17]]);
   poly(p,'#e5bd87',[[8,12],[11,14],[15,12],[19,13],[23,15],[23,18],[20,20],[14,20],[11,18],[9,16]]);
   poly(p,'#f1d29a',[[10,14],[14,13],[18,13],[20,15],[18,17],[13,18],[11,16]]);
   p('#fbe0ad',12,14,5,1);p('#eac283',12,16,4,1);p('#fff0bc',14,14,3,1);
   p('#b58d67',11,19,5,1);p('#bc9468',18,18,4,1);p('#f6d69d',19,14,3,1);
   p('#f7cf8e',9,20,3,1);p('#8b6955',8,8+tail,2,2);p('#f5d399',6,10+tail,2,1);
   poly(p,'#f0ca94',[[19,13],[20,8],[22,6],[26,6],[28,8],[27,11],[25,15],[22,17]],0,head);
   p('#f8dfae',22,7+head,4,1);p('#fff0bd',23,7+head,2,1);
   p('#a85950',21,5+head,2,2);p('#bc6557',23,3+head,2,3);p('#c87962',25,4+head,2,2);
   p('#e0a267',27,9+head,4,2);p('#f4c578',28,9+head,3,1);
   p('#584a41',26,8+head,1,2);p('#f9e3b4',25,8+head,1,1);
   p('#a45a52',25,12+head,2,3);p('#d1806a',24,13+head,1,2);
 }
}
function slime(p,t,alert){
 const smo=pulse(t,170,1);
 p('#222d2e72',6,24,21,2);p('#1c28334b',9,26,15,1);
 poly(p,'#3b5f50',[[5,21],[7,17],[8,14+smo],[11,10+smo],[17,9+smo],[21,11+smo],[23,14],[25,15],[26,19],[29,21],[27,24],[23,26],[10,26],[10,24],[5,24]]);
 poly(p,'#6e966a',[[6,20],[9,17],[10,14+smo],[13,11+smo],[18,10+smo],[21,13],[22,15],[25,17],[25,21],[28,22],[24,24],[19,23],[12,24],[9,23],[6,23]]);
 poly(p,'#8baa73',[[9,19],[11,15+smo],[14,13+smo],[17,12+smo],[20,14],[23,16],[23,20],[19,22],[12,22]]);
 p('#bed197',13,13+smo,4,1);p('#a6bf82',11,14+smo,3,2);p('#a4b778',20,16,3,2);
 p('#b6bd7e',6,21,3,1);p('#a4b578',24,20,3,1);p('#557a5d',10,24,4,1);
 p('#35534c',20,24,4,1);p('#d1bc7d',15,10+smo,2,2);p('#e2d9a0',16,9+smo,1,1);
 p('#506957',9,20,2,1);p('#adbc83',12,20,3,1);p('#5b7f5a',19,22,3,1);
 const eye=alert?'#bb6f55':'#425d52';p(eye,13,17+smo,2,2);p(eye,19,17+smo,2,2);
 p('#e8d3a2',13,17+smo,1,1);p('#e8d3a2',19,17+smo,1,1);p('#486759',16,21,3,1);
}
function bat(p,t,alert){
 const bob=pulse(t,200,2),flap=pulse(t,95,4);
 p('#1d273666',8,25,17,3);p('#24273545',11,28,11,1);
 for(const d of [-1,1]){
  const wing=(c,start,y,w,h)=>p(c,d===1?16+start:16-start-w,y+bob,w,h);
  const pts=vs=>vs.map(([x,y])=>[16+d*x,y+bob]);
  poly(p,'#483f58',pts([[4,13],[8,8],[15,5+flap],[23,6+flap],[21,12],[18,10],[17,16],[14,13],[12,19],[8,16],[5,19]]));
  poly(p,'#755976',pts([[6,12],[10,8],[16,6+flap],[21,7+flap],[18,10],[16,10],[15,14],[12,13],[11,16],[8,14]]));
  poly(p,'#906f82',pts([[8,11],[12,8],[18,7+flap],[17,9],[13,10],[12,12],[10,13]]));
  wing('#b093a4',12,8+Math.round(flap*.4),4,1);wing('#997d8d',10,11,3,1);
  wing('#a18497',18,7+flap,3,1);wing('#514260',15,11,2,2);
 }
 poly(p,'#574660',[[11,8],[14,8],[15,12],[17,12],[19,7],[21,9],[21,13],[23,16],[21,20],[18,21],[14,21],[11,19],[10,16],[12,13]],0,bob);
 p('#936e8b',12,13+bob,9,6);p('#ad8496',14,17+bob,6,3);p('#c1969f',15,19+bob,4,1);
 p('#b58596',13,9+bob,1,3);p('#b58596',19,9+bob,1,3);
 const eye=alert?'#f3a965':'#e5bfa2';p(eye,13,15+bob,2,2);p(eye,18,15+bob,2,2);
 p('#54465d',15,17+bob,3,1);p('#e8c5a6',15,18+bob,1,1);
}
function spirit(p,t,alert){
 const rise=pulse(t,285,2),curl=pulse(t,181,1);
 p('#142d3764',7,24,19,3);p('#22455256',11,27,13,1);
 poly(p,'#456776',[[7,17],[9,13],[10,8],[13,6],[14,3],[18,5],[19,7],[22,9],[24,12],[24,16],[26,18],[25,21],[22,20],[22,23],[18,24],[13,23],[12,20],[9,22],[6,20]],0,rise);
 poly(p,'#80a5a4',[[8,17],[11,12],[11,9],[15,5],[18,7],[20,9],[23,12],[23,16],[24,19],[20,19],[19,22],[15,21],[13,19],[10,20]],0,rise);
 poly(p,'#bad0b8',[[11,12],[12,8],[15,5],[18,7],[20,8],[20,11],[17,13],[13,13]],0,rise);
 p('#f0d8a8',14,5+rise,3,1);p('#e6ddbd',14,7+rise,4,1);p('#d8dec0',12,10+rise,4,1);
 p('#dae3c4',19,10+rise,2,1);p('#5e8991',21,15+rise,2,3);p('#648990',12,17+rise,3,2);
 p('#6d999a',16+curl,22+rise,5,2);p('#94b2a7',19+curl,23+rise,2,1);
 p('#c1cdb1a0',5,17+rise,2,1);p('#9cbdb6a0',25,22+curl,2,1);p('#cbd7b683',26,15+rise,1,1);
 const eye=alert?'#f0aa73':'#475e6e';p(eye,13,13+rise,2,2);p(eye,19,13+rise,2,2);
 p('#e3dcb4',13,13+rise,1,1);p('#e3dcb4',19,13+rise,1,1);p('#607d84',16,16+rise,2,1);
}
function fish(p,k,t){
 const [shade,mid,body,lit,fin]=fishColors[k]||fishColors.fish,bob=pulse(t,240,1),tail=pulse(t,115,2);
 const f=(c,x,y,w,h)=>p(c,x,y+bob,w,h);
 const q=(c,v)=>poly(p,c,v,0,bob);
 if(k==='eel'){
   q(shade,[[2,18+tail],[6,14+tail],[9,14],[13,17],[16,17],[20,12],[23,9],[28,10],[30,13],[26,16],[22,16],[18,21],[13,21],[9,18],[6,17+tail]]);
   q(mid,[[4,17+tail],[8,15],[13,18],[16,18],[21,13],[23,10],[28,11],[28,13],[24,14],[20,16],[17,19],[12,19],[8,16]]);
   f(body,22,12,5,1);f(lit,19,14,3,1);f(body,13,18,3,1);f(shade,26,11,2,2);f(lit,26,11,1,1);
   return;
 }
 if(k==='inkfish'){
   q(shade,[[13,9],[16,7],[22,7],[27,10],[28,14],[24,17],[21,18],[15,17],[11,15],[8,16],[5,14+tail],[3,15+tail],[3,13+tail],[7,11],[11,12]]);
   q(mid,[[12,10],[16,8],[23,8],[26,11],[25,14],[22,16],[16,16],[12,14]]);
   q(body,[[14,11],[18,9],[23,10],[24,12],[22,15],[18,15],[14,14]]);
   f(lit,16,10,6,1);f(fin,11,12,4,1);f(body,8,15,4,1);f(fin,3,14+tail,3,1);
   f(mid,6,17+tail,3,1);f(shade,23,11,2,2);f(lit,23,11,1,1);f(fin,19,14,3,1);
   return;
 }
 const tiny=k==='minnow',long=k==='smelt',round=k==='carp';
 const bodyTop=tiny?11:long?9:round?8:9,bodyBottom=tiny?16:long?16:round?20:18,head=tiny?23:long?29:27,root=tiny?11:long?8:9;
 const finY=round?5:long?8:6;
 q(shade,[[3,8+tail],[7,9+tail],[9,11],[root+3,bodyTop],[16,bodyTop],[20,bodyTop],[head-4,10],[head,12],[head,15],[head-4,bodyBottom-1],[15,bodyBottom],[root+1,bodyBottom-2],[8,14],[5,16+tail],[3,17+tail],[4,13]]);
 q(mid,[[4,10+tail],[7,11+tail],[8,12],[root+5,bodyTop],[head-6,bodyTop+1],[head-1,12],[head-1,14],[head-5,bodyBottom-1],[14,bodyBottom-1],[root+1,bodyBottom-3],[8,13],[5,15+tail]]);
 if(!tiny)q(fin,[[12,bodyTop+1],[round?16:14,finY],[round?22:18,finY+1],[22,bodyTop+1]]);
 q(body,[[root+3,bodyTop+2],[head-7,bodyTop+1],[head-2,12],[head-1,14],[head-9,bodyBottom-1],[root+3,bodyBottom-2],[root,13]]);
 const nearBottom=Math.max(14,bodyBottom-3);
 f(lit,root+3,nearBottom,head-root-7,1);f(lit,head-6,bodyBottom-2,4,1);
 f(lit,root+4,bodyTop+1,Math.max(3,head-root-10),1);f(fin,4,10+tail,2,1);
 f(fin,root+6,bodyTop+3,3,1);if(round){f(fin,root+5,14,2,1);f(fin,root+8,15,4,1);f(lit,root+6,16,5,1);}
 if(k==='trout'||k==='fish'){f(fin,13,12,2,1);f(fin,16,13,2,1);f(mid,19,12,2,1);f(fin,15,15,1,1);}
 if(long)f(lit,10,13,13,1);
 f(shade,head-4,11,2,2);f(lit,head-4,11,1,1);f(mid,head-3,14,3,1);
}
function torch(g,p,x,y,t){
 const flicker=pulse(t,95,1),lean=pulse(t,180,1),glow=g.createRadialGradient(x+16,y+5,1,x+16,y+5,65);
 glow.addColorStop(0,'#ffd18188');glow.addColorStop(.38,'#f49b5332');glow.addColorStop(1,'#e9984600');
 g.fillStyle=glow;g.fillRect(x-49,y-60,130,130);
 p('#29273655',10,24,14,2);p('#29273634',12,26,10,1);
 poly(p,'#4e3d3c',[[12,9],[20,9],[20,13],[18,15],[18,24],[13,25],[13,16],[11,13]]);
 p('#7e5848',14,14,3,11);p('#b98a5e',14,14,1,8);p('#a77855',16,16,1,4);p('#bd8d60',15,22,1,2);
 p('#63514b',11,10,10,2);p('#85654f',12,10,8,1);p('#9d7151',13,12,6,2);p('#c69966',13,12,6,1);
 p('#3e3639',13,14,6,1);p('#705649',14,11,2,1);p('#d19760',18,12,1,1);
 poly(p,'#ad5650',[[11,8],[12,4],[13,0+flicker],[15+lean,1+flicker],[16+lean,-2+flicker],[19,4],[21,8],[19,10],[13,10]]);
 poly(p,'#e89451',[[12,8],[14,2],[16+lean,0+flicker],[18,4],[19,8],[17,10],[14,10]]);
 poly(p,'#ffc671',[[14,9],[15,5],[17+lean,2+flicker],[18,6],[18,8],[16,10]]);
 p('#ffe4a3',16,6,2,3);p('#fff0b5',16,8,2,1);
 p('#e9a363',14+lean,-2+flicker,1,1);if(t)p('#f4ba7e88',18,-3-flicker,1,1);
}
function stairway(p,up){
 p('#292a395b',-2,24,36,3);
 poly(p,'#3b3d4d',[[0,5],[5,1],[27,1],[33,7],[33,23],[29,27],[2,26],[-2,22]]);
 poly(p,'#786b6d',[[2,6],[7,2],[26,2],[31,8],[31,23],[27,25],[4,24],[0,21]]);
 poly(p,'#302f3c',[[7,7],[10,4],[25,4],[27,8],[27,22],[22,23],[9,22],[6,18]]);
 poly(p,'#222635',[[8,7],[11,5],[24,5],[26,8],[25,21],[14,23],[9,20],[8,14]]);
 poly(p,'#9b8479',[[0,8],[3,4],[7,4],[8,8],[6,12],[4,12],[2,17],[0,16]]);
 poly(p,'#aa8d7b',[[23,3],[28,4],[30,7],[31,11],[29,14],[26,11],[26,7]]);
 p('#baa08a',4,4,4,1);p('#b0937e',6,3,6,1);p('#7f6d69',14,2,6,1);p('#a58a77',26,5,3,1);
 p('#625d67',0,17,5,6);p('#866e69',28,16,4,6);
 p('#b89b80',2,21,28,2);p('#8b766f',3,23,26,2);p('#ceac8b',5,21,7,1);
 p('#967d70',4,19,3,1);p('#a58b7b',26,18,3,1);p('#d7b190',21,22,5,1);
 const rail1=up?10:9,rail2=up?21:23;
 p('#59494b',rail1,7,3,15);p('#ad8258',rail1,7,2,14);p('#59494b',rail2,7,3,15);p('#ad8258',rail2,7,2,14);
 for(let i=0;i<4;i++){const y=9+i*3;const l=rail2-rail1;p(up&&i%2?'#b98d5d':'#886650',rail1+1,y,l,2);p('#d2b185',rail1+2,y,l-2,1);p('#695148',rail2-3,y+1,2,1);}
 p('#d5b68b',rail1,7,2,1);p('#d5b68b',rail2,7,2,1);p('#c7996d',rail1,13,1,7);p('#916e51',rail2,15,1,5);
}
/** Draw an original wildlife/object sprite in tile coordinates; unrelated kinds fall through. */
export function drawWildlife(g,k,x,y,o={}){
 if(!drawKinds.has(k)||k==='portal'&&o.map!=='mine')return false;
 const t=Number.isFinite(o.time)?o.time:0,seed=Number.isFinite(o.seed)?o.seed*.021:0;
 x=Math.round(x);y=Math.round(y);
 const p=(c,u,v,w,h)=>{if(w>0&&h>0){g.fillStyle=c;g.fillRect(x+u,y+v,w,h)}};
 if(k==='chicken'||k==='duck'){bird(p,k==='duck',t,seed);return true;}
 if(k==='torch'){torch(g,p,x,y,t);return true;}
 if(k==='ladder'||k==='portal'||k==='stairs'){stairway(p,k==='stairs'||o.type==='up'||o.dir==='up');return true;}
 if(k in fishColors){fish(p,Object.hasOwn(fishColors,o.type)?o.type:k,t);return true;}
 const type=k==='enemy'?o.type:k;
 if(type==='bat')bat(p,t,o.alert);else if(type==='spirit')spirit(p,t,o.alert);else slime(p,t,o.alert);
 if(o.alert){
  const bob=pulse(t,143,1);
  p('#543748',31,-4+bob,4,8);p('#df8059',32,-4+bob,2,6);p('#ffd58d',32,-4+bob,1,5);
  p('#d38161',32,3+bob,2,2);
 }
 return true;
}
