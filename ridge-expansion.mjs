/** Sierra Bermeja · native-pixel mountain, physical stone apron and mine mouth. */
const T=32,X0=17,Y0=0,W=22*T,H=11*T;
const SLICE_X=3,SLICE_Y=2;
export const RIDGE_PORTAL=Object.freeze({x:27,y:10});
export const RIDGE_APPROACH=Object.freeze([[26,10],[27,11]]);
const silhouette=Object.freeze([
 [10,296],[14,266],[25,247],[29,225],[45,205],[46,189],[67,164],[80,136],[100,130],[114,113],[131,88],[159,72],
 [190,68],[218,56],[240,39],[261,35],[280,26],[300,22],[323,28],[349,21],[369,26],[391,40],[408,49],[428,52],
 [450,73],[474,73],[505,92],[521,109],[548,118],[562,139],[586,149],[606,169],[623,174],[640,197],[657,211],
 [664,238],[676,249],[684,273],[670,295],[650,310],[613,317],[558,311],[518,324],[440,318],[385,327],
 [324,319],[271,327],[233,314],[188,322],[149,315],[105,318],[71,309],[40,312]
]);
function contains(poly,x,y){
 let yes=false;
 for(let a=poly.length-1,b=0;b<poly.length;a=b++){
  const [u,v]=poly[a],[s,t]=poly[b];
  if((v>y)!==(t>y)&&x<(s-u)*(y-v)/(t-v)+u)yes=!yes;
 }
 return yes;
}
const isRock=(x,y)=>{
 const px=(x-X0)*T,py=(y-Y0)*T;
 return y>=1&&y<=9&&[[10,11],[22,11],[16,23]].every(([u,v])=>contains(silhouette,px+u,py+v));
};
export const RIDGE_ROCK_TILES=Object.freeze(Array.from({length:9},(_,i)=>i+1).flatMap(y=>
 Array.from({length:22},(_,i)=>i+X0).filter(x=>isRock(x,y)).map(x=>Object.freeze({x,y}))));
export function installRidge(map){
 if(!map||map.id!=='ridge'||!Array.isArray(map.objects)||map.objects.some(o=>o.id==='bermeja-mass-0-0'))return false;
 const clear=new Set(['26,10','27,10','28,10','26,11','27,11','28,11','27,12','27,13','24,12','24,14','22,11','29,10','30,11']);
 map.objects=map.objects.filter(o=>o.action==='mine'?false:o.action?true:!isRock(o.x,o.y)&&!clear.has(o.x+','+o.y));
 for(let sy=0;sy<H/T;sy+=SLICE_Y)for(let sx=0;sx<W/T;sx+=SLICE_X){
  const w=Math.min(SLICE_X,W/T-sx),h=Math.min(SLICE_Y,H/T-sy);
  map.objects.push({id:'bermeja-mass-'+sx+'-'+sy,kind:'ridge-mass',x:X0+sx+Math.floor(w/2),y:Y0+sy+h-1,opts:{sx,sy,w,h}});
 }
 for(let y=1;y<=9;y++){
  const run=RIDGE_ROCK_TILES.filter(t=>t.y===y);
  if(!run.length)continue;
  const x=run[0].x;
  map.objects.push({id:'bermeja-bedrock-'+y,kind:'ridge-bedrock',x,y,solid:true,hitbox:{x,y,w:run.at(-1).x-x+1,h:1}});
 }
 // The old tan approach bends along the foot; a small stone apron ties rails to rock.
 for(const [x,y] of [[24,10],[25,10],[25,11],[26,11],[26,12],[25,12],[24,11]])if(map.tiles[y]?.[x])map.tiles[y][x]='path';
 for(const [x,y] of [[26,10],[27,10],[28,10],[27,11],[28,11],[27,12],[28,12],[27,13],[29,11],[30,11]])if(map.tiles[y]?.[x])map.tiles[y][x]='stone';
 // Keep interactive old-map coordinates, save return point and actual portal marker.
 map.objects.push({id:'mine',kind:'ridge-mouth',x:RIDGE_PORTAL.x,y:RIDGE_PORTAL.y,action:'mine',label:'Mina Bermeja'});
 for(let y=11;y<=13;y++)map.objects.push({id:'bermeja-track-'+y,kind:'ridge-track',x:27,y,opts:{tip:y===13}});
 map.objects.push(
  {id:'bermeja-cart',kind:'ridge-cart',x:30,y:11,solid:true,action:'interior-note',label:'Vagoneta de la Bermeja',text:'Queda polvo rojizo en las tablas. La carga lleva dos trozos de cobre verdoso y una cuña de roble para que no ruede.'},
  {id:'bermeja-survey',kind:'ridge-survey',x:24,y:12,solid:true,action:'interior-note',label:'Croquis de la galería',text:'«La veta roja baja hacia el sur». Maia ha dibujado un círculo alrededor del viejo apeo y una flecha hacia el filón de cobre.'},
  {id:'bermeja-strata',kind:'ridge-specimen',x:22,y:11,solid:true,action:'interior-note',label:'Estratos de la Bermeja',text:'La raya de óxido que da nombre a la sierra se puede seguir con el dedo. En los huecos más frescos asoma cobre verde.'}
 );
 return true;
}
const palettes={
 spring:{shade:'#5c5057',edge:'#6e5e5d',deep:'#796465',base:'#978075',mid:'#ac8f7a',sun:'#c6a78b',rim:'#ddbd97',
   red:['#875e60','#a47068','#ba806a','#d2997a'],moss:['#687c64','#829170','#a3a283']},
 summer:{shade:'#5e5056',edge:'#705b5b',deep:'#806866',base:'#9c8272',mid:'#b1937a',sun:'#cbaa8a',rim:'#e2bc94',
   red:['#895d5e','#a87165','#bf856a','#d99a79'],moss:['#6d795e','#828767','#a7a078']},
 autumn:{shade:'#5e4d59',edge:'#70585c',deep:'#816369',base:'#9a7a71',mid:'#b28c76',sun:'#cea286',rim:'#e6b58f',
   red:['#8e5c60','#aa6e66','#c6856c','#da9977'],moss:['#777459','#8b835e','#afa170']},
 winter:{shade:'#585967',edge:'#696873',deep:'#7d7a80',base:'#9c8b85',mid:'#ab9890',sun:'#c6ada0',rim:'#e2c6af',
   red:['#80616d','#9c7175','#b1807c','#cd9b89'],moss:['#778477','#8e9382','#acaa96']}
};
const hash=(x,y)=>{let a=Math.imul(x+861,0x45d9f3b)^Math.imul(y+1081,0x119de1f3);a=Math.imul(a^a>>>15,0x45d9f3b);return ((a^a>>>16)>>>0)/4294967296;};
const R=(g,c,x,y,w=2,h=2)=>{if(w<=0||h<=0)return;g.fillStyle=c;g.fillRect(Math.floor(x),Math.floor(y),w,h);};
function oval(g,c,x,y,a,b){
 for(let dy=-b;dy<=b;dy+=2){const n=Math.round(a*Math.sqrt(1-dy*dy/(b+1)**2));R(g,c,x-n,y+dy,n*2+2,2);}
}
function stonePoly(g,c,points){
 const b=Math.floor(Math.min(...points.map(p=>p[1]))/2)*2,e=Math.ceil(Math.max(...points.map(p=>p[1]))/2)*2;
 g.fillStyle=c;
 for(let y=b;y<e;y+=2){
  const py=y+1,cuts=[];
  for(let i=0,j=points.length-1;i<points.length;j=i++){
   const [u,v]=points[j],[a,d]=points[i];
   if((v>py)!==(d>py))cuts.push(u+(a-u)*(py-v)/(d-v));
  }
  cuts.sort((a,b)=>a-b);
  for(let i=0;i<cuts.length;i+=2){
   const x0=Math.floor(cuts[i]/2)*2,x1=Math.ceil(cuts[i+1]/2)*2;g.fillRect(x0,y,x1-x0,2);
  }
 }
}
function stepLine(g,c,x,y,a,b,width=2){
 const n=Math.max(Math.abs(x-a),Math.abs(y-b),2);
 g.fillStyle=c;
 for(let i=0;i<=n;i+=2)g.fillRect(Math.floor((x+(a-x)*i/n)/2)*2,Math.floor((y+(b-y)*i/n)/2)*2,width,width);
}
function shadowGround(g){
 for(const [x,y,a,b] of [[86,305,75,10],[198,316,110,10],[343,322,137,12],[509,317,93,13],[633,304,54,10]]){
   oval(g,'#44565436',x+6,y,a,b);oval(g,'#454e5038',x,y+3,a-11,b-2);
 }
}
function face(g,p){
 stonePoly(g,p.shade,silhouette);
 stonePoly(g,p.deep,[[18,292],[34,240],[52,205],[61,179],[96,158],[117,125],[142,103],[168,85],[198,79],[226,64],[245,51],[266,46],
  [296,32],[322,39],[349,30],[365,33],[393,52],[420,60],[456,85],[500,100],[535,124],[560,152],[589,163],[614,187],[639,211],
  [657,247],[669,269],[658,282],[631,305],[608,306],[556,304],[490,312],[450,307],[399,317],[333,309],[273,316],[233,305],
  [188,312],[151,309],[105,309],[64,299],[36,303]]);
 // Four buttresses break up the slope. East faces are cool; west rock catches the light.
 stonePoly(g,p.edge,[[36,271],[59,227],[85,201],[96,165],[116,140],[133,121],[138,111],[187,93],[218,74],[241,66],
  [234,116],[216,140],[181,150],[177,171],[152,185],[141,215],[112,227],[93,263],[69,268],[58,293]]);
 stonePoly(g,p.base,[[27,283],[48,235],[77,216],[87,185],[103,179],[116,149],[139,138],[154,116],[177,109],
  [203,84],[230,76],[238,66],[255,76],[248,111],[216,138],[198,149],[187,174],[174,177],[164,205],[133,217],[113,245],
  [94,250],[88,270],[75,278],[52,304],[29,295]]);
 stonePoly(g,p.mid,[[57,254],[71,229],[93,215],[108,182],[125,176],[141,154],[165,149],[182,125],[203,114],[229,86],
  [243,76],[251,77],[242,102],[216,121],[202,136],[180,165],[157,174],[144,193],[125,197],[111,229],[93,237],[85,258]]);
 stonePoly(g,p.shade,[[114,269],[156,223],[171,207],[185,172],[217,157],[235,137],[255,119],[278,72],[272,112],[256,159],
  [235,177],[218,218],[203,235],[184,275],[161,292],[125,300]]);
 stonePoly(g,p.base,[[153,286],[173,251],[186,237],[202,201],[223,183],[229,159],[254,145],[271,118],[283,104],[298,68],[315,56],
  [332,56],[361,35],[382,56],[404,65],[413,86],[404,111],[377,128],[373,151],[346,161],[336,182],[310,199],[302,234],
  [281,253],[271,287],[242,306],[205,300],[186,309]]);
 stonePoly(g,p.mid,[[175,282],[190,254],[206,246],[216,216],[238,203],[249,174],[272,159],[289,128],[300,123],[320,82],
  [332,76],[357,55],[370,52],[389,66],[402,78],[394,97],[367,113],[365,134],[338,145],[325,160],[299,169],[285,198],
  [270,209],[253,243],[230,254],[213,281]]);
 stonePoly(g,p.sun,[[213,231],[229,211],[243,195],[252,174],[278,160],[287,136],[306,128],[324,89],[340,81],[358,61],
  [374,57],[384,66],[376,90],[356,104],[349,120],[331,125],[315,144],[292,155],[280,180],[263,189],[249,210],[230,215]]);
 stonePoly(g,p.edge,[[266,302],[281,271],[305,251],[316,224],[334,206],[342,182],[370,165],[375,143],[401,124],[409,103],
  [432,82],[455,85],[482,110],[505,113],[515,140],[507,166],[485,175],[476,193],[453,204],[441,236],[418,245],[406,273],
  [378,284],[364,307],[321,314],[290,314]]);
 stonePoly(g,p.base,[[304,283],[322,250],[338,240],[355,210],[378,198],[381,174],[404,161],[415,137],[434,122],[438,102],
  [460,91],[480,108],[504,117],[508,143],[489,162],[479,183],[453,194],[442,214],[418,228],[406,253],[382,263],[372,284],
  [338,302],[322,302]]);
 stonePoly(g,p.mid,[[323,264],[341,240],[356,232],[370,204],[388,201],[398,177],[416,166],[425,144],[447,128],[448,112],
  [463,103],[484,113],[497,121],[491,140],[473,149],[467,170],[443,180],[434,198],[407,207],[397,230],[373,243],[356,261]]);
 stonePoly(g,p.shade,[[397,311],[414,285],[440,269],[450,246],[471,232],[480,205],[510,189],[515,167],[537,154],[548,151],
  [567,170],[586,179],[600,201],[615,209],[612,236],[593,254],[572,259],[552,285],[521,289],[504,310],[465,305],[432,317]]);
 stonePoly(g,p.base,[[453,286],[467,260],[495,243],[502,218],[524,207],[535,183],[550,176],[560,162],[577,178],[596,187],
  [602,205],[610,215],[606,232],[584,242],[572,256],[548,262],[535,281],[504,288],[488,299],[470,298]]);
 stonePoly(g,p.mid,[[476,272],[493,251],[514,243],[517,221],[544,208],[553,187],[565,177],[585,186],[591,200],[579,216],
  [562,222],[554,241],[536,249],[531,259],[508,266],[491,279]]);
 stonePoly(g,p.edge,[[529,309],[554,285],[578,276],[589,257],[614,251],[628,228],[647,228],[660,246],[665,267],[656,283],[639,295],
  [612,304],[586,302],[569,308]]);
}
function rockTexture(g,p){
 const reds=p.red;
 // Three unbroken mineral bands, with stepped fractures and warm thin crests.
 const seams=[
  [[46,230],[89,218],[123,222],[145,208],[167,208],[197,188],[222,193],[246,182],[278,186],[294,175],[333,172],[361,157],[389,160],[409,151],[433,158],[462,148],[485,158],[507,153],[531,164],[554,161],[582,176],[609,180]],
  [[78,276],[118,264],[143,268],[166,252],[198,254],[217,244],[250,248],[276,237],[310,240],[341,221],[370,225],[395,217],[422,219],[453,208],[483,211],[512,200],[544,211],[567,207],[600,218],[625,221],[649,237]],
  [[143,143],[166,126],[187,130],[209,119],[239,113],[257,115],[278,98],[303,105],[326,92],[350,97],[379,86],[409,100],[435,101],[461,111],[489,115]]
 ];
 seams.forEach((s,j)=>{
   const top=s.map(([x,y])=>[x,y]),lower=s.map(([x,y],i)=>[x,y+8+(i%3)*2]).reverse();
   stonePoly(g,reds[0],[...top,...lower]);
   stonePoly(g,reds[1],[...top.map(([x,y])=>[x,y+2]),...s.map(([x,y],i)=>[x,y+6+(i%2)*2]).reverse()]);
   for(let i=0;i<s.length-1;i++){
    const [x,y]=s[i],[a,b]=s[i+1];
    if((i+j)%3!==1)stepLine(g,reds[2],x+4,y+2,a-2,b+2,2);
    if(i%4===0)stepLine(g,reds[3],x+8,y+2,x+18,y+Math.sign(b-y)*4+2,2);
   }
 });
 // Squares and bunches are mineral textures, not noise or pasted grit.
 for(let i=0;i<1240;i++){
   const x=Math.floor(hash(i,17)*W/2)*2,y=Math.floor(hash(i,44)*H/2)*2;
   if(!contains(silhouette,x,y)||!contains(silhouette,x+7,y+3)||!contains(silhouette,x-5,y-3))continue;
   const q=hash(i,6),len=(2+Math.floor(hash(i,19)*10))*2;
   if(q<.67){R(g,q<.27?'#54495438':'#f4cf9f33',x,y,len,2);}
   if(i%17===2){
    R(g,p.shade,x,y,len,2);R(g,p.sun,x+2,y-2,len-4,2);R(g,p.deep,x+len-3,y+1,2,4);
   }
 }
 for(const [x,y,d] of [[94,206,11],[156,271,21],[196,180,13],[230,147,10],[275,58,14],[389,80,11],[443,181,14],[484,219,24],[534,160,20],[569,262,19],[607,204,9],[632,248,14]]){
  for(let i=0;i<8;i++){
   const dx=Math.round((hash(x,i)*2-1)*d/2)*2,dy=Math.round((hash(y,i)*2-1)*d/5)*2;
   if(!contains(silhouette,x+dx,y+dy))continue;
   R(g,'#6b6b5b',x+dx,y+dy,6,4);R(g,i%2?'#c29871':'#6f9082',x+dx,y+dy,4,2);
   if(i%3===0)R(g,'#cac193',x+dx+2,y+dy,2,2);
  }
 }
 // Angular fractures belonging to individual rock faces.
 for(const line of [
 [[70,253],[102,241],[113,222],[145,205],[156,184]],[[119,285],[148,265],[167,237],[170,222]],
 [[227,253],[249,247],[270,222],[280,198],[305,181]],[[318,195],[336,180],[347,154],[382,134],[396,109]],
 [[354,283],[372,268],[390,251],[399,222],[424,207]],[[451,246],[471,237],[483,211],[506,199],[529,174]],
 [[549,226],[568,210],[576,196],[588,193]],[[543,295],[562,275],[578,269],[590,256]]
 ]){
  for(let i=1;i<line.length;i++){
    const [x,y]=line[i-1],[a,b]=line[i];stepLine(g,p.edge,x,y,a,b,4);stepLine(g,p.mid,x+4,y,a+4,b,2);
  }
 }
}
function pine(g,x,y,h,c){
 const w=Math.floor(h*.38),left=x-w;
 oval(g,'#47575338',x+4,y+1,w+5,4);
 R(g,'#614f50',x-3,y-17,7,17);R(g,'#aa8567',x-2,y-16,2,13);
 for(let i=0;i<3;i++){
  const Y=y-h+i*Math.floor(h*.21),r=Math.floor(w*(i*.27+.60));
  stonePoly(g,c[0],[[x,Y-3],[x+5,Y+9],[x+r,Y+24],[x+r-4,Y+28],[x-5,Y+25],[x-r,Y+27],[x-r+3,Y+22],[x-5,Y+7]]);
  stonePoly(g,c[1],[[x-1,Y],[x+3,Y+10],[x+r-3,Y+22],[x-4,Y+21],[x-r+4,Y+25],[x-6,Y+11]]);
  stonePoly(g,c[2],[[x-3,Y+6],[x-2,Y+13],[x-10,Y+20],[x-r+5,Y+22],[x-9,Y+15]]);
 }
 R(g,'#b39071',left+2,y-6,9,2);
}
function boulder(g,x,y,rise,sz,p){
 oval(g,'#574d5257',x+3,y+3,sz+4,4);
 stonePoly(g,p.shade,[[x-sz,y],[x-sz+2,y-10],[x-sz+10,y-rise],[x+4,y-rise-4],[x+sz-3,y-rise+4],[x+sz,y-6],[x+sz-4,y+4],[x-sz+6,y+4]]);
 stonePoly(g,p.deep,[[x-sz+2,y],[x-sz+6,y-9],[x-sz+12,y-rise+2],[x+4,y-rise-2],[x+sz-5,y-rise+6],[x+sz-3,y-5],[x+sz-6,y+1]]);
 stonePoly(g,p.mid,[[x-sz+5,y-4],[x-sz+13,y-rise+1],[x+3,y-rise-1],[x+sz-8,y-rise+6],[x+3,y-6],[x-sz+7,y-3]]);
 R(g,p.sun,x-4,y-rise+1,6,2);R(g,p.base,x+3,y-9,6,2);
}
function ledges(g,p,season){
 const foliage=season==='winter'?['#5b746c','#829788','#c2cdbc']:season==='autumn'?['#64745f','#82906a','#aaa578']:['#486f65','#63856f','#92a282'];
 for(const [x,y,r,s] of [[65,289,19,23],[103,277,19,21],[140,307,22,25],[178,301,17,17],[203,310,11,14],[238,306,16,19],[298,313,19,18],[410,311,16,21],[468,299,19,22],[506,309,13,16],[554,298,28,21],[611,303,18,18],[647,293,18,22]]){
  boulder(g,x,y,r,s,p);
  for(let i=0;i<10;i++){
   const dx=Math.floor((hash(x,i)*28-14)/2)*2,dy=Math.floor(hash(y,i)*5/2)*2;
   R(g,p.moss[i%3],x+dx,y+dy,4,2);
  }
 }
 for(const [x,y,h] of [[153,236,34],[201,260,35],[234,204,32],[407,224,33],[517,252,31],[571,247,34],[610,287,40],[105,296,49],[639,287,40]])pine(g,x,y,h,foliage);
 const y=season==='winter'?0:1;
 if(!y){
  for(const [x,z,r] of [[224,53,21],[286,32,28],[320,37,19],[351,26,23],[396,54,21],[450,78,16],[485,90,16]]){
   stonePoly(g,'#a6afb1',[[x-r,z+7],[x-6,z-3],[x+6,z-1],[x+r,z+7],[x+13,z+11],[x+4,z+8],[x-4,z+14],[x-r+4,z+13]]);
   stonePoly(g,'#d7dcd0',[[x-r+4,z+6],[x-6,z-2],[x+6,z],[x+r-2,z+6],[x+2,z+6],[x-4,z+10]]);
  }
 }
}
const mountain=new Map();
function makeSurface(g,w,h){
 if(typeof OffscreenCanvas!=='undefined')return new OffscreenCanvas(w,h);
 const d=g.canvas?.ownerDocument||(typeof document!=='undefined'?document:null);
 if(d){const c=d.createElement('canvas');c.width=w;c.height=h;return c;}
 return null;
}
function bitmap(g,season){
 const key=palettes[season]?season:'spring';
 if(!mountain.has(key)){
  const c=makeSurface(g,W,H);if(!c)return null;
  const q=c.getContext('2d'),p=palettes[key];
  shadowGround(q);face(q,p);rockTexture(q,p);ledges(q,p,key);mountain.set(key,c);
 }
 return mountain.get(key);
}
function timber(g,x,y,w,h,vertical=false){
 R(g,'#584449',x,y,w,h);R(g,'#946958',x+2,y+2,w-4,h-4);
 R(g,'#c89a72',x+2,y+2,vertical?3:w-4,vertical?h-4:3);
 R(g,'#735451',x+w-5,y+4,2,h-7);
 if(vertical)for(let z=9;z<h-5;z+=13){R(g,'#79574f',x+5,y+z,2,7);R(g,'#ae805e',x+6,y+z-2,2,4);}
 else for(let z=11;z<w-5;z+=16){R(g,'#785851',x+z,y+5,9,2);R(g,'#b38969',x+z,y+6,3,2);}
}
function screw(g,x,y){
 R(g,'#5b5458',x-1,y-1,5,5);R(g,'#858385',x,y,3,3);R(g,'#c3aea3',x,y,2,1);
}
function light(g,x,y,beat,night){
 if(night||beat){
  oval(g,'#df9b5731',x+5,y+10,21,21);
  oval(g,'#f9b56534',x+5,y+9,13,14);
 }
 R(g,'#5e4d4d',x+3,y-6,5,8);R(g,'#b28562',x+4,y-5,3,5);
 R(g,'#6e544d',x-1,y,13,16);R(g,'#a37f64',x+1,y+2,9,12);
 R(g,'#e1ae6d',x+3,y+3,5,10);R(g,'#f8d69c',x+4,y+4,3,7);
 R(g,'#ffe9b0',x+5,y+5,1,6);
 R(g,'#725b50',x+4,y+2,1,12);R(g,'#b08a65',x-1,y+15,13,2);
}
function arch(g,originX,originY,o){
 const x=originX+16,y=originY-4;
 const night=(o.minute??600)>=1050;
 const mount=[
 [x-57,y+2],[x-53,y-20],[x-47,y-28],[x-43,y-49],[x-37,y-51],[x-32,y-62],[x-17,y-66],[x-10,y-73],
 [x+6,y-72],[x+13,y-68],[x+27,y-66],[x+36,y-58],[x+44,y-48],[x+49,y-29],[x+55,y-20],[x+58,y+4],
 [x+48,y+13],[x+33,y+18],[x,y+17],[x-31,y+16],[x-47,y+12]
 ];
 oval(g,'#4e4b5358',x,y+17,62,12);stonePoly(g,'#69585b',mount);
 stonePoly(g,'#8e766d',mount.map(([a,b],i)=>[a+(i<8?3:i<16?-3:0),b+3]));
 stonePoly(g,'#b2947e',[[x-42,y-16],[x-35,y-30],[x-36,y-43],[x-23,y-55],[x-10,y-56],[x+1,y-65],[x+15,y-58],[x+26,y-52],[x+36,y-51],
 [x+39,y-31],[x+47,y-18],[x+45,y-12],[x+30,y-22],[x+26,y-38],[x+14,y-45],[x+1,y-48],[x-13,y-41],[x-28,y-29],[x-33,y-16]]);
 for(const [a,b,w,dx] of [[-47,-11,11,0],[-46,-24,14,1],[-39,-38,12,1],[-33,-51,12,1],[-21,-57,12,0],[-7,-61,14,0],[11,-59,13,1],[25,-53,13,1],[33,-44,11,1],[42,-29,11,0],[45,-15,11,0]]){
   R(g,'#76615e',x+a,y+b,w,4);R(g,'#c0a184',x+a+dx,y+b-2,w-3,2);
 }
 // Recessed void and concentric tunnel walls. Depth cues around the converging rail.
 stonePoly(g,'#413943',[[x-37,y+12],[x-36,y-25],[x-27,y-44],[x-16,y-53],[x+9,y-56],[x+24,y-47],[x+34,y-26],[x+36,y+12]]);
 stonePoly(g,'#524853',[[x-29,y+12],[x-28,y-19],[x-21,y-37],[x-10,y-44],[x+9,y-46],[x+22,y-35],[x+27,y-18],[x+28,y+12]]);
 stonePoly(g,'#39333f',[[x-24,y+12],[x-22,y-17],[x-17,y-32],[x-8,y-38],[x+6,y-40],[x+17,y-30],[x+20,y-16],[x+22,y+12]]);
 stonePoly(g,'#342d3b',[[x-17,y+5],[x-15,y-14],[x-11,y-26],[x-5,y-30],[x+6,y-31],[x+12,y-23],[x+14,y-11],[x+15,y+5]]);
 stonePoly(g,'#635461',[[x-32,y+12],[x-11,y-10],[x+9,y-10],[x+35,y+12],[x+35,y+19],[x-32,y+19]]);
 // Rear ribs in the black rock fade by hue, never by blurred gradients.
 stepLine(g,'#6c5960',x-17,y-13,x-17,y-31,3);stepLine(g,'#6c5960',x-17,y-31,x-8,y-37,3);
 stepLine(g,'#6c5960',x+6,y-38,x+15,y-29,3);stepLine(g,'#6c5960',x+15,y-28,x+15,y-14,3);
 stepLine(g,'#766167',x-31,y+10,x-30,y-22,4);stepLine(g,'#766167',x+29,y+10,x+27,y-22,4);
 // Front built lintel, tapered supports, and a carved copper diamond plaque.
 timber(g,x-36,y-46,11,62,true);timber(g,x+25,y-46,11,62,true);
 timber(g,x-38,y-53,76,13);timber(g,x-32,y-42,10,47,true);timber(g,x+22,y-42,10,47,true);
 for(const d of [-1,1]){
  const X=x+d*30; screw(g,X-1,y-48);screw(g,X-1,y-35);screw(g,X-1,y+5);
  stepLine(g,'#b88d69',x+d*32,y-40,x+d*23,y-32,3);
 }
 R(g,'#63504e',x-18,y-65,36,13);R(g,'#9b795f',x-16,y-64,32,11);R(g,'#c9a079',x-14,y-64,28,2);
 R(g,'#88635a',x-14,y-58,28,2);R(g,'#d7b187',x-13,y-60,26,2);
 stonePoly(g,'#956b58',[[x,y-63],[x+5,y-59],[x,y-55],[x-5,y-59]]);
 stonePoly(g,'#deb88b',[[x,y-62],[x+3,y-59],[x,y-56],[x-3,y-59]]);
 const pulse=Number.isFinite(o.time)&&Math.floor(o.time/440)%3===1;
 light(g,x-47,y-30,pulse,night);light(g,x+36,y-30,!pulse,night);
 // Rhythmic sleepers and rails terminate on the continuing apron track below.
 for(let i=0;i<5;i++){
  const Y=y-8+i*6,u=5+i*2;
  R(g,'#50424c',x-u-2,Y,2*u+4,4);R(g,'#8e6e62',x-u-1,Y,2*u+2,2);
 }
 stepLine(g,'#575160',x-3,y-12,x-9,y+7,2);stepLine(g,'#b1a1a0',x-9,y+7,x-9,y+35,2);
 stepLine(g,'#575160',x+3,y-12,x+9,y+7,2);stepLine(g,'#b1a1a0',x+9,y+7,x+9,y+35,2);
 for(const [dx,dy,w] of [[-51,11,12],[-45,17,10],[37,16,14],[45,11,12],[31,22,10]]){
  R(g,'#7c7270',x+dx,y+dy,w,5);R(g,'#b39a81',x+dx+2,y+dy,w-3,2);
 }
}
function track(g,x,y,{tip}){
 const n=x+16,h=tip?23:32;
 for(let v=0;v<h;v+=7){
  R(g,'#67545a33',n-16,y+v+2,32,4);R(g,'#876a5d',n-13,y+v+1,26,4);R(g,'#b39071',n-13,y+v+1,24,2);
  R(g,'#5d5059',n-10,y+v+2,3,1);R(g,'#5d5059',n+8,y+v+2,3,1);
 }
 for(const s of [-1,1]){
  R(g,'#6e6672',n+s*9,y,3,h);R(g,'#b5a3a2',n+s*9,y,1,h);
 }
 if(tip){R(g,'#7c685e',n-13,y+h,28,4);R(g,'#bd9a76',n-12,y+h,26,2);}
}
function cart(g,x,y,o){
 oval(g,'#4f4b5459',x+15,y+27,23,5);
 R(g,'#5f5961',x-5,y+26,41,2);R(g,'#ad9b94',x-4,y+26,40,1);
 for(const a of [x+3,x+25]){
  oval(g,'#505158',a,y+23,6,6);oval(g,'#77777c',a,y+22,4,4);oval(g,'#afa099',a,y+22,2,2);
 }
 stonePoly(g,'#5d565c',[[x-4,y+5],[x+34,y+5],[x+29,y+22],[x+1,y+22]]);
 stonePoly(g,'#ac7f65',[[x-3,y+4],[x+33,y+4],[x+29,y+18],[x+2,y+18]]);
 stonePoly(g,'#594e52',[[x-1,y+4],[x+31,y+4],[x+27,y+9],[x+2,y+9]]);
 for(const [u,v,c] of [[3,5,'#c49b78'],[12,3,'#79968a'],[19,4,'#c38f6f'],[24,6,'#a4a481']]){
  stonePoly(g,c,[[x+u-2,y+v+3],[x+u,y+v],[x+u+4,y+v-2],[x+u+7,y+v+1],[x+u+8,y+v+4]]);
 }
 R(g,'#898585',x-3,y+8,35,3);R(g,'#cbb29c',x-2,y+8,33);
 R(g,'#835f5a',x+2,y+15,28,2);R(g,'#d3a17b',x+3,y+12,26,2);
 for(const u of [4,24]){R(g,'#81908b',x+u,y+9,3,10);screw(g,x+u,y+11);}
 R(g,'#73675d',x+30,y+14,12,3);R(g,'#ad8e71',x+33,y+13,5,1);
 if(o.season==='winter')R(g,'#d4ddd6',x,y+7,11,1);
}
function survey(g,x,y,o){
 oval(g,'#4f4b5442',x+16,y+26,17,4);timber(g,x+7,y+7,5,21,true);timber(g,x+22,y+7,5,21,true);
 timber(g,x+2,y-2,29,20);
 R(g,'#f1d5a4',x+6,y+1,21,12);R(g,'#d4ad81',x+15,y+2,1,10);
 stepLine(g,'#8e8576',x+8,y+8,x+13,y+5,2);stepLine(g,'#a47c6d',x+17,y+9,x+22,y+7,2);
 R(g,'#829181',x+18,y+4,5,2);R(g,'#a9896b',x+9,y+11,8,1);
 screw(g,x+4,y+1);screw(g,x+27,y+1);
}
function specimen(g,x,y,o){
 const p=palettes[o.season]||palettes.spring;
 boulder(g,x+15,y+25,20,19,p);
 for(const [a,b,w] of [[1,16,10],[7,13,8],[12,10,8],[21,8,6]]){
  R(g,p.red[1],x+a,y+b,w,3);R(g,p.red[3],x+a+2,y+b,w-3,1);
 }
 R(g,'#718f82',x+18,y+14,6,4);R(g,'#a5ad8b',x+21,y+14,2,2);
 R(g,'#71927e',x+7,y+20,8,2);R(g,'#b5ae83',x+10,y+20,3,1);
}
const closeObjects={'ridge-mouth':arch,'ridge-track':track,'ridge-cart':cart,'ridge-specimen':specimen,'ridge-survey':survey};
export function drawRidgeDetail(g,kind,x,y,o={}){
 if(kind==='ridge-bedrock')return true;
 if(kind==='ridge-mass'){
  const c=bitmap(g,o.season);
  const sx=o.sx??0,sy=o.sy??0,w=o.w??0,h=o.h??0;
  if(c&&w&&h){g.drawImage(c,sx*T,sy*T,w*T,h*T,x-Math.floor(w/2)*T,y-(h-1)*T,w*T,h*T);}
  return true;
 }
 const fn=closeObjects[kind];
 if(!Object.hasOwn(closeObjects,kind)||!fn)return false;
 g.save();fn(g,Math.round(x),Math.round(y),o);g.restore();return true;
}
