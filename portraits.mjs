/** Original portrait illustrations for the residents of Valle del Alisio.
 * Integer scanlines produce deliberately clustered pixels, not filtered sprites.
 */
export const PORTRAIT_W=64, PORTRAIT_H=64;
const locals={
 // light, mid, blush/half-tone, deep shade, outline; then cloth and hair ramps
 vera:{skin:['#ffd4ae','#ebad8d','#d78979','#a86160','#73444f'],hair:['#a57683','#785966','#583f55','#3a2f42'],cloth:['#d99cae','#b77990','#8d596f','#654455'],scene:['#375f54','#60876b','#eada9f'],eye:'#594d40',pin:'#e2b478',head:'bun',look:'smile',neck:'scarf',w:0,dx:1},
 nil:{skin:['#edb68d','#ca8b6e','#ab6960','#7e4c4a','#5a3d43'],hair:['#ac8681','#785f68','#554750','#3b3442'],cloth:['#bb9b9c','#927680','#6d6171','#4b4d60'],scene:['#325d67','#58828b','#ddc9a0'],eye:'#3f5961',pin:'#efd291',head:'flat',look:'slant',neck:'ribbing',w:3,dx:-1},
 maia:{skin:['#ffd0a6','#e2a083','#c18273','#96565c','#663f4d'],hair:['#ce9572','#a86550','#784747','#513741'],cloth:['#a4ced0','#6da0a8','#537d8b','#385668'],scene:['#5d4858','#946968','#f1c09a'],eye:'#496568',pin:'#eab085',head:'braid',look:'firm',neck:'smith',w:-2,dx:1},
 elio:{skin:['#fbc097','#d09376','#b77467','#865356','#593e4b'],hair:['#aca391','#7f6d63','#5b5050','#3d363c'],cloth:['#c9a783','#a17e68','#7b5b59','#5b474b'],scene:['#49574a','#778063','#efdda5'],eye:'#3f5855',pin:'#a6c59c',head:'book',look:'quiet',neck:'lapel',w:-2,dx:0},
 alba:{skin:['#fbd0a7','#e8a47f','#cd856e','#9f5d58','#704349'],hair:['#9c7d68','#6f5553','#534246','#372f3c'],cloth:['#c7ad79','#aa8964','#83664f','#634f47'],scene:['#496848','#799461','#f9d496'],eye:'#4b5541',pin:'#94ad7d',head:'garden',look:'smile',neck:'strap',w:3,dx:-1},
 bruna:{skin:['#fcca99','#dda07c','#c17b6e','#915659','#65434d'],hair:['#c89374','#a76752','#75494c','#503846'],cloth:['#acd0c6','#789ea5','#5f7c88','#485b6d'],scene:['#635b43','#93915e','#f4d68e'],eye:'#685e37',pin:'#eec785',head:'bees',look:'quiet',neck:'scarf',w:1,dx:0},
 simon:{skin:['#f5c69e','#d69c7b','#b87768','#895756','#62444b'],hair:['#c6af95','#a18b7e','#766364','#544c54'],cloth:['#cbd09a','#9ba775','#72875f','#536549'],scene:['#345d65','#57848a','#ead3a3'],eye:'#466063',pin:'#f1ca8c',head:'sea',look:'slant',neck:'mariner',w:2,dx:-1},
 dario:{skin:['#f8c298','#d29372','#b77863','#8a5654','#623f48'],hair:['#a58169','#795849','#553e44','#3b303b'],cloth:['#d2a285','#aa7780','#805d6f','#5b495f'],scene:['#635147','#a17d57','#edcb8c'],eye:'#655246',pin:'#ffd899',head:'craft',look:'firm',neck:'smith',w:4,dx:0},
 irene:{skin:['#ffd3ab','#eeae91','#d18579','#a26067','#754950'],hair:['#c88c72','#a56854','#764b4b','#4c3643'],cloth:['#b8d3c7','#819eab','#617c8d','#455b70'],scene:['#63515c','#a57972','#f3d09a'],eye:'#574954',pin:'#eab799',head:'bake',look:'smile',neck:'apron',w:-1,dx:1}
};
export const PORTRAIT_IDS=Object.freeze(Object.keys(locals));
function primitive(c) {
 const r=(x,y,w,h,k)=>{
  const left=Math.max(0,x),top=Math.max(0,y);
  const right=Math.min(PORTRAIT_W,x+w),bottom=Math.min(PORTRAIT_H,y+h);
  if(right>left&&bottom>top){c.fillStyle=k;c.fillRect(left,top,right-left,bottom-top);}
 };
 const poly=(k,a)=>{
  const lo=Math.ceil(Math.min(...a.map(p=>p[1]))-.5),hi=Math.floor(Math.max(...a.map(p=>p[1]))-.5);
  for(let y=lo;y<=hi;y++){
   const h=y+.5,t=[];
   for(let i=0,j=a.length-1;i<a.length;j=i++){
    const [xa,ya]=a[j],[xb,yb]=a[i];
    if((ya>h)!==(yb>h))t.push(xa+(h-ya)*(xb-xa)/(yb-ya));
   }
   t.sort((a,b)=>a-b);
   for(let i=0;i<t.length-1;i+=2){const u=Math.ceil(t[i]-.5),v=Math.ceil(t[i+1]-.5);r(u,y,v-u,1,k);}
  }
 };
 const line=(k,a,w=1)=>{
  for(let i=0;i<a.length-1;i++){
   let [x,y]=a[i], [u,v]=a[i+1];
   const n=Math.max(Math.abs(x-u),Math.abs(y-v))||1;
   for(let j=0;j<=n;j++)r(Math.round(x+(u-x)*j/n),Math.round(y+(v-y)*j/n),w,w,k);
  }
 };
 const jewel=(x,y,k)=>{r(x+1,y,1,3,k);r(x,y+1,3,1,k);};
 return {r,poly,line,jewel};
}
function scene(o,p){
 const {r,poly,jewel}=o,[dark,tone,light]=p.scene;
 r(0,0,64,64,'#513a41');r(2,2,60,60,light);r(3,3,58,58,dark);r(4,4,56,57,tone);
 // Arch and irregular plaster field deliberately stay quiet behind the face.
 poly(dark,[[4,61],[4,32],[8,22],[13,17],[19,12],[26,9],[38,9],[46,12],[52,17],[57,25],[60,33],[60,61]]);
 poly(tone,[[7,61],[7,34],[10,25],[15,19],[21,15],[28,12],[37,12],[45,15],[51,19],[55,25],[57,34],[57,61]]);
 r(9,53,46,2,dark);r(4,59,56,2,dark);
 for(const [x,y] of [[6,13],[15,9],[51,16],[54,41],[9,38],[49,8],[6,44],[53,48],[17,22]]){
  r(x,y,2,1,dark);if((x+y)%3===1)r(x+2,y,1,1,dark);
 }
 for(const [x,y] of [[5,5],[55,5],[5,55],[55,55]])jewel(x,y,light);
}
function hairBack(o,p){
 const {r,poly,line}=o,[hL,h,hD,hO]=p.hair;
 const t=p.head;
 if(t==='braid'||t==='bees'||t==='sea'||t==='bake'||t==='garden'){
  poly(hO,[[17,19],[19,13],[32,11],[43,15],[50,22],[51,32],[49,40],[52,48],[48,55],[39,54],[18,51],[13,44],[12,35]]);
  poly(hD,[[16,24],[19,15],[35,14],[45,17],[48,24],[48,34],[45,42],[48,48],[47,51],[42,50],[18,49],[15,44],[14,33]]);
 }
 if(t==='bun'||t==='garden'){
  const x=t==='bun'?40:15;
  poly(hO,[[x-5,13],[x-3,6],[x+2,4],[x+8,5],[x+12,9],[x+12,15],[x+8,19],[x,19]]);
  poly(h,[[x-3,12],[x,7],[x+5,6],[x+9,8],[x+10,12],[x+7,15],[x+1,16]]);
  line(hL,[[x,10],[x+6,7],[x+9,9]]);r(x+1,15,7,2,p.pin);
 }
}
function clothing(o,p){
 const {r,poly,line,jewel}=o,[l,m,d,z]=p.cloth,[sL,s,sM,sD,sO]=p.skin;
 // Re-cut the lower costume to sit inside the square frame, leaving all faces unchanged.
 const bodyY=y=>y>=61?y-3:y>=58?y-2:y>=55?y-1:y;
 const q=(k,points)=>poly(k,points.map(([x,y])=>[x,bodyY(y)]));
 const seam=(k,points,w)=>line(k,points.map(([x,y])=>[x,bodyY(y)]),w);
 const dash=(x,y,w,h,k)=>r(x,bodyY(y),w,h,k);
 q('#3b3441',[[5,63],[8,57],[13,54],[21,51],[26,48],[38,47],[46,51],[54,54],[58,59],[60,64],[60,65],[4,65]]);
 q(d,[[7,64],[11,57],[19,54],[27,51],[39,50],[49,54],[55,57],[58,64]]);
 q(m,[[9,63],[13,57],[21,54],[29,51],[36,52],[41,54],[50,55],[55,59],[56,63],[47,64],[46,60],[37,59],[32,62],[24,60],[17,61],[16,64]]);
 q(l,[[12,57],[24,53],[28,54],[22,57],[17,57],[14,60],[10,61]]);
 q(z,[[18,58],[22,59],[25,62],[25,64],[22,64],[19,61]]);dash(46,60,2,4,z);
 q(sO,[[26,42],[39,41],[39,49],[43,53],[38,57],[29,57],[23,53],[26,49]]);
 q(sM,[[27,43],[38,43],[37,49],[40,53],[36,55],[29,55],[26,53],[28,48]]);
 q(s,[[29,44],[36,43],[35,49],[39,53],[34,54],[28,51]]);
 if(p.neck==='scarf'){
  q(z,[[23,50],[27,51],[31,54],[39,51],[42,49],[45,53],[41,56],[39,57],[42,62],[39,65],[34,63],[33,57],[28,58],[23,55],[21,52]]);
  q(p.pin,[[23,51],[27,53],[32,55],[40,52],[42,51],[43,53],[38,56],[34,57],[39,61],[38,64],[36,63],[34,58],[29,57],[24,55]]);
  seam(l,[[25,53],[30,55],[34,55]]);dash(36,60,2,1,sL);
 }else if(p.neck==='smith'||p.neck==='apron'){
  const n=p.neck==='smith'?'#9b6653':'#e5c597',nd=p.neck==='smith'?'#68464b':'#a78972';
  seam(nd,[[17,55],[22,54],[25,61]],3);seam(n,[[19,55],[22,56],[24,61]],2);
  seam(nd,[[45,55],[40,56],[38,61]],3);seam(n,[[44,55],[41,57],[39,61]],2);
  q(nd,[[23,60],[41,60],[44,65],[19,65]]);
  q(n,[[24,61],[39,61],[42,65],[21,65]]);
  dash(24,62,3,2,p.pin);dash(37,62,2,2,p.pin);dash(29,63,5,1,nd);
  if(p.head==='craft'){seam('#f4d386',[[41,63],[45,56]],2);dash(45,55,2,2,'#ac6b50');}
 }else if(p.neck==='lapel'||p.neck==='strap'){
  q(z,[[22,53],[27,52],[31,57],[33,64],[29,64],[22,56]]);
  q(l,[[23,53],[26,53],[29,57],[25,56],[23,56]]);
  q(z,[[40,52],[43,53],[42,56],[35,62],[33,61]]);
  q(l,[[40,53],[42,54],[38,57],[36,58]]);
  if(p.neck==='lapel'){seam(p.pin,[[33,58],[34,64]]);dash(33,63,2,1,l);}
  else {seam(z,[[44,55],[34,64]],3);seam(p.pin,[[45,55],[36,64]],2);jewel(39,57,'#f9d6a0');}
 }else{
  q(z,[[24,51],[26,51],[29,54],[35,55],[40,51],[42,52],[39,55],[35,57],[28,56],[24,54]]);
  seam(p.pin,[[25,52],[29,55],[35,56],[40,53]]);
  if(p.neck==='mariner'){dash(28,59,12,1,l);dash(26,62,16,1,l);dash(29,64,7,1,l);}
  else {for(let j=26;j<=38;j+=3)dash(j,59,1,5,d);}
 }
 for(const [x,y] of [[12,62],[15,59],[16,58],[52,60],[49,57],[49,61],[9,64]]){
  dash(x,y,2,1,l);
 }
}
function face(o,p,expr){
 const {r,poly,line}=o,[sL,s,sM,sD,sO]=p.skin,[hL,h,hD,hO]=p.hair;const w=p.w,dx=p.dx,t=p.head;
 const A=(a)=>a.map(([x,y])=>[x+dx+Math.sign(x-31)*Math.max(0,Math.abs(x-31)-4)*w/15,y]);
 const pF=(k,a)=>poly(k,A(a));
 const dot=(x,y,a,b,k)=>r(x+dx,y,a,b,k);
 // Face polygon is deliberately asymmetrical for slight three-quarter angle.
 pF(sO,[[17,21],[20,15],[26,12],[37,12],[44,15],[48,22],[48,27],[51,28],[52,31],[51,37],[47,39],[45,44],[40,48],[36,51],[30,51],[25,48],[21,44],[18,39],[15,39],[12,36],[12,30],[15,27],[17,27]]);
 pF(sD,[[18,21],[22,16],[28,14],[37,14],[43,17],[46,21],[47,29],[50,29],[51,31],[50,35],[46,37],[44,43],[39,47],[35,49],[29,49],[25,47],[22,43],[19,37],[15,37],[14,35],[14,30],[17,29],[19,31]]);
 pF(s,[[20,21],[24,16],[35,15],[42,17],[44,21],[46,25],[45,35],[42,42],[39,45],[34,48],[28,47],[24,43],[22,39],[20,34]]);
 pF(sL,[[23,22],[26,17],[36,16],[39,18],[39,22],[35,24],[30,23],[27,25],[23,25]]);
 pF(sM,[[42,22],[45,24],[46,29],[45,36],[43,40],[42,43],[37,47],[33,47],[35,44],[38,43],[40,39],[41,34],[40,30]]);
 pF(sM,[[21,34],[24,35],[26,39],[27,43],[33,45],[35,47],[30,47],[27,46],[23,42]]);
 pF(sL,[[24,26],[28,25],[30,28],[29,30],[26,31],[24,30]]);
 dot(15-w,32,2,3,sM);dot(48+w,31,2,3,sM);
 // Eyes have small white glints for expression without smoothing or gradients.
 const row=t==='sea'?30:29;
 const closed=expr==='laugh'||expr==='happy';
 if(closed){
  line(hO,[[22+dx,row+2],[24+dx,row],[27+dx,row],[29+dx,row+1]]);
  line(hO,[[35+dx,row+1],[37+dx,row],[39+dx,row],[42+dx,row+1]]);
 }else{
  const open=expr==='surprise'?4:p.look==='slant'?2:3;
  dot(22,row,7,open,sL);dot(35,row,7,open,sL);
  dot(22,row-1,6,1,hO);dot(35,row-1,6,1,hO);
  dot(24,row,3,open,p.eye);dot(37,row,3,open,p.eye);
  dot(25,row,2,open,hO);dot(38,row,2,open,hO);
  dot(25,row,1,1,'#fff2d6');dot(38,row,1,1,'#fff2d6');
 }
 const brow=p.look==='firm'?25:24;
 line(hD,[[22+dx,brow+1],[24+dx,brow],[28+dx,brow+1]]);
 line(hD,[[35+dx,brow+1],[38+dx,brow],[42+dx,brow+(p.look==='slant'?1:0)]]);
 dot(31,30,2,5,sL);dot(33,33,1,3,sM);dot(31,35,3,1,sL);dot(34,35,2,1,sD);
 dot(23,35,4,2,sM);dot(37,35,4,2,sM);
 if(p.look==='smile'||closed){
   line(sO,[[27+dx,39],[29+dx,40],[34+dx,40],[37+dx,39]]);
   dot(29,40,5,1,expr==='laugh'?'#fff1c8':'#d48c80');dot(31,42,4,1,sL);
 }else if(expr==='surprise'){
   dot(30,39,4,4,sO);dot(31,40,2,2,sD);
 }else{
   line(sO,[[28+dx,40],[30+dx,39],[34+dx,40],[36+dx,40]]);
   dot(30,42,4,1,sL);
 }
 if(t==='garden'||t==='bake'||t==='braid'){
   for(const [x,y] of [[23,34],[26,35],[27,34],[37,35],[40,34]])dot(x,y,1,1,sD);
 }
 if(t==='sea'||t==='craft'||t==='flat'){
   const k=t==='sea'?h:hD;
   pF(k,[[22,38],[25,41],[30,45],[37,45],[41,42],[44,37],[44,43],[41,47],[37,50],[30,50],[25,47],[22,43]]);
   line(hL,[[25+dx,43],[29+dx,46],[35+dx,47],[40+dx,44]]);
   if(t!=='flat'||expr!=='laugh'){
    line(hD,[[27+dx,37],[31+dx,38],[35+dx,37],[38+dx,38]]);
    dot(27,38,3,1,k);dot(35,38,3,1,k);
   }
 }
}
function headdress(o,p){
 const {r,poly,line,jewel}=o,[hL,h,hD,hO]=p.hair,[l,m,d,z]=p.cloth,[sL,s,sM,sD,sO]=p.skin,t=p.head;
 if(t==='flat'||t==='sea'||t==='book'){
   poly(hO,[[13,26],[13,20],[17,13],[24,10],[35,8],[43,10],[47,14],[49,21],[54,23],[54,26],[48,27],[44,26],[43,22],[37,22],[31,25],[20,26],[17,30],[14,30]]);
   poly(t==='sea'?z:hD,[[15,23],[16,17],[22,12],[34,10],[41,10],[46,14],[47,20],[40,20],[32,22],[21,23]]);
   poly(t==='sea'?d:h,[[18,19],[24,13],[33,11],[42,12],[45,16],[32,16],[25,19]]);
   poly(t==='sea'?l:hL,[[18,19],[24,15],[33,12],[40,13],[39,14],[30,14],[24,18]]);
   poly(t==='sea'?m:h,[[21,23],[30,20],[43,19],[47,20],[52,23],[50,24],[43,22],[35,23],[29,24],[24,24]]);
   r(33,11,4,1,p.pin);
 }else{
   const top=t==='craft'?11:t==='bake'?10:t==='braid'?9:10;
   poly(hO,[[13,27],[13,22],[16,18],[17,14],[22,11],[29,top],[37,top],[44,13],[48,18],[49,24],[47,32],[43,29],[42,25],[40,23],[37,22],[32,20],[28,24],[22,26],[20,30],[16,33],[15,31]]);
   poly(hD,[[15,26],[16,21],[19,18],[22,14],[28,12],[36,11],[42,14],[46,18],[47,23],[46,28],[43,26],[40,22],[36,21],[31,19],[27,23],[22,24],[19,28],[17,30]]);
   poly(h,[[17,24],[19,19],[23,15],[28,13],[35,12],[41,14],[45,18],[44,23],[41,20],[36,19],[31,17],[27,21],[23,22],[20,24]]);
   poly(hL,[[19,21],[23,17],[29,14],[35,13],[39,14],[41,16],[35,15],[30,16],[26,18],[23,21]]);
   line(h,[[41,16],[44,18],[46,23]]);r(26,14,4,1,hL);
 }
 if(t==='braid'||t==='bees'){
  const side=t==='braid'?45:15,sign=t==='braid'?1:-1;
  for(let i=0;i<5;i++){
    const x=side+Math.floor(i/2)*sign,y=35+3*i;
    poly(hO,[[x-2,y],[x+2,y-1],[x+5,y+2],[x+4,y+5],[x,y+5],[x-2,y+3]]);
    poly(i%2?hD:h,[[x-1,y],[x+1,y],[x+4,y+2],[x+2,y+4],[x,y+3]]);
    r(x,y+1,2,1,hL);
  }
  r(side+1,51,4,2,p.pin);
  if(t==='braid'){r(14,32,2,3,p.pin);r(15,35,1,1,'#ffe9b6');}
 }
 if(t==='garden'){
   poly('#634654',[[13,19],[18,13],[27,10],[35,9],[43,11],[48,15],[47,18],[41,15],[34,14],[27,15],[19,19],[16,23]]);
   line(p.pin,[[16,19],[21,15],[28,12],[35,11],[42,13],[46,15]],2);
   for(const [x,y] of [[15,18],[42,14],[47,16]]){
    jewel(x,y,'#e7bf8e');r(x+1,y+1,1,1,'#b67a72');
   }
 }
 if(t==='bees'){
   poly('#714c45',[[9,17],[15,15],[19,15],[21,9],[26,6],[36,6],[42,9],[45,14],[51,16],[55,19],[54,22],[48,23],[41,22],[35,20],[25,20],[17,23],[11,22]]);
   poly('#d5a367',[[12,18],[20,17],[23,10],[27,7],[35,7],[40,10],[44,16],[50,17],[54,20],[50,21],[43,20],[35,18],[25,18],[18,20],[13,20]]);
   poly('#f5cf89',[[22,14],[24,10],[28,8],[33,8],[38,10],[40,14],[35,13],[28,13]]);
   line('#865755',[[20,16],[27,14],[34,14],[42,16]],2);r(31,15,3,1,'#f9d693');
 }
 if(t==='book'){
   const brass='#836146',spark='#f7d8a4',x=p.dx;
   line(brass,[[20+x,27],[28+x,27],[31+x,29],[33+x,29],[36+x,27],[43+x,27],[45+x,29],[44+x,33],[40+x,35],[36+x,34],[34+x,30],[31+x,30],[29+x,34],[24+x,35],[21+x,33],[20+x,29],[15+x,29]]);
   line(spark,[[21+x,27],[27+x,27]]);line(spark,[[36+x,27],[42+x,27]]);
 }
 if(t==='bake'){
   poly('#874e58',[[13,21],[14,15],[21,11],[28,9],[38,10],[45,12],[49,16],[50,21],[46,20],[43,17],[35,14],[27,13],[21,15],[17,19]]);
   line('#efc09e',[[15,18],[20,14],[27,11],[36,12],[43,14],[47,17]],2);
   poly('#b77977',[[16,17],[13,11],[13,7],[16,8],[21,13],[24,7],[29,7],[29,10],[23,15],[19,18]]);
   line('#f5bf9e',[[15,8],[18,11],[22,15],[25,10],[28,8]]);jewel(17,15,'#fae0aa');
 }
 if(t==='craft'){line('#704848',[[46,31],[47,22],[49,20]],2);line('#f2c284',[[46,29],[47,23],[49,21]],1);r(49,20,2,2,'#d58f6d');}
 if(t==='bun'){jewel(18,26,p.pin);r(17,27,1,2,'#8ca17c');r(14,35,2,2,p.pin);}
 if(t==='sea'){line(l,[[22,19],[28,17],[41,17]],1);jewel(34,13,p.pin);}
}
/** Draws an original, full-bleed pixel bust in a crisp woven frame. */
export function drawPortrait(ctx,id,x=0,y=0,{scale=1,expression='neutral'}={}){
 if(!Object.hasOwn(locals,id)||!ctx||!Number.isFinite(scale)||scale<=0)return false;
 const p=locals[id];ctx.save();ctx.translate(Math.round(x),Math.round(y));
 if(scale!==1)ctx.scale(scale,scale);
 const o=primitive(ctx);
 scene(o,p);hairBack(o,p);clothing(o,p);face(o,p,expression);headdress(o,p);
 o.r(2,61,60,1,p.scene[2]);o.r(0,0,2,2,'#413340');o.r(62,0,2,2,'#413340');
 o.r(0,62,2,2,'#413340');o.r(62,62,2,2,'#413340');
 ctx.restore();return true;
}
