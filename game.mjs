import {settings,binding,options,storage,sound,play} from './desktop.mjs'
import {arm,commit,accent,fishingLine,duration} from './motion.mjs'
import {meadow,isWild} from './illustration.mjs'
import * as E from './engine.mjs';
import {schedule,MAPS,LANDMARKS,SPAWN,BRIDGE,GROUND_SIZE as T,getMap,groundAt,canWalk,interactAt,exitAt} from './map.mjs';
import {drawTile as baseTile,drawObject as baseObject} from './art.mjs';
import {resolution,interior,sprite,terrain,person as drawPerson} from './atelier.mjs';
function drawTile(...args){if(!terrain(...args))baseTile(...args)}
function drawObject(...args){if(!drawWorkshop(...args)&&!drawLandmark(...args)&&!sprite(...args))baseObject(...args)}
import {decorateTile,castPixelShadow} from './scenery.mjs';
import {waterCurrent} from './shore-art.mjs';
import {CHAPTERS,loadLandmarks,visit,refresh} from './arrival.mjs';
import * as W from './workshop.mjs';
import {drawWorkshop} from './workshop-art.mjs';
import {drawLandmark} from './landmarks-art.mjs';
import {villageVoice} from './village-voices.mjs';
import {toolEmblems,panelEmblems} from './ui-icons.mjs';
const $=id=>document.getElementById(id);
const ui=Object.fromEntries(['world','area','calendar','clock','money','quest-text','energy','energy-text','health','toast','taskline','near-label','journal','map','bag','act','joystick','thumb','hotbar','panel','panel-kicker','panel-title','panel-body','close','splash','start'].map(id=>[id,$(id)]));
const ctx=ui.world.getContext('2d',{alpha:false});
const key='valle-del-alisio-v1', keys=new Set();
let saved=null;try{saved=JSON.parse(localStorage.getItem(key))}catch{}
W.registerWorkshop();
const state=saved?E.loadGame(saved):E.newGame();
if(saved?.location==='ridge')state.location='ridge';
if(!saved)Object.assign(state,{x:SPAWN.x,y:SPAWN.y,location:SPAWN.map});
else if(state.location!=='mine'&&!MAPS[state.location])Object.assign(state,{x:SPAWN.x,y:SPAWN.y,location:SPAWN.map});
state.bridge=!!saved?.bridge;
state.expanded=!!saved?.expanded;
state.craftTally=saved?.craftTally||0;
state.fishing=null;
W.loadWorkshop(state,saved);loadLandmarks(state,saved);
if(state.location==='mine'&&!state.mine.floor)state.location='ridge';
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h));
const mobile=matchMedia('(pointer:coarse)').matches;
let reduced=settings.reduced,running=false;
const nf=new Intl.NumberFormat('es-ES');
const tools=[
 ['auto','◇','Auto'],['hoe','⚒','Azada'],['plant','✿','Semillas'],['water','◒','Regar'],['harvest','✦','Recoger'],['pickaxe','⛏','Pico'],['sword','†','Espada'],['clear','','Hacha'],['rod','','Caña'],
];
let tool='auto',seed='seed_turnip',decor=null;
const dirs={ArrowUp:[0,-1,'up'],KeyW:[0,-1,'up'],ArrowDown:[0,1,'down'],KeyS:[0,1,'down'],ArrowLeft:[-1,0,'left'],KeyA:[-1,0,'left'],ArrowRight:[1,0,'right'],KeyD:[1,0,'right']};
let face='down',vX=state.x,vY=state.y,camX=0,camY=0,lastStep=-1e6,moveLock=0,stroke=null,phase=0,stepRun=false,started=!!saved,last=performance.now(),lastHUD=0,lastSave=0,lastClock=0,lastMine=0,toastUntil=0;
let route=[],nextAction=null,tap=null,stick=null,vJoy=[0,0],hover=null,lastInteract='',panel=null,context=null,fishingStart=0,retrieval=null,fishPointer=null,fishWindow=null,damagedUntil=0,particles=[],frameTime=0;
let prologue=null;
let drawScale=1,viewW=420,viewH=300;
const distance=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
const here=()=>({x:state.x,y:state.y});
const seasonName=()=>E.SEASONS.find(a=>a.id===state.season)?.name||'Primavera';
const currentMap=()=>getMap(state.location);
const mine=()=>state.location==='mine';
const keyStep=(x,y)=>x+','+y;
function save(){
 if(!started)return;
 try{localStorage.setItem(key,JSON.stringify(state));}catch{}
}
function toast(message,past=2400){
 if(!message)return;
 ui.toast.textContent=message;ui.toast.hidden=false;toastUntil=performance.now()+past;
}
function react(result,ms=1750){toast(result?.message,ms);updateHUD();save();return !!result?.ok;}
function el(tag,text,cl){const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cl)e.className=cl;return e}
function card(title,text){const root=el('section',null,'card');root.append(el('h3',title));if(text)root.append(el('p',text));ui['panel-body'].append(root);return root}
function btn(root,label,func,{off=false,secondary=false}={}){
 const b=el('button',label,secondary?'secondary':null);b.type='button';b.disabled=off;b.addEventListener('click',func);root.append(b);return b
}
function row(root){const r=el('div',null,'panel-row');root.append(r);return r}
function pos(x,y){state.x=x;state.y=y;vX=x;vY=y;camX=x*T-viewW/2;camY=y*T-viewH/2;}
function fade(){stroke=null;phase=0;particles=[];hover=null;route=[];nextAction=null;moveLock=performance.now()+210;lastStep=moveLock;updateHUD();save()}
function travel(ex){
 if(!ex||!MAPS[ex.to])return;
 state.location=ex.to;pos(ex.tx,ex.ty);fade();toast(currentMap().name,1700);
}
function getMine(x,y){
 if(x===20&&y>=22&&y<=24)return {kind:'portal',action:'outside',label:'Volver a la superficie',x,y};
 if(x===20&&y===4)return {kind:'portal',action:'descend',label:state.mine.opened?'Bajar al siguiente piso':'Escalera bloqueada',x,y};
 const enemy=state.mine.enemies.find(a=>a.hp&&a.x===x&&a.y===y);
 const node=state.mine.nodes.find(a=>a.hp&&a.x===x&&a.y===y);
 if(enemy)return {action:'combat',label:enemy.type==='bat'?'Murciélago':enemy.type==='spirit'?'Espíritu de sal':'Baba de musgo',x,y,entity:enemy};
 if(node)return {action:'ore',label:E.ITEMS[node.type]?.name||'Mineral',x,y,entity:node};
 return null;
}
const coopSite={x:17,y:6,action:'coop',label:'Gallinero'};
const nature=[
 ['river','wood',12,6],['river','wood',13,12],['river','wood',9,22],['river','wood',17,12],['river','wood',8,26],['river','reed',17,18],
 ['ridge','stone',12,14],['ridge','stone',19,14],['ridge','stone',22,15],['ridge','stone',25,10],['ridge','stone',26,18],['ridge','wood',6,16],
 ['farm','wood',24,7],['farm','stone',24,21],['beach','stone',18,20],['beach','reed',15,22]
].map(([map,type,x,y],i)=>({id:type+'-'+i,map,x,y,action:'forage',type:type==='reed'?'fiber':type,kind:({wood:'wood',stone:'rock',reed:'weeds'})[type],label:({wood:'Leña caída',stone:'Piedras sueltas',reed:'Juncos'})[type]}));
function targetAt(x,y){
 if(mine())return getMine(x,y);
 const machine=state.location==='farm'&&W.machineAt(state,x,y);
 if(machine)return {x,y,action:'machine',label:W.MACHINES[machine].name+(W.jobAt(state,x,y)?.status==='ready'?' · listo':''),machine};
 if(state.location==='farm'&&tool==='clear'){
  const tree=currentMap().objects.find(o=>o.kind==='tree'&&o.solid&&o.x===x&&o.y===y)
  if(tree&&!E.felled(state,x,y))return {x,y,action:'fell',label:'Talar árbol'}
 }
 if(state.location==='farm'&&state.coop&&x===coopSite.x&&y===coopSite.y)return coopSite;
 return interactAt(currentMap(),x,y)||nature.find(o=>o.map===state.location&&o.x===x&&o.y===y&&(!state.foraged[o.id]||state.day-state.foraged[o.id]>=2));
}
function farmTile(x,y){
 const t=state.location==='farm'&&E.tileAt(state,x,y);
 return t||null;
}
function landAt(x,y){
 if(!mine())return groundAt(currentMap(),x,y,state);
 return x>=5&&x<=34&&y>=4&&y<=25?'mine':'mineWall';
}
function walkable(x,y){
 if(mine())return landAt(x,y)==='mine'&&!state.mine.nodes.some(a=>a.hp&&a.x===x&&a.y===y)&&!state.mine.enemies.some(a=>a.hp&&a.x===x&&a.y===y);
 if(state.location==='farm'&&E.felled(state,x,y)&&currentMap().objects.some(o=>o.kind==='tree'&&o.solid&&o.x===x&&o.y===y))return true;
 if(!canWalk(currentMap(),x,y,state))return false;
 const tile=farmTile(x,y);return tile?.decor!=='fence'&&tile?.decor!=='flowerpot'&&(!W.machineAt(state,x,y)||(x===state.x&&y===state.y));
}
function effectiveTile(x,y){
 const t=farmTile(x,y);return t?.tilled?(t.watered?'wet':'tilled'):t?.decor==='path'?'stone':landAt(x,y);
}
function front(){
 const d=Object.values(dirs).find(a=>a[2]===face)||[0,1];
 return {x:state.x+d[0],y:state.y+d[1]};
}
function autoTarget(){
 const f=front();
 let o=targetAt(f.x,f.y);
 if(o)return o;
 if(farmTile(f.x,f.y))return {...f,action:'farm',label:'Trabajar la tierra'};
 o=targetAt(state.x,state.y);
 if(o)return o;
 const close=mine()?[]:currentMap().objects.filter(a=>!a.away&&a.action&&distance(a,here())<=1&&a.action!=='travel');
 return close[0]||null;
}
function startStroke(action,x,y,apply){
 const now=performance.now()
 stroke=arm(action,x,y,now,apply)
 moveLock=stroke.end
 lookAt(x,y)
}
function updateStroke(now){
 if(!stroke)return
 const {x,y,action,end}=stroke
 const r=commit(stroke,now)
 if(r){
  react(r,1450)
  if(r.fainted){state.location='ridge';pos(27,11);fade();return}
  if(!r.ok){stroke=null;moveLock=now;return}
  if(!reduced&&action==='clear'&&E.felled(state,x,y)){
   for(let i=0;i<15;i++)particles.push({x:x*T+16+Math.sin(i*7)*24,y:y*T-16-i*2,b:now,
    dx:Math.cos(i)*48,dy:3+i*2,color:i%2?'#70ae3a':'#c6da51',leaf:true})
  }
  play(({water:730,plant:460,pickaxe:990,sword:580})[action]||178)
  const palette=({water:['#90dbf7','#e8fffe'],sword:['#fff4cd','#ff9d38'],pickaxe:['#fff4cd','#ff9d38'],clear:['#a35c2e','#ffd088'],harvest:['#95cb40','#ffed83']})[action]||['#a85e3a','#d98b59']
  for(let i=0;i<(reduced?0:10);i++){
   const angle=i*2.4,speed=14+Math.random()*32
   particles.push({x:x*T+16,y:y*T+18,b:now,dx:Math.cos(angle)*speed,dy:Math.sin(angle)*speed*.5-40,color:palette[i%2]})
  }
 }
 if(now>=end)stroke=null
}
function work(x,y){
 const t=farmTile(x,y);
 if(!t){toast('Trabaja dentro de la finca.');return}
 let action=tool;
 if(decor)action=decor==='fertilizer'?'fertilize':'build';
 else if(t.decor&&tool==='clear')action='remove';
 else if(tool==='rod'||tool==='sword'){toast(tool==='rod'?'Busca un cartel de pesca junto al agua.':'Usa la espada en la mina.');return}
 else if(action==='auto')action=t.debris?'clear':t.crop&&t.age>=E.CROPS[t.crop].days?'harvest':t.crop?'water':!t.tilled?'hoe':'plant';
 if(!['clear','hoe','water','plant','harvest','build','remove','fertilize'].includes(action))action=t.debris?'clear':'hoe';
 if(action==='build'&&W.MACHINES[decor]&&(!canWalk(currentMap(),x,y,state)||(x===state.x&&y===state.y))){toast('Elige una casilla libre para colocar la máquina.');return}
 if(action==='build'&&W.MACHINES[decor]&&t.compost){toast('Guarda ese bancal abonado para el cultivo.');return}
 const chosen=action==='build'?decor:action==='plant'?(E.itemCount(state,seed)&&E.CROPS[seed]?.seasons.includes(state.season)?seed:Object.values(E.CROPS).find(c=>E.itemCount(state,c.id)&&c.seasons.includes(state.season))?.id):null;
 if(action==='plant'&&!chosen){toast('No quedan semillas de esta estación. Pasa por el pueblo.');return}
 const pose=action==='clear'&&t.debris==='stone'?'pickaxe':action;
 startStroke(pose,x,y,()=>{
  const result=E.farmAction(state,x,y,action,chosen)
  if(decor&&!E.itemCount(state,decor))decor=null
  return result
 })
}
function doAction(o=autoTarget()){
 if(!started||prologue||ui.panel.open||stroke)return;
 if(o&&(vX!==state.x||vY!==state.y)&&['farm','ore','combat','fell','forage'].includes(o.action)){route=[];nextAction=o;return}
 if(!o){toast(mine()?'Acércate a una veta o una criatura.':'Acércate a algo y mira hacia ello.');return}
 if(o.action==='farm'){work(o.x,o.y);return}
 if(o.action==='fell'){startStroke('clear',o.x,o.y,()=>E.fell(state,o.x,o.y));return}
 if(o.action==='forage'){startStroke(o.type==='stone'?'pickaxe':'harvest',o.x,o.y,()=>E.forage(state,o.id,o.type));return}
 if(o.action==='machine'){openPanel('machine',o);return}
 if(o.action==='landmark'){
   if(visit(state,o.id))toast('Nuevo lugar anotado en el Cuaderno.',1900);
   openPanel('landmark',o);save();return;
 }
 if(o.action==='coop'){openPanel('coop',o);return}
 if(o.action==='travel'){travel(o);return}
 if(o.action==='mine'){openPanel('entrance',o);return}
 if(o.action==='outside'){react(E.leaveMine(state));state.location='ridge';pos(27,11);fade();return}
 if(o.action==='descend'){
   const r=E.descend(state);react(r);if(r.ok){pos(20,23);fade()}return;
 }
 if(o.action==='combat'||o.action==='ore'){
   if(distance(here(),o)>2){toast('Acércate un poco más.');return}
   const action=o.action==='combat'?'sword':'pickaxe';
   startStroke(action,o.x,o.y,()=>E.mineAction(state,action,o.x,o.y));return
 }
 if(o.action==='talk'){
   const r=E.talk(state,o.npc);if(!r.ok){react(r);return}context={...o,line:r.scene?r.message:villageVoice(o.npc,state,r.message)};openPanel('talk',context);save();return;
 }
 if(o.action==='fish'){const spot=waterTarget(o);lookAt(spot.x,spot.y);openPanel('fish',o);return}
 if(o.action==='repair'){openPanel('repair',o);return}
 if(o.action==='home'){travel({to:'house',tx:20,ty:17});return}
 if(['craft','chest','mill'].includes(o.action)){openPanel(o.action,o);return}
 if(o.action==='sleep'){openPanel('sleep',o);return}
 if(o.action==='shipping'){openPanel('shipping',o);return}
 if(o.action==='shop'||o.action==='upgrade'||o.action==='quests'){openPanel(o.action,o);return}
}
function move(dx,dy,dir,instant=false){
 const x=state.x+dx,y=state.y+dy;
 face=dir;
 if(!walkable(x,y))return false;
 state.x=x;state.y=y;stepRun=running;lastStep=performance.now();
 if(instant){vX=x;vY=y}
 const end=!mine()&&exitAt(currentMap(),x,y);
 if(end)travel(end);
 return true;
}
function pathTo(x,y,action){
 if(x<0||x>=40||y<0||y>=30)return false;
 const start=here(),q=[start],seen=new Map([[keyStep(start.x,start.y),null]]);
 let chosen=null;
 for(let i=0;i<q.length;i++){
   const a=q[i],d=distance(a,{x,y});
   if(action?d<=1:d===0){chosen=a;break}
   for(const [dx,dy] of [[0,1],[1,0],[0,-1],[-1,0]]){
     const n={x:a.x+dx,y:a.y+dy},k=keyStep(n.x,n.y);
     if(seen.has(k)||!walkable(n.x,n.y))continue;
     // Don't accidentally pass through a transition tile on a route.
     if(!mine()&&exitAt(currentMap(),n.x,n.y)&&(n.x!==x||n.y!==y))continue;
     q.push(n);seen.set(k,a);
   }
 }
 if(!chosen)return false;
 const seq=[];
 for(let node=chosen,previous=seen.get(keyStep(node.x,node.y));previous;previous=seen.get(keyStep(node.x,node.y))){
   seq.push(node);node=previous;
 }
 route=seq.reverse();nextAction=action;
 if(!route.length&&action&&!stroke&&state.x===vX&&state.y===vY){nextAction=null;lookAt(action.x,action.y);doAction(action);}
 return true;
}
function waterTarget(o){
 for(let d=0;d<=5;d++)for(let dx=-d;dx<=d;dx++)for(const dy of [d-Math.abs(dx),Math.abs(dx)-d]){
  if(landAt(o.x+dx,o.y+dy)==='water')return {x:o.x+dx,y:o.y+dy}
 }
 return o
}
function lookAt(x,y){if(x===state.x&&y===state.y)return;face=Math.abs(x-state.x)>Math.abs(y-state.y)?(x>state.x?'right':'left'):(y>state.y?'down':'up')}
function worldTap(cx,cy){
 if(!started||prologue||ui.panel.open)return;
 const b=ui.world.getBoundingClientRect();
 const x=Math.floor(((cx-b.left)*viewW/b.width+camX)/T),y=Math.floor(((cy-b.top)*viewH/b.height+camY)/T);
 let o=targetAt(x,y);
 if(!o&&!mine()){
   const objects=currentMap().objects;
   const buildings=objects.filter(v=>v.action&&v.hitbox);
   o=buildings.find(b=>x>=b.hitbox.x&&x<b.hitbox.x+b.hitbox.w&&y<=b.y&&y>=b.y-2)
     ||(!farmTile(x,y)?objects.find(b=>b.action==='landmark'&&b.x===x&&y>=b.y-1&&y<b.y):null)||null;
 }
 if(o&&o.action==='travel'){pathTo(x,y,null);return}
 if(!o&&farmTile(x,y))o={x,y,action:'farm'};
 if(!pathTo(o?.x??x,o?.y??y,o))toast('No hay camino hasta aquí.');
}
function openPanel(mode,value=null){
 if(prologue||stroke?.apply)return;
 panel=mode;context=value;keys.clear();route=[];nextAction=null;clearStick();
 renderPanel();if(!ui.panel.open)ui.panel.showModal();
}
function renderPanel(){
 const body=ui['panel-body'];body.replaceChildren();
 const set=(sub,title)=>{ui['panel-kicker'].textContent=sub;ui['panel-title'].textContent=title};
 body.dataset.mode=panel;ui.panel.dataset.mode=panel;
 const crest=document.getElementById('panel-crest');
 if(crest)crest.innerHTML='<svg viewBox="0 0 24 24" shape-rendering="crispEdges">'+(panelEmblems[panel]||panelEmblems[({grocer:'shop',smith:'upgrade',machine:'craft',landmark:'map'})[panel]]||panelEmblems.journal)+'</svg>';
 if(panel==='machine'){
   const {machine,x,y}=context,j=W.jobAt(state,x,y),m=W.MACHINES[machine];
   set('TALLER DE LA FINCA',m.name);
   if(j){
     const b=card((j.status==='ready'?'Listo para recoger':'Lote en marcha')+' · '+j.qty+' × '+E.ITEMS[j.recipe].name,j.remaining?'Faltan '+j.remaining+' minutos de juego. El reloj avanza al volver a la finca.':'Recógelo para liberar la máquina y cargar el siguiente lote.');
     b.classList.add('machine-status');
     if(j.status==='ready')btn(b,'Recoger lote',()=>{react(W.collectBatch(state,x,y));renderPanel()});
   }else{
     card('Recetas',m.detail+' Puedes procesar hasta 5 unidades en un lote. El trabajo continúa mientras exploras y al dormir.');
     for(const r of W.recipesFor(machine)){
       const n=W.availableBatches(state,r),b=card(E.ITEMS[r.id].name,W.ingredients(r.cost)+' por unidad · '+r.minutes+' min · valor '+E.ITEMS[r.id].sell+' soles.');
       const actions=row(b);
       btn(actions,'Procesar 1',()=>{react(W.startBatch(state,x,y,r.id));renderPanel()},{off:n<1});
       if(n>1)btn(actions,'Procesar '+n,()=>{react(W.startBatch(state,x,y,r.id,n));renderPanel()},{secondary:true});
     }
     const b=card('Mover la máquina','Guárdala en la mochila para volver a colocarla en otra casilla.');
     btn(b,'Guardar en la mochila',()=>{react(E.farmAction(state,x,y,'remove'));ui.panel.close()},{secondary:true});
   }
 }else if(panel==='landmark'){
   const {id,label,description,notice}=context;
   set(currentMap().name.toUpperCase(),label);
   const b=card('Un lugar del valle',description);
   if(notice)b.append(el('p',notice));
   if(id==='lime-well')btn(b,'Beber agua',()=>{react(refresh(state,true));renderPanel()},{off:state.wellDay===state.day||state.energy>=state.maxEnergy});
   if(id==='salt-pavilion'||id==='sailors-rest')btn(b,'Sentarse a descansar',()=>{react(refresh(state));renderPanel()},{off:state.restDay===state.day||state.energy>=state.maxEnergy});
   if(id==='reed-lookout')b.append(el('p',state.bridge?'El puente vuelve a unir las dos orillas. Sigue el camino hacia el este para llegar al mar.':'Fíjate en los pilotes al sur: ahí puedes reconstruir el paso hacia la playa.'));
   if(id==='survey-hut')b.append(el('p','En la mina, abre la escalera rompiendo cuatro vetas. El horno y la pulidora del banco de trabajo convierten el mineral en piezas de mayor valor.'));
   btn(b,'Consultar el mapa',()=>{panel='map';renderPanel()},{secondary:true});
 }else if(panel==='mill'){
   set('FINCA DEL ALISIO','Molino del Alisio')
   const c=card(state.mill?'Piedras en marcha':'Las aspas rotas',state.mill?'Un trigo produce una harina en 15 minutos. Combínala con huevo en el banco de trabajo.':'Vera vende trigo en primavera, verano y otoño. Aporta 12 de madera, 8 de piedra y 3 de trigo.')
   btn(c,state.mill?'Moler trigo':'Restaurar',()=>{react(E.mill(state));renderPanel()},{off:!E.canAfford(state,state.mill?{wheat:1}:E.millCost)})
 }else if(panel==='options'){set('VALLE DEL ALISIO','Ajustes');options({card,btn,renderPanel})}
 else if(panel==='chest'){set('TU CASA','Cofre');storage(state,{card,btn,renderPanel,save})}
 else if(panel==='journal'||panel==='quests'){
   set('CUADERNO DEL VALLE',panel==='quests'?'Tablón de encargos':'Cuaderno');
   const b=card('Tu historia en el valle','Cultiva, explora, pesca y conoce a los vecinos. En vez de correr, puedes cambiar de actividad cuando te apetezca.');
   if(panel==='journal'){const r=row(b);btn(r,'Ver encargos',()=>{panel='quests';renderPanel()});btn(r,'Fabricar',()=>openPanel('craft'),{secondary:true});}
   if(panel==='journal'){
     const trade=card('De la huerta al mercado','Vera compra cosechas en La Alacena. Entra en casa y usa el banco de trabajo del fondo para montar una prensa, una mesa de preparación, un horno o una pulidora. Maia compra los minerales junto al taller.');
     trade.classList.add('trade-guide');
     const discoveries=card('Lugares descubiertos',Object.keys(state.landmarks).length+' de '+LANDMARKS.length+' lugares anotados. Habla con los vecinos y examina las construcciones del camino.');
     const places=el('div',null,'landmark-file');for(const place of LANDMARKS)places.append(el('p',state.landmarks[place.id]?place.label:'Por descubrir · '+MAPS[place.map].name));discoveries.append(places);
     const origin=card('La llegada al valle','Vuelve a ver la historia de la finca sin reiniciar la partida.');
     btn(origin,'Ver la introducción',()=>{ui.panel.close();showArrival(true)},{secondary:true});
     const y=card('Legado del valle',state.year<2?'A partir del segundo año, entrega harina y calcita para recuperar una variedad perenne.':'La cooperativa intercambia dos harinas y una calcita celeste por cinco semillas de fresa de monte.')
     if(state.year>=2)btn(y,'Intercambiar',()=>{react(E.exchange(state));renderPanel()},{off:!E.canAfford(state,{gem:1,flour:2})})
     const x=card('Habilidades','Niveles por experiencia.');
     x.append(el('p',[['farming','Granja'],['foraging','Campo'],['fish','Pesca'],['mining','Mina'],['combat','Combate'],['social','Amistad']].map(([id,n])=>n+' '+E.level(state,id)).join(' · ')));
     const h=card('Cómo jugar',mobile?'Toca una casilla para ir a ella o trabajarla. Usa el mando para moverte. El modo Auto limpia, ara, siembra, riega y recoge según la casilla.':'WASD o flechas para moverte, E o espacio para usar, Q para mochila, M para mapa. También puedes pulsar una casilla. Auto elige qué hacer.');
     h.append(el('p','Para vender, deja el producto en el cajón de la finca y duerme. Puedes pescar, minar o hacer encargos mientras crecen los cultivos.'));
   }
   for(const q of E.QUESTS.map(q=>E.questStatus(state,q)).filter(q=>q.available)){
     const a=card(q.title,q.desc+' · '+Math.min(q.goal,q.count)+' / '+q.goal+(q.claimed?' · Completado':''));
     if(q.ready)btn(a,'Cobrar '+nf.format(q.coins)+' soles',()=>{react(E.claim(state,q.id));renderPanel()});
   }
 }else if(panel==='bag'){
   set('EQUIPO Y SUMINISTROS','Mochila');
   const c=card('Herramientas y objetos',decor?'Colocando '+E.ITEMS[decor]?.name+'.':'Selecciona semillas, coloca adornos o come para recuperar energía.');
   const v=row(c);btn(v,'Fabricar',()=>openPanel('craft'));if(decor)btn(v,'Dejar de colocar',()=>{decor=null;ui.panel.close()},{secondary:true});
   btn(v,'Ordenar por nombre',()=>{state.inventory=Object.fromEntries(Object.entries(state.inventory).sort(([a],[b])=>E.ITEMS[a].name.localeCompare(E.ITEMS[b].name,'es')));renderPanel();save()})
   const items=Object.entries(state.inventory).filter(([id,n])=>E.ITEMS[id]&&n>0);
   if(!items.length)c.append(el('p','No llevas nada.'));
   for(const [id,n] of items){
     const item=E.ITEMS[id],b=card(n+' × '+item.name,item.kind==='seed'?E.CROPS[id].seasons.map(x=>E.SEASONS.find(s=>s.id===x)?.name).join(' / ')+' · '+E.CROPS[id].days+' días con riego':'Valor de venta: '+item.sell+' soles/u.');
     b.title=item.sell+' soles por unidad · '+n*item.sell+' en total';
     if(id==='fertilizer')btn(b,'Abonar',()=>{decor=id;choose('auto',false);ui.panel.close()})
     if(item.kind==='seed')btn(b,seed===id?'Semillas seleccionadas':'Seleccionar semillas',()=>{seed=id;decor=null;choose('plant');ui.panel.close()},{off:seed===id&&tool==='plant'});
     if(item.kind==='decoration')btn(b,'Colocar en la finca',()=>{decor=id;choose('auto',false);ui.panel.close();toast('Toca una casilla libre de tu finca.')});
     if(['loaf','snack','turnip','berry','bean','radish','snowpea'].includes(id))btn(b,'Comer',()=>{react(E.eat(state,id));renderPanel()});
   }
 }else if(panel==='grocer'||panel==='smith'){
   const smith=panel==='smith';
   set('VILLA DE LA SAL',smith?'Herrería de Maia':'La Alacena');
   const a=card('Venta en el acto',smith?'Compramos mineral bruto, lingotes y gemas pulidas. Tienes '+nf.format(state.money)+' soles.':'Compramos fruta, verdura, zumos y otros productos de la finca. Tienes '+nf.format(state.money)+' soles.');
   btn(a,smith?'Volver a herramientas':'Volver a comprar',()=>{panel=smith?'upgrade':'shop';renderPanel()},{secondary:true});
   const list=Object.entries(state.inventory).filter(([id,n])=>n>0&&W.accepts(panel,id));
   if(!list.length)card('Nada que vender',smith?'Baja a la mina o recoge un lote de la pulidora o el horno.':'Vuelve cuando tengas una cosecha o algún producto preparado.');
   for(const [id,n] of list){
     const price=E.ITEMS[id].sell,b=card(n+' × '+E.ITEMS[id].name,nf.format(price)+' soles por unidad.');
     const r=row(b);btn(r,'Vender 1 · '+nf.format(price),()=>{react(W.sellNow(state,panel,id));renderPanel()});
     if(n>1)btn(r,'Vender todo · '+nf.format(n*price),()=>{react(W.sellNow(state,panel,id,n));renderPanel()},{secondary:true});
   }
 }else if(panel==='shop'){
   set('VILLA DE LA SAL','La Alacena');
   const trade=card('Compra y venta','Compra semillas de temporada o vende la cosecha, entera o preparada, y cobra al momento.');
   btn(trade,'Vender cosecha y elaborados',()=>{panel='grocer';renderPanel()});
   card('Semillas y suministros','Soles disponibles: '+nf.format(state.money)+'. Las semillas cambian con la estación.');
   for(const item of E.shopInventory(state)){
     const crop=E.CROPS[item.id],b=card(item.name,crop?crop.days+' días con riego · Cosecha: '+E.ITEMS[crop.harvest].name:'Para tu próxima salida o tu finca.');
     const r=row(b);btn(r,'Comprar 1 · '+item.price,()=>{react(E.buy(state,item.id));renderPanel()},{off:state.money<item.price});
     btn(r,'Comprar 5 · '+item.price*5,()=>{react(E.buy(state,item.id,5));renderPanel()},{off:state.money<item.price*5,secondary:true});
   }
 }else if(panel==='upgrade'){
   set('VILLA DE LA SAL','Herrería de Maia');
   const market=card('Minerales y metales','Puedes vender el mineral en bruto o cobrar más si lo procesas en la finca.');
   btn(market,'Vender minerales y piezas',()=>{panel='smith';renderPanel()});
   card('Mejora tus herramientas','El cobre de la mina se invierte aquí. Los niveles altos requieren lingotes que puedes fabricar.');
   for(const [id,n] of Object.entries(state.tools)){
     const c=E.upgradeCost(state,id),b=card(E.TOOLS[id]?.name+' · nivel '+n,c?nf.format(c.money)+' soles'+(c.copper?' + '+c.copper+' de cobre':'')+(c.bar?' + '+c.bar+' lingotes':''):'Nivel máximo.');
     if(c)btn(b,'Mejorar',()=>{react(E.upgrade(state,id));renderPanel()},{off:state.money<c.money||E.itemCount(state,'copper')<c.copper||E.itemCount(state,'copper_bar')<c.bar});
   }
 }else if(panel==='craft'){
   set('BANCO DE TRABAJO','Fabricación');
   card('Máquinas para la finca','Fabrica una máquina y colócala en tierra limpia. Después, úsala desde el mapa para cargar ingredientes.');
   for(const [id,m] of Object.entries(W.MACHINES)){
     const b=card(m.name,m.detail+' Materiales: '+W.ingredients(m.cost)+'.');
     btn(b,'Construir y colocar',()=>{if(react(W.buildMachine(state,id))){decor=id;choose('auto',false);ui.panel.close();toast('Toca una casilla limpia y libre dentro de tu finca.')}},{off:!E.canAfford(state,m.cost)});
   }
   card('Otras recetas','Adornos, materiales y comida.');
   const list=E.recipes;
   for(const [id,cost] of Object.entries(list)){
     const b=card(E.ITEMS[id].name,Object.entries(cost).map(([k,n])=>n+' × '+E.ITEMS[k].name+' ('+E.itemCount(state,k)+')').join(' + '));
     btn(b,'Fabricar',()=>{react(E.craft(state,id));renderPanel()},{off:Object.entries(cost).some(([k,n])=>E.itemCount(state,k)<n)});
   }
 }else if(panel==='shipping'){
   set('FINCA DEL ALISIO','Cajón de envíos');
   const count=Object.values(state.shipping).reduce((a,b)=>a+b,0),worth=Object.entries(state.shipping).reduce((a,[id,n])=>a+E.ITEMS[id].sell*n,0);
   const main=card('Venta al amanecer',count+' en el cajón · cobrarás '+nf.format(worth)+' soles al dormir.');
   btn(main,'Enviar todas las cosechas, los huevos y los peces',()=>{react(E.shipAll(state));renderPanel()});
   for(const [id,n] of Object.entries(state.inventory)){
     if(!n||!E.ITEMS[id]?.sell)continue;
     const b=card(n+' × '+E.ITEMS[id].name,E.ITEMS[id].sell+' soles por unidad.');
     const r=row(b);btn(r,'Enviar 1',()=>{react(E.ship(state,id,1));renderPanel()});btn(r,'Enviar '+n,()=>{react(E.ship(state,id,n));renderPanel()},{secondary:true,off:n===1});
   }
 }else if(panel==='sleep'){
   set('TU CASA','Terminar el día');
   const b=card('Mañana será otro día','Al dormir vendes el contenido del cajón, crecen los cultivos regados y recuperas energía.');
   btn(b,'Dormir hasta mañana',()=>{const r=E.sleep(state);state.location='farm';pos(10,8);ui.panel.close();fade();react(r,3300)});
   const project=card('Obras de la finca','Puedes recuperar el bancal este o construir un gallinero. Recoge leña en la ribera y piedra en la sierra.');
   btn(project,state.expanded?'Bancal este restaurado':'Abrir bancal este · 450 soles, 12 madera, 10 piedra',()=>{react(E.expandFarm(state));renderPanel()},{off:state.expanded||!E.canAfford(state,E.FARM_EXPANSION)});
   btn(project,state.coop?'Gallinero construido':'Construir gallinero · 350 soles, 14 madera, 9 piedra',()=>{react(E.buildCoop(state));renderPanel()},{off:!!state.coop||!E.canAfford(state,E.COOP_COST)});
 }else if(panel==='coop'){
   set('FINCA DEL ALISIO','Gallinero');
   const c=state.coop,b=card(c.birds+' gallina'+(c.birds===1?'':'s'),c.eggs+' huevos y '+state.duckeggs+' de pata listos · Mezcla para gallinas: '+E.itemCount(state,'grain')+'.');
   btn(b,'Recoger huevos',()=>{react(E.collectEggs(state));renderPanel()},{off:!c.eggs&&!state.duckeggs});
   btn(b,'Alimentar (1 ración por ave)',()=>{react(E.feedHens(state));renderPanel()},{off:c.lastFed===state.day||E.itemCount(state,'grain')<c.birds+state.ducks});
   btn(b,'Comprar pata · 190 soles ('+state.ducks+'/2) · pone cada dos días',()=>{react(E.buyDuck(state));renderPanel()},{off:state.ducks>=2||state.money<190})
   btn(b,'Comprar otra gallina · 120 soles',()=>{react(E.buyHen(state));renderPanel()},{off:c.birds>=4||state.money<120,secondary:true});
 }else if(panel==='talk'){
   const npc=E.NPCS.find(n=>n.id===context?.npc);
   set(npc?.role?.toUpperCase()||'VECINOS',npc?.name||'Vecino');
   const points=state.friendship[npc.id].points;
   const b=card('«'+context.line+'»','Amistad: '+Math.floor(points/40)+' corazones · '+points%40+' / 40 hacia el siguiente.');
   b.classList.add('neighbor-voice');
   const portrait=el('canvas',null,'neighbor-portrait');portrait.width=80;portrait.height=108;portrait.setAttribute('aria-hidden','true');
   const portraitContext=portrait.getContext('2d');portraitContext.scale(2,2);portraitContext.imageSmoothingEnabled=false;
   drawPerson(portraitContext,4,22,{dir:'down',style:npc.id,time:0});
   b.prepend(portrait);
   const ids=Object.keys(state.inventory).filter(k=>E.ITEMS[k]?.kind!=='seed');
   if(ids.length){
     const select=el('select');select.setAttribute('aria-label','Elegir regalo');ids.forEach(id=>{const o=el('option',E.ITEMS[id].name);o.value=id;select.append(o)});b.append(select);
     btn(b,'Ofrecer un regalo',()=>{react(E.gift(state,npc.id,select.value));renderPanel()},{off:state.friendship[npc.id].giftDay===state.day});
   }
   if(npc.id==='elio'){const d=card('Archivo del valle','Conserva las muestras de minerales. Forman parte de los encargos del tablón.');
     for(const id of ['copper','quartz','amber','gem','copper_bar'])btn(d,state.museum[id]?E.ITEMS[id].name+' · depositado':'Donar '+E.ITEMS[id].name,()=>{react(E.donate(state,id));renderPanel()},{off:state.museum[id]||!E.itemCount(state,id),secondary:true});
   }
 }else if(panel==='repair'){
   set('PROYECTOS DEL VALLE','Puente de la Ribera');
   const a=card(state.bridge?'La costa está abierta':'Reparar el puente',state.bridge?'Sigue hacia el este para llegar a la Playa de los Veleros.':'Entrega 18 de madera y 10 de piedra. Abrirás una ruta hacia la costa y un nuevo lugar para pescar.');
   btn(a,state.bridge?'Puente reparado':'Aportar madera y piedra',()=>{
     for(const [k,n] of Object.entries(BRIDGE.cost))state.inventory[k]-=n;
     state.bridge=true;react({ok:true,message:'Puente reparado. ¡Puedes llegar al mar!'},3500);renderPanel();
   },{off:state.bridge||Object.entries(BRIDGE.cost).some(([id,n])=>E.itemCount(state,id)<n)});
 }else if(panel==='entrance'){
   set('SIERRA BERMEJA','Mina Bermeja');
   const b=card('Explora 30 pisos','Abre la escalera rompiendo cuatro vetas o limpiando las criaturas y una veta. Puedes volver por el acceso del sur.');
   const entry=f=>{react(E.enterMine(state,f));state.location='mine';pos(20,22);moveLock=performance.now()+240;ui.panel.close();fade()};
   btn(b,'Entrar por el piso 1',()=>entry(1));
   for(let f=5;f<=state.mine.maxFloor;f+=5)btn(b,'Ascensor · piso '+f,()=>entry(f),{secondary:true});
 }else if(panel==='fish'){
   set('PESCA',context?.label||'Orilla del Alisio');
   const b=card(state.fishing?'¡Ha picado!':'Lanza la caña',state.fishing?'Pulsa Recoger cuando el indicador atraviese la zona clara.':'Las especies cambian según el lugar y la lluvia. El cebo facilita la captura.');
   if(!state.fishing){btn(b,'Lanzar la caña',()=>{const r=E.cast(state,context?.spot||'river');react(r);if(r.ok){retrieval=null;fishingStart=performance.now();renderPanel()}});}
   else{
     const bar=el('div',null,'fishbar');
     fishWindow=el('span',null,'fish-target');fishPointer=el('span',null,'fish-pointer');
     const width=2*(1-state.fishing.difficulty)/2.15;
     const fish=el('canvas');fish.width=34;fish.height=32;fish.style.cssText='width:68px;image-rendering:pixelated';drawObject(fish.getContext('2d'),'fish',0,0,{seed:1,type:state.fishing?.id});b.append(fish);
     fishWindow.style.left=100*(state.fishing.target-width/2)+'%';fishWindow.style.width=width*100+'%';bar.append(fishWindow,fishPointer);b.append(bar);
     btn(b,'Recoger',()=>{const p=fishPhase(performance.now()),delta=Math.abs(p-state.fishing.target);const r=E.reel(state,Math.max(0,1-delta*2.15));retrieval={start:performance.now(),caught:r.ok,type:r.id};react(r,2300);renderPanel()});
   }
 }else if(panel==='map'){
   set('ATLAS LOCAL','Mapa del valle');
   const view=el('div',null,'minimap-panel');view.setAttribute('role','img');view.setAttribute('aria-label','Atlas en el que aparecen las cinco zonas. La sierra queda al norte del pueblo y la playa al este de la ribera.');
   const zones=[['farm',13,45,'Finca'],['town',50,43,'Pueblo'],['ridge',69,14,'Sierra'],['river',33,80,'Ribera'],['beach',82,78,'Playa']];
   const path=el('div');path.className='atlas-path';path.innerHTML='<svg viewBox="0 0 340 187" preserveAspectRatio="none" aria-hidden="true"><path d="M44 84 170 80 235 25M44 84l68 64 58-68" fill="none" stroke="#dac28b" stroke-width="7" stroke-linecap="round"/><path d="m113 150 167-5" fill="none" stroke="'+(state.bridge?'#dac28b':'#b7927b')+'" stroke-width="6" stroke-dasharray="'+(state.bridge?'0':'5 5')+'"/></svg>';
   view.append(path);
   for(const [id,x,y,text] of zones){const n=el('span',text,id===state.location?'you':'');n.title=MAPS[id].objects.filter(o=>o.action&&!o.away).map(o=>o.label).join(' · ');n.style.left=x+'%';n.style.top=y+'%';view.append(n);}
   ui['panel-body'].append(view);
   const a=card('Camina entre las zonas','La granja conecta con el pueblo por el este y con la ribera por el sur. La mina está en la sierra.'); 
   for(const m of Object.values(MAPS))a.append(el('p',(m.id===state.location?'● ':'○ ')+m.name+(m.id==='beach'&&!state.bridge?' · puente pendiente':'')));
   const z=card('Desbloqueo de la costa',state.bridge?'El puente de la ribera está abierto.':'Busca el puente de la ribera y lleva madera y piedra.'); 
   z.append(el('p','No hay viaje rápido: los caminos se recorren a pie.'));
 }
 updateHUD();
}
function fishPhase(t){const p=(Math.max(0,t-fishingStart-600)/1320)%2;return p<1?p:2-p;}
function choose(id,clear=true){
 tool=id;if(clear)decor=null;
 for(const b of ui.hotbar.children){b.classList.toggle('active',b.dataset.tool===id);b.setAttribute('aria-pressed',String(b.dataset.tool===id))}
 updateHUD();
}
for(const [i,[id,icon,label]] of tools.entries()){
 const b=el('button',null,'tool');b.type='button';b.classList.toggle('active',id===tool);b.dataset.tool=id;b.dataset.num=String(i+1);
 b.setAttribute('aria-label',label);b.setAttribute('aria-pressed',String(id===tool));const pic=el('b');pic.setAttribute('aria-hidden','true');pic.innerHTML='<svg viewBox="0 0 24 24" shape-rendering="crispEdges">'+toolEmblems[id]+'</svg>';b.append(pic,el('span',label));b.addEventListener('click',()=>choose(id));ui.hotbar.append(b);
}
function setText(node,val){if(node.textContent!==val)node.textContent=val}
function updateHUD(){
 setText(ui.area,mine()?'Mina Bermeja · '+state.mine.floor:currentMap().name);
 setText(ui.calendar,seasonName()+' '+state.seasonDay+' · Año '+state.year+(state.rain?' · Lluvia':''));
 setText(ui.clock,String(Math.floor(state.minute/60)).padStart(2,'0')+':'+String(state.minute%60).padStart(2,'0'));
 setText(ui.money,nf.format(state.money)+' soles');
 setText(ui['energy-text'],state.energy+' de energía');ui.energy.style.width=100*state.energy/state.maxEnergy+'%';
 ui.health.hidden=!mine();setText(ui.health,'Vida '+state.hp);
 const q=E.questStatus(state,'first_plant'),harv=E.questStatus(state,'first_harvest');
 const guide=state.location==='house'?'Cama a la izquierda · Cofre junto a la pared · Salida al sur':mine()?(state.mine.opened?'Escalera al norte abierta.':'Rompe 4 vetas o limpia las criaturas y una veta.'):!state.stats.planted?'Clic en tierra libre para arar. Repite para sembrar y regar.':q.ready?'Tienes una recompensa en el Cuaderno.':state.stats.harvested===0?'Riega y duerme para que crezca.':harv.ready?'Reclama tu cosecha en el Cuaderno.':!state.bridge?'Restaura el puente de la ribera.':'La playa ya está abierta. Explora el este.';
 setText(ui['quest-text'],guide);
 const a=autoTarget();
 setText(ui['near-label'],decor?'Colocar '+E.ITEMS[decor]?.name:a?.label||(mine()?'Usa la escalera para avanzar':(mobile?'Toca para caminar':'Clic para caminar · Mayús para correr')));
 const label=mine()?a?.action==='ore'?'Picar':a?.action==='combat'?'Atacar':'Usar':a?.action==='farm'?(decor?'Colocar':tools.find(x=>x[0]===tool)?.[2]||'Usar'):'Usar';
 setText(ui.act,label==='Auto'?'Usar':label);
}
function clearStick(){stick=null;vJoy=[0,0];ui.thumb.style.setProperty('--jx','0px');ui.thumb.style.setProperty('--jy','0px')}
function stickMove(e){
 const r=ui.joystick.getBoundingClientRect(),rx=e.clientX-r.left-r.width/2,ry=e.clientY-r.top-r.height/2,d=Math.hypot(rx,ry)||1,m=Math.min(d/(r.width*.33),1);
 vJoy=[rx/d*m,ry/d*m];ui.thumb.style.setProperty('--jx',vJoy[0]*24+'px');ui.thumb.style.setProperty('--jy',vJoy[1]*24+'px');
}
ui.joystick.addEventListener('pointerdown',e=>{if(!started||prologue||stick!==null||ui.panel.open)return;stick=e.pointerId;ui.joystick.setPointerCapture(stick);route=[];nextAction=null;stickMove(e)});
ui.joystick.addEventListener('pointermove',e=>{if(stick===e.pointerId)stickMove(e)});
for(const type of ['pointerup','pointercancel','lostpointercapture'])ui.joystick.addEventListener(type,e=>{if(stick===e.pointerId)clearStick()});
ui.world.addEventListener('pointerdown',e=>{tap={id:e.pointerId,x:e.clientX,y:e.clientY};ui.world.setPointerCapture(e.pointerId)});
ui.world.addEventListener('pointerup',e=>{if(tap?.id===e.pointerId&&Math.hypot(tap.x-e.clientX,tap.y-e.clientY)<16)worldTap(e.clientX,e.clientY);tap=null});
ui.world.addEventListener('pointermove',e=>{if(e.pointerType==='touch'||ui.panel.open)return;const b=ui.world.getBoundingClientRect();hover={x:Math.floor(((e.clientX-b.left)*viewW/b.width+camX)/T),y:Math.floor(((e.clientY-b.top)*viewH/b.height+camY)/T)}});
ui.world.addEventListener('pointerleave',()=>{hover=null});
ui.act.addEventListener('click',()=>doAction());
ui.journal.addEventListener('click',()=>openPanel('journal'));
ui.map.addEventListener('click',()=>openPanel('map'));
ui.bag.addEventListener('click',()=>openPanel('bag'));
ui.close.addEventListener('click',()=>ui.panel.close());
ui.panel.addEventListener('close',()=>{if(panel==='fish'&&state.fishing)E.cancelFish(state);fishPointer=null;retrieval=null;panel=null;context=null;document.activeElement?.blur();updateHUD();save()});
const arrival=$('arrival');
function beginGame(){
 started=true;ui.splash.hidden=true;lastClock=performance.now();ui.world.focus({preventScroll:true});save();
 toast(mobile?'Toca la tierra: primero aras, luego siembras y por último riegas.':'Haz clic en el claro bajo la casa: primero aras, luego siembras y por último riegas.',4400);
}
function showArrival(replay=false){
 prologue={index:0,born:performance.now(),replay};keys.clear();route=[];nextAction=null;clearStick();
 ui.splash.hidden=true;$('game').dataset.prologue='';
 arrival.showModal();arrivalChapter();
}
function arrivalChapter(){
 const next=$('arrival-next'),c=CHAPTERS[prologue.index],last=prologue.index===CHAPTERS.length-1,portrait=$('arrival-portrait');
 prologue.born=performance.now();$('arrival-scene').textContent=c.actor;
 $('arrival-steps').textContent=CHAPTERS.map((_,i)=>i===prologue.index?'◆':'◇').join('');
 $('arrival-steps').setAttribute('aria-label','Escena '+(prologue.index+1)+' de '+CHAPTERS.length);
 $('arrival-title').textContent=c.title;$('arrival-line').textContent=c.line;
 $('arrival-back').hidden=prologue.index===0;
 $('arrival-skip').textContent=prologue.replay?'Volver a la partida':'Saltar introducción';
 next.textContent=last?(prologue.replay?'Volver a la partida':'Abrir la cancela'):'Continuar';
 portrait.hidden=!c.portrait;
 if(c.portrait){const p=portrait.getContext('2d');p.clearRect(0,0,72,96);p.save();p.scale(2,2);drawPerson(p,2,18,{dir:'down',style:c.portrait,time:0});p.restore()}
 next.focus();
}
function endArrival(){
 if(!prologue)return;
 const {replay}=prologue;prologue=null;arrival.close();delete $('game').dataset.prologue;
 lastClock=performance.now();
 if(!replay)beginGame();
 else ui.world.focus({preventScroll:true});
}
function renderArrival(now){
 const c=CHAPTERS[prologue.index],old={location:state.location,minute:state.minute,season:state.season,rain:state.rain,vX,vY,camX,camY,face};
 const t=reduced?0:Math.min(1,(now-prologue.born)/5800);const shift=c.pan*(t*t*(3-2*t)-.41);
 try{state.location=c.map;state.minute=390;state.season='spring';state.rain=false;schedule(390);vX=c.x+shift;vY=c.y;face=c.figure[2];render(now,0,c.figure);}
 finally{Object.assign(state,{location:old.location,minute:old.minute,season:old.season,rain:old.rain});schedule(old.minute);({vX,vY,camX,camY,face}=old);}
}
ui.start.addEventListener('click',()=>showArrival());
$('start-direct').addEventListener('click',beginGame);
$('arrival-next').addEventListener('click',()=>{if(prologue.index===CHAPTERS.length-1)endArrival();else{prologue.index++;arrivalChapter()}});
$('arrival-back').addEventListener('click',()=>{if(prologue.index>0){prologue.index--;arrivalChapter()}});
$('arrival-skip').addEventListener('click',endArrival);
arrival.addEventListener('cancel',e=>{e.preventDefault();endArrival()});
function suspend(){running=false;keys.clear();clearStick();route=[];nextAction=null;save()}
addEventListener('blur',suspend);addEventListener('pagehide',suspend);document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()});
if(!mobile)document.querySelector('.top-actions').append(ui.bag)
btn(document.querySelector('.top-actions'),'Ajustes',()=>openPanel('options'))
addEventListener('pointerdown',sound)
ui.world.addEventListener('wheel',e=>{
 if(!started||prologue||ui.panel.open)return
 e.preventDefault()
 choose(tools[(tools.findIndex(t=>t[0]===tool)+Math.sign(e.deltaY)+tools.length)%tools.length][0])
},{passive:false})
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||!started||prologue||ui.panel.open)return
 sound()
 const code=binding(e.code)
 if(!code)return
 if(code==='ShiftLeft'||code==='ShiftRight')running=true
 if(Object.hasOwn(dirs,code)){keys.add(code);route=[];nextAction=null;e.preventDefault()}
 if(e.repeat)return
 if(code==='KeyE'||(code==='Space'&&!(e.target instanceof HTMLButtonElement))){doAction();e.preventDefault()}
 if(code==='KeyQ')openPanel('bag')
 if(code==='KeyM')openPanel('map')
 if(code==='KeyJ')openPanel('journal')
 const n=Number(code.replace('Digit',''));if(n>=1&&n<=tools.length)choose(tools[n-1][0])
})
addEventListener('keyup',e=>{
 const code=binding(e.code);keys.delete(code)
 if(code?.startsWith('Shift'))running=false
})
function movement(now){
 if(!started||prologue||ui.panel.open||stroke||now<moveLock||vX!==state.x||vY!==state.y)return;
 if(!route.length&&nextAction){const a=nextAction;nextAction=null;lookAt(a.x,a.y);doAction(a);return}
 const k=[...keys].at(-1);let input=k?dirs[k]:null;
 if(!input&&Math.max(...vJoy.map(Math.abs))>.25)input=Math.abs(vJoy[0])>Math.abs(vJoy[1])?(vJoy[0]>0?dirs.KeyD:dirs.KeyA):(vJoy[1]>0?dirs.KeyS:dirs.KeyW);
 if(input){move(...input);return}
 if(route.length){
   const next=route.shift(),dx=next.x-state.x,dy=next.y-state.y;
   lookAt(next.x,next.y);
   if(!move(dx,dy,face)){route=[];nextAction=null;return}

 }
}
// Movement and recoil live only in the renderer. Saved coordinates stay integral.
const enemyMotion=new WeakMap()
function enemyPosition(o,now){
 const m=enemyMotion.get(o)
 if(!m||reduced)return o
 const t=clamp((now-m.start)/m.ms,0,1)
 const f=m.lunge?Math.sin(t*Math.PI):1-t*t*(3-2*t)
 return {...o,x:o.x+f*m.dx,y:o.y+f*m.dy-(o.type==='slime'?.18:.06)*Math.sin(t*Math.PI)}
}
function enemies(now){
 if(!started||!mine()||ui.panel.open||stroke?.apply||now-lastMine<1030)return;
 lastMine=now;
 for(const o of state.mine.enemies.filter(e=>e.hp)){
   const d=distance(o,here());if(d>1)o.warn=false;
   if(d<=1){
     if(!o.warn){o.warn=true;continue}
     o.warn=false;
     if(now>damagedUntil){
       enemyMotion.set(o,{start:now,ms:260,lunge:true,dx:(state.x-o.x)*.55,dy:(state.y-o.y)*.55})
       state.hp=Math.max(0,state.hp-(o.type==='spirit'?11:6));damagedUntil=now+1040;toast('Cuidado, la criatura se acerca.',650);}
   }else if(d<=6&&now-lastStep<2000){
     const dx=Math.sign(state.x-o.x),dy=Math.sign(state.y-o.y);
     for(const [ox,oy] of [[dx,0],[0,dy]]){if((ox||oy)&&walkable(o.x+ox,o.y+oy)&&!(o.x+ox===state.x&&o.y+oy===state.y)){enemyMotion.set(o,{start:now,ms:o.type==='bat'?210:325,dx:-ox,dy:-oy});o.x+=ox;o.y+=oy;break;}}
   }
 }
 if(!state.hp){E.leaveMine(state);state.location='farm';pos(10,8);state.hp=50;state.energy=Math.max(18,state.energy);fade();toast('Te retiras a la finca. No has perdido tus objetos.',3200);}
}
let groundCache=null,groundCacheKey='';
function canvasGround(){
 const scale=resolution(drawScale)
 const k=[scale,state.location,state.season,state.bridge,state.mine.floor].join('/');
 if(groundCacheKey===k)return groundCache;
 groundCache=document.createElement('canvas');groundCache.width=1280*scale;groundCache.height=960*scale;
 const g=groundCache.getContext('2d',{alpha:false});g.scale(scale,scale);g.imageSmoothingEnabled=false;
 const outside=!mine()&&state.location!=='house'
 if(outside)meadow(g,landAt,E.SEASONS.findIndex(s=>s.id===state.season))
 for(let y=0;y<30;y++)for(let x=0;x<40;x++){
   const id=landAt(x,y);
   if(id==='water'&&state.location==='town'){
     // The fountain is a real solid obstacle; the visible base is paved.
     drawTile(g,'stone',x*T,y*T,{season:state.season,seed:x*127+y});continue;
   }
   if(outside&&(isWild(id)||id==='water'))continue;
   const bridge=id==='bridge'?{n:landAt(x,y-1)==='bridge',s:landAt(x,y+1)==='bridge',w:landAt(x-1,y)==='bridge',e:landAt(x+1,y)==='bridge'}:null;
   drawTile(g,id,x*T,y*T,{floor:state.mine.floor,season:state.season,seed:x*127+y,edges:waterEdges(x,y,id),bridge});
   decorateTile(g,id,x,y,landAt,state.season,state.location);
 }
 if(state.location==='house')interior(g)
 groundCacheKey=k;return groundCache;
}
function waterEdges(x,y,id){return id==='water'?{n:landAt(x,y-1)!=='water',s:landAt(x,y+1)!=='water',w:landAt(x-1,y)!=='water',e:landAt(x+1,y)!=='water'}:null}
function fit(){
 const b=ui.world.getBoundingClientRect(),width=b.width,height=b.height,compact=width<690;
 reduced=settings.reduced;drawScale=compact?1:settings.zoom||(width>=1700?3:2);
 viewW=width/drawScale;viewH=height/drawScale;
 if(ui.world.width!==width||ui.world.height!==height){ui.world.width=width;ui.world.height=height}
 ctx.setTransform(drawScale,0,0,drawScale,0,0);
 ctx.imageSmoothingEnabled=false;
}
function outline(x,y,color){ctx.lineWidth=1;ctx.strokeStyle=color;ctx.strokeRect(x*T+1.5,y*T+1.5,29,29)}
let targetCounter=0;
function render(now,dt,figure=null){
 fit();
 const pace=dt*(stepRun?9.8:6.25)
 const dx=clamp(state.x-vX,-pace,pace),dy=clamp(state.y-vY,-pace,pace)
 vX+=dx;vY+=dy
 const moving=!!(dx||dy)
 phase=moving?(phase+Math.hypot(dx,dy)*T/(stepRun?48:32))%1:0
 const mx=clamp(vX*T+16-viewW/2,0,Math.max(0,1280-viewW));
 const my=clamp((state.location==='house'?14.5:vY)*T+19-viewH*(state.location==='farm'?.59:.53),0,Math.max(0,960-viewH));
 camX=Math.round(mx*drawScale)/drawScale;camY=Math.round(my*drawScale)/drawScale
  const left=Math.max(0,Math.floor(camX/T)-1),right=Math.min(39,Math.ceil((camX+viewW)/T)+1),top=Math.max(0,Math.floor(camY/T)-2),bottom=Math.min(29,Math.ceil((camY+viewH)/T)+2);
 ctx.fillStyle=mine()?'#434858':'#679758';ctx.fillRect(0,0,viewW,viewH);
 ctx.save();ctx.translate(-camX,-camY);
 ctx.drawImage(canvasGround(),0,0,1280,960);
 const stack=[];
 for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++){
   const raw=landAt(x,y),effective=effectiveTile(x,y),t=farmTile(x,y),py=y*T,px=x*T;
   if(effective==='water'&&state.location!=='town')waterCurrent(ctx,x,y,landAt,state.season,reduced?0:now,state.location==='beach');
   else if(effective!==raw){
     const soil=t?.tilled?{n:farmTile(x,y-1)?.tilled,s:farmTile(x,y+1)?.tilled,w:farmTile(x-1,y)?.tilled,e:farmTile(x+1,y)?.tilled}:null;
     drawTile(ctx,effective,px,py,{season:state.season,time:reduced?0:now,seed:x*127+y,edges:waterEdges(x,y,effective),soil});
   }
   if(!t)continue;
   if(t.crop){const c=E.CROPS[t.crop],stage=Math.min(3,Math.floor(t.age*3/c.days));stack.push({x,y,kind:'crop',opts:{crop:c.harvest,name:c.harvest,stage,ready:t.age>=c.days}});}
   if(t.debris)stack.push({x,y,kind:({grass:'weeds',twig:'wood',stone:'rock'})[t.debris]});
   if(t.decor&&t.decor!=='path')stack.push({x,y,kind:t.decor==='flowerpot'?'flower':t.decor,opts:W.MACHINES[t.decor]?{status:W.jobAt(state,x,y)?.status||'idle'}:undefined});
   if(t.compost){ctx.fillStyle='#b19068';ctx.fillRect(px+4,py+5,2,2);ctx.fillRect(px+23,py+22,3,2);}
 }
 if(!mine()){
   const m=currentMap();
   for(const o of nature)if(o.map===state.location&&(!state.foraged[o.id]||state.day-state.foraged[o.id]>=2))stack.push(o);
   for(const o of m.objects){
     if(o.away)continue;
     if(state.location==='farm'&&o.kind==='tree'&&E.felled(state,o.x,o.y)){
      stack.push({...o,kind:'wood'});continue
     }
     if(o.x<left-3||o.x>right+3||o.y<top-4||o.y>bottom+4)continue;
     if(o.kind==='portal'&&o.action==='travel'){
       stack.push({...o,kind:'sign'});
       continue;
     }
     stack.push(o);
   }
   if(state.location==='farm'&&state.coop){
     stack.push({x:17,y:6,kind:'barn',label:'Gallinero'});
     for(let i=0;i<state.ducks;i++)stack.push({x:16+i*.7,y:7.7,kind:'duck'})
     for(let i=0;i<state.coop.birds;i++)stack.push({x:17.2+(i%3)*.52+Math.sin(now*.0018+i)*.12,y:7.25+Math.cos(now*.001+i)*.28,kind:'chicken'});
   }
 }else{
   for(let x=6;x<35;x+=7)for(let y of [5,13,24])stack.push({x,y,kind:'torch'})
   stack.push({x:20,y:4,kind:'portal'},{x:20,y:23,kind:'portal'});
   for(const o of state.mine.nodes)if(o.hp)stack.push({...o,kind:'ore',opts:{ore:o.type,floor:state.mine.floor,name:o.type,color:({copper:'#d59266',quartz:'#eedcc8',amber:'#e5b35b',gem:'#84d1d2',coal:'#34434e'})[o.type]}});
   for(const o of state.mine.enemies)if(o.hp)stack.push({...enemyPosition(o,now),kind:'enemy',opts:{type:o.type,alert:o.warn,color:({slime:'#8fbc94',bat:'#967bb1',spirit:'#78c3cc'})[o.type]}});
 }
 const f=front();
 if(started&&!prologue&&hover&&((state.location==='farm'&&farmTile(hover.x,hover.y))||distance(here(),hover)<=2)&&hover.x>=0&&hover.x<40&&hover.y>=0&&hover.y<30)outline(hover.x,hover.y,'#fff4bfaa');
 else if(started&&!prologue&&(farmTile(f.x,f.y)||targetAt(f.x,f.y)))outline(f.x,f.y,'#fff1c679');
 if(nextAction&&route.length)outline(nextAction.x,nextAction.y,'#ffe690');
 if(!mine())for(const o of stack){castPixelShadow(ctx,o.kind,o.x*T,o.y*T,state.season,state.rain?.5:1);}
 stack.push({x:figure?.[0]??vX,y:figure?.[1]??vY,kind:'player'});
 const pull=retrieval?(now-retrieval.start)/470:1
 const retrieving=!reduced&&pull>=0&&pull<1
 let playerKey
 // On the same row the hands and tools must remain visible over signs and trunks.
 stack.sort((a,b)=>a.y-b.y||Number(a.kind==='player')-Number(b.kind==='player')||a.x-b.x);
 for(const o of stack){
   const x=o.x*T,y=o.y*T;
   if(o.kind==='player'){
     ctx.save();ctx.translate(Math.round((x+16)*drawScale)/drawScale,Math.round((y+29)*drawScale)/drawScale);
     const cast=(now-fishingStart)/duration.fish
     playerKey=drawPerson(ctx,-16,-29,{dir:face,moving,phase,time:reduced?0:now,style:'player',run:stepRun,
       progress:retrieving?.64-.58*pull:state.fishing?(reduced?.65:Math.min(.64,cast)):stroke?(now-stroke.start)/(stroke.end-stroke.start):0,
       action:state.fishing||retrieving?'fish':stroke?.action})
     ctx.restore();
   }
   else if(o.kind==='npc'){
     const dx=state.x-o.x,dy=state.y-o.y;
     const dir=distance(o,here())<3?(Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down')):'down';
     drawPerson(ctx,x,y,{dir,moving:false,time:reduced?0:now+o.x*137,style:o.npc});
   }
   else {
     const occludes=['tree','pine','mill','farmhouse','shop','barn'].includes(o.kind)&&Math.abs(vX-o.x)<1.25&&o.y>vY&&o.y-vY<2.8
     if(occludes)ctx.globalAlpha=.48
     drawObject(ctx,o.kind,x,y,{time:reduced?0:now,season:state.season,fixed:state.mill,seed:o.x*131+o.y*37,id:o.id,label:o.label,map:state.location,...o.opts})
     ctx.globalAlpha=1
   }
   if(o.kind==='enemy'&&o.hp<o.maxHp){ctx.fillStyle='#362c3f';ctx.fillRect(x+8,y+5,16,2);ctx.fillStyle='#f2ad92';ctx.fillRect(x+8,y+5,Math.round(16*o.hp/o.maxHp),2);}
 }
 const px=vX*T+16,py=vY*T+29
 if(stroke&&!reduced)accent(ctx,playerKey,px,py,stroke.x*T+16,stroke.y*T+17,(now-stroke.start)/(stroke.end-stroke.start))
 if((state.fishing||retrieving)&&context){
  const spot=waterTarget(context)
  const t=retrieving?pull:0
  const fx=spot.x*T+16,fy=spot.y*T+16
  const x=fx+(px-fx)*t,y=fy+(py-22-fy)*t-34*Math.sin(t*Math.PI)
  fishingLine(ctx,playerKey,px,py,x,y,reduced?700:now-fishingStart)
  if(retrieving&&retrieval.caught)drawObject(ctx,'fish',x-16,y-10,{time:now,type:retrieval.type})
 }
 particles=particles.filter(p=>now-p.b<(p.leaf?720:390));
 for(const p of particles){if(now<p.b)continue;const f=(now-p.b)/1000;ctx.globalAlpha=clamp(1.2-f*(p.leaf?1.7:3),0,1);ctx.fillStyle=p.color;ctx.fillRect(Math.floor(p.x+p.dx*f+(p.leaf?Math.sin(f*16+p.x)*4:0)),Math.floor(p.y+p.dy*f+117*f*f),p.leaf?4:2,2);}
 ctx.globalAlpha=1;
 ctx.restore();
 const outdoors=!mine()&&state.location!=='house',night=clamp((state.minute-1080)/980,0,.29),dusk=clamp(1-Math.abs(state.minute-1080)/100,0,1)*.08;
 if(outdoors&&dusk){ctx.fillStyle='rgba(179,93,67,'+dusk+')';ctx.fillRect(0,0,viewW,viewH);}
 if(outdoors&&night){ctx.fillStyle='rgba(35,47,83,'+night+')';ctx.fillRect(0,0,viewW,viewH);}
 if(outdoors&&state.rain){ctx.fillStyle='#455a791b';ctx.fillRect(0,0,viewW,viewH);}
 if(outdoors&&state.rain&&!reduced){ctx.fillStyle='#cadee95c';for(let j=0;j<90;j++){const x=((j*83+now*.071)%viewW)|0,y=((j*53+now*.36)%viewH)|0;ctx.fillRect(x,y,1,5);}}
 if(!mine()&&state.location!=='house'&&!state.rain&&!reduced){
   const dusk=state.minute>=1080;
   for(let i=0;i<13;i++){
     const x=((i*91+now*.011)%viewW)|0,y=(i*67%viewH+Math.sin(now*.002+i)*13)|0;
     ctx.fillStyle=dusk?'#fded83ad':i%3?'#fff5b340':'#ffe6b177';ctx.fillRect(x,y,2,2);
     if(i%5===0){
       const wave=(Math.floor(now/140)+i)%4;
       ctx.fillStyle=dusk?'#f7dc5288':'#eec0a5';
       ctx.fillRect(x-2,y-wave,2,2);ctx.fillRect(x+2,y-wave,2,2);
     }
   }
 }
 const topWash=ctx.createLinearGradient(0,0,0,102);topWash.addColorStop(0,'#203d353e');topWash.addColorStop(1,'#203d3500');
 ctx.fillStyle=topWash;ctx.fillRect(0,0,viewW,102);
}
function tick(now){
 requestAnimationFrame(tick);
 const dt=Math.max(.002,Math.min(.04,(now-last)/1000));last=now;
 if(document.hidden)return;
 if(!prologue){updateStroke(now);schedule(state.minute);movement(now);enemies(now);}
 if(started&&!prologue&&!ui.panel.open&&!stroke&&now-lastClock>3000){E.tick(state,4);lastClock=now;if(state.minute>=1440){E.sleep(state);state.location='farm';pos(10,8);fade();toast('Se hizo tarde y has descansado. Amanece en tu finca.',3200)}}
 if(now-lastHUD>132){lastHUD=now;updateHUD()}
 if(now-lastSave>3000){lastSave=now;save()}
 if(!ui.toast.hidden&&now>toastUntil)ui.toast.hidden=true;
 if(panel==='fish'&&state.fishing&&fishPointer)fishPointer.style.left=100*fishPhase(now)+'%';
 if(prologue)renderArrival(now);else render(now,dt);
}
ui.splash.hidden=started;
if('serviceWorker' in navigator&&isSecureContext)navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{});
fit();pos(state.x,state.y);updateHUD();requestAnimationFrame(tick);
