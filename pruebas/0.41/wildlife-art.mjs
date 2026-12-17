import {drawFauna} from './fauna.mjs';
/* Original painted wildlife for Valle del Alisio. Fauna is authored at 16×16
 * and placed at the original 32-logical-unit tile origin with two logical units
 * per art pixel. Cave props retain their own decorative world-size layer.
 */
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

/* Each was drawn directly as a 16×16 indexed sprite, not resampled.
 * Transparent border/ground anchor is part of every native frame. */
const native=(...rows)=>{
 if(rows.length>16||rows.some(r=>r.length>16))throw Error('Fauna frame exceeds 16×16');
 return Object.freeze(Array.from({length:16},(_,i)=>(rows[i]||'').padEnd(16,'.')));
};
const birds={
 chicken:[native(
   '',
   '...........rr',
   '..........rrr',
   '..........hFe',
   '..o......hFFTb',
   '..oh....hwFrr',
   '...ohhhhFwwFh',
   '...ohFFFFwwhh',
   '....ohFwFwFho',
   '....oohwFwhoo',
   '.....oohhwoo',
   '.......Lf.Lf',
   '......fTL.fTL',
   '.....sssssssss'
 ),native(
   '',
   '............r',
   '...........rr',
   '...........rF',
   '..o.......hFe',
   '...oh....hFFTb',
   '...ohhhhhFFrr',
   '...ohFFFwwwho',
   '....oFwFFwFho',
   '.....ohwFwhoo',
   '......ohhwoo',
   '.......L.Lf',
   '......fT.fTL',
   '.....sssssssss'
 ),native(
   '',
   '',
   '...............',
   '..o',
   '..oh',
   '...oh...hhhh',
   '...ohhhFwwFh',
   '...ohFFFFwwhhrr',
   '....ohFwFwwhhe',
   '....oohwFFhhFTb',
   '.....oohhwoo.r',
   '.......Lf.Lf',
   '......fTL.fTL',
   '.....sssssssss'
 )],
 duck:[native(
   '',
   '',
   '..........gg',
   '.........ogGg',
   '.........oGeGTb',
   '.........ogggbb',
   '..o.......ngg',
   '..ohhhhhhnggo',
   '...ohFFFhwFho',
   '....ohFFwjJoo',
   '....ooohhwoo',
   '......Ll..Lf',
   '.....fTL.fTLL',
   '.....sssssssss'
 ),native(
   '',
   '',
   '',
   '..........ggg',
   '.........ogGg',
   '.........oGeGTb',
   '..o.......gggbb',
   '..ohhhhhhnggo',
   '...ohFFFhwFho',
   '....ohFFwjJoo',
   '....ooohhwoo',
   '......Ll.Lf',
   '....fTLL.fTL',
   '.....sssssssss'
 ),native(
   '',
   '',
   '',
   '',
   '..o.......gg',
   '..oh.....ogGg',
   '...ohhh..oGeGTb',
   '...ohFFhhhgggbb',
   '....ohFFhwFng',
   '....ohhFwjJoo',
   '.....oohhwoo',
   '......Ll..Lf',
   '.....fTL.fTLL',
   '.....sssssssss'
 )],
};
const birdPaint={
 chicken:{o:'#7f5d4c',h:'#cfab78',F:'#f7d49c',w:'#e6bd84',r:'#bd665b',e:'#51483b',T:'#f4c985',b:'#d3975e',L:'#ab784d',f:'#c38e55',s:'#2e403c46'},
 duck:{o:'#4e6960',h:'#9cb99b',F:'#e4d3a9',w:'#c7c599',g:'#3d706b',G:'#68a393',e:'#2d504c',T:'#f1c87d',b:'#ce995f',n:'#eadbb6',j:'#6a91a0',J:'#527583',L:'#a87548',l:'#a87548',f:'#c28d50',s:'#2e403c46'},
};
const caveFrames={
 slime:[native(
   '',
   '',
   '',
   '',
   '.......t',
   '......tLtt',
   '.....ovLLvo',
   '....ovLvvvvo',
   '....ovvEvEvo',
   '...ovGvvvvvvo',
   '...oovvGvvvvoo',
   '..ooovovvGviooo',
   '...ooooooooooo',
   '....sssssssss'
 ),native(
   '',
   '',
   '',
   '.......t',
   '......tLtt',
   '.....ovLLvo',
   '.....ovLvvvo',
   '....ovvvEvEvo',
   '....ovGvvvvvo',
   '...oovvvvvvvo',
   '...oovvvGvvvo',
   '...ovGvovvGvio',
   '....ooooooooo',
   '....sssssssss'
 )],
 bat:[native(
   '',
   'ow...........wo',
   'oHw..o..o...wHo',
   '.wHwho..ohwHHw.',
   '.owHwwooowHHwo.',
   '..owoovMvowoo..',
   '....ooveMvo....',
   '.....oEOEoo....',
   '......vFv......',
   '......ooo......',
   '',
   '',
   '.....ssssss....',
   '......ssss.....'
 ),native(
   '',
   '',
   '.....o..o......',
   '.....ov.vo.....',
   'ow...ouvuo...wo',
   'oHHwoooveoowHHo',
   '.wHwwoEMEowHHw.',
   '.owo.ooOoo.owo.',
   '..o..oFvo...o..',
   '......ooo......',
   '',
   '',
   '.....ssssss....',
   '......ssss.....'
 )],
 spirit:[native(
   '',
   '.......L',
   '......LLt',
   '.....otLLvo',
   '.....tvLvvvo',
   '....otvvvGvo',
   '....ovEvEvvvo',
   '...ovGvOvvvvo',
   '...ovoGvvovvoh',
   '...h..ovvvvo',
   '......ovvoho',
   '.......ovo.h',
   '........o',
   '.....sssssss'
 ),native(
   '',
   '........L',
   '.......Lt',
   '......oLLvo',
   '.....tvLvvwo',
   '.....ovvvGvo',
   '....ovEvEvvvo',
   '....ovvOvvvvoh',
   '...ovvGvvovvo',
   '...h..ovvvvwoh',
   '......ovvo..h',
   '......hovo',
   '.......vo',
   '.....sssssss'
 )],
};
const cavePaint={
 slime:{o:'#365a4d',v:'#7f9e6d',t:'#d0b77b',L:'#c8d09a',G:'#90b47d',i:'#b1c58a',E:'#445c51',O:'#567759',s:'#242c3766'},
 bat:{o:'#4d415b',w:'#755d7c',H:'#a08499',h:'#c39ea5',u:'#9c7790',v:'#9b718d',M:'#ba8f9b',e:'#b98491',O:'#51455f',F:'#e8bea6',E:'#e6c6a9',s:'#22283766'},
 spirit:{o:'#496b76',v:'#8eb0a6',t:'#c6d2b1',L:'#ead7a6',G:'#a7c7b5',w:'#75a0a5',h:'#b1c9b991',O:'#647c82',E:'#485a69',s:'#23394766'},
};
const fishBodies={
 fish:native('','','','.......ff','......fffll','..f..oobbhbbo','..foombfhbmeoo','...oombhfbhboo','..fo..ooohho','.........f'),
 trout:native('','','','.......ff','......fllblo','..f..oobbhbbmo','..foombffbhmeoo','...oombhbfbhboo','..fo..ooohhho','........ff'),
 carp:native('','','','........ff','.......fffh','.....oohbbboo','..f.obhbbhhmeo','..foobhbbhbboo','...oobhhbhhboo','..fo..obbhhoo','.......offfo'),
 smelt:native('','','','','........f','......oobblo','..f..ombhbbbbbo','..fooobhhlhbmeoo','...ooobmhhhhboo','..fo...ooooooo'),
 inkfish:native('','','','........f','......offoo','.....obbhhboo','..f.ombhbebboo','...ombhlhbbboo','..fo.mbboooboo','.....fbo.f'),
 minnow:native('','','','','','','....oobbo','..foombhbeo','...ombohboo','..fo..oooo'),
 eel:native('','','','','','','............fo','...........ofeoo','..........obhbo','..f..oo..obhoo','..foobboobhbo','....o..obbooo','.......ooo'),
};
// The native image is emitted at 2× logical coordinates. Align the cell
// origin itself to an even coordinate, so rendering at .5 never blurs a pixel.
function stampNative(g,x,y,frame,paint,{dx=0,dy=0,flip=false,alert=false}={}){
 const px=Math.round(x/2)*2,py=Math.round(y/2)*2;
 for(let row=0;row<16;row++){
  const yy=row+(row===13&&frame[row].includes('s')?0:dy);
  if(yy<0||yy>=16)continue;
  const line=frame[row];
  for(let col=0;col<16;){
   const code=line[col];let end=col+1;while(end<16&&line[end]===code)end++;
   const c=alert&&code==='E'?'#f3a373':paint[code];
   if(c){const at=flip?16-end:col;g.fillStyle=c;g.fillRect(px+(at+dx)*2,py+yy*2,(end-col)*2,2);}
   col=end;
  }
 }
}
function drawBird(g,k,x,y,t,seed,o){
 const n=t?(Math.floor((t+seed*88)/265)%16+16)%16:0;
 const i=n===4||n===5?2:n===1||n===6||n===9||n===13?1:0;
 stampNative(g,x,y,birds[k][i],birdPaint[k],{flip:o.dir==='left'||o.facing==='left'});
}
function drawNativeFish(g,k,x,y,t){
 const [o,m,b,h,f]=fishColors[k]||fishColors.fish;
 stampNative(g,x,y,fishBodies[k],{o,m,b,h,f,l:h,e:o},{dy:pulse(t,240,1)});
}
function drawNativeCreature(g,k,x,y,t,alert){
 if(!Object.hasOwn(caveFrames,k))k='slime';
 const f=t?(Math.floor(t/(k==='bat'?169:k==='spirit'?322:230))%2):0;
 const hop=k==='slime'?0:pulse(t,k==='spirit'?285:200,1);
 stampNative(g,x,y,caveFrames[k][f],cavePaint[k],{dy:hop,alert});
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
 if(drawFauna(g,k,x,y,o))return true;
 if(!drawKinds.has(k)||k==='portal'&&o.map!=='mine')return false;
 const t=Number.isFinite(o.time)?o.time:0,seed=Number.isFinite(o.seed)?o.seed*.021:0;
 x=Math.round(x);y=Math.round(y);
 const p=(c,u,v,w,h)=>{if(w>0&&h>0){g.fillStyle=c;g.fillRect(x+u,y+v,w,h)}};
 if(k==='chicken'||k==='duck'){drawBird(g,k,x,y,t,seed,o);return true;}
 if(k==='torch'){torch(g,p,x,y,t);return true;}
 if(k==='ladder'||k==='portal'||k==='stairs'){stairway(p,k==='stairs'||o.type==='up'||o.dir==='up');return true;}
 if(k in fishColors){drawNativeFish(g,Object.hasOwn(fishColors,o.type)?o.type:k,x,y,t);return true;}
 const type=k==='enemy'?o.type:k;
 drawNativeCreature(g,type,x,y,t,o.alert);
 if(o.alert){
  const bob=pulse(t,143,1);
  p('#543748',31,-4+bob,4,8);p('#df8059',32,-4+bob,2,6);p('#ffd58d',32,-4+bob,1,5);
  p('#d38161',32,3+bob,2,2);
 }
 return true;
}
