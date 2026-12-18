import {builtTerraceAt} from './villa-retaining.mjs';
import {strata} from './riscos-arte.mjs';
import {terrainArt} from './tierra-arte.mjs';
/** Relief on a 16 px tile grid. Mountain faces follow the existing ground mask
 * and use one material profile from shoulder to base. Built retaining walls
 * use a separate profile joined to the stair cutouts of the gameplay grid. */
const walls=[[11,72,93],[10,94,50],[35,105,66],[13,118,86],[119,36,70],[207,48,70]];
const palette={
 sierra:[[82,72,65],[109,96,79],[129,114,91],[148,132,103],[171,150,115]],
 coast:[[70,79,80],[94,101,96],[121,125,108],[147,146,123],[176,165,137]],
 loma:[[83,69,62],[109,89,70],[136,113,88],[163,138,104],[189,164,123]],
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
const setting=(x,y)=>x<111&&y<53||x>=240&&y>=110?'sierra':x<119&&y>=119?'coast':'loma';
const pick=(x,y,row)=>hash(x,y,row)%31;
function ledgeKind(x,y,c){
 return c?.paint==='rock'&&walls.some(([a,j,w])=>j===y&&x>=a&&x<a+w)?'masonry':null;
}
// Sampling columns with a halo rather than drawing a wall per rock cell.
// The next non-rock coordinate defines the toe; deepest rock uses a quiet slope.
export function makeReliefProfile(cx,cy,sample){
 const W=256,H=256,pad=18,span=48,w=W+pad*2,h=H+span*2;
 // The world already uses one material sample per tile. Cache the halo
 // at that same scale, then expand only the rock mask, not the texture.
 const ox=Math.floor(cx-pad/16),oy=Math.floor(cy-span/16);
 const tw=Math.ceil(cx+(W+pad)/16)-ox,th=Math.ceil(cy+(H+span)/16)-oy;
 const tileRock=new Uint8Array(tw*th);
 for(let v=0;v<th;v++)for(let u=0;u<tw;u++)tileRock[v*tw+u]=sample(ox+u+.5,oy+v+.5).k==='rock';
 if(!tileRock.some(Boolean))return null;
 const run=new Uint16Array(w*h),up=new Uint16Array(w*h),side=new Uint8Array(w*h),rock=new Uint8Array(w*h);
 for(let j=0;j<h;j++){
  const y=cy+Math.floor((j-span)/16)-oy,row=y*tw;
  for(let i=0;i<w;i++)rock[j*w+i]=tileRock[row+cx+Math.floor((i-pad)/16)-ox];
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
  const o=(span+j)*w+i+pad;
  if(rock[o])return {toe:Math.min(47,run[o]-1),back:Math.min(47,up[o]-1),side:Math.min(17,side[o]),
   turn:Math.sign(Math.min(47,run[o+1])-Math.min(47,run[o-1]))};
  for(let n=1;n<=6;n++)if(rock[o-w*n])return {above:n};
  return {above:99};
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
 return .44+hi+(n%9)*.026+(xx>4?.085:xx<-4?-.105:0);
}
export const sierraHeight=x=>29+Math.round(Math.sin(x*.025)*3+Math.sin(x*.095)*2);
const lipOffset=6;
// Convert only the tops of broad stone masses. The face remains an obstacle.
export function isSierraShelf(x,y,sample){
 if(x>=111||setting(x,y)!=='sierra'||sample(x,y).k!=='rock')return false;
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
  return mix(old,[55,43,59],[0,.49,.35,.23,.14,.07][f]);
 }
 // Use this same column for the high shelf, the turning edge and the foot.
 const {toe,back,side,turn}=profile;
 if(toe==null)return old;
 const p=palette[s],sun=hash(x>>2,y>>2,41);
 const natural=s==='sierra',foothill=s==='loma';
 const recess=Math.max(0,1-Math.abs(x-296)/67)*Math.max(0,1-Math.abs(y-475)/72);
 const crest=natural?(x>=3840?47:Math.min(47,sierraHeight(x)+lipOffset+Math.round(17*recess))):foothill?19:17;
 const turf=season==='winter'?[209,224,210]:season==='autumn'?[193,152,65]:[154,181,64];
 const root=season==='winter'?[95,108,116]:season==='autumn'?[123,82,52]:[85,103,43];
 const cap=natural?Math.max(0,Math.min(toe-crest,side-4,back-1)):0;
 if(natural&&toe>crest+5&&grass)return grass;
 // Thin slivers read as earth cuts, not miniature mountains.
 const depth=toe+back+1;
 const top=Math.min(back,crest-toe,side+1);
 const nick=(hash(x>>2,0,66)%4);
 if(foothill&&top>=0&&top<=2&&toe>5)return mix(root,p[3],top===1?.59:.33);
 // A broad exposed shelf remains visibly rocky: not green or walkable.
 if(foothill&&toe>crest) {
  const t=terrainArt[10],j=3*((x&63)+(y&63)*64),hashShade=hash(x>>2,y>>2,48)%11;
  return mix(p[hashShade<=1?1:hashShade>=8?3:2],[t[j],t[j+1],t[j+2]],.27);
 }
 if(natural&&top<=2+nick&&toe>2){
  if(cap>0&&grass)return mix(turf,grass,cap/6);
  if(top<=0)return mix(turf,grass||turf,.5);
  if(top===1)return mix(turf,[255,230,149],.66);
  if(top<=2+nick)return top===2?root:mix(root,p[1],.5);
 }
 const f=facet(x,y);
 const light=f+(turn>0?.09:turn<0?-.08:0);
 let ink=p[light<.29?0:light<.46?1:light<.58?2:light<.71?3:4];
 // A continuous fissure at the base, broken shelves of slate and limestone.
 const fold=mod(x+Math.floor(y/5)+Math.round(2*Math.sin(y*.19)),23);
 if(fold<2&&top>4&&toe>3&&mod(y+Math.floor(x/23)*11,31)<18)
  ink=fold===0?p[0]:p[3];
 // Reflected light on the upper facets, occlusion just below the turf.
 if(natural&&top>2){
   const t=terrainArt[10],u=x&127,v=y&127;
   const j=3*((v>63?127-v:v)*64+(u>63?127-u:u));
   ink=mix(ink,[t[j],t[j+1],t[j+2]],.42);
  if(top<=5+nick)ink=mix(ink,[55,41,46],.55);
  else if(top<=8+nick)ink=mix(ink,p[0],.24);
  else if(toe>10&&light>.68)ink=mix(ink,[233,196,135],.31);
  if(toe<11)ink=mix(ink,[65,50,62],(11-toe)*.036);
 }
 if(depth>=10&&toe<=crest&&side>1){
  const foldX=mod(x,1024),u=Math.min(foldX,1023-foldX);
  const a=strata[!natural&&!foothill||natural&&x>=3840?1:0];
  const v=Math.floor(39*(1-toe/Math.min(crest,depth-1))),j=4*(512*v+u);
  let rock=[a[j],a[j+1],a[j+2]],alpha=a[j+3];
  if(natural&&x<650&&y>300){
   const b=strata[2],dist=Math.hypot((x-294)/290,(y-510)/190);
   const ore=Math.max(0,Math.min(1,(1.1-dist)*1.6))*.82;
   rock=mix(rock,[b[j],b[j+1],b[j+2]],ore);
   alpha+=(b[j+3]-alpha)*ore;
  }
  ink=mix(ink,rock,.84*alpha/255*Math.min(1,side/5));
 }
 if(toe<2||side===1)return toe===0?dark:p[0];
 if(toe<5||depth<7)return mix(ink,p[0],.47);
 if(sun%17===0&&top<9&&natural)return mix(ink,root,.62);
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
  const left=read(x-1,y),right=read(x+1,y),above=read(x,y-1);
  const x0=u*16,base=v*16+15,first=!ledgeKind(x-1,y,left),last=!ledgeKind(x+1,y,right);
  for(let i=0;i<16;i++){
   const wx=x*16+i;
   const nearEdge=Math.min(first?i:16,last?15-i:16);
   const shift=nearEdge<6?Math.floor((6-nearEdge)*.7):0;
   const roll=0;
   const top=Math.max(base-21+roll+shift,above?.ground==='stair'?v*16:-999);
   const foot=base-Math.floor(shift/2);
   // Exterior terrace strips now own the shallow contact shadow. The
   // static native masonry backup is still available in each ground chunk.
   for(let j=Math.max(top,0);j<=Math.min(foot,255);j++){
    const a=j-top,b=foot-j,wy=cy*16+j;
    let color=a===0?p[3]:a===1?(season==='winter'?'#e1e4dc':p[5]):a===2?p[4]:b<2?p[0]:p[masonry(wx,wy)];
    // Capstones share their joints across tile boundaries. Quoins wrap
    // around the ends and the stair reveals instead of leaving open seams.
    const joint=mod(wx,21),buttress=mod(wx+19,137);
    if(a<5)color=a===0?p[1]:a===1?p[5]:a===4?p[0]:joint===0?p[1]:p[4];
    if(a===5)color=p[1];
    if(nearEdge<6||buttress<8){
     const u=nearEdge<6?nearEdge:buttress;
     color=a===0||b===0||u===0?p[0]:a===1||u===(nearEdge<6&&last?1:4)?p[5]:a===5||b===3?p[1]:u===5?p[2]:p[3];
    }else if(a>4&&a<12&&hash(wx>>2,y,30)%37<2&&mod(wx,4)<3){
     color=a<8?'#455b36':a<10?'#648336':'#87a446';
    }
    fill(g,color,x0+i,j,1,1);
   }
  }
 }
}
const cuts=[
 [8,9,30,35,32,35],[22,23,30,35,32,35],
 [41,44,13,19,16,19],[45,48,37,42,38,41],[86,89,46,52,47,51],[103,106,39,45,40,44],
 [254,258,123,132,124,128],
];
export function treads(c){
 if(c?.ground!=='stair')return false;
 // The actual step between the terraces is at y=105. The long rectangles
 // below it and the esplanade on the way to Candil are level approaches.
 if(c.wy>105&&c.wy<118&&c.wx<110||c.wy>=124&&c.wy<=137&&c.wx<110)return false;
 const a=cuts.find(([l,r,t,b])=>c.wx>=l&&c.wx<=r&&c.wy>=t&&c.wy<=b);
 return !a||c.wy>=a[4]&&c.wy<=a[5];
}
export function paintStair(g,u,v,c,read){
 if(!treads(c)||builtTerraceAt(c.wx,c.wy))return;
 const x=c.wx,y=c.wy,x0=u*16,y0=v*16,p=palette.town;
 const stair=(i,j)=>treads(read(x+i,y+j));
 const sideL=!stair(-1,0),sideR=!stair(1,0),top=!stair(0,-1),bottom=!stair(0,1);
 const rural=setting(x,y)==='sierra'||x>=193;
 const cleft=rural?['#65544b','#8b7560','#a99576','#c0ab8c']:p;
 const step=(i,j,w,h,k)=>fill(g,k,x0+i,y0+j,w,h);
 // Pre-cut opening, milled into the profile, with the existing ground visible on the threshold.
 const low=sideL?6:0,high=sideR?10:16;
 const stone=rural?['#483c38','#705447','#987453','#be976d','#deb982','#ffe3ae']:p;
 const short=top&&bottom;
 // Vertical risers end at a worn threshold, with matching shoulders on both sides.
 if(top&&rural){
  for(const left of [true,false]){
   if(left?!sideL:!sideR)continue;
   for(let j=0;j<16;j++){
    const width=Math.min(9,2+(j>>1));
    step(left?-width:16,j,width,1,stone[j<2?4:j<5?3:2]);
    step(left?-1:16,j,1,1,stone[0]);
   }
  }
 }
 // Stone returns rise from the apron on both sides. Fit the top course to
 // a one-tile city wall and cut back the earth on longer mountain flights.
 for(const left of [true,false]){
  if(left?!sideL:!sideR)continue;
  const i=left?0:10;
  for(let j=0;j<16;j++){
   const h=top?Math.max(0,4-Math.floor(j/3)):bottom?Math.max(0,Math.floor((j-4)/3)):0;
   step(i,j,6,1,stone[0]);
   if(h)step(left?0:16-h,j,h,1,stone[2]);
  }
 }

 for(let j=0;j<16;j++){
  const wy=y*16+j,s=mod(wy,short?4:6);
  const lip=top&&j<2,base=bottom&&j>=14;
  const tone=base?0:lip?4:s===0?5:s<3?3:s===(short?3:5)?1:2;
  step(low,j,high-low,1,stone[tone]);
  // The right parapet casts a narrow shadow over the treads.
  if(sideR&&!base)step(high-3,j,3,1,stone[Math.max(0,tone-1)]);
  if(tone===3){
   const seam=mod(Math.floor(wy/6)*7+x*3,16);
   if(seam>=low&&seam<high)step(seam,j,1,1,stone[2]);
  }
  for(const left of [true,false]){
   if(left?!sideL:!sideR)continue;
   const i=left?1:10,cap=(top&&j<6)||(bottom&&j>=10);
   step(i,j,5,1,stone[0]);
   step(i+1,j,3,1,stone[cap?4:s===0?2:3]);
   step(i+3,j,1,1,stone[5]);
   if(cap&&(j===0||j===10||j===5||j===15))step(i,j,5,1,stone[j===0||j===10?5:1]);
   if(!cap&&rural&&hash(x,wy>>2,13)%4===0)step(left?0:14,j,2,1,'#667238');
  }
 }
}
