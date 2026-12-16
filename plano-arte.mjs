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
// Tejado de teja árabe visto en tres cuartos: hileras con canal oscuro y borde iluminado.
function roof(P,x,y,w,h,col,kind='hip',R){
 const {r}=P,dark=shade(col,.62),mid=col,light=shade(col,1.25),hi=shade(col,1.45);
 for(let j=0;j<h;j++){
  const inset=kind==='hip'?Math.round((h-j)*.35):kind==='gable'?0:0;
  const x0=x+inset,w0=w-inset*2;if(w0<=0)continue;
  r(OUT,x0-1,y+j,1,1);r(OUT,x0+w0,y+j,1,1);
  for(let i=0;i<w0;i++){const row=(j+((i>>1)&1))%3;r(row===0?dark:row===1?mid:light,x0+i,y+j);}
  if(j%3===0)for(let i=0;i<w0;i+=3)r(hi,x0+i+((j/3)&1),y+j);
 }
 r(OUT,x+Math.round(h*.35*(kind==='hip')),y-1,w-2*Math.round(h*.35*(kind==='hip')),1);
 r(shade(col,.45),x-1,y+h,w+2,2);r(OUT,x-1,y+h+2,w+2,1);
 if(kind==='gable'){r(shade(col,.5),x,y,2,h);r(shade(col,.5),x+w-2,y,2,h);}
}
function windowAt(P,x,y,c,R,blue='#3f6fa8'){
 const {r}=P;
 r(OUT,x-1,y-1,8,10);r('#e8eef5',x,y,6,8);r(blue,x+1,y+1,4,6);r('#8fc0e8',x+1,y+1,2,2);r('#e8eef5',x+3,y+1,1,6);
 r(c.shutter,x-3,y,2,8);r(c.shutter,x+7,y,2,8);
 if(R()<.6){r('#6a4a32',x-1,y+8,8,2);for(let i=0;i<4;i++)r(['#f07aa0','#ffd45a','#e8506a','#ffffff'][(i+((R()*4)|0))%4],x+i*2-1,y+7,2,1);r('#5d9a3a',x,y+7,6,1);}
}
function door(P,x,y,c,arched=true){
 const {r}=P;
 r(OUT,x-1,y-1,10,15);r(c.door,x,y,8,14);r(shade(c.door,.7),x+3,y+1,1,13);r(shade(c.door,1.25),x+1,y+2,1,10);
 if(arched){r(c.wall,x,y-1,2,1);r(c.wall,x+6,y-1,2,1);r(c.wall,x,y,1,1);r(c.wall,x+7,y,1,1);}
 r('#e8c060',x+5,y+8,1,1);r(shade(c.wall,.75),x-2,y+14,12,2);
}
function wallFill(P,x,y,w,h,col,stone=false,R){
 const {r}=P;r(col,x,y,w,h);
 if(stone){for(let j=0;j<h;j+=4)for(let i=((j/4)&1)*3;i<w;i+=6){r(shade(col,.78),x+i,y+j,6,1);r(shade(col,.78),x+i,y+j,1,4);if(R()<.3)r(shade(col,1.12),x+i+1,y+j+1,4,2);}}
 else for(let n=0;n<w*h/40;n++)r(shade(col,R()<.5?.93:1.05),x+R()*w,y+R()*h,2,1);
 r(OUT,x-1,y,1,h);r(OUT,x+w,y,1,h);r(shade(col,.7),x,y+h-2,w,2);
}
const pal=(b,R)=>({roof:b.tejado||'#c0583a',wall:b.muro||'#ead8b8',door:['#7a4a2c','#4d6f9a','#5b7a3a','#8a3f32'][(R()*4)|0],shutter:['#4f88b8','#5f9a5a','#3f6f9a','#b0703a'][(R()*4)|0]});
function casa(g,b,W,H,R,opt={}){
 const P=pen(g),c=pal(b,R),{r}=P;
 const rh=Math.round(H*(opt.roof??.42)),wy=rh-2,wh=H-wy-1;
 wallFill(P,3,wy,W-6,wh,opt.stone?'#a89a8c':c.wall,opt.stone,R);
 roof(P,2,1,W-4,rh-3,c.roof,opt.kind||(W>120?'hip':R()<.5?'hip':'gable'),R);
 if(R()<.7){const cx=8+((R()*(W-24))|0);r(OUT,cx-1,0,7,rh*.45);r('#c9b8a0',cx,1,5,rh*.4);r('#8d7f70',cx,1,5,2);}
 const floors=Math.max(1,Math.floor((wh-4)/22)),cols=Math.max(1,Math.floor((W-12)/22));
 const doorCol=(R()*cols)|0;
 for(let f=0;f<floors;f++)for(let i=0;i<cols;i++){
  const x=8+i*((W-16)/cols)+((W-16)/cols-7)/2,y=wy+6+f*22;
  if(f===floors-1&&i===doorCol)door(P,x-1,H-17,c,R()<.7);else windowAt(P,x,y,c,R);
 }
 if(floors===1&&cols===1)door(P,W/2-4,H-17,c);
 if(opt.awning){for(let i=4;i<W-4;i+=6){r(i%12<6?opt.awning:'#fff4dc',i,wy+wh-24,6,6);}r(OUT,4,wy+wh-18,W-8,1);}
 if(opt.arches){for(let i=8;i<W-14;i+=18){r(OUT,i-1,H-19,12,18);r('#5a4030',i,H-18,10,17);r(c.wall,i,H-18,2,1);r(c.wall,i+8,H-18,2,1);}}
 r('#00000033',3,H-1,W-6,1);
}
function templo(g,b,W,H,R){
 const P=pen(g),{r,tri}=P,w='#efe6d6',s='#cbbfae';
 tri(OUT,2,W-2,1,Math.round(H*.32));tri(w,4,W-4,3,Math.round(H*.32)-1);r(s,4,Math.round(H*.32)-2,W-8,2);
 P.ell('#cbbfae',W/2,Math.round(H*.2),3,3);
 const top=Math.round(H*.32);r(OUT,3,top,W-6,2);r(w,4,top,W-8,2);
 for(let i=6;i<W-8;i+=Math.max(9,(W-12)/5)){r(OUT,i-1,top+2,7,H-top-8);r(w,i,top+2,5,H-top-8);r(s,i+3,top+2,1,H-top-8);}
 r('#7a5236',W/2-5,H-20,10,14);for(let k=0;k<3;k++)r(k%2?s:w,2+k*2,H-6+k*2,W-4-k*4,2);
}
function torre(g,b,W,H,R,stone=false){
 const P=pen(g),c=pal(b,R),{r,tri}=P;
 const rh=Math.round(H*.22);tri(OUT,0,W,0,rh);tri(c.roof,2,W-2,2,rh-1);
 wallFill(P,3,rh,W-6,H-rh-1,stone?'#a8a094':c.wall,stone,R);
 r(OUT,W/2-5,rh+8,10,12);r(stone?'#3d3838':'#e0b040',W/2-4,rh+9,8,10);r('#6a4a2a',W/2-1,rh+12,2,6);
 if(stone){for(let y=rh+28;y<H-20;y+=14)r('#4a5a6a',W/2-2,y,4,6);door(P,W/2-4,H-16,{door:'#6a4a32',wall:'#a8a094'});}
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
 const pals={leafy:['#1f5a2a','#2f7a2e','#4f9a32','#7cbf3c','#a8d84e'],pine:['#163f2c','#1f5a3a','#2f7a48','#4f9a5a','#7cbf6a'],cherry:['#a04a78','#d06a9a','#f08cb8','#f8b0d0','#ffe0ee'],bush:['#2a5a24','#3f7a2a','#5f9a34','#86bf40','#b0d860']};
 let c=pals[kind]||pals.leafy;
 if(season==='autumn'&&kind!=='pine')c=['#6a3a1a','#a0521e','#d07a28','#f0a040','#f8d070'];
 if(season==='winter'&&kind!=='pine')c=['#5a4a40','#6f5f52','#8a7a6a','#cfd8e0','#ffffff'];
 r('#00000040',cx-S*.7,cy+S*.85,S*1.4,3);
 if(kind==='pine'){
  r('#5a3a26',cx-2,cy+S*.5,4,S*.5);
  for(let k=0;k<4;k++){const y=cy-S+k*S*.42,w=S*(.35+k*.22);P.tri(OUT,cx-w-1,cx+w+1,y-1,y+S*.5+1);P.tri(c[1+(k&1)],cx-w,cx+w,y,y+S*.5);P.tri(c[3],cx-w*.6,cx,y+2,y+S*.4);}
  return;
 }
 r('#5a3a26',cx-2,cy+S*.3,5,S*.6);r('#7a5236',cx-2,cy+S*.3,2,S*.6);
 const blobs=6+((S/6)|0);
 ell(OUT,cx,cy-1,S*.92,S*.82);
 for(let k=0;k<blobs;k++){const a=R()*6.28,d=R()*S*.5;ell(c[1],cx+Math.cos(a)*d,cy+Math.sin(a)*d*.8,S*.38,S*.33);}
 for(let k=0;k<blobs;k++){const a=R()*6.28,d=R()*S*.45;ell(c[2],cx+Math.cos(a)*d-S*.1,cy+Math.sin(a)*d*.7-S*.12,S*.28,S*.24);}
 for(let k=0;k<blobs;k++){const a=R()*6.28,d=R()*S*.3;ell(c[3],cx+Math.cos(a)*d-S*.22,cy+Math.sin(a)*d*.6-S*.28,S*.15,S*.12);}
 for(let k=0;k<blobs*2;k++)r(c[4],cx-S*.6+R()*S,cy-S*.6+R()*S*.6,2,1);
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
 const g=c.getContext('2d'),R=rnd(hashStr(b.id));
 (PAINT[b.tipo]||PAINT.casa)(g,b,W,H,R);
 cache.set(key,c);return c;
}
export const TIPOS_CON_DIBUJO=Object.keys(PAINT);
/** Lienzo nativo de un árbol (radio en casillas). */
export function spriteArbol(kind,rad,seed,season='spring'){
 const r=Math.max(.6,Math.min(3,rad)),key=kind+'/'+r.toFixed(1)+'/'+(seed%7)+'/'+season;
 let c=cache.get(key);if(c)return c;
 const S=Math.round(r*PX)*2+5;
 c=typeof OffscreenCanvas==='function'?new OffscreenCanvas(S,S+4):Object.assign(document.createElement('canvas'),{width:S,height:S+4});
 arbol(c.getContext('2d'),kind,r,rnd(seed*7919+1),season);
 cache.set(key,c);return c;
}
