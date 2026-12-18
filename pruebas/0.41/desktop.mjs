import {ART_UNITS_PER_PIXEL} from './pixel-grid.mjs';
import * as E from './engine.mjs'
const pref='alisio-041-preview-desktop'
export const settings={zoom:0,volume:25,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,bindings:{}}
try{Object.assign(settings,JSON.parse(localStorage.getItem(pref)))}catch{}
function persist(){try{localStorage.setItem(pref,JSON.stringify(settings))}catch{}}
const commands={KeyW:'Arriba',KeyS:'Abajo',KeyA:'Izquierda',KeyD:'Derecha',KeyE:'Usar',ShiftLeft:'Correr',KeyQ:'Mochila',KeyM:'Mapa',KeyJ:'Diario'}
for(let i=1;i<=9;i++)commands['Digit'+i]='Ranura '+i
export function binding(code){
 return Object.entries(settings.bindings).find(([,v])=>v===code)?.[0]||(settings.bindings[code]?null:code)
}
let audio,index=0
export function sound(){
 if(!settings.volume||!window.AudioContext)return
 audio??=new AudioContext()
 if(audio.state==='suspended')audio.resume()
}
export function play(note,duration=.17){
 if(!audio||!settings.volume)return
 const wave=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime
 wave.type='triangle';wave.frequency.value=note
 gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(settings.volume*.001,t+.018)
 gain.gain.exponentialRampToValueAtTime(.0001,t+duration)
 wave.connect(gain).connect(audio.destination);wave.start();wave.stop(t+duration)
}
setInterval(()=>{
 if(document.hidden||settings.reduced&&settings.volume===0)return
 const tone=[294,440,554,659,0,554,440,0,247,370,494,587,0,440,370,0,196,294,392,494,587,0,494,392,220,330,440,554,494,440,0,0][index++%32]
 if(tone)play(tone,1.3)
},540)
export function options({card,btn,renderPanel}){
 const version=document.querySelector('meta[name=alisio-version]')?.content
 const c=card('Pantalla y sonido','Auto: 3× en ventanas amplias y 2× en pantallas pequeñas.'+(version?' · Versión '+version:''))
 for(const z of [0,1,1.5,2,3,4])btn(c,z?z*ART_UNITS_PER_PIXEL+'×':'Auto',()=>{settings.zoom=z;persist();renderPanel()},{off:z===settings.zoom})
 btn(c,'Pantalla completa',()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen())
 btn(c,'Movimiento reducido · '+(settings.reduced?'Sí':'No'),()=>{settings.reduced=!settings.reduced;persist();renderPanel()})
 const label=document.createElement('label'),v=document.createElement('input')
 label.textContent=' Volumen ';v.type='range';v.value=settings.volume
 v.oninput=()=>{settings.volume=+v.value;persist();sound()}
 label.append(v);c.append(label)
 const keys=card('Teclado','Elige una acción y pulsa la nueva tecla. Las flechas y Esc se mantienen.')
 for(const [code,name] of Object.entries(commands)){
  const b=btn(keys,name+' · '+(settings.bindings[code]||code).replace(/Key|Digit/,''),()=>{
   b.textContent='Pulsa una tecla…'
   b.onkeydown=e=>{
    if(e.ctrlKey||e.altKey||e.metaKey||e.code.startsWith('Arrow')||['Escape','Tab','Space'].includes(e.code))return
    e.preventDefault();e.stopPropagation()
    const previous=binding(e.code)
    if(commands[previous])settings.bindings[previous]=settings.bindings[code]||code
    settings.bindings[code]=e.code;persist();renderPanel()
   }
  })
 }
 btn(keys,'Restablecer',()=>{settings.bindings={};persist();renderPanel()})
}
export function storage(s,{card,btn,renderPanel,save}){
 const c=card('Almacén de casa','Arrastra una pila al otro lado o pulsa para trasladarla. Mayús mueve la mitad y el botón derecho mueve una unidad.')
 const wrap=document.createElement('div');wrap.className='shelves';c.append(wrap)
 let drag
 function transfer(src,id,n){
  if(E.transfer(s,src,id,n)){save();renderPanel()}
 }
 for(const src of ['inventory','chest']){
  const area=document.createElement('section');wrap.append(area)
  area.textContent=src==='chest'?'Cofre':'Mochila'
  area.ondragover=e=>e.preventDefault()
  area.ondrop=e=>{e.preventDefault();if(drag&&drag.src!==src)transfer(drag.src,drag.id,e.shiftKey?Math.ceil(drag.n/2):drag.n)}
  for(const [id,n] of Object.entries(s[src]).filter(([,n])=>n).sort(([a],[b])=>E.ITEMS[a].name.localeCompare(E.ITEMS[b].name,'es'))){
   const b=btn(area,n+' × '+E.ITEMS[id].name,e=>transfer(src,id,e.shiftKey?Math.ceil(n/2):n))
   b.title=E.ITEMS[id].sell+' soles por unidad · '+n*E.ITEMS[id].sell+' en total'
   b.draggable=true;b.ondragstart=e=>{drag={src,id,n};e.dataTransfer.setData('text/plain',id)}
   b.oncontextmenu=e=>{e.preventDefault();transfer(src,id,1)}
  }
 }
}

