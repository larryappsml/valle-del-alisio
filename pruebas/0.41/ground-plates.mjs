/** Three masonry palettes, four shaped pavers, and hand-placed grain on dock planks. */
const RAMPS={
 farm:['#8e775e','#a8906b','#b9a17c','#cdb68e','#ddc9a0','#ecdbb1'],
 town:['#917860','#a58b6a','#b79b74','#cbb289','#e0c799','#f0d7a8'],
 ridge:['#696169','#806f73','#968182','#af9690','#c1a29a','#d7bda7'],
 winter:['#829391','#99a59d','#acb4a9','#c0c6b7','#d6daca','#e8e7d4']
};
const R=(g,c,x,y,w=1,h=1)=>{g.fillStyle=c;g.fillRect(Math.floor(x),Math.floor(y),w,h);};
const join=[
 [[0,2],[2,0],[12,0],[14,2],[14,7],[12,9],[3,9],[0,7]],
 [[0,1],[4,0],[12,1],[15,3],[14,7],[12,8],[1,8],[0,6]],
 [[0,2],[3,0],[8,0],[11,1],[15,1],[15,6],[12,8],[4,9],[1,8]],
 [[0,0],[11,0],[15,2],[14,8],[7,9],[0,8]]
];
function shape(g,c,p,x,y){
 for(let v=0;v<=10;v++){const t=v+.5,a=[];
  for(let i=0;i<p.length;i++){
   const j=p[i],k=p[(i+1)%p.length];
   if(t>=Math.min(j[1],k[1])&&t<Math.max(j[1],k[1]))a.push(j[0]+(t-j[1])*(k[0]-j[0])/(k[1]-j[1]));
  }
  a.sort((u,v)=>u-v);if(a.length>1)R(g,c,x+Math.ceil(a[0]),y+v,Math.floor(a.at(-1))-Math.ceil(a[0])+1,1);
 }
}
const flaws=[
 [[2,6,3,1],[4,5,4,1],[10,4,2,1],[12,5,1,1]],
 [[8,3,3,1],[8,4,1,2],[1,6,2,1],[3,5,2,1]],
 [[4,3,2,2],[6,4,3,1],[12,7,2,1],[2,7,2,1]],
 [[11,2,2,1],[8,3,3,1],[7,4,2,1],[1,7,4,1]]
];
function paver(g,x,y,w,d,k,p,scale=1){
 const form=join[k].map(([a,b])=>[a*w/16,b*d/10]);
 shape(g,p[0],form,x,y+1);
 shape(g,p[2+k%3],form,x,y);
 shape(g,p[3+k%2],form.map(([a,b])=>[a*.9+1,b*.6]),x,y);
 R(g,p[5],x+Math.round(w*.22),y+1,w-5,1);
 if(k%2===0)R(g,p[4],x+2,y+2,1,2);
 for(const [a,b,u,v] of flaws[k])R(g,p[k===1?2:1],x+Math.floor(a*w/16),y+Math.floor(b*d/10),Math.max(1,Math.floor(u*w/16)),v);
 R(g,p[0],x+3,y+d-1,w-6,1);
}
function stone(g,x,y,o){
 const ridge=o.map==='ridge',p=o.season==='winter'?RAMPS.winter:RAMPS[o.map]||RAMPS.farm,seed=Math.abs(o.seed|0);
 R(g,p[0],x,y,32,32);g.save();g.beginPath();g.rect(x,y,32,32);g.clip();
 if(ridge){
   paver(g,x-4,y,23,14,seed%4,p);paver(g,x+19,y-2,18,14,(seed+1)%4,p);
   paver(g,x-1,y+13,17,13,(seed+2)%4,p);paver(g,x+16,y+11,19,14,(seed+3)%4,p);
   paver(g,x-4,y+26,26,10,(seed+1)%4,p);paver(g,x+22,y+25,14,11,seed%4,p);
 }else{
   for(let j=0;j<3;j++){
    const shift=(j+Math.floor(y/32))%2===1?7:0;
    for(let i=-1;i<=2;i++){const k=(seed+j*3+i*5+10)%4;paver(g,x+16*i+shift,y+j*11,16,11,k,p);}
   }
   if(seed%8===1){R(g,'#726f56',x+18,y+21,3,1);R(g,'#83915e',x+19,y+20,2,1);}
 }
 g.restore();
}
const PLANK=[['#7c503e','#a8724e','#bf8b59','#dda974','#edbb84'],['#745947','#986e50','#b58a62','#ca9f73','#e0b68a'],['#695454','#95706a','#ab8374','#c69b81','#dbc2a4']];
function plank(g,x,y,w,h,n,p){
 R(g,p[0],x,y,w,h);R(g,p[1],x,y,w,h-1);R(g,p[2],x+1,y+1,w-2,h-2);
 R(g,p[3],x+1,y+1,w-3,1);R(g,p[4],x+3,y+1,2+n%13,1);
 const j=(n&1)?3:4,offset=(n*7)%(w-7);
 R(g,p[1],x+3+offset,y+j,3+n%5,1);R(g,p[1],x+2+(n*11)%(w-6),y+2,2+n%3,1);
 if(n%4===0){R(g,p[1],x+7,y+3,4,2);R(g,p[3],x+7,y+3,3);R(g,p[0],x+8,y+4,2);}
 R(g,p[1],x+2,y+h-2,w-5,1);
}
function deck(g,x,y,o){
 const {n,s,w,e}=o.bridge||{},vert=(n||s)&&!(w||e),seed=Math.abs(o.seed|0);
 const colors=o.season==='winter'?PLANK[2]:o.map==='beach'?PLANK[0]:PLANK[1];
 g.save();g.translate(x,y);
 if(vert){g.translate(32,0);g.rotate(Math.PI/2);}
 R(g,colors[0],0,0,32,32);
 for(let j=0;j<4;j++)plank(g,0,8*j,32,8,seed+j,colors);
 if((vert?!e:!n)){R(g,colors[2],0,0,32,2);R(g,colors[4],2,0,28,1);}
 if((vert?!w:!s)){R(g,colors[0],0,30,32,2);R(g,colors[1],1,29,30,1);}
 if((vert?!n:!w))for(const j of [3,11,19,27]){R(g,colors[0],2,j,2,2);R(g,'#c7ab84',2,j,1,1);}
 if((vert?!s:!e))for(const j of [3,11,19,27]){R(g,colors[0],28,j,2,2);R(g,'#c7ab84',28,j,1,1);}
 g.restore();
}
export function drawGroundPlate(g,k,x,y,o={}){
 if(k==='stone')stone(g,x,y,o);
 else if(k==='bridge')deck(g,x,y,o);
 else return false;
 return true;
}
