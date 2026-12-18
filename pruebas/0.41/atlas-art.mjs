import {paintSoutheastAltar} from './exterior-southeast.mjs?v=0427';
import {drawAtlasTrain,drawAtlasClock} from './atlas-transport.mjs';
import {drawRegionHouse} from './village-houses.mjs';
// One unit of this brush is one native pixel.
const reuse={forestGate:'umbriaGate',inn:'farmhouse',shopfront:'shop',mill:'mill',barn:'barn',bench:'bench',boat:'harbor-lateen',skiff:'harbor-skiff',barrel:'barrel',lamp:'village-lamp',fountain:'fountain',board:'sign',reedbed:'reed',vine:'bush',statue:'villa-bell',bell:'villa-bell',scarecrow:'scarecrow',well:'well',climb:'rock',fossil:'rock'};
export function drawSite(g,x,y,o,draw){
 const {type:k,state:s,time,id}=o;
 if(k==='clock'){drawAtlasClock(g,x,y,s.minute);return;}
 const motion=time?Math.round(Math.sin(time/300)):0;
 const ink='#443746',wood='#99583c',gold='#efab48',red='#b54041',cream='#fff0c2',green='#327664',blue='#4985a4';
 const flag=s.life.switches[id];
 const active=s.life.last===id&&performance.now()<s.life.until;
 if((k==='inn'||k==='shopfront'||k==='barn')&&drawRegionHouse(g,x,y,o))return;
 if(reuse[k]&&!['lamp','scarecrow'].includes(k)){
  draw(g,reuse[k],x+(active?motion*2:0),y,{...o,fixed:k==='mill'||o.fixed,label:k==='inn'?'Casa de campo':o.label});
  if(k!=='vine'&&k!=='fossil')return;
 }
 g.save();g.translate(x+16,y+28);g.scale(2,2);
 const r=(c,a,b,w=1,h=1)=>{g.fillStyle=c;g.fillRect(a,b,w,h)};
 const box=(c,a,b,w,h)=>{r(ink,a,b,w,h);r(c,a+1,b+1,w-2,h-2)};
 const post=(a,h)=>{r(ink,a,-h,3,h);r(wood,a+1,1-h,1,h-2)};
 const roof=(w,h,top,c)=>{
  for(let i=0;i<h;i++){
   const u=Math.round(w*(i+2)/(h+1));
   r(ink,-u,top+i,u*2+1);
   if(i>0&&i<h-1)r(i%3?c:wood,1-u,top+i,u*2-1);
  }
 };
 if(active)g.translate(0,motion);
 r('#193a393c',-7,-1,15,3);
 switch(k){
 case 'glass':case 'spa':case 'gazebo':case 'tent':case 'stage':
  if(k==='gazebo'){
   box('#c59a76',-22,-3,45,5);
   r(cream,-21,-4,43,2);
   for(const a of [-18,-11,10,17]){
    box(cream,a-1,-18,5,16);
    r('#e2bd94',a+2,-16,1,13);r(cream,a-2,-17,7,2);
   }
   for(const a of [-18,11]){
    r(green,a,-7,8,6);
    for(let i=0;i<7;i+=2)r(i%4?gold:'#ed8eab',a+i,-8+i%3,2,2);
   }
   roof(22,14,-31,'#af5240');
   for(let j=0;j<4;j++)r('#f4b77a',-3-j*4,-29+j*3,7+j*8,1);
   r(cream,-20,-18,42,2);r(gold,-1,-34,3,4);break;
  }
  for(const a of [-18,-11,10,17])post(a,17);
  if(k==='glass'||k==='spa'){
   box(k==='spa'?cream:'#8acdc4',-18,-16,37,16);
   for(let j=-15;j<=15;j+=6){r('#fff5cb',j,-15,1,14);r('#457e76',j+1,-14,1,13)}
   box(green,-4,-10,9,10);
  }
  if(k==='tent'){
   for(let i=0;i<18;i++)r('#efbf75',-17,-17+i,35);
   for(let i=1;i<16;i++)r(ink,-Math.floor(i/3),i-16,1+2*Math.floor(i/3));
  }
  roof(21,13,-29,k==='glass'?'#86bdbb':k==='gazebo'?green:red);
  r(gold,-1,-31,3,3);
  if(k==='stage')for(let i=-16;i<=15;i+=5)r(i%2?gold:cream,i,-16,3,4);
  if(k==='spa')for(let j=0;j<4;j++)r('#fffff699',10+motion,-30-j*4,4+j,3);
  break;
 case 'tower':case 'lighthouse':
  box(cream,-9,-38,19,38);r('#c69779',6,-36,3,35);
  for(let i=0;i<3;i++){r(k==='tower'?wood:red,-8,-32+i*10,17,3);r(ink,-2,-28+i*10,3,4)}
  box(s.life.flags.beacon?gold:blue,-10,-47,21,10);roof(13,9,-55,red);r(ink,-12,-38,25,2);break;
 case 'arch':case 'cave':case 'column':
  if(k==='cave')r('#1c2537',-12,-15,24,16);
  for(const a of k==='column'?[0]:[-13,13]){
   for(let i=1;i<5;i++)box('#c5b495',a-3,-5*i,7,6);
   r(cream,a-4,-21,9,2);
  }
  if(k!=='column'){box('#bcac93',-17,-25,35,6);r(green,-16,-25,14,2);r(gold,-1,-24,3,3)}
  break;
 case 'horse':case 'cow':case 'fox':
  if(k==='fox')g.scale(.7,.7);
  for(const a of [-7,-4,4,7])post(a,6);
  box(k==='cow'?cream:wood,-10,-13,20,10);box(k==='fox'?red:wood,5,-17+motion,9,10);
  r(ink,7,-19+motion,2,3);r(cream,10,-14+motion,2,2);r(ink,11,-14+motion);
  r(ink,-12,-12,3,7);r(cream,-12,-6,3,2);
  if(k==='cow'){r(ink,-8,-11,5,4);r(ink,0,-9,4,5)}
  if(k==='horse')r('#292731',5,-20,2,11);break;
 case 'bird':case 'insect':
  r(ink,-3,-5,7,3);r(cream,-5,-6+motion,4,3);r(cream,1,-6+motion,4,3);
  if(k==='bird'){r(cream,2,-11,2,8);r(gold,4,-11,4);r(wood,0,-2,1,3)}break;
 case 'cable':
  post(-7,27);r(ink,-19,-27,38);r(ink,1+motion,-27,2,7);
  box(red,-5+motion,-21,15,12);r('#a2d8e0',-3+motion,-19,11,5);r(ink,2+motion,-19,1,5);break;
 case 'fire':
  box(wood,-7,-4,14,5);
  if(flag){r(red,-4,-10,8,7);r(gold,-3,-12+motion,5,8);r(cream,-2,-8,3,4)}
  break;
 case 'swing':
  post(-9,20);post(8,20);r(wood,-10,-21,22,3);
  for(const a of [-4,5])r(ink,a,-18,1,14);
  r(red,-5,-5+(active?motion:0),12,2);break;
 case 'plaque':
  r('#34454b',-10,-2,22,3);r('#aa9d8b',-9,-3,20,2);
  box('#c9b29a',-8,-10,18,8);r('#ddc5a6',-7,-11,16,2);
  r('#59716c',-5,-8,12,4);r('#f2cc89',-3,-7,8);r('#eed1a3',-2,-5,6);
  break;
 case 'bollard':
  r('#42343c',-8,-2,17,3);r('#b7a294',-7,-3,15,2);
  r('#695250',-3,-12,7,9);r('#c19b6f',-4,-13,9,3);r('#ebbf82',-3,-13,6);
  r('#c39258',-5,-6,11,2);r('#e0b471',-4,-7,9,1);
  r('#6c5148',4,-5,5,2);r('#b68453',6,-4,6,1);
  break;
 case 'scope':
  post(-1,9);for(let i=-5;i<6;i++)r(i===5?gold:ink,i,-11-Math.floor(i/2),2,4);break;
 case 'lamp':post(-1,19);box(flag?gold:blue,-4,-23,9,8);roof(5,5,-27,ink);break;
 case 'scarecrow':post(-1,18);r(wood,-8,-10,17,2);box(green,-4,-11,9,8);box(cream,-3,-17,7,7);r([gold,ink,red][s.life.hat],-6,-17,13,3);break;
 case 'hive':case 'press':case 'cart':
  box(k==='hive'?gold:wood,-7,-12,15,12);for(let i=1;i<4;i++)r(ink,-6,-3*i,13);
  r(cream,-8,-13,17,2);if(k==='cart'){box(ink,-6,-3,5,5);r(wood,6,-6,8,2)}break;
 case 'vine':case 'mushroom':case 'shells':case 'fossil':case 'treasure':
  for(let i=-4;i<=4;i+=4){r(cream,i,-4,2,4);r(k==='vine'?'#874c89':k==='mushroom'?red:gold,i-1,-5-Math.abs(i)/2,4,3)}break;
 case 'flag':r(wood,-8,-14,16);for(let i=0;i<5;i++)r(o.seed%3?red:gold,i-4,-13+i,10-i*2);break;
 case 'music':box(wood,-5,-10,9,10);r(ink,-2,-6,3,3);r(wood,1,-17,2,10);r(cream,1,-17,1,14);break;
 case 'sun':case 'wave':case 'moon':
  paintSoutheastAltar(r,k,flag);break;
 case 'mail':case 'clock':case 'painting':case 'window':
  post(-1,13);box(k==='mail'?red:blue,-6,-16,13,9);r(cream,-4,-14,9,k==='mail'?2:5);r(ink,0,-15,1,5);break;
 case 'chair':case 'book':case 'race':case 'export':case 'bin':case 'vendor':
  box(k==='vendor'?red:wood,-6,-11,13,12);r(cream,-5,-10,11,4);r(gold,1,-5,3,2);
  if(k==='vendor'){box(red,-6,-21,13,12);r(blue,-4,-19,9,5)}
  if(k==='book')r(ink,0,-10,1,4);
  break;
 }
 g.restore();
}
export function ambience(g,s,map,x,y,time,draw){
 if(map==='station')drawAtlasTrain(g,x,y,s.minute,time);
 if(!time)return;
 const t=Math.floor(time/150);
 if(s.rain)for(let i=0;i<16;i++){
  g.fillStyle='#92c6de66';g.fillRect(x+((i*167)%1200),y+((i*233)%900),24,6);
 }
 if(s.season==='autumn')for(let i=0;i<50;i++){
  g.fillStyle=i%2?'#de8f37':'#a85b34';
  g.fillRect(x+((i*173+t*2)%1260),y+((i*271+t*3)%950),6,4);
 }
}
