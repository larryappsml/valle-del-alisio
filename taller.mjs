import {pieces} from './taller-rects.mjs';
import {Buf,crownShadow} from './arbolado.mjs';

let image;
if(typeof Image!=='undefined'){
 image=new Image();
 image.src=new URL('./assets/alisio-taller.png',import.meta.url).href;
 try{await image.decode()}catch{image=null}
}
const trees=new Map();
export function treeKey(id,season,variant,small){
 let i;
 if(id===151)i=11;
 else if(id===148)i=season==='winter'?15:[8,9,10][variant%3];
 else if(season==='winter')i=14;
 else if(id===198)i=3;
 else if(id===147||id===558)i=id===147?6:7;
 else if(season==='autumn')i=12+variant%2;
 else if(id===146&&season==='spring')i=4+variant%2;
 else i=[0,1,2,0,3,1,0,3,2][variant];
 return 't'+i+'_'+(small?44:[56,68,76,68,56][variant%5]);
}
export function tallerTree(id,season,variant,small){
 if(!image)return null;
 const key=treeKey(id,season,variant,small);
 if(trees.has(key))return trees.get(key);
 const [x,y,w,h,ox,oy]=pieces[key];
 const img=document.createElement('canvas');img.width=w;img.height=h;
 const pen=img.getContext('2d');pen.drawImage(image,x,y,w,h,0,0,w,h);
 const buf=new Buf(w,h);
 buf.d.set(pen.getImageData(0,0,w,h).data);
 const shade=crownShadow(buf,ox,oy);
 const tree={img,buf,ox,oy,shade:shade.mask.canvas(),sx:shade.ox};
 trees.set(key,tree);
 return tree;
}
export function drawTaller(g,key,u,v,hero){
 const frame=pieces[key];
 if(!image||!frame)return false;
 const [sx,sy,w,h,ax,ay]=frame;
 const x=Math.round(u-ax),y=Math.round(v-ay);
 g.drawImage(image,sx,sy,w,h,x,y,w,h);
 const glow=pieces['lit'+key];
 if(glow&&hero?.lamplight){
  const fade=Math.min(1,Math.max(0,(1350+Math.floor(u/16)*17%90-hero.minute)/24));
  if(fade){
   g.save();g.globalCompositeOperation='lighter';g.globalAlpha*=fade*hero.lamplight*.49;
   g.drawImage(image,glow[0],glow[1],w,h,x,y,w,h);
   g.restore();
   hero.lights.push({style:'window',x:u*2,y:v*2-Math.round(ay*.77),power:fade});
  }
 }
 return true;
}
