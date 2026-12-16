/* Pixel art a mano para el valle: árboles y casas pintados píxel a píxel sobre un
   búfer RGBA, con silueta irregular, 4-5 tonos por material, tramado entre tonos,
   contorno de color (no negro) y luz desde arriba a la izquierda.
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
 leafy:ramp(['#1d3b26','#2c5a2a','#3f7a2c','#5c9b31','#86bd3c','#b5dc5a']),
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
   const lit=(-dx*.55-dy*.85)*.5+.5,rim=q/lim,glob=(-(x-cx)/rx*.35-(y-cy)/ry*.55)*.5;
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
   let c=u<.25?3:u<.6?2:1;
   if(((x*7+Math.floor(y/3))%5===0)&&c>1)c--;
   B.set(x,y,BARK[c]);
  }
  B.set(cx-hw-1,y,BARK[0]);B.set(cx+hw+1,y,BARK[0]);
 }
 // Raíces.
 B.set(cx-Math.round(w/2)-3,bot,BARK[1]);B.set(cx+Math.round(w/2)+3,bot,BARK[0]);
 for(let x=cx-Math.round(w/2)-3;x<=cx+Math.round(w/2)+3;x++)B.set(x,bot+1,BARK[0]);
}
function groundShadow(B,cx,cy,rx,ry){
 for(let y=-ry;y<=ry;y++)for(let x=-rx;x<=rx;x++){const q=(x/rx)**2+(y/ry)**2;if(q<=1&&!B.alpha(cx+x,cy+y))B.set(cx+x,cy+y,[20,40,20],q>.7?50:80);}
}

/** Árbol frondoso o cerezo. rad en casillas (radio de copa). */
function arbolFrondoso(kind,rad,seed,season){
 const R=rng(seed*7919+17),rx=Math.round(rad*16),ry=Math.round(rx*.86),W=rx*2+8,Ht=Math.round(ry*2+rx*.45+8);
 const B=new Buf(W,Ht),cx=W>>1,cy=ry+3,base=Ht-4;
 groundShadow(B,cx+2,base,Math.round(rx*.8),Math.max(3,Math.round(rx*.22)));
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
 groundShadow(B,cx+2,base,Math.round(hw*.7),3);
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
   let lit=.55-x/w*.45-(y>sc-2?.35:0)+(t<.3?.15:0);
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
 groundShadow(B,cx+2,base,hw+1,3);
 trunk(B,R,cx,base-6,base,3);
 const top=2,bot=base-3,id=new Uint8Array(W*(Ht+8));
 for(let y=top;y<=bot;y++){const t=(y-top)/(bot-top),half=hw*Math.sin(Math.min(1,t*1.15)*Math.PI*.62)*(t>.9?1-(t-.9)*3:1);
  for(let x=-hw;x<=hw;x++){const wob=Math.sin(y*.9+x)*.6;if(Math.abs(x)>half+wob)continue;
   const lob=Math.floor((y+(x+hw)*.5*((Math.floor(y/5))%2?1:-1))/5),ly=((y+(x+hw)*.5*((Math.floor(y/5))%2?1:-1))%5+5)%5;
   const lit=-x/hw*.55+.3-(ly===4?.3:ly===0?-.12:0)+((Math.imul(lob,2654435761)>>>28)/16-.5)*.12;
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
const cacheA=new Map();
/** Sprite de árbol listo para el mapa. Devuelve {img, ox, oy}: (ox,oy) es el pie del tronco. */
export function arbolPixel(kind,rad,seed,season='spring'){
 const key=kind+rad.toFixed(1)+'/'+(seed%9)+season;let v=cacheA.get(key);if(v)return v;
 const s=seed%9;
 const r=kind==='pine'?pino(rad,s,season):kind==='cypress'?cipres(rad,s,season):kind==='bush'?mata(rad,s,season):arbolFrondoso(kind,rad,s,season);
 v={img:r.buf.canvas(),ox:r.ox,oy:r.oy,buf:r.buf};cacheA.set(key,v);return v;
}

// ——— Casas ———
const TERRA=ramp(['#4a1c16','#7a2e20','#a8442a','#c8603a','#e0845a','#f2b08a']);
const PLASTER=ramp(['#6e5a4a','#b8a48a','#dccab0','#eee2cc','#faf4e6']);
const STONE=ramp(['#3e3432','#665a54','#8c7f76','#b0a498','#d2c8bc']);
const WOOD=ramp(['#2e1c16','#5a3622','#7c4e2e','#9c6a3e','#bc8a56']);
const GLASS=ramp(['#1e2e4a','#2c4e7a','#4a7ab0','#8cc0e6','#e6f6ff']);
const tint=(p,c)=>{if(!c)return p;const t=hex(c);const base=p[3];return p.map(q=>q.map((v,i)=>i<3?Math.round(v*t[i]/base[i]):v));};
/** Tejado de teja árabe a dos aguas visto de frente: hileras de tejas con testa redondeada. */
function tejado(B,R,x,y,w,h,pal){
 // Faldón: trapecio con el lomo arriba; cada hilera es de 5 px y las tejas de 6 px se cruzan.
 const rows=Math.ceil(h/5);
 for(let j=0;j<h;j++){
  const inset=Math.round((h-1-j)*.42),x0=x+inset,x1=x+w-inset;
  const row=Math.floor(j/5),band=j%5,off=row%2?3:0;
  for(let i=x0;i<x1;i++){
   const u=(i-x0+off)%6;
   let t=band===0?4:band===1?3:band===4?1:2;
   if(u===0||u===5)t=Math.max(1,t-1);               // canal entre tejas
   if(band===4&&(u===0||u===5))t=0;                  // testa redondeada
   if(band===0&&u>=2&&u<=3)t=5;                      // brillo del lomo de cada teja
   const side=(i-x0)/(x1-x0||1);if(side>.82&&t>1)t--; // lado derecho en sombra
   const vr=((i*31+row*17)%11===0)?-1:0;t=Math.max(0,Math.min(5,t+vr));
   B.set(i,y+j,pal[t]);
  }
  // Aleros de los lados con contorno.
  B.set(x0-1,y+j,pal[0]);B.set(x1,y+j,pal[0]);
 }
 const ti=Math.round((h-1)*.42);
 for(let i=x+ti-1;i<=x+w-ti;i++){B.set(i,y-1,pal[0]);B.set(i,y,pal[1]);}
 for(let i=x+ti;i<x+w-ti;i+=4){B.set(i+1,y,pal[3]);B.set(i+2,y,pal[4]);}  // cumbrera
 // Borde inferior festoneado: cada teja asoma un poco.
 for(let i=x-1;i<=x+w;i++){const u=(i-x+(rows%2?3:0))%6;B.set(i,y+h,pal[0]);if(u>0&&u<5)B.set(i,y+h+1,pal[0]);}
}
function ventana(B,x,y,pal,R,flores=true){
 const w=10,h=12;
 B.rect(WOOD[0],x-1,y-1,w+2,h+2);B.rect(PLASTER[4],x,y,w,h);
 B.rect(GLASS[1],x+1,y+1,w-2,h-2);
 for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++){const d=(i+j*.6);if(d>2&&d<4.5||d>6&&d<7)B.set(x+i,y+j,GLASS[3]);else if(j<4)B.set(x+i,y+j,GLASS[2]);}
 B.rect(PLASTER[4],x+(w>>1),y+1,1,h-2);B.rect(PLASTER[4],x+1,y+(h>>1),w-2,1);
 B.rect(PLASTER[2],x+(w>>1)+1,y+1,1,h-2);
 // Contraventanas de tablas.
 for(const sx of [x-5,x+w+1]){B.rect(WOOD[0],sx-1,y-1,6,h+2);B.rect(pal.shutter[2],sx,y,4,h);
  for(let j=0;j<h;j++){B.set(sx,y+j,pal.shutter[3]);if(j%3===2)B.rect(pal.shutter[1],sx+1,y+j,3,1);}}
 // Alféizar y jardinera.
 B.rect(STONE[4],x-2,y+h+1,w+4,1);B.rect(STONE[2],x-2,y+h+2,w+4,1);
 if(flores){B.rect(WOOD[0],x-1,y+h+3,w+2,4);B.rect(WOOD[2],x,y+h+3,w,2);B.rect(WOOD[1],x,y+h+5,w,1);
  const fl=[[240,96,140],[255,210,80],[255,255,255],[220,60,90],[255,150,200]];
  for(let i=-1;i<=w;i++){B.set(x+i,y+h+2,[70,130,50]);if(R()<.6)B.set(x+i,y+h+1-((R()*2)|0),fl[(R()*fl.length)|0]);}}
}
function puerta(B,x,y,pal,R){
 const w=12,h=22;
 // Marco de piedra en arco.
 for(let j=-2;j<h;j++)for(let i=-2;i<w+2;i++){const ax=i-(w-1)/2,ay=j-4;if(j<4&&ax*ax/((w/2+2)**2)+ay*ay/36>1)continue;B.set(x+i,y+j,STONE[(i+j)%5===0?2:3]);}
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const ax=i-(w-1)/2,ay=j-4;if(j<4&&ax*ax/((w/2)**2)+ay*ay/16>1)continue;
  let t=(i%4===0)?1:(i%4===1?3:2);if(j===5||j===h-6)t=1;B.set(x+i,y+j,pal.door[t]);}
 B.set(x+w-3,y+12,[240,200,90]);B.set(x+w-3,y+13,[170,120,40]);
 // Escalón.
 B.rect(STONE[0],x-3,y+h,w+6,1);B.rect(STONE[3],x-3,y+h+1,w+6,2);B.rect(STONE[4],x-2,y+h+1,w+4,1);B.rect(STONE[1],x-3,y+h+3,w+6,1);
}
/** Casa de pueblo vista de frente: tejado de tejas, muro encalado con esquinas de piedra. */
export function casaPixel(W,H,seed,opt={}){
 const R=rng(seed*7919+11),B=new Buf(W,H);
 const roofP=tint(TERRA,opt.tejado),wallP=opt.muro?tint(PLASTER,opt.muro):PLASTER;
 const shutters=[ramp(['#1e3a5a','#2c5a8a','#3f7fbf','#7ab0e0']),ramp(['#1e4a2a','#2f6a3a','#4f9a5a','#8cc890']),ramp(['#4a3a1e','#6a5228','#8a6c34','#b8985a'])];
 const pal={shutter:shutters[(R()*3)|0],door:[WOOD[0],WOOD[1],WOOD[2],WOOD[3]]};
 const rh=Math.round(H*.46),wy=rh-2,base=H-3,wx0=4,wx1=W-4;
 // Sombra en el suelo (abajo a la derecha).
 for(let j=0;j<3;j++)for(let i=wx0+3;i<wx1+3;i++)B.set(i,base+j,[20,40,20],70);
 // Muro con textura de cal y desconchones.
 for(let y=wy;y<base;y++)for(let x=wx0;x<wx1;x++){
  const h=(Math.imul(x*92837111^y*689287499,2654435761)>>>0)/4294967296;
  let t=h<.12?2:h>.94?4:3;if(x<wx0+2)t=2;if(x>wx1-3)t=2;
  B.set(x,y,wallP[t]);
 }
 for(let k=0;k<(W*H)/700;k++){const x=wx0+4+((R()*(wx1-wx0-12))|0),y=wy+6+((R()*(base-wy-14))|0);B.rect(wallP[2],x,y,4,1);B.rect(wallP[2],x+1,y+1,2,1);B.set(x+4,y,STONE[2]);}
 // Esquinas de sillería.
 for(let y=wy+2,k=0;y<base-4;y+=5,k++){for(const side of [0,1]){const w=k%2?4:6,x=side?wx1-w:wx0;B.rect(STONE[3],x,y,w,4);B.rect(STONE[4],x,y,w,1);B.rect(STONE[1],x,y+4,w,1);}}
 // Zócalo de piedra.
 for(let x=wx0,k=0;x<wx1;k++){const w=4+((R()*4)|0);B.rect(STONE[2],x,base-4,Math.min(w,wx1-x),4);B.rect(STONE[3],x,base-4,Math.min(w,wx1-x),1);B.set(x,base-3,STONE[1]);B.set(x,base-2,STONE[1]);x+=w;}
 for(let y=wy;y<base;y++){B.set(wx0-1,y,STONE[0]);B.set(wx1,y,STONE[0]);}
 B.rect(STONE[0],wx0-1,base,wx1-wx0+2,1);
 // Chimenea.
 if(opt.chimenea!==false){const cx=Math.round(W*(R()<.5?.28:.66));B.rect(STONE[0],cx-1,1,9,rh*.5);B.rect(STONE[2],cx,2,7,rh*.5-1);B.rect(STONE[3],cx,2,2,rh*.5-1);B.rect(STONE[0],cx-2,1,11,2);B.rect(STONE[4],cx-1,2,9,1);}
 tejado(B,R,1,5,W-2,rh-6,roofP);
 // Sombra del alero sobre el muro.
 for(let x=wx0;x<wx1;x++){B.set(x,rh+1,wallP[0]);B.set(x,rh+2,wallP[1]);if((x*5)%7<4)B.set(x,rh+3,wallP[1]);}
 // Puerta y ventanas.
 const doorX=Math.round(opt.puerta??(W*.5-6));puerta(B,doorX,base-26,pal,R);
 const slots=[];for(let x=wx0+8;x+10<wx1-6;x+=20)slots.push(x);
 for(const x of slots){if(x+12>doorX-4&&x<doorX+16)continue;ventana(B,x,base-24,pal,R,R()<.8);}
 // Macetas y matas al pie del muro.
 for(let k=0;k<3;k++){const x=wx0+2+((R()*(wx1-wx0-8))|0);if(x+6>doorX-4&&x<doorX+16)continue;
  for(let j=0;j<4;j++)for(let i=0;i<6;i++){const q=((i-2.5)/3)**2+((j-3)/4)**2;if(q<1)B.set(x+i,base-4+j,[[40,80,40],[70,130,50],[110,170,60]][q<.3?2:q<.7?1:0]);}
  if(R()<.7){B.set(x+2,base-3,[255,150,190]);B.set(x+4,base-2,[255,240,250]);}}
 return {img:B.canvas(),buf:B};
}

/** Casita de aldea con el hastial de frente, como en el plano: los dos faldones se ven
    desde arriba y el triángulo encalado del frente lleva un ojo de buey. */
export function casitaPixel(W,H,seed,opt={}){
 const R=rng(seed*7919+23),B=new Buf(W,H);
 const roofP=tint(TERRA,opt.tejado),wallP=opt.muro?tint(PLASTER,opt.muro):PLASTER;
 const shutters=[ramp(['#1e3a5a','#2c5a8a','#3f7fbf','#7ab0e0']),ramp(['#1e4a2a','#2f6a3a','#4f9a5a','#8cc890']),ramp(['#4a3a1e','#6a5228','#8a6c34','#b8985a'])];
 const pal={shutter:shutters[(R()*3)|0],door:[WOOD[0],WOOD[1],WOOD[2],WOOD[3]]};
 const base=H-3,wx0=5,wx1=W-5,cx=(W-1)/2,wallH=Math.min(34,Math.round(H*.38)),gy=base-wallH;
 const ex0=wx0-4,ex1=wx1+3,gh=Math.round((ex1-ex0)/2*.5),D=Math.max(8,gy-gh-3);
 const edge=x=>x<=cx?gy+1-gh*(x-ex0)/(cx-ex0):gy+1-gh*(ex1-x)/(ex1-cx);
 // Sombra arrojada a la derecha y abajo.
 for(let j=0;j<3;j++)for(let i=wx0+3;i<wx1+4;i++)B.set(i,base+j,[20,40,20],70);
 for(let y=gy;y<base;y++)for(let i=0;i<3;i++)B.set(wx1+1+i,y+2,[20,40,20],55);
 // Fachada y hastial encalados.
 for(let x=wx0;x<wx1;x++)for(let y=Math.ceil(edge(x));y<base;y++){
  const h=(Math.imul(x*92837111^y*689287499,2654435761)>>>0)/4294967296;
  let t=h<.1?2:h>.95?4:3;if(x>wx1-3||x<wx0+2)t=2;if(y<edge(x)+3)t=1;else if(y<edge(x)+5)t=2;
  B.set(x,y,wallP[t]);
 }
 for(let k=0;k<W*H/600;k++){const x=wx0+3+((R()*(wx1-wx0-10))|0),y=gy+4+((R()*(wallH-12))|0);B.rect(wallP[2],x,y,3,1);B.set(x+1,y+1,wallP[2]);}
 // Zócalo y contorno de la fachada.
 for(let x=wx0;x<wx1;){const w=4+((R()*4)|0),ww=Math.min(w,wx1-x);B.rect(STONE[2],x,base-4,ww,4);B.rect(STONE[3],x,base-4,ww,1);B.set(x,base-3,STONE[1]);B.set(x,base-2,STONE[1]);x+=w;}
 for(let y=gy;y<base;y++){B.set(wx0-1,y,STONE[0]);B.set(wx1,y,STONE[0]);}
 B.rect(STONE[0],wx0-1,base,wx1-wx0+2,1);
 // Faldones: hileras de teja paralelas al alero, vistas desde arriba.
 for(let x=ex0;x<=ex1;x++){
  const e=Math.round(edge(x)),left=x<=cx,u=left?x-ex0:ex1-x;
  for(let s=0;s<=D+2;s++){
   const y=e-s;if(y<1)break;
   const row=Math.floor(s/5),bandv=s%5,col=(u+(row%2?3:0))%6;
   let t=bandv===4?4:bandv===3?3:bandv===0?1:2;
   if(col===0||col===5)t=Math.max(1,t-1);
   if(bandv===0&&(col===0||col===5))t=0;
   if(bandv===4&&col>=2&&col<=3)t=5;
   if(!left)t=Math.max(0,t-1);
   if(s===D+2||s===D+1&&Math.abs(x-cx)>1)t=s===D+2?0:t;
   B.set(x,y,roofP[t]);
  }
  // Canto del alero (2 px) y contorno.
  B.set(x,e+1,roofP[0]);B.set(x,e,roofP[left?2:1]);
 }
 // Cumbrera: lomo que sube desde el vértice.
 const ay=Math.round(edge(cx));
 for(let s=0;s<=D;s++){B.set(Math.floor(cx),ay-s,roofP[s%3===0?2:4]);B.set(Math.floor(cx)+1,ay-s,roofP[s%3===0?1:3]);B.set(Math.floor(cx)-1,ay-s,roofP[1]);}
 for(let x=ex0;x<=ex1;x++){const y=Math.round(edge(x))-D-3;B.set(x,y,roofP[0]);}
 B.set(ex0-1,Math.round(edge(ex0)),roofP[0]);B.set(ex1+1,Math.round(edge(ex1)),roofP[0]);
 // Chimenea sobre un faldón.
 if(opt.chimenea!==false){const hx=Math.round(cx+(R()<.5?-1:1)*W*.2),hy=Math.round(edge(hx))-D+2;B.rect(STONE[0],hx-1,hy-9,8,12);B.rect(STONE[3],hx,hy-8,6,10);B.rect(STONE[4],hx,hy-8,2,10);B.rect(STONE[1],hx+4,hy-8,2,10);B.rect(STONE[0],hx-2,hy-10,10,2);
  B.set(hx+2,hy-12,[220,220,220],160);B.set(hx+3,hy-14,[230,230,230],120);}
 // Ojo de buey en el hastial.
 const oy=Math.round(gy-gh*.45);for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){const q=i*i+j*j;if(q<=10)B.set(Math.round(cx)+i,oy+j,q>6?WOOD[0]:j<0?GLASS[2]:GLASS[1]);}
 B.set(Math.round(cx)-1,oy-1,GLASS[4]);
 // Puerta y ventanas.
 const doorX=Math.round(cx-6+(R()<.5?0:(R()<.5?-1:1)*W*.18));puerta(B,doorX,base-26,pal,R);
 const wins=[];if(doorX-wx0>=24)wins.push(Math.round((wx0+doorX)/2-5));if(wx1-(doorX+12)>=24)wins.push(Math.round((doorX+12+wx1)/2-5));
 for(const x of wins)ventana(B,x,base-24,pal,R,R()<.85);
 // Matas y macetas al pie.
 for(let k=0;k<2;k++){const x=k?wx1-4:wx0-3;for(let j=0;j<6;j++)for(let i=0;i<7;i++){const q=((i-3)/3.5)**2+((j-3.5)/3.5)**2;if(q<1)B.set(x+i,base-5+j,[[40,80,40],[70,130,50],[110,170,60]][q<.3?2:q<.7?1:0]);}
  if(R()<.8){B.set(x+2,base-3,[255,150,190]);B.set(x+4,base-4,[255,240,250]);B.set(x+3,base-1,[255,210,80]);}}
 return {img:B.canvas(),buf:B};
}
