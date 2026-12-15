/** Visual satchel and accessible quick belt. The app supplies gameplay callbacks. */
import {ITEMS,SEASONS} from './engine.mjs';
import {panelEmblems,toolEmblems} from './ui-icons.mjs';
import {
 BELT_SIZE,KIT_TOOLS,KIT_HELPERS,kitEntry,setBeltSlot,swapBeltSlots,equipBeltSlot,equipKitItem
} from './kit.mjs';
const memo=new WeakMap(),beltMemo=new WeakMap();
const $=(tag,text,cls)=>{const a=document.createElement(tag);if(text!=null)a.textContent=text;if(cls)a.className=cls;return a;};
const button=(text,cls)=>{const b=$('button',text,cls);b.type='button';return b;};
const palette={
 turnip:['#e8c589','#c98e5d'],bean:['#80aa63','#496947'],beet:['#b55d76','#7f3e5e'],eggplant:['#9282af','#504862'],potato:['#caab71','#906545'],
 wild:['#e47b78','#ae514d'],wheat:['#e7bd60','#a77b51'],frost:['#b6c8c0','#706998'],berry:['#df959d','#b5527a'],melon:['#b6c97a','#68955c'],
 corn:['#f1cb7b','#c18b5c'],pumpkin:['#edac68','#b65936'],radish:['#efbba7','#bc665e'],snowpea:['#98be9a','#4d8b76']
};
const leaf='<path fill="#426e55" d="M12 12h-2V9H8V6h4v2h2v4h2V8h2V6h3v3h-2v3h-3v3h-4z"/><path fill="#8faf6a" d="M9 7h3v2h-2zm9 1h2V7h-2z"/>';
const packet=(light,dark)=>'<path fill="#57483b" d="M5 2h14v2h2v18H3V5h2z"/><path fill="#f3d9aa" d="M6 3h12v3h2v15H4V6h2z"/><path fill="#d2a774" d="M6 4h12v2H6zM4 19h16v2H4z"/><path fill="#fff1cd" d="M5 7h14v11H5z"/><path fill="'+dark+'" d="M9 13h8v4h-2v2h-4v-2H8v-3h1z"/><path fill="'+light+'" d="M10 13h5v3h-2v2h-2v-2H9v-2h1z"/><g transform="translate(2 2) scale(.75)">'+leaf+'</g>';
const ore=(fill='#b3aba1',low='#7b7f81')=>'<path fill="#55483d" d="M3 11h3V7h3V5h8v3h3v4h2v8H2v-6h1z"/><path fill="'+low+'" d="M4 12h3V8h3V6h7v3h2v4h2v6H3v-4h1z"/><path fill="'+fill+'" d="M7 9h3V7h6v3h3v4h-4v2H8v-2H6v-3h1z"/><path fill="#fff2cf" d="M10 8h4v1h-4zm-2 2h2v2H8z" opacity=".8"/>';
const produce=(light,dark)=>leaf+'<path fill="#534138" d="M7 11h12v3h2v5h-3v2H8v-2H5v-6h2z"/><path fill="'+dark+'" d="M8 12h10v3h2v3h-3v2H9v-2H6v-4h2z"/><path fill="'+light+'" d="M9 13h8v2h1v2h-3v2H9v-2H7v-2h2z"/><path fill="#fff5d5" d="M10 14h4v1h-4z" opacity=".75"/>';
const bread='<path fill="#644638" d="M3 11h2V8h3V5h11v3h2v9h-3v3H6v-2H3z"/><path fill="#bb744b" d="M4 12h2V9h3V6h9v3h2v7h-3v3H7v-2H4z"/><path fill="#efb878" d="M5 13h2v-3h3V7h8v3h1v5h-3v3H7v-2H5z"/><path fill="#fff1bd" d="M11 8h2v3h-2zm3 2h2v3h-2zm-6 2h2v3H8z"/>';
const timber='<path fill="#514237" d="M3 14h2v-4h3V7h3V4h7v2h3v8h-3v4h-3v3H5v-2H3z"/><path fill="#a4694a" d="M4 15h2v-4h3V8h3V5h5v2h3v6h-3v4h-3v3H6v-2H4z"/><path fill="#ddb680" d="M12 6h5v2h2v4h-3v2h-4v-2h-2V8h2z"/><path fill="#885d41" d="M13 8h4v4h-4zM7 14h4v2H7z"/>';
const dye={copper:['#dca179','#9d6652'],copper_bar:['#e7a97e','#a86148'],gem:['#8fc5c6','#5b829e'],quartz:['#e1cfd1','#b3939b'],amber:['#e9b267','#b57349'],coal:['#a2999b','#61565f'],stone:['#b3b0a7','#7f8e93']};
const fish=new Set(['trout','carp','smelt','inkfish','minnow','eel']);
const food=new Set(['snack','loaf','flour','egg','duckegg','grain']);
const grown=id=>palette[id];
function pictogram(e){
 if(!e)return '<path fill="#a78b6e" d="M10 7h4v4h4v2h-4v4h-4v-4H6v-2h4z"/>';
 if(e.kind==='tool'||e.kind==='helper')return toolEmblems[e.key]||panelEmblems.bag;
 if(e.kind==='sapling')return packet('#9fbe73','#477e57');
 if(e.kind==='seed')return packet(...(palette[e.crop.harvest]||['#baca8e','#688865']));
 if(fish.has(e.key)||e.kind==='fish')return panelEmblems.fish;
 if(food.has(e.key)||e.edible&&e.kind!=='crop')return bread;
 if(e.kind==='crop'||grown(e.key))return produce(...(grown(e.key)||['#e1a383','#a96656']));
 if(e.kind==='decoration')return e.key==='fence'?timber:e.key==='path'?ore('#e8d2a1','#b98764'):panelEmblems.craft;
 if(e.key==='wood')return timber;
 if(e.key==='fiber'||e.key==='bait'||e.key==='fertilizer'||e.key==='moss')return produce('#b6bd7e','#6b996a');
 if(dye[e.key])return ore(...dye[e.key]);
 return panelEmblems.bag;
}
function icon(entry,cl='kit-icon'){
 const a=$('span',null,cl);a.setAttribute('aria-hidden','true');
 a.innerHTML='<svg viewBox="0 0 24 24" shape-rendering="crispEdges" aria-hidden="true">'+pictogram(entry)+'</svg>';
 return a;
}
const countBadge=e=>e&&e.kind!=='tool'&&e.kind!=='helper'&&!e.empty;
const label=e=>e?.shortName||e?.name||'Vacía';
const locked=e=>e?.kind==='tool'&&!e.owned;
function itemHint(e){
 if(e.kind==='sapling')return e.note;
 if(e.kind==='seed')return e.crop.days+' días con riego · '+e.crop.seasons.map(x=>SEASONS.find(a=>a.id===x)?.name).filter(Boolean).join(' / ');
 if(locked(e))return e.price+' soles · '+e.vendor;
 if(e.kind==='tool')return 'Nivel '+e.level+' · '+e.desc;
 if(e.kind==='helper')return e.desc;
 if(e.kind==='decoration')return 'Colócalo en terreno libre de tu finca.';
 if(e.key==='fertilizer')return 'Aplícalo a un surco antes de plantar.';
 return e.sell>0?'Valor de venta: '+e.sell+' soles/u.':'Suministro de la finca.';
}
const MIMETYPE='application/x-alisio-slot';
function transfer(e,key,slot){
 if(!e.dataTransfer)return;
 e.dataTransfer.effectAllowed=slot==null?'copyMove':'move';
 e.dataTransfer.setData('text/plain',key);
 if(slot!=null)e.dataTransfer.setData(MIMETYPE,String(slot));
}
function registerDrop(b,at,s,done,onToast,render){
 b.addEventListener('dragover',ev=>{ev.preventDefault();b.classList.add('kit-drop-target');if(ev.dataTransfer)ev.dataTransfer.dropEffect='move';});
 b.addEventListener('dragleave',()=>b.classList.remove('kit-drop-target'));
 b.addEventListener('drop',ev=>{
  ev.preventDefault();b.classList.remove('kit-drop-target');
  const source=ev.dataTransfer?.getData(MIMETYPE),key=ev.dataTransfer?.getData('text/plain');
  if(!key)return;
  const r=source?swapBeltSlots(s,+source,at):setBeltSlot(s,at,key);
  if(r.ok){done?.(at,r.key);render?.();}
  else onToast?.(r.message);
 });
}
function putCount(b,e){
 const q=b.querySelector('.kit-badge');
 if(!countBadge(e)){if(q)q.remove();return;}
 if(q){q.textContent=String(e.count);return;}
 const n=$('b',String(e.count),'kit-badge');n.setAttribute('aria-hidden','true');b.append(n);
}
export function renderBelt(root,s,callbacks={}){
 if(!root||!s.kit)return;
 let record=beltMemo.get(root);
 if(!record){record={buttons:[],keys:[]};beltMemo.set(root,record);root.classList.add('kit-hud');root.replaceChildren();}
 record.s=s;record.callbacks=callbacks;
 for(let i=0;i<BELT_SIZE;i++){
  const key=s.kit.belt[i],entry=kitEntry(s,key),active=s.kit.active===i;
  let b=record.buttons[i];
  if(!b){
   b=button(null,'tool kit-hot-slot');b.dataset.slot=String(i);b.dataset.num=String(i+1);
   record.buttons[i]=b;root.append(b);
   b.addEventListener('click',()=>{
    const r=record.s.kit.belt[i]?equipBeltSlot(record.s,i):null;
    if(r?.ok){const fn=record.callbacks.onEquip;fn?.(r);renderBelt(root,record.s,record.callbacks);}
    else if(!r)record.callbacks.onOpen?.(i);
    else record.callbacks.onToast?.(r.message);
   });
  }
  if(record.keys[i]!==key||!b.firstChild){
   b.replaceChildren(icon(entry),$('span',label(entry),'kit-hud-name'));record.keys[i]=key;
  }
  putCount(b,entry);
  b.classList.toggle('active',active);b.classList.toggle('kit-empty',!entry);b.classList.toggle('kit-depleted',!!entry&&!entry.usable);
  b.dataset.tool=entry?.action||'';b.dataset.item=key||'';b.dataset.label=entry?.name||'Ranura vacía';
  const full=(i+1)+'. '+(entry?entry.name+(countBadge(entry)?', '+entry.count+' disponibles':''):'Vacía, abre la mochila');
  b.setAttribute('aria-label',full);b.setAttribute('aria-pressed',String(active));b.title=full;
 }
 return root;
}
function allInventory(s,tab){
 if(tab==='gear'){
  return [...Object.keys(KIT_TOOLS),...Object.keys(KIT_HELPERS)].map(k=>kitEntry(s,k));
 }
 return Object.keys(ITEMS).flatMap(k=>{
  const e=kitEntry(s,k);
  return e?.count>0&&((tab==='seeds')===(['seed','sapling'].includes(e.kind)))?[e]:[];
 }).sort((a,b)=>a.name.localeCompare(b.name,'es'));
}
const tabs=[['gear','Equipo'],['seeds','Semillas'],['goods','Despensa']];
export function renderInventory(root,s,callbacks={}){
 if(!root||!s.kit)return;
 let ui=memo.get(root);
 if(!ui){ui={tab:'gear',chosen:null,slot:-1,note:''};memo.set(root,ui);}
 if(Number.isInteger(callbacks.slot)&&callbacks.slot>=0&&callbacks.slot<BELT_SIZE&&ui.slot<0)ui.slot=callbacks.slot;
 const entry=kitEntry(s,ui.chosen);
 if(ui.slot<0){const chosen=entry?s.kit.belt.indexOf(entry.key):-1;ui.slot=chosen>=0?chosen:Math.max(0,s.kit.belt.indexOf(null));}
 const rerender=()=>renderInventory(root,s,callbacks);
 const changed=(slot,key,msg)=>{
  if(Number.isInteger(slot))ui.slot=slot;
  if(key){ui.chosen=key;const e=kitEntry(s,key);ui.tab=['seed','sapling'].includes(e?.kind)?'seeds':e?.kind==='tool'||e?.kind==='helper'?'gear':'goods';}
  ui.note=msg||'Cinturón guardado.';
  callbacks.onChange?.(s.kit);
 };
 const sheet=$('section',null,'kit-inventory');
 const hero=$('div',null,'kit-hero'),head=$('div');
 const crest=$('span',null,'kit-crest');crest.setAttribute('aria-hidden','true');crest.innerHTML='<svg viewBox="0 0 24 24" shape-rendering="crispEdges">'+panelEmblems.bag+'</svg>';
 head.append($('p','EQUIPO DE CAMPO','kit-kicker'),$('p','Mochila del Alisio','kit-title'),$('p','Lleva contigo solo lo que quieras tener a mano.','kit-subtitle'));
 hero.append(crest,head);
 if(callbacks.onCraft){const craft=button('Fabricar','kit-secondary kit-craft');craft.addEventListener('click',()=>callbacks.onCraft());hero.append(craft);}
 const box=$('section',null,'kit-belt-box'),bh=$('div',null,'kit-belt-title');
 bh.append($('h3','Tu cinturón'),$('span','9 accesos rápidos'));
 const slots=$('div',null,'kit-edit-belt');slots.setAttribute('role','group');slots.setAttribute('aria-label','Ranuras del cinturón');
 for(let i=0;i<BELT_SIZE;i++){
  const key=s.kit.belt[i],e=kitEntry(s,key);
  const b=button(null,'kit-edit-slot'+(i===ui.slot?' kit-chosen':'')+(e?'':' kit-empty'));
  b.dataset.slot=String(i);b.dataset.tool=e?.action||'';b.dataset.item=key||'';
  b.title=(i+1)+'. '+(e?.name||'Vacía');b.setAttribute('aria-label','Ranura '+(i+1)+': '+(e?.name||'vacía'));
  b.setAttribute('aria-pressed',String(i===ui.slot));b.append($('small',String(i+1),'kit-slot-num'),icon(e),$('span',label(e),'kit-slot-name'));
  putCount(b,e);
  b.addEventListener('click',()=>{ui.slot=i;ui.note='Ranura '+(i+1)+' seleccionada.';rerender();root.querySelector('.kit-edit-slot[data-slot="'+i+'"]')?.focus();});
  if(key){b.draggable=true;b.addEventListener('dragstart',ev=>transfer(ev,key,i));}
  registerDrop(b,i,s,(at,item)=>changed(at,item),callbacks.onToast,rerender);
  slots.append(b);
 }
 box.append(bh,slots,$('p','Elige un objeto y una ranura, y pulsa Asignar. También puedes arrastrar.','kit-instruction'));
 const nav=$('nav',null,'kit-tabs');nav.setAttribute('aria-label','Compartimentos de la mochila');
 for(const [id,title] of tabs){
  const b=button(title,'kit-tab'+(id===ui.tab?' kit-on':''));
  b.dataset.tab=id;b.setAttribute('aria-pressed',String(id===ui.tab));
  b.addEventListener('click',()=>{ui.tab=id;ui.chosen=null;ui.note='';rerender();root.querySelector('.kit-tab[data-tab="'+id+'"]')?.focus();});nav.append(b);
 }
 const grid=$('div',null,'kit-grid');grid.setAttribute('aria-label','Objetos de la mochila');
 const entries=allInventory(s,ui.tab);
 for(const e of entries){
  const b=button(null,'kit-item'+(e.key===ui.chosen?' kit-chosen':'')+(locked(e)?' kit-locked':''));
  b.dataset.item=e.key;b.dataset.kind=e.kind;b.title=itemHint(e);
  b.setAttribute('aria-pressed',String(e.key===ui.chosen));
  b.setAttribute('aria-label',e.name+(countBadge(e)?', '+e.count+' disponibles':locked(e)?', sin comprar':''));
  b.append(icon(e),$('strong',label(e)), $('small',locked(e)?e.price+' soles':e.kind==='seed'?'Semillas':e.kind==='sapling'?'Frutal':e.kind==='tool'?'Nivel '+e.level:e.kind==='helper'?(e.key==='auto'?'Opcional':'Gratis'):'Existencias'));
  putCount(b,e);
  if(e.assignable&&e.usable){b.draggable=true;b.addEventListener('dragstart',ev=>transfer(ev,e.key,null));}
  b.addEventListener('click',()=>{
   ui.chosen=e.key;ui.note='';
   const at=s.kit.belt.indexOf(e.key);if(at>=0)ui.slot=at;
   rerender();root.querySelector('.kit-item[data-item="'+e.key+'"]')?.focus();
  });
  grid.append(b);
 }
 if(!entries.length)grid.append($('p',ui.tab==='seeds'?'No quedan semillas. Encontrarás las de temporada en La Alacena.':'Aún no llevas provisiones. La cesta se llenará al salir a explorar.','kit-empty-message'));
 const detail=$('section',null,'kit-detail');
 if(entry){
  const summary=$('div',null,'kit-detail-summary'),name=$('div');
  name.append($('h3',entry.name),$('p',itemHint(entry)));
  if(entry.kind==='seed'&&!entry.inSeason)name.append($('small','No se puede sembrar en esta estación.','kit-warning'));
  summary.append(icon(entry),name);detail.append(summary);
  const actions=$('div',null,'kit-actions');
  if(entry.assignable&&(entry.usable||s.kit.belt.includes(entry.key))){
   const selection=$('label',null,'kit-slot-select');
   selection.append($('span','Ranura del cinturón'));
   const select=$('select');select.name='kit-slot';select.setAttribute('aria-label','Ranura del cinturón');
   for(let i=0;i<BELT_SIZE;i++){
    const e=kitEntry(s,s.kit.belt[i]),o=$('option',(i+1)+' · '+(e?.name||'Vacía'));o.value=String(i);o.selected=i===ui.slot;select.append(o);
   }
   select.addEventListener('change',()=>{ui.slot=+select.value;root.querySelectorAll('.kit-edit-slot').forEach((b,i)=>{b.classList.toggle('kit-chosen',i===ui.slot);b.setAttribute('aria-pressed',String(i===ui.slot));});});
   selection.append(select);
   const assign=button('Asignar','kit-primary');
   assign.disabled=!entry.usable;
   assign.addEventListener('click',()=>{
    const r=setBeltSlot(s,ui.slot,entry.key);
    if(r.ok){changed(ui.slot,entry.key,entry.name+' en la ranura '+(ui.slot+1)+'.');rerender();root.querySelector('.kit-primary')?.focus();}
    else callbacks.onToast?.(r.message);
   });
   actions.append(selection,assign);
  }
  if(entry.usable&&entry.action&&callbacks.onEquip){
   const b=button(entry.action==='plantTree'?'Plantar':entry.action==='build'?(entry.key==='fertilizer'?'Abonar':'Colocar'):entry.key==='auto'?'Activar Auto':'Equipar','kit-secondary');
   b.addEventListener('click',()=>{
    const r=equipKitItem(s,entry.key);
    if(r.ok)callbacks.onEquip(r);
    else callbacks.onToast?.(r.message);
   });actions.append(b);
  }
  if(entry.edible&&(callbacks.onEat||callbacks.onEquip)){
   const b=button('Comer','kit-secondary');b.addEventListener('click',()=>callbacks.onEat?callbacks.onEat(entry.key):callbacks.onEquip({...entry,ok:true,action:'eat'}));actions.append(b);
  }
  detail.append(actions);
 }else{
  detail.append($('p','Selecciona un objeto para ver sus detalles y asignarlo.','kit-empty-message'));
 }
 const foot=$('div',null,'kit-foot'),empty=button('Vaciar ranura','kit-secondary');
 empty.disabled=!s.kit.belt[ui.slot];
 empty.addEventListener('click',()=>{
  setBeltSlot(s,ui.slot,null);changed(ui.slot,null,'Ranura '+(ui.slot+1)+' vacía.');rerender();
 });
 const note=$('p',ui.note,'kit-feedback');note.setAttribute('role','status');
 foot.append(empty,note);
 if(callbacks.onClear){const b=button('Guardar herramienta','kit-secondary');b.addEventListener('click',()=>callbacks.onClear());foot.append(b);}
 detail.append(foot);
 sheet.append(hero,box,nav,grid,detail);
 root.replaceChildren(sheet);return sheet;
}
