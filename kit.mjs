/** Mochila y cinturón persistentes de Valle del Alisio. No depende del DOM. */
import {CROPS, ITEMS, ORCHARD, itemCount, toolProfile, SEASONS} from './engine.mjs';

export const KIT_VERSION=2;
export const BELT_SIZE=9;
export const KIT_TOOLS=Object.freeze({
 clear:{id:'clear',name:'Hacha de mano',price:22,shop:'upgrade',vendor:'Herrería de Maia',desc:'Corta ramas y troncos por golpes. Mejora el filo en la herrería.'},
 hoe:{id:'hoe',name:'Azada',price:24,shop:'upgrade',vendor:'Herrería de Maia',desc:'Abre surcos en suelo limpio.'},
 water:{id:'water',name:'Regadera',price:25,shop:'shop',vendor:'La Alacena',desc:'Riega tus cultivos para que crezcan.'},
 pickaxe:{id:'pickaxe',name:'Pico corto',price:34,shop:'upgrade',vendor:'Herrería de Maia',desc:'Rompe vetas y rocas en la mina.'},
 sword:{id:'sword',name:'Espada',price:34,shop:'upgrade',vendor:'Herrería de Maia',desc:'Defiéndete de las criaturas de las cuevas.'},
 rod:{id:'rod',name:'Caña de pescar',price:26,shop:'shop',vendor:'La Alacena',desc:'Lanza la línea desde un punto de pesca.'}
});
export const KIT_HELPERS=Object.freeze({
 harvest:{id:'harvest',name:'Cesta de cosecha',desc:'Recoge los cultivos maduros. No gasta energía.'},
 auto:{id:'auto',name:'Modo Auto',desc:'Ayuda opcional: elige una tarea usando las herramientas que ya posees.'}
});
export const EDIBLE_ITEMS=Object.freeze(['loaf','snack','turnip','berry','bean','radish','snowpea']);
const legacy=['hoe','seed_turnip','water','harvest','pickaxe','sword','clear','rod',null];
const plain=o=>o&&typeof o==='object'&&!Array.isArray(o);
const indexOK=i=>Number.isInteger(i)&&i>=0&&i<BELT_SIZE;
const countOf=(s,key)=>Math.max(0,itemCount(s,key)|0);
const own=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
const error=(reason,message)=>({ok:false,reason,message});
export const hasTool=(s,id)=>own(KIT_TOOLS,id)&&s.kit?.owned?.[id]===true;
function isAssignable(s,key){
 if(own(KIT_TOOLS,key))return hasTool(s,key);
 return own(KIT_HELPERS,key)||own(CROPS,key)||own(ORCHARD,key)||key==='fertilizer'||(own(ITEMS,key)&&ITEMS[key].kind==='decoration');
}
function cleanBelt(s,raw){
 const seen=new Set(),a=Array(BELT_SIZE).fill(null);
 for(let i=0;i<BELT_SIZE;i++){
  const id=raw?.[i];
  if(isAssignable(s,id)&&!seen.has(id)){a[i]=id;seen.add(id);}
 }
 return a;
}
export function loadKit(s,rawSave=null){
 const raw=plain(rawSave?.kit)?rawSave.kit:null,old=plain(rawSave)&&!raw;
 const starter=id=>id==='clear'||id==='pickaxe';
 const owned=Object.fromEntries(Object.keys(KIT_TOOLS).map(id=>[id,old||((!raw||raw.version<KIT_VERSION)&&starter(id))||(raw?.owned?.[id]===true)||(Array.isArray(raw?.owned)&&raw.owned.includes(id))]));
 s.kit={version:KIT_VERSION,owned,belt:[],active:-1,auto:false,equipped:null};
 const fallback=old?legacy:['seed_turnip','seed_bean','clear','pickaxe','harvest'];
 s.kit.belt=cleanBelt(s,Array.isArray(raw?.belt)?raw.belt:fallback);
 const active=raw?.active;
 if(indexOK(active)&&s.kit.belt[active]&&kitEntry(s,s.kit.belt[active])?.usable)s.kit.active=active;
 const previous=typeof raw?.equipped==='string'?raw.equipped:null;
 if(s.kit.active>=0)s.kit.equipped=s.kit.belt[s.kit.active];
 else if(previous&&kitEntry(s,previous)?.usable)s.kit.equipped=previous;
 s.kit.auto=s.kit.equipped==='auto';
 return s.kit;
}
export function kitEntry(s,key){
 if(own(KIT_TOOLS,key)){
  const spec=KIT_TOOLS[key],owned=hasTool(s,key);
  const p=owned&&['clear','pickaxe'].includes(key)?toolProfile(s,key):null;
  return {...spec,...(p?{name:p.name,desc:spec.desc+' '+p.power+' de fuerza · '+p.energy+' de energía.'}:null),key,kind:'tool',action:key,count:owned?1:0,level:owned?(s.tools?.[key]||1):0,owned,usable:owned,assignable:owned};
 }
 if(own(KIT_HELPERS,key))return {...KIT_HELPERS[key],key,kind:'helper',action:key,count:1,owned:true,usable:true,assignable:true};
 if(!own(ITEMS,key))return null;
 const item=ITEMS[key],count=countOf(s,key),crop=own(CROPS,key)?CROPS[key]:null;
 if(crop)return {...item,key,kind:'seed',shortName:crop.name,action:'plant',seed:key,count,owned:count>0,usable:count>0,assignable:true,crop,inSeason:crop.seasons.includes(s.season)};
 const tree=ORCHARD[key];
 if(tree)return {...item,key,kind:'sapling',shortName:tree.name,action:'plantTree',decor:key,count,owned:count>0,usable:count>0,assignable:true,note:tree.days+' días sin riego · Cosecha en '+(SEASONS.find(q=>q.id===tree.season)?.name||tree.season).toLowerCase()+'.'};
 if(item.kind==='decoration'||key==='fertilizer')return {...item,key,action:'build',decor:key,count,owned:count>0,usable:count>0,assignable:true};
 return {...item,key,count,owned:count>0,usable:false,assignable:false,edible:EDIBLE_ITEMS.includes(key)};
}
export function buyKitTool(s,id){
 if(!own(KIT_TOOLS,id))return error('unknown','Esa herramienta no existe.');
 const spec=KIT_TOOLS[id];
 if(hasTool(s,id))return error('owned','Ya tienes '+spec.name.toLowerCase()+'.');
 if(s.money<spec.price)return {...error('money','Te faltan soles para comprar '+spec.name.toLowerCase()+'.'),price:spec.price};
 s.money-=spec.price;
 s.kit.owned[id]=true;
 if(s.tools&&!s.tools[id])s.tools[id]=1;
 return {ok:true,id,price:spec.price,message:'Compras '+spec.name.toLowerCase()+'. Puedes ponerla en tu cinturón desde la mochila.'};
}
function syncActive(s){
 const index=s.kit.belt.indexOf(s.kit.equipped);
 s.kit.active=indexOK(index)?index:-1;
}
export function setBeltSlot(s,index,key){
 if(!indexOK(index))return error('slot','Esa ranura no existe.');
 if(key!==null&&!isAssignable(s,key))return error('locked','Ese objeto no se puede poner en el cinturón.');
 if(key!==null){
  const current=s.kit.belt.indexOf(key);
  if(current>=0&&current!==index)s.kit.belt[current]=s.kit.belt[index];
 }
 s.kit.belt[index]=key;
 syncActive(s);
 return {ok:true,index,key};
}
export function swapBeltSlots(s,from,to){
 if(!indexOK(from)||!indexOK(to))return error('slot','Esa ranura no existe.');
 [s.kit.belt[from],s.kit.belt[to]]=[s.kit.belt[to],s.kit.belt[from]];
 syncActive(s);
 return {ok:true,from,to,key:s.kit.belt[to]};
}
export function equipKitItem(s,key){
 const e=kitEntry(s,key);
 if(!e)return error('empty','La ranura está vacía.');
 if(!e.usable)return error(e.kind==='tool'?'locked':'depleted',e.kind==='tool'?e.name+' se compra en '+e.vendor+'.':'No te queda '+(e.kind==='seed'?'ese tipo de semilla.':'ese objeto.'));
 s.kit.equipped=key;s.kit.auto=e.action==='auto';syncActive(s);
 return {ok:true,...e};
}
export function equipBeltSlot(s,index){
 if(!indexOK(index))return error('slot','Esa ranura no existe.');
 return equipKitItem(s,s.kit.belt[index]);
}
export function clearKitSelection(s){
 s.kit.active=-1;s.kit.equipped=null;s.kit.auto=false;
}
export function usableBeltSlots(s){
 return s.kit.belt.flatMap((key,i)=>kitEntry(s,key)?.usable?[i]:[]);
}
