import {ITEMS,tileAt,itemCount} from './engine.mjs';

export const MACHINES=Object.freeze({
 press:{name:'Prensa de zumos',detail:'Exprime remolachas, calabazas y bayas.',cost:{wood:8,stone:3}},
 prep_station:{name:'Mesa de preparación',detail:'Pela, limpia y trocea verduras.',cost:{wood:6,stone:4}},
 industrial_kiln:{name:'Horno de tiro largo',detail:'Dos lingotes por carbón. Lo fabrica Nora en el Pinar.',exclusive:true,cost:{}},
 kiln:{name:'Horno de fundición',detail:'Carbón y mineral entran; lingotes salen.',cost:{stone:12,copper:3,coal:2}},
 polisher:{name:'Pulidora de gemas',detail:'Quita las asperezas a cuarzos, ámbares y calcitas.',cost:{wood:7,stone:8,copper:4}}
});
const products={
 beet_juice:['Zumo de remolacha',64],pumpkin_juice:['Zumo de calabaza',146],berry_juice:['Zumo de bayas',79],
 sliced_pumpkin:['Calabaza troceada',125],peeled_eggplant:['Berenjena pelada',81],peeled_potato:['Patatas peladas',59],chopped_turnip:['Nabo en dados',34],
 quartz_polished:['Cuarzo pulido',49],amber_polished:['Ámbar pulido',89],gem_polished:['Calcita pulida',135]
};
export const PRODUCTION=Object.freeze(Object.fromEntries([
 ['press','beet_juice',55,{beet:1}],['press','pumpkin_juice',100,{pumpkin:1}],['press','berry_juice',65,{berry:1}],
 ['prep_station','sliced_pumpkin',40,{pumpkin:1}],['prep_station','peeled_eggplant',40,{eggplant:1}],['prep_station','peeled_potato',30,{potato:1}],['prep_station','chopped_turnip',28,{turnip:1}],
 ['kiln','copper_bar',115,{copper:2,coal:1}],
 ['industrial_kiln','industrial_copper',55,{copper:4,coal:1},'copper_bar',2],
 ['polisher','quartz_polished',60,{quartz:1}],['polisher','amber_polished',90,{amber:1}],['polisher','gem_polished',120,{gem:1}]
].map(([machine,id,minutes,cost,output=id,yieldQty=1])=>[id,{id,machine,minutes,cost,output,yieldQty}])));

export function registerWorkshop(){
 ITEMS.copper_bar.sell=64;
 for(const [id,m] of Object.entries(MACHINES))ITEMS[id]={id,name:m.name,sell:0,price:0,kind:'decoration'};
 for(const [id,[name,sell]] of Object.entries(products))ITEMS[id]={id,name,sell,price:0,kind:'artisan'};
}
const has=(record,key)=>Object.hasOwn(record,key);
const key=(x,y)=>x+','+y;
const now=s=>(s.day-1)*1440+s.minute;
const fail=message=>({ok:false,message});
const ok=message=>({ok:true,message});
const stock=(s,cost,n=1)=>Object.entries(cost).every(([id,count])=>itemCount(s,id)>=count*n);
const total=(cost,n=1)=>Object.entries(cost).map(([id,count])=>count*n+' × '+(ITEMS[id]?.name||id)).join(' + ');
export const ingredients=total;
export const availableBatches=(s,r)=>Object.keys(r.cost).every(id=>has(ITEMS,id))?Math.min(5,...Object.entries(r.cost).map(([id,n])=>Math.floor(itemCount(s,id)/n))):0;
export const recipesFor=id=>Object.values(PRODUCTION).filter(r=>r.machine===id&&Object.keys(r.cost).every(k=>has(ITEMS,k)));

export function loadWorkshop(s,raw){
 s.machines={};
 for(const [pos,t] of Object.entries(s.tiles)){
  if(!has(MACHINES,t.decor??''))continue;
  const j=raw?.machines?.[pos],r=j&&has(PRODUCTION,j.recipe)?PRODUCTION[j.recipe]:null;
  if(r?.machine!==t.decor||!Number.isInteger(j?.due)||j.due<360||j.due>now(s)+600||!Number.isInteger(j?.qty)||j.qty<1||j.qty>5)continue;
  s.machines[pos]={recipe:r.id,due:j.due,qty:j.qty};
 }
}
export function machineAt(s,x,y){
 const id=tileAt(s,x,y)?.decor;
 return has(MACHINES,id??'')?id:null;
}
export function jobAt(s,x,y){
 const job=s.machines?.[key(x,y)];
 if(!job)return null;
 const remaining=Math.max(0,job.due-now(s));
 return {...job,remaining,status:remaining?'working':'ready'};
}
export function buildMachine(s,id){
 if(!has(MACHINES,id))return fail('No conoces ese plano.');
 const m=MACHINES[id];
 if(m.exclusive)return fail('Solo Nora fabrica este horno.');
 if(!stock(s,m.cost))return fail('Materiales necesarios: '+total(m.cost)+'.');
 for(const [item,n] of Object.entries(m.cost))s.inventory[item]-=n;
 s.inventory[id]=itemCount(s,id)+1;
 return ok('Has construido '+m.name.toLowerCase()+'. Elige dónde colocarla.');
}
export function startBatch(s,x,y,recipe,qty=1){
 const r=has(PRODUCTION,recipe)?PRODUCTION[recipe]:null;
 if(!r||machineAt(s,x,y)!==r.machine)return fail('Esa receta necesita otra máquina.');
 if(jobAt(s,x,y))return fail('Retira el lote antes de empezar otro.');
 if(!Number.isInteger(qty)||qty<1||qty>availableBatches(s,r))return fail('No tienes ingredientes para ese lote.');
 for(const [item,n] of Object.entries(r.cost))s.inventory[item]-=n*qty;
 (s.machines??={})[key(x,y)]={recipe:r.id,qty,due:now(s)+r.minutes*qty};
 return ok('Lote en marcha. Puedes seguir con otras tareas.');
}
export function collectBatch(s,x,y){
 const j=jobAt(s,x,y);
 if(j?.status!=='ready'||machineAt(s,x,y)!==PRODUCTION[j.recipe]?.machine)return fail('El lote todavía no está listo.');
 const {output,yieldQty}=PRODUCTION[j.recipe],n=j.qty*yieldQty;
 s.inventory[output]=itemCount(s,output)+n;
 delete s.machines[key(x,y)];
 return ok('Recoges '+n+' × '+ITEMS[output].name.toLowerCase()+'.');
}
const minerals=new Set(['coal','copper','quartz','amber','gem','copper_bar','quartz_polished','amber_polished','gem_polished']);
export const accepts=(shop,id)=>shop==='smith'?minerals.has(id):shop==='grocer'&&ITEMS[id]?.sell>0&&!minerals.has(id)&&(['crop','artisan','fish'].includes(ITEMS[id].kind)||['egg','duckegg','flour','loaf','oyster_mushroom','copper_mushroom','shell'].includes(id));
export function sellNow(s,shop,id,qty=1){
 if(!accepts(shop,id))return fail('Aquí no compran ese producto.');
 if(!Number.isInteger(qty)||qty<1||qty>itemCount(s,id))return fail('No llevas tantas unidades.');
 const value=ITEMS[id].sell*qty;
 s.inventory[id]-=qty;s.money+=value;
 return {...ok('Cobras '+value+' soles por '+qty+' × '+ITEMS[id].name.toLowerCase()+'.'),value};
}
