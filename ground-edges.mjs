/** Outdoor paving: native 16 px textures and a weathered, shared terrain edge.
 * Purely visual; the tile map still owns walking, exits, props and watering. */
import {TILE_PIXELS as N,ART_UNITS_PER_PIXEL as U} from './pixel-grid.mjs';

export const softGround=k=>k==='grass'||k==='darkGrass'||k==='path'||k==='sand';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function hash(x,y,n=0){
 let h=Math.imul(x+361,1597334677)^Math.imul(y-317,3812015801)^Math.imul(n+43,1284865837);
 h=Math.imul(h^(h>>>16),73244475);
 return ((h^(h>>>15))>>>0)/4294967296;
}
function flow(x,y,size,n){
 const a=Math.floor(x/size),b=Math.floor(y/size),u=x/size-a,v=y/size-b;
 const f=u*u*(3-2*u),g=v*v*(3-2*v);
 return (hash(a,b,n)*(1-f)+hash(a+1,b,n)*f)*(1-g)+(hash(a,b+1,n)*(1-f)+hash(a+1,b+1,n)*f)*g;
}

/** Give the meadow its actual texture underneath paving instead of a flat rim. */
export function groundBeneath(land){
 const remembered=new Map();
 return (x,y)=>{
  const raw=land(x,y);
  if(raw!=='stone')return raw;
  const key=x+','+y;
  if(remembered.has(key))return remembered.get(key);
  let nearest=Infinity,out='path';
  for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){
   const k=land(x+dx,y+dy);
   if(!softGround(k))continue;
   const d=dx*dx+dy*dy+(['grass','darkGrass'].includes(k)?.22:0)+hash(x+dx,y+dy,21)*.17;
   if(d<nearest){nearest=d;out=k;}
  }
  remembered.set(key,out);
  return out;
 };
}

// Area covered by paving inside a warped native-pixel window. This softens
// convex and reentrant corners; simple four-sided trim leaves both square.
export function pavingCoverage(land,x,y){
 const ox=x+.5+(flow(x,y,27,5)-.5)*11+(flow(x,y,6,6)-.5)*4;
 const oy=y+.5+(flow(x,y,24,7)-.5)*11+(flow(x,y,7,9)-.5)*4;
 const r=6, x0=ox-r, x1=ox+r, y0=oy-r,y1=oy+r;
 let area=0;
 for(let j=Math.floor(y0/N);j<=Math.floor(y1/N);j++)for(let i=Math.floor(x0/N);i<=Math.floor(x1/N);i++){
  if(land(i,j)!=='stone')continue;
  area+=Math.max(0,Math.min(x1,(i+1)*N)-Math.max(x0,i*N))*Math.max(0,Math.min(y1,(j+1)*N)-Math.max(y0,j*N));
 }
 return clamp(area/(4*r*r),0,1);
}

const valleys={
 farm:['#8e795c','#a99169','#b9a17c','#c7b18b','#d7c49c','#e4d3ad'],
 town:['#9e846a','#ad9577','#bca78b','#ccba9b','#d8c8a9','#e9d8b8'],
 ridge:['#7c7568','#918775','#a69b83','#b1a58d','#bab097','#c9bea6'],
 city:['#8e8d7e','#a09e8c','#b3ae9b','#c1bba8','#cec7b4','#ded4be'],
 winter:['#82938c','#98a59b','#abb4a7','#bec5b6','#cfd5c6','#e1e4d5']
};
const grit={
 spring:['#a09161','#b4a273','#c0a472','#dfbf87','#788d54'],
 summer:['#a39060','#b7a16e','#c7aa76','#e5c48d','#828e51'],
 autumn:['#9f835a','#ae916d','#bb9a70','#d8b584','#98945b'],
 winter:['#8a9e91','#a4aa98','#b4af98','#d0c8b1','#849e93']
};
const hex=c=>{const n=parseInt(c.slice(1),16);return 0xff000000|((n&255)<<16)|(n&65280)|(n>>16);};
function slab(p,x,y,w,h,n,pal){
 const [m,low,mid,warm,lit,sun]=pal;
 const r=(c,a,b,w,h=1)=>{if(w>0&&h>0){p.fillStyle=c;p.fillRect(x+a,y+b,w,h);}};
 const chip=n%3;
 r(m,1,1,w-2,h-1); r(low,0,2,w,h-3);
 r(n%4===0?mid:warm,1,1,w-2,h-3);
 r(n%3===0?warm:lit,2,1,w-4,h-4);
 r(lit,2+chip,0,w-4-chip);
 r(sun,2+chip,1,Math.max(1,(w>>1)-chip));
 r(low,2,h-2,w-4);r(mid,w-3,2,2,h-4);
 if(w>7&&n%3!==0){
  r(n%2?mid:warm,3+chip,2,2,2);r(lit,4+chip,h-3,2);
  if(n%4===0){r(mid,w-4,2,1,2);r(mid,w-5,3,1);r(warm,w-6,4,2);}
 }
 if(n%7===0){r('#8f945f',1,h-2,2);r('#a1a071',2,h-3,1);}
}
function courses(ctx,wx,wy,w,h,pal){
 ctx.save();ctx.translate(-wx,-wy);
 ctx.fillStyle=pal[1];ctx.fillRect(wx,wy,w,h);
 // Every band group has three different heights; courses never restart at a tile.
 for(let g=Math.floor((wy-7)/19);g<=Math.floor((wy+h)/19);g++){
  const a=5+Math.floor(hash(3,g,33)*3),b=5+Math.floor(hash(4,g,33)*2);
  let yy=g*19;
  [a,b,19-a-b].forEach((hh,j)=>{
   const row=g*3+j,shift=Math.floor(hash(row,7,13)*19);
   for(let q=Math.floor((wx+shift-20)/22);q<=Math.floor((wx+shift+w)/22);q++){
    const x=q*22-shift,m=8+Math.floor(hash(q,row,20)*6);
    slab(ctx,x,yy,m,hh,Math.floor(hash(q,row,18)*145),pal);
    slab(ctx,x+m,yy,22-m,hh,Math.floor(hash(q,row,24)*145),pal);
   }
   yy+=hh;
  });
 }
 ctx.restore();
}

/** Villa cobbles: irregular rounded setts from a jittered cell field (no brick courses),
 * a light radial inlay around the fountain, warm highlights up-left and cool joints. */
const COBBLE=['#6f5d5e','#8e7a72','#bca698','#cdb8a8','#decab7','#ead9c6','#f8e8d5'];
export const COBBLE_PLAZAS={town:{x:19.5,y:14.6,r:4.6}};
function cobbles(ctx,wx,wy,w,h,map){
 const img=ctx.createImageData(w,h),bits=new Uint32Array(img.data.buffer),pal=COBBLE.map(hex),cell=6;
 const ring=COBBLE_PLAZAS[map];
 const site=(i,j)=>[i*cell+1+hash(i,j,61)*(cell-2),j*cell+1+hash(i,j,67)*(cell-2)];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  let ax=wx+x,ay=wy+y;
  let inlay=0;
  if(ring){
   const dx=x/N-ring.x,dy=(y/N-ring.y)*1.25,d=Math.hypot(dx,dy);
   if(d<ring.r){inlay=1;
    // Concentric courses: polar cells, so the stones follow the basin.
    const a=Math.atan2(dy,dx),band=Math.floor(d*2.2),seg=Math.floor((a+Math.PI)*(4+band*3)/(Math.PI*2));
    const joint=Math.abs(d*2.2-band-.5)>.42||Math.abs(((a+Math.PI)*(4+band*3)/(Math.PI*2))-seg-.5)>.45;
    const t=hash(band,seg,71);
    bits[y*w+x]=joint?pal[2]:band%3===2?pal[3+Math.floor(t*2)]:pal[5+Math.floor(t*2)];
    if(!joint&&hash(ax,ay,5)>.93)bits[y*w+x]=pal[4];
    continue;
   }
  }
  const i0=Math.floor(ax/cell),j0=Math.floor(ay/cell);
  let d1=1e9,d2=1e9,bi=0,bj=0,nx=0,ny=0;
  for(let j=j0-1;j<=j0+1;j++)for(let i=i0-1;i<=i0+1;i++){
   const [sx,sy]=site(i,j),d=(ax-sx)**2+(ay-sy)**2*1.15;
   if(d<d1){d2=d1;d1=d;bi=i;bj=j;nx=sx;ny=sy;}else if(d<d2)d2=d;
  }
  const edge=Math.sqrt(d2)-Math.sqrt(d1),t=hash(bi,bj,73);
  let k;
  if(edge<0.9)k=t>.7?1:0;                        // mortar joint
  else if(edge<1.8&&(ax<nx||ay<ny))k=5+(t>.6?1:0);  // lit shoulder, up-left
  else if(edge<1.8)k=2;                             // shaded lower-right rim
  else k=t<.18?2:t<.55?3:t<.86?4:5;                 // body tone per stone
  if(k>=3&&hash(ax,ay,9)>.965)k=k===5?6:k+1;        // grit sparkle
  bits[y*w+x]=pal[k];
 }
 ctx.putImageData(img,0,0);
}

export function paintPaving(g,land,map,season,{x:wx=0,y:wy=0,w=40,h=30}={}){
 const tiles=Array.from({length:h+2},(_,y)=>Array.from({length:w+2},(_,x)=>land(x-1,y-1)));
 const at=(x,y)=>tiles[y+1]?.[x+1]??land(x,y);
 const stone=Array.from({length:h},(_,y)=>Array.from({length:w},(_,x)=>at(x,y)==='stone'));
 if(!tiles.some(row=>row.includes('stone'))||(typeof document==='undefined'&&typeof OffscreenCanvas==='undefined'))return;
 // Test nearby pixels on both sides, but never paint over water, a bridge,
 // rails or an interior. Core stones don't need per-pixel coverage checks.
 const kind=(x,y)=>at(x,y)==='stone'?'stone':softGround(at(x,y))?'soft':'hard';
 const edge=stone.map((row,y)=>row.map((core,x)=>{
   const here=kind(x,y);
   if(here==='hard')return 0;
   for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
    const k=kind(x+dx,y+dy);
    if((!core&&k==='stone')||(core&&k==='soft'))return 2;
   }
   return core?1:0;
 }));
 if(!edge.some(row=>row.some(Boolean)))return;
 const out=typeof document==='undefined'?new OffscreenCanvas(w*N,h*N):document.createElement('canvas');out.width=w*N;out.height=h*N;
 const p=out.getContext('2d',{willReadFrequently:true});
 const pal=season==='winter'?valleys.winter:valleys[map==='puerto-albor'?'city':map]||valleys.farm;
 const dust=(grit[season]||grit.spring).map(hex);
 if(COBBLE_PLAZAS[map]||map==='villa-alta')cobbles(p,wx,wy,out.width,out.height,map);
 else courses(p,wx,wy,out.width,out.height,pal);
 const image=p.getImageData(0,0,out.width,out.height),bits=new Uint32Array(image.data.buffer);
 const sample=(x,y)=>at(x-wx/N,y-wy/N);
 for(let y=0;y<out.height;y++)for(let x=0;x<out.width;x++){
  const t=edge[Math.floor(y/N)][Math.floor(x/N)],i=y*out.width+x;
  if(t===1)continue;
  if(t===0){bits[i]=0;continue;}
  const ax=wx+x,ay=wy+y,pct=pavingCoverage(sample,ax,ay),a=hash(ax,ay,11);
  const scatter=flow(ax,ay,4,43);
  // A seam of embedded chips replaces the straight mortar cut. Dust and
  // grass remain the real underlying meadow wherever the rim thins out.
  if(pct>.65||(pct>.48&&a<(pct-.47)*5.5))continue;
  if(pct>.12&&pct<.48&&scatter>.72&&a>.20)bits[i]=dust[a>.76?3:a>.37?1:0];
  else if(pct>.27&&a<(pct-.23)*1.8)bits[i]=dust[a>.16?2:4];
  else if(pct>.045&&pct<.27&&scatter>.67&&a>.88)bits[i]=dust[1];
  else if(stone[Math.floor(y/N)][Math.floor(x/N)]&&pct<.4&&a>.94)bits[i]=dust[4];
  else bits[i]=0;
 }
 p.putImageData(image,0,0);
 g.drawImage(out,0,0,out.width*U,out.height*U);
}
