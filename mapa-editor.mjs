import {IMPORTACION,OBJETOS} from './mapa-editor-datos.mjs';
import {terrainAt as terrenoEditor} from './mapa-editor-relieve.mjs';
const world={width:288,height:192,split:144}; // indexed exactly as in the two native editor documents
const T=32, P=16;
const image=path=>{
 if(typeof Image==='undefined')return null;
 const i=new Image();i.src=new URL(path,import.meta.url).href;return i;
};
const terrain=['oeste','este'].map(q=>image('./assets/mapa-editor/terreno-'+q+'.png'));
const props=image('./assets/mapa-editor/detalles.png');
const present=i=>!!(i?.complete&&i.naturalWidth);
const rows=new Map();
for(const [x,y,high,cells,name] of OBJETOS){
 const set=rows.get(y)||[];
 const [l,r,t]=[Math.min(...cells.map(q=>q[0])),Math.max(...cells.map(q=>q[0])),Math.min(...cells.map(q=>q[1]))];
 set.push({kind:'tilemap-piece',x,y:y+(high?.85:.22),depthRow:y,name,cells,bounds:{l,r,t}});
 rows.set(y,set);
}
export function importedMaterial(x,y,current){
 const legacy=terrenoEditor(x,y);
 // Align only collision-bearing substrates. Stairs, bridges, doors, objects and
 // protected farm cells continue to use their existing explicit game rules.
 if(legacy.k===current)return current;
 if(legacy.k==='water'||legacy.k==='rock'||current==='water'||current==='rock')return legacy.k;
 return current;
}
export function paintEditorGround(g,box){
 if(!terrain.every(present)||!present(props))return false;
 const l=Math.max(0,box.left),t=Math.max(0,box.top);
 const r=Math.min(world.width,box.right+1),b=Math.min(world.height,box.bottom+1);
 if(b<=t)return true;
 for(let k=0;k<terrain.length;k++){
  const o=k*world.split, u=Math.max(l,o), v=Math.min(r,o+world.split);
  if(u>=v)continue;
  const w=v-u,h=b-t;
  g.drawImage(terrain[k],(u-o)*P,t*P,w*P,h*P,u*T,t*T,w*T,h*T);
 }
 return true;
}
export function editorObjects(box){
 const out=[];
 for(let y=Math.max(0,box.top-1);y<=Math.min(world.height-1,box.bottom+8);y++){
  for(const a of rows.get(y)||[]){
   if(a.bounds.r<box.left||a.bounds.l>box.right||a.bounds.t>box.bottom)continue;
   out.push(a);
  }
 }
 return out;
}
export function drawEditorObject(g,o){
 if(!present(props))return;
 for(const [x,y,i] of o.cells){
  const u=(i%IMPORTACION.atlasColumnas)*P,v=Math.floor(i/IMPORTACION.atlasColumnas)*P;
  g.drawImage(props,u,v,P,P,x*T,y*T,T,T);
 }
}
