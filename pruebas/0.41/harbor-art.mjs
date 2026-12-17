/** Shore objects drawn for the Alisio, using the same tile anchor as field props. */
const I='#3c344a',W=['#584449','#79594e','#9e7157','#be8f61','#dba974','#f4c38b'];
const r=(g,c,x,y,w=1,h=1)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h);};
const l=(g,c,x,y,u,v,s=1)=>{const n=Math.max(Math.abs(x-u),Math.abs(y-v),1);for(let i=0;i<=n;i++)r(g,c,x+(u-x)*i/n,y+(v-y)*i/n,s,s);};
const shape=(g,c,p)=>{
 for(let y=Math.floor(Math.min(...p.map(a=>a[1])));y<Math.ceil(Math.max(...p.map(a=>a[1])));y++){
  const t=y+.5,X=[];
  for(let i=0;i<p.length;i++){
   const a=p[i],b=p[(i+1)%p.length];
   if(t>=Math.min(a[1],b[1])&&t<Math.max(a[1],b[1]))X.push(a[0]+(t-a[1])*(b[0]-a[0])/(b[1]-a[1]));
  }
  X.sort((a,b)=>a-b);
  for(let i=0;i<X.length;i+=2){const a=Math.ceil(X[i]),b=Math.floor(X[i+1]);if(a<=b)r(g,c,a,y,b-a+1);}
 }
};
function oval(g,c,x,y,w,h){for(let j=-h;j<=h;j++){const a=Math.round(w*Math.sqrt(1-(j/(h+.65))**2));r(g,c,x-a,y+j,2*a+1);}}
const rope='#b98e62',ropeLight='#e1b580';
export const harborPieces=Object.freeze([
 {x:30.3,y:18.9,kind:'harbor-lateen'}, {x:29.9,y:11.2,kind:'harbor-skiff'},
 {x:16.5,y:19.2,kind:'harbor-net'}, {x:28,y:15.5,kind:'harbor-cargo'},
 {x:20,y:16.3,kind:'harbor-post'}, {x:22.3,y:16.3,kind:'harbor-post'},
 {x:25.5,y:16.3,kind:'harbor-post'}, {x:28,y:16.3,kind:'harbor-post'}
].map(o=>Object.freeze(o)));
const lampXs=[20.55,21.45,22.35,23.25,24.15,25.05,25.95,26.85,27.75];
function boat(g,k,phase){
 const lateen=k==='harbor-lateen';
 const hull=lateen?['#33475a','#3f5b69','#477d81','#6f9691','#bcca9c']:['#433a53','#744e66','#a26a6e','#cc8c7c','#e4b390'];
 if(lateen){
  oval(g,'#24486071',8,5,50,12);oval(g,'#6f99a57b',-5,8,42,4);
  const a=[[-57,-10],[-44,-8],[-34,-16],[-13,-19],[14,-17],[37,-11],[51,-4],[42,8],[23,14],[1,16],[-21,13],[-42,4]];
  shape(g,hull[0],a);shape(g,hull[1],[[-49,-10],[-40,-7],[-34,-14],[-12,-17],[14,-15],[35,-10],[47,-4],[40,6],[24,12],[0,14],[-21,11],[-40,3]]);
  shape(g,hull[2],[[-36,-5],[-13,-9],[14,-8],[40,-4],[37,5],[21,10],[0,11],[-19,8],[-35,3]]);
  shape(g,W[1],[[-46,-9],[-30,-14],[-10,-16],[13,-13],[34,-10],[44,-4],[24,2],[5,4],[-14,3],[-33,-2]]);
  shape(g,W[2],[[-42,-9],[-24,-12],[-8,-13],[12,-11],[33,-8],[40,-4],[20,0],[4,2],[-13,0],[-31,-4]]);
  l(g,hull[3],-39,-8,-24,-13,2);l(g,hull[4],-24,-13,-10,-15,2);l(g,hull[4],-10,-15,13,-13,2);l(g,hull[3],13,-13,41,-5,2);
  l(g,hull[0],-38,3,-17,9);l(g,hull[3],-16,9,13,10);l(g,hull[3],19,9,34,5);
  for(const [x,y] of [[-30,-6],[-22,-4],[-13,-2],[0,0],[13,-2],[23,-3]]){r(g,W[3],x,y,4,2);r(g,W[0],x-1,y+2,6,1);}
  // High, asymmetric lateen sail, folded in the lee of the mast.
  r(g,W[0],-4,-67,4,67);r(g,W[3],-3,-66,2,64);
  l(g,W[0],-29,-61,32,-32,3);l(g,W[4],-28,-61,32,-33);
  shape(g,'#5c6872',[[-26,-59],[31,-33],[27,-27],[-4,-28],[-16,-34],[-23,-43]]);
  shape(g,'#b1b8a7',[[-24,-57],[26,-33],[22,-29],[-4,-30],[-15,-36],[-22,-44]]);
  shape(g,'#d7cdb3',[[-24,-57],[19,-37],[12,-33],[-6,-35],[-16,-42]]);
  shape(g,'#f1dfb8',[[-24,-57],[-9,-50],[-4,-42],[-14,-45],[-20,-51]]);
  l(g,'#858d8a',-19,-55,-13,-41);l(g,'#a9a396',-6,-49,-5,-34);l(g,'#c7bdab',9,-41,10,-33);
  l(g,rope,-25,-57,-34,-10);l(g,ropeLight,25,-30,39,-5);
  r(g,'#6f3f49',-4,-69,10,5);r(g,'#a45d60',-3,-69,8,2);r(g,'#c78572',-1,-69,3,1);
  oval(g,'#b88769',-30,-3,6,3);oval(g,'#694d49',-30,-3,4,2);r(g,'#dcb68a',-34,-4,5,1);
  r(g,'#3b4c59',13,-7,14,9);r(g,'#93896e',14,-8,12,4);r(g,'#cfa577',15,-8,9,1);
 }else{
  oval(g,'#254f656e',2,5,32,8);oval(g,'#78a6b887',2,10,25,2);
  shape(g,hull[0],[[-34,-9],[-24,-17],[-12,-21],[3,-22],[17,-18],[32,-10],[34,-4],[25,3],[9,9],[-10,9],[-26,4]]);
  shape(g,hull[1],[[-31,-9],[-24,-15],[-11,-18],[4,-19],[17,-15],[30,-9],[31,-4],[24,2],[9,7],[-10,7],[-25,3]]);
  shape(g,hull[3],[[-28,-9],[-23,-14],[-11,-17],[1,-18],[15,-14],[26,-9],[21,-5],[6,-2],[-7,-1],[-20,-4]]);
  shape(g,W[1],[[-23,-9],[-16,-13],[-5,-15],[4,-14],[16,-11],[21,-8],[9,-4],[-4,-3],[-15,-5]]);
  for(const [x,y] of [[-13,-8],[-5,-11],[6,-10]])l(g,W[3],x,y,x+8,y+5,3);
  l(g,hull[4],-28,-9,-18,-15,1);l(g,hull[4],-16,-16,1,-18,1);l(g,hull[2],4,-18,18,-13);l(g,hull[4],19,-13,26,-9);
  l(g,rope,-20,-6,5,-18);l(g,ropeLight,-10,-10,2,-16);
  l(g,W[0],-21,-4,17,-22,2);l(g,W[4],-19,-5,18,-22);shape(g,W[3],[[15,-21],[21,-27],[27,-30],[30,-29],[26,-24],[20,-21]]);
 }
 r(g,'#add0bf6d',-26+phase*2,11,12,1);r(g,'#95c2bd80',-4+phase*2,14,11,1);
}
function gear(g,k){
 if(k==='harbor-post'){
  oval(g,'#4e414342',1,2,10,3);r(g,W[0],-4,-14,9,17);r(g,W[2],-3,-13,7,15);r(g,W[3],-3,-13,2,14);r(g,W[4],-4,-15,9,2);
  r(g,W[0],-4,-9,10,2);r(g,rope,-5,-7,11,3);r(g,ropeLight,-4,-7,10,1);l(g,rope,4,-6,9,0);
 }else if(k==='harbor-net'){
  oval(g,'#5c55423e',2,2,18,4);
  shape(g,'#81765e',[[-18,-9],[-8,-18],[3,-15],[12,-9],[18,-3],[8,0],[-4,2],[-13,-3]]);
  for(let i=0;i<6;i++)l(g,i%2?rope:'#9a8463',-16+i*3,-9-i*1.1,-3+i*3,1-i*.62);
  for(let i=0;i<4;i++)l(g,'#c6a575',-13+i*5,-4-i*2,-6+i*5,-15+i*1.5);
  for(const [x,y] of [[-13,-8],[-6,-11],[3,-10],[12,-6]]){r(g,'#744a4e',x,y,5,2);r(g,'#b17f66',x+1,y,3,1);}
  oval(g,'#9b795a',15,-9,5,4);oval(g,'#e1b784',15,-10,4,3);oval(g,'#7f6957',15,-10,3,2);r(g,'#ddd1a9',12,-13,5,1);
 }else{
  oval(g,'#4e414352',0,2,20,5);r(g,W[0],-18,-20,22,22);r(g,W[2],-17,-19,20,19);r(g,W[3],-17,-19,20,4);
  for(let i=0;i<3;i++){r(g,W[1],-15,-14+i*5,17,1);r(g,W[4],-15,-12+i*5,16,1);}
  l(g,W[0],-17,-17,2,1,2);l(g,W[4],-16,-17,2,0);
  r(g,I,5,-19,13,21);r(g,W[1],6,-18,11,19);oval(g,W[4],11,-19,6,3);r(g,W[0],5,-11,13,2);r(g,W[0],5,-5,13,2);
  r(g,'#547774',-10,-24,8,5);r(g,'#8e9f87',-9,-24,6,2);r(g,'#c5ad84',-7,-23,3,1);
 }
}
const cache=new Map();
export function drawHarbor(g,k,x,y,o={}){
 if(!Object.hasOwn({ 'harbor-lateen':1,'harbor-skiff':1,'harbor-net':1,'harbor-post':1,'harbor-cargo':1 },k))return false;
 const marine=k==='harbor-lateen'||k==='harbor-skiff';
 const phase=o.time?Math.floor(o.time/250)%5:0,key=k+'/'+(marine?phase:0);let c=cache.get(key);
 if(!c){
  c=typeof OffscreenCanvas==='function'?new OffscreenCanvas(136,114):Object.assign(document.createElement('canvas'),{width:136,height:114});
  const p=c.getContext('2d');p.translate(68,86);
  if(marine)boat(p,k,phase);else gear(p,k);
  cache.set(key,c);
 }
 const lift=marine?[0,-1,-1,0,1][phase]:0;
 g.drawImage(c,Math.round(x+16-68),Math.round(y+26-86+lift));
 return true;
}
export function drawHarborLine(g,ox,oy,time,minute,glow=false){
 const at=Math.max(0,Math.min(1,(minute-1040)/180)),base=(x)=>[ox+x*32+12,oy+16*32-23+4*Math.sin((x-20.55)*1.3)];
 if(glow&&at===0)return;
 if(!glow){
   for(const x of [20.4,28]){
     const [a,b]=base(x),foot=oy+16*32+29;
     r(g,'#514454',a-2,b-2,5,foot-b+2);
     r(g,'#997459',a-1,b-1,2,foot-b);
     r(g,'#c49b6a',a-1,b-1,1,39);
     r(g,'#5d4854',a-3,b+1,7,3);r(g,'#c7a375',a-3,b,7,1);
     r(g,'#614b50',a-3,foot-5,8,2);r(g,'#ac8a65',a-2,foot-6,7,1);
   }
   for(let x=20.4;x<28;x+=.045){
     const [a,b]=base(x);r(g,'#675557',a,b,2,1);
   }
 }
 for(const [i,x] of lampXs.entries()){
  const [a,b]=base(x);
  if(!glow){
   r(g,'#63504e',a+1,b,1,4);r(g,'#68504d',a-2,b+3,6,8);r(g,at?'#e4b884':'#aa9f83',a-1,b+4,4,5);
   r(g,'#d4bf93',a-1,b+3,3,1);r(g,'#937257',a-2,b+9,6,1);
  }else{
   const pulse=at*(time ? .87+.13*Math.cos(time*.003+i*.6):.96);
   const p=g.globalAlpha;g.globalAlpha=p*pulse;
   oval(g,'#eeb8641e',a,b+8,11,9);oval(g,'#edb97438',a,b+8,7,6);
   r(g,'#fad998',a-1,b+5,4,4);r(g,'#fff2bf',a,b+5,2,2);
   for(let q=0;q<4;q++)r(g,q%2?'#e1ad7448':'#eec48357',a-3+((i+q)%3),b+55+q*3,7-q,1);
   g.globalAlpha=p;
  }
 }
}
