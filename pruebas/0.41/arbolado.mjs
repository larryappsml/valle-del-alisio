/* Pixel art a mano para el valle: árboles y casas pintados píxel a píxel sobre un
   búfer RGBA, con silueta irregular, 4-5 tonos por material, tramado entre tonos,
   contorno de color (no negro) y luz desde arriba a la derecha.
   Escala nativa: 16 px por casilla, personas de 16 × 32. */
const hex=c=>{const n=parseInt(c.slice(1),16);return [n>>16,(n>>8)&255,n&255,255];};
export const ramp=a=>a.map(hex);
export function rng(seed){let s=seed|0;return ()=>{s=Math.imul(s^(s>>>15),2246822519)+0x9e3779b9|0;s^=s>>>13;return ((s>>>0)%100000)/100000;};}
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
/** Tono con tramado ordenado: v en [0,1] → índice de una rampa de n tonos. */
export const dith=(v,n,x,y)=>Math.max(0,Math.min(n-1,Math.floor(v*(n-1)+BAYER[(y&3)*4+(x&3)])));
/** Tono con tramado solo en la franja central entre dos tonos: bandas limpias, como a mano. */
export const band=(v,n,x,y)=>{const f=Math.max(0,Math.min(1,v))*(n-1),b=Math.floor(f),r=f-b;return Math.min(n-1,b+(r>.68?1:r<.4?0:(BAYER[(y&3)*4+(x&3)]<(r-.4)/.28?1:0)));};

export class Buf{
 constructor(w,h){this.w=w;this.h=h;this.d=new Uint8ClampedArray(w*h*4);}
 set(x,y,c,a=255){x|=0;y|=0;if(x<0||y<0||x>=this.w||y>=this.h)return;const o=(y*this.w+x)*4;
  if(a>=255||c[3]===undefined&&a>=255){this.d[o]=c[0];this.d[o+1]=c[1];this.d[o+2]=c[2];this.d[o+3]=255;return;}
  const t=a/255,s=this.d[o+3]/255,na=t+s*(1-t);if(na<=0)return;
  for(let k=0;k<3;k++)this.d[o+k]=(c[k]*t+this.d[o+k]*s*(1-t))/na;this.d[o+3]=na*255;}
 get(x,y){if(x<0||y<0||x>=this.w||y>=this.h)return null;const o=(y*this.w+x)*4;return this.d[o+3]?[this.d[o],this.d[o+1],this.d[o+2]]:null;}
 alpha(x,y){return x<0||y<0||x>=this.w||y>=this.h?0:this.d[(y*this.w+x)*4+3];}
 rect(c,x,y,w,h,a=255){for(let j=0;j<h;j++)for(let i=0;i<w;i++)this.set(x+i,y+j,c,a);}
 canvas(){const c=typeof OffscreenCanvas==='function'?new OffscreenCanvas(this.w,this.h):Object.assign(document.createElement('canvas'),{width:this.w,height:this.h});
  c.getContext('2d').putImageData(new ImageData(this.d,this.w,this.h),0,0);return c;}
}

// ——— Follaje ———
const LEAF={
 leafy:ramp(['#253f31','#305433','#437739','#679541','#91b94b','#c4d96a']),
 cherry:ramp(['#6a2a4a','#a2416e','#d0699a','#ec95bd','#f8bfd7','#fff0f6']),
 pine:ramp(['#10282a','#17403a','#1f5a46','#2c7550','#46925c','#78b86c']),
 bush:ramp(['#1d3b26','#2f5f2a','#457f2e','#62a033','#8cc443','#bde364']),
 autumn:ramp(['#4a1e14','#7a3418','#b0541c','#d9822a','#efb046','#f8d878']),
 winter:ramp(['#3a3a48','#5e6070','#8a90a0','#bcc6d2','#e4ecf2','#ffffff'])
};
const BARK=ramp(['#2e1c16','#4a2f22','#6a4630','#8a6040','#a87c52']);

/** Copa hecha de racimos: cada racimo con su volumen, hojas en el borde y contorno de color. */
function canopy(B,R,cx,cy,rx,ry,pal,opt={}){
 const n=opt.n??Math.max(7,Math.round(rx*ry/26)),cl=[];
 for(let k=0;k<n;k++){
  const a=R()*6.283,d=Math.sqrt(R())*.62;
  cl.push({x:cx+Math.cos(a)*rx*d,y:cy+Math.sin(a)*ry*d,r:(opt.cr??Math.min(rx,ry)*.42)*(.8+R()*.4)});
 }
 cl.push({x:cx-rx*.12,y:cy-ry*.18,r:Math.min(rx,ry)*.55});
 cl.sort((a,b)=>a.y-b.y);
 const W=B.w,H=B.h,id=new Int16Array(W*H).fill(-1),sh=new Float32Array(W*H);
 cl.forEach((c,k)=>{
  const r=c.r,x0=Math.floor(c.x-r-2),x1=Math.ceil(c.x+r+2),y0=Math.floor(c.y-r-2),y1=Math.ceil(c.y+r+2);
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
   if(x<0||y<0||x>=W||y>=H)continue;
   const dx=(x+.5-c.x)/r,dy=(y+.5-c.y)/r,ang=Math.atan2(dy,dx);
   // Borde dentado de hojas: radio que ondula alrededor del racimo.
   const lim=1+.13*Math.sin(ang*7+k*1.7)+.07*Math.sin(ang*13+k);
   const q=Math.hypot(dx,dy);if(q>lim)continue;
   id[y*W+x]=k;
   const lit=(dx*.55-dy*.85)*.5+.5,rim=q/lim,glob=((x-cx)/rx*.35-(y-cy)/ry*.55)*.5;
   sh[y*W+x]=Math.max(0,Math.min(1,lit*.6+glob*.45+.2-rim*rim*.22));
  }
 });
 const N=pal.length;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const k=id[y*W+x];if(k<0)continue;
  const up=y>0?id[(y-1)*W+x]:-1;
  let t=band(sh[y*W+x],N-1,x,y)+1;
  // Sombra donde un racimo de delante tapa al de detrás.
  if(up>=0&&up!==k&&up<k&&cl[k].y>cl[up].y+1)t=Math.max(1,t-2);
  // Motas de hojas: grupos de 2 px un tono más claro u oscuro.
  const h=(Math.imul((x>>1)*73856093^(y>>1)*19349663^k*83492791,2654435761)>>>0)/4294967296;
  if(h<.05&&t<N-1)t++;else if(h>.96&&t>1)t--;
  B.set(x,y,pal[t]);
 }
 // Contorno de color por fuera y sombra interior entre racimos.
 const out=[];
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  if(id[y*W+x]>=0)continue;
  let nb=0;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const xx=x+a,yy=y+b;if(xx>=0&&yy>=0&&xx<W&&yy<H&&id[yy*W+xx]>=0)nb++;}
  if(nb)out.push([x,y]);
 }
 for(const [x,y] of out)B.set(x,y,pal[0]);
 // Destellos: hojas sueltas muy claras arriba a la izquierda.
 for(let k=0;k<rx*ry/9;k++){const x=Math.round(cx+(R()*2-1)*rx*.8),y=Math.round(cy+(R()*2-1)*ry*.8);
  if(id[y*W+x]>=0&&sh[y*W+x]>.62){B.set(x,y,pal[N-1]);if(R()<.5)B.set(x+1,y,pal[N-2]);}}
 return {id,cl};
}
function trunk(B,R,cx,top,bot,w){
 for(let y=top;y<=bot;y++){
  const t=(y-top)/(bot-top),flare=t>.75?Math.round((t-.75)*4*w*.35):0,hw=Math.round(w/2)+flare;
  for(let x=cx-hw;x<=cx+hw;x++){
   const u=(x-(cx-hw))/(2*hw||1);
   let c=u>.8?4:u>.60?3:u>.32?2:1;
   if(((x*7+Math.floor(y/3))%5===0)&&c>1)c--;
   if(t<.68)c=Math.max(1,c-2);else if(t<.78)c=Math.max(1,c-1);
   B.set(x,y,BARK[c]);
  }
  B.set(cx-hw-1,y,BARK[0]);B.set(cx+hw+1,y,BARK[0]);
 }
 // Raíces.
 B.set(cx-Math.round(w/2)-3,bot,BARK[1]);B.set(cx+Math.round(w/2)+3,bot,BARK[0]);
 for(let x=cx-Math.round(w/2)-3;x<=cx+Math.round(w/2)+3;x++)B.set(x,bot+1,BARK[0]);
}
function groundShadow(B,cx,cy,rx,ry){
 for(let y=-ry;y<=ry;y++)for(let x=-rx;x<=rx;x++){const q=(x/rx)**2+(y/ry)**2;if(q<=1&&!B.alpha(cx+x,cy+y))B.set(cx+x,cy+y,[38,30,51],q>.78?22:q>.25?45:105);}
}

/** Árbol frondoso o cerezo. rad en casillas (radio de copa). */
function arbolFrondoso(kind,rad,seed,season){
 const R=rng(seed*7919+17),rx=Math.round(rad*16),ry=Math.round(rx*.86),W=rx*2+24,Ht=Math.round(ry*2+rx*.45+22);
 const B=new Buf(W,Ht),cx=W>>1,cy=ry+13,base=Ht-8;
 groundShadow(B,cx,base,Math.round(rx*.8),Math.max(3,Math.round(rx*.22)));
 trunk(B,R,cx,cy,base,Math.max(4,Math.round(rx/5)));
 let pal=LEAF[kind]||LEAF.leafy;if(season==='autumn'&&kind!=='pine')pal=LEAF.autumn;if(season==='winter')pal=LEAF.winter;
 canopy(B,R,cx,cy,rx,ry,pal);
 if(kind==='cherry'&&season!=='winter')for(let k=0;k<rx*.8;k++){const x=cx+Math.round((R()*2-1)*rx),y=base-Math.round(R()*3);if(!B.alpha(x,y)||B.d[(y*W+x)*4+3]<200)B.set(x,y,LEAF.cherry[4]);}
 return {buf:B,ox:cx,oy:base};
}
/** Pino de pisos: cada piso cae en ramas festoneadas con agujas en diagonal. */
function pino(rad,seed,season){
 const R=rng(seed*7919+5),hw=Math.round(rad*12),Ht=Math.round(rad*16*2.4),W=hw*2+8,B=new Buf(W,Ht+6),cx=W>>1,base=Ht+2;
 const pal=season==='winter'?ramp(['#10282a','#1f4a46','#2f6a5a','#cfdce6','#eef4f8','#ffffff']):LEAF.pine;
 groundShadow(B,cx,base,Math.round(hw*.7),3);
 trunk(B,R,cx,base-Math.round(Ht*.25),base,4);
 const tiers=4,id=new Uint8Array(W*B.h),tone=new Int8Array(W*B.h);
 for(let k=0;k<tiers;k++){
  const top=Math.round(1+k*Ht*.19),bot=Math.round(top+Ht*.3+k*1.5),w=hw*(.34+k*.22),ph=R()*5;
  for(let y=top;y<=bot+3;y++)for(let x=-Math.ceil(w)-1;x<=Math.ceil(w)+1;x++){
   const t=(y-top)/(bot-top),half=w*Math.min(1,t)*(1+.08*Math.sin(y*1.3+k));
   // Festón: cada rama cuelga en un diente redondeado de 6 px.
   const sc=bot+2.5*Math.abs(Math.cos((x+ph)*Math.PI/6))-(Math.abs(x)/w)*2;
   if(Math.abs(x)>half||y>sc)continue;
   const o=y*W+cx+x;id[o]=k+1;
   const side=x<0?-1:1,needle=((y*2+x*side*-1)%5+5)%5;
   let lit=.55+x/w*.45-(y>sc-2?.35:0)+(t<.3?.15:0);
   if(needle===0)lit-=.22;else if(needle===2)lit+=.12;
   tone[o]=dith(Math.max(0,Math.min(1,lit)),5,cx+x,y)+1;
  }
 }
 for(let y=0;y<B.h;y++)for(let x=0;x<W;x++){const o=y*W+x;if(!id[o])continue;
  let t=tone[o];const up=y>0?id[o-W]:0;if(up&&up!==id[o])t=Math.max(1,t-2); // sombra bajo el piso de arriba
  B.set(x,y,pal[t]);}
 for(let y=0;y<B.h;y++)for(let x=0;x<W;x++){const o=y*W+x;if(id[o])continue;
  if((x>0&&id[o-1])||(x<W-1&&id[o+1])||(y>0&&id[o-W])||(y<B.h-1&&id[o+W]))B.set(x,y,pal[0]);}
 return {buf:B,ox:cx,oy:base};
}
/** Ciprés: llama estrecha y alta de escamas de hojas. */
function cipres(rad,seed,season){
 const R=rng(seed*7919+9),Ht=Math.round(Math.min(4,Math.max(2.4,rad*1.6))*16),hw=Math.max(5,Math.round(Ht*.17)),W=hw*2+8,B=new Buf(W,Ht+8),cx=W>>1,base=Ht+4;
 const pal=season==='winter'?LEAF.winter:LEAF.pine;
 groundShadow(B,cx,base,hw+1,3);
 trunk(B,R,cx,base-6,base,3);
 const top=2,bot=base-3,id=new Uint8Array(W*(Ht+8));
 for(let y=top;y<=bot;y++){const t=(y-top)/(bot-top),half=hw*Math.sin(Math.min(1,t*1.15)*Math.PI*.62)*(t>.9?1-(t-.9)*3:1);
  for(let x=-hw;x<=hw;x++){const wob=Math.sin(y*.9+x)*.6;if(Math.abs(x)>half+wob)continue;
   const lob=Math.floor((y+(x+hw)*.5*((Math.floor(y/5))%2?1:-1))/5),ly=((y+(x+hw)*.5*((Math.floor(y/5))%2?1:-1))%5+5)%5;
   const lit=x/hw*.55+.3-(ly===4?.3:ly===0?-.12:0)+((Math.imul(lob,2654435761)>>>28)/16-.5)*.12;
   B.set(cx+x,y,pal[dith(Math.max(0,Math.min(1,lit+.2)),5,cx+x,y)+1]);id[y*W+cx+x]=1;}}
 for(let y=0;y<B.h;y++)for(let x=0;x<W;x++){if(id[y*W+x])continue;if(id[y*W+x+1]||id[y*W+x-1]||(y>0&&id[(y-1)*W+x])||id[(y+1)*W+x])B.set(x,y,pal[0]);}
 return {buf:B,ox:cx,oy:base};
}
function mata(rad,seed,season){
 const R=rng(seed*7919+3),rx=Math.max(5,Math.round(rad*16)),ry=Math.round(rx*.75),W=rx*2+6,Ht=ry*2+6,B=new Buf(W,Ht),cx=W>>1,cy=Ht-ry-3;
 groundShadow(B,cx+1,Ht-3,rx,2);
 canopy(B,R,cx,cy,rx,ry,season==='autumn'?LEAF.autumn:season==='winter'?LEAF.winter:LEAF.bush,{n:4,cr:ry*.75});
 if(season==='spring'||season==='summer')for(let k=0;k<rx/2;k++){const x=cx+Math.round((R()*1.6-.8)*rx),y=cy+Math.round((R()*1.4-.9)*ry);if(B.alpha(x,y)){const f=[[255,240,250],[255,150,190],[255,220,90]][(R()*3)|0];B.set(x,y,f);}}
 return {buf:B,ox:cx,oy:Ht-3};
}
// Project the actual canopy once per variant. A native-pixel mask avoids
// seams, multiple opacity passes through foliage and transparent padding.
export function crownShadow(buf,ox,oy){
 const shift=Math.ceil(oy*.43),mask=new Buf(buf.w+shift,Math.ceil(oy*.23)+2);
 for(let y=0;y<=oy;y++){
  const h=oy-y,dy=Math.round(h*.23),dx=shift-Math.round(h*.43);
  for(let x=0;x<buf.w;x++){
   if(buf.alpha(x,y)<190)continue;
   const u=x+dx;
   if(!mask.alpha(u,dy))mask.set(u,dy,[38,26,54]);
  }
 }
 return {mask,ox:ox+shift};
}
const cacheA=new Map();
/** Sprite de árbol listo para el mapa. Devuelve {img, ox, oy}: (ox,oy) es el pie del tronco. */
export function arbolPixel(kind,rad,seed,season='spring'){
 const key=kind+rad.toFixed(1)+'/'+(seed%9)+season;let v=cacheA.get(key);if(v)return v;
 const s=seed%9;
 const r=kind==='pine'?pino(rad,s,season):kind==='cypress'?cipres(rad,s,season):kind==='bush'?mata(rad,s,season):arbolFrondoso(kind,rad,s,season);
 const shade=crownShadow(r.buf,r.ox,r.oy);
 v={shade:shade.mask.canvas(),sx:shade.ox,img:r.buf.canvas(),ox:r.ox,oy:r.oy,buf:r.buf};cacheA.set(key,v);return v;
}
