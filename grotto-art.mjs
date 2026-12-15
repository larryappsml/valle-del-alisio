/** Mina Bermeja · estratos pintados con píxeles enteros. Sin estado, atlas ni reglas de juego. */
const T=32;
const colors=[
 {ground:['#343846','#3b3e4c','#444657','#494b5b','#515362'],ledge:['#2c303e','#353a49','#414758','#4b5162','#5a5d6c'],path:'#575565',grit:'#686574',mineral:'#847283',air:'#262c3a',lamp:'#e4ae75'},
 {ground:['#3b3945','#43404c','#4d4651','#534b55','#5c515b'],ledge:['#33303d','#3d3745','#474050','#544a56','#655660'],path:'#66585c',grit:'#73636a',mineral:'#ad795c',air:'#2c2838',lamp:'#e9a874'},
 {ground:['#303b4a','#354453','#3e4c5a','#475663','#4e606e'],ledge:['#253347','#2d4051','#364e5d','#426169','#53737b'],path:'#536673',grit:'#667783',mineral:'#759c9e',air:'#212c41',lamp:'#edbc85'},
 {ground:['#303249','#363950','#40435a','#494961','#51536c'],ledge:['#25263e','#2f334d','#3c4260','#495476','#5a6686'],path:'#5a5a75',grit:'#686f89',mineral:'#8596b2',air:'#202237',lamp:'#edbc85'},
];
const ores={
 stone:['#4b5360','#686b73','#85858a','#a5a199'],
 copper:['#754a53','#a05648','#d88d66','#ffd092'],
 coal:['#292a36','#394252','#526070','#a9a9b0'],
 quartz:['#74708a','#a8a2b3','#e0cfd2','#fff1d9'],
 amber:['#704958','#aa6651','#df9e55','#ffe193'],
 gem:['#335a72','#518799','#79c3c4','#d4fff0'],
};
const cap=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
const palette=f=>f>=17?3:f>=10?2:f>=5?1:0;
const hash=(x,y,n=0)=>{
 let a=Math.imul(x+0x1291,0x297a2d39)^Math.imul(y+0x195,0x41c64e6d)^Math.imul(n+0x78,0x4ab57219);
 a=Math.imul(a^(a>>>13),0x6a5d39e9);return ((a^(a>>>16))>>>0)/4294967296;
};
const blend=(a,b,t)=>a+(b-a)*t;
function vnoise(x,y,n){
 const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b;
 return blend(blend(hash(a,b,n),hash(a+1,b,n),u),blend(hash(a,b+1,n),hash(a+1,b+1,n),u),v);
}
function rect(g,color,x,y,w,h){g.fillStyle=color;g.fillRect(x,y,w,h);}
// Rasterize at game resolution rather than tracing antialiased vector edges.
function shape(g,color,p){
 g.fillStyle=color;
 let min=Infinity,max=-Infinity;for(const a of p){if(a[1]<min)min=a[1];if(a[1]>max)max=a[1];}
 for(let y=min;y<max;y++){
  const row=y+.5,hits=[];
  for(let i=0,j=p.length-1;i<p.length;j=i++){
   const a=p[i],b=p[j];
   if((a[1]<=row&&b[1]>row)||(b[1]<=row&&a[1]>row))hits.push(a[0]+(row-a[1])*(b[0]-a[0])/(b[1]-a[1]));
  }
  hits.sort((a,b)=>a-b);
  for(let i=0;i+1<hits.length;i+=2){
    const left=Math.round(hits[i]),right=Math.round(hits[i+1]);
    if(right>left)g.fillRect(left,y,right-left,1);
  }
 }
}
function tunnelShade(g,x,y,wx,wy,p,f){
 const tx=wx/32|0,ty=wy/32|0,atN=ty===4,atS=ty===25,atW=tx===5,atE=tx===34;
 if(atN&&tx!==20){
   const notch=Math.floor(hash(tx,3,f)*5);
   shape(g,p.air,[[x,y],[x+32,y],[x+32,y+4],[x+28,y+4],[x+28,y+6],[x+19,y+6],[x+19,y+9+notch],[x+6,y+9+notch],[x+6,y+5],[x,y+5]]);
   rect(g,p.ground[1],x+7,y+9+notch,11,1);
 }
 if(atS&&tx!==20){
   const notch=hash(tx,8,f)<.52?3:6;
   shape(g,p.air,[[x,y+29],[x+8,y+29],[x+8,y+32-notch],[x+22,y+32-notch],[x+22,y+29],[x+32,y+29],[x+32,y+32],[x,y+32]]);
 }
 if(atW||atE){
   const a=atW?x:x+31;
   rect(g,p.air,a,y,1,32);rect(g,p.ground[0],atW?x+1:x+29,y+2,2,25);
 }
}
function floor(g,x,y,wx,wy,p,f){
 rect(g,p.ground[2],x,y,32,32);
 for(let j=0;j<T;j+=4){
   let last=null,start=0;
   for(let i=0;i<=T;i+=4){
     const u=wx+i,v=wy+j,pass=1-cap(Math.abs(u-(640+Math.sin(v*.010+f*.23)*27))/99,0,1);
     const noise=vnoise(u/59,v/44,f)*.63+
       vnoise((u+v*.45)/15,(v-u*.14)/15,f+51)*.24+hash(u>>2,v>>2,f)*.13;
     const shade=cap((noise*5+pass*.8-.35)|0,0,4);
     const c=i===T?null:p.ground[shade];
     if(c!==last){if(i>start&&last)rect(g,last,x+start,y+j,i-start,4);start=i;last=c;}
   }
 }
 const tx=wx>>5,ty=wy>>5;
 if(hash(tx,ty,f)<.37){
   const a=4+(hash(tx,ty,f+23)*21|0),b=5+(hash(tx,ty,f+31)*22|0);
   rect(g,p.ground[1],x+a-2,y+b,6,1);
   rect(g,p.ground[0],x+a+1,y+b+1,3,1);
   if(hash(tx,ty,f+11)<.6)rect(g,p.ground[3],x+a-1,y+b-1,4,1);
 }
 for(let i=0;i<6;i++){
   const u=2+(hash(tx+i*7,ty,f+45)*28|0),v=2+(hash(tx,ty+i*5,f+2)*28|0);
   if(hash(tx+i,ty-i,f)<.41){rect(g,p.ground[0],x+u,y+v,2,1);rect(g,p.grit,x+u+1,y+v-1,1,1);}
 }
 if(hash(tx,ty,f+6)>.86){
  const u=4+(hash(tx,ty,f+13)*22|0),v=8+(hash(tx,ty,f+2)*18|0);
  shape(g,p.ground[0],[[x+u-2,y+v],[x+u+3,y+v-3],[x+u+7,y+v],[x+u+6,y+v+2],[x+u-1,y+v+2]]);
  rect(g,p.grit,x+u+1,y+v-2,3,1);rect(g,p.ground[3],x+u-1,y+v-1,7,1);
 }
 // Dust catches only the painted edge of the winding main gallery.
 if(Math.abs(wx+16-(640+Math.sin((wy+16)*.010+f*.23)*27))<79&&hash(tx,ty,f+20)<.66){
   for(let q=0;q<3;q++){
     const a=3+(hash(tx-q,ty+q,f+13)*23|0),b=2+(hash(tx+q,ty+q,f+13)*27|0);
     rect(g,p.path,x+a,y+b,2+(q%2),1);
   }
 }
 tunnelShade(g,x,y,wx,wy,p,f);
}
function wall(g,x,y,wx,wy,p,f){
 rect(g,p.ledge[1],x,y,32,32);
 const tx=wx>>5,ty=wy>>5;
 for(let j=0;j<T;j+=2){
  let last=null,start=0;
  for(let i=0;i<=T;i+=2){
    const u=wx+i,v=wy+j;
    const slant=(v+u*.125+4*Math.sin(u*.031+f*.27)+7*vnoise(u/72,v/52,f+9))/(f>=10?15:13);
    const band=slant-Math.floor(slant);
    const rough=vnoise(u/19,v/23,f+33);
    const base=rough>.69?3:rough>.34?2:1;
    const c=i===T?null:p.ledge[cap((band<.12?0:band<.22?base+1:base),0,4)];
    if(c!==last){if(i>start&&last)rect(g,last,x+start,y+j,i-start,2);start=i;last=c;}
  }
 }
 for(let i=0;i<5;i++){
  const u=2+(hash(tx+i,ty,f+2)*24|0),v=2+(hash(tx,ty+i,f+8)*28|0);
  rect(g,i===2?p.ledge[0]:p.ledge[4],x+u,y+v,1+(i%3),1);
 }
 const edge=(ty===3||ty===26)&&tx>=5&&tx<=34;
 if(edge){
   const a=ty===3?y+24:y,shift=ty===3?1:-1;
   shape(g,p.air,[[x,a+4],[x+8,a+4],[x+8,a+shift+1],[x+22,a+shift+1],[x+22,a+5],[x+32,a+5],[x+32,a+8],[x,a+8]]);
   rect(g,p.ledge[4],x+9,a,12,1);
 }
 // Recesses with isolated warm lamps, only on the approach-facing top edge.
 if(ty===3&&tx>=6&&tx<=33&&tx%8===0&&tx!==20){
   const a=x+16,b=y+18;
   rect(g,p.ledge[3],a-8,b-4,17,11);rect(g,p.ledge[4],a-4,b-4,9,10);
   rect(g,p.air,a-2,b+2,5,7);rect(g,p.mineral,a-3,b+1,7,2);
   rect(g,p.lamp,a-2,b-2,5,4);rect(g,'#ffe7a4',a,b-4,2,5);rect(g,p.lamp,a-1,b-5,1,2);
 }
}
export function drawGrottoTile(g,k,x,y,o={}){
 if(k!=='mine'&&k!=='mineWall')return false;
 const f=Math.max(1,o.floor|0),p=colors[palette(f)];
 const wx=o.worldX??x,wy=o.worldY??y;
 if(k==='mine')floor(g,x,y,wx,wy,p,f);
 else wall(g,x,y,wx,wy,p,f);
 return true;
}
const oreCache=new Map();
function canvas(){
 if(typeof OffscreenCanvas!=='undefined')return new OffscreenCanvas(34,34);
 if(typeof document!=='undefined'){const c=document.createElement('canvas');c.width=c.height=34;return c;}
 return null;
}
function oreArt(g,type,f,form){
 const pal=colors[f],c=ores[type],dx=form%3-1,slope=(form>>1)%2;
 const q=(color,coords)=>shape(g,color,coords.map(([x,y])=>[x+dx,y]));
 const p=(color,x,y,w,h=1)=>rect(g,color,x+dx,y,w,h);
 // Muted contact shadows and individualized rock footprints.
 q('#1d243266',[[1,26],[8,23],[27,23],[33,27],[31,30],[10,31],[3,29]]);
 const matrix=(coords,facet,light)=>{q(pal.ledge[0],coords);q(pal.ledge[2],facet);q(pal.ledge[3],light);};
 const shards=(x,y,n,angle)=>{
   for(let i=0;i<n;i++){
     const a=x+((i*5)%9)-4,b=y+((i*3)%5)-2,k=i%3;
     p(c[2],a,b,1+k);if(angle||i%2===0)p(c[3],a+1,b-1,1);
   }
 };
 if(type==='stone'){
   matrix([[3,20],[8,13],[15,11],[19,12],[23,16],[29,17],[31,22],[27,27],[11,28],[3,24]],[[4,20],[9,14],[16,12],[22,17],[28,19],[29,22],[24,26],[12,26],[5,24]],[[7,18],[11,14],[16,12],[21,16],[16,19],[10,21]]);
   q(c[1],[[13,19],[17,17],[23,18],[27,20],[22,22],[16,22]]);
   p(c[2],15,18,4);p(c[2],20,20,3);p(c[0],13,22,6);p(c[3],11,16,2);
   p(c[1],8,24,4);p(c[0],24,24,4);p(c[3],20,19,1);
 }else if(type==='copper'){
   matrix([[2,23],[7,14],[10,9],[17,8],[21,12],[26,12],[31,20],[29,26],[25,28],[11,28],[5,26]],[[4,22],[8,15],[11,11],[16,10],[20,12],[25,14],[29,20],[27,25],[20,26],[10,26]],[[7,18],[10,12],[16,10],[20,12],[19,15],[13,16],[11,20]]);
   q(c[0],[[6,24],[9,20],[13,17],[13,14],[17,12],[21,13],[23,16],[21,19],[23,23],[18,26],[12,23]]);
   q(c[1],[[8,23],[11,20],[15,17],[14,15],[18,13],[21,14],[22,17],[20,19],[20,23],[18,24],[15,22],[12,23]]);
   q(c[2],[[12,21],[14,18],[16,16],[16,14],[19,14],[20,16],[18,18],[19,21],[16,22],[15,21]]);
   p(c[3],16,15,3);p(c[3],15,17,2);p(c[2],11,22,2);p(c[2],24,17,3);p(c[1],25,20,3);
   shards(16,19,5,0);
 }else if(type==='coal'){
   matrix([[2,22],[7,17],[12,15],[15,16],[20,11],[25,12],[28,16],[31,22],[27,27],[14,28],[4,26]],[[4,22],[8,18],[13,16],[19,14],[23,12],[26,15],[29,22],[25,26],[13,26],[6,25]],[[8,19],[13,16],[18,17],[21,13],[24,13],[24,16],[20,21],[14,21],[11,23]]);
   q(c[0],[[5,23],[8,21],[12,22],[10,19],[13,17],[16,18],[18,21],[20,16],[25,15],[28,20],[25,24],[21,24],[18,25],[11,25]]);
   q(c[1],[[9,22],[12,19],[15,19],[17,22],[15,23],[11,24]]);
   q(c[1],[[20,18],[24,16],[26,18],[25,22],[21,23]]);
   p(c[2],12,20,3);p(c[2],22,18,3);p(c[3],24,17,1);p(c[3],10,22,1);p(c[2],22,22,2);
 }else if(type==='amber'){
   matrix([[3,23],[7,15],[14,13],[17,16],[24,15],[29,18],[31,22],[26,28],[11,28],[5,26]],[[4,22],[9,16],[14,14],[18,17],[24,16],[29,20],[28,24],[23,27],[13,26],[6,25]],[[7,19],[10,16],[14,14],[17,17],[14,20],[9,21]]);
   q(c[0],[[9,21],[10,15],[13,12],[14,9],[18,8+slope],[22,10],[23,14],[25,16],[23,20],[20,23],[16,24],[11,24]]);
   q(c[1],[[10,19],[12,15],[14,13],[15,10],[19,9+slope],[22,12],[23,16],[21,21],[19,22],[13,23]]);
   q(c[2],[[12,18],[15,14],[16,11],[19,10+slope],[21,13],[20,17],[18,19],[15,20]]);
   p(c[3],16,11+slope,3);p(c[3],15,12+slope,2);p(c[2],12,19,4);p(c[3],18,19,1);p('#885448',19,14,2);p('#99594b',18,15,2);
   p(c[2],23,22,3,2);p(c[1],25,23,3);p(c[3],24,21,1);
 }else if(type==='quartz'){
   matrix([[3,23],[7,18],[12,17],[17,19],[22,18],[28,19],[31,23],[26,27],[17,29],[8,28]],[[4,23],[8,19],[13,18],[17,21],[22,20],[28,21],[29,24],[23,26],[12,27],[7,26]],[[6,23],[9,19],[13,19],[17,21],[14,22],[10,24]]);
   const spikes=[
     [[7,23],[5,17],[6,12],[9,13],[14,18],[15,23]],
     [[12,23],[11,15],[13,7+slope],[16,6+slope],[20,12],[19,19],[17,24]],
     [[19,24],[20,17],[23,10],[26,9],[27,13],[25,20],[24,24]],
   ];
   for(let i=0;i<spikes.length;i++){
    q(c[0],spikes[i]);
    if(i===0){q(c[2],[[7,22],[6,14],[8,14],[12,17],[12,22]]);p(c[3],7,15,1,3);}
    if(i===1){q(c[2],[[13,22],[12,15],[14,8+slope],[16,8+slope],[17,11],[16,20]]);q(c[1],[[17,11],[19,13],[18,19],[16,21]]);p(c[3],14,10+slope,1,6);}
    if(i===2){q(c[2],[[20,22],[21,17],[24,11],[26,11],[24,18],[22,23]]);p(c[3],24,12,1,3);}
   }
   p(c[3],15,16,2);p(c[1],13,20,3);p(c[2],8,24,5);p(c[3],23,23,2);
 }else{
   matrix([[2,24],[7,20],[12,21],[18,19],[22,18],[28,19],[31,23],[28,27],[21,29],[10,29],[4,27]],[[4,24],[8,21],[13,22],[18,20],[23,19],[28,20],[30,24],[25,27],[17,27],[8,27]],[[6,23],[8,21],[13,22],[16,21],[19,21],[19,23],[13,25],[8,25]]);
   // Four prismatic blue crystals with uneven inclinations, grounded in the host rock.
   q(c[0],[[7,24],[5,19],[6,16],[9,15],[13,18],[13,24]]);
   q(c[0],[[11,25],[10,16],[11,8],[15,5+slope],[19,8],[21,15],[20,24]]);
   q(c[0],[[18,25],[19,15],[25,10],[28,11],[29,16],[26,20],[25,24]]);
   q(c[0],[[25,24],[27,18],[30,17],[31,20],[29,24]]);
   q(c[1],[[7,23],[6,19],[9,17],[12,19],[12,23]]);
   q(c[2],[[12,23],[11,16],[12,9],[15,6+slope],[16,9],[15,17],[16,23]]);
   q(c[1],[[16,7+slope],[18,9],[20,16],[19,23],[16,24],[15,18]]);
   q(c[2],[[19,23],[20,16],[25,12],[27,12],[26,16],[22,20],[21,24]]);
   q(c[1],[[27,14],[28,15],[26,19],[25,23],[22,23],[23,19]]);
   p(c[3],13,10+slope,1,7);p(c[3],14,8+slope,2);p(c[3],23,14,2);p(c[3],22,15,2);p(c[2],27,21,3);p(c[3],29,19,1);
   p(c[2],8,20,2);p(c[3],7,19,1);p(c[2],14,20,2);p(c[3],17,17,1);
 }
 p(pal.ledge[4],7,26,2);p(pal.ledge[3],23,27,3);p(pal.ledge[0],12,27,4);
}
export function drawGrottoOre(g,x,y,o={}){
 const type=o.ore||o.name||o.type;
 if(!Object.hasOwn(ores,type))return false;
 const form=cap(Math.floor(hash(x|0,y|0,o.seed||0)*6),0,5),f=palette(o.floor|0),key=type+':'+f+':'+form;
 let c=oreCache.get(key);
 if(c===undefined){
  c=canvas();oreCache.set(key,c);
  if(c)oreArt(c.getContext('2d'),type,f,form);
 }
 if(c)g.drawImage(c,x-1,y-1);
 else {g.save();g.translate(x-1,y-1);oreArt(g,type,f,form);g.restore();}
 if(['copper','amber','quartz','gem'].includes(type)&&Number.isFinite(o.time)&&o.time>0){
   const t=(Math.floor(o.time/105)+(o.seed||0)*17+(x|0))%74;
   if(t>=0&&t<5){
     const u=x+17+form%3-1,v=y+(type==='gem'?8:type==='quartz'?10:13)+(form>>1)%2;
     rect(g,ores[type][3],u,v-1,1,3);
     if(t>=1&&t<=3){rect(g,ores[type][2],u-1,v,3,1);rect(g,'#ffffeb',u,v,1,1);}
   }
 }
 return true;
}
