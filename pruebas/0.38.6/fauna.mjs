import {faunaFrames} from './fauna-frames.mjs';
import {ART_UNITS_PER_PIXEL as U,snapArt} from './pixel-grid.mjs';

const FISH={trout:'trucha',carp:'carpa',smelt:'pejerrey',inkfish:'pez-tinta',minnow:'alevin',eel:'anguila'};
const MINES={slime:'baba-aceite',bat:'murcielago-de-la-sima',spirit:'espiritu-cuarzo'};
const DIRS=new Set(['right','left','up','down']);
const STEP=['walk1','walk2','walk3','walk4'],PECK=['peck0','peck2','peck4','peck2'];
const ALERT=['warn0','warn1','warn2','warn1'],SPIRIT_IDLE=['idle0','idle1'];
const duration=(ms,t)=>Math.floor(t/ms);
const maybe=(d,seq)=>seq[((d%seq.length)+seq.length)%seq.length];
const direction=(o,fallback)=>DIRS.has(o.direction)?o.direction:fallback;
let img=null;
function getImage(){
 if(!img&&typeof Image!=='undefined'){
  img=new Image();
  img.src=new URL('./assets/fauna-atlas.png',import.meta.url).href;
 }
 return img?.complete&&img.naturalWidth?img:null;
}
export function faunaPose(k,o={}){
 const moving=typeof o.time==='number'&&Number.isFinite(o.time)&&o.time>0;
 const t=moving?o.time+(Number.isFinite(o.seed)?Math.abs(o.seed)*19:0):0;
 const dir=direction(o,'right');
 if(k==='chicken'||k==='duck'){
  const id=k==='duck'?'pata-marroqui':o.coat==='brown'?'gallina-parda':'gallina-blanca';
  let action='idle',face=dir;
  if(moving&&o.motion==='walk')action=maybe(duration(175,t),STEP);
  if(moving&&k==='chicken'&&o.motion==='peck'){
   action=maybe(duration(195,t),PECK);face=dir==='left'?'left':'right';
  }
  if(k==='chicken'&&o.motion==='sleep'){
   action='sleep'+(moving?duration(600,t)%2:0);face=dir==='left'?'left':'right';
  }
  return {id,face,action};
 }
 if(k==='enemy'&&Object.hasOwn(MINES,o.type)){
  const id=MINES[o.type],face=dir==='left'?'left':'right';
  const attacking=moving&&Number.isFinite(o.lunge),p=attacking?Math.min(1,Math.max(0,o.lunge)):0;
  let action,shadow=false;
  if(o.type==='slime'){
   action=o.alert?'load1':attacking?(p<.22?'jump1':p<.61?'jump2':p<.83?'jump3':'land0'):moving?'idle'+duration(330,t)%2:'idle0';
  } else if(o.type==='bat'){
   shadow=true;action=o.alert?'warn'+(moving?duration(160,t)%2:0):'flight'+(moving?duration(attacking?65:118,t)%6:0);
  } else {
   shadow=true;action=o.alert?'warn'+(moving?duration(230,t)%2:0):attacking?'attack'+(1+Math.min(2,Math.floor(p*3))):maybe(moving?duration(420,t):0,SPIRIT_IDLE);
  }
  return {id,face,action,shadow,warning:o.alert?maybe(moving?duration(125,t):0,ALERT):null};
 }
 if(k==='fish'&&Object.hasOwn(FISH,o.type)){
  const id=FISH[o.type],face=dir==='right'?'right':'left';
  if(o.fishingIcon)return {id:id+'-icono',face:'left',action:'icon'};
  // The hero already renders the rod and line: use the swim strip in the
  // retrieval animation to avoid showing a second piece of line on the fish.
  return {id:id+'-perfil',face,action:'swim'+(moving?duration(126,t)%6:0)};
 }
 return null;
}
export function resolveFaunaFrame(id,face,action){
 const frames=faunaFrames[id];if(!frames)return null;
 const authored=frames[face+'/'+action];
 if(authored)return {frame:authored,flip:false};
 const side=face==='left'?'right':face==='right'?'left':null;
 const opposite=side&&frames[side+'/'+action];
 if(opposite)return {frame:opposite,flip:true};
 return null;
}
function stamp(g,im,s,anchorX,anchorY){
 if(!s)return false;
 const [sx,sy,w,h,ax,ay]=s.frame;
 const x=snapArt(anchorX-ax*U),y=snapArt(anchorY-ay*U);
 g.save();g.imageSmoothingEnabled=false;
 if(s.flip){
  // Source anchor is the same native reference for mirrored and non-mirrored
  // states; mirror around its exact logical position, not the crop centre.
  g.translate(snapArt(anchorX)*2,0);g.scale(-1,1);
 }
 g.drawImage(im,sx,sy,w,h,x,y,w*U,h*U);
 g.restore();return true;
}
export function drawFauna(g,k,x,y,o={}){
 const pose=faunaPose(k,o);if(!pose)return false;
 const f=resolveFaunaFrame(pose.id,pose.face,pose.action);if(!f)return false;
 const im=getImage();if(!im)return false; // Preload/decode and offline cache misses keep the existing fallback.
 const icon=o.fishingIcon&&k==='fish';
 const bottom=icon?23:k==='fish'?21:26;
 if(pose.shadow)stamp(g,im,resolveFaunaFrame('sombra-vuelo','side','shadow0'),x+16,y+26);
 stamp(g,im,f,x+16,y+bottom);
 if(pose.warning)stamp(g,im,resolveFaunaFrame('senal-golpe-aviso-fuga','right',pose.warning),x+27,y+1);
 return true;
}
