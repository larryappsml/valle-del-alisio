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
 const {r}=P,w=12,h=16;
 r(OUT,x-1,y-1,w+2,h+2);r('#f6f1e6',x,y,w,h);r('#2c5a92',x+2,y+2,w-4,h-4);r('#4f86c4',x+2,y+2,w-4,5);r('#a4d4f6',x+3,y+3,3,2);
 r('#f6f1e6',x+w/2-1,y+2,2,h-4);r('#f6f1e6',x+2,y+7,w-4,1);
 for(const sx of [x-6,x+w+1]){r(OUT,sx-1,y-1,6,h+2);r(c.shutter,sx,y,4,h);for(let k=2;k<h;k+=3)r(shade(c.shutter,.7),sx+1,y+k,2,1);r(shade(c.shutter,1.28),sx,y,1,h);}
 if(balcon){r(OUT,x-11,y+h-2,w+22,2);for(let i=x-10;i<x+w+11;i+=3)r('#2f2a2e',i,y+h,1,8);r(OUT,x-11,y+h+7,w+22,2);}
 else if(R()<.75){r(OUT,x-3,y+h,w+6,6);r('#7a5236',x-2,y+h+1,w+4,4);r('#5a3a26',x-2,y+h+4,w+4,1);const fl=['#f07aa0','#ffd45a','#e8506a','#ffffff','#ff8fbf','#c84a8a'];
  r('#4f8a32',x-2,y+h-1,w+4,2);for(let i=0;i<9;i++){const k=(i+((R()*6)|0))%6;r(fl[k],x-2+i*2+(i&1),y+h-3+(i%3),2,2);}}
}
function door(P,x,y,c,arched=true){
 // Puerta de 20 × 34 en arco, de tablas, con herraje y escalón.
 const {r}=P,h=30,w=16;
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
 const floorH=30,floors=Math.max(1,Math.min(3,Math.floor((wh+2)/floorH))),cols=Math.max(1,Math.floor((W-12)/34));
 const step=(W-8)/cols,doorCol=cols===1?0:(R()*cols)|0,balc=R()<.4;
 for(let f=0;f<floors;f++)for(let i=0;i<cols;i++){
  const cx=Math.round(4+i*step+step/2),last=f===floors-1;
  const y=Math.round(wy+wh-floorH-(floors-1-f)*floorH+4);
  if(last&&i===doorCol&&!opt.arches)door(P,cx-8,wy+wh-33,c,R()<.75);
  else if(!(last&&opt.arches))windowAt(P,cx-6,last?wy+wh-26:y-2,c,R,balc&&f===0&&floors>1);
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

// ——— Construcciones singulares del plano ———
const STONE=['#6f6560','#958a82','#b8aea4','#d8d0c6','#f0ebe4'];
function columna(P,x,y,w,h,broken=0){const {r}=P;r(OUT,x-1,y-1,w+2,h+2);r(STONE[3],x,y,w,h);r(STONE[2],x+w-3,y,3,h);r(STONE[4],x+1,y,2,h);
 for(let j=4;j<h;j+=6)r(STONE[2],x,y+j,w,1);r(OUT,x-3,y-4,w+6,4);r(STONE[3],x-2,y-3,w+4,2);r(OUT,x-3,y+h,w+6,4);r(STONE[2],x-2,y+h+1,w+4,2);
 if(broken)r(STONE[1],x,y,w,2);}
function ruinas(g,b,W,H,R){
 const P=pen(g),{r,ell}=P,cx=W/2,cy=H*.6;
 ell(OUT,cx,cy,W*.26,H*.13);ell(STONE[3],cx,cy,W*.25,H*.12);ell(STONE[2],cx,cy,W*.18,H*.08);ell(STONE[3],cx,cy,W*.12,H*.05);ell('#c9a46a',cx,cy,W*.04,H*.02);
 const cols=[[.1,.2,.55],[.2,.12,.5],[.32,.25,.4],[.45,.18,.42],[.58,.22,.38],[.7,.16,.5],[.82,.24,.45],[.12,.62,.3],[.85,.6,.3],[.25,.82,.2],[.7,.8,.22],[.5,.86,.16]];
 for(const [u,v,h] of cols.sort((a,b)=>a[1]-b[1]))columna(P,W*u,H*v,10,H*h,R()<.4);
 r(OUT,W*.32,H*.1,W*.22,6);r(STONE[3],W*.32+1,H*.1+1,W*.22-2,4);
 for(let k=0;k<40;k++)r(['#4f8a32','#6cb432','#e070a8','#ffd45a'][k%4],R()*W,H*.3+R()*H*.6,3,2);
 for(let k=0;k<5;k++){const x=W*.38+k*6,y=H*.86+k*3;r(STONE[2],x,y,30,3);r(OUT,x,y+3,30,1);}
}
function menhires(g,b,W,H,R){
 const P=pen(g),{r,ell}=P;ell('#c8a050',W/2,H*.55,6,4);ell('#f08030',W/2,H*.52,3,3);
 for(let k=0;k<12;k++){const a=k/12*6.28,x=W/2+Math.cos(a)*W*.38,y=H*.55+Math.sin(a)*H*.32,h=14+R()*12;
  r(OUT,x-5,y-h,11,h+2);r(STONE[3],x-4,y-h+1,9,h);r(STONE[2],x+2,y-h+1,3,h);r(STONE[4],x-3,y-h+1,2,h-2);r(OUT,x-4,y-h,9,1);}
}
function molino(g,b,W,H,R){
 const P=pen(g),{r,tri}=P,cx=W/2,top=H*.3;
 for(let j=0;j<H-top;j++){const w=W*.22+j*.12;r(OUT,cx-w-1,top+j,w*2+2,1);r('#efe6d6',cx-w,top+j,w*2,1);r('#d8ccba',cx+w*.4,top+j,w*.6,1);}
 tri(OUT,cx-W*.26,cx+W*.26,top-H*.16,top+2);tri('#a8483a',cx-W*.24,cx+W*.24,top-H*.14,top);
 door(P,cx-8,H-33,{door:'#6a4a32',wall:'#efe6d6'});r(OUT,cx-6,top+16,12,14);r('#4a6a8a',cx-5,top+17,10,12);
 const hx=cx,hy=top-2;
 for(const [dx,dy] of [[1,1],[-1,1],[1,-1],[-1,-1]]){
  for(let t=0;t<W*.42;t++){const x=hx+dx*t*.7,y=hy+dy*t*.7;r(OUT,x-1,y-1,3,3);r('#8a5a3a',x,y,2,2);}
  for(let t=8;t<W*.42;t+=3){const x=hx+dx*t*.7,y=hy+dy*t*.7;r('#f6efe4',x+dy*3-1,y-dx*3-1,5,4);r('#c84a3a',x+dy*3,y-dx*3,1,1);}
 }
 r(OUT,hx-3,hy-3,7,7);r('#5a3a26',hx-2,hy-2,5,5);
}
function invernadero(g,b,W,H,R){
 const P=pen(g),{r,tri}=P,top=H*.35;
 tri(OUT,0,W,2,top+1);tri('#cfe8f0',1,W-1,3,top);for(let i=4;i<W;i+=10)r('#8fb8c8',i,top*.4,1,top*.6);
 r(OUT,1,top,W-2,H-top-1);r('#b8dce8',2,top+1,W-4,H-top-3);
 for(let i=2;i<W;i+=10)r('#e8f4f8',i,top+1,2,H-top-3);for(let j=top+10;j<H;j+=12)r('#e8f4f8',2,j,W-4,1);
 for(let k=0;k<20;k++)r(['#4f9a32','#7cc03a','#e05050'][k%3],4+R()*(W-8),top+6+R()*(H-top-14),3,3);
 r('#d8ecf4',W/2-8,H-26,16,25);r(OUT,W/2,H-26,1,25);
}
function granero(g,b,W,H,R){
 const P=pen(g),{r,tri}=P,top=H*.42;
 wallFill(P,3,top,W-6,H-top-1,'#b8342c',false,R);for(let i=6;i<W-6;i+=5)r('#9a2a24',i,top,1,H-top-2);
 tri(OUT,1,W-1,2,top+2);tri('#8a2a26',3,W-3,4,top);for(let j=8;j<top;j+=4)r('#6a201c',W/2-j*W/top/2+2,j,j*W/top-4,1);
 r('#f4ece0',W/2-14,H-40,28,38);r('#b8342c',W/2-12,H-38,24,34);
 for(let t=0;t<24;t++){r('#f4ece0',W/2-12+t,H-38+t*34/24,2,2);r('#f4ece0',W/2+10-t,H-38+t*34/24,2,2);}
 r('#f4ece0',W/2-8,top+10,16,12);r('#3a2a22',W/2-6,top+12,12,8);
}
function faro(g,b,W,H,R){
 const P=pen(g),{r,tri,ell}=P,cx=W/2,top=H*.2;
 for(let j=0;j<H-top;j++){const w=W*.3+j*.06;r(OUT,cx-w-1,top+j,w*2+2,1);r(((j/18)|0)%2?'#c83a32':'#f4f0e8',cx-w,top+j,w*2,1);r('#00000022',cx+w*.4,top+j,w*.6,1);}
 r(OUT,cx-W*.36,top-4,W*.72,5);r('#3a3a40',cx-W*.34,top-3,W*.68,3);
 r(OUT,cx-W*.24,top-H*.1,W*.48,H*.1);r('#ffe07a',cx-W*.22,top-H*.1+1,W*.44,H*.1-2);r('#fff6c8',cx-W*.1,top-H*.1+2,W*.12,H*.1-4);
 tri(OUT,cx-W*.3,cx+W*.3,top-H*.19,top-H*.1+1);tri('#c83a32',cx-W*.28,cx+W*.28,top-H*.17,top-H*.1);
 door(P,cx-8,H-33,{door:'#4d6f9a',wall:'#f4f0e8'});
}
function cueva(g,b,W,H,R){
 const P=pen(g),{r,ell}=P,cx=W/2,cy=H*.62;
 for(let k=0;k<60;k++){const a=R()*3.14,d=W*.32+R()*W*.16,x=cx+Math.cos(a)*d*-1,y=cy-Math.sin(a)*d*.9;ell(OUT,x,y,9,8);ell(STONE[1],x,y,8,7);ell(STONE[2],x-2,y-2,5,4);}
 ell(OUT,cx,cy,W*.28,H*.36);ell('#141a24',cx,cy,W*.26,H*.34);r('#141a24',cx-W*.26,cy,W*.52,H*.38);
 for(let k=0;k<9;k++){const x=cx-W*.16+k*W*.04,h=8+R()*16;r('#3fd0f0',x,cy+H*.3-h,3,h);r('#bff4ff',x,cy+H*.3-h,1,h*.6);}
 ell('#3fd0f060',cx,cy+H*.2,W*.2,H*.1);
}
function teleferico(g,b,W,H,R){
 const P=pen(g),{r}=P;
 const pyl=(x,y,h)=>{r(OUT,x-4,y,9,h);r('#5a5a64',x-3,y,7,h);for(let j=4;j<h;j+=8){r('#3a3a44',x-3,y+j,7,1);}r(OUT,x-12,y-4,25,5);r('#6a6a74',x-11,y-3,23,3);};
 const x0=W*.12,y0=H*.45,x1=W*.9,y1=H*.08;
 for(let t=0;t<=1;t+=.002){const x=x0+(x1-x0)*t,y=y0+(y1-y0)*t+Math.sin(t*3.14)*6;r('#2a2a30',x,y,1,1);r('#2a2a30',x,y+4,1,1);}
 pyl(x0,y0,H*.55);pyl(x1,y1,H*.4);
 for(const t of [.38,.66]){const x=x0+(x1-x0)*t,y=y0+(y1-y0)*t+Math.sin(t*3.14)*6;r('#2a2a30',x,y,1,8);r(OUT,x-9,y+8,19,16);r('#c83a32',x-8,y+9,17,14);r('#f4f0e8',x-6,y+11,13,5);r('#4a7aaa',x-5,y+12,11,3);}
}
function termas(g,b,W,H,R){
 const P=pen(g),{r,ell}=P;
 for(const [u,v,a,c] of [[.62,.3,.36,.22],[.4,.68,.4,.24]]){const x=W*u,y=H*v;ell(OUT,x,y,W*a,H*c);ell('#d8ccba',x,y,W*a-2,H*c-2);ell('#5fc8e8',x,y,W*a-6,H*c-5);ell('#a8e8f8',x-W*a*.3,y-H*c*.3,W*a*.3,H*c*.25);}
 for(let k=0;k<4;k++){const x=W*.55+k*6;for(let j=0;j<20;j++)r('#ffffff90',x+Math.sin(j*.5+k)*3,H*.25-j*1.2,2,1);}
}
function templete(g,b,W,H,R){
 const P=pen(g),{r,ell,tri}=P,cx=W/2;
 ell(OUT,cx,H*.86,W*.46,H*.1);ell('#d8ccba',cx,H*.86,W*.44,H*.09);
 for(let k=0;k<6;k++){const x=W*.12+k*W*.152;r(OUT,x-1,H*.36,6,H*.48);r('#f4f0e8',x,H*.36,4,H*.48);}
 for(let j=0;j<H*.32;j++){const w=W*.5*(j/(H*.32));r(OUT,cx-w-1,H*.05+j,w*2+2,1);r(j%4?'#e8f0e8':'#b8d8c0',cx-w,H*.05+j,w*2,1);}
 r(OUT,cx-W*.5,H*.36,W,3);r('#f4f0e8',cx-W*.48,H*.37,W*.96,1);ell('#e070a8',cx-W*.3,H*.4,4,3);ell('#4f8a32',cx+W*.32,H*.42,5,3);
}
function pergola(g,b,W,H,R){
 const P=pen(g),{r,ell}=P;
 for(const x of [4,W-8])r('#7a5236',x,H*.3,5,H*.7);r(OUT,0,H*.25,W,5);r('#8a6244',1,H*.25+1,W-2,3);
 for(let k=0;k<Math.max(8,W/4);k++)ell(['#e070a8','#c84a8a','#f8a0c8','#4f8a32'][k%4],R()*W,H*.15+R()*H*.3,4,3);
 r('#7a5236',8,H-14,W-16,4);r('#5a3a26',10,H-10,3,8);r('#5a3a26',W-13,H-10,3,8);
}
function tienda(g,b,W,H,R){
 const P=pen(g),{r,tri}=P;
 tri(OUT,1,W-1,2,H-2);tri('#efe0b8',3,W-3,4,H-3);for(let j=8;j<H-4;j+=6)r('#d8c8a0',W/2-j*W/H/2+3,j,1,1);
 tri('#4a3a2a',W/2-8,W/2+8,H*.45,H-3);r('#8a6a3a',W/2-1,2,2,H-4);
}
function bocamina(g,b,W,H,R){
 const P=pen(g),{r}=P;
 r('#1a1614',8,H*.3,W-16,H*.7);r(OUT,4,H*.18,W-8,8);r('#a8783a',5,H*.18+1,W-10,6);
 for(const x of [4,W-12]){r(OUT,x,H*.2,8,H*.8);r('#a8783a',x+1,H*.2,6,H*.8);r('#7a5228',x+5,H*.2,2,H*.8);}
 r(OUT,W/2-12,H*.06,24,8);r('#c89850',W/2-11,H*.06+1,22,6);
 for(let k=0;k<5;k++)r('#5a4a3a',12+k*((W-24)/5),H-6,4,6);
}
function cascada(g,b,W,H,R){
 const P=pen(g),{r}=P;
 for(let i=0;i<W;i++)for(let j=0;j<H;j+=1){const t=(j+i*3)%9;r(t<2?'#ffffff':t<5?'#8fd8f4':'#4fb0e0',i,j,1,1);}
 for(let k=0;k<20;k++)r('#ffffff',R()*W-2,H-6+R()*6,4,2);
}
function barcos(g,b,W,H,R){
 const P=pen(g),{r,ell}=P,n=Math.max(1,Math.round(W/28));
 for(let k=0;k<n;k++){const x=k*W/n+4,w=W/n-8;ell(OUT,x+w/2,H*.55,w/2+1,H*.32);ell(['#c84a3a','#f4f0e8','#3f7fbf'][k%3],x+w/2,H*.55,w/2,H*.3);ell('#8a5a3a',x+w/2,H*.5,w/2-3,H*.2);}
}
function velero(g,b,W,H,R){
 const P=pen(g),{r,tri}=P,cx=W/2;
 r(OUT,cx-1,2,3,H*.75);r('#6a4a2a',cx,2,1,H*.75);
 tri(OUT,cx+2,cx+W*.42,4,H*.66);tri('#f8f4ea',cx+3,cx+W*.4,6,H*.64);tri(OUT,cx-W*.36,cx-2,10,H*.66);tri('#f0e8d8',cx-W*.34,cx-3,12,H*.64);
 r(OUT,4,H*.7,W-8,H*.2);r('#c83a32',5,H*.71,W-10,H*.12);r('#f4f0e8',5,H*.82,W-10,H*.06);
}
function sombrilla(g,b,W,H,R){
 const P=pen(g),{r,ell}=P,c=R()<.5?['#e64040','#ffffff']:['#2f8fd8','#ffffff'];
 r('#6a4a2a',W/2,H*.3,2,H*.7);for(let k=0;k<8;k++){ell(OUT,W/2,H*.3,W*.46,H*.22);}
 for(let i=-W*.44;i<W*.44;i++){const h=Math.round(H*.2*Math.sqrt(1-(i/(W*.45))**2));r(((i+W)/7|0)%2?c[0]:c[1],W/2+i,H*.3-h,1,h);}
 r(c[0],W*.2,H*.75,W*.5,H*.18);r(c[1],W*.2,H*.79,W*.5,3);
}
function jardin(g,b,W,H,R){
 const P=pen(g),{r,ell}=P;
 for(const [x,y,w,h] of [[W*.05,H*.2,W*.38,H*.6],[W*.57,H*.2,W*.38,H*.6]]){r(OUT,x-1,y-1,w+2,h+2);r('#3f7a2a',x,y,w,h);r('#4f9a32',x+3,y+3,w-6,h-6);
  for(let k=0;k<w*h/30;k++)r(['#e070a8','#ffd45a','#e8506a','#ffffff','#c84a8a'][k%5],x+4+R()*(w-8),y+4+R()*(h-8),2,2);}
}
function estatua(g,b,W,H,R){
 const P=pen(g),{r,ell}=P,cx=W/2;
 r(OUT,cx-W*.35,H*.62,W*.7,H*.38);r(STONE[3],cx-W*.33,H*.63,W*.66,H*.36);r(STONE[2],cx+W*.1,H*.63,W*.2,H*.36);
 ell(OUT,cx,H*.18,6,6);ell('#d8d4cc',cx,H*.18,5,5);r(OUT,cx-6,H*.24,12,H*.38);r('#d8d4cc',cx-5,H*.24,10,H*.38);r('#b8b4ac',cx+1,H*.24,4,H*.38);
}
function setas(g,b,W,H,R){
 const P=pen(g),{r,ell}=P;
 for(let k=0;k<6;k++){const x=6+R()*(W-12),y=H*.4+R()*H*.5,s=4+R()*5;r('#f4ece0',x-1,y,3,s);ell(OUT,x,y,s+1,s*.6+1);ell('#d83a32',x,y,s,s*.6);r('#ffffff',x-s*.4,y-s*.2,2,2);r('#ffffff',x+s*.2,y-s*.3,1,1);}
}
function escenario(g,b,W,H,R){
 const P=pen(g),{r}=P;
 r(OUT,2,H*.55,W-4,H*.4);r('#a87850',3,H*.56,W-6,H*.12);r('#8a6040',3,H*.68,W-6,H*.25);
 for(const x of [4,W-8])r('#6a4a2a',x,H*.18,4,H*.4);
 for(let i=0;i<W;i+=8)r(i%16<8?'#e8506a':'#fff0f6',i,H*.08,8,H*.14);r(OUT,0,H*.22,W,1);
}
function banderines(g,b,W,H,R){
 const P=pen(g),{r}=P,cols=['#e64040','#2f8fd8','#f2b628','#4f9a32','#c84a8a'];
 for(const x of [2,W*.33,W*.66,W-6])r('#6a4a2a',x,H*.1,4,H*.9);
 for(let i=0;i<W;i+=1){const y=H*.12+Math.sin(i/W*Math.PI*3)*4+4;r('#3a2a22',i,y,1,1);if(i%10===0){r(cols[(i/10)%5],i,y+1,6,3);r(cols[(i/10)%5],i+1,y+4,4,2);r(cols[(i/10)%5],i+2,y+6,2,1);}}
}
function columpio(g,b,W,H,R){const {r}=pen(g);r('#6a4a2a',3,H*.1,4,H*.9);r('#6a4a2a',W-7,H*.1,4,H*.9);r(OUT,1,H*.1,W-2,4);r('#8a6244',2,H*.1+1,W-4,2);for(const x of [W*.3,W*.62]){r('#3a3a3a',x,H*.18,1,H*.5);r('#3a3a3a',x+8,H*.18,1,H*.5);r('#c84a3a',x-1,H*.68,11,3);}}
function tobogan(g,b,W,H,R){const {r}=pen(g);r('#8a8a90',4,H*.2,3,H*.8);for(let j=H*.25;j<H;j+=5)r('#8a8a90',4,j,10,1);r('#c84a3a',8,H*.2,W*.5,4);for(let t=0;t<W*.5;t++)r('#e05040',12+t,H*.2+t*H*.7/(W*.5),5,3);}
function tren(g,b,W,H,R){
 const P=pen(g),{r}=P,n=2;
 for(let k=0;k<n;k++){const x=k*W/n+2,w=W/n-4;r(OUT,x-1,1,w+2,H-4);r('#7a3a2a',x,2,w,H-8);r('#c8a060',x,4,w,H*.3);for(let i=x+4;i<x+w-8;i+=12){r(OUT,i,6,9,H*.24);r('#4a7aaa',i+1,7,7,H*.2);}r('#3a2a22',x,H-8,w,3);
  for(const wx of [x+8,x+w-14]){r(OUT,wx,H-6,8,6);r('#3a3a40',wx+1,H-5,6,4);}}
}
const tronco=(g,b,W,H)=>{const {r}=pen(g);r(OUT,2,H*.3,W-4,H*.5);r('#9a7a5a',3,H*.32,W-6,H*.42);r('#c8a880',3,H*.32,W-6,2);r('#7a5a3a',W-8,H*.3,5,H*.5);};
Object.assign(PAINT,{ruinas,menhires,molino,invernadero,granero,faro,cueva,teleferico,termas,templete,pergola,tienda,bocamina,cascada,barcas:barcos,'barco-vela':velero,sombrilla,jardin,estatua,setas,escenario,banderines,columpio,tobogan,tren,tronco});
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
