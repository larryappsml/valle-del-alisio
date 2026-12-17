import test from 'node:test';
import assert from 'node:assert/strict';
import {terrainAt} from '../relieve.mjs';
import {worldCell} from '../valle.mjs';
import {paintGround} from '../plano-suelo.mjs';
import {makeReliefProfile,paintRelief,ridgeFaceAt,treads} from '../terrazas-relieve.mjs';
const open={bridge:true,umbriaOpen:true,umbriaShrineOpen:true};
const read=(x,y)=>worldCell(x,y,open);
test('Bocas redondeadas del canal y ribera continua, sin fila de agua de lado a lado',()=>{
 assert.equal(terrainAt(112.6,109.5).k,'grass');
 assert.equal(terrainAt(129.5,110).k,'water');
 for(let y=121;y<192;y+=.25){
  const wet=[];
  for(let x=119;x<155;x+=.2)if(terrainAt(x,y).k==='water')wet.push(x);
  assert(wet.length>25);
  assert(Math.abs(wet.at(-1)-wet[0]-.2*(wet.length-1))<.001);
 }
});
test('Las redes de senderos alcanzan de verdad las rampas y ambos extremos de los puentes centrales',()=>{
 for(const y of [138,152]){
  const over=Array.from({length:51},(_,i)=>read(i+106,y)).filter(c=>c.ground==='bridge');
  assert(over.length>=20);
  for(const [x,dir] of [[over[0].wx,-1],[over.at(-1).wx,1]]){
   const landing=read(x+dir,y);
   assert(landing.walkable, `Desembarco bloqueado ${x},${y}`);
   assert(['path','pave','bridge'].includes(landing.ground),`El camino no llega a ${x},${y}`);
  }
 }
 assert.equal(ridgeFaceAt(36,72,read)?.style,2);
 assert.equal(ridgeFaceAt(32,72,read),null);
});
test('Texturas de ribera y tierra idénticas a ambos lados de los límites de render',()=>{
 const img=(w,h)=>({data:new Uint8ClampedArray(w*h*4)});
 for(const [x,y] of [[119,119],[124,147],[196,135],[37,28]]){
  const big=paintGround(img(64,64),x,y,4,4,'spring',1,terrainAt).data;
  for(let j=0;j<2;j++)for(let i=0;i<2;i++){
   const little=paintGround(img(32,32),x+i*2,y+j*2,2,2,'spring',1,terrainAt).data;
   for(let p=0;p<32;p++){
    const offset=((j*32+p)*64+i*32)*4;
    assert.deepEqual(little.subarray(p*128,(p+1)*128),big.subarray(offset,offset+128));
   }
  }
 }
});
test('Las cornisas auténticas cruzan el límite del bloque sin pintar sobre el hueco de escalera',()=>{
 const draw=(y)=>{
  const pixels=new Map();
  const g={fillRect(x,v,w,h){for(let j=v;j<v+h;j++)for(let i=x;i<x+w;i++)if(j>=0&&j<256)pixels.set(i+j*256,this.fillStyle);}};
  paintRelief(g,224,y,'spring',(x,wy)=>x>=228&&x<=232&&wy===48?{ground:'stair',paint:'stair'}:wy===48?{ground:'rock',paint:'rock'}:{ground:'grass'});
  return pixels;
 };
 const above=draw(32),below=draw(48);
 assert(above.has(10+255*256)&&below.has(10));
 assert(!above.has(104+255*256)&&!below.has(104));
});
test('Las falsas escaleras entre puerto y marisma son sendero a ras de suelo',()=>{
 for(const [x,y] of [[115,153],[115,158],[117,168],[120,175]]){
  assert.equal(terrainAt(x+.5,y+.5).k,'path');
  assert.equal(read(x,y).ground,'path');
  assert(read(x,y).walkable);
 }
});
test('La huella de la sierra se conserva junto al tramo empinado',()=>{
 for(const [x,y] of [[42,17],[46,39],[87,50]])assert.equal(read(x,y).ground,'stair');
 for(const [x,y] of [[38,19],[43,39],[42,39]])assert.equal(read(x,y).walkable,false);
});
test('La sombra del pie se apoya en el suelo del siguiente bloque sin una franja recta',()=>{
 const terrain=(x,y)=>({k:y<16.45+Math.sin(x*.77)*.28?'rock':'grass'});
 const a=makeReliefProfile(0,0,terrain),b=makeReliefProfile(0,16,terrain),c=makeReliefProfile(16,16,terrain);
 const near=a(0,255),below=b(0,0);
 assert.equal(near.toe,below.toe+1);
 assert.notEqual(b(4,3).toe,b(126,3).toe);
 assert.deepEqual(c(0,5),makeReliefProfile(16,16,terrain)(0,5));
 assert.equal(treads(read(42,14)),false);
 assert.equal(treads(read(42,17)),true);
});
