/* One hand-painted water surface per map; never one sprite per square.
   The softened shoreline is visual only: land() still governs movement/fishing. */
const TILE=32,W=1280,H=960,S=2,U=W/S,V=H/S;
const PALETTES={
 spring:{deep:[25,102,139],middle:[37,140,159],shelf:[65,171,161],thin:[111,191,160],sand:[246,190,111],glint:[185,237,210],grass:[97,167,76]},
 summer:{deep:[23,105,149],middle:[35,142,171],shelf:[52,172,174],thin:[117,193,166],sand:[247,195,112],glint:[197,241,219],grass:[112,168,75]},
 autumn:{deep:[40,98,131],middle:[54,133,147],shelf:[78,158,146],thin:[135,177,142],sand:[233,173,104],glint:[192,222,178],grass:[163,149,77]},
 winter:{deep:[48,95,124],middle:[60,121,145],shelf:[82,149,158],thin:[142,176,168],sand:[199,185,158],glint:[200,232,224],grass:[128,166,153]},
};
const es={primavera:'spring',verano:'summer',otoño:'autumn',invierno:'winter'};
const colors=s=>PALETTES[s]||PALETTES[es[s]]||PALETTES.spring;
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
const s=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const blend=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const rgba=(rgb,a=1)=>'rgba('+rgb.join(',')+','+a+')';
const isWet=id=>id==='water'||id==='deepWater'||id==='bridge';
const store=new Map(), FMAX=9;
const WATER_DISTRICTS=new Set(['lake','port','station','farm','river','beach','pond','orchard-road','pine-pass','umbria','villa-alta','arrabal']);
const seeds=(x,y,n=0)=>{let z=Math.imul(x+123,1597334677)^Math.imul(y+71,3812015801)^Math.imul(n+9,122949829);z=Math.imul(z^(z>>>16),73244475);return ((z^(z>>>16))>>>0)/4294967296};

function blur(source,out,r,vertical){
 const a=vertical?V:U,b=vertical?U:V,inc=vertical?U:1,jump=vertical?1:U,den=2*r+1;
 for(let j=0;j<b;j++){
   const k=j*jump;
   let run=source[k]*(r+1);
   for(let i=1;i<=r;i++)run+=source[k+i*inc];
   for(let i=0;i<a;i++){
    out[k+i*inc]=run/den;
    run+=source[k+Math.min(i+r+1,a-1)*inc]-source[k+Math.max(i-r,0)*inc];
   }
 }
}
function raster(land,map){
 const ids=Array.from({length:30},(_,y)=>Array.from({length:40},(_,x)=>land(x,y)));
 const key=map+':'+ids.map(r=>r.map(k=>k==='bridge'?'b':isWet(k)?'w':k==='sand'?'s':k==='path'||k==='stone'?'p':'g').join('')).join('');
 if(store.has(key)){const f=store.get(key);store.delete(key);store.set(key,f);return f;}
 if(!ids.some(row=>row.some(k=>k==='water'||k==='deepWater')))return null;
 let f0=new Float32Array(U*V),f1=new Float32Array(U*V);
 for(let y=0;y<V;y++)for(let x=0;x<U;x++)f0[y*U+x]=isWet(ids[y>>4][x>>4])?1:0;
 // Three passes of box filtering round entire contour segments, including
 // the ends of staircase-like shores from the tile-based movement layer.
 for(const r of [6,7,5]){blur(f0,f1,r,false);blur(f1,f0,r,true);}
 const mask=new Uint8Array(U*V);
 for(let y=0;y<V;y++)for(let x=0;x<U;x++){
  const px=x*S,py=y*S;
  const warp=.031*Math.sin(px*.057+py*.025)+.016*Math.sin(px*.161-py*.131)+.013*Math.sin(py*.073-px*.029);
  let water=f0[y*U+x]+warp>.495;
  if(map==='farm'){
   const dx=(px-1072)/130,dz=(py-688)/101,a=Math.atan2(dz,dx);
   const wobble=.054*Math.sin(a*3+1.6)+.041*Math.sin(a*5-.7)+.018*Math.cos(a*8);
   water=dx*dx+dz*dz<(1+wobble)*(1+wobble);
  }else if(map==='beach'){
   const shoreline=(23+Math.cos((py/TILE-.5)*.19)*4)*TILE+.55*Math.sin(py*.053)+2.4*Math.cos(py*.027);
   water=px>shoreline;
  }
  mask[y*U+x]=water?1:0;
 }
 const dep=new Float32Array(U*V);
 dep.fill(96);
 for(let y=0;y<V;y++)for(let x=0;x<U;x++){
   const k=y*U+x,a=mask[k];
   if(x>0&&mask[k-1]!==a||x<U-1&&mask[k+1]!==a||y>0&&mask[k-U]!==a||y<V-1&&mask[k+U]!==a)dep[k]=.45;
   const d=dep[k];
   if(x>0&&dep[k-1]+1<d)dep[k]=dep[k-1]+1;
   if(y>0){
    dep[k]=Math.min(dep[k],dep[k-U]+1);
    if(x>0)dep[k]=Math.min(dep[k],dep[k-U-1]+1.414);
    if(x<U-1)dep[k]=Math.min(dep[k],dep[k-U+1]+1.414);
   }
 }
 for(let y=V-1;y>=0;y--)for(let x=U-1;x>=0;x--){
   const k=y*U+x;
   if(x<U-1)dep[k]=Math.min(dep[k],dep[k+1]+1);
   if(y<V-1){
    dep[k]=Math.min(dep[k],dep[k+U]+1);
    if(x>0)dep[k]=Math.min(dep[k],dep[k+U-1]+1.414);
    if(x<U-1)dep[k]=Math.min(dep[k],dep[k+U+1]+1.414);
   }
 }
 for(let i=0;i<dep.length;i++)dep[i]*=mask[i]?S:-S;
 const mapField={dep,ids,map,canvases:new Map(),coasts:[],reflections:[]};
 const dryAt=(x,y)=>!isWet(ids[y>>5][x>>5]);
 const banks=[];
 for(let y=0;y<H;y+=5)for(let x=0;x<W;x+=5){
   const d=dep[(y>>1)*U+(x>>1)];
   if(d<5||d>10||ids[y>>5][x>>5]==='bridge')continue;
   if(seeds(x,y,3)>.66)continue;
   const nx=sample(mapField,x+3,y)-sample(mapField,x-3,y);
   const ny=sample(mapField,x,y+3)-sample(mapField,x,y-3);
   const normal=Math.hypot(nx,ny)||1;
   if(x<4||y<4||x>W-5||y>H-5)continue;
   banks.push({x,y,vx:nx/normal,vy:ny/normal,group:Math.floor(seeds(Math.floor(x/62),Math.floor(y/49),33)*4)});
 }
 for(let y=14;y<H;y+=22)for(let x=15;x<W;x+=21){
   const ax=x+Math.round((seeds(x,y,32)-.5)*32),ay=y+Math.round((seeds(x,y,25)-.5)*32);
   if(ax<3||ay<3||ax>W-6||ay>H-6||dryAt(ax,ay)||ids[ay>>5][ax>>5]==='bridge'||sample(mapField,ax,ay)<14||seeds(x,y,6)>.46)continue;
   mapField.reflections.push({x:ax,y:ay,id:seeds(x,y,26)*1700,len:10+Math.round(seeds(x,y,48)*33)});
 }
 mapField.coasts=banks;
 store.set(key,mapField);
 if(store.size>FMAX)store.delete(store.keys().next().value);
 return mapField;
}
function sample(f,x,y){
 x=clamp(x/S,0,U-1);y=clamp(y/S,0,V-1);
 const ax=x|0,ay=y|0,nx=Math.min(ax+1,U-1),ny=Math.min(ay+1,V-1),fx=x-ax,fy=y-ay,d=f.dep;
 const a=d[ay*U+ax]+(d[ay*U+nx]-d[ay*U+ax])*fx,b=d[ny*U+ax]+(d[ny*U+nx]-d[ny*U+ax])*fx;
 return a+(b-a)*fy;
}
const isDeck=(f,x,y)=>f.ids[clamp(y>>5,0,29)][clamp(x>>5,0,39)]==='bridge';
const ramps=p=>Array.from({length:121},(_,i)=>{
 const t=i/120,v=t<.42?blend(p.deep,p.middle,t/.42):t<.78?blend(p.middle,p.shelf,(t-.42)/.36):blend(p.shelf,p.thin,(t-.78)/.22);
 return v.map(Math.round);
});
const canvasFor=g=>{
 if(typeof OffscreenCanvas==='function')return new OffscreenCanvas(W,H);
 if(typeof document!=='undefined')return Object.assign(document.createElement('canvas'),{width:W,height:H});
 if(g?.canvas?.constructor){try{return new g.canvas.constructor(W,H)}catch{}}
 return null;
};
// Shared by district water and the open water between districts (0.33 atlas).
function waterTone(p,toned,sea,river,x,y,d,id){
   const n=seeds(x,y,41);
   // Depth + aligned bending bands. Very low-strength specks, no repeated
   // stamp or square. More space between bands out in the open sea.
   const bank=(1-s(7,sea?151:river?44:57,d));
   const along=river?y:x,across=river?x:y;
   const cur=across*(river?.11:sea?.09:.18)+Math.sin(along*(river?.013:.015)+across*.018)*.61+Math.sin(along*.032)*.27;
   const bands=Math.sin(cur)+(river?.40:.72)*Math.sin(across*.036+along*.020)+.40*Math.sin(across*.084-along*.016+1.6);
   const shimmer=s(.74,1.75,bands)*.070+s(.45,.93,Math.cos(cur*.53+along*.026))*.020;
   const depth=sea?.30:river?.38:.44;
   const ripple=Math.sin(x*.24+y*.19+.8*Math.cos(y*.11))+.65*Math.sin(x*.33-y*.16);
   const varied=sea?.026*(s(.9,1.35,ripple)-.65*s(.9,1.55,-ripple)):river?.016*s(1,1.6,ripple):.010*s(1,1.55,ripple);
   const bl=.010*(n-.5)+.013*Math.sin(x*.035+y*.027)+shimmer+varied;
   const t=depth+bank*(1-depth)*(.85+.07*Math.sin(cur*.56))+bl;
   const [r,gr,b]=toned[Math.round(clamp(t,0,1)*120)];
   const landBank=id==='grass'||id==='darkGrass'?p.grass:p.sand;
   const bankTint=.86+.04*Math.sin(x*.14-y*.065)+.026*n;
   const mixWater=.085+.915*s(-.3,4.7,d);
   // Two broken surf curls along the coast, not along tile axes. The
   // tiny foam fragments are static enough to remain readable at 1×.
   const breakUp=Math.sin(y*.106+x*.037)+.36*Math.cos(y*.18-x*.083)+.16*(n-.5);
   const surf=sea?(.48*(1-s(.14,1.3,Math.abs(d-(8.5+Math.sin(y*.038)*1.6))))*s(-.45,.52,breakUp)
           +.23*(1-s(.1,1.55,Math.abs(d-(24+Math.cos(y*.027)*2.7))))*s(.08,.99,-breakUp)):0;
   return [(r*mixWater+(1-mixWater)*landBank[0]*bankTint)*(1-surf)+p.glint[0]*surf,
   (gr*mixWater+(1-mixWater)*landBank[1]*bankTint)*(1-surf)+p.glint[1]*surf,
   (b*mixWater+(1-mixWater)*landBank[2]*(bankTint+.05))*(1-surf)+p.glint[2]*surf];
}
// Eras de las salinas: agua somera y lechosa, con costra de sal en el borde y
// cristales sueltos que flotan; nada de juncos ni hojas de estanque.
function brine(r,g,b,x,y,d){
 const n=seeds(x,y,93),crust=1-s(1.5,7.5,d+2.2*Math.sin(x*.21+y*.17));
 const pale=.42+.10*Math.sin(x*.05-y*.04);
 let R=r*(1-pale)+205*pale,G=g*(1-pale)+222*pale,B=b*(1-pale)+220*pale;
 if(n>.985&&d>9){R=G=B=246;}
 const salt=Math.max(crust,n>.94&&d<16?.65:0);
 return [R*(1-salt)+243*salt,G*(1-salt)+240*salt,B*(1-salt)+232*salt];
}
function painter(f,p,g){
 const scene=canvasFor(g),c=scene?.getContext('2d');
 if(!c)return null;
 // The world backbuffer is already native 16 px. Paint only the texels
 // that can be shown, then composite original detail on that same grid.
 scene.width=U;scene.height=V;
 const img=c.createImageData(U,V),pix=img.data,toned=ramps(p);
 const sea=(f.map==='beach'||f.map==='port'),river=f.map==='river',salina=f.map==='arrabal';
 for(let v=0;v<V;v++){
  const y=v*S+1,row=f.ids[v>>4];
  for(let u=0;u<U;u++){
   const x=u*S+1,id=row[u>>4];
   if(id==='bridge')continue;
   const i=(v*U+u)*4,d=sample(f,x+.5,y+.5);
   if(d<0)continue;
   let [r0,g0,b0]=waterTone(p,toned,sea,river,x,y,d,id);
   if(salina)[r0,g0,b0]=brine(r0,g0,b0,x,y,d);
   pix[i]=r0;pix[i+1]=g0;pix[i+2]=b0;
   pix[i+3]=255;
  }
 }
 c.putImageData(img,0,0);
 if(!sea&&!river&&!salina){c.scale(1/S,1/S);pondDetails(c,f,p);}
 return scene;
}
function pondDetails(g,f,p){
 const greens=[rgba(p.grass,.88),rgba(blend(p.grass,p.deep,.38).map(Math.round),.8)];
 if(['orchard-road','pine-pass','umbria','villa-alta'].includes(f.map)){
  for(const {x,y,vx,vy} of f.coasts){
    const n=seeds(x,y,77);
    if(n>.105)continue;
    const h=4+Math.round(n*28),xx=Math.floor(x-vx*2),yy=Math.floor(y-vy*2);
    g.fillStyle=greens[1];g.fillRect(xx-4,yy,7,2);
    g.fillRect(xx,yy-h,2,h);g.fillStyle=greens[0];
    g.fillRect(xx+1,yy-h-2,2,h+2);g.fillRect(xx-2,yy-h+1,2,h-1);
  }
  for(const {x,y,id} of f.reflections){
   if(id%31>2.5)continue;
   g.fillStyle=greens[1];g.fillRect(x-3,y-1,8,4);
   g.fillStyle=greens[0];g.fillRect(x-2,y-2,6,3);g.fillRect(x-1,y-3,3,1);
  }
  return;
 }
 // Still island reeds and floating leaves break up the same body of water.
 for(const [x,y] of [[980,622],[985,623],[983,625],[1150,651],[1155,650],[1090,770],[1093,771],[1096,770]]){
  const n=seeds(x,y,48);
  if(sample(f,x,y)<10)continue;
  const h=7+Math.round(n*5);
  g.fillStyle=greens[1];g.fillRect(x-2,y,7,2);
  g.fillRect(x,y-h+2,1,h-1);g.fillStyle=greens[0];g.fillRect(x+1,y-h,1,h-2);
  g.fillRect(x+1,y-h,2,2);
 }
 for(const [x,y,w] of [[1013,645,12],[1031,649,7],[1145,716,10],[1150,722,8],[1000,723,8]]){
  if(sample(f,x,y)<15)continue;
  g.fillStyle=greens[1];g.fillRect(x-2,y+2,w,3);
  g.fillStyle=greens[0];g.fillRect(x,y+1,w-2,2);g.fillRect(x+2,y,w-6,1);
 }
}
/** The old land generator deliberately skips water. Draw sand under the
    visual water contour so receding edges reveal real, continuous ground. */
export function waterUnderlay(land,mapId){
 if(!WATER_DISTRICTS.has(mapId))return land;
 return (x,y)=>{const k=land(x,y);return k==='water'||k==='deepWater'?'sand':k;};
}
const surfaces=new Map();
function surface(land,map){
 if(!WATER_DISTRICTS.has(map))return null;
 const old=surfaces.get(map);
 if(old?.land===land)return old.f;
 const f=raster(land,map);
 surfaces.set(map,{land,f});return f;
}
/** Paint the whole contour on the already-decorated ground, keeping the bridge empty. */
export function paintWater(g,land,season,mapId){
 // A map gets a new land function only when its walkable shoreline changes.
 const f=surface(land,mapId);
 if(!f)return;
 const p=colors(season),key=String(season);
 let layer=f.canvases.get(key);
 if(!layer){
  layer=painter(f,p,g);
  if(!layer)return;
  f.canvases.set(key,layer);
  while(f.canvases.size>2)f.canvases.delete(f.canvases.keys().next().value);
 }
 g.drawImage(layer,0,0,W,H);
}
/** Animate whole-world strokes; tile bounds are used only for cheap frustum culling. */
export function animateWater(g,land,season,mapId,now,bounds={},weather={}){
 if(!now)return;
 const f=surface(land,mapId);
 if(!f)return;
 const p=colors(season),sea=mapId==='beach'||mapId==='port',river=mapId==='river',rain=weather.rain===true;
 const l=(bounds.left??0)*TILE,r=((bounds.right??39)+1)*TILE,top=(bounds.top??0)*TILE,b=((bounds.bottom??29)+1)*TILE;
 const t=Math.floor(now/140);
 const visible=(x,y)=>x>=l-8&&x<r+8&&y>=top-8&&y<b+8;
 g.fillStyle=rgba(p.glint,rain?.16:sea?.31:.23);
 for(const d of f.reflections){
   if(!visible(d.x,d.y))continue;
   const a=(t*.075+d.id)%3.6,k=s(.05,.70,a)*(1-s(2.1,3.55,a));
   const len=d.len*k;
   if(len<5)continue;
   const slide=Math.round((a-1.6)*(river?8:4));
   if(rain){if(a>.62||a<.19)continue;
    if(sample(f,d.x-3,d.y)>10&&sample(f,d.x+4,d.y)>10){g.fillRect(d.x-3,d.y,2,1);g.fillRect(d.x+2,d.y,2,1);g.fillRect(d.x-1,d.y-1,4,1);}
    continue;
   }
   if(river){
    const cy=d.y+slide,x=d.x+Math.round(Math.sin(cy*.032+d.id)*2),y=cy-Math.round(len*.38),h=Math.round(len*.76);
    if(sample(f,x,y)>12&&sample(f,x,y+h)>12&&!isDeck(f,x,y)&&!isDeck(f,x,y+h)&&!isDeck(f,x,cy)) {
     const bend=Math.round(Math.sin(cy*.040)*2);
     g.fillRect(x,y,1,Math.floor(h*.55));g.fillRect(x+bend,y+Math.floor(h*.48),1,Math.ceil(h*.52));
    }
   }else{
    const x=d.x-Math.round(len*.50)+slide,y=d.y,w=Math.round(len);
    if(sample(f,x,y)>13&&sample(f,x+w,y)>13&&!isDeck(f,x,y)&&!isDeck(f,x+w,y)&&!isDeck(f,d.x,y)){g.fillRect(x,y,w,1);if(w>18)g.fillRect(x+Math.floor(w*.40),y+1,Math.floor(w*.37),1);}
   }
 }
 if(!sea&&!river)return;
 g.fillStyle=rgba(p.glint,rain?.19:sea?.57:.34);
 for(const d of f.coasts){
   if(!visible(d.x,d.y))continue;
   const crest=(t*(sea?.12:.082)+d.group*1.14+d.y*(sea?.018:.025)+d.x*.021)%5.2;
   if(crest<1.10||crest>(sea?2.45:2.08)||Math.sin(d.y*.080+d.x*.034+.39)<(sea?-.81:-.31))continue;
   const inset=Math.round((crest-1.35)*(sea?4:2));
   const x=d.x+Math.round(d.vx*inset),y=d.y+Math.round(d.vy*inset);
   if(sample(f,x,y)<4||isDeck(f,x,y))continue;
   if(Math.abs(d.vx)>.70)g.fillRect(x,y,1,4);
   else g.fillRect(x,y,4,1);
 }
}
/** Deprecated per-tile hook, retained for consumers drawing individual tiles. */
export function waterCurrent(g,x,y,land,season,now,sea=false){
 g.save();g.beginPath();g.rect(x*TILE,y*TILE,TILE,TILE);g.clip();
 paintWater(g,land,season,sea?'beach':'pond');g.restore();
}

const openRamps=new Map();
/** Agua abierta del atlas, en píxeles nativos de una casilla del mundo.
 * field(tx,ty) da la distancia con signo a la orilla, en casillas (positiva en el agua). */
export function paintOpenWater(c,season,kind,wx,wy,field,size=16){
 const p=colors(season);let toned=openRamps.get(p);
 if(!toned){toned=ramps(p);openRamps.set(p,toned);}
 const img=c.createImageData(size,size),pix=img.data,sea=kind==='sea',river=kind==='river';
 let any=false;
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
  const tx=wx+(i+.5)/size,ty=wy+(j+.5)/size,x=(wx*size+i)*S+1,y=(wy*size+j)*S+1;
  const warp=1.1*Math.sin(x*.057+y*.025)+.6*Math.sin(x*.161-y*.131);
  const d=field(tx,ty)*TILE+warp;
  if(d<-.3)continue;
  const [r,g,b]=waterTone(p,toned,sea,river,x,y,d,'sand');
  const k=(j*size+i)*4;pix[k]=r;pix[k+1]=g;pix[k+2]=b;pix[k+3]=255;any=true;
 }
 if(any)c.putImageData(img,0,0);
 return any;
}
