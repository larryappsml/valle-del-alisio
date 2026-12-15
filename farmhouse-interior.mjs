/** Casa del Alisio: original, integer-grid pixel painting for the player's home. */
const T=32;
export const FARMHOUSE_WAKE=Object.freeze({x:17,y:14});
export const FARMHOUSE_OBJECTS=Object.freeze([
 {id:'farmhouse-bed',kind:'farm-bed',x:15,y:13,action:'sleep',label:'Cama de la finca',solid:true,hitbox:{x:14,y:12,w:3,h:2}},
 {id:'farmhouse-chest',kind:'farm-chest',x:18,y:12,action:'chest',label:'Cofre de casa',solid:true},
 {id:'farmhouse-bench',kind:'farm-workbench',x:24,y:13,action:'craft',label:'Banco de trabajo',solid:true,hitbox:{x:23,y:12,w:3,h:2}},
 {id:'farmhouse-kitchen',kind:'farm-kitchen',x:26,y:12,action:'interior-note',label:'Cocina de la finca',text:'El fogón huele a romero. Hay pan de ayer, limones y una cazuela de barro bien guardada.',solid:true,hitbox:{x:26,y:12,w:2,h:2}},
 {id:'farmhouse-table',kind:'farm-dining',x:24,y:16,action:'interior-note',label:'Mesa de desayuno',text:'Dos tazas a juego. La que tiene un desconchón siempre acaba siendo tu favorita.',solid:true},
 {id:'farmhouse-diary',kind:'farm-diary',x:19,y:13,action:'interior-note',label:'Libreta de la casa',text:'«Abre las ventanas cuando sople el alisio». Debajo hay un dibujo de las montañas y un sitio para tus primeras notas.',solid:true},
 {id:'farmhouse-fern',kind:'farm-fern',x:13,y:14,solid:true},
 {id:'farmhouse-olive',kind:'farm-olive',x:27,y:16,solid:true}
].map(Object.freeze));

const P={shadow:'#35313a',wallEdge:'#856860',wall:'#dfb893',wallHi:'#f5d9ae',plaster:'#efcba1',plasterDark:'#c99b7d',
  woodDark:'#584139',wood:'#965d46',woodMd:'#ac6e51',woodHi:'#d39666',woodGilt:'#ebba7b',
  tealDark:'#3b6260',teal:'#628479',tealLight:'#8f9b7c',ink:'#49373b',paper:'#fff4cb'};
const R=(g,c,x,y,w=1,h=1)=>{g.fillStyle=c;g.fillRect(Math.floor(x),Math.floor(y),w,h);};
const hash=(a,b)=>{let h=Math.imul(a+205,0x45d9f3b)^Math.imul(b+8019,0x119de1f3);h=Math.imul(h^h>>>16,0x45d9f3b);return ((h^h>>>14)>>>0)/4294967296};
function poly(g,c,pts){
 g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)g.lineTo(pts[i][0],pts[i][1]);g.closePath();g.fillStyle=c;g.fill();
}
function oval(g,c,x,y,a,b){
 for(let dy=-b;dy<=b;dy++){const n=Math.floor(a*Math.sqrt(1-dy*dy/(b+.6)**2));R(g,c,x-n,y+dy,2*n+1);}
}
function diamond(g,c,x,y,rx,ry){
 for(let j=0;j<=2*ry;j++){const v=Math.floor(rx*(1-Math.abs(j-ry)/(ry+1)));R(g,c,x-v,y+j-ry,2*v+1);}
}
function beam(g,x,y,w,h,vert=false){
 R(g,P.woodDark,x,y,w,h);R(g,P.wood,x+1,y+1,w-2,h-2);R(g,P.woodHi,x+2,y+2,vert?2:w-4,vert?h-4:2);
 for(let i=0;i<Math.floor((vert?h:w)/11)-1;i++){
   const j=5+i*11,k=3+Math.floor(hash(x+i,y)*Math.max(1,(vert?w:h)-6));
   R(g,'#734d45',x+(vert?k:j),y+(vert?j:k),vert?1:6,vert?6:1);
   if(i%3===0)R(g,'#d58a61',x+(vert?k+1:j+1),y+(vert?j+1:k+1),vert?1:4,vert?4:1);
 }
}
function window(g,x,y,night,rain,flip=false){
 const stone=night?'#a1807a':'#d7a47b',h=55,w=54;
 R(g,'#8e6255',x-4,y+11,w+8,h+7);R(g,stone,x-3,y+10,w+6,h+5);
 for(let j=0;j<15;j++){
   const inset=Math.floor(12*(1-(j/15)**.67));
   R(g,stone,x+inset,y+j,w-2*inset);
 }
 const sky=night?'#526278':rain?'#869f9f':'#a2cacf',light=night?'#73829b':'#c6dbc7';
 for(let j=0;j<49;j++){
   const inset=j<14?Math.floor(10*(1-j/14)):1;
   R(g,j<25?sky:light,x+5+inset,y+5+j,w-10-2*inset);
 }
 for(let i=0;i<40;i++){
  const n=night?3:10;const q=Math.round(n*Math.sin(i/15)+4*Math.cos(i/7));
  R(g,night?'#596976':'#668d7b',x+7+i,y+43-q,1,13+q);
  R(g,night?'#4b5967':'#4e766f',x+7+i,y+49,1,6);
 }
 if(night){oval(g,'#efe0b0',x+38,y+18,5,5);oval(g,sky,x+40,y+16,4,4);for(const [a,b] of [[15,19],[26,15],[31,24],[46,27]])R(g,'#f1deb3',x+a,y+b,1);}
 else if(!rain){oval(g,'#edddb4',x+(flip?38:14),y+23,4,4);for(const [d,z] of [[11,34],[28,22],[36,25]])R(g,'#d5e0c8',x+d,y+z,9,1);}
 if(rain)for(let q=0;q<7;q++){const dx=11+q*5;R(g,'#cbdbcc',x+dx,y+24+(q%3)*7,1,5);}
 R(g,'#835f51',x+4,y+34,w-8,3);R(g,'#835f51',x+26,y+4,3,53);R(g,'#d8a675',x+27,y+4,1,53);
 R(g,'#d9aa81',x-5,y+54,w+10,5);R(g,'#6e544d',x-4,y+59,w+8,3);R(g,'#f1cca1',x-4,y+54,w+8,1);
 // linen curtains, bronze pole, pleated hems
 R(g,P.woodDark,x-7,y+6,w+14,3);R(g,'#d3a56e',x-8,y+5,4,4);R(g,'#d3a56e',x+w+5,y+5,4,4);
 for(const side of [0,1]){
  const X=side?x+w-5:x-5,sg=side?-1:1;
  for(let i=0;i<9;i++){
   const q=38+Math.floor((9-i)*.64);
   R(g,i%3===0?'#ab766d':i%3===1?'#e4b7a3':'#d09a8d',X+sg*i,y+9,1,q);
   if(i<6)R(g,'#edbda7',X+sg*i,y+12,1,16);
  }
  R(g,'#845849',side?X-8:X,y+43,9,2);R(g,'#e1b380',side?X-8:X,y+42,9,1);
 }
 R(g,'#ab7c63',x-7,y+h+9,w+14,2);
}
function wallArt(g,x,y){
 R(g,'#895c53',x-2,y+3,49,32);R(g,P.woodDark,x,y,45,31);R(g,'#c38e67',x+1,y+1,43,29);
 R(g,'#8b624e',x+4,y+4,37,23);R(g,'#d5d4ac',x+5,y+5,35,21);
 R(g,'#9cc0ad',x+6,y+6,33,12);oval(g,'#edc789',x+29,y+11,4,4);
 for(let r=0;r<32;r++){let q=Math.round(4*Math.sin(r/7));R(g,'#66887c',x+7+r,y+18+q,1,6-q);}
 for(let r=0;r<32;r++){let q=Math.round(3*Math.sin(r/5+2));R(g,'#426d6a',x+7+r,y+22+q,1,4-q);}
 R(g,'#e7d0a6',x+9,y+20,7,1);R(g,'#6c6857',x+13,y+18,4,2);R(g,'#f5d6a8',x+2,y+2,39,1);
}
function driedHerbs(g,x,y){
 beam(g,x,y,43,6);
 for(const [a,h,c] of [[7,18,'#8b986f'],[16,24,'#60826f'],[26,19,'#cf986d'],[35,23,'#8b8777']]){
  R(g,'#e1bc90',x+a,y+5,1,6);R(g,'#655347',x+a-1,y+11,3,2);
  for(let i=0;i<h-8;i+=3){R(g,c,x+a-3+(i%2),y+13+i,6-(i>>2),2);R(g,'#65755c',x+a-1,y+14+i,2,2);}
  R(g,'#c79b75',x+a,y+14,1,h-8);
 }
}
function floor(g,l,t,w,h,night){
 const browns=night?['#957664','#a6826a','#ae8b70','#927465','#b28c71']:['#b08765','#bd9370','#c89c72','#ac8166','#cea478'];
 R(g,browns[0],l,t,w,h);
 for(let j=0;j<Math.ceil(h/9);j++){
   const start=-51+(j*17)%47,y=t+j*9;
   let end=start;
   for(let i=0;end<w;i++){
    const len=51+Math.floor(hash(i,j)*33),x=Math.max(l,l+end),r=Math.min(l+w,l+end+len);
    if(x>=r){end+=len;continue}
    const k=Math.floor(hash(i+3,j+29)*browns.length);
    R(g,browns[k],x,y,r-x,Math.min(8,t+h-y));
    if(y+1<t+h)R(g,night?'#be9b78':'#dbad7b',x+1,y+1,Math.max(0,r-x-2),1);
    if(y+5<t+h){R(g,'#805f52',x,y+5,2,1);R(g,'#946d56',x+Math.min(7,r-x-1),y+5,Math.min(13,r-x-3),1);}
    if(r-x>30){R(g,'#e1b88477',x+21,y+3,17,1);if(i%3===j%3){R(g,'#8c695a',x+42,y+5,5,1);R(g,'#9b755e',x+43,y+4,3,1);}}
    end+=len;
   }
 }
 R(g,'#6f55535d',l,t,w,11);R(g,'#6f55532c',l,t+11,w,5);
}
function rug(g,x,y,w,h,runner=false){
 const colors=runner?['#5d655b','#79907d','#e4cfa0','#a4aa86','#564e56']:['#734f59','#ad7569','#e9c498','#c59b80','#6c686e'];
 R(g,'#64514a40',x+3,y+4,w,h);
 R(g,colors[0],x,y,w,h);R(g,colors[2],x+3,y+3,w-6,h-6);R(g,colors[4],x+5,y+5,w-10,h-10);
 R(g,colors[1],x+8,y+8,w-16,h-16);R(g,colors[3],x+11,y+11,w-22,h-22);
 R(g,colors[1],x+14,y+14,w-28,h-28);
 for(let i=4;i<w-3;i+=4){R(g,colors[2],x+i,y-3,1,4);R(g,colors[2],x+i,y+h,1,3);}
 for(let i=14;i<w-10;i+=9){R(g,colors[3],x+i,y+8,4,1);R(g,colors[3],x+i,y+h-9,4,1);}
 const cx=x+(w>>>1),cy=y+(h>>>1),a=runner?9:20,b=runner?12:13;
 diamond(g,colors[0],cx,cy,a,b);diamond(g,colors[2],cx,cy,a-3,b-3);diamond(g,colors[4],cx,cy,a-7,b-6);
 if(!runner)for(const d of [-1,1]){diamond(g,colors[0],cx+d*32,cy,6,6);diamond(g,colors[2],cx+d*32,cy,3,3);}
 for(let u=14;u<w-13;u++)for(let v=13;v<h-12;v++){
  if((u+2*v)%19===0)R(g,'#ffefe01e',x+u,y+v);
 }
}
function stoneBase(g,l,t,r,b){
 R(g,'#36323a',l-5,t-5,r-l+10,b-t+11);R(g,'#604b48',l,t,r-l,b-t+3);R(g,'#8e665c',l+3,t+3,r-l-6,b-t-3);
}
function stairLine(g,c,x,y,u,v){
 const n=Math.max(Math.abs(x-u),Math.abs(y-v),1);
 for(let i=0;i<=n;i++)R(g,c,Math.round(x+(u-x)*i/n),Math.round(y+(v-y)*i/n));
}
function fresco(g,x,y,w,h,kind){
 const dark=kind==='sleep'?'#777385':'#526e6b',middle=kind==='sleep'?'#a6989c':'#8ca48b',lite=kind==='sleep'?'#ccaea1':'#c6c5a0';
 R(g,dark,x,y,w,h);R(g,middle,x+2,y+2,w-4,h-4);
 for(let i=0;i<w-3;i+=19){
  R(g,dark,x+i,y+3,1,h-6);R(g,lite,x+i+1,y+3,1,h-6);
  if(i+15<w){R(g,lite,x+i+5,y+5,9,1);R(g,dark,x+i+14,y+8,1,h-12);}
 }
 R(g,'#715652',x-1,y,w+2,3);R(g,lite,x,y+1,w,1);
 R(g,'#715652',x-1,y+h-2,w+2,3);R(g,'#e1ba91',x,y+h-2,w,1);
}
function checkerFloor(g,x,y,w,h,stone=false,night=false){
 const cols=stone?['#967f73','#a98c77','#b69a82','#d0b596']:night?['#778487','#8a9693','#a6988c','#aca898']:['#7c9090','#9dac9d','#c5ad8f','#cfb996'];
 R(g,'#65575c56',x+2,y+3,w,h);R(g,cols[0],x,y,w,h);
 for(let v=0;v<h-4;v+=11)for(let u=0;u<w-4;u+=13){
  const k=(u/13+v/11)%2, W=Math.min(12,w-u-1),H=Math.min(10,h-v-1);
  R(g,cols[k+1],x+u+1,y+v+1,W,H);R(g,cols[k+2],x+u+2,y+v+1,W-2,1);
  if(!stone&&(v/11+u/13)%3===1&&W>7&&H>7){diamond(g,cols[0],x+u+6,y+v+6,3,2);R(g,cols[3],x+u+6,y+v+6);}
  if(stone&&W>7&&H>7){R(g,cols[0],x+u+3,y+v+6,5,1);R(g,cols[3],x+u+4,y+v+5,3,1);}
 }
 R(g,cols[0],x,y+h-1,w,1);R(g,cols[0],x+w-1,y,1,h);
}
function basinShelf(g,x,y,night){
 beam(g,x,y+18,43,5);
 for(const [a,w,h,c] of [[4,7,10,'#b57663'],[16,6,13,'#728789'],[26,7,8,'#c89b73'],[36,4,12,'#8a8c6e']]){
  R(g,'#6e5754',x+a-1,y+16-h,w+2,h+2);R(g,c,x+a,y+17-h,w,h+1);R(g,'#dac299',x+a,y+17-h,w,1);
  R(g,'#dfba91',x+a+1,y+21-h,1,3);
  if(night)R(g,'#c59b7d',x+a+1,y+23-h,3,1);
 }
 R(g,'#ad8162',x+1,y+18,39,1);
}
function ovalFrame(g,x,y){
 oval(g,'#6c534f',x,y,13,16);oval(g,'#ac815f',x,y-1,12,15);
 oval(g,'#ebc591',x,y-1,10,13);oval(g,'#d7c6a5',x,y-1,8,11);
 oval(g,'#ac9e85',x,y-4,5,5);oval(g,'#947c73',x+1,y-5,4,5);
 for(let j=0;j<7;j++){R(g,'#728c7f',x-3-Math.floor(j*.5),y+j,8+j,1);}
 R(g,'#ddbb93',x-1,y-3,3,4);R(g,'#bf9e85',x+2,y-2,2);
 R(g,'#f1d9a8',x-4,y-8,3,1);
}
function textile(g,x,y,night){
 beam(g,x-4,y-3,56,4);
 R(g,'#745b5d',x,y,48,31);R(g,night?'#a48989':'#cca891',x+1,y+1,46,29);
 R(g,night?'#c5ad9b':'#e9cc9e',x+4,y+4,40,23);R(g,'#977c77',x+5,y+5,1,21);R(g,'#977c77',x+42,y+5,1,21);
 for(let i=0;i<5;i++){
  const mx=x+8+i*8,c=i%2?'#799388':'#af7c7d';
  diamond(g,c,mx,y+13,3,4);diamond(g,'#ddb487',mx,y+13,1,2);
  R(g,c,mx,y+19,1,4);R(g,'#ad897e',mx-1,y+21,3,1);
 }
 for(let i=2;i<48;i+=3)R(g,'#ccab90',x+i,y+31,1,3);
}
function heater(g,x,y,night,rain){
 // Low limestone arch, mantle, recessed embers and deliberately flat apron.
 const c=night?['#6d616c','#9c8480','#b89c88','#cbb19a']:['#7c6b68','#a9907f','#c4a78c','#e3c2a0'];
 const w=68,h=70;
 R(g,'#67545a40',x-5,y+2,w+10,h);
 R(g,c[0],x+10,y,w-20,h+4);R(g,c[1],x+12,y+1,w-24,h+2);
 R(g,c[0],x,y+27,w,h-26);R(g,c[1],x+1,y+27,w-2,h-27);
 for(let v=2;v<h;v+=7){
  const from=v<27?11:2,limit=v<27?w-11:w-2,off=(v%3)*3;
  for(let u=from-off;u<limit;u+=14){
   let a=Math.max(from,u),b=Math.min(limit,u+13);
   if(a>=b)continue;
   R(g,(u+v)%2?c[2]:c[1],x+a,y+v,b-a,6);R(g,c[3],x+a+1,y+v,b-a-2);
   if(b-a>7)R(g,c[0],x+a+4,y+v+4,2);
  }
 }
 beam(g,x-3,y+28,w+6,6);
 R(g,'#ac8575',x+13,y+40,w-26,h-40);
 for(let v=0;v<=15;v++){
  const a=v<8?Math.floor(9*(1-v/8)):0;
  R(g,v<3?'#8a7169':'#493e49',x+14+a,y+39+v,w-28-2*a);
 }
 R(g,'#433743',x+14,y+53,w-28,h-52);
 R(g,'#987e70',x+7,y+65,w-14,6);R(g,'#d4b292',x+8,y+65,w-16,2);
 for(const [a,z] of [[16,58],[27,59],[36,57],[43,61]]){
  R(g,'#715252',x+a,y+z,9,2);R(g,'#a77358',x+a+2,y+z,5,1);
 }
 if(night||rain){
  oval(g,'#de9e6637',x+(w>>1),y+61,24,16);
  R(g,'#dc9f63',x+20,y+59,27,4);R(g,'#efbd76',x+25,y+58,16,3);
  for(const [a,h] of [[23,8],[30,12],[36,9],[42,6]]){
   R(g,'#dd9167',x+a,y+58-h,3,h+3);R(g,'#f6cf83',x+a+1,y+61-h,1,h-2);
  }
  R(g,'#ffdea3',x+29,y+57,10);R(g,'#f6bf7d',x+26,y+43,1);R(g,'#df9f70',x+39,y+49,1);
 }else{
  R(g,'#ae7757',x+21,y+60,21,2);R(g,'#d59b6d',x+25,y+59,8);
  R(g,'#b48059',x+36,y+58,4,2);R(g,'#e8af78',x+31,y+60,7,1);
 }
 // Mantel relics: clock, little candle and folded family letter.
 oval(g,'#684d50',x+33,y+18,9,10);oval(g,'#b78b65',x+33,y+18,8,9);
 oval(g,'#ebcea0',x+33,y+17,6,6);R(g,'#8b7364',x+33,y+14,1,4);R(g,'#8b7364',x+33,y+17,3);R(g,'#745a52',x+27,y+26,12,3);
 R(g,'#94745e',x+10,y+22,6,6);R(g,'#ead3aa',x+11,y+22,4,5);
 if(night){R(g,'#ebae72',x+12,y+18,2,4);R(g,'#f7d892',x+12,y+20,1,2);}
 R(g,'#93755f',x+51,y+23,9,4);R(g,'#ead2a9',x+51,y+22,8,4);R(g,'#b28672',x+52,y+23,4);
}
function boots(g,x,y){
 for(let d=0;d<2;d++){
  const a=x+d*8,b=y+(d%2);
  R(g,'#5f4b51',a,b,4,7);R(g,'#5f4b51',a-2,b+6,6,3);R(g,'#966f61',a,b+1,3,6);R(g,'#c89b78',a,b+1,3);R(g,'#ac856b',a-1,b+6,4,1);
 }
}
function workMat(g,x,y){
 const w=85,h=39;
 R(g,'#65505044',x+2,y+3,w,h);R(g,'#788374',x,y,w,h);R(g,'#bdaf89',x+2,y+2,w-4,h-4);
 R(g,'#879184',x+5,y+5,w-10,h-10);
 for(let j=0;j<5;j++)for(let i=0;i<14;i++){
   const Y=y+7+j*5,X=x+9+i*5;
   R(g,'#a1a198',X+(j%2),Y,3,1);R(g,'#68796e',X,Y+2,3,1);
 }
 for(let i=4;i<w-3;i+=5){R(g,'#bfaa8a',x+i,y-2,2,2);R(g,'#bfaa8a',x+i,y+h,2,2);}
}
function artGround(g,{night=false,rain=false}={}){
 const l=13*T,r=28*T,wall=9*T,f=12*T,b=19*T,w=r-l;
 stoneBase(g,l-10,wall-7,r+10,b+3);
 R(g,night?'#ac8c88':'#e1b695',l,wall,w,f-wall);
 R(g,night?'#b99b94':'#f1cfa7',l,wall+11,w,49);
 // The sleeping alcove is limewashed a dusty rose, the cooking wall a soft green.
 R(g,night?'#aa898d':'#e3b4a1',l,wall+10,151,53);
 R(g,night?'#95a298':'#d6ccad',r-123,wall+10,123,53);
 for(let j=0;j<6;j++)for(let i=0;i<40;i++){
  const u=l+8+i*12+(j%2)*2,v=wall+18+j*8+Math.floor(hash(i,j)*4);
  if(u>=r-4||v>=f-18)continue;
  if(hash(i+13,j+8)>.44)R(g,night?'#d4ab894c':'#f6dfb57f',u,v,3+Math.floor(hash(i+22,j)*6),1);
  if(hash(i+3,j+6)>.64)R(g,night?'#7863655a':'#af81655a',u+2,v+3,2,1);
 }
 fresco(g,l,f-32,152,30,'sleep');fresco(g,l+152,f-32,w-152,30,'main');
 beam(g,l-8,wall-6,w+16,12);
 beam(g,l-9,wall+5,10,b-wall-5,true);beam(g,r-1,wall+5,10,b-wall-5,true);
 beam(g,l+150,wall+3,5,60,true);
 floor(g,l,f,w,b-f,night);
 R(g,'#8e625020',l,f,150,87);
 R(g,'#69524951',l,f,7,b-f);R(g,'#63494848',r-7,f,7,b-f);
 window(g,l+40,wall+17,night,rain);
 textile(g,l+107,wall+26,night);
 window(g,r-113,wall+16,night,rain,true);
 driedHerbs(g,r-50,wall+24);basinShelf(g,r-47,wall+53,night);
 ovalFrame(g,l+181,wall+28);
 wallArt(g,l+296,wall+19);
 // Linen apron hung beside the family portrait, a second coat closer to the door.
 beam(g,l+154,wall+45,35,6);
 for(let i=0;i<3;i++){R(g,'#5d443c',l+159+i*10,wall+50,2,5);R(g,'#dca671',l+159+i*10,wall+50,2,2);}
 R(g,'#6f7d83',l+165,wall+56,13,14);R(g,'#b2bbb0',l+166,wall+57,5,11);R(g,'#4e6d70',l+171,wall+68,9,2);
 // Each room is defined by a different floor material, not walls on the playable area.
 checkerFloor(g,r-77,f+1,75,85,false,night);
 workMat(g,r-165,f+7);
 checkerFloor(g,l+202,f+3,100,29,true,night);
 heater(g,l+218,wall+28,night,rain);
 rug(g,l+167,f+93,138,66);
 rug(g,l+113,f+51,50,59,true);
 rug(g,r-169,f+119,127,54,true);
 boots(g,l+105,f+65);
 // The original doorway stays exactly at (20,18). Inlaid mat shows the central route.
 const end=20*T;
 beam(g,l-7,b-7,end-l-1,13);beam(g,end+34,b-7,r-end-26,13);
 R(g,'#9b795e',end-4,b-6,40,9);R(g,'#d8a876',end-1,b-5,34,2);R(g,'#805e53',end,b+2,32,1);
 R(g,'#ac8d65',end-6,b-27,45,19);R(g,'#716960',end-4,b-25,41,15);
 for(let i=1;i<40;i+=4){R(g,'#bb9d76',end-4+i,b-24,1,13);R(g,'#ddba83',end-4+i,b-27,1,3);}
 diamond(g,'#e5bf8c',end+16,b-18,8,4);diamond(g,'#876a62',end+16,b-18,4,2);
 // Glazed stoop marks at each corner and a neatly paired low basket by the threshold.
 for(const x of [end-13,end+40]){R(g,'#7c7c75',x,b-14,5,6);R(g,'#bdba9d',x,b-14,5,1);}
 boots(g,end-33,b-23);
 if(!night&&!rain){
  const y=f+2;
  poly(g,'#ffebb637',[[l+60,y],[l+103,y],[l+189,y+93],[l+130,y+93]]);
  poly(g,'#fff6bb20',[[l+75,y],[l+85,y],[l+171,y+94],[l+156,y+94]]);
  poly(g,'#ffedac2b',[[r-106,y],[r-66,y],[r-139,y+108],[r-192,y+108]]);
  poly(g,'#ffec9e24',[[r-91,y],[r-84,y],[r-163,y+104],[r-178,y+103]]);
 }else{
  oval(g,night?'#7667811c':'#77879615',l+217,f+53,118,45);
  oval(g,'#f0a16316',l+251,f+20,56,22);
 }
}

const CACHE=new Map(),X0=13*T-23,Y0=9*T-17,W0=15*T+46,H0=10*T+30;
function drawingSurface(g){
 if(typeof OffscreenCanvas!=='undefined')return new OffscreenCanvas(W0,H0);
 if(g.canvas?.ownerDocument){const c=g.canvas.ownerDocument.createElement('canvas');c.width=W0;c.height=H0;return c;}
 return null;
}
export function drawFarmhouseInterior(g,{minute=480,rain=false}={}){
 const night=minute>=1130||minute<360,token=night?'night':rain?'rain':'sun';
 if(!CACHE.has(token)){
   const canvas=drawingSurface(g);
   if(!canvas){g.save();artGround(g,{night,rain});g.restore();return true;}
   const q=canvas.getContext('2d');q.translate(-X0,-Y0);artGround(q,{night,rain});CACHE.set(token,canvas);
 }
 g.drawImage(CACHE.get(token),X0,Y0);return true;
}
function plant(g,x,y,tall=false){
 oval(g,'#5d494849',x,y+11,tall?19:14,5);
 const air=tall?41:27;
 const cols=tall?['#54736a','#648b78','#88a177','#afac79']:['#496d61','#658c69','#88a476','#afa775'];
 R(g,'#674d47',x-11,y-1,22,12);R(g,'#925748',x-9,y,18,11);
 R(g,'#cc895e',x-8,y+1,14,9);R(g,'#e5a56d',x-6,y+3,4,6);
 R(g,'#bb785b',x-12,y-3,24,5);R(g,'#eed0a2',x-10,y-2,20,1);
 R(g,'#6e594b',x-8,y-4,17,2);
 for(let i=0;i<5;i++){
  const sign=i%2?-1:1,yy=y-air+i*6,dx=(i===0?2:8+i*2)*sign;
  for(let j=0;j<air-i*6;j++){const v=j/(air-i*6);R(g,'#637454',x+Math.round(dx*(1-v)),yy+j,1+(i%2),1);}
  for(let d=0;d<6;d++){
   const v=d*sign,q=yy+Math.floor((d-1)*(d-1)*.31)-3;
   oval(g,cols[0],x+dx+v,q,3,2);R(g,cols[1+(d%3)],x+dx+v-1,q,3,1);
  }
  if(tall){R(g,'#62656a',x+dx-1,yy+4,3,3);R(g,'#9b8e79',x+dx-1,yy+4,1,1);}
 }
}
function lantern(g,x,y,on=false){
 if(on){oval(g,'#e9b46b30',x+5,y+6,21,17);oval(g,'#ffb96a31',x+5,y+6,14,10);}
 R(g,'#4e413d',x+3,y-3,5,4);R(g,'#d7a663',x+4,y-2,3,2);
 R(g,'#5e4d44',x,y+1,11,12);R(g,'#9b7856',x+1,y+2,9,10);
 R(g,on?'#ffc579':'#b8b994',x+3,y+4,5,6);R(g,on?'#fff5b0':'#e5d7ac',x+5,y+5,2,4);
 R(g,'#614b3f',x+5,y+2,1,10);R(g,'#8e6e52',x-1,y+12,13,2);
}
function cup(g,x,y,c='#b6baa0'){
 R(g,'#6e5a52',x+4,y+1,3,4);R(g,c,x+4,y+2,2,2);
 R(g,'#665048',x,y,5,5);R(g,c,x+1,y+1,4,3);R(g,'#e8c999',x+1,y+4,3);
}
function bed(g,x,y,o){
 const bx=x-14,by=y-34,w=67,h=63;
 oval(g,'#64464f66',x+18,y+28,41,9);
 beam(g,bx-3,by+3,6,37,true);beam(g,bx+w-3,by+3,6,37,true);
 R(g,'#6b4d46',bx+2,by+1,w-4,25);R(g,'#a46b53',bx+4,by+3,w-8,20);
 R(g,'#d5986c',bx+5,by+3,w-10,3);R(g,'#cc8a5f',bx+7,by+9,w-14,1);
 for(let i=7;i<w-7;i+=8){R(g,'#895649',bx+i,by+8,1,14);R(g,'#ba7856',bx+i+1,by+8,1,11);}
 R(g,'#e5b582',bx-3,by+2,6,3);R(g,'#e5b582',bx+w-3,by+2,6,3);
 R(g,'#574443',bx,by+17,w,h-8);R(g,'#a47660',bx+2,by+18,w-4,h-11);
 R(g,'#d4b298',bx+5,by+21,w-10,h-14);R(g,'#b09885',bx+6,by+31,w-12,h-21);
 R(g,'#91655b',bx+5,by+h+2,w-10,5);R(g,'#c38f73',bx+5,by+h+2,w-10,2);
 for(const d of [0,1]){
  const X=bx+7+d*27;
  R(g,'#b49c87',X+1,by+19,24,17);R(g,'#fff0c7',X,by+18,24,14);
  R(g,'#eedac1',X+2,by+30,20,3);R(g,'#fff7db',X+4,by+20,16,2);
  R(g,'#dcc5b1',X+1,by+23,2,6);R(g,'#e4cbb2',X+20,by+23,3,7);
 }
 const quilts=[
  ['#8c696d','#bd8b83','#e5bca4'],['#687771','#8f9b86','#d0cb9e'],
  ['#8e7667','#c29271','#eed1a3'],['#8d7a86','#aa96a2','#dfb9a2'],
  ['#687b86','#88a2a3','#e6ce9c'],['#9b6760','#cf8870','#edc99b']
 ];
 R(g,'#895a62',bx+4,by+34,w-8,34);
 for(let j=0;j<3;j++)for(let i=0;i<5;i++){
  const X=bx+5+i*11,Y=by+35+j*10,[ed,bd,hi]=quilts[(i+j*3+(i%2)*2)%quilts.length];
  R(g,ed,X,Y,11,10);R(g,bd,X+1,Y+1,10,9);R(g,hi,X+1,Y+1,9,1);
  if((i+j)%3===0){diamond(g,ed,X+5,Y+5,3,2);R(g,hi,X+5,Y+5);}
  else if((i+j)%3===1){R(g,hi,X+4,Y+3,3,3);R(g,ed,X+5,Y+2);R(g,ed,X+5,Y+6);}
  else {R(g,hi,X+3,Y+6,5,1);R(g,hi,X+5,Y+3,1,4);}
 }
 // Folded indigo coverlet over the foot; every seam gets its own stitched edge.
 R(g,'#695566',bx+5,by+57,w-10,10);R(g,'#7c8294',bx+6,by+57,w-12,7);
 R(g,'#9b9ba0',bx+6,by+57,w-12,1);R(g,'#ae9298',bx+9,by+60,w-18,1);
 for(let i=0;i<53;i+=4){R(g,'#cab6a0',bx+7+i,by+63,1,3);R(g,'#e1ba9a',bx+7+i,by+58,1);}
 R(g,'#c7a6a0',bx+9,by+58,1,5);R(g,'#c7a6a0',bx+w-10,by+58,1,5);
 beam(g,bx-4,by+63,w+8,9);R(g,'#8a5e54',bx+4,by+72,7,5);R(g,'#8a5e54',bx+w-10,by+72,7,5);
 // Little bedside cupboard, lamp and the edge of a folded scarf.
 beam(g,bx-29,by+29,20,21,true);R(g,'#dba36d',bx-29,by+28,20,3);
 R(g,'#634b43',bx-27,by+38,16,8);R(g,'#b87a57',bx-26,by+39,14,6);
 R(g,'#e5b97f',bx-21,by+41,4,2);
 lantern(g,bx-24,by+14,(o.minute??480)>=1100||(o.minute??480)<390);
 R(g,'#916469',bx-18,by+25,7,3);R(g,'#ddc1a0',bx-18,by+25,7,1);
 R(g,'#7b695e',bx-26,by+33,2,3);R(g,'#bb987b',bx-25,by+35,2);
}
function chest(g,x,y){
 const a=x-2,b=y+1,w=39,h=25;
 oval(g,'#60474b65',x+16,y+25,24,7);
 R(g,'#524951',a+3,b,w-6,h);R(g,'#524951',a,b+5,w,h-3);
 R(g,'#7d7a76',a+2,b+6,w-4,h-9);R(g,'#929e8f',a+4,b+3,w-8,10);
 R(g,'#a8b7a3',a+5,b+4,w-10,2);R(g,'#6a665f',a+2,b+13,w-4,2);
 R(g,'#839c94',a+5,b+16,w-10,5);R(g,'#756159',a+2,b+22,w-4,4);
 R(g,'#d4ab7f',a+4,b+11,w-8,1);R(g,'#9b8071',a+11,b+19,17,1);
 for(const i of [6,w-9]){
  R(g,'#917466',a+i,b+3,3,h-2);R(g,'#d6a874',a+i,b+5,1,h-5);R(g,'#edc78d',a+i+1,b+17,1,2);
  R(g,'#6e655f',a+i-1,b+21,3,1);R(g,'#d9b786',a+i,b+7,2,1);
 }
 R(g,'#76564a',a+16,b+11,8,7);R(g,'#dfad69',a+17,b+12,6,5);
 R(g,'#725244',a+19,b+13,2,2);
 R(g,'#d9c199',a+23,b+7,7,3);R(g,'#a48974',a+24,b+8,4,1);
 R(g,'#ba9b81',a+6,b+23,4,1);R(g,'#d6aa7c',a+27,b+23,4,1);
}
function workbench(g,x,y){
 const a=x-25,b=y-23,w=77,h=49;
 oval(g,'#58434b67',x+12,y+25,43,9);
 // Pegboard and hand-forged tools, partly under the window.
 R(g,'#6c534b',a+5,b-11,w-10,26);R(g,'#a67b61',a+7,b-9,w-14,23);
 R(g,'#d2a27b',a+8,b-8,w-16,2);
 for(let i=0;i<12;i++)for(let j=0;j<4;j++)R(g,'#78594f',a+11+i*5,b-5+j*4);
 for(const [u,v,c] of [[15,-6,'#739392'],[25,-3,'#9faaa3'],[39,-8,'#877b75'],[53,-5,'#889d9c']]){
  R(g,'#624742',a+u,b+v,6,4);R(g,c,a+u+1,b+v+1,4,2);
  R(g,'#634e46',a+u+2,b+v+4,2,10);R(g,'#de9d6f',a+u+2,b+v+7,1,6);
 }
 beam(g,a+5,b+21,8,h-22,true);beam(g,a+w-13,b+21,8,h-22,true);
 beam(g,a+11,b+34,w-22,7);
 R(g,'#624844',a,b+12,w,16);R(g,'#ac7655',a+2,b+13,w-4,13);R(g,'#d39b69',a+2,b+14,w-4,3);
 R(g,'#ebba81',a+4,b+17,w-8,4);R(g,'#a16a55',a+3,b+24,w-6,3);
 beam(g,a+7,b+26,w-14,7);
 R(g,'#79867b',a+35,b+29,20,10);R(g,'#576969',a+37,b+35,16,2);R(g,'#a8ac90',a+41,b+32,9);
 R(g,'#bb966c',a+18,b+34,8,3);R(g,'#dab78d',a+20,b+34,4,1);
 R(g,'#745953',a+62,b+35,8,6);R(g,'#a78370',a+63,b+35,6,4);R(g,'#c0a184',a+63,b+35,5,1);
 // Vise, wood shavings, folded blueprint, awl, hammer and twine.
 R(g,'#73524c',a+2,b+17,13,9);R(g,'#7d9290',a+3,b+16,11,6);R(g,'#c1c6a2',a+4,b+17,9,1);
 R(g,'#69827e',a-5,b+23,12,2);R(g,'#bfac92',a-6,b+22,3,4);
 R(g,'#f3d9aa',a+36,b+15,14,7);R(g,'#8fa6a1',a+39,b+17,7,1);R(g,'#8fa6a1',a+41,b+18,1,2);
 R(g,'#676b67',a+54,b+17,7,3);R(g,'#935940',a+58,b+19,10,2);
 R(g,'#716154',a+23,b+20,10,1);R(g,'#52716a',a+21,b+19,4,3);
 for(const [u,v] of [[16,23],[30,22],[27,16],[68,21],[70,23]])R(g,'#f0c58e',a+u,b+v,2,1);
 R(g,'#667d79',a+58,b+1,7,3);R(g,'#d8bd8d',a+61,b+3,2,9);R(g,'#ece0ba',a+58,b+1,3,1);
 R(g,'#e0cba0',a+55,b+5,6,7);R(g,'#946d5a',a+56,b+7,3,1);R(g,'#ae8980',a+56,b+9,4,1);
 oval(g,'#9c7d61',a+70,b+16,4,3);R(g,'#edc486',a+69,b+14,3,2);
}
function kitchen(g,x,y,o){
 const a=x-3,b=y-10,w=63,h=52;
 oval(g,'#5c4a4b70',x+27,y+37,30,7);
 // Tiled counter with sink, enamel stove and open shelves.
 R(g,'#5d534f',a,b+1,w,18);R(g,'#adc0aa',a+2,b+2,w-4,16);
 for(let i=0;i<11;i++)for(let j=0;j<3;j++){R(g,(i+j)%2?'#e7d4aa':'#d7c6a6',a+3+i*5,b+3+j*5,4,4);R(g,'#8caaa0',a+4+i*5,b+4+j*5);}
 R(g,'#645148',a,b+15,w,h-15);R(g,'#9f795d',a+2,b+17,w-4,h-20);
 R(g,'#827e73',a+28,b+26,32,20);R(g,'#576064',a+30,b+29,27,15);
 R(g,'#767a78',a+32,b+31,23,11);R(g,'#d19c73',a+37,b+34,8,5);R(g,'#e4ba89',a+38,b+35,6,3);
 R(g,'#818679',a+30,b+44,27,2);
 R(g,'#a1846e',a+4,b+27,20,18);R(g,'#71867b',a+6,b+29,16,14);R(g,'#879b88',a+7,b+30,14,1);
 for(const u of [8,12,16,20])R(g,'#9ca790',a+u,b+32,1,8);
 R(g,'#e0b07d',a+15,b+32,4,2);
 R(g,'#665b53',a-1,b+16,w+2,12);R(g,'#e5d4ac',a+1,b+17,w-2,8);
 R(g,'#a6aa92',a+1,b+25,w-2,2);
 // Farmhouse sink, brass spout, pans, kettle and ripe lemons.
 R(g,'#6d8584',a+6,b+17,14,7);R(g,'#91a7a4',a+8,b+18,11,5);R(g,'#557273',a+9,b+20,8,2);
 R(g,'#b58758',a+10,b+11,3,9);R(g,'#ddba79',a+11,b+11,5,2);R(g,'#bb9e68',a+15,b+12,2,3);
 R(g,'#7e7b6f',a+32,b+17,26,8);
 for(const [u,z] of [[35,19],[45,19],[37,23],[48,23]])R(g,'#566263',a+u,b+z,6);
 R(g,'#745955',a+41,b+13,11,8);R(g,'#cc9271',a+42,b+14,9,6);
 R(g,'#e7b689',a+43,b+15,7,1);R(g,'#835d56',a+43,b+12,7,2);
 R(g,'#9a6762',a+50,b+16,4,2);
 R(g,'#92694e',a+22,b+22,8,3);R(g,'#f0c477',a+23,b+20,3,2);R(g,'#deb360',a+26,b+20,3,2);
 R(g,'#6a625c',a+53,b+4,2,9);R(g,'#deab7f',a+51,b+4,5,2);R(g,'#876860',a+47,b+8,5,3);
 R(g,'#d4c492',a+3,b+35,8,9);R(g,'#a39c83',a+5,b+36,2,7);R(g,'#a39c83',a+8,b+36,1,6);
 if((o.minute??480)>=600&&(o.minute??480)<1000){R(g,'#e4e6c77e',a+45,b+7,2,5);R(g,'#e4e6c75b',a+46,b+3,2,4);}
}
function dining(g,x,y){
 const a=x-18,b=y-11,w=62;
 oval(g,'#67504759',x+12,y+25,34,8);
 // Two chairs, linen, a breakfast for two and an olivewood top.
 for(const i of [a-4,a+w-3]){
  R(g,'#705249',i,b+14,10,23);R(g,'#9f7657',i+1,b+14,8,18);R(g,'#c2966b',i+2,b+16,5,11);
  R(g,'#928674',i+2,b+22,5,2);
  R(g,'#684d46',i+1,b+33,2,5);R(g,'#684d46',i+7,b+33,2,5);
 }
 beam(g,a+7,b+22,6,16,true);beam(g,a+w-13,b+22,6,16,true);
 oval(g,'#78584f',a+31,b+17,31,13);oval(g,'#c69368',a+31,b+14,30,12);
 oval(g,'#dab180',a+29,b+13,28,10);R(g,'#e8c395',a+19,b+6,24,1);
 R(g,'#b78d69',a+10,b+10,9,1);R(g,'#b78d69',a+39,b+12,13,1);R(g,'#bc9774',a+19,b+20,13,1);
 R(g,'#e9d8b2',a+23,b+7,14,18);R(g,'#a47772',a+24,b+7,1,18);R(g,'#a47772',a+35,b+7,1,18);
 for(let i=0;i<4;i++){R(g,'#c8a47a',a+26+i*2,b+8+i*3,2,1);}
 oval(g,'#c2af9c',a+14,b+14,8,4);oval(g,'#f7e3ba',a+14,b+13,6,3);
 R(g,'#a5795b',a+11,b+12,7,3);R(g,'#e5bc7b',a+12,b+12,4,1);
 cup(g,a+42,b+8,'#a8b7aa');cup(g,a+47,b+17,'#b3c5a5');
 R(g,'#725f4f',a+30,b+11,5,5);R(g,'#87987f',a+31,b+9,3,6);R(g,'#ca9677',a+31,b+8,3,2);
 R(g,'#8d5f64',a+30,b+6,5,2);R(g,'#d8a38e',a+31,b+6,2,1);
}
function diary(g,x,y,o){
 const a=x-2,b=y-10,w=30;
 oval(g,'#69554e59',x+14,y+23,20,6);
 beam(g,a+2,b+17,5,16,true);beam(g,a+w-7,b+17,5,16,true);
 R(g,'#694d46',a,b+11,w,13);R(g,'#be8a62',a+1,b+12,w-2,9);R(g,'#d6a77a',a+2,b+12,w-4,1);
 R(g,'#824b52',a+4,b+13,13,7);R(g,'#f2d8aa',a+5,b+13,11,5);R(g,'#ac896c',a+10,b+13,1,5);
 R(g,'#7b8d85',a+17,b+13,4,6);R(g,'#c2a987',a+18,b+14,3,3);R(g,'#d9c3a0',a+18,b+14,2,1);
 R(g,'#93a691',a+8,b+22,12,2);R(g,'#dcc391',a+8,b+22,11,1);
 R(g,'#8d8775',a+6,b+14,3);R(g,'#8d8775',a+12,b+15,3);
 lantern(g,a+21,b-2,(o.minute??480)>=1100||(o.minute??480)<390);
}
const renderers={
 'farm-bed':bed,'farm-chest':chest,'farm-workbench':workbench,'farm-kitchen':kitchen,
 'farm-dining':dining,'farm-diary':diary,
 'farm-fern':(g,x,y)=>plant(g,x+14,y+11),'farm-olive':(g,x,y)=>plant(g,x+13,y+15,true)
};
export function drawFarmhouseObject(g,kind,x,y,options={}){
 if(!Object.hasOwn(renderers,kind))return false;
 g.save();renderers[kind](g,Math.floor(x),Math.floor(y),options);g.restore();return true;
}
