/* Edificios, construcciones y árboles del valle, dibujados de nuevo a 16 px por
   casilla a partir de cada uno del plano maestro: mismo sitio, mismo tamaño y los
   colores de tejado y muro medidos en la foto. Nada se reutiliza del juego anterior. */
const PX=16;
const hex=c=>{const n=parseInt(c.slice(1),16);return [n>>16,(n>>8)&255,n&255];};
const css=([r,g,b])=>`rgb(${r|0},${g|0},${b|0})`;
const shade=(c,f)=>{const a=hex(c);return css(f<1?a.map(v=>v*f):a.map(v=>v+(255-v)*(f-1)));};
const rnd=(s=>()=>{s=Math.imul(s^(s>>>15),2246822519)+0x9e3779b9|0;return ((s>>>0)%10000)/10000;});
const hashStr=t=>{let h=2166136261;for(const ch of t)h=Math.imul(h^ch.charCodeAt(0),16777619);return h>>>0;};
function pen(g){
 const r=(c,x,y,w=1,h=1)=>{if(w<=0||h<=0)return;g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
 const tri=(c,x0,x1,top,y)=>{for(let j=0;j<=y-top;j++){const t=j/Math.max(1,y-top),a=Math.round((x1-x0)/2*(1-t));r(c,x0+a,y-j,x1-x0-2*a,1);}};
 const ell=(c,cx,cy,rx,ry)=>{for(let v=-ry;v<=ry;v++){const a=Math.round(rx*Math.sqrt(Math.max(0,1-(v*v)/((ry+.4)**2))));r(c,cx-a,cy+v,a*2+1,1);}};
 return {r,tri,ell};
}
const OUT='#3b2a2a';
// Todo a 1 px nativo; los elementos tienen el tamaño del plano (puerta de 34 px, como dos casillas).
function roof(P,x,y,w,h,col,kind='hip'){
 // Teja árabe: hileras de 6 px con canal en sombra, lomo iluminado y testa redondeada.
 const {r}=P,dark=shade(col,.58),mid=col,light=shade(col,1.2),hi=shade(col,1.45),deep=shade(col,.42);
 const slope=kind==='hip'?.55:0;
 for(let j=0;j<h;j++){
  const inset=Math.round((h-1-j)*slope),x0=x+inset,w0=w-inset*2;if(w0<=0)continue;
  const band=j%6,row=(j/6)|0;
  r(band<2?light:band<4?mid:dark,x0,y+j,w0,1);
  for(let i=x0+((row&1)?4:0);i<x0+w0;i+=8){
   if(band===5)r(deep,i,y+j,8,1);
   if(band===0||band===1)r(hi,i+1,y+j,3,1);
   if(band>=1&&band<=4)r(deep,i+7,y+j,1,1);
  }
  r(OUT,x0-1,y+j,1,1);r(OUT,x0+w0,y+j,1,1);
  if(slope){r(shade(col,.85),x0,y+j,2,1);r(shade(col,.7),x0+w0-2,y+j,2,1);}
 }
 const top=Math.round((h-1)*slope);r(OUT,x+top-1,y-1,w-2*top+2,1);r(hi,x+top,y,w-2*top,1);
 r(OUT,x-2,y+h,w+4,1);r(deep,x-1,y+h+1,w+2,2);r('#00000040',x,y+h+3,w,2);
 if(kind==='gable'){for(let j=0;j<h;j++){r(deep,x,y+j,2,1);r(deep,x+w-2,y+j,2,1);}}
}
function windowAt(P,x,y,c,R,balcon=false){
 // Ventana de 16 × 24 con cruceta, contraventanas de 7 px y jardinera (tamaño del plano).
 const {r}=P,w=16,h=24;
 r(OUT,x-1,y-1,w+2,h+2);r('#f6f1e6',x,y,w,h);r('#2c5a92',x+2,y+2,w-4,h-4);r('#4f86c4',x+2,y+2,w-4,7);r('#a4d4f6',x+3,y+3,4,3);r('#d8ecfa',x+3,y+3,2,1);
 r('#f6f1e6',x+w/2-1,y+2,2,h-4);r('#f6f1e6',x+2,y+11,w-4,2);
 for(const sx of [x-9,x+w+2]){r(OUT,sx-1,y-1,9,h+2);r(c.shutter,sx,y,7,h);for(let k=2;k<h;k+=3)r(shade(c.shutter,.7),sx+1,y+k,5,1);r(shade(c.shutter,1.28),sx,y,1,h);r(shade(c.shutter,.6),sx+6,y,1,h);}
 if(balcon){r(OUT,x-11,y+h-2,w+22,2);for(let i=x-10;i<x+w+11;i+=3)r('#2f2a2e',i,y+h,1,8);r(OUT,x-11,y+h+7,w+22,2);}
 else if(R()<.75){r(OUT,x-3,y+h,w+6,6);r('#7a5236',x-2,y+h+1,w+4,4);r('#5a3a26',x-2,y+h+4,w+4,1);const fl=['#f07aa0','#ffd45a','#e8506a','#ffffff','#ff8fbf','#c84a8a'];
  r('#4f8a32',x-2,y+h-1,w+4,2);for(let i=0;i<9;i++){const k=(i+((R()*6)|0))%6;r(fl[k],x-2+i*2+(i&1),y+h-3+(i%3),2,2);}}
}
function door(P,x,y,c,arched=true){
 // Puerta de 20 × 34 en arco, de tablas, con herraje y escalón.
 const {r}=P,h=38,w=22;
 r(OUT,x-2,y-2,w+4,h+2);r(shade(c.wall,.78),x-1,y-1,w+2,h);
 r(c.door,x,y,w,h-2);
 for(let i=x+3;i<x+w;i+=5)r(shade(c.door,.7),i,y+2,1,h-4);
 r(shade(c.door,1.25),x+1,y+2,1,h-5);r(shade(c.door,.6),x,y+h-4,w,2);
 if(arched){for(let j=0;j<6;j++){const a=Math.round(6-Math.sqrt(36-(6-j)**2)*1.0);r(shade(c.wall,.78),x,y+j,a,1);r(shade(c.wall,.78),x+w-a,y+j,a,1);r(OUT,x+a-1,y+j,1,1);r(OUT,x+w-a,y+j,1,1);}}
 r('#f0c860',x+w-6,y+16,2,2);r('#3a2a20',x+3,y+12,14,1);r('#3a2a20',x+3,y+24,14,1);
 r('#bcae9e',x-4,y+h-2,w+8,3);r(OUT,x-4,y+h+1,w+8,1);
}
function wallFill(P,x,y,w,h,col,stone,R){
 const {r}=P;r(col,x,y,w,h);
 if(stone){for(let j=0;j<h;j+=7)for(let i=((j/7)&1)*6;i<w;i+=12){const t=R();r(shade(col,t<.3?.9:t<.7?1:1.08),x+i+1,y+j+1,10,5);r(shade(col,.68),x+i,y+j,12,1);r(shade(col,.68),x+i,y+j,1,7);r(shade(col,1.18),x+i+1,y+j+1,9,1);}}
 else{for(let n=0;n<w*h/30;n++)r(shade(col,R()<.5?.95:1.04),x+R()*w,y+R()*h,2,1);
  for(let n=0;n<w*h/900;n++){const px=x+R()*(w-10),py=y+R()*(h-8);r(shade(col,.88),px,py,8,1);r(shade(col,.88),px+2,py+3,5,1);}}
 r(OUT,x-1,y,1,h);r(OUT,x+w,y,1,h);r(shade(col,.84),x,y,3,h);r(shade(col,.9),x+w-2,y,2,h);
 r(shade(col,.78),x,y+h-5,w,5);r(shade(col,.66),x,y+h-5,w,1);r(OUT,x,y+h,w,1);
}
const pal=(b,R)=>({roof:b.tejado||'#c0583a',wall:b.muro||'#ead8b8',door:['#7a4a2c','#8a5634','#5a4a8a','#6a442a'][(R()*4)|0],shutter:['#3f7fbf','#4f9a5a','#2f6f9a','#5fa0c8'][(R()*4)|0]});
function casa(g,b,W,H,R,opt={}){
 const P=pen(g),c=pal(b,R),{r}=P;
 const rh=Math.round(H*(opt.roof??.37)),wy=rh,wh=H-wy-1;
 wallFill(P,4,wy,W-8,wh,opt.stone?'#a8988a':c.wall,opt.stone,R);
 if(R()<.75){const cx=12+((R()*(W-32))|0);r(OUT,cx-1,2,12,rh*.55);r('#e4d6c0',cx,3,10,rh*.5);r('#8d7f70',cx,3,10,2);r('#b8a890',cx+7,5,3,rh*.45);}
 roof(P,2,5,W-4,rh-6,c.roof,opt.kind||(R()<.55?'hip':'gable'));
 const floorH=36,floors=Math.max(1,Math.min(3,Math.floor((wh+4)/floorH))),cols=Math.max(1,Math.floor((W-12)/46));
 const step=(W-8)/cols,doorCol=cols===1?0:(R()*cols)|0,balc=R()<.4;
 for(let f=0;f<floors;f++)for(let i=0;i<cols;i++){
  const cx=Math.round(4+i*step+step/2),last=f===floors-1;
  const y=Math.round(wy+wh-floorH-(floors-1-f)*floorH+4);
  if(last&&i===doorCol&&!opt.arches)door(P,cx-11,wy+wh-42,c,R()<.75);
  else if(!(last&&opt.arches))windowAt(P,cx-8,last?wy+wh-36:y-4,c,R,balc&&f===0&&floors>1);
 }
 if(cols===1&&floors===1&&opt.arches!==true){}
 if(opt.arches){for(let i=8;i<W-26;i+=26){r(OUT,i-1,wy+wh-34,22,34);r('#5a4030',i,wy+wh-33,20,32);r('#3a2a22',i+2,wy+wh-30,16,26);for(let j=0;j<5;j++){const a=Math.round(5-Math.sqrt(25-(5-j)**2));r(c.wall,i,wy+wh-33+j,a,1);r(c.wall,i+20-a,wy+wh-33+j,a,1);}}}
 if(opt.awning){const ay=wy+wh-44;for(let i=6;i<W-6;i+=8)r(i%16<8?opt.awning:'#fff4dc',i,ay,8,10);for(let i=6;i<W-6;i+=8)r(i%16<8?opt.awning:'#fff4dc',i+1,ay+10,6,2);r(OUT,6,ay-1,W-12,1);}
 if(!opt.stone&&R()<.35){const vx=R()<.5?6:W-24;for(let k=0;k<40;k++)r(['#e070a8','#c84a8a','#f8a0c8','#4f8a32','#3f7a2a'][k%5],vx+R()*18,wy+4+R()*wh*.75,3,3);}
}
function templo(g,b,W,H,R){
 const P=pen(g),{r,tri}=P,w='#f2ebde',s='#c9bdac',top=Math.round(H*.34);
 r(shade(w,.8),2,top,W-4,H-top-4);
 tri(OUT,1,W-1,1,top);tri(w,3,W-3,3,top-1);r(s,3,top-1,W-6,1);P.ell(s,W/2,Math.round(top*.62),2,2);
 r(OUT,2,top,W-4,2);r(w,3,top,W-6,1);
 const n=Math.max(4,Math.round(W/9));for(let i=0;i<n;i++){const x=Math.round(4+i*(W-12)/(n-1));r(OUT,x-1,top+2,5,H-top-8);r(w,x,top+2,3,H-top-8);r(s,x+2,top+2,1,H-top-8);}
 r(OUT,W/2-5,H-17,10,12);r('#7a5236',W/2-4,H-16,8,11);
 for(let k=0;k<3;k++)r(k%2?s:w,1+k,H-6+k*2,W-2-k*2,2);
}
function torre(g,b,W,H,R,stone=false){
 const P=pen(g),c=pal(b,R),{r,tri}=P;
 const rh=Math.round(H*.24);
 wallFill(P,2,rh,W-4,H-rh-1,stone?'#a8a094':c.wall,stone,R);
 tri(OUT,0,W,0,rh+1);tri(c.roof,1,W-1,1,rh);for(let j=3;j<rh;j+=3)r(shade(c.roof,.65),Math.round(W/2-j*.5*W/rh)+1,j,Math.round(j*W/rh)-2,1);
 r(OUT,W/2-4,rh+4,8,9);r(stone?'#2f2a2a':'#e8b840',W/2-3,rh+5,6,8);if(!stone)r('#7a5a2a',W/2-1,rh+7,2,4);
 if(stone){for(let y=rh+18;y<H-16;y+=10){r(OUT,W/2-2,y-1,4,6);r('#3a4a5a',W/2-1,y,2,4);}door(P,W/2-4,H-14,{door:'#6a4a32',wall:'#a8a094'});}
}
function puestos(g,b,W,H,R){
 const P=pen(g),{r}=P,cols=[['#e64040','#fff4dc'],['#2f8fd8','#fff4dc'],['#f2b628','#fff4dc']];
 const n=Math.max(2,Math.round(W/40)),sw=W/n;
 for(let k=0;k<n;k++){const x=k*sw+2,c=cols[k%3];
  for(let i=0;i<sw-4;i+=6)r(i%12<6?c[0]:c[1],x+i,4,Math.min(6,sw-4-i),12);r(OUT,x,16,sw-4,1);
  for(let i=0;i<sw-4;i+=6)r(c[0],x+i+1,17,4,3);
  r('#6b4a2e',x+1,20,2,H-24);r('#6b4a2e',x+sw-7,20,2,H-24);
  r('#8a6040',x,H-16,sw-4,10);r('#a87850',x,H-16,sw-4,2);
  for(let i=0;i<sw-8;i+=5)P.ell(['#e05030','#f0c030','#70b040','#c04090'][(R()*4)|0],x+3+i,H-18,2,2);
 }
}
function fuente(g,b,W,H,R){
 const P=pen(g),{r,ell}=P,cx=W/2,cy=H*.62;
 ell(OUT,cx,cy,W/2-1,H*.3);ell('#cbbfae',cx,cy,W/2-3,H*.28-2);ell('#3fa0e0',cx,cy,W/2-9,H*.2-2);ell('#8fd4f6',cx-6,cy-3,W/5,H*.06);
 r(OUT,cx-5,cy-H*.42,10,H*.42);r('#d8ccba',cx-4,cy-H*.42,8,H*.42);ell('#cbbfae',cx,cy-H*.42,10,4);ell('#7fd0f8',cx,cy-H*.45,6,2);
 for(let i=0;i<6;i++)r('#bfe8ff',cx-8+i*3,cy-H*.38+i%2*3,1,6);
}
function muelle(g,b,W,H,R){
 const {r}=pen(g),pl=['#a77a55','#b98a61','#8a6244'];
 for(let i=0;i<W;i+=4)r(pl[(i/4)%3],i,2,3,H-8);r('#5a3f2e',0,0,W,2);r('#5a3f2e',0,H-7,W,2);
 for(let i=2;i<W;i+=24){r('#4a3426',i,H-6,4,6);r('#4a3426',i,0,4,3);}
}
function puente(g,b,W,H,R,stone=false){
 const {r,ell}=pen(g);
 if(stone){r(OUT,0,4,W,H-6);r('#b8ad9e',1,5,W-2,H-8);for(let i=0;i<W;i+=7)r('#9a8f82',i,5,1,H-8);r('#d8cfc0',1,5,W-2,2);ell('#2f6f9a',W/2,H-2,W*.18,H*.35);return;}
 for(let i=0;i<W;i+=4)r(['#a77a55','#b98a61','#c99a6d'][(i/4)%3],i,6,3,H-12);
 r('#5a3f2e',0,3,W,3);r('#5a3f2e',0,H-6,W,3);for(let i=0;i<W;i+=12){r('#4a3426',i,0,3,6);r('#4a3426',i,H-6,3,6);}
}
function arbol(g,kind,rad,R,season){
 const P=pen(g),{r,ell}=P,S=Math.round(rad*PX),cx=S+2,cy=S+2;
 const pals={leafy:['#173d1a','#2a6a24','#3f8f2a','#6cb432','#b8e450'],pine:['#0f2e24','#17463a','#1f5f48','#2f7a58','#5fa874'],cherry:['#8a3a68','#c85a92','#ec86b6','#f8b4d4','#fff0f6'],bush:['#1f4a1c','#336f26','#4f9a2e','#7cc03a','#c0e860']};
 let c=pals[kind]||pals.leafy;
 if(season==='autumn'&&kind!=='pine')c=['#5a2a12','#8f4418','#c86a22','#eea03a','#f8d878'];
 if(season==='winter'&&kind!=='pine')c=['#4a3a32','#6a5a4e','#8a7a6a','#cfd8e0','#ffffff'];
 ell('#00000038',cx+2,cy+S*.92,S*.75,S*.14);
 if(kind==='pine'){
  r(OUT,cx-3,cy+S*.45,6,S*.55);r('#5a3a26',cx-2,cy+S*.45,4,S*.52);
  const tiers=4;
  for(let k=0;k<tiers;k++){
   const top=cy-S*.98+k*S*.4,bot=top+S*.62,w=S*(.32+k*.2);
   for(let j=0;j<=bot-top;j++){const t=j/(bot-top),half=Math.round(w*t+(j%3===2?1:0));
    r(OUT,cx-half-1,top+j,half*2+3,1);}
   for(let j=1;j<=bot-top-1;j++){const t=j/(bot-top),half=Math.round(w*t+(j%3===2?1:0))-1;
    r(c[1],cx-half,top+j,half*2+1,1);r(c[3],cx-half,top+j,Math.max(1,half*.6),1);r(c[2],cx-half*.4,top+j,half*.5,1);r(c[0],cx+half*.5,top+j,half*.5+1,1);}
   r(c[4],cx-w*.5,bot-3,2,1);
  }
  return;
 }
 r(OUT,cx-4,cy+S*.2,8,S*.78);r('#5a3a26',cx-3,cy+S*.2,6,S*.76);r('#7a5236',cx-3,cy+S*.2,2,S*.76);r('#3a2618',cx+1,cy+S*.2,2,S*.76);
 r('#5a3a26',cx-6,cy+S*.94,12,2);
 const n=6+((S/6)|0),cl=[];
 for(let k=0;k<n;k++){const a=k/n*6.28+R()*.5,d=S*(.36+R()*.2);cl.push([cx+Math.cos(a)*d,cy-S*.2+Math.sin(a)*d*.72,S*(.34+R()*.1)]);}
 cl.push([cx-S*.1,cy-S*.3,S*.46]);cl.push([cx+S*.12,cy-S*.12,S*.42]);
 cl.sort((p,q)=>p[1]-q[1]);
 for(const [x,y,q] of cl){
  ell(OUT,x,y,q+1,q*.86+1);ell(c[1],x,y,q,q*.86);ell(c[2],x-q*.12,y-q*.16,q*.8,q*.64);
  // Hojas: motas de 2 px claras arriba a la izquierda y oscuras abajo, como en el plano.
  for(let k=0;k<q*q*.5;k++){const u=(R()*2-1),v=(R()*2-1);if(u*u+v*v>1)continue;const lit=-u-v;
   r(lit>.6?c[4]:lit>0?c[3]:c[0],x+u*q*.9,y+v*q*.78,2,lit>.6?1:2);}
  r(c[0],x-q*.2,y+q*.62,q*.9,1);
  if(kind==='cherry')for(let k=0;k<4;k++)r(c[4],x-q*.6+R()*q*1.2,y-q*.5+R()*q,1,1);
 }
}
// Dibujos por tipo. Todo lo que no tiene un pintor propio usa el de casa con sus colores.
const PAINT={
 casa:(g,b,W,H,R)=>casa(g,b,W,H,R),
 'casa-grande':(g,b,W,H,R)=>casa(g,b,W,H,R,{kind:'hip',roof:.38}),
 'casa-doble':(g,b,W,H,R)=>casa(g,b,W,H,R,{roof:.38}),
 'casa-piedra':(g,b,W,H,R)=>casa(g,b,W,H,R,{stone:true,arches:true}),
 estacion:(g,b,W,H,R)=>casa(g,b,W,H,R,{kind:'hip',roof:.36,arches:true}),
 lonja:(g,b,W,H,R)=>casa(g,b,W,H,R,{roof:.35,awning:'#2f7fc8'}),
 astillero:(g,b,W,H,R)=>casa(g,b,W,H,R,{kind:'gable',roof:.5,arches:true}),
 caseta:(g,b,W,H,R)=>casa(g,b,W,H,R,{kind:'gable',roof:.5}),
 cobertizo:(g,b,W,H,R)=>casa(g,b,W,H,R,{kind:'gable',roof:.45}),
 granero:(g,b,W,H,R)=>casa(g,{...b,muro:'#b8342c',tejado:'#9a2a24'},W,H,R,{kind:'gable',roof:.4}),
 templo:templo,
 torre:(g,b,W,H,R)=>torre(g,b,W,H,R,b.zona==='umbria'),
 faro:(g,b,W,H,R)=>{torre(g,{...b,muro:'#f4f0e8',tejado:'#c83a32'},W,H,R);const {r}=pen(g);for(let y=Math.round(H*.4);y<H-6;y+=18)r('#c83a32',3,y,W-6,5);},
 silo:(g,b,W,H,R)=>torre(g,{...b,tejado:'#8a8a90',muro:'#b8b2a8'},W,H,R,true),
 puestos,fuente,muelle,
 puente:(g,b,W,H,R)=>puente(g,b,W,H,R),pasarela:(g,b,W,H,R)=>puente(g,b,W,H,R),
 'puente-piedra':(g,b,W,H,R)=>puente(g,b,W,H,R,true),
};
const cache=new Map();
/** Lienzo nativo de un edificio del plano (w × h casillas × 16 px). */
export function spriteEdificio(b,season='spring'){
 const key=b.id+'/'+(b.tipo==='casa'?'':season);
 let c=cache.get(key);if(c)return c;
 const W=Math.round(b.w*PX),H=Math.round(b.h*PX);
 c=typeof OffscreenCanvas==='function'?new OffscreenCanvas(W,H):Object.assign(document.createElement('canvas'),{width:W,height:H});
 (PAINT[b.tipo]||PAINT.casa)(c.getContext('2d'),b,W,H,rnd(hashStr(b.id)));
 cache.set(key,c);return c;
}
export const TIPOS_CON_DIBUJO=Object.keys(PAINT);
/** Lienzo nativo de un árbol (radio en casillas). */
export function spriteArbol(kind,rad,seed,season='spring'){
 const r=Math.max(.6,Math.min(3.8,rad*1.12)),key=kind+'/'+r.toFixed(1)+'/'+(seed%7)+'/'+season;
 let c=cache.get(key);if(c)return c;
 const S=Math.round(r*PX)*2+5;
 c=typeof OffscreenCanvas==='function'?new OffscreenCanvas(S,S+4):Object.assign(document.createElement('canvas'),{width:S,height:S+4});
 arbol(c.getContext('2d'),kind,r,rnd(seed*7919+1),season);
 cache.set(key,c);return c;
}
