const fs=require("fs"),http=require("http"),path=require('path');
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const server=http.createServer((req,res)=>{
 const file=path.resolve('.'+req.url.split('?')[0]);
 if(!file.startsWith(process.cwd()+path.sep)||!fs.existsSync(file)||fs.statSync(file).isDirectory())return res.writeHead(404).end();
 const type={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml'}[path.extname(file)];
 res.setHeader('content-type',type||'application/octet-stream');
 if(file.endsWith('game.mjs'))return res.end(fs.readFileSync(file,'utf8')
 +'\nwindow.qa={state,foot,go(x,y){const c=worldCell(x,y,state);state.location=c.map;pos(c.x,c.y);state.minute=640;updateHUD();render(0,0);return [c.walkable,foot()]}};');
 fs.createReadStream(file).pipe(res);
});
server.listen(0,'127.0.0.1',async()=>{
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',headless:true});
try{
 const page=await browser.newPage({viewport:{width:1080,height:704},serviceWorkers:'block'});
 page.on('pageerror',e=>console.log(e.message));
 await page.goto('http://127.0.0.1:'+server.address().port+'/index.html');
 await page.locator('#start-direct').click({timeout:18000});
 await page.evaluate(()=>Object.assign(qa.state,{bridge:true,umbriaOpen:true}));
 await page.waitForTimeout(5350);
 const move=async(x,y)=>page.evaluate(([x,y])=>qa.go(x,y),[x,y]);
 for(const [x,y,key,goal] of [[48,121,'ArrowUp',116],[82,116,'ArrowDown',121],[87,74,'ArrowUp',70],[22,29,'ArrowDown',36],[61,71,'ArrowDown',73],[43,104,'ArrowDown',111],[166,82,'ArrowRight',191],[120,121,'ArrowRight',147],[120,137,'ArrowRight',150],[129,151,'ArrowRight',157],[255,123,'ArrowDown',129],[18,35,'ArrowUp',34]]){
  const first=await move(x,y),axis=key==='ArrowRight'?'x':'y';
  assert.ok(first[0]);
  await page.keyboard.down(key);
  try{await page.waitForFunction(([axis,goal,sign])=>sign*(qa.foot()[axis]-goal)>=0,[axis,goal,key==='ArrowUp'?-1:1],{timeout:7600})}catch(error){throw new Error('Paso bloqueado '+[x,y,key,goal],{cause:error})}
  await page.keyboard.up(key);console.log(first,key,goal,await page.evaluate(()=>qa.foot()));
 }
 {
 await page.keyboard.press('e');await page.waitForTimeout(500);
 console.log('mina',await page.evaluate(()=>[qa.state.location,document.querySelector('dialog[open]')?.innerText.slice(0,100)]));
 await page.getByText('Entrar por el piso 1',{exact:true}).click({timeout:4000});
 await page.waitForTimeout(500); assert.equal(await page.evaluate(()=>qa.state.location),'mine');
 await page.keyboard.down('ArrowDown');await page.waitForTimeout(340);await page.keyboard.up('ArrowDown');
 await page.keyboard.press('e');await page.waitForTimeout(350);
 assert.equal(await page.evaluate(()=>qa.state.location),'ridge');
 await page.keyboard.press('Escape');

}
}finally{await browser.close();server.closeAllConnections();server.close()}
})
