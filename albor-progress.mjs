/** Progression and the non-monetary games of Puerto Albor. Engine-independent. */
export const CITY_PASS=Object.freeze({quests:4,level:3,cost:240});
export const ALBOR_RESIDENTS=Object.freeze({
 'albor-gallery':Object.freeze({id:'celia',npc:'celia',kind:'npc',x:22,y:16,action:'talk',label:'Celia'}),
 'puerto-albor':Object.freeze({id:'julian',npc:'julian',kind:'npc',x:11,y:12,action:'talk',label:'Julián'})
});
export function installAlborResidents(maps){
 for(const [id,npc] of Object.entries(ALBOR_RESIDENTS))if(maps[id]&&!maps[id].objects.some(o=>o.id===npc.id))maps[id].objects.push({...npc});
}
export const GALLERY_ENTRY=Object.freeze({relics:2,cost:90});
export const ALBOR_BADGE='albor_badge';
export const GALLERY_POSTCARD='albor_postcard';
export const ALBOR_GOODS=Object.freeze({
 saplings:{name:'Cesta del mercado',cost:150,loot:{sapling_lemon:1,seed_beet:3},detail:'Un limonero y tres sobres de remolacha.'},
 foundry:{name:'Paquete de fundición',cost:105,loot:{copper_bar:1,coal:3},detail:'Un lingote de cobre y tres puñados de carbón.'}
});
export const LIGHTS=Object.freeze([
 {id:'faro',label:'Faro',glyph:'M6 1h4v2h2v3h-1v7h2v2H3v-2h2V6H4V3h2z',ink:'#ecd097'},
 {id:'ancla',label:'Ancla',glyph:'M7 1h2v2h2v2H9v2h4v2H9v4h3v-2h2v3h-3v1H5v-1H2v-3h2v2h3V9H3V7h4V5H5V3h2z',ink:'#accdc2'},
 {id:'estrella',label:'Estrella',glyph:'M6 1h4v4h5v4h-3v5h-3v-3H7v3H4V9H1V5h5z',ink:'#f3bf70'},
 {id:'pez',label:'Pez',glyph:'M2 5h2v1h2V4h7v1h2v6h-2v1H6v-2H4v1H2zm9 1v2h2V6z',ink:'#e9ae9d'}
]);
const positiveInt=n=>Number.isSafeInteger(n)&&n>=0;
const int=(n,max)=>positiveInt(n)?Math.min(n,max):0;
const ok=(message,extra={})=>({ok:true,message,...extra});
const fail=message=>({ok:false,message});
const currentDay=s=>Math.max(1,int(s.day,112000));
const empty=()=>({pass:false,gallery:false,postcard:false,badge:false,arcadeDay:0,rounds:0,marketDay:0,orders:{}});
export function registerAlborItems(items){
 items[ALBOR_BADGE]={id:ALBOR_BADGE,name:'Insignia del Estuario',price:0,sell:0,kind:'collectible',isKeepsake:true};
 items[GALLERY_POSTCARD]={id:GALLERY_POSTCARD,name:'Postal del primer tren',price:0,sell:0,kind:'collectible',isKeepsake:true};
}
export function loadAlbor(s,raw){
 const a=raw?.albor,day=currentDay(s),data=empty();
 data.pass=a?.pass===true;data.gallery=data.pass&&a?.gallery===true;
 data.postcard=data.gallery&&a?.postcard===true;data.badge=data.pass&&a?.badge===true;
 if(data.pass&&int(a?.arcadeDay,112000)===day){data.arcadeDay=day;data.rounds=int(a.rounds,3);}
 if(data.pass&&int(a?.marketDay,112000)===day){data.marketDay=day;for(const id of Object.keys(ALBOR_GOODS))if(a.orders?.[id]===true)data.orders[id]=true;}
 s.albor=data;return data;
}
const plan=s=>s.albor??(s.albor=empty());
const bag=s=>s.inventory??(s.inventory={});
const grant=(s,item,n=1)=>{bag(s)[item]=int(bag(s)[item],1e6)+n;};
export function trainPass(s,{quests=0,best=1}={}){
 const completed=int(quests,999),level=int(best,10),passed=!!s.albor?.pass;
 const conditions=[
  {label:'Encargos personales entregados',have:completed,need:CITY_PASS.quests,met:completed>=CITY_PASS.quests},
  {label:'Nivel de tu mejor habilidad',have:level,need:CITY_PASS.level,met:level>=CITY_PASS.level},
  {label:'Soles para el abono',have:s.money||0,need:CITY_PASS.cost,met:(s.money||0)>=CITY_PASS.cost}
 ];
 return {passed,conditions,available:!passed&&conditions.every(c=>c.met)};
}
export function buyTrainPass(s,progress){
 const status=trainPass(s,progress);
 if(status.passed)return fail('Ya tienes el abono.');
 if(!status.available)return fail('Todavía no cumples las condiciones del abono.');
 s.money-=CITY_PASS.cost;plan(s).pass=true;
 return ok('Abono de la ciudad conseguido. Puedes viajar cuando quieras.');
}
export function openAlborGallery(s,shown=0){
 if(!s.albor?.pass)return fail('Primero necesitas el abono de la ciudad.');
 if(s.albor.gallery)return fail('Ya puedes entrar en la galería.');
 if(shown<GALLERY_ENTRY.relics){
  if((s.money||0)<GALLERY_ENTRY.cost)return fail('Te faltan soles para la entrada.');
  s.money-=GALLERY_ENTRY.cost;
 }
 s.albor.gallery=true;
 return ok('La Galería del Puerto abre para ti. Puedes volver sin pagar.');
}
export function claimAlborPostcard(s){
 if(!s.albor?.gallery)return fail('Aún no has visitado la galería.');
 if(s.albor.postcard)return fail('Ya guardaste tu postal.');
 s.albor.postcard=true;grant(s,GALLERY_POSTCARD);
 return ok('Te llevas la postal del primer tren del estuario.');
}
export function marketPurchased(s,id){
 return s.albor?.marketDay===currentDay(s)&&s.albor.orders?.[id]===true;
}
export function buyAlborGoods(s,id){
 if(!Object.hasOwn(ALBOR_GOODS,id)||!s.albor?.pass)return fail('Este puesto no está disponible.');
 const a=plan(s),day=currentDay(s),order=ALBOR_GOODS[id];
 if(marketPurchased(s,id))return fail('Has comprado la remesa de hoy de este puesto.');
 if((s.money||0)<order.cost)return fail('Te faltan soles.');
 if(a.marketDay!==day){a.marketDay=day;a.orders={};}
 s.money-=order.cost;a.orders[id]=true;
 for(const [item,n] of Object.entries(order.loot))grant(s,item,n);
 return ok(order.name+' a la mochila.');
}
export function arcadeStatus(s){
 const a=s.albor,day=currentDay(s);
 const wins=a?.arcadeDay===day?int(a.rounds,3):0;
 return {wins,next:wins+1,finished:wins>=3,badge:!!a?.badge};
}
export function arcadeSequence(s,round=1){
 const n=Math.max(1,Math.min(3,round|0));
 let hash=(Math.imul((s.seed||18331)^currentDay(s),0x1f123bb5)^Math.imul(n,0x159a55e7))>>>0;
 const sequence=[];
 for(let i=0;i<2+n;i++){
  hash=(Math.imul(hash^(hash>>>15),0x4bd36ddb)+0x8192f991)>>>0;
  let idx=(hash>>>18)&3;
  if(i&&LIGHTS[idx].id===sequence[i-1])idx=(idx+1+(hash&1))&3;
  sequence.push(LIGHTS[idx].id);
 }
 return sequence;
}
/** Memorize and reproduce a pattern: no stake, currency, tokens or monetary prizes. */
export function finishArcadeRound(s,round,answer){
 if(!s.albor?.pass)return fail('El salón aún no está abierto.');
 const a=plan(s),st=arcadeStatus(s);
 if(st.finished||round!==st.next)return fail('La ronda ya no está disponible.');
 const needed=arcadeSequence(s,round);
 if(!Array.isArray(answer)||answer.length!==needed.length||needed.some((item,i)=>item!==answer[i]))
  return fail('La secuencia no coincide. Puedes volver a mirarla e intentarlo de nuevo.');
 a.arcadeDay=currentDay(s);a.rounds=round;
 if(round===3&&!a.badge){
  a.badge=true;grant(s,ALBOR_BADGE);
  return ok('¡Tres rondas! Te dan la Insignia del Estuario.',{round,champion:true});
 }
 return ok(round===3?'¡Tres rondas! Has completado el reto de hoy.':'Bien visto. Ya puedes pasar a la siguiente ronda.',{round});
}
