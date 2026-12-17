#!/usr/bin/env node
import {createServer} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve,dirname,join,extname,sep} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {parseArgs} from 'node:util';
import {axisWindows,pad3x2,attachAtlasCapture} from './model.mjs';
import {TILE_PIXELS} from '../../pixel-grid.mjs';
import {newGame,SEASONS} from '../../engine.mjs';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'../..');
const {values:cfg}=parseArgs({options:{
 out:{type:'string',default:'atlas-capturas'},
 minute:{type:'string',default:'720'},
 season:{type:'string',default:'spring'},
 regions:{type:'boolean',default:false},
 locked:{type:'boolean',default:false},
 help:{type:'boolean',short:'h'}
}});
if(cfg.help){
 console.log('node tools/atlas-panorama/capture.mjs [--out carpeta] [--minute 0..1439] [--season spring|summer|autumn|winter] [--regions] [--locked]');
 process.exit(0);
}
const minute=Number(cfg.minute),season=cfg.season;
if(!Number.isInteger(minute)||minute<0||minute>1439||!SEASONS.some(s=>s.id===season))throw Error('Hora o estación inválida.');
const fresh=newGame(18331);
Object.assign(fresh,{minute,season,bridge:!cfg.locked,umbriaOpen:!cfg.locked});
const dist=resolve(cfg.out);
const mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
let pw;
try{pw=await import(process.env.PLAYWRIGHT_MODULE?pathToFileURL(resolve(process.env.PLAYWRIGHT_MODULE)).href:'playwright');}
catch(e){throw Error('Playwright no está instalado. Consulta README.md de esta herramienta.',{cause:e});}
const {chromium}=pw.default??pw;
const capturedSource=attachAtlasCapture(await readFile(join(root,'game.mjs'),'utf8'));
const server=createServer(async(req,res)=>{
 try{
  const path=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
  const target=resolve(root,'.'+(path==='/'?'/index.html':path));
  if(!target.startsWith(root+sep)||!Object.hasOwn(mime,extname(target)))throw Error();
  const body=path==='/game.mjs'?capturedSource:await readFile(target);
  res.writeHead(200,{'Content-Type':mime[extname(target)],'Cache-Control':'no-store'});
  res.end(body);
 }catch{res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;
try{
 browser=await chromium.launch(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{});
 const context=await browser.newContext({viewport:{width:1536,height:1024},serviceWorkers:'block',reducedMotion:'reduce'});
 await context.addInitScript(s=>{
  if(location.hostname==='127.0.0.1'){
   localStorage.setItem('valle-del-alisio-tilemap-original-v1',JSON.stringify(s));
   localStorage.setItem('alisio-tilemap-original-desktop',JSON.stringify({zoom:1,volume:0,reduced:true}));
  }
 },fresh);
 const page=await context.newPage(),errors=[];
 page.on('pageerror',err=>errors.push(err.message));
 await page.goto('http://127.0.0.1:'+server.address().port,{waitUntil:'load'});
 await page.waitForFunction(()=>!!globalThis.qaAtlas,{},{timeout:20000}).catch(e=>{throw Error(errors.join('\n')||e.message);});
 const setup=await page.evaluate(()=>{
  const {bounds,origins,render}=qaAtlas;
  const canvas=render(0,0);
  return {bounds,origins,w:canvas.width,h:canvas.height,
   version:document.querySelector('meta[name=alisio-version]')?.content};
 });
 // The world image starts at its true world origin; output may be 210×152 casillas, not 3:2.
 const width=setup.bounds.width*TILE_PIXELS,height=setup.bounds.height*TILE_PIXELS;
 const xs=axisWindows(width,setup.w,96),ys=axisWindows(height,setup.h,96),pad=pad3x2(width,height);
 await page.evaluate(async({width,height,setup,xs,ys,unit})=>{
  const out=document.createElement('canvas');out.width=width;out.height=height;
  const ctx=out.getContext('2d',{alpha:false});ctx.imageSmoothingEnabled=false;
  for(const y of ys)for(const x of xs){
   const src=qaAtlas.render(setup.bounds.minX*unit+x.origin,setup.bounds.minY*unit+y.origin);
   ctx.drawImage(src,x.source,y.source,x.size,y.size,x.dest,y.dest,x.size,y.size);
  }
  globalThis.atlasOutput=out;
 },{setup,width,height,xs,ys,unit:TILE_PIXELS});
 if(errors.length)throw Error(errors.join('\n'));
 await mkdir(dist,{recursive:true});
 async function savePNG(name,fn,arg){
  const raw=await page.evaluate(fn,arg),prefix='data:image/png;base64,';
  if(!raw.startsWith(prefix)||raw.length<=prefix.length)throw Error('Captura inválida: '+name);
  await writeFile(join(dist,name),Buffer.from(raw.slice(prefix.length),'base64'));
 }
 await savePNG('mundo-nativo.png',()=>atlasOutput.toDataURL());
 await savePNG('superposicion-3x2.png',({width,height,x,y})=>{
  const c=document.createElement('canvas');c.width=width;c.height=height;
  const g=c.getContext('2d');g.drawImage(atlasOutput,x,y);return c.toDataURL();
 },pad);
 await savePNG('comparativa.png',async()=>{
  const ref=new Image();ref.src='./assets/alisio-valle.png';await ref.decode();
  const c=document.createElement('canvas');c.width=1536;c.height=554;
  const g=c.getContext('2d');g.fillStyle='#252232';g.fillRect(0,0,c.width,c.height);
  g.fillStyle='#fff4d7';g.font='18px system-ui';g.fillText('ILUSTRACIÓN DE REFERENCIA',12,26);
  g.fillText('MUNDO JUGABLE · RENDER NATIVO',780,26);
  g.drawImage(ref,0,42,768,512);
  const w=Math.min(768,512*atlasOutput.width/atlasOutput.height),h=w/atlasOutput.width*atlasOutput.height;
  g.imageSmoothingEnabled=false;g.drawImage(atlasOutput,768+(768-w)/2,42+(512-h)/2,w,h);
  return c.toDataURL();
 });
 if(cfg.regions){
  await mkdir(join(dist,'regiones'),{recursive:true});
  for(const [id,p] of Object.entries(setup.origins)){
   if(!/^[a-z-]+$/.test(id))throw Error('Nombre de distrito inesperado');
   await savePNG('regiones/'+id+'.png',({p,unit,b})=>{
    const c=document.createElement('canvas');c.width=40*unit;c.height=30*unit;
    c.getContext('2d').drawImage(atlasOutput,(p.x-b.minX)*unit,(p.y-b.minY)*unit,c.width,c.height,0,0,c.width,c.height);
    return c.toDataURL();
   },{p,unit:TILE_PIXELS,b:setup.bounds});
  }
 }
 if(errors.length)throw Error(errors.join('\n'));
 await writeFile(join(dist,'captura.json'),JSON.stringify({
  version:setup.version,minute,season,gates:cfg.locked?'cerradas':'abiertas',
  nativeTile:TILE_PIXELS,bounds:setup.bounds,chunks:xs.length*ys.length,native:{width,height},overlay:pad,
  note:'Panorama del exterior continuo. No incluye interiores, Puerto Albor ni guardados personales. 3:2 con relleno transparente, no registro geográfico.'
 },null,2)+'\n');
 console.log('Capturado '+width+'×'+height+' en '+xs.length*ys.length+' fragmentos nativos; archivos en '+dist);
}finally{
 try{if(browser)await browser.close();}finally{await new Promise(r=>server.close(r));}
}
