/** Simulación original de Valle del Alisio. Coordenadas de casilla, días enteros y moneda «soles». */
export const WIDTH=40,HEIGHT=30,DAY_LENGTH=1440,DAYS_PER_SEASON=28,FARM={x1:6,y1:10,x2:21,y2:20};
export const SEASONS=[{id:'spring',name:'Primavera'},{id:'summer',name:'Verano'},{id:'autumn',name:'Otoño'},{id:'winter',name:'Invierno'}];
const crops={
 seed_beet:['Remolacha roja','beet',4,15,39,['spring','autumn']],
 seed_eggplant:['Berenjena rayada','eggplant',5,21,51,['summer','autumn'],3],
 seed_potato:['Patata temprana','potato',4,13,32,['spring','winter']],
 seed_wild:['Fresa de monte','wild',6,0,66,['spring','summer','autumn','winter'],3],
 seed_wheat:['Trigo del alisio','wheat',4,12,28,['spring','summer','autumn']],
 seed_frost:['Col violeta','frost',5,24,64,['winter','autumn']],
 seed_turnip:['Nabo de miel','turnip',3,9,24,['spring','autumn']],
 seed_bean:['Judía trepadora','bean',4,15,34,['spring','summer'],2],
 seed_berry:['Baya rosada','berry',5,23,48,['spring','summer'],3],
 seed_melon:['Melón rayado','melon',5,30,73,['summer']],
 seed_corn:['Maíz cobrizo','corn',5,19,43,['summer','autumn'],3],
 seed_pumpkin:['Calabaza de brasa','pumpkin',6,32,89,['autumn']],
 seed_radish:['Rábano de nieve','radish',3,11,30,['winter','spring']],
 seed_snowpea:['Guisante de escarcha','snowpea',4,19,46,['winter'],3],
};
export const CROPS=Object.fromEntries(Object.entries(crops).map(([id,[name,harvest,days,price,sell,seasons,regrow]])=>[id,{id,name,harvest,days,price,sell,seasons,regrow}]));
export const TOOLS={clear:{name:'Desbrozar',energy:2},hoe:{name:'Azada',energy:2},water:{name:'Regadera',energy:1},plant:{name:'Sembrar',energy:1},harvest:{name:'Recoger',energy:0},build:{name:'Colocar',energy:1},pickaxe:{name:'Pico',energy:2},sword:{name:'Espada',energy:2},rod:{name:'Caña',energy:2}};
export const NPCS=[
 {id:'vera',name:'Vera',role:'Semillería',location:'town',likes:['turnip','berry','pumpkin'],lines:['La tierra recuerda lo que le das. Empieza por dos o tres surcos.','No te preocupes si un cultivo falla. Aquí cada estación trae otra oportunidad.','El granero parece otro desde que llegaste; ¿te cuento un truco para que cundan las semillas?']},
 {id:'nil',name:'Nil',role:'Pescador',location:'river',likes:['trout','carp','smelt'],lines:['Si el corcho se hunde, espera un latido antes de recoger.','La corriente suave suele esconder buenas carpas.','Un día de lluvia a orillas del Alisio me arregla la semana.']},
 {id:'maia',name:'Maia',role:'Cantera y herramientas',location:'mine',likes:['copper','quartz','amber'],lines:['Los brillos cálidos suelen señalar cobre. Baja con energía de sobra.','Las cuevas tienen sus propios vecinos. Dale espacio a las criaturas y no corras a oscuras.','Cuando encuentre la veta de cristal que busco te enseñaré un atajo.']},
 {id:'elio',name:'Elio',role:'Biblioteca',location:'town',likes:['quartz','snowpea','inkfish'],lines:['Estoy reconstruyendo el archivo del valle con las aportaciones de todos.','A veces se entiende mejor un lugar por lo que la gente cultiva que por sus mapas.','Ya guardé algunas de tus historias junto a los viejos diarios.']},
 {id:'alba',name:'Alba',role:'Jardinera de la plaza',location:'town',likes:['flowerpot','bean','beet'],lines:['La plaza no necesita flores perfectas. Basta con que alguien se acuerde de regarlas.']},
 {id:'bruna',name:'Bruna',role:'Apicultora de la ribera',location:'river',likes:['berry','flowerpot','wild'],lines:['Si ves una abeja en una flor del camino, déjala terminar. Yo hago lo mismo.']},
 {id:'simon',name:'Simón',role:'Cuidador de la costa',location:'beach',likes:['smelt','inkfish','eggplant'],lines:['Si vas a pescar desde las rocas, te recomiendo el tramo seco. Es el único que no sabe nadar.']},
 {id:'irene',name:'Irene',role:'Panadera del Limonero',location:'home-limonero',likes:['wheat','flour','egg'],lines:['Cuando huele a pan hecho, apago el horno. Cuando huele a pan quemado, también, pero con más prisa.']},
 {id:'dario',name:'Darío',role:'Carpintero del Patio',location:'home-patio',likes:['wood','fence','lantern'],lines:['Si te vas a sentar en ese banco, empieza por el lado que no se mueve. Lo he arreglado hasta la mitad.']},
];
const materials={flour:['Harina tostada',48],loaf:['Pan de campo',113],duckegg:['Huevo de pata',53],lantern:['Farol de cobre',36],egg:['Huevo de corral',31],grain:['Mezcla para gallinas',5,9],chick:['Gallina joven',0,120],fiber:['Fibra',3],wood:['Madera',5],stone:['Piedra',4],coal:['Carbón',8],copper:['Cobre bruto',18],quartz:['Cuarzo lechoso',29],amber:['Ámbar del Alisio',54],gem:['Calcita celeste',85],moss:['Musgo de cueva',12],trout:['Trucha de luna',38],carp:['Carpa de río',30],smelt:['Pejerrey de corriente',48],inkfish:['Pez tinta',72],minnow:['Alevín plateado',15],eel:['Anguila de niebla',56],snack:['Pan de romero',14,25],bait:['Cebo de lino',3,7],fence:['Valla de castaño',4,11],path:['Losa clara',3,8],flowerpot:['Maceta de brezo',11,25],fertilizer:['Compost suave',4,12],copper_bar:['Lingote de cobre',47]};
export const ITEMS=Object.fromEntries(Object.entries(materials).map(([id,[name,sell,price]])=>[id,{id,name,sell,price:price||0,kind:['fence','path','flowerpot','lantern'].includes(id)?'decoration':'material'}]));
for(const c of Object.values(CROPS)){
 ITEMS[c.id]={id:c.id,name:'Semillas de '+c.name.toLowerCase(),price:c.price,sell:Math.floor(c.price/2),kind:'seed'};
 ITEMS[c.harvest]={id:c.harvest,name:c.name,price:0,sell:c.sell,kind:'crop'};
}
export const QUESTS=[
 {id:'first_plant',title:'Un primer surco',desc:'Siembra tres semillas.',metric:'planted',goal:3,coins:35},
 {id:'first_harvest',title:'El fruto de la paciencia',desc:'Recoge seis cultivos.',metric:'harvested',goal:6,coins:75,after:'first_plant'},
 {id:'first_ship',title:'El camino al mercado',desc:'Envía cinco productos en el cajón de ventas.',metric:'shipped',goal:5,coins:55},
 {id:'river',title:'Un día junto al Alisio',desc:'Pesca tres peces.',metric:'fished',goal:3,coins:65},
 {id:'copper',title:'La veta cobriza',desc:'Consigue seis piezas de mineral en la mina.',metric:'mined',goal:6,coins:85},
 {id:'heart',title:'Buenos vecinos',desc:'Alcanza un corazón de amistad con alguien.',metric:'hearts',goal:1,coins:60},
 {id:'deep',title:'Bajo las raíces',desc:'Llega al piso 5 de la mina.',metric:'depth',goal:5,coins:180,after:'copper'},
 {id:'craft',title:'Un sitio para quedarse',desc:'Coloca ocho adornos o losas en tu granja.',metric:'built',goal:8,coins:95},
 {id:'pantry',title:'Despensa del valle',desc:'Envía doce cultivos y pesca seis peces.',metric:'pantry',goal:1,coins:220,after:'first_harvest'},
 {id:'museum',title:'Vitrina de minerales',desc:'Dona cobre, cuarzo y ámbar al archivo.',metric:'donation',goal:3,coins:240,after:'copper'},
 {id:'deep10',title:'La cámara azul',desc:'Llega al piso 10 de la mina.',metric:'depth',goal:10,coins:500,after:'deep'},
 {id:'year',title:'El festival de la cosecha',desc:'Envía 60 productos de la granja antes o después del primer invierno.',metric:'farmShip',goal:60,coins:425,after:'pantry'}
];
export const SELL_TYPES=Object.keys(ITEMS);
const NPC=Object.fromEntries(NPCS.map(x=>[x.id,x]));
const stats0=()=>({planted:0,harvested:0,shipped:0,fished:0,mined:0,creatures:0,hearts:0,depth:0,built:0,farmShip:0});
const plain=x=>x&&typeof x==='object'&&!Array.isArray(x);
const whole=(x,low=0,high=1e6)=>Number.isFinite(x)?Math.max(low,Math.min(high,Math.trunc(x))):low;
const clamp=(x,low,high)=>Math.max(low,Math.min(high,x));
const success=(message,more={})=>({ok:true,message,...more});
const fail=(reason,message)=>({ok:false,reason,message});
const coord=(x,y)=>x+','+y;
const farm=(s,x,y)=>Number.isInteger(x)&&Number.isInteger(y)&&x>=FARM.x1&&y>=FARM.y1&&y<=FARM.y2&&(x<=FARM.x2||s.expanded&&x<=26&&y>=13);
const tint=new Set(['grass','twig','stone']);
const shopQty=n=>Number.isSafeInteger(n)&&n>=1&&n<=999;
const timeInfo=(s)=>{
 const y=Math.floor((s.day-1)/(DAYS_PER_SEASON*4));
 const dayOfYear=(s.day-1)%(DAYS_PER_SEASON*4);
 const index=Math.floor(dayOfYear/DAYS_PER_SEASON);
 s.year=y+1;s.season=SEASONS[index].id;s.seasonDay=dayOfYear%DAYS_PER_SEASON+1;
};
function hash(a,b,c=0){
 let h=Math.imul(a|0,0x45d9f3b)^Math.imul((b|0)+301,0x119de1f3)^Math.imul((c|0)+17,0x5bd1e995);
 h=Math.imul(h^(h>>>16),0x45d9f3b);return ((h^(h>>>16))>>>0)/4294967296;
}
export function itemCount(s,id){return s.inventory[id]||0;}
function add(s,id,n){if(!Object.hasOwn(ITEMS,id))return;s.inventory[id]=(s.inventory[id]||0)+n;if(s.inventory[id]<=0)delete s.inventory[id];}
function xp(s,skill,n){s.skills[skill]=(s.skills[skill]||0)+n;}
export const level=(s,skill)=>Math.min(10,1+Math.floor(Math.sqrt((s.skills[skill]||0)/18)));
const freshTile=()=>({debris:null,tilled:false,watered:false,crop:null,age:0,decor:null,compost:false});
function seededTile(seed,x,y){
 const t=freshTile();
 if(x>=11&&x<=15&&y>=11&&y<=13)return t;
 const r=hash(x,y,seed);
 t.debris=r<.15?'grass':r<.20?'twig':r<.25?'stone':null;
 return t;
}
export function newGame(seed=18331){
 seed=whole(seed,1,0x7fffffff);
 const s={version:1,seed,day:1,minute:360,energy:100,maxEnergy:100,hp:100,money:180,
 stumps:{},mill:false,chest:{},scenes:{},ducks:0,duckeggs:0,inventory:{seed_turnip:8,seed_bean:4,snack:1},tools:{clear:1,hoe:1,water:1,pickaxe:1,sword:1,rod:1},
 tiles:{},quests:{},skills:{farming:0,foraging:0,fish:0,mining:0,combat:0,social:0},
 friendship:{},shipping:{},stats:stats0(),museum:{},mine:{floor:0,maxFloor:1,nodes:[],enemies:[],opened:false},fishing:null,
 location:'farm',x:13,y:8,rain:false,lastSale:0,expanded:false,coop:null,foraged:{}};
 for(let y=FARM.y1;y<=FARM.y2;y++)for(let x=FARM.x1;x<=FARM.x2;x++)s.tiles[coord(x,y)]=seededTile(seed,x,y);
 for(const n of NPCS)s.friendship[n.id]={points:0,talkDay:0,giftDay:0};
 timeInfo(s);return s;
}
export function tileAt(s,x,y){return farm(s,x,y)?s.tiles[coord(x,y)]:null;}
export function loadGame(raw){
 const s=newGame(raw?.seed||18331);
 if(!plain(raw))return s;
 for(const k of ['day','minute','energy','hp','money','lastSale','x','y']){
   const bounds={day:[1,112000],minute:[360,1440],energy:[0,140],hp:[0,100],money:[0,1e9],lastSale:[0,1e9],x:[0,WIDTH-1],y:[0,HEIGHT-1]}[k];
   if(Number.isFinite(raw[k]))s[k]=whole(raw[k],...bounds);
 }
 timeInfo(s);s.rain=s.day!==1&&hash(s.seed,s.day,19)<.23;
 const locations=new Set(['farm','house','town','river','forest','mine','cabin','shop','beach','lake','village','ridge']);
 if(locations.has(raw.location))s.location=raw.location;
 for(const k of ['inventory','shipping','chest'])if(plain(raw[k])){s[k]={};for(const [id,n] of Object.entries(raw[k]))if(Object.hasOwn(ITEMS,id)&&whole(n)>0)s[k][id]=whole(n);}
 for(const key of ['tools','skills','stats'])if(plain(raw[key]))for(const k of Object.keys(s[key]))if(Number.isFinite(raw[key][k]))s[key][k]=whole(raw[key][k],key==='tools'?1:0,key==='tools'?5:1e6);
 for(const q of QUESTS)if(raw.quests?.[q.id]===true)s.quests[q.id]=true;
 for(const id of Object.keys(s.friendship))if(plain(raw.friendship?.[id])){
   s.friendship[id]={points:whole(raw.friendship[id].points,0,1000),talkDay:whole(raw.friendship[id].talkDay,0,s.day),giftDay:whole(raw.friendship[id].giftDay,0,s.day)};
 }
 for(const id of ['copper','quartz','amber','gem','copper_bar'])if(raw.museum?.[id]===true)s.museum[id]=true;
 if(raw.expanded===true){s.expanded=true;for(let y=13;y<=20;y++)for(let x=22;x<=26;x++)s.tiles[coord(x,y)]=seededTile(s.seed,x,y);}
 if(plain(raw.coop)){s.coop={birds:whole(raw.coop.birds,0,4),lastFed:whole(raw.coop.lastFed,0,s.day),eggs:whole(raw.coop.eggs,0,40)};}
 if(plain(raw.stumps))for(const [id,d] of Object.entries(raw.stumps))if(/^\d{1,2},\d{1,2}$/.test(id)&&d>0)s.stumps[id]=whole(d,1,s.day)
 s.mill=raw.mill===true;s.bridge=raw.bridge===true;
 if(s.coop){s.ducks=whole(raw.ducks,0,2);s.duckeggs=whole(raw.duckeggs,0,40)}
 for(const npc of NPCS)if(raw.scenes?.[npc.id]===true)s.scenes[npc.id]=true
 if(plain(raw.foraged)){for(const [id,k] of Object.entries(raw.foraged).slice(0,200))if(/^reed-[0-9]+$|^wood-[0-9]+$|^stone-[0-9]+$/.test(id))s.foraged[id]=whole(k,0,s.day);}
 if(plain(raw.tiles))for(const [k,t] of Object.entries(s.tiles)){
   const r=raw.tiles[k];if(!plain(r))continue;
   t.debris=tint.has(r.debris)?r.debris:null;t.tilled=r.tilled===true;t.watered=r.watered===true;t.compost=r.compost===true;
   t.crop=Object.hasOwn(CROPS,r.crop)?r.crop:null;
   t.age=whole(r.age,0,30);t.decor=ITEMS[r.decor]?.kind==='decoration'?r.decor:null;
 }
 if(plain(raw.mine)){
   s.mine.maxFloor=whole(raw.mine.maxFloor,1,30);const floor=whole(raw.mine.floor,0,s.mine.maxFloor);
   if(floor){const init=floorData(s,floor);for(const group of ['nodes','enemies'])if(Array.isArray(raw.mine[group])){
     for(const a of init[group]){const old=raw.mine[group].find(o=>o?.id===a.id);if(old&&Number.isFinite(old.hp))a.hp=whole(old.hp,0,a.hp);}
   }Object.assign(s.mine,init,{opened:floorOpen(init)});}
 }
 s.maxEnergy=100+4*(level(s,'farming')-1);s.energy=Math.min(s.energy,s.maxEnergy);
 return s;
}
function payEnergy(s,n){
 if(s.energy<n)return false;s.energy-=n;return true;
}
export function farmAction(s,x,y,action='auto',item){
 const t=tileAt(s,x,y);
 if(!t)return fail('outside','Esta casilla no pertenece a la parcela.');
 if(action==='auto'){
   if(t.debris)action='clear';
   else if(t.crop&&t.age>=CROPS[t.crop].days)action='harvest';
   else if(t.crop)action='water';
   else if(!t.tilled)action='hoe';
   else {
     const crop=CROPS[item]||Object.values(CROPS).find(c=>itemCount(s,c.id)>0&&c.seasons.includes(s.season));
     if(!crop)return fail('seed','No hay semillas de esta estación. Pasa por la semillería.');
     action='plant';item=crop.id;
   }
 }
 const energy=a=>{const base=TOOLS[a]?.energy??1;return payEnergy(s,Math.max(0,base-((s.tools[a]||1)>=3&&base>1?1:0)))};
 if(action==='remove'){
   if(!t.decor)return fail('empty','No hay un objeto que retirar.');
   add(s,t.decor,1);t.decor=null;return success('Adorno guardado.');
 }
 if(action==='clear'){
   if(!t.debris)return fail('empty','La tierra ya está limpia.');
   if(!energy(action))return fail('energy','No tienes energía. Come pan o descansa.');
   const found={grass:'fiber',twig:'wood',stone:'stone'}[t.debris];t.debris=null;add(s,found,1);xp(s,'foraging',4);tick(s,4);
   return success('Recoges '+ITEMS[found].name.toLowerCase()+'.',{item:found,tile:t});
 }
 if(t.debris)return fail('debris','Limpia primero la casilla.');
 if(action==='build'){
   if(ITEMS[item]?.kind!=='decoration'||itemCount(s,item)<1)return fail('item','Elige un adorno del inventario.');
   if(t.crop||t.decor)return fail('occupied','La casilla está ocupada.');
   if(!energy(action))return fail('energy','No tienes energía.');
   t.decor=item;t.tilled=false;t.watered=false;add(s,item,-1);s.stats.built++;tick(s,3);
   return success('Colocas '+ITEMS[item].name.toLowerCase()+'.',{tile:t});
 }
 if(t.decor)return fail('occupied','Retira primero el adorno.');
 if(action==='hoe'){
   if(t.tilled||t.crop)return fail('tilled','La tierra ya está preparada.');
   if(!energy(action))return fail('energy','No tienes energía. Come pan o descansa.');
   t.tilled=true;tick(s,4);return success('Tierra preparada.',{tile:t});
 }
 if(action==='plant'){
   const c=CROPS[item];
   if(!t.tilled||t.crop)return fail('soil','Necesitas un surco vacío.');
   if(!c||!itemCount(s,item))return fail('seed','No tienes esa semilla.');
   if(!c.seasons.includes(s.season))return fail('season','No crece en esta estación.');
   if(!energy(action))return fail('energy','No tienes energía.');
   t.crop=item;t.age=0;add(s,item,-1);s.stats.planted++;xp(s,'farming',4);tick(s,3);
   return success('Siembras '+c.name.toLowerCase()+'.',{tile:t});
 }
 if(action==='water'){
   if(!t.tilled||t.watered)return fail('water','Este surco no necesita agua.');
   if(!energy(action))return fail('energy','No tienes energía.');
   t.watered=true;
   for(let i=1;i<s.tools.water;i++){
    const near=tileAt(s,x+i,y)
    if(near?.tilled)near.watered=true
   }
   tick(s,2);return success('Surco regado.',{tile:t});
 }
 if(action==='fertilize'){
   if(!t.tilled||t.compost||!itemCount(s,'fertilizer'))return fail('compost','Necesitas compost y un surco sin abonar.');
   add(s,'fertilizer',-1);t.compost=true;return success('Surco abonado.',{tile:t});
 }
 if(action==='harvest'){
   const c=CROPS[t.crop];
   if(!c||t.age<c.days)return fail('immature','Todavía no está listo para recoger.');
   const n=t.compost?2:1;
   add(s,c.harvest,n);s.stats.harvested+=n;xp(s,'farming',12*n);
   if(c.regrow)t.age=c.days-c.regrow;else {t.crop=null;t.age=0;}
   t.compost=false;tick(s,4);return success('Recoges '+n+' × '+c.name.toLowerCase()+'.',{item:c.harvest,qty:n,tile:t});
 }
 return fail('action','Elige una herramienta.');
}
export function shopInventory(s){return Object.values(ITEMS).filter(i=>i.price>0&&i.id!=='chick'&&(i.kind!=='seed'||CROPS[i.id].seasons.includes(s.season)));}
export function buy(s,id,qty=1){
 const i=Object.hasOwn(ITEMS,id)?ITEMS[id]:null;
 if(!i?.price||!shopQty(qty)||(i.kind==='seed'&&!CROPS[id].seasons.includes(s.season)))return fail('unavailable','No está a la venta en esta estación.');
 const cost=i.price*qty;if(s.money<cost)return fail('money','No tienes suficientes soles.');
 s.money-=cost;add(s,id,qty);return success('Compras '+qty+' × '+i.name.toLowerCase()+'.',{cost,qty,id});
}
export function ship(s,id,qty=1){
 const i=ITEMS[id];
 if(!i?.sell||!shopQty(qty)||itemCount(s,id)<qty)return fail('stock','No queda suficiente para enviar.');
 add(s,id,-qty);s.shipping[id]=(s.shipping[id]||0)+qty;s.stats.shipped+=qty;
 if(i.kind==='crop'||id==='egg')s.stats.farmShip+=qty;
 return success('Envío preparado. Cobrarás al día siguiente.',{value:i.sell*qty,qty,id});
}
export function shipAll(s){
 let qty=0,value=0;
 for(const [id,n] of Object.entries(s.inventory)){
   if(id!=='egg'&&id!=='duckegg'&&!['crop','fish'].includes(ITEMS[id]?.kind))continue;
   const r=ship(s,id,n);if(r.ok){qty+=r.qty;value+=r.value;}
 }
 return qty?success('Envío de '+qty+' productos preparado.',{qty,value}):fail('stock','No tienes cosechas, huevos o peces para enviar.');
}
for(const id of ['trout','carp','smelt','inkfish','minnow','eel'])ITEMS[id].kind='fish';
export function upgradeCost(s,tool){
 if(!Object.hasOwn(s.tools,tool)||s.tools[tool]>=5)return null;
 const n=s.tools[tool];return {money:160*n*n,copper:n<3?n*2:0,bar:n>=3?n-1:0};
}
export function upgrade(s,tool){
 const c=upgradeCost(s,tool);
 if(!c)return fail('level','No se puede mejorar más esta herramienta.');
 if(s.money<c.money||itemCount(s,'copper')<c.copper||itemCount(s,'copper_bar')<c.bar)return fail('cost','No tienes todos los materiales de la mejora.');
 s.money-=c.money;if(c.copper)add(s,'copper',-c.copper);if(c.bar)add(s,'copper_bar',-c.bar);s.tools[tool]++;
 return success(TOOLS[tool].name+' al nivel '+s.tools[tool]+'.',{level:s.tools[tool],cost:c});
}
export const recipes={loaf:{flour:1,egg:1},lantern:{copper:1,wood:2,coal:1},copper_bar:{copper:3,coal:1},fence:{wood:2},path:{stone:2},flowerpot:{fiber:3,stone:1},fertilizer:{fiber:2}};
export function craft(s,id){
 const requirements=Object.hasOwn(recipes,id)?recipes[id]:null;if(!requirements)return fail('recipe','No conoces esa receta.');
 for(const [k,n] of Object.entries(requirements))if(itemCount(s,k)<n)return fail('cost','Falta '+ITEMS[k].name.toLowerCase()+'.');
 for(const [k,n] of Object.entries(requirements))add(s,k,-n);add(s,id,1);tick(s,8);return success('Fabricas '+ITEMS[id].name.toLowerCase()+'.');
}
export function eat(s,id='snack'){
 if(!['loaf','snack','turnip','berry','bean','radish','snowpea'].includes(id)||!itemCount(s,id))return fail('food','No tienes ese alimento.');
 add(s,id,-1);s.energy=Math.min(s.maxEnergy,s.energy+(id==='loaf'?65:id==='snack'?32:15));s.hp=Math.min(100,s.hp+14);return success('Recuperas energía.');
}
export function tick(s,mins=1){
 s.minute=Math.min(DAY_LENGTH,s.minute+whole(mins,0,360));
 return {ok:true,asleep:s.minute>=DAY_LENGTH,minute:s.minute};
}
export function sleep(s){
 let paid=0;
 for(const [id,n] of Object.entries(s.shipping)){if(ITEMS[id])paid+=n*ITEMS[id].sell;}
 s.shipping={};s.money+=paid;s.lastSale=paid;
 const rain=s.rain,previous=s.season;s.day++;timeInfo(s);s.minute=360;s.maxEnergy=100+4*(level(s,'farming')-1);s.energy=s.maxEnergy;s.hp=100;
 s.rain=hash(s.seed,s.day,19)<.23;
 for(const t of Object.values(s.tiles)){
   if(t.crop){
     const c=CROPS[t.crop];
     if(previous!==s.season&&!c.seasons.includes(s.season)){t.crop=null;t.age=0;t.compost=false;}
     else if(t.watered||rain)t.age=Math.min(c.days,t.age+1);
   }
   t.watered=s.rain&&t.tilled;
 }
 if(s.coop?.lastFed===s.day-1&&s.day%2===0)s.duckeggs=Math.min(40,s.duckeggs+s.ducks*3);
 if(s.coop&&s.coop.lastFed===s.day-1)s.coop.eggs=Math.min(40,s.coop.eggs+s.coop.birds);
 s.fishing=null;s.mine.floor=0;s.mine.nodes=[];s.mine.enemies=[];s.mine.opened=false;
 return success(paid?'Nuevo día. El envío deja '+paid+' soles.':'Amanece un día nuevo.',{paid,season:s.season,day:s.day,rain:s.rain});
}
export function talk(s,npc){
 const n=NPC[npc],f=s.friendship[npc];if(!n||!f)return fail('npc','No hay nadie aquí.');
 if(f.talkDay!==s.day){f.points=Math.min(1000,f.points+9);f.talkDay=s.day;xp(s,'social',4);tick(s,4);}
 const idx=f.points<24?0:f.points<70?1:2;
 s.stats.hearts=Math.max(s.stats.hearts,...Object.values(s.friendship).map(p=>Math.floor(p.points/40)));
 if(f.points>=40&&!s.scenes[npc]){
  s.scenes[npc]=true
  const [line,item]={
   vera:['Vera abre una caja de lata. «Mi madre escondió aquí el último trigo del molino. ¿Lo sembramos otra vez?»','seed_wheat'],
   nil:['Nil desata un nudo de su red. «Cuando el faro enciende su luz, las anguilas salen al río. Prueba con esto.»','bait'],
   maia:['Maia deja un lingote aún tibio en el banco. «Mi primera colada salió torcida. Esta es para tu regadera.»','copper_bar'],
   elio:['Elio despliega un plano del paseo. «Antes encendíamos un farol en cada curva. Pon este donde te haga falta.»','lantern'],
   alba:['Alba limpia una maceta con el delantal. «La vacié para trasplantar el brezo. Llévatela; no quiero verla criando polvo.»','flowerpot'],
   bruna:['Bruna rompe el nudo de un saquito. «Las hojas de debajo de las colmenas hacen buen compost. Prueba en un surco.»','fertilizer'],
   simon:['Simón desenrolla una cuerda vieja. «La hebra buena va por dentro. Si quieres cebo, esta todavía tiene para un par de lances.»','bait'],
   irene:['Irene envuelve un pan pequeño en un paño. «Este no lleva marca. Lo hago para que alguien se lo coma antes de llegar al puente.»','loaf'],
   dario:['Darío levanta un listón y sopla la viruta. «Este castaño ya está curado. Si lo necesitas en la finca, mejor eso a que me lo lleve a otro montón.»','wood']
  }[npc]
  add(s,item,1);return success(line+'  +1 '+ITEMS[item].name,{npc:n,scene:true})
 }
 return success(n.lines[Math.min(n.lines.length-1,idx)],{npc:n,hearts:Math.floor(f.points/40),points:f.points});
}
export function gift(s,npc,id){
 const n=NPC[npc],f=s.friendship[npc];if(!n||!f||!itemCount(s,id))return fail('gift','No tienes ese regalo.');
 if(f.giftDay===s.day)return fail('daily','Ya le has hecho un regalo hoy.');
 const loved=n.likes.includes(id);add(s,id,-1);f.points=Math.min(1000,f.points+(loved?28:12));f.giftDay=s.day;
 s.stats.hearts=Math.max(s.stats.hearts,Math.floor(f.points/40));xp(s,'social',8);tick(s,3);
 return success(loved?'¡Me encanta! Gracias por acordarte.':'Muchas gracias por el detalle.',{hearts:Math.floor(f.points/40)});
}
export function donate(s,id){
 if(!['copper','quartz','amber','gem','copper_bar'].includes(id)||!itemCount(s,id)||s.museum[id])return fail('donate','El archivo ya lo tiene o no llevas una muestra.');
 add(s,id,-1);s.museum[id]=true;return success(ITEMS[id].name+' incorporado al archivo.');
}
export function questStatus(s,id){
 const q=typeof id==='string'?QUESTS.find(o=>o.id===id):id;
 if(!q)return null;
 const status={pantry:s.stats.farmShip>=12&&s.stats.fished>=6?1:0,donation:Object.keys(s.museum).length};
 const count=status[q.metric]??s.stats[q.metric]??0;
 const claimed=s.quests[q.id]===true,available=!q.after||s.quests[q.after]===true;
 return {...q,available,count,claimed,ready:available&&!claimed&&count>=q.goal};
}
export function claim(s,id){
 const q=questStatus(s,id);if(!q?.ready)return fail('quest','Aún no has cumplido este encargo.');
 s.quests[id]=true;s.money+=q.coins;return success('Encargo completado: +'+q.coins+' soles.',{coins:q.coins,quest:q});
}
export function cast(s,spot='river'){
 if(s.fishing)return fail('fishing','Ya tienes la caña echada.');
 if(!payEnergy(s,Math.max(1,3-Math.floor(s.tools.rod/2))))return fail('energy','No tienes energía para pescar.');
 const rng=hash(s.seed,s.day,s.minute+31*s.stats.fished);
 const list=spot==='lake'?['carp','eel','trout','inkfish']:spot==='sea'?['smelt','minnow','inkfish','eel']:['minnow','carp','trout','smelt'];
 if(s.minute>=1080||s.minute<420)list[0]='eel'
 if(s.rain&&spot==='river')list[2]='eel'
 const rareAdjust=s.rain?.17:0,id=list[Math.min(list.length-1,Math.floor((rng+rareAdjust)*list.length))];
 const baited=itemCount(s,'bait')>0;if(baited)add(s,'bait',-1);
 const difficulty=clamp(.42+ITEMS[id].sell/200-.055*(s.tools.rod-1)-.022*(level(s,'fish')-1)-(baited?.10:0),.24,.79);
 s.fishing={id,spot,difficulty,target:.23+rng*.54,wait:2+Math.floor(rng*3)};tick(s,8);
 return success('La boya se hunde. Recoge cuando pase por el centro.',{...s.fishing});
}
export function reel(s,precision=.72){
 const f=s.fishing;if(!f)return fail('fishing','Primero lanza la caña.');
 s.fishing=null;
 if(!Number.isFinite(precision)||precision<f.difficulty){tick(s,4);return fail('escaped','Se ha soltado. Prueba otra vez.');}
 add(s,f.id,1);s.stats.fished++;xp(s,'fish',6+Math.floor(ITEMS[f.id].sell/8));tick(s,5);
 return success('Pescas '+ITEMS[f.id].name.toLowerCase()+'.',{id:f.id,item:f.id,qty:1});
}
export function cancelFish(s){s.fishing=null;return success('Recoges la caña.');}
const ORES=['stone','coal','copper','quartz','amber','gem'];
function floorData(s,floor){
 const nodes=[],enemies=[],positions=new Set();
 const pick=(n,tag)=>{
   for(let j=0;j<90;j++){const x=8+Math.floor(hash(s.seed+tag,floor,n*90+j)*24),y=7+Math.floor(hash(s.seed+83+tag,floor,n*49+j)*15),k=coord(x,y);if(!positions.has(k)&&!(Math.abs(x-20)<2&&y>=20)){positions.add(k);return [x,y];}}
   return [9+n%21,8+n%12];
 };
 for(let i=0;i<8+Math.min(5,Math.floor(floor/2));i++){
   const [x,y]=pick(i,33),rank=hash(s.seed,floor,i);
   let ore=i===0?'copper':rank<.31?'stone':rank<.52?'coal':rank<.78?'copper':floor<3?'copper':floor<5?'quartz':floor<9?(rank>.94?'amber':'quartz'):rank>.95?'gem':'amber';
   if(i===1&&floor>=3)ore=floor>=9?'gem':floor>=5?'amber':'quartz';
   const hp=ore==='stone'||ore==='coal'?2:2+Math.floor(floor/5);
   nodes.push({id:'ore-'+i,x,y,type:ore,hp,maxHp:hp});
 }
 for(let i=0;i<1+Math.min(6,Math.floor(floor/2));i++){
   const [x,y]=pick(i,109),type=floor>=7&&i%3===2?'spirit':floor>=3&&i%2?'bat':'slime',hp=2+Math.floor(floor/4);
   enemies.push({id:'foe-'+i,x,y,type,hp,maxHp:hp});
 }
 return {floor,nodes,enemies};
}
function floorOpen(m){return m.nodes.filter(n=>!n.hp).length>=4||m.enemies.every(e=>!e.hp)&&m.nodes.some(n=>!n.hp);}
export function enterMine(s,floor=1){
 floor=whole(floor,1,Math.min(s.mine.maxFloor,30));
 if(s.mine.floor===floor&&s.mine.nodes.length)return success('Piso '+floor+'.',{floor});
 Object.assign(s.mine,floorData(s,floor),{opened:false});s.stats.depth=Math.max(floor,s.stats.depth);s.mine.maxFloor=Math.max(s.mine.maxFloor,floor);
 return success('Entras en el piso '+floor+'.',{floor,mine:s.mine});
}
export function leaveMine(s){s.mine.floor=0;s.mine.nodes=[];s.mine.enemies=[];s.mine.opened=false;return success('Regresas a la superficie.');}
export function mineAction(s,action='auto',x,y){
 const m=s.mine;if(!m.floor)return fail('mine','Primero entra en la mina.');
 const exists=a=>a.hp>0&&(x==null||a.x===x&&a.y===y||a.id===x);
 const living=m.enemies.find(exists),node=m.nodes.find(exists);
 const fight=action==='attack'||action==='sword'||(action==='auto'&&living);
 const entity=fight?living:node;if(!entity)return fail('target',fight?'No hay criaturas al alcance.':'Aquí no queda mineral.');
 const tool=fight?s.tools.sword:s.tools.pickaxe;
 if(!payEnergy(s,Math.max(1,2-Math.floor(tool/3))))return fail('energy','No tienes energía. Regresa a casa o come algo.');
 entity.hp=Math.max(0,entity.hp-tool);tick(s,fight?4:6);
 const gone=entity.hp===0;
 if(gone){
   const loot=fight?'moss':entity.type;
   const qty=fight?1:entity.type==='stone'?2:1+Math.floor(tool/2);
   add(s,loot,qty);
   if(fight){s.stats.creatures++;xp(s,'combat',10+m.floor);}
   else{s.stats.mined+=qty;xp(s,'mining',6+ORES.indexOf(entity.type)*2);}
   m.opened=floorOpen(m);
   return success(fight?'La criatura se esconde. Recoges musgo.':'Recoges '+qty+' × '+ITEMS[loot].name.toLowerCase()+'.',{gone,item:loot,qty,opened:m.opened,hp:entity.hp});
 }
 if(fight){
   s.hp=Math.max(0,s.hp-5-Math.floor(m.floor/4));
   if(!s.hp){leaveMine(s);s.hp=30;s.energy=Math.max(s.energy,15);s.minute=Math.min(DAY_LENGTH,s.minute+60);return success('Te refugias fuera de la cueva. No pierdes tus objetos.',{fainted:true});}
 }
 return success(fight?'La criatura retrocede.':'La roca empieza a resquebrajarse.',{gone:false,hp:entity.hp,opened:m.opened});
}
export function descend(s){
 if(!s.mine.floor)return fail('mine','Primero entra en la mina.');
 if(!s.mine.opened&&!floorOpen(s.mine))return fail('stairs','Rompe cuatro rocas, o ahuyenta a la fauna y rompe una roca, para descubrir el descenso.');
 if(s.mine.floor>=30)return fail('deepest','Has alcanzado el último piso.');
 const floor=s.mine.floor+1;
 s.mine.maxFloor=Math.max(floor,s.mine.maxFloor);tick(s,10);return enterMine(s,floor);
}


export const FARM_EXPANSION=Object.freeze({money:450,wood:12,stone:10});
export const COOP_COST=Object.freeze({money:350,wood:14,stone:9});
export function canAfford(s,cost){return Object.entries(cost).every(([k,n])=>k==='money'?s.money>=n:itemCount(s,k)>=n);}
function spend(s,cost){for(const [k,n] of Object.entries(cost))if(k==='money')s.money-=n;else add(s,k,-n);}
export function expandFarm(s){
 if(s.expanded)return fail('expanded','El bancal este ya está abierto.');
 if(!canAfford(s,FARM_EXPANSION))return fail('cost','Faltan materiales para ampliar la finca.');
 spend(s,FARM_EXPANSION);s.expanded=true;
 for(let y=13;y<=20;y++)for(let x=22;x<=26;x++)s.tiles[coord(x,y)]=seededTile(s.seed,x,y);
 return success('Has recuperado el bancal este: 40 nuevas casillas.');
}
export function buildCoop(s){
 if(s.coop)return fail('coop','Ya tienes un gallinero.');
 if(!canAfford(s,COOP_COST))return fail('cost','Faltan materiales para construir el gallinero.');
 spend(s,COOP_COST);s.coop={birds:1,lastFed:0,eggs:0};return success('Gallinero construido. Incluye tu primera gallina.');
}
export function buyHen(s){
 if(!s.coop||s.coop.birds>=4||s.money<120)return fail('coop','No hay sitio o no te alcanzan los soles.');
 s.money-=120;s.coop.birds++;return success('Una gallina más se muda a tu finca.');
}
export function feedHens(s){
 const c=s.coop;if(!c||!c.birds||c.lastFed===s.day)return fail('coop','Ya han comido hoy.');
 if(itemCount(s,'grain')<c.birds+s.ducks)return fail('grain','Necesitas una ración por gallina. Compra mezcla en la Alacena.');
 add(s,'grain',-c.birds-s.ducks);c.lastFed=s.day;return success('Gallinas alimentadas. Habrá huevos mañana.');
}
export function collectEggs(s){
 const c=s.coop;if(!c||(!c.eggs&&!s.duckeggs))return fail('empty','Aún no hay huevos.');
 const n=c.eggs+s.duckeggs;add(s,'egg',c.eggs);add(s,'duckegg',s.duckeggs);s.duckeggs=0;c.eggs=0;return success('Recoges '+n+' huevos.');
}
export function forage(s,id,type){
 if(!['wood','stone','fiber'].includes(type)||!/^reed-[0-9]+$|^wood-[0-9]+$|^stone-[0-9]+$/.test(id))return fail('forage','No hay nada que recoger aquí.');
 if(s.foraged[id]&&s.day-s.foraged[id]<2)return fail('regrow','Este lugar tarda dos días en regenerarse.');
 if(!payEnergy(s,2))return fail('energy','No tienes energía. Come pan o descansa.');
 const n=type==='fiber'?2:3;s.foraged[id]=s.day;add(s,type,n);xp(s,'foraging',6);tick(s,7);
 return success('Recoges '+n+' × '+ITEMS[type].name.toLowerCase()+'.');
}

export function transfer(s,src,id,n){
 if(!['chest','inventory'].includes(src)||!Object.hasOwn(ITEMS,id)||!Number.isSafeInteger(n)||n<1||!(s[src][id]>=n))return false
 const dest=s[src==='inventory'?'chest':'inventory']
 if((dest[id]||0)+n>1e6)return false
 dest[id]=(dest[id]||0)+n
 if(!(s[src][id]-=n))delete s[src][id]
 return true
}
export const millCost={wood:12,stone:8,wheat:3}
export function mill(s){
 const cost=s.mill?{wheat:1}:millCost
 if(!canAfford(s,cost))return fail('cost','Faltan materiales.')
 spend(s,cost)
 if(!s.mill){s.mill=true;return success('¡El molino vuelve a girar! Ya puedes moler trigo.')}
 add(s,'flour',1);tick(s,15);return success('Obtienes harina tostada.')
}
export function buyDuck(s){
 if(!s.coop||s.ducks>=2||s.money<190)return fail('duck','Necesitas una plaza y 190 soles.')
 s.money-=190;s.ducks++;return success('Una pata se une al corral.')
}

export function felled(s,x,y){
 const day=s.stumps[coord(x,y)]
 return !!day&&s.day-day<7
}
export function fell(s,x,y){
 if(s.location!=='farm'||felled(s,x,y)||!payEnergy(s,5))return fail('tree','No puedes talar ahora.')
 s.stumps[coord(x,y)]=s.day;add(s,'wood',4);tick(s,12);xp(s,'foraging',6)
 return success('Recoges cuatro maderas. El árbol rebrotará en una semana.')
}
export function exchange(s){
 if(s.year<2||!canAfford(s,{gem:1,flour:2}))return fail('exchange','Faltan materiales.')
 spend(s,{gem:1,flour:2});add(s,'seed_wild',5)
 return success('Recibes cinco semillas de fresa de monte.')
}
