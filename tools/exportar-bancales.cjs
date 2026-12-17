// node tools/exportar-bancales.cjs suelo.png elementos.png  (requires pngjs)
// Both images must come from the same frame and use world origin (0,0).
const fs=require('node:fs'),assert=require('node:assert/strict');
const {PNG}=require('pngjs');
const version=process.env.ALISIO_VERSION||'0.39';
const planes=process.argv.slice(2).map(p=>PNG.sync.read(fs.readFileSync(p)));
assert.equal(planes.length,2);
const size=16,cols=128,page=cols*88;
const block=(a,x,y)=>{
 const tile=Buffer.alloc(1024);
 for(let j=0;j<size;j++){
  const p=((y*size+j)*a.width+x*size)*4;
  a.data.copy(tile,64*j,p,p+64);
 }
 return tile;
};
const blank=Buffer.alloc(1024);
for(const [side,origin] of [['Oeste',0],['Este',144]]){
 const name='mapa-editor/Alisio-'+side+'-';
 const project=JSON.parse(fs.readFileSync(name+'0.38.6.tilemap.json'));
 const meta=project.metadata;
 meta.name='Valle del Alisio '+version+' · '+side;
 meta.modified=new Date().toISOString();
 assert.deepEqual([meta.width,meta.height,meta.tileSize],[144,192,16]);
 const sets=project.tilesets.slice(0,2);
 let next=sets.at(-1).id+1;
 for(const [index,plane] of planes.entries()){
  assert.deepEqual([plane.width,plane.height],[4608,3072]);
  const layer=project.layers[index],tiles=[],lookup=new Map(),start=next;
  layer.name=layer.name.replace('0.38.6',version);
  layer.data=Array.from({length:192},(_,y)=>Array.from({length:144},(_,x)=>{
   const data=block(plane,x+origin,y);
   if(index===1&&data.equals(blank))return null;
   const key=data.toString('base64');
   if(!lookup.has(key)){lookup.set(key,tiles.length);tiles.push(data)}
   const id=lookup.get(key);
   return {tilesetId:start+Math.floor(id/page),tileX:id%cols,tileY:Math.floor((id%page)/cols)};
  }));
  for(let off=0;off<tiles.length;off+=page){
   const count=Math.min(page,tiles.length-off),rows=Math.ceil(count/cols);
   const img=new PNG({width:cols*size,height:rows*size});
   img.data.fill(0);
   for(let i=0;i<count;i++)for(let row=0;row<16;row++){
    const dest=((Math.floor(i/cols)*16+row)*img.width+i%cols*16)*4;
    tiles[off+i].copy(img.data,dest,row*64,row*64+64);
   }
   const imageData='data:image/png;base64,'+PNG.sync.write(img,{deflateLevel:9}).toString('base64');
   sets.push({id:next++,name:layer.name+' · '+(off/page+1),imageData,autotile:null,pair:false,
    tileWidth:16,tileHeight:16,imageWidth:img.width,imageHeight:img.height,columns:cols,tileCount:cols*rows});
  }
 }
 project.tilesets=sets;
 for(const layer of project.layers)layer.id=next++;
 const file=name+version+'.tilemap.json';
 fs.writeFileSync(file,JSON.stringify(project));
 // Decode the exported JSON and reassemble EVERY cell, including both sides of x=144.
 const saved=JSON.parse(fs.readFileSync(file));
 const decoded=new Map(saved.tilesets.slice(2).map(t=>[t.id,PNG.sync.read(Buffer.from(t.imageData.split(',')[1],'base64'))]));
 for(const [i,p] of planes.entries())for(let y=0;y<192;y++)for(let x=0;x<144;x++){
  const t=saved.layers[i].data[y][x],actual=t?block(decoded.get(t.tilesetId),t.tileX,t.tileY):blank;
  assert(actual.equals(block(p,x+origin,y)),side+' '+i+' '+x+','+y);
 }
 console.log(file,fs.statSync(file).size,'bytes, 55296 tiles verified');
}
