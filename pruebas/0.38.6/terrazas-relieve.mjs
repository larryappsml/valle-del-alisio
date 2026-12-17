/** Relief on a 16 px tile grid. Mountain faces follow the existing ground mask
 * and use one material profile from shoulder to base. Built retaining walls
 * use a separate profile joined to the stair cutouts of the gameplay grid. */
const walls=[[11,72,93],[10,94,50],[35,105,66],[13,118,86],[119,36,70],[207,48,70]];
const palette={
 sierra:[[82,72,65],[109,96,79],[129,114,91],[148,132,103],[171,150,115]],
 coast:[[70,79,80],[94,101,96],[121,125,108],[147,146,123],[176,165,137]],
 town:['#665144','#8c7260','#a88c72','#bea183','#d1b99a','#e1cba9'],
};
const dirt=[135,113,80],dark=[61,53,49];
const hash=(x,y,n=0)=>{
 let a=Math.imul(x+1027,374761393)^Math.imul(y+701,668265263)^Math.imul(n+71,3266489917);
 a=Math.imul(a^(a>>>13),1274126177);return (a^(a>>>16))>>>0;
};
const mod=(n,d)=>((n%d)+d)%d;
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const unit=(t)=>Math.max(0,Math.min(1,t));
function fill(g,k,x,y,w,h){g.fillStyle=k;g.fillRect(x,y,w,h)}
const setting=(x,y)=>x<111&&y<53?'sierra':x<119&&y>=119?'coast':null;
const pick=(x,y,row)=>hash(x,y,row)%31;
function ledgeKind(x,y,c){
 return c?.paint==='rock'&&walls.some(([a,j,w])=>j===y&&x>=a&&x<a+w)?'masonry':null;
}
// Sampling columns with a halo rather than drawing a wall per rock cell.
// The next non-rock coordinate defines the toe; deepest rock uses a quiet slope.
export function makeReliefProfile(cx,cy,sample){
 const S=2,W=128,H=128,pad=16,span=27,w=W+pad*2,h=H+span*2;
 if(!setting(cx,cy)&&!(cx<119&&cy+16>119))return null;
 const run=new Uint16Array(w*h),up=new Uint16Array(w*h),side=new Uint8Array(w*h),rock=new Uint8Array(w*h);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const x=cx+(i-pad+.5)*S/16,y=cy+(j-span+.5)*S/16;
  if(setting(x,y)&&sample(x,y).k==='rock')rock[j*w+i]=1;
 }
 for(let i=0;i<w;i++){
  let n=0;for(let j=h-1;j>=0;j--){const o=j*w+i;n=rock[o]?n+1:0;run[o]=n;}
  n=0;for(let j=0;j<h;j++){const o=j*w+i;n=rock[o]?n+1:0;up[o]=n;}
 }
 for(let j=0;j<h;j++){
  let n=0;for(let i=0;i<w;i++){const o=j*w+i;n=rock[o]?n+1:0;side[o]=Math.min(32,n);}
  n=0;for(let i=w-1;i>=0;i--){const o=j*w+i;n=rock[o]?n+1:0;side[o]=Math.min(side[o],n);}
 }
 return (i,j)=>{
  const o=(span+(j>>1))*w+(i>>1)+pad;
  if(rock[o])return {toe:Math.min(64,(run[o]-1)*S+1-(j&1)),back:Math.min(64,(up[o]-1)*S+(j&1)),side:Math.min(32,side[o]*S-1)};
  return {above:up[o-w]?1:up[o-w*2]?3:up[o-w*3]?5:99};
 };
}
// Offset clusters, with a lit shoulder and a dark fracture below each slab.
function facet(x,y){
 const tilt=Math.floor(x*.115+Math.sin(x*.057)*4+Math.sin(x*.019)*8);
 const z=y+tilt,row=Math.floor(z/10);
 let best=999,xx=0,yy=0,n=0;
 for(let j=row-1;j<=row+1;j++){
  const k=Math.floor((x+(j&1)*8)/16);
  for(let i=k-1;i<=k+1;i++){
   const h=hash(i,j,22),dx=x-(i*16-(j&1)*8+5+h%7),dy=z-(j*10+3+(h>>>7)%5);
   const v=dx*dx*.51+dy*dy;
   if(v<best){best=v;xx=dx;yy=dy;n=h;}
  }
 }
 if(best>44||yy>=4)return .16+(n%4)*.03;
 const hi=best>6&&yy<=-2?.20:0;
 return .44+hi+(n%9)*.026-(xx>5?.1:0);
}
export const sierraHeight=x=>29+Math.round(Math.sin(x*.025)*3+Math.sin(x*.095)*2);
const lipOffset=6;
// Convert only the tops of broad stone masses. The face remains an obstacle.
export function isSierraShelf(x,y,sample){
 if(setting(x,y)!=='sierra'||sample(x,y).k!=='rock')return false;
 const limit=(sierraHeight(x*16)+lipOffset+2)/16;
 for(let d=0;d<=limit;d+=.125)if(sample(x,y+d).k!=='rock')return false;
 return sample(x-.43,y).k==='rock'&&sample(x+.43,y).k==='rock'&&sample(x,y-.23).k==='rock';
}
export function reliefGround(k,x,y,season,d,old,profile,grass){
 if(!profile)return old;
 const s=setting(x/16,y/16);if(!s)return old;
 if(k!=='rock'){
  if(!['grass','path','pave','sand'].includes(k)||profile.above>5)return old;
  const f=profile.above,gravel=hash(x>>1,y>>1,85)%19;
  if(f>2&&gravel===0)return mix(old,palette[s][3],.65);
  return mix(old,s==='sierra'?dirt:dark,f===1?.49:f===3?.26:.12);
 }
 if(profile.toe==null)return old; // exact 1 px material boundary beats the 2 px profile
 const {toe,back}=profile,p=palette[s],weather=hash(x>>2,y>>2,41)%23;
 const height=s==='coast'?15+Math.round(Math.sin(x*.063)*2):sierraHeight(x);
 const shoulder=height+lipOffset, edge=profile.side??0;
 const shelf=s==='sierra'&&toe>=shoulder&&edge>7&&back>3;
 if(shelf&&toe>=shoulder+6&&edge>=13&&back>=8&&grass)return grass;
 const f=facet(x,y);
 const shade=.78+.22*unit(toe/height);
 let ink=mix(p[0],p[4],shade*(.12+f*.94));
 const green=season==='winter'?[179,191,179]:season==='autumn'?[151,141,82]:[124,145,78];
 const lip=Math.abs(toe-shoulder);
 // Vegetation straddles the crest; no stripe drawn around the whole stone patch.
 if(s==='sierra'&&lip<6&&back>1&&edge>3)ink=mix(ink,green,(1-lip/6)*(.57+.012*weather));
 if(shelf&&grass)ink=mix(ink,grass,Math.min(unit((toe-shoulder+2)/7),unit((edge-4)/8),unit((back-1)/7)));
 if(s==='sierra'&&back<4&&d<.23)ink=mix(ink,green,.24*(4-back)/4);
 if(toe<5||edge<4)ink=mix(ink,dark,.49*unit(Math.max((5-toe)/5,(4-edge)/4)));
 if(weather===0&&hash(x,y,29)%9===0)ink=mix(ink,p[4],.28);
 return ink;
}
export function ridgeFaceAt(x,y,read){
 const c=read(x,y);if(c?.ground!=='rock')return null;
 if(ledgeKind(x,y,c))return {style:x>=119&&x<207?0:2,deep:22};
 const n=read(x,y-1),s=read(x,y+1);
 if(!s||s.ground==='stair'||s.ground==='bridge')return null;
 if(setting(x,y)==='sierra'&&s.ground!=='rock'&&s.ground!=='snow'&&n?.ground==='rock')return {style:0,deep:20};
 if(setting(x,y)==='coast'&&s.ground==='water'&&n?.ground!=='water')return {style:1,deep:14};
 return null;
}
function masonry(x,y){
 const row=Math.floor(y/5),v=mod(y,5),l=x+(row&1)*10;
 const group=Math.floor(l/33),a=mod(l,33),h=hash(group,row,14);
 const joint=12+h%9,n=hash(group*2+(a>joint?1:0),row,17);
 if(v===4||a===0||a===joint)return 0;
 if(v===0)return n%5===0?3:4;
 if(v===3||a===joint-1||a===32)return 1;
 return 2+n%2;
}
export function paintRelief(g,cx,cy,season,read){
 // Real walls only. Natural elevations are part of paintGround, not sprites.
 const p=palette.town;
 for(let v=-1;v<=17;v++)for(let u=0;u<16;u++){
  const x=cx+u,y=cy+v,c=read(x,y);if(!ledgeKind(x,y,c)||c.ground!=='rock')continue;
  const left=read(x-1,y),right=read(x+1,y),above=read(x,y-1),below=read(x,y+1);
  const x0=u*16,base=v*16+15,first=!ledgeKind(x-1,y,left),last=!ledgeKind(x+1,y,right);
  for(let i=0;i<16;i++){
   const wx=x*16+i;
   const nearEdge=Math.min(first?i:16,last?15-i:16);
   const shift=nearEdge<6?Math.floor((6-nearEdge)*.7):0;
   const roll=Math.round(Math.sin(wx*.064)*1.5);
   const top=Math.max(base-21+roll+shift,above?.ground==='stair'?v*16:-999);
   const foot=base-Math.floor(shift/2);
   if(below&&!below.solid&&!['water','bridge','stair','rock'].includes(below.ground)){
    for(let k=1;k<=5-drop(shift);k++){
     g.fillStyle=k<3?'rgba(75,58,50,.29)':'rgba(75,58,50,.12)';
     g.fillRect(x0+i,foot+k,1,1);
    }
   }
   for(let j=Math.max(top,0);j<=Math.min(foot,255);j++){
    const a=j-top,b=foot-j,wy=cy*16+j;
    let color=a===0?p[3]:a===1?(season==='winter'?'#e1e4dc':p[5]):a===2?p[4]:b<2?p[0]:p[masonry(wx,wy)];
    if(nearEdge<3&&a>2)color=p[nearEdge===0?0:2];
    fill(g,color,x0+i,j,1,1);
   }
  }
 }
}
const drop=n=>n>1?1:0;
const cuts=[
 [41,44,13,19,16,19],[45,48,37,42,38,41],[86,89,46,52,47,51],[103,106,39,45,40,44],
 [41,45,106,117,106,110],[75,79,106,116,106,110],[98,102,106,114,106,110],
 [49,54,124,137,126,133],[254,258,123,132,124,128],
];
export function treads(c){
 if(c?.ground!=='stair')return false;
 const a=cuts.find(([l,r,t,b])=>c.wx>=l&&c.wx<=r&&c.wy>=t&&c.wy<=b);
 return !a||c.wy>=a[4]&&c.wy<=a[5];
}
export function paintStair(g,u,v,c,read){
 if(!treads(c))return;
 const x=c.wx,y=c.wy,x0=u*16,y0=v*16,p=palette.town;
 const stair=(i,j)=>treads(read(x+i,y+j));
 const sideL=!stair(-1,0),sideR=!stair(1,0),top=!stair(0,-1),bottom=!stair(0,1);
 const rural=setting(x,y)==='sierra'||x>=193;
 const cleft=rural?['#65544b','#8b7560','#a99576','#c0ab8c']:p;
 const step=(i,j,w,h,k)=>fill(g,k,x0+i,y0+j,w,h);
 // Pre-cut opening, milled into the profile, with the existing ground visible on the threshold.
 const low=sideL?4:0,high=sideR?12:16;
 for(let j=0;j<16;j++){
  const border=top&&j<3||bottom&&j>12;
  const wy=y*16+j,s=mod(wy,8),landing=y%4===0&&!top&&!bottom&&j>=5&&j<=12;
  if(!border){
   const tread=landing?cleft[2]:s===0?cleft[3]:s<5?cleft[2]:s<7?cleft[1]:cleft[0];
   step(low,j,high-low,1,tread);
   if(sideL){step(0,j,4,1,cleft[0]);step(1,j,2,1,s<4?cleft[3]:cleft[1]);}
   if(sideR){step(12,j,4,1,cleft[0]);step(12,j,2,1,s<4?cleft[2]:cleft[1]);}
   const h=hash(x,wy,73);
   if(s===2&&h%3===0)step(Math.max(low,2+h%9),j,2,1,cleft[1]);
  }else if(j===2||j===13){
   step(low,j,high-low,1,cleft[2]);
  }
 }
}
