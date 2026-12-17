/* Original pixel edging, terrain patterns and lighting layers for Valle del Alisio. */
const P={
 spring:['#62a84c','#88c251','#a8d05a','#c0d66b','#4a8851','#bc9a67','#e0b576','#f4d296','#82cfb5'],
 summer:['#6c9e4b','#8eb959','#a9c860','#b7cd70','#638a4a','#c6a073','#dfb781','#eacc90','#76bfb2'],
 autumn:['#9a9857','#b2ac62','#c5b268','#cabd76','#887d4a','#b69369','#d2a970','#e2bf8b','#84afaa'],
 winter:['#7b9d9a','#a7bebe','#b6c8c0','#d3ded7','#789392','#aca69c','#c9bdab','#decdb8','#90bcbb'],
};
const tileSize=32;
const greener=k=>k==='grass'||k==='darkGrass';
const trail=k=>k==='path'||k==='sand'||k==='stone';
const rand=(x,y,n=0)=>{let h=Math.imul(x+1009,1597334677)^Math.imul(y+1091,3812015801)^Math.imul(n+23,1284865837);h=Math.imul(h^(h>>>16),73244475);return ((h^(h>>>16))>>>0)/4294967296};
function rect(g,color,x,y,w,h){g.fillStyle=color;g.fillRect(x|0,y|0,w|0,h|0)}
function directional(g,color,x,y,side,along,depth,length,width){
 if(side===0)rect(g,color,x+along,y+depth,length,width);
 if(side===1)rect(g,color,x+tileSize-depth-width,y+along,width,length);
 if(side===2)rect(g,color,x+along,y+tileSize-depth-width,length,width);
 if(side===3)rect(g,color,x+depth,y+along,width,length);
}
const directions=[[0,-1],[1,0],[0,1],[-1,0]];
export function decorateTile(g,type,x,y,land,season,map){
 const a=P[season]||P.spring,px=x*32,py=y*32;
 if(trail(type)){
   // Irregular cobble/country lane margins, not square map-grid edges.
   for(const [side,[dx,dy]] of directions.entries()){
     const next=land(x+dx,y+dy);
     if(!greener(next))continue;
     for(let i=0;i<16;i++){
       const w=Math.min(8,2+Math.floor(rand(x+dx,y+dy,i*3+side)*5)+((i%5)===0?2:0)),d=i*2;
       directional(g,next==='darkGrass'?a[0]:a[1],px,py,side,d,0,2,w);
       if(i%3!==0)directional(g,a[4],px,py,side,d,w-1,2,1);
       directional(g,a[5],px,py,side,d,w,2,1);
       if(rand(x,y,160+side*22+i)>.75)directional(g,a[6],px,py,side,d,w+2,2,1);
     }
   }
   if(type==='stone'){
     for(let j=0;j<3;j++){
       if(rand(x,y,562+j)<.39)continue;
       const ox=4+Math.floor(rand(x,y,81+j)*24),oy=4+Math.floor(rand(x,y,89+j)*22);
       rect(g,'#8478614c',px+ox,py+oy+2,6,2);rect(g,'#e7d8b8b8',px+ox+1,py+oy,4,2);
     }
   }else if(type==='path'){
     for(let j=0;j<4;j++){
       const ox=6+Math.floor(rand(x,y,j+28)*20),oy=6+Math.floor(rand(x,y,j+38)*21),i=rand(x,y,j+501);
       if(i>.36){rect(g,a[5],px+ox,py+oy+1,4,1);rect(g,a[7],px+ox+1,py+oy,3,1)}
     }
   }
 }else if(greener(type)){
   const density=map==='farm'?(.11+(.12*(Math.sin(x*.48+y*.31)+1))):.27;
   for(let j=0;j<6;j++){
     const v=rand(x,y,90+j);if(v>density)continue;
     const ox=3+Math.floor(rand(x,y,j+13)*26),oy=5+Math.floor(rand(x,y,j+20)*23);
     rect(g,a[4],px+ox,py+oy+3,7,1);
     rect(g,a[0],px+ox+1,py+oy+1,5,2);
     rect(g,a[2],px+ox+2,py+oy,3,1);
     rect(g,a[3],px+ox+4,py+oy-2,1,3);
     if(j%2===0&&v<.10){rect(g,'#fff0c1',px+ox+1,py+oy-1,3,2);rect(g,'#e5af7a',px+ox+2,py+oy,1,1);}
   }
   for(const [side,[dx,dy]] of directions.entries()){
     const other=land(x+dx,y+dy);
     if(type==='grass'&&other==='darkGrass'){
       for(let i=0;i<8;i++){const w=1+Math.floor(rand(x,y,i+331+side*13)*4);directional(g,a[0],px,py,side,i*4,0,4,w);if(i%2===0)directional(g,a[2],px,py,side,i*4+1,w+1,2,1);}
     }
   }
 }else if(type==='mine'&&rand(x,y,491)>.72){
   const b=rand(x,y,17),ox=2+Math.floor(rand(x,y,16)*25),oy=4+Math.floor(rand(x,y,15)*24);
   rect(g,'#2f344c',px+ox,py+oy+2,6,1);
   rect(g,b>.5?'#777a91':'#64738c',px+ox+1,py+oy,4,2);
   if(b>.5)rect(g,'#a4a0a9',px+ox+1,py+oy,2,1);
 }
}
export function decorateWater(g,x,y,land,season,now,sea){
 const a=P[season]||P.spring,px=x*32,py=y*32;
 for(const [side,[dx,dy]] of directions.entries()){
   const next=land(x+dx,y+dy);
   if(next==='water'||next==='bridge')continue;
   for(let j=0;j<32;j++){
    const depth=5+Math.round(2*Math.sin((j+x*32+y*32)/6+side))
    directional(g,'#53d4be',px,py,side,j,0,1,depth+4)
    directional(g,'#b7edd3',px,py,side,j,0,1,depth+1)
    directional(g,'#cc9963',px,py,side,j,0,1,depth-1)
    if((j+Math.floor(now/220))%11<6)directional(g,'#f7ffe2',px,py,side,j,depth,1,1)
   }
   if(!sea&&side%2&&rand(x,y,66)>.33)for(let i=0;i<8;i++){
    const u=px+(side===1?26:2)+i%4,v=py+13+i*2,h=7+Math.floor(rand(x,y,i)*12)
    rect(g,'#287456',u,v-h,2,h)
    rect(g,'#a8cd4c',u,v-h,1,h-2)
    if(i%3===0)rect(g,'#984939',u,v-h-3,2,6)
   }
   for(let i=0;i<16;i++){
     const along=i*2,w=Math.floor(rand(x,y,i+side*77)*4);
     directional(g,'#f5d490',px,py,side,along,0,2,w+1);
     if(w>1&&i%3!==0)directional(g,a[8],px,py,side,along,w,2,1);
   }
 }
 if(!sea&&rand(x,y,435)>.88){
   const v=rand(x,y,3)>.5,ox=4+Math.floor(rand(x,y,4)*24),oy=6+Math.floor(rand(x,y,5)*24);
   rect(g,'#376d63',px+ox-2,py+oy,7,4);rect(g,'#679d64',px+ox-1,py+oy-1,6,3);rect(g,'#9cc17a',px+ox-1,py+oy-1,2,1);
   if(v){rect(g,'#edc0b3',px+ox+1,py+oy-3,3,2);rect(g,'#ffdea8',px+ox+2,py+oy-3,1,1);}
 }
 if(sea&&rand(x,y,12)>.72){
   const t=Math.floor(now/220)%12,ox=1+Math.floor(rand(x,y,21)*17),oy=Math.floor(rand(x,y,41)*28);
   rect(g,'#8cddc7',px+ox+t%5,py+oy,7+t%4,1);rect(g,'#c4f4d6',px+ox+2+t%4,py+oy+1,4+t%4,1);
 }
}
const castSize={tree:[58,13],pine:[45,11],farmhouse:[142,14],shop:[96,13],barn:[58,12],wood:[10,4],rock:[10,4],bush:[39,9],crop:[21,5],weeds:[20,5],flower:[19,5],chest:[32,7],bench:[14,4],barrel:[10,4],fence:[13,4]};
const shadowSprites=new Map();
export function castPixelShadow(g,kind,x,y,season,strength=1){
 const s=castSize[kind];if(!s)return;
 if(typeof document==='undefined'||!g.drawImage){paintShadow(g,s,x,y,season,strength);return;}
 const x0=80,y0=4,W=184,H=48,winter=season==='winter',key=kind+'/'+winter+'/'+strength;
 let bitmap=shadowSprites.get(key);
 if(!bitmap){
  bitmap=document.createElement('canvas');bitmap.width=W/2;bitmap.height=H/2;
  const p=bitmap.getContext('2d');p.scale(.5,.5);
  paintShadow(p,s,x0,y0,season,strength);shadowSprites.set(key,bitmap);
 }
 g.drawImage(bitmap,Math.round((x-x0)/2)*2,Math.round((y-y0)/2)*2,W,H);
}
function paintShadow(g,s,x,y,season,strength){
 const [w,h]=s,cx=x+16-w*.045,cy=y+24;
 const old=g.globalAlpha;
 g.globalAlpha=old*.16*strength;
 const color=season==='winter'?'#415967':'#244555';
 for(let i=0;i<h;i+=2){
   const a=Math.sin((i+1)/(h+1)*Math.PI),span=Math.round(w*(.43+.58*a));
   rect(g,color,cx-span/2-i*.55,cy+i,span,2);
 }
 g.globalAlpha=old*.075*strength;
 for(let i=0;i<h;i+=2){
   const a=Math.sin((i+1)/(h+1)*Math.PI),span=Math.round(w*(.31+.35*a));
   rect(g,color,cx-span/2-3-i*.35,cy+i-1,span,2);
 }
 g.globalAlpha=old;
}
