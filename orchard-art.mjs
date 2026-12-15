/** Frutales del Alisio dibujados a resolución de un píxel por unidad, sin tocar el atlas. */
const shades={
 sapling_apricot:{green:['#31574a','#50785b','#739365','#94ab69','#bbc77a'],fruit:['#a36451','#e19362','#f5bd7f'],bloom:['#c9998d','#ecd7b0'],style:'spread'},
 sapling_fig:{green:['#2f5055','#41726d','#5b917c','#7ba78b','#a9c59e'],fruit:['#5c526b','#8c637d','#d293a2'],bloom:['#aa9b79','#dac893'],style:'lobed'},
 sapling_persimmon:{green:['#564c46','#7e754d','#a49356','#bdaa59','#dcc674'],fruit:['#a75b4b','#df8650','#f5b467'],bloom:['#ae8b77','#dcc79c'],style:'tower'},
 sapling_lemon:{green:['#254e43','#3f7557','#61925e','#83a661','#a8be76'],fruit:['#9c8b49','#dfbb5c','#f5db88'],bloom:['#dbd5a5','#f2e5bf'],style:'slender'},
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
const forms={
 spread:{
  branch:[[-1,-13,-23,-36,3],[2,-16,23,-34,3],[-1,-31,-12,-48,3],[3,-29,12,-50,3],[-8,-24,-14,-32,2]],
  crown:[[-19,-35,12,8],[-11,-47,13,9],[7,-49,14,9],[21,-36,10,8],[-6,-35,12,10],[10,-37,14,11],[-1,-43,12,10]],
  young:[[-6,-12,6,3],[5,-16,6,4],[1,-21,6,4]]
 },
 lobed:{
  branch:[[-1,-12,-21,-31,4],[2,-14,22,-34,4],[1,-21,-12,-43,3],[2,-32,5,-45,3]],
  crown:[[-17,-36,12,9],[-8,-46,13,9],[8,-47,13,10],[20,-37,10,8],[6,-34,14,10],[-8,-33,14,9],[0,-40,15,10]],
  young:[[-5,-12,7,5],[6,-14,7,5],[1,-19,7,5]]
 },
 tower:{
  branch:[[-2,-16,-13,-37,3],[3,-19,16,-40,3],[-1,-31,-12,-51,3],[1,-35,9,-56,3]],
  crown:[[-8,-37,11,7],[11,-39,12,7],[-12,-50,11,8],[5,-55,12,10],[1,-44,14,10],[-3,-33,11,7]],
  young:[[-4,-12,5,4],[4,-17,5,4],[-1,-22,5,5]]
 },
 slender:{
  branch:[[-1,-14,-13,-37,3],[2,-17,14,-41,3],[-1,-34,-10,-48,2],[1,-38,7,-53,2]],
  crown:[[-10,-34,10,8],[12,-42,10,9],[-7,-48,11,10],[5,-53,10,8],[1,-41,11,11],[4,-34,10,9]],
  young:[[-5,-12,5,3],[4,-17,5,4],[0,-22,5,5]]
 }
};
const mask={
 spread:[[-1,0],[-.87,-.33],[-.7,-.31],[-.66,-.66],[-.28,-.85],[-.12,-.97],[.08,-.83],[.33,-.91],[.53,-.62],[.74,-.63],[.81,-.37],[1,-.19],[.94,.04],[.99,.23],[.69,.55],[.58,.78],[.27,.91],[-.11,.87],[-.31,1],[-.66,.83],[-.72,.52],[-.93,.36]],
 lobed:[[-1,.09],[-.91,-.33],[-.66,-.41],[-.76,-.81],[-.42,-.75],[-.2,-.63],[-.13,-1],[.12,-.98],[.36,-.63],[.63,-.83],[.72,-.55],[.63,-.32],[.99,-.23],[1,.09],[.79,.4],[.88,.63],[.61,.78],[.24,.86],[.06,1],[-.32,.82],[-.7,.87],[-.81,.44]],
 tower:[[-1,.06],[-.77,-.32],[-.59,-.41],[-.53,-.68],[-.23,-.81],[.05,-1],[.22,-.92],[.33,-.58],[.59,-.66],[.67,-.39],[.92,-.19],[1,.12],[.85,.56],[.58,.65],[.38,.88],[.02,.92],[-.32,.78],[-.66,.81],[-.86,.55]],
 slender:[[-1,0],[-.82,-.37],[-.46,-.53],[-.27,-.82],[.14,-1],[.35,-.84],[.75,-.66],[.94,-.22],[.9,.13],[1,.29],[.71,.56],[.38,.87],[.05,.88],[-.28,1],[-.71,.7]]
};
function polygon(g,c,points){
 const hi=Math.ceil(Math.max(...points.map(p=>p[1]))),lo=Math.floor(Math.min(...points.map(p=>p[1])));
 for(let y=lo;y<=hi;y++){
   const ends=[];
   for(let i=0;i<points.length;i++){
     const [a,b]=points[i],[u,v]=points[(i+1)%points.length];
     if((b<=y&&y<v)||(v<=y&&y<b))ends.push(a+(u-a)*(y-b)/(v-b));
   }
   ends.sort((a,b)=>a-b);
   for(let j=0;j+1<ends.length;j+=2){
    const x=Math.ceil(ends[j]),w=Math.floor(ends[j+1])-x+1;
    if(w>0)px(g,c,x,y,w);
   }
 }
}
function formPoints(style,x,y,rx,ry,seed=0){
  return mask[style].map(([u,v],i)=>[Math.round(x+u*rx+((i%3===0?rand(seed,i,8):.5)-.5)),Math.round(y+v*ry)]);
}
function branch(g,x,y,u,v,t=3,s=0){
  const turnX=Math.round(x+(u-x)*.45+(s%3-1)),turnY=y+(v-y)*.57;
  line(g,'#674d48',x,y,turnX,turnY,t);
  line(g,'#674d48',turnX,turnY,u,v,Math.max(1,t-1));
  line(g,'#95715a',x+1,y-2,turnX+1,turnY+1,Math.max(1,t-2));
  line(g,'#af8865',turnX,turnY+1,u,v,Math.max(1,t-3));
  if(t>3){line(g,'#594649',x+2,y-2,turnX+2,turnY,1);px(g,'#bd956c',x+1,y-5,1,2);}
}
function patch(g,c,style,x,y,rx,ry,seed){
 const m=formPoints(style,x,y,rx,ry,seed);
 polygon(g,c[0],m);
 polygon(g,c[1],formPoints(style,x-1,y-1,Math.max(2,rx-.6),Math.max(2,ry-.8),seed));
 polygon(g,c[2],formPoints(style,x-1.6,y-2,Math.max(1,rx-2.2),Math.max(1,ry-1.9),seed));
 if(rx>=5){
  const patchShape=[[x-rx*.63,y-ry*.37],[x-rx*.4,y-ry*.65],[x+.6,y-ry*.72],[x+rx*.34,y-ry*.44],[x+rx*.48,y-ry*.17],[x+rx*.06,y+.3],[x-rx*.32,y+.35]];
  polygon(g,c[3],patchShape);
  for(let i=0;i<2+Math.floor(rx/4);i++){
   const a=x+(rand(seed,i,69)-.52)*rx*1.28,b=y-ry*.36+(rand(seed,i,72)-.5)*ry*.94;
   if(style==='lobed'){
     px(g,c[i%2?3:4],a,b,3);px(g,c[3],a+1,b-1,1,3);
   }else if(style==='slender'){
     line(g,c[i%2?3:4],a,b,a+(i%2?2:-2),b-2);
   }else{
     px(g,c[i%2?3:4],a,b,i%2?3:2);px(g,c[3],a+1,b+1,2);
   }
  }
  if(rx>7){
    const U=x+rx*.34,V=y+ry*.31,S=style==='tower'?4:3;
    px(g,c[1],U,V,S);px(g,c[0],U+2,V+1,2);
    px(g,c[2],x-rx*.6,y+ry*.35,3);px(g,c[1],x-rx*.55,y+ry*.35+1,3);
  }
 }
}
function fruitShape(g,c,shade,style,x,y){
 const b=(k,a,z,w,h)=>px(g,k,x+a,y+z,w,h);
 b(shade,0,-5,1,2);
 if(style==='spread'){
   b(c[0],-2,-3,5,6);b(c[0],-3,-2,7,3);b(c[1],-2,-2,5,4);b(c[1],-1,2,3);b(c[2],-2,-2,2,2);b(c[0],1,0);
 }else if(style==='lobed'){
   b(c[0],0,-3,2,2);b(c[0],-2,-1,5,4);b(c[0],-1,3,3);b(c[1],-1,-1,3,4);b(c[2],-1,-1,2,2);b(c[0],1,2);
 }else if(style==='tower'){
   b(c[0],-3,-2,7,4);b(c[0],-2,2,5,1);b(c[1],-2,-2,5,4);b(c[2],-2,-1,2,2);b(shade,-2,-3,4);b(shade,0,-2);
 }else{
   b(c[0],-2,-2,5,5);b(c[0],-1,-3,3);b(c[0],0,3,2);b(c[1],-1,-2,3,5);b(c[1],-2,-1,4,3);b(c[2],-1,-2,2,2);b(c[2],-2,0);
 }
}
function draw(g,t,seed,rise){
 const {green,fruit,bloom,style}=shades[t.sapling];
 const age=t.stage||0,form=forms[style];
 const dormant=t.season==='winter'&&t.sapling!=='sapling_lemon'&&!t.ripe;
 const scale=[.25,.42,.67,1][age],W=[1,2,4,6][age];
 oval(g,'#2c3d434a',4,3,[4,7,12,18][age],age>=2?4:2);
 px(g,'#67644d',-W-1,0,W*2+3,2);px(g,'#5d7351',-W-3,1,3);px(g,'#82925a',W+2,1,3);
 if(age<2){
   const H=age===0?-10:-18;
   branch(g,-1,0,1,H,W+1,seed);
   for(let i=0;i<(age===0?2:3);i++){
     const [u,v,a,b]=form.young[i],k=age===0?.68:1;
     const x=Math.round(u*k)+rise,Y=Math.round(v*k);
     branch(g,0,Y+5,x,Y,W,seed+i);
     if(!dormant)patch(g,green,style,x,Y,Math.max(2,Math.round(a*k)),Math.max(2,Math.round(b*k)),seed+i);
     else px(g,bloom[0],x-1,Y+1,2);
   }
   return;
 }
 const branchScale=([x,y,u,v,w],i)=>branch(g,Math.round(scale*x),Math.round(scale*y),Math.round(scale*u)+rise,Math.round(scale*v),Math.max(1,Math.round(w*scale)),i+seed);
 branch(g,-Math.round(W*.4),-1,1,Math.round(-44*scale),W,seed);
 branch(g,1,-1,3+rise,Math.round(-36*scale),Math.round(W*.58),seed+3);
 for(let i=0;i<form.branch.length;i++)branchScale(form.branch[i],i);
 branch(g,-1,-5,-5-Math.floor(scale*2),0,Math.max(2,W-2),seed);branch(g,2,-6,5+Math.floor(scale*2),1,Math.max(2,W-2),seed+1);
 if(dormant){
   const c=['#695b57','#836c65','#a2856b','#bfa179','#d2b88a'];
   for(let i=0;i<form.crown.length;i++){
    const [u,v]=form.crown[i],x=Math.round(u*scale)+rise,y=Math.round(v*scale);
    branch(g,Math.floor(x*.35),y+9,x,y,2,seed+i);
    branch(g,x,y,x+(i%2?6:-4),y-6,1,seed+i);
    if(i%3===2)patch(g,c,style,x,y,3,2,seed+i);
   }
 }else{
   const autumn=t.season==='autumn'&&t.sapling==='sapling_apricot';
   const g0=autumn?['#595a55','#747052','#8e8a57','#a5a064','#c3b676']:green;
   for(let i=0;i<form.crown.length;i++){
    const [u,v,a,b]=form.crown[i],x=Math.round(scale*u)+rise,y=Math.round(scale*v);
    patch(g,g0,style,x,y,Math.round(scale*a),Math.round(scale*b),seed+i*17);
   }
   if(age===3){
    for(let i=0;i<form.crown.length;i++){
      const [x,y,a,b]=form.crown[i],u=x+rise-(i%3===0?3:-1),v=y+Math.round(b*.54);
      if(t.ripe){
        fruitShape(g,fruit,green[0],style,u,v);
        if(i%3===0)fruitShape(g,fruit,green[0],style,u+6,v+3);
      }else if(t.season==='spring'&&i%2===0&&style!=='lobed'){
        for(let j=0;j<(style==='spread'?3:1);j++){
          const a=u+j*4,b=v+(j%2?-3:0);
          px(g,bloom[0],a-1,b,4);px(g,bloom[1],a,b-1,2,3);px(g,'#f3d9a3',a,b);
        }
      }
    }
   }
 }
 if(Number.isFinite(t.axeHp)){
   line(g,'#59484c',0,-9,3,-7,1);line(g,'#d4a875',1,-7,3,-6,1);
 }
}
function surface(){if(typeof OffscreenCanvas!=='undefined')return new OffscreenCanvas(84,84);if(typeof document!=='undefined'){const c=document.createElement('canvas');c.width=c.height=84;return c;}return null;}
export function drawOrchard(g,x,y,o={}){
 if(!Object.hasOwn(shades,o.sapling))return false;
 const s=Number.isFinite(o.seed)?Math.abs(o.seed|0)%8:0,stage=Math.max(0,Math.min(3,o.stage|0));
 const sway=o.time&&stage>=2?Math.round(Math.sin(o.time*.0022+s*11)*.65):0;
 const k=[o.sapling,stage,s,o.season,o.ripe?1:0,sway,o.axeHp?1:0].join('/');let c=cache.get(k);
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
