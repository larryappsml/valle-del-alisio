/** Frutales del Alisio dibujados a resolución de un píxel por unidad, sin tocar el atlas. */
const shades={
 sapling_apricot:{green:['#48675d','#60836a','#7f9873','#a0af7b','#c1c58b'],fruit:['#a36451','#e19362','#f5bd7f'],bloom:['#c9998d','#ecd7b0'],style:'spread'},
 sapling_fig:{green:['#355d5e','#4a7671','#61917e','#85ad8b','#a5c397'],fruit:['#5c526b','#8c637d','#d293a2'],bloom:['#aa9b79','#dac893'],style:'lobed'},
 sapling_persimmon:{green:['#695f55','#898258','#ac995d','#c1ab5b','#d7bd76'],fruit:['#a75b4b','#df8650','#f5b467'],bloom:['#ae8b77','#dcc79c'],style:'tower'},
 sapling_lemon:{green:['#345d51','#477d5e','#688f63','#8baa6a','#aec285'],fruit:['#9c8b49','#dfbb5c','#f5db88'],bloom:['#dbd5a5','#f2e5bf'],style:'slender'},
};
const rand=(x,y,n=0)=>{let a=Math.imul(x+36,0x732f172f)^Math.imul(y+85,0x4ab57219)^Math.imul(n+71,0x6a5d39e9);a=Math.imul(a^(a>>>13),0x41c64e6d);return ((a^(a>>>16))>>>0)/4294967296;};
const cache=new Map();
const px=(g,c,x,y,w=1,h=1)=>{g.fillStyle=c;g.fillRect(Math.floor(x),Math.floor(y),w,h);};
function oval(g,c,x,y,w,h){
 for(let v=-h;v<=h;v++){
  const n=Math.max(0,Math.round(w*Math.sqrt(1-v*v/((h+.44)**2))));
  px(g,c,x-n,y+v,n*2+1);
 }
}
function line(g,c,x,y,a,b,w=1){
 const n=Math.max(1,Math.ceil(Math.abs(a-x)),Math.ceil(Math.abs(b-y)));
 for(let i=0;i<=n;i++)px(g,c,x+(a-x)*i/n,y+(b-y)*i/n,w,w);
}
function twig(g,a,b,u,v,t=3){
 line(g,'#715852',a,b,u,v,t);line(g,'#ac8466',a+1,b-1,u+1,v,Math.max(1,t-2));
}
function cloud(g,c,x,y,rx,ry,seed,lobed){
 oval(g,c[0],x,y+3,rx+1,ry+1);
 oval(g,c[1],x,y+1,rx,ry+1);
 oval(g,c[2],x-2,y-2,Math.max(2,rx-2),Math.max(2,ry-1));
 if(lobed){
  oval(g,c[2],x-rx+2,y,4,3);
  oval(g,c[2],x+rx-2,y-2,4,4);
  oval(g,c[1],x+rx-3,y+3,5,3);
 }
 oval(g,c[3],x-2,y-3,Math.max(2,rx-4),Math.max(1,ry-2));
 for(let d=0;d<9;d++){
  const dx=(rand(d,seed,44)-.5)*(rx*1.35),dy=(rand(d,seed,89)-.5)*(ry*1.35);
  const a=Math.round(x+dx),b=Math.round(y+dy);
  px(g,d%4?c[3]:c[4],a,b,2+d%2);if(d%3===0)px(g,c[2],a,b+1,3);
 }
}
const forms={
 spread:[[-17,-36,12,8],[16,-35,12,8],[-9,-47,13,9],[7,-49,14,9],[0,-39,16,10],[-5,-32,10,7]],
 lobed:[[-18,-36,11,8],[16,-40,14,8],[-12,-45,10,8],[1,-52,12,10],[8,-35,13,8],[-1,-43,15,7]],
 tower:[[-9,-34,11,9],[11,-36,11,10],[-10,-48,12,9],[5,-54,11,10],[0,-43,13,9],[1,-35,13,8]],
 slender:[[-12,-32,10,8],[11,-37,11,9],[-8,-45,10,10],[5,-51,12,10],[4,-42,13,8],[-1,-33,12,10]]
};
function draw(g,t,seed,rise){
 const {green,fruit,bloom,style}=shades[t.sapling];
 const age=t.stage||0;
 const dormant=t.season==='winter'&&t.sapling!=='sapling_lemon'&&!t.ripe;
 const scale=[.25,.42,.68,1][age],root=0;
 oval(g,'#273b3a36',3,root+2,[4,7,13,19][age],age>=2?4:2);
 px(g,'#765c54',-3,root-4,age+4,4);px(g,'#a37c60',-2,root-3,stageWidth(age),3);
 if(age<2){
   const h=age===0?-10:-21;
   twig(g,-1,0,1,h,age===0?2:3);
   twig(g,-1,h+6,-7,h+2,2);
   cloud(g,green,-4,h+1,age+4,3,seed+7,style==='lobed');
   cloud(g,green,5+rise,h-2,age+5,3+age,seed+19,style==='lobed');
   if(age===1)cloud(g,green,2+rise,h-8,5,4,seed+13,false);
   return;
 }
 const gTop=Math.round(-43*scale);
 twig(g,-2,0,-1,gTop,age===3?7:5);twig(g,0,0,1,gTop+1,Math.max(2,age));
 twig(g,0,-12*scale,-17*scale,-41*scale,3);twig(g,1,-17*scale,17*scale,-46*scale,3);
 twig(g,-3,-9*scale,-8*scale,-31*scale,3);twig(g,1,-12*scale,7*scale,-26*scale,2);
 let kind=0;
 for(const [x,y,a,b] of forms[style]){
   const u=Math.round(x*scale+rise),v=Math.round(y*scale),rx=Math.round(a*scale),ry=Math.round(b*scale);
   if(dormant&&age===3){
    twig(g,Math.trunc(u*.23),v+7*u/15+13,u,v,3);
    twig(g,u,v,u+(kind%2?-6:7),v-4,1);
    if(kind%2===0)cloud(g,['#645d5c','#736d63','#91876d','#a19473','#baaa82'],u,v,Math.round(rx*.57),Math.round(ry*.63),seed+kind,true);
   }else cloud(g,green,u,v,rx,ry,seed+kind,style==='lobed');
   if(age===3&&!dormant&&t.ripe){
     const n=kind%3===0?2:1;
     for(let q=0;q<n;q++){
       const a=u+((kind%3)*3)-4+q*7,b=v+Math.floor(ry/2)+(kind%2);
       const wide=t.sapling==='sapling_fig'?2:3,tall=t.sapling==='sapling_lemon'?3:2;
       oval(g,fruit[0],a,b,wide+1,tall+1);oval(g,fruit[1],a,b-1,wide,tall);px(g,fruit[2],a-1,b-2,2,1);px(g,green[0],a,b-4);
     }
   }else if(age===3&&!dormant&&t.season==='spring'&&kind%2===0){
     px(g,bloom[0],u-1,v+2,3,2);px(g,bloom[1],u,v+1,2,3);px(g,green[3],u,v+2);
   }
   kind++;
 }
}
const stageWidth=n=>n<2?3:6;
function surface(){if(typeof OffscreenCanvas!=='undefined')return new OffscreenCanvas(84,84);if(typeof document!=='undefined'){const c=document.createElement('canvas');c.width=c.height=84;return c;}return null;}
export function drawOrchard(g,x,y,o={}){
 if(!Object.hasOwn(shades,o.sapling))return false;
 const s=Number.isFinite(o.seed)?Math.abs(o.seed|0)%8:0,stage=Math.max(0,Math.min(3,o.stage|0));
 const sway=o.time&&stage>=2?Math.round(Math.sin(o.time*.0022+s*11)*.65):0;
 const k=[o.sapling,stage,s,o.season,o.ripe?1:0,sway].join('/');let c=cache.get(k);
 if(!c){
   c=surface();
   if(c){const ctx=c.getContext('2d');ctx.translate(42,72);draw(ctx,{...o,stage},s,sway);cache.set(k,c);}
 }
 if(c)g.drawImage(c,Math.round(x+16-42),Math.round(y+27-72));
 else {g.save();g.translate(Math.round(x+16),Math.round(y+27));draw(g,{...o,stage},s,sway);g.restore();}
 return true;
}
export function drawFarmResource(g,kind,x,y,o={}){
 if(kind!=='log'&&kind!=='boulder')return false;
 x+=16;y+=26;const b=(c,u,v,w,h)=>px(g,c,x+u,y+v,w,h);
 if(kind==='log'){
  oval(g,'#35483d41',x,y+2,15,4);
  for(let i=0;i<17;i++)b(i%5===0?'#ab7e5d':'#7b6254',-13+i,-8-(i%3===0?1:0),2,8);
  oval(g,'#bc946a',x+3,y-4,7,6);oval(g,'#e1ba7d',x+3,y-5,5,4);oval(g,'#bc9867',x+3,y-5,3,2);b('#926e53',4,-6,2,2);b('#6e885e',-13,-8,5,2);
 }else{
  oval(g,'#35483d51',x,y+2,16,4);
  oval(g,'#586264',x,y-6,13,8);oval(g,'#737d75',x-1,y-9,11,7);oval(g,'#979b83',x-3,y-12,7,4);b('#b9b6a0',-8,-13,7,2);b('#657669',1,-10,5,3);b('#74886b',7,-3,6,2);
 }
 if(Number.isFinite(o.hp)&&Number.isFinite(o.maxHp)&&o.hp<o.maxHp){line(g,'#4e534e',x+1,y-10,x-2,y-4);line(g,'#4e534e',x-2,y-4,x+2,y-1);b('#b1a789',0,-8,2);}
 return true;
}

/** Seven painted exposures of a wild crown settling after the final axe blow. */
const falling=[
 [1,-35,7,10,-16], [6,-32,7,11,-14], [10,-27,8,11,-12],
 [15,-21,9,10,-9], [19,-13,10,8,-6], [23,-7,11,6,-3], [24,-4,10,4,-2]
];
export function drawTreeFall(g,x,y,progress,pine=false){
 const n=Math.max(0,Math.min(falling.length-1,Math.floor(progress*falling.length)));
 const [head,yo,w,h,trunk]=falling[n],cx=x+16,cy=y+24;
 const greens=pine?['#334b50','#41695f','#608571','#96a777']:['#3c5a45','#527d4d','#7c9a50','#adb867'];
 oval(g,'#374f443b',cx+head*.5,cy+4,10+Math.floor(n/2),3);
 line(g,'#685043',cx,cy,cx+head,cy+trunk);
 line(g,'#b58459',cx+1,cy-2,cx+head+1,cy+trunk-1);
 oval(g,greens[0],cx+head,cy+yo,w+3,h);
 oval(g,greens[1],cx+head-2,cy+yo-1,w+1,h-1);
 oval(g,greens[2],cx+head-3,cy+yo-3,Math.max(3,w-1),Math.max(2,h-2));
 for(const [u,v] of [[-2,-3],[-4,-1],[3,1],[0,2],[5,3]])px(g,greens[3],cx+head+u,cy+yo+v,2,1);
 if(n>=4)for(const [a,b] of [[-15,-1],[-4,-3],[7,2],[14,3]])px(g,greens[1],cx+head+a,cy+b,3,1);
}
