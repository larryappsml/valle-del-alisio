// Saca del proyecto (plano-suelo.mjs) las baldosas de suelo de 16 × 16 que necesita el TMX:
// hierba, tierra y agua, más los 16 casos de esquina hierba/tierra y hierba/agua.
// No dibuja nada nuevo: llama a los mismos pintores que el juego, con un campo de esquinas.
import {paintGround} from '../../../plano-suelo.mjs';
import fs from 'node:fs';
const T=16;
function tile(tx,ty,fn){const img={data:new Uint8ClampedArray(T*T*4)};paintGround(img,tx,ty,1,1,'spring',1,fn);return img.data;}
// Busca casillas «tranquilas» donde la textura no cambia de mancha, para que repitan sin costura.
function calm(k,from){
 for(let n=0;n<4000;n++){const tx=from+(n%60),ty=from+Math.floor(n/60);
  const d=tile(tx,ty,()=>({k,d:3}));const c=new Map();
  for(let i=0;i<d.length;i+=4){const key=d[i]+','+d[i+1]+','+d[i+2];c.set(key,(c.get(key)||0)+1);}
  let grey=false;for(let i=0;i<d.length;i+=4)if(Math.max(d[i],d[i+1],d[i+2])-Math.min(d[i],d[i+1],d[i+2])<40)grey=true;
  const top=Math.max(...c.values());if(!grey&&top>T*T*(k==='water'?.55:.8))return [tx,ty];}
 throw Error('sin casilla tranquila '+k);
}
const spots={grass:calm('grass',400),path:calm('path',900),water:calm('water',1400)};
// Campo de esquinas: bilineal de ±1 con un vaivén que se anula en el borde de la baldosa.
const wobble=(u,v,s)=>Math.sin(Math.PI*u)*Math.sin(Math.PI*v)*(.14*Math.sin(u*9.1+v*5.3+s)+.1*Math.sin(v*11.7-u*4.1+s*2));
function corner(a,b,tl,tr,bl,br,seed){
 const [tx,ty]=spots[b==='water'?'water':b];
 return tile(tx,ty,(x,y)=>{const u=x-tx,v=y-ty;
  const f=(tl*(1-u)*(1-v)+tr*u*(1-v)+bl*(1-u)*v+br*u*v)+wobble(u,v,seed);
  return f>0?{k:b,d:f*.5}:{k:a,d:-f*.5};});
}
const tiles=[],names=[];
for(let i=0;i<4;i++){const [tx,ty]=spots.grass;tiles.push(tile(tx+i*3,ty,()=>({k:'grass',d:3})));names.push('hierba'+i);}
for(const b of ['path','water'])for(let m=0;m<16;m++){
 const s=v=>m>>v&1?1:-1;tiles.push(corner('grass',b,s(3),s(2),s(1),s(0),m*1.7));names.push(b+'-'+m.toString(2).padStart(4,'0'));
}
// Relleno provisional, también del proyecto, hasta tener las piezas de acantilado:
// peña (rockPx), nieve (snowPx) y la escalera de piedra de la rama claude/alisio-relieve.
for(let i=0;i<4;i++){tiles.push(tile(700+i*5,700,()=>({k:'rock',d:3})));names.push('provisional-pena'+i);}
for(let i=0;i<2;i++){tiles.push(tile(300+i*7,300,()=>({k:'snow',d:3})));names.push('provisional-nieve'+i);}
{const d=new Uint8ClampedArray(T*T*4),hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
 const bar=(x,y,w,h,c)=>{const [r,g,b]=hex(c);for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){const o=(j*T+i)*4;d[o]=r;d[o+1]=g;d[o+2]=b;d[o+3]=255;}};
 for(let j=0;j<16;j+=4){bar(0,j,16,1,'#efe2cf');bar(0,j+1,16,2,'#cdbba6');bar(0,j+3,16,1,'#7d6a62');bar(5+j%7,j+1,3,1,'#b8a590');}
 tiles.push(d);names.push('provisional-escalera');}
const cols=8,rows=Math.ceil(tiles.length/cols);
fs.writeFileSync(process.argv[2],JSON.stringify({cols,rows,names,spots,px:tiles.map(t=>Array.from(t))}));
console.log(tiles.length,'baldosas',JSON.stringify(spots));
