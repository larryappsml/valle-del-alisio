import {pieces} from './taller-rects.mjs';
import {Buf,crownShadow} from './arbolado.mjs';
import {breezeFrame,drawMovingFabric,drawRootedSprite,millRotorFrame} from './sprite-motion.mjs';

let rotor;
if(typeof Image!=='undefined'){
 rotor=new Image();
 rotor.src=new URL('./assets/rotor-molino.png',import.meta.url).href;
}
const rooted=new Set(['weeds',66,248,295,331]);
const fabrics=new Map([[30,[8,1,false]],['villa-tendedero-de-lino',[13,11,true]],['villa-tendedero-patio',[10,9,true]]]);

let image;
if(typeof Image!=='undefined'){
 image=new Image();
 image.src=new URL('./assets/alisio-taller.png',import.meta.url).href;
 try{await image.decode()}catch{image=null}
}
const trees=new Map(),movingTrees=new WeakMap();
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
export function drawTallerTree(g,tree,x,y,time=0,seed=0,rain=false){
 const {img,ox,oy}=tree,frame=breezeFrame(time,seed,rain);
 const u=Math.round(x-ox),v=Math.round(y-oy);
 if(!frame){g.drawImage(img,u,v);return;}
 let snapshots=movingTrees.get(tree);
 if(!snapshots){snapshots=new Map();movingTrees.set(tree,snapshots);}
 let plate=snapshots.get(frame);
 if(!plate&&typeof document!=='undefined'){
  plate=document.createElement('canvas');plate.width=img.width+4;plate.height=img.height;
  const p=plate.getContext('2d');p.imageSmoothingEnabled=false;
  drawRootedSprite(p,img,0,0,img.width,img.height,2,0,frame);
  snapshots.set(frame,plate);
 }
 if(plate)g.drawImage(plate,u-2,v);
 else drawRootedSprite(g,img,0,0,img.width,img.height,u,v,frame);
}
export function drawTaller(g,key,u,v,hero,time=0){
 const frame=pieces[key];
 if(!image||!frame)return false;
 const [sx,sy,w,h,ax,ay]=frame;
 const x=Math.round(u-ax),y=Math.round(v-ay);
 if(key==='mill'&&time>0&&rotor?.complete&&rotor.naturalWidth===1536){
  const i=millRotorFrame(time);
  g.drawImage(rotor,i*64,0,64,64,Math.round(u-32),Math.round(v-64),64,64);
 }else if(rooted.has(key)){
  drawRootedSprite(g,image,sx,sy,w,h,x,y,breezeFrame(time,Math.trunc(u+v),hero?.rain));
 }else if(fabrics.has(key)){
  drawMovingFabric(g,image,sx,sy,w,h,x,y,breezeFrame(time,Math.trunc(u+v),hero?.rain),fabrics.get(key));
 }else if(key===144&&time>0){
  // Existing stone ring and wood stay put; only the top of the original flame shifts.
  const beat=Math.floor((time+u*5)/92)%6,shift=[0,1,1,0,-1,-1][beat],lift=[0,-1,0,1,0,-1][beat];
  g.drawImage(image,sx,sy,w,13,x+shift,y+lift,w,13-lift);
  g.drawImage(image,sx,sy+13,w,h-13,x,y+13,w,h-13);
 }else if(key===332&&time>0){
  const heave=[0,0,1,0,-1,0][Math.floor(time/220+u*.035)%6];
  g.drawImage(image,sx,sy,w,h,x,y+heave,w,h);
 }else g.drawImage(image,sx,sy,w,h,x,y,w,h);
 if(key===0&&hero?.lamplight){
  // Lantern pane only, behind the existing mullion rhythm; no new light geometry.
  const phase=time>0?Math.floor(time/105)%20:0;
  const pane=Math.round(3*(.5+.5*Math.sin(phase*Math.PI/10)));
  g.save();g.globalCompositeOperation='lighter';
  g.globalAlpha*=Math.min(.32,.08+hero.lamplight*.24);
  g.fillStyle='#ffcb59';
  g.fillRect(x+25+pane*7,y+29,4,10);
  g.fillStyle='#fff0a5';
  g.fillRect(x+26+pane*7,y+31,2,4);
  g.restore();
 }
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
