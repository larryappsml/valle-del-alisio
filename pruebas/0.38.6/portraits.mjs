import {residents,costumeBases} from './valley-life.mjs';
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
 irene:{skin:['#ffd3ab','#eeae91','#d18579','#a26067','#754950'],hair:['#c88c72','#a56854','#764b4b','#4c3643'],cloth:['#b8d3c7','#819eab','#617c8d','#455b70'],scene:['#63515c','#a57972','#f3d09a'],eye:'#574954',pin:'#eab799',head:'bake',look:'smile',neck:'apron',w:-1,dx:1},
 nora:{skin:['#ffd0a1','#e4a178','#c78167','#975956','#684249'],hair:['#a77766','#775255','#513945','#372c39'],cloth:['#9cb89b','#629985','#466f70','#3a505b'],scene:['#465b55','#758975','#edb184'],eye:'#534942',pin:'#e1b580',head:'kerchief',look:'firm',neck:'smith',w:1,dx:0},
 mateo:{skin:['#ffd7a4','#e7ac7d','#cc8a6c','#9e625e','#724b52'],hair:['#efe2c7','#c2b6af','#978a91','#6c6374'],cloth:['#c9bb78','#a49f60','#7c8354','#5b674d'],scene:['#585e44','#8b8b5a','#f7d68f'],eye:'#635554',pin:'#efb679',head:'orchard',look:'beam',neck:'strap',w:5,dx:-1},
 ines:{skin:['#ffd0ac','#e7a18d','#c98283','#925b70','#664454'],hair:['#9aabc5','#617a9f','#435674','#323d57'],cloth:['#a2b9c9','#758eaa','#576f92','#43556f'],scene:['#435a6d','#6d899a','#bfe0bf'],eye:'#46666d',pin:'#aad2b9',head:'naturalist',look:'quiet',neck:'lapel',w:-2,dx:1},
 celia:{skin:['#f6c6a5','#d29881','#b77a74','#8c565e','#613d4f'],hair:['#e4cbb4','#ab969e','#735d71','#483d54'],cloth:['#9eb1bf','#5d789a','#415779','#36445e'],scene:['#4b566c','#747b99','#ddc08f'],eye:'#4a5e77',pin:'#f1c47b',head:'curator',look:'quiet',neck:'rail',w:-1,dx:0},
 julian:{skin:['#ffd0a1','#e8a180','#c48073','#985a61','#6a424f'],hair:['#b68b83','#8b6572','#644b64','#443448'],cloth:['#e6bf9a','#b98d75','#8b675f','#69505c'],scene:['#674b5c','#996b7a','#f0c797'],eye:'#5e5159',pin:'#e1bc87',head:'printer',look:'smile',neck:'ink',w:2,dx:1}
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
function scene(o,p,framed){
 const {r,poly,jewel}=o,[dark,tone,light]=p.scene;
 if(framed){r(0,0,64,64,'#513a41');r(2,2,60,60,light);r(3,3,58,58,dark);r(4,4,56,57,tone);}
 else r(0,0,64,64,tone);
 // Arch and irregular plaster field deliberately stay quiet behind the face.
 poly(dark,[[4,61],[4,32],[8,22],[13,17],[19,12],[26,9],[38,9],[46,12],[52,17],[57,25],[60,33],[60,61]]);
 poly(tone,[[7,61],[7,34],[10,25],[15,19],[21,15],[28,12],[37,12],[45,15],[51,19],[55,25],[57,34],[57,61]]);
 r(9,53,46,2,dark);r(4,59,56,2,dark);
 for(const [x,y] of [[6,13],[15,9],[51,16],[54,41],[9,38],[49,8],[6,44],[53,48],[17,22]]){
  r(x,y,2,1,dark);if((x+y)%3===1)r(x+2,y,1,1,dark);
 }
 if(framed)for(const [x,y] of [[5,5],[55,5],[5,55],[55,55]])jewel(x,y,light);
}
function hairBack(o,p){
 const {r,poly,line}=o,[hL,h,hD,hO]=p.hair;
 const t=p.head;
 if(t==='braid'||t==='bees'||t==='sea'||t==='bake'||t==='garden'||t==='naturalist'){
  poly(hO,[[17,19],[19,13],[32,11],[43,15],[50,22],[51,32],[49,40],[52,48],[48,55],[39,54],[18,51],[13,44],[12,35]]);
  poly(hD,[[16,24],[19,15],[35,14],[45,17],[48,24],[48,34],[45,42],[48,48],[47,51],[42,50],[18,49],[15,44],[14,33]]);
 }
 if(t==='kerchief'){
  poly(hO,[[14,21],[14,15],[17,11],[21,11],[21,16],[19,19],[15,26],[10,27],[11,22]]);
  poly('#a85859',[[10,22],[14,17],[16,12],[19,12],[19,18],[16,22],[12,24]]);
  poly('#d5826f',[[12,21],[16,15],[18,14],[17,18],[14,20]]);
 }
 if(t==='curator'){
  poly(hO,[[39,25],[45,22],[51,24],[56,28],[57,35],[53,41],[46,42],[41,37]]);
  poly(hD,[[42,27],[47,24],[51,26],[54,29],[55,34],[51,38],[46,39],[43,35]]);
  line(h,[[45,27],[51,26],[54,30],[54,34],[50,37]],2);
  line(hL,[[46,27],[49,27],[52,30]]);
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
 }else if(p.neck==='smith'||p.neck==='apron'||p.neck==='ink'){
  const n=p.neck==='smith'?'#9b6653':p.neck==='ink'?'#6c6c82':'#e5c597',nd=p.neck==='smith'?'#68464b':p.neck==='ink'?'#504c65':'#a78972';
  seam(nd,[[17,55],[22,54],[25,61]],3);seam(n,[[19,55],[22,56],[24,61]],2);
  seam(nd,[[45,55],[40,56],[38,61]],3);seam(n,[[44,55],[41,57],[39,61]],2);
  q(nd,[[23,60],[41,60],[44,65],[19,65]]);
  q(n,[[24,61],[39,61],[42,65],[21,65]]);
  dash(24,62,3,2,p.pin);dash(37,62,2,2,p.pin);dash(29,63,5,1,nd);
  if(p.head==='kerchief'){dash(28,62,7,1,'#e1ab76');dash(30,63,2,1,'#edc28a');seam('#8b6957',[[40,60],[43,55],[44,54]],2);}
  if(p.head==='craft'){seam('#f4d386',[[41,63],[45,56]],2);dash(45,55,2,2,'#ac6b50');}
  if(p.neck==='ink'){dash(29,62,4,1,'#4e586d');dash(31,63,4,1,'#4e586d');dash(34,61,2,1,'#505869');dash(38,63,2,1,'#788094');dash(29,61,1,1,'#96908d');}
 }else if(p.neck==='rail'){
  q('#dfc7a6',[[24,51],[29,54],[34,55],[40,51],[42,53],[38,58],[34,62],[31,62],[27,58]]);
  seam(z,[[20,53],[28,58],[32,63]],2);seam(l,[[43,53],[46,55],[46,57]],2);
  seam('#b89a87',[[27,54],[31,56],[35,56],[39,53]]);
  const cy=bodyY(57);
  r(42,cy,5,5,'#493f55');jewel(43,cy+1,p.pin);
  r(44,cy,1,1,'#e9ad75');r(44,cy+2,1,1,'#976465');r(44,cy+4,1,1,'#c9826f');
 }else if(p.neck==='lapel'||p.neck==='strap'){
  q(z,[[22,53],[27,52],[31,57],[33,64],[29,64],[22,56]]);
  q(l,[[23,53],[26,53],[29,57],[25,56],[23,56]]);
  q(z,[[40,52],[43,53],[42,56],[35,62],[33,61]]);
  q(l,[[40,53],[42,54],[38,57],[36,58]]);
  if(p.neck==='lapel'){seam(p.pin,[[33,58],[34,64]]);dash(33,63,2,1,l);if(p.head==='naturalist'){seam('#6ba29f',[[45,55],[42,58],[39,63]],2);dash(40,61,3,2,p.pin);}}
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

export const PORTRAIT_MOODS=Object.freeze(['neutral','happy','laugh','surprise','focused','worried','tender']);
const moodAliases={proud:'focused',determined:'focused',serious:'focused',concerned:'worried',sad:'worried',curious:'surprise',smile:'happy',grin:'happy',soft:'tender'};
const moodFor=key=>PORTRAIT_MOODS.includes(key)?key:Object.hasOwn(moodAliases,key)?moodAliases[key]:'neutral';
// Eyes: x, width, row, aperture, iris offset. Each has a separate silhouette and gaze.
// Mouth: x, row, width, unevenness. Signature cheek/crease marks stay recognizable by mood.
const features={
 vera:{eyes:[[21,8,29,3,3],[35,8,28,3,3]], brow:[[-1,0,1],[1,0,-1]], mouth:[27,39,11,0], base:'smile',warm:'#d4867c',detail:'petal',salt:[[23,36],[26,35],[39,34]], blush:1},
 nil:{eyes:[[21,8,30,2,4],[35,7,30,2,4]], brow:[[0,0,0],[1,0,-1]], mouth:[28,39,9,-1],base:'crook',warm:'#b9796b',detail:'sun',salt:[[21,34],[41,34]],blush:0},
 maia:{eyes:[[22,7,29,3,2],[35,7,28,3,2]], brow:[[-2,-1,1],[1,0,-1]], mouth:[28,40,9,0],base:'firm',warm:'#bf746a',detail:'smith',salt:[[22,34],[25,34],[27,35],[39,34],[41,35]],blush:1},
 elio:{eyes:[[22,7,30,2,3],[36,7,30,2,2]], brow:[[1,0,0],[0,0,1]], mouth:[29,40,8,0],base:'quiet',warm:'#bc7c71',detail:'glasses',salt:[[22,36],[41,36]],blush:0},
 alba:{eyes:[[21,8,30,3,3],[35,9,29,3,3]], brow:[[0,-1,1],[1,-1,0]], mouth:[26,39,12,1],base:'beam',warm:'#d88470',detail:'freckles',salt:[[21,34],[23,35],[25,34],[26,36],[39,34],[41,34],[42,36]],blush:2},
 bruna:{eyes:[[23,7,30,3,2],[36,7,30,3,3]], brow:[[1,-1,0],[0,-1,1]], mouth:[29,39,8,0],base:'quiet',warm:'#ca816d',detail:'honey',salt:[[23,36],[27,35],[39,36],[41,35]],blush:1},
 simon:{eyes:[[21,8,31,2,3],[35,8,30,2,2]], brow:[[1,0,0],[0,0,1]], mouth:[26,40,12,1],base:'half',warm:'#c08070',detail:'weather',salt:[[23,35],[25,36],[41,35],[39,36]],blush:0},
 dario:{eyes:[[20,9,30,2,4],[35,8,30,3,3]], brow:[[-1,0,1],[0,0,-1]], mouth:[27,41,12,-1],base:'firm',warm:'#bd806c',detail:'wood',salt:[[22,35],[26,35],[42,35]],blush:0},
 irene:{eyes:[[22,8,29,3,3],[35,8,29,3,2]], brow:[[0,-1,1],[1,-1,0]], mouth:[27,39,11,1],base:'smile',warm:'#d9887b',detail:'flour',salt:[[23,35],[25,34],[40,35],[42,34]],blush:2},
 nora:{eyes:[[21,9,29,2,5],[35,8,29,2,3]],brow:[[-1,-1,1],[1,-1,-1]],mouth:[27,40,11,0],base:'firm',warm:'#bc7067',detail:'smith',salt:[[20,34],[23,35],[27,34],[39,34],[41,36]],blush:1},
 mateo:{eyes:[[20,9,30,2,4],[35,9,29,2,3]],brow:[[0,-1,1],[1,-1,0]],mouth:[25,40,14,1],base:'beam',warm:'#c8806d',detail:'orchard',salt:[[20,34],[22,36],[25,35],[40,34],[42,34],[43,36]],blush:1},
 ines:{eyes:[[22,7,29,3,4],[35,8,30,3,2]],brow:[[1,0,-1],[-1,0,1]],mouth:[29,39,7,0],base:'quiet',warm:'#c67a7b',detail:'tide',salt:[[22,34],[25,35],[42,34]],blush:1},
 celia:{eyes:[[21,8,30,2,4],[35,8,30,2,3]],brow:[[1,-1,0],[0,-1,2]],mouth:[27,40,9,0],base:'quiet',warm:'#bf7c7b',detail:'silver',salt:[[22,34],[24,35],[40,35],[42,34]],blush:1},
 julian:{eyes:[[21,8,29,3,4],[35,7,29,3,3]],brow:[[0,-1,1],[1,0,0]],mouth:[26,39,12,-1],base:'crook',warm:'#c97d6f',detail:'press',salt:[[23,34],[25,35],[40,34],[42,35]],blush:1}
};

function facialDetail(o,p,f,mood){
 const {r,line,poly}=o,[sL,s,sM,sD,sO]=p.skin,[hL,h,hD,hO]=p.hair,dx=p.dx,t=p.head;
 const dot=(x,y,a,b,k)=>r(x+dx,y,a,b,k);
 const path=(k,coords,w=1)=>line(k,coords.map(([x,y])=>[x+dx,y]),w);
 const patch=(k,coords)=>poly(k,coords.map(([x,y])=>[x+dx,y]));

 // Place beard texture behind the mouth so every expression remains visible.
 if(t==='orchard'){
  path(hO,[[24,38],[28,37],[31,38],[33,39],[35,38],[39,37],[42,38]],2);
  path(hL,[[25,38],[28,37],[32,38]]);path(hL,[[35,38],[39,37],[41,38]]);
  path(sD,[[20,35],[22,37],[24,37]]);path(sD,[[43,34],[41,36],[39,36]]);
 }
 if(t==='sea'||t==='craft'||t==='flat'){
  const whisker=t==='sea'?h:hD;
  patch(whisker,[[21,36],[23,38],[27,42],[31,44],[37,44],[42,40],[44,36],[45,39],[44,44],[41,47],[36,50],[30,50],[26,48],[22,44]]);
  patch(t==='sea'?hL:h,[[23,40],[27,43],[31,46],[37,46],[41,43],[42,44],[38,48],[33,49],[28,47],[24,44]]);
  if(t==='craft'){path(hO,[[24,41],[26,43],[30,46],[32,47]]);dot(36,47,3,1,hL);dot(40,44,2,1,hL);}
  if(t==='sea'){dot(25,43,1,1,hD);dot(27,46,2,1,hD);dot(36,48,1,1,hD);dot(41,43,1,1,hD);}
  if(t==='flat'){dot(29,46,2,1,hL);dot(34,47,2,1,h);}
 }

 const happy=mood==='happy', laugh=mood==='laugh', wow=mood==='surprise', think=mood==='focused', worry=mood==='worried', soft=mood==='tender';
 for(let i=0;i<2;i++){
  const [x0,w0,y0,a,look]=f.eyes[i], left=i===0;
  let x=x0,y=y0,w=w0,n=a,iris=look;
  if(wow){y-=1;n+=2;iris=Math.floor(w/2);}
  if(think){y+=i===0?0:1;n=Math.max(2,n-1);iris=Math.max(2,Math.min(w-2,iris+(f.detail==='smith'?0:1)));}
  if(worry){y+=1;n=Math.max(2,n);iris-=left?0:1;}
  if(soft){n=Math.max(2,n-1);iris+=left?0:-1;}
  if(happy){n=Math.max(2,n-1);if(f.base==='beam'||f.detail==='flour')y-=1;}
  const bow=f.brow[i], by=y0-5-(wow?2:worry?1:0)+(think?1:0);
  const mid=x+Math.floor(w/2);
  const inner=left?1:-1;
  let brow=bow;
  if(wow)brow=[bow[0]-1,-2,bow[2]-1];
  if(think)brow=left?[-1,0,2]:[2,0,-1];
  if(worry)brow=left?[2,0,-2]:[-2,0,2];
  if(happy||laugh)brow=[0,-1,left?1:0];
  if(soft)brow=left?[1,0,-1]:[-1,0,1];
  path(hD,[[x,by+brow[0]],[mid,by+brow[1]],[x+w-1,by+brow[2]]]);
  if(f.detail==='wood'||f.detail==='weather'||f.detail==='smith')dot(mid-1,by+brow[1]+1,3,1,hD);

  if(laugh || (happy && (f.detail==='honey'||f.detail==='weather'||f.detail==='sun'))){
   // Individual eye arcs: brisk narrow laugh, open chevron, or one half-shut eye.
   const squint=(f.detail==='sun'||f.detail==='weather')&&left;
   const lift=f.detail==='flour'||f.detail==='freckles'?2:1;
   path(hO,[[x,y+1],[x+2,y-lift],[x+w-3,y-lift+(squint?1:0)],[x+w-1,y+1]]);
   dot(x+1,y+2,w-2,1,sL);dot(x+1,y+3,Math.max(3,w-3),1,sM);
   if(f.detail==='flour'||f.detail==='petal')dot(x+(left?0:w-1),y,1,1,hO);
  }else{
   const eye='#fff3d3', glint='#fff7e2', arch=wow||f.detail==='petal'||f.detail==='freckles';
   const wing=f.detail==='smith'&&think?0:1;
   patch(sD,[[x-1,y+wing],[x+1,y-1],[x+w-2,y-1],[x+w,y+wing],[x+w-1,y+n],[x+1,y+n]]);
   patch(eye,[[x,y+1],[x+1,y-(wow?1:0)],[x+w-2,y-(wow?1:0)],[x+w-1,y+1],[x+w-2,y+n],[x+1,y+n]]);
   path(hO,[[x,y+wing],[x+2,y-(arch?1:0)],[x+w-3,y-(arch?1:0)],[x+w-1,y+(think&&inner===1?1:0)]]);
   const pupil=Math.max(x+1,Math.min(x+w-3,x+iris-1));
   dot(pupil,y,3,n,p.eye);dot(pupil+1,y,1,n,hO);
   dot(pupil+(left?0:1),y,1,1,glint);
   if(n>=4)dot(pupil+1,y+2,1,1,hO);
   if(wow||f.detail==='glasses')dot(x+1,y+n,w-2,1,sD);
   if(f.detail==='petal'||f.detail==='flour'||f.detail==='freckles')dot(left?x-1:x+w,y,1,1,hO);
  }
  if(f.detail==='sun'||f.detail==='weather')dot(x+(left?0:w-3),y+n+1,3,1,sM);
 }

 // Nose planes and dimples are tailored to the profile, not a line drawn over the eye.
 if(f.detail==='wood'||f.detail==='weather'){
  path(sD,[[33,31],[34,34],[35,35],[34,36]]);dot(31,35,3,1,sL);
 }else if(f.detail==='honey'||f.detail==='petal'){
  dot(31,32,1,3,sL);dot(31,35,3,1,sL);dot(34,35,1,1,sD);
 }else{
  dot(31,31,2,4,sL);dot(33,34,2,2,sM);dot(31,35,2,1,sL);
 }
 dot(34,36,1,1,sD);
 const red=happy||laugh||soft, shade=red?f.warm:sM;
 const softCheeks=f.blush+(red?1:0);
 patch(shade,[[21,35],[24,34],[27,35],[27,36+softCheeks],[25,37+softCheeks],[22,37]]);
 patch(shade,[[36,35],[38,34],[41,34],[42,35],[41,37+softCheeks],[37,37]]);
 for(const [x,y] of f.salt)dot(x,y,1,1,f.detail==='flour'?'#ffdab2':sD);
 if(softCheeks>=2){dot(23,36,2,1,f.warm);dot(39,36,2,1,f.warm);}
 if(worry){dot(26,37,2,1,sL);dot(37,37,2,1,sL);dot(41,33,1,1,sL);}
 if(f.detail==='smith'){dot(21,37,1,2,sD);dot(22,39,1,1,h);}
 if(f.detail==='freckles')dot(29,34,1,1,sD);
 if(f.detail==='glasses'){dot(21,37,2,1,sD);dot(41,37,2,1,sD);}
 if(f.detail==='weather'){path(sM,[[21,36],[23,38],[24,38]]);dot(39,38,3,1,sM);}
 if(f.detail==='sun'){dot(23,38,2,1,sL);}
 if(f.detail==='honey'){dot(22,38,1,1,sD);dot(24,36,1,1,sL);}
 if(f.detail==='silver'){
  path(sD,[[19,33],[20,35],[22,36]]);path(sM,[[43,33],[44,34],[43,36]]);
  path(sD,[[25,39],[24,41],[25,43]]);dot(37,43,2,1,sM);
 }
 if(f.detail==='press'){dot(41,36,1,1,h);dot(24,37,2,1,sL);}
 if(f.detail==='flour'){dot(24,37,2,1,'#ffe0b6');dot(23,38,1,1,'#ffe0b6');dot(42,36,1,1,'#ffe0b6');}

 // Lower face silhouettes: oval, crooked smile, broad laugh, flat resolve and lifted worry.
 let [mx,my,mw,tilt]=f.mouth;
 const middle=mx+Math.floor(mw/2), end=mx+mw-1;
 const lip=f.detail==='weather'||f.detail==='wood'||f.detail==='sun'?sD:f.warm;
 const inner='#553544', tongue=f.detail==='flour'?'#df8880':'#c47a74';
 if(t==='flat'||t==='craft'||t==='sea'){
   path(hD,[[mx,my-2],[mx+2,my-2],[middle,my-1],[end-2,my-2],[end,my-2]]);
   if(t==='sea'){dot(mx,my-2,2,1,hL);dot(end-2,my-2,2,1,hL);}
 }
 if(wow){
  const narrow=f.base==='quiet'||f.detail==='smith', rw=narrow?2:f.base==='beam'?4:3;
  patch(sO,[[middle-rw,my+1],[middle-1,my-1],[middle+1,my-1],[middle+rw,my+1],[middle+rw,my+3],[middle+1,my+5],[middle-2,my+4],[middle-rw,my+3]]);
  dot(middle-rw+1,my+1,rw*2-2,2,inner);dot(middle-1,my+3,2,1,lip);
 }else if(laugh||happy&&(f.base==='beam'||f.detail==='flour'||f.detail==='petal')){
  const lift=happy?1:2, gape=(happy?3:5)+(f.base==='beam'?1:0), soften=f.base==='quiet'?1:0;
  patch(sO,[[mx+soften,my-lift+tilt],[mx+3,my],[end-3,my+1],[end-soften,my-lift-tilt],[end-1,my+2],[end-3,my+gape-1],[middle,my+gape],[mx+2,my+gape-1],[mx+1,my+2]]);
  patch(inner,[[mx+2,my+1],[end-2,my+1],[end-3,my+gape-1],[middle,my+gape-1],[mx+3,my+gape-1]]);
  dot(mx+3,my+1,Math.max(2,mw-6),1,'#fff0c8');
  if(laugh)dot(middle-1,my+gape-2,3,1,tongue);
  dot(middle-1,my+gape+1,3,1,sL);
 }else if(worry){
  path(sO,[[mx+1,my+2],[mx+3,my],[middle,my-1],[end-2,my],[end,my+2]]);
  dot(middle-1,my+1,3,1,lip);
 }else if(think||(!soft&&!happy&&f.base==='firm')){
  path(sO,[[mx+1,my+tilt],[middle-2,my],[middle+1,my],[end-1,my+1]]);
  dot(middle-2,my+2,4,1,lip);
  if(think)dot(mx,my+1,1,1,sD);
 }else if(happy||soft||f.base==='smile'||f.base==='beam'||f.base==='crook'||f.base==='half'){
  const edge=soft?1:0, rise=f.base==='half'?0:1;
  path(sO,[[mx+edge,my-rise+tilt],[mx+2,my+1],[middle,my+2-edge],[end-2,my+1],[end-edge,my-rise-tilt]]);
  dot(middle-2,my+2,4,1,lip);dot(middle-1,my+3,3,1,sL);
 }else{
  path(sO,[[mx,my+1],[middle-2,my],[middle+1,my],[end,my+1]]);
  dot(middle-1,my+2,3,1,lip);
 }
 if(laugh||happy){
   dot(mx-1,my,1,2,sD);
   dot(end+1,my-1,1,2,sD);
 }
}

function face(o,p,expr,f){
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
 facialDetail(o,p,f,expr);
}
function headdress(o,p){
 const {r,poly,line,jewel}=o,[hL,h,hD,hO]=p.hair,[l,m,d,z]=p.cloth,[sL,s,sM,sD,sO]=p.skin,t=p.head;
 if(t==='curator'){
   poly(hO,[[12,29],[12,21],[14,16],[19,12],[23,9],[29,8],[36,9],[43,11],[48,16],[49,23],[47,30],[44,34],[42,32],[44,25],[42,21],[34,20],[29,18],[24,22],[22,26],[18,26],[17,32],[14,33]]);
   poly(hD,[[14,27],[14,21],[17,17],[21,13],[25,11],[29,10],[35,11],[42,13],[46,17],[47,23],[45,28],[44,25],[44,22],[42,20],[35,19],[29,16],[23,21],[19,24],[17,29]]);
   poly(h,[[15,24],[16,21],[20,16],[24,14],[28,12],[33,12],[39,13],[43,15],[46,19],[44,22],[40,19],[35,17],[30,15],[27,16],[23,20],[19,22],[18,25]]);
   line(hL,[[16,24],[17,20],[21,17],[25,14],[29,13]],2);
   line('#c4aeb0',[[30,12],[34,12],[38,13],[41,15],[45,16]]);
   line(hL,[[37,14],[42,16],[45,19]],2);
   r(15,35,3,2,p.pin);r(16,35,1,1,'#ffe5b1');
 }else if(t==='printer'){
   poly(hO,[[12,28],[12,22],[15,17],[21,13],[27,11],[36,10],[44,12],[49,16],[49,20],[54,22],[56,24],[54,27],[44,28],[40,25],[30,26],[20,25],[18,29],[18,34],[15,35],[14,31]]);
   poly('#674858',[[14,26],[14,21],[17,17],[24,13],[29,12],[36,11],[43,13],[48,16],[48,20],[44,22],[32,22],[23,24],[18,24],[16,28]]);
   poly('#9f6b74',[[16,22],[18,18],[24,15],[30,13],[37,13],[44,15],[47,18],[45,20],[36,20],[31,21],[21,23]]);
   line('#ca8987',[[18,20],[22,17],[29,14],[35,14],[41,15]],2);
   line('#80576a',[[24,21],[29,18],[36,16],[41,16],[46,19]],2);
   poly('#875d6e',[[22,24],[29,22],[39,21],[47,21],[53,23],[54,24],[51,25],[44,25],[37,24],[29,24]]);
   line('#ca938d',[[30,23],[38,22],[46,22],[51,23]]);
   r(17,29,2,3,hD);r(46,27,2,3,hD);
 }else if(t==='kerchief'){
   poly(hO,[[11,24],[13,17],[18,13],[25,9],[39,9],[46,12],[50,19],[50,26],[46,32],[44,31],[43,26],[36,23],[26,24],[20,27],[17,34],[14,32],[14,25]]);
   poly('#784653',[[12,23],[14,18],[19,12],[27,9],[39,9],[46,13],[48,19],[48,23],[42,25],[34,23],[28,24],[19,25],[16,28],[12,26]]);
   poly('#bc6b65',[[14,23],[18,16],[25,12],[31,10],[40,11],[45,14],[47,20],[40,21],[34,20],[26,21],[20,23],[17,26],[14,25]]);
   poly('#e2947b',[[20,17],[26,13],[32,11],[40,12],[44,15],[35,14],[29,15],[24,17],[22,20],[18,21]]);
   line('#e9a98c',[[17,23],[22,21],[29,20],[36,19],[42,20],[46,21]],2);
   poly('#965660',[[13,21],[9,17],[9,12],[13,13],[18,18],[17,24],[12,26],[7,25],[7,22]]);
   line('#d98876',[[10,14],[13,17],[16,20],[13,24],[9,24]],2);
   r(17,34,2,3,'#e5bf7d');r(18,36,1,1,'#f8deb0');
 }else if(t==='orchard'){
   poly(hO,[[12,30],[11,24],[13,18],[18,13],[23,11],[27,11],[25,13],[21,18],[20,23],[20,27],[17,30],[17,36],[14,37]]);
   poly(h,[[13,30],[13,25],[15,20],[18,16],[23,14],[20,19],[18,23],[18,29],[16,30],[15,35]]);
   poly(hO,[[42,12],[46,15],[50,20],[53,25],[52,32],[50,36],[47,37],[48,30],[45,26],[45,21],[42,16],[39,13]]);
   poly(h,[[44,15],[48,18],[50,22],[51,26],[50,31],[48,29],[46,25],[46,21]]);
   line(hL,[[14,26],[16,21],[19,17]],2);line(hL,[[46,17],[49,22],[50,26]],2);
   line(sD,[[26,22],[29,20],[34,20],[38,21]]);line(sM,[[27,19],[31,18],[36,19]]);
 }else if(t==='naturalist'){
   poly(hO,[[12,33],[11,27],[12,21],[15,15],[19,11],[27,8],[37,8],[44,11],[49,15],[52,21],[52,28],[50,37],[50,44],[45,46],[41,44],[42,36],[44,30],[44,25],[41,22],[35,22],[31,20],[28,23],[23,26],[19,26],[17,30],[17,38],[19,44],[14,46],[10,44],[11,38]]);
   poly(hD,[[14,28],[14,21],[18,15],[23,12],[28,10],[37,10],[43,13],[48,17],[50,23],[49,31],[47,38],[48,43],[45,44],[44,40],[46,32],[46,25],[43,21],[37,20],[32,18],[27,22],[22,24],[18,25],[16,30],[15,40],[16,43],[13,42]]);
   poly(h,[[16,24],[19,18],[24,14],[30,11],[36,11],[42,13],[46,17],[47,21],[42,19],[37,18],[32,16],[27,20],[22,22]]);
   line(hL,[[20,19],[23,15],[29,13],[34,13]],2);line(h,[[47,26],[47,30],[46,33],[45,40]]);
   line('#526c72',[[41,20],[48,16],[48,20],[41,20]],2);
   poly('#a5d1b3',[[42,20],[48,16],[48,20],[42,21]]);
   r(46,18,2,1,'#e8dfae');
 }else if(t==='flat'||t==='sea'||t==='book'){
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
const portraitModels=Object.keys(locals);
for(const {id,index} of residents){
 if(locals[id])continue;
 const base=costumeBases[index];
 const accent=locals[portraitModels[(index*3+1)%portraitModels.length]];
 const hair=locals[portraitModels[(index*5+Math.floor(index/7))%portraitModels.length]];
 locals[id]={...locals[base],hair:hair.hair,cloth:accent.cloth,scene:hair.scene,pin:accent.pin,dx:index%3-1};
}
 /** Draws an original, full-bleed pixel bust in a crisp woven frame. */
export function drawPortrait(ctx,id,x=0,y=0,{scale=1,expression='neutral',framed=true}={}){
 if(!Object.hasOwn(locals,id)||!ctx||!Number.isFinite(scale)||scale<=0)return false;
 const p=locals[id];ctx.save();ctx.translate(Math.round(x),Math.round(y));
 if(scale!==1)ctx.scale(scale,scale);
 const o=primitive(ctx);
 scene(o,p,framed);hairBack(o,p);clothing(o,p);face(o,p,moodFor(expression),features[id]??features[costumeBases[residents.find(n=>n.id===id)?.index]]);headdress(o,p);
 if(framed){o.r(2,61,60,1,p.scene[2]);o.r(0,0,2,2,'#413340');o.r(62,0,2,2,'#413340');
 o.r(0,62,2,2,'#413340');o.r(62,62,2,2,'#413340');}
 ctx.restore();return true;
}
