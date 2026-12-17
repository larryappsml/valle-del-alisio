import {anchors} from './anchors.mjs'

// A cycle follows distance. A stroke follows elapsed time, with frame 9 at contact.
export const duration={hoe:510,clear:540,pickaxe:485,sword:355,plant:425,harvest:460,water:650,fish:620}
export const contact=9/16
export const poseFor=action=>({remove:'harvest',build:'plant',fertilize:'plant'})[action]||action
export function frameKey(o){
 const action=poseFor(o.action)
 const pose=action||(o.moving?o.run?'run':'walk':'idle')
 const frame=action?Math.max(0,Math.min(15,Math.floor(o.progress*16))):
  o.moving?Math.floor(o.phase*16)%16:Math.floor(o.time/205)%8
 return o.style+o.dir+pose+frame
}
export function arm(action,x,y,start,apply){
 const ms=duration[poseFor(action)]
 return {action,x,y,start,end:start+ms,hit:start+ms*contact,apply}
}
export function commit(stroke,now){
 if(!stroke?.apply||now<stroke.hit)return null
 const apply=stroke.apply
 stroke.apply=null
 return apply()
}

export function accent(g,key,x,y,tx,ty,progress){
 const tip=anchors[key]
 if(!tip)return
 const u=x+tip[0],v=y+tip[1]
 const dot=(x,y,c,size=1)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),size,size)}
 if(key.includes('water')&&progress>.32&&progress<.79){
  for(let i=0;i<22;i++){
   const t=(progress*4+i/22)%1
   if(t>(progress-.32)*4||t<(progress-.55)*4)continue
   dot(u+(tx-u)*t+Math.sin(i*7)*t*6,v+(ty-v)*t*t,i%3?'#7dddf5':'#e0ffff',i%2+1)
  }
 }else if(key.includes('plant')&&progress>.34&&progress<contact){
  const t=(progress-.34)/(contact-.34)
  dot(u+(tx-u)*t,v+(ty-v)*t-7*Math.sin(t*Math.PI),'#fbd47c',3)
 }else if(key.includes('sword')&&progress>.38&&progress<.87){
  const id=key.replace(/\d+$/,''),f=Math.floor(progress*16)
  for(let j=1;j<=3;j++){
   const a=anchors[id+(f-j)],b=anchors[id+(f-j+1)]
   for(let i=0;i<12;i++)dot(x+a[0]+(b[0]-a[0])*i/12,y+a[1]+(b[1]-a[1])*i/12,['','#fffadcdd','#acf9ff99','#afeaff55'][j],2)
  }
 }
}
export function fishingLine(g,key,x,y,tx,ty,t){
 const [dx,dy]=anchors[key]||[0,0]
 const u=x+dx,v=y+dy
 const cast=Math.min(1,Math.max(0,(t-220)/380))
 const endX=u+(tx-u)*cast,endY=v+(ty-v)*cast-18*Math.sin(Math.PI*cast)+Math.sin(t*.009)*1.5
 g.fillStyle='#fffae5cc'
 const length=Math.ceil(Math.hypot(u-endX,v-endY)*1.6)+1
 for(let i=0;i<=length;i++){
  const p=i/length
  g.fillRect(Math.round(u+p*(endX-u)),Math.round(v+p*(endY-v)+12*p*(1-p)),1,1)
 }
 g.fillStyle='#e14834';g.fillRect(Math.round(endX)-2,Math.round(endY)-3,5,4)
 g.fillStyle='#fff1bc';g.fillRect(Math.round(endX)-2,Math.round(endY),5,2)
}

