// Canopies built in native pixels, over atlas trunks. Light from upper left.
const palettes=[
 ['#152e2b','#104532','#156033','#318230','#6aa527','#a7ce2d','#e1ef6a'],
 ['#102935','#113f39','#176446','#268549','#42a348','#85c93c','#c7e75a'],
 ['#4f2843','#82355b','#b54a77','#db6396','#f593bf','#ffc4dc','#fff2eb'],
 ['#183433','#214934','#447036','#6e9522','#9eba1d','#dbdc33','#fff287'],
 ['#402439','#7b422c','#a04824','#cf631d','#eb8f23','#ffbe38','#ffdf77'],
 ['#19304b','#2d4565','#557591','#839db3','#a5c3d6','#d9e8ef','#fffaff']
];
const sprites=new Map();
export function crown(g,o,season){
 const v=(o.x*173+o.y*47)%13;
 const pine=[148,149,150].includes(o.id);
 const p=season==='winter'?5:pine?1:season==='autumn'?4:o.id===146?2:v%3===0?3:v%2;
 const key=[p,pine,v,o.id===147].join('/');
 if(!sprites.has(key)){
  const c=document.createElement('canvas');c.width=80;c.height=88;
  const h=c.getContext('2d'),colors=palettes[p];
  let seed=v*227+39;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)>>>8)/16777216;
  const dot=(x,y,w,t,k)=>{h.fillStyle=colors[k];h.fillRect(Math.floor(x),Math.floor(y),w,t)};
  const tuft=(x,y,r,k)=>{
   for(let j=-r;j<=r;j++){
    const dx=Math.round(Math.sqrt(r*r-j*j)*1.12+rand()*1.5);
    dot(x-dx-1,y+j,2*dx+3,2,0);
    dot(x-dx,y+j,2*dx+1,1,Math.max(1,k-(j>r*.38?1:0)));
   }
   for(let i=0;i<r*3;i++){
    const a=rand()*6.28,d=Math.sqrt(rand())*(r-1),u=Math.sin(a)*d,b=Math.cos(a)*d;
    const shade=Math.min(6,Math.max(1,k+Math.floor(rand()*2.2-(u+b)/r)));
    dot(x+u,y+b,2,2,shade);dot(x+u-1,y+b+1,3,1,shade);
   }
  };
  if(pine){
   for(let j=0;j<7;j++){
    const r=17-j*2,y=63-j*8;
    for(let i=-r;i<=r;i+=3)tuft(40+i,y+Math.abs(i)*.45,3+Math.floor(rand()*3),i>2?1:3);
   }
  }else{
   const r=21+v%6;
   for(let j=0;j<3;j++)for(let i=0;i<16;i++){
    const a=i*.3927+j*.17,d=r*(1-j*.32)+rand()*8-4,u=Math.sin(a)*d,b=Math.cos(a)*d*.68;
    tuft(40+u,51+b-j*6,4+Math.floor(rand()*6),Math.min(5,2+j+(u+b<-5?1:0)));
   }
   for(let i=0;i<150;i++){
    const a=rand()*6.28,d=Math.sqrt(rand())*r;
    const u=Math.cos(a)*d,b=Math.sin(a)*d*.75;
    dot(40+u,46+b,1+Math.floor(rand()*3),2,Math.min(6,Math.max(1,Math.floor(4+rand()*3-(u+b)/12))));
   }
   if(o.id===147)for(let i=0;i<18;i++){
    const x=16+rand()*44,y=39+rand()*23;
    h.fillStyle='#bd461d';h.fillRect(x|0,y|0,4,4);h.fillStyle='#ffcb33';h.fillRect(x|0,y|0,3,2);
   }
  }
  sprites.set(key,c);
 }
 g.drawImage(sprites.get(key),16*o.x-32,16*o.y-72);
}
