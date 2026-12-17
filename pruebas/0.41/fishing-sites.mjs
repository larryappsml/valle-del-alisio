/* Shore casting and original low-profile fishing scenery for Valle del Alisio.
 * Landscape, pathfinding, fishing economy, and old saves remain unchanged. */
const NEIGHBORS=[[0,1],[1,0],[0,-1],[-1,0]];
export const FISHABLE=Object.freeze({
 lake:{spot:'lake',label:'Pescar en el lago'},
 port:{spot:'sea',label:'Pescar en el puerto'},
 farm:{spot:'lake',label:'Pescar en el estanque'},
 river:{spot:'river',label:'Pescar en la ribera'},
 beach:{spot:'sea',label:'Pescar en el mar'},
});
const validCell=p=>p&&Number.isInteger(p.x)&&Number.isInteger(p.y)&&p.x>=-64&&p.x<96&&p.y>=-64&&p.y<96;
const open=k=>k==='water'||k==='deepWater';
const dry=k=>!open(k)&&k!=='void'&&k!=='wall'&&k!=='mineWall';
const key=(x,y)=>x+y*160;

/** Identify a cast from a dry, walkable tile into contiguous nearby water. */
export function fishingTarget(map,from,aim,land,walkable=()=>true){
 if(!Object.hasOwn(FISHABLE,map)||!validCell(from)||!validCell(aim)||!dry(land(from.x,from.y))||!walkable(from.x,from.y)||!open(land(aim.x,aim.y)))return null;
 const range=3;
 if(Math.abs(from.x-aim.x)+Math.abs(from.y-aim.y)>range)return null;
 const queue=[{x:from.x,y:from.y,n:0}],seen=new Set([key(from.x,from.y)]);
 for(let i=0;i<queue.length;i++){
   const node=queue[i];
   if(node.n&&node.x===aim.x&&node.y===aim.y){
     return {x:aim.x,y:aim.y,map,action:'fish',...FISHABLE[map],water:{x:aim.x,y:aim.y}};
   }
   if(node.n>=range)continue;
   for(const [dx,dy] of NEIGHBORS){
     const x=node.x+dx,y=node.y+dy,k=key(x,y);
     if(!validCell({x,y})||seen.has(k)||!open(land(x,y)))continue;
     seen.add(k);queue.push({x,y,n:node.n+1});
   }
 }
 return null;
}
function reed(p,x,y,type=0){
 const greens=type===1?['#a39857','#919154','#486951']:['#7c9259','#a8b86b','#3e6e55'];
 p('#526b446b',x-2,y,9,2);
 for(let i=0;i<5;i++){
   const u=x+i,w=i%2?7:4+i,h=i%2?11:7+i;
   p(greens[2],u,y-h+1,1,h);
   p(greens[0],u+(i%3===0?1:0),y-h,1,w-1);
   p(greens[1],u+(i%3===0?1:0),y-h,1,1);
 }
 p('#8f694c',x+3,y-12,2,3);p('#c29361',x+3,y-12,1,2);
}
function stone(p,x,y,variant=0){
 const q=variant?['#617775','#81938b','#a6ab95','#d0c7a6']:['#7b766a','#9d927d','#bdb296','#dccaa1'];
 p('#3e453c46',x-1,y+7,16,2);
 p(q[0],x,y+4,15,4);p(q[1],x+1,y+2,12,4);p(q[2],x+3,y+1,8,2);
 p(q[2],x+2,y+3,4,2);p(q[1],x+7,y+3,7,3);p(q[3],x+4,y+1,5,1);
 p(q[0],x+9,y+6,5,1);p(q[1],x+3,y+6,4,1);
}
function bucket(p,x,y){
 p('#41433770',x-2,y+8,11,2);
 p('#534947',x,y+2,9,5);p('#816653',x+1,y+2,7,5);p('#ab8b67',x+2,y+2,3,5);
 p('#bfb199',x,y+1,9,1);p('#d8c6a4',x+1,y,7,1);p('#627c75',x+2,y+1,5,1);
 p('#a4b4a1',x+2,y+2,3,1);p('#c4ad87',x+1,y+4,7,1);p('#4b5150',x+1,y+7,7,1);
}
function rope(p,x,y){
 p('#40382f60',x-1,y+3,14,3);p('#815e42',x,y,10,5);p('#a17a52',x+1,y-1,8,1);
 p('#c4a172',x+1,y,9,1);p('#a68058',x+1,y+1,2,2);p('#e3c18a',x+4,y+1,6,1);
 p('#d1ad79',x+2,y+3,8,1);p('#c8a373',x+8,y+3,4,1);p('#e1c08a',x+11,y+4,2,1);
}
function bollard(p,x,y){
 p('#4c43397d',x-2,y+3,9,3);p('#755138',x,y-6,5,11);p('#ab7950',x,y-6,2,10);
 p('#684837',x+3,y-6,2,9);p('#c09668',x+1,y-7,4,2);p('#e3b683',x+1,y-7,3,1);
 p('#d7ba87',x-1,y-3,7,1);p('#9d815e',x-1,y-2,7,1);
}

/** Draw small bait implements and boundary scenery rather than signs. */
export function drawFishingSite(g,k,x,y,o={}){
 if(!['fishBank','fishDock','fishRock','bridgeRepair'].includes(k))return false;
 x=Math.round(x);y=Math.round(y);
 const p=(c,u,v,w,h)=>{g.fillStyle=c;g.fillRect(x+u,y+v,w,h)};
 if(k==='fishBank'){
   stone(p,4,19);p('#ad975258',5,26,19,1);stone(p,13,22);
   reed(p,24,25,Number(o.season==='autumn'));bucket(p,8,16);
 }else if(k==='fishRock'){
   stone(p,3,20,1);stone(p,15,16,1);p('#587359',19,21,6,1);p('#d2c39d',7,25,4,1);p('#e7c7a3',10,26,2,1);
   if(o.variant!=='bare')rope(p,8,20);
 }else if(k==='bridgeRepair'){
   // Cut timbers and exposed peg holes: this is the build point itself.
   p('#5b4a3c75',3,26,24,1);p('#845e46',4,19,25,6);p('#a47654',6,18,23,2);
   p('#c39b6d',7,18,20,1);p('#72513c',5,22,22,1);p('#b48b60',4,23,23,1);
   p('#503f37',10,20,2,2);p('#503f37',22,20,2,2);rope(p,5,26);
 }else{
   // Mooring post and a coil, deliberately kept off the walking centre.
   const bank=o.facing==='left'?-1:1;
   bollard(p,bank===1?23:5,23);rope(p,bank===1?13:10,24);bucket(p,bank===1?8:18,16);
 }
 return true;
}

/** Canvas coordinates at float/bobber center. Static ring for reduced motion. */
export function drawFishingRipples(g,x,y,now=0,o={}){
 if(!Number.isFinite(x)||!Number.isFinite(y))return;
 const ix=Math.round(x),iy=Math.round(y),force=o.force===true,rain=o.rain===true;
 const a=now?((now+(ix*31+iy*17)%700)%1640)/1640:.38;
 if(!force&&now&&(a<.09||a>.83))return;
 if(!now&&!force)return;
 const R=Math.round(4+a*(force?11:9)),H=Math.max(2,Math.round(R*.40));
 const pale=rain?'#d2dec570':force?'#e7ebc4c0':'#b1d5bb95';
 const dull=rain?'#aadcc540':force?'#98c7b5a0':'#78ad9d70';
 const q=(c,u,v,w,h)=>{g.fillStyle=c;g.fillRect(ix+u,iy+v,w,h)};
 q(dull,-R+2,H,Math.max(3,Math.floor(R*.8)),1);
 q(pale,-R,-H+1,2,1);q(pale,-R,0,1,2);
 q(pale,-R+4,-H,Math.max(3,Math.floor(R*1.03)),1);
 q(pale,R-3,-H+1,3,1);q(dull,R,0,1,2);
 q(pale,2,H,Math.max(3,Math.floor(R*.6)),1);
 if(force&&a>.50){q('#dee7bc90',-2,-2,2,1);q('#bad8bc68',2,3,2,1);}
}
