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

function bird(p,isDuck,t,seed){
 const b=avian[isDuck?'duck':'chicken'];
 const step=pulse(t,210,1,seed),head=pulse(t,300,1,seed),tail=pulse(t,310,1,seed*1.23);
 p('#2736223b',10,24,16,2);p('#2b38282a',13,26,10,1);
 p(b.feet,15,22,1,3+step);p(b.feet,15,24+step,3,1);p(b.billTip,17,24+step,2,1);
 p(b.feet,21,22,1,3-step);p(b.feet,20,24-step,4,1);p(b.bill,23,24-step,1,1);
 // The flat little undertail is separate from the scalloped ends of the wing.
 p(b.shadow,8,13+tail,4,6);p(b.deep,7,12+tail,5,4);p(b.wing,8,11+tail,4,2);
 p(b.flank,11,12,10,2);p(b.back,12,11,7,1);p(b.shadow,11,20,13,2);
 p(b.flank,10,15,15,5);p(b.flank,13,22,9,1);
 p(b.back,11,14,12,4);p(b.curl,12,13,7,1);
 p(b.wing,12,16,8,3);p(b.flank,14,19,7,1);
 p(b.deep,14,20,4,1);p(b.deep,11,18,3,1);p(b.curl,13,15,3,1);p(b.back,15,18,4,1);
 p(b.flank,22,11,4,8);p(b.back,22,10,3,5);
 if(isDuck){
   p(b.flank,21,5+head,6,6);p(b.curl,21,4+head,5,2);
   p(b.back,23,6+head,5,3);p(b.flank,25,9+head,3,2);
   p(b.bill,26,9+head,5,2);p(b.billTip,27,9+head,4,1);
   p('#344536',25,6+head,1,2);p('#fcf5c5',24,6+head,1,1);
   p('#fff6de',22,12,3,1);
 }else{
   p('#ab6155',21,4+head,2,3);p('#ce7561',23,3+head,2,4);p('#e38a68',25,4+head,1,2);
   p(b.flank,20,7+head,7,6);p(b.curl,21,6+head,5,2);
   p(b.back,21,8+head,6,3);p(b.curl,22,8+head,2,2);
   p(b.bill,26,9+head,4,2);p(b.billTip,27,9+head,3,1);
   p('#4e4934',25,8+head,1,2);p('#ecddaa',24,8+head,1,1);
   p('#b96c57',25,12+head,2,2);p('#d8886b',24,13+head,1,2);
 }
}

function slime(p,t,alert){
 const smo=pulse(t,170,1);
 p('#222d2e72',6,24,21,2);p('#1c28334b',9,26,15,1);
 p('#42664f',9,20,16,5);p('#5b8d5e',6,19,21,4);p('#5b8d5e',27,22,2,2);
 p('#74a56d',7,18,18,4);p('#75ab73',9,13+smo,15,5-smo);
 p('#89b975',11,11+smo,11,2);p('#9ccd7d',14,10+smo,6,1);
 p('#aace8e',10,14+smo,9,3);p('#c3dc9c',12,13+smo,5,1);
 p('#76aa70',8,20,4,2);p('#a6bc75',10,21,3,1);p('#a2c782',20,19,5,2);
 p('#43634d',9,23,2,1);p('#4a7157',20,22,4,2);p('#446a51',12,23,5,1);
 p(alert?'#af6453':'#4c6455',12,18+smo,2,2);p(alert?'#af6453':'#4c6455',18,18+smo,2,2);
 p('#54765d',15,21,3,1);p('#cbd282',15,12+smo,2,1);
}
function bat(p,t,alert){
 const bob=pulse(t,200,2),flap=pulse(t,95,4);
 p('#1d273666',8,25,17,3);p('#24273545',11,28,11,1);
 // Scalloped membranes, lit spars, and distinct hinges at the shoulders.
 for(const d of [-1,1]){
  const wing=(c,start,y,w,h)=>p(c,d===1?16+start:16-start-w,y+bob,w,h);
  wing('#514663',5,9,8,6);wing('#66577a',9,7+flap,12,5-flap);
  wing('#7e648f',11,7+flap,9,3);wing('#665376',18,5+flap,4,3);
  wing('#a389a0',13,8+flap,6,1);wing('#8e719b',7,10,8,2);
  wing('#946b89',11,12,6,4);wing('#855d83',13,15,3,3);
  wing('#6c5278',16,13,3,3);wing('#ae8b9b',9,12,4,1);
  wing('#554666',17,12,4,1);wing('#53425f',20,11,2,3);
  wing('#b296a7',19,7+flap,2,1);wing('#584660',7,14,2,3);
 }
 p('#675075',12,8+bob,4,10);p('#675075',17,8+bob,4,9);
 p('#765887',11,12+bob,11,6);p('#997193',13,13+bob,7,7);
 p('#bd939e',14,18+bob,5,2);p('#ba8298',13,10+bob,2,2);p('#ba8298',18,10+bob,2,2);
 const eye=alert?'#ffb06d':'#efd0a0';p(eye,13,14+bob,2,2);p(eye,18,14+bob,2,2);
 p('#4a3e57',15,16+bob,3,1);p('#ead4b6',15,17+bob,1,1);
}
function spirit(p,t,alert){
 const rise=pulse(t,285,2),curl=pulse(t,181,1);
 p('#142d3764',7,24,19,3);p('#22455256',11,27,13,1);
 p('#5b8f957f',6,19+rise,5,2);p('#77acaa8a',22,17+rise,4,2);
 p('#3e737d',10,10+rise,14,9);p('#4f929a',8,13+rise,16,6);
 p('#609d9f',9,17+rise,14,4);p('#83b7b2',11,12+rise,11,4);
 p('#b9d5bd',12,9+rise,10,5);p('#ccdec2',13,6+rise,6,4);
 p('#f5e4bd',14,3+rise,4,3);p('#d4dac0',19,8+rise,2,1);
 p('#91bcb1',10,11+rise,3,4);p('#d1dfa8',13,12+rise,8,1);
 p('#8ab5b0',9,19+rise,5,3);p('#9cc5b9',12,21+rise,6,1);
 p('#77aaae',15+curl,22+rise,6,2);p('#5d969b',17+curl,24+rise,3,1);
 p('#638d8d',5,17+rise,4,2);p('#adc9b3',5,16+rise,2,1);p('#79aaaa',21,20+rise,4,2);
 const eye=alert?'#f0ab77':'#456774';p(eye,13,14+rise,2,2);p(eye,19,14+rise,2,2);
 p('#eff2ce',13,14+rise,1,1);p('#eff2ce',19,14+rise,1,1);p('#6f8f94',16,17+rise,2,1);
 p('#a5d5bf84',5,22+curl,1,1);p('#b3dacc9a',25,23+curl,2,1);
}
function fish(p,k,t){
 const [shade,mid,body,lit,fin]=fishColors[k]||fishColors.fish,bob=pulse(t,240,1),tail=pulse(t,115,2);
 const f=(c,x,y,w,h)=>p(c,x,y+bob,w,h);
 f(shade,4,8+tail,4,8);f(mid,3,10+tail,4,5);f(fin,3,8+tail,3,2);f(fin,3,14+tail,3,2);
 f(shade,6,11,6,3);f(mid,7,12,3,1);f(fin,13,6,6,2);f(mid,11,7,8,3);f(fin,17,16,5,3);
 f(shade,8,10,17,6);f(mid,12,8,11,2);f(mid,24,11,4,3);
 f(body,11,10,14,6);f(lit,16,13,11,3);f(body,12,15,9,2);
 f(mid,10,12,4,2);f(mid,14,10,3,1);f(lit,17,9,4,1);
 f(fin,14,12,4,1);f(fin,17,11,3,1);f(shade,22,11,2,2);f(lit,22,11,1,1);
 f(mid,24,14,4,1);f(lit,2,8,1,1);
}
function torch(g,p,x,y,t){
 const flicker=pulse(t,95,1),glow=g.createRadialGradient(x+16,y+5,1,x+16,y+5,65);
 glow.addColorStop(0,'#ffb95b96');glow.addColorStop(.38,'#f49b5332');glow.addColorStop(1,'#e9984600');
 g.fillStyle=glow;g.fillRect(x-49,y-60,130,130);
 p('#29273655',10,24,14,2);p('#50382e',14,10,4,15);p('#8b5a47',14,12,2,11);p('#c4915f',14,12,1,8);
 p('#ba885e',18,11,1,11);p('#493d44',12,10,8,3);p('#ac7957',13,11,6,1);p('#514044',13,13,6,2);
 p('#a64d51',12,6,8,5);p('#b66d50',13,4,7,6);p('#e28d50',13,2+flicker,5,7-flicker);
 p('#f6ad56',14,1+flicker,4,9-flicker);p('#ffcf6e',15,3+flicker,3,6-flicker);p('#ffe3a2',16,5,2,4);
 p('#f6b667',16,-2+flicker,1,2);if(t)p('#f4ba7e88',18,-3-flicker,1,1);
}
function stairway(p,up){
 p('#353a45',-3,3,38,21);p('#565665',0,1,33,24);p('#675d64',2,2,28,22);
 p('#322f3b',5,4,24,18);p('#252735',6,7,22,14);p('#242b3a',8,7,17,16);
 p('#635b64',0,12,5,10);p('#a08678',2,6,4,10);p('#958075',26,5,4,11);
 p('#736771',27,14,4,9);p('#b79b80',1,21,30,3);p('#8e766d',3,24,28,2);
 p('#584c52',9,7,3,15);p('#987350',9,7,2,14);p('#584c52',22,7,3,15);p('#997658',22,7,2,14);
 for(let i=0;i<4;i++){const y=9+i*3;p(up&&i%2?'#b78c60':'#8d6a53',10,y,13,2);p('#ceb28a',12,y,10,1);}
 p('#b4987c',2,3,6,2);p('#81716e',7,3,5,2);p('#b08d78',26,3,4,3);p('#8d7a71',5,22,7,1);p('#e0b38b',9,23,6,1);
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
