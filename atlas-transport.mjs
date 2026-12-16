/** Outdoor Estación del Alisio: native-pixel train, clock and signalling.
 * Railway graphics only: ticket checks, teleports and economy remain with the station.
 */
export const ATLAS_TRAIN_TIMES=Object.freeze([480,780,1080]);
const DAY=1440;
const clockMinute=n=>Number.isFinite(n)?((n%DAY)+DAY)%DAY:0;
const ease=n=>n*n*(3-2*n);
export function atlasTrainAt(minute){
 if(!Number.isFinite(minute))return null;
 const m=clockMinute(minute);
 for(const scheduled of ATLAS_TRAIN_TIMES){
  const offset=m-scheduled;
  if(offset<-56||offset>46)continue;
  if(offset<-16){
   return {scheduled,phase:'arrival',offset,x:-100+860*ease((offset+56)/40)};
  }
  if(offset<=0)return {scheduled,phase:'platform',offset,x:760};
  return {scheduled,phase:'departure',offset,x:760+990*ease(offset/46)};
 }
 return null;
}
export function atlasClockHands(minute){
 const m=clockMinute(minute);
 return [-Math.PI/2+((m%720)/720)*2*Math.PI,-Math.PI/2+((m%60)/60)*2*Math.PI];
}
const C={ink:'#272e42',deep:'#244252',navy:'#31556f',blue:'#3c7595',sun:'#60a3bc',cream:'#f4dba3',bright:'#fff0c7',shadow:'#b9a784',gray:'#6f7376',wood:'#805148',brick:'#aa5634',gold:'#f5c655',glass:'#9acae0'};
function dot(g,c,x,y,w=1,h=1){if(w>0&&h>0){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h);}}
function line(g,c,x,y,a,b){
 const n=Math.max(Math.abs(a-x),Math.abs(b-y),1);
 for(let i=0;i<=n;i++)dot(g,c,x+(a-x)*i/n,y+(b-y)*i/n);
}
function disk(g,c,x,y,r){
 for(let dy=-r;dy<=r;dy++){
  const w=Math.floor(Math.sqrt((r+.3)**2-dy*dy));
  dot(g,c,x-w,y+dy,w*2+1);
 }
}
function wheel(g,x,y,phase){
 disk(g,C.ink,x,y,4);disk(g,'#526776',x,y,3);disk(g,C.deep,x,y,2);
 dot(g,'#ba9b7a',x-1,y-1,2,2);
 if(phase)dot(g,'#86a2ad',x+(phase%2?1:-2),y+(phase%3)-1,2);
}
function window(g,x,y,i,dark){
 dot(g,C.deep,x-1,y-1,13,11);dot(g,C.shadow,x,y,11,9);dot(g,dark?'#6c7d82':'#6793ad',x+1,y+1,9,7);
 dot(g,dark?'#b9a678':'#accddd',x+1,y+1,9,2);
 if(i%3===0){dot(g,'#d7c6a9',x+3,y+3,3,4);dot(g,'#6d564f',x+3,y+4,3,2);}
 else if(i%3===1){dot(g,'#e1bc83',x+6,y+4,2,2);dot(g,'#985650',x+5,y+6,3,2);}
 else{dot(g,'#a2c2d2',x+5,y+4,2,3);dot(g,'#c8dbe0',x+7,y+3);}
 dot(g,C.navy,x+5,y+1,1,7);dot(g,'#826f61',x,y+8,11,1);
}
function numberPlate(g,x,y,n){
 const glyphs={2:['111','001','111','100','111'],4:['101','101','111','001','001'],1:['010','110','010','010','111'],0:['111','101','101','101','111']};
 dot(g,C.deep,x-1,y-1,10,7);dot(g,'#b48151',x,y,8,5);
 for(const [k,d] of [...n].entries())for(const [v,row] of glyphs[d].entries())for(const [u,bit] of [...row].entries())if(bit==='1')dot(g,C.bright,x+k*4+u,y+v);
}
function railcar(g,left,coach,door,time,night){
 const w=coach?77:85,x=left;
 dot(g,'#24233348',x+3,-2,w-5,5);dot(g,C.ink,x-3,-8,w+7,5);dot(g,C.gray,x,-7,w,1);
 for(const p of [x+8,x+19,x+w-20,x+w-9])wheel(g,p,-4,time);
 // Roof profile, overhang, rivet and copper service strips.
 for(const [u,hue] of [[5,'#352f42'],[3,C.navy],[2,C.blue],[1,C.sun]])dot(g,hue,x+u,-35+u,w-2*u,2);
 dot(g,C.navy,x,-32,w,3);dot(g,C.ink,x-1,-29,w+1,21);
 dot(g,C.navy,x,-29,w-1,20);dot(g,C.cream,x+1,-28,w-3,13);dot(g,C.bright,x+1,-28,w-3,1);
 dot(g,C.shadow,x+1,-16,w-2,1);dot(g,C.blue,x+1,-15,w-3,5);dot(g,C.sun,x+2,-15,w-6,1);
 dot(g,C.deep,x+1,-10,w-3,2);dot(g,'#8c6248',x+2,-9,w-6,1);
 for(let j=x+3;j<x+w-3;j+=6)dot(g,'#c1aa7f',j,-13);
 if(coach){
   for(let i=0;i<4;i++)window(g,x+8+i*14,-26,i+(coach===2?1:0),night);
   const d=x+w-12;
   dot(g,C.ink,d,-28,9,20);
   if(door){
    dot(g,'#211d37',d+1,-27,6,16);dot(g,'#d9b891',d+1,-12,6,2);
    dot(g,'#847365',d,-9,10,2);dot(g,'#cfbda3',d+1,-9,8,1);
   }else{
    dot(g,'#69a3b6',d+1,-27,7,17);dot(g,C.deep,d+2,-26,5,7);dot(g,'#b0cbd2',d+2,-26,5,1);
    dot(g,C.bright,d+6,-17);
   }
   for(const at of [x+5,x+w-16])dot(g,'#397e8e',at,-31,5,1);
   numberPlate(g,x+33,-14,coach===1?'21':'24');
   if(coach===2){dot(g,'#8b333d',x+1,-17,2,3);dot(g,'#ed8152',x+1,-17,1,1);}
 }else{
   for(let i=0;i<3;i++)window(g,x+39+13*i,-26,i,night);
   for(let j=0;j<7;j++){
    dot(g,C.deep,x+7+3*j,-25+(j%3===0),2,8-(j%2));
    dot(g,'#b49d7d',x+7+3*j,-25+(j%3===0),1,6);
   }
   numberPlate(g,x+19,-14,'04');
   dot(g,C.ink,x+w-1,-26,4,14);dot(g,C.blue,x+w,-25,2,12);
   dot(g,C.gold,x+w,-18,3,3);dot(g,C.bright,x+w+1,-18,2,1);
   dot(g,'#675d59',x+w-1,-11,5,4);dot(g,'#c8b29a',x+w-1,-11,5,1);
   dot(g,C.deep,x+27,-36,8,3);dot(g,'#a6a296',x+27,-36,8,1);
 }
}
const roll=new WeakMap();
/** x/y are the local district origin in art units (32 units per tile). */
export function drawAtlasTrain(g,x,y,minute,time=0){
 const train=atlasTrainAt(minute);
 if(!train){roll.delete(g);return false;}
 const {phase,x:goal,scheduled}=train;
 let px=goal;
 if(time>0&&phase!=='platform'){
  const recent=roll.get(g);
  if(recent&&recent.scheduled===scheduled&&recent.phase===phase&&minute>=recent.minute&&minute-recent.minute<=6&&time>=recent.time&&time-recent.time<250){
   px=recent.x+(goal-recent.x)*Math.min(1,(time-recent.time)/145);
  }
  roll.set(g,{x:px,time,scheduled,phase,minute});
 }else roll.delete(g);
 const stationary=phase==='platform',t=stationary||time===0?0:Math.floor(time/90)%12;
 const night=clockMinute(minute)>=1140||clockMinute(minute)<420;
 g.save();g.beginPath();g.rect(x,y+20*32-44,40*32,80);g.clip();
 g.translate(Math.round((x+px)/2)*2,y+20*32+30);g.scale(2,2);
 railcar(g,-162,2,stationary,t,night);railcar(g,-81,1,stationary,t,night);railcar(g,0,0,false,t,night);
 // Thin steam pixels are only decorative and stop in reduced-motion mode.
 if(t)for(let i=0;i<3;i++){
  const f=(t+4*i)%12,a=29-f,b=-37-Math.floor(f*.8);
  dot(g,['#efe5c25b','#eedfc398','#ebe4d44d'][i],a,b,2+(f>>2),1+(f>>2));
 }
 g.restore();return true;
}
/** Functional station clock. x/y are the upper-left of its tile in art units. */
export function drawAtlasClock(g,x,y,minute){
 const [hour,min]=atlasClockHands(minute);
 g.save();g.translate(x+16,y+28);g.scale(2,2);
 dot(g,'#17263d48',-8,0,17,3);dot(g,C.ink,-3,-16,6,18);dot(g,C.navy,-2,-16,4,17);
 dot(g,'#9cc0bc',-2,-14,1,13);dot(g,C.ink,-6,-2,12,4);dot(g,C.gray,-5,-2,10,2);
 disk(g,'#352636',0,-24,13);disk(g,C.brick,0,-25,12);disk(g,'#cf873f',0,-25,11);
 disk(g,C.shadow,0,-24,10);disk(g,C.bright,0,-25,10);disk(g,'#fff6d7',0,-25,9);
 for(let i=0;i<12;i++){
  const a=i/6*Math.PI-Math.PI/2;
  dot(g,i%3?C.shadow:C.deep,Math.cos(a)*8,-25+Math.sin(a)*8,i%3?1:2,1);
 }
 line(g,C.navy,0,-25,Math.round(Math.cos(hour)*5),Math.round(Math.sin(hour)*5)-25);
 line(g,C.deep,0,-25,Math.round(Math.cos(min)*7),Math.round(Math.sin(min)*7)-25);
 dot(g,C.brick,-1,-25,2,2);
 g.restore();
}
