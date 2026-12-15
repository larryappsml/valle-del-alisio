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
    const slant=(v+u*.125+3*Math.sin(u*.035+f*.27)+4*vnoise(u/62,v/54,f+9))/13;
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
function flecks(g,cs,type,x,y,shapeIdx){
 const [shade,deep,light,spark]=cs;
 if(type==='stone'){
  shape(g,deep,[[x-4,y],[x-3,y-3],[x+1,y-4],[x+4,y-2],[x+4,y+1],[x,y+3]]);
  rect(g,light,x-2,y-2,3,1);return;
 }
 if(type==='copper'||type==='coal'){
  const n=type==='coal'?4:6;
  for(let i=0;i<n;i++){
   const a=x+((i*7+shapeIdx*3)%11)-5,b=y+((i*3+shapeIdx*2)%7)-2;
   const q=i%4===0?2:1;
   rect(g,shade,a-1,b,3+q,2);rect(g,deep,a,b-1,2+q,2);
   rect(g,light,a,b-1,1+q,1);if(i%2===0)rect(g,spark,a,b-2,1,1);
  }
  return;
 }
 if(type==='amber'){
  shape(g,shade,[[x-5,y],[x-4,y-5],[x+2,y-6],[x+5,y-3],[x+5,y+2],[x+2,y+4],[x-2,y+3]]);
  shape(g,deep,[[x-4,y-1],[x-3,y-4],[x+2,y-5],[x+4,y-2],[x+3,y+2],[x,y+3]]);
  rect(g,light,x-2,y-4,4,1);rect(g,light,x-3,y-3,3,3);rect(g,spark,x-2,y-4,2,1);
  rect(g,shade,x+1,y+1,2,1);rect(g,light,x+5,y-3,2,2);
  return;
 }
 const hi=type==='gem'?11:8;
 for(const [a,b,h,w] of [[x-4,y,hi-4,3],[x,y,hi,4],[x+4,y+1,hi-5,3]]){
  shape(g,shade,[[a-w,b+1],[a-w,b-h+4],[a,b-h],[a+w,b-h+3],[a+w,b],[a+1,b+3]]);
  shape(g,light,[[a-w+1,b],[a-w+1,b-h+4],[a,b-h+1],[a+1,b-h+3],[a+1,b+1]]);
  shape(g,deep,[[a+1,b-h+2],[a+w,b-h+3],[a+w,b],[a+1,b+2]]);
  rect(g,spark,a-1,b-h+3,1,Math.max(1,h-5));
 }
}
function oreArt(g,type,f,form){
 const pal=colors[f],cs=ores[type];
 const a=form%3-1,b=(form>>1)%2,q=form%2,x=a;
 shape(g,'#22263570',[[2,25],[8,23],[27,23],[33,27],[31,31],[8,31],[2,29]]);
 const P=(d)=>d.map(([u,v])=>[u+x,v]);
 shape(g,pal.ledge[0],P([[3,24],[4,20],[8,15],[11,12+b],[16,8+q],[23,9+q],[29,14],[31,20],[30,25],[27,28],[11,28],[7,26]]));
 shape(g,pal.ledge[2],P([[4,23],[7,17],[12,13],[15,11],[22,10+q],[27,14],[30,20],[29,24],[24,26],[18,26],[14,24],[11,26],[7,25]]));
 shape(g,pal.ledge[3],P([[8,17],[12,13],[15,10+q],[21,9+q],[26,12],[25,16],[22,18],[17,16],[13,19],[9,19]]));
 shape(g,pal.ledge[1],P([[21,20],[26,16],[29,17],[30,22],[27,26],[22,26],[20,24]]));
 shape(g,pal.ledge[4],P([[10,15],[14,11+q],[17,10+q],[18,11],[16,13],[13,13],[13,15],[11,16]]));
 rect(g,pal.ledge[4],x+7,20,3,1);rect(g,pal.ledge[3],x+5,23,4,1);
 rect(g,pal.ledge[4],x+15,13,3,1);rect(g,pal.ledge[2],x+19,22,4,1);
 rect(g,pal.ledge[4],x+12,26,2,1);rect(g,pal.ledge[0],x+24,26,4,1);
 flecks(g,cs,type,17+x,18+b,form);
 if(type!=='stone'&&type!=='gem'&&type!=='quartz'){
    rect(g,cs[1],x+24,22,3,2);rect(g,cs[2],x+24,21,2,1);
 }
 if(type==='gem'||type==='quartz')rect(g,cs[2],x+7,20,2,1);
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
