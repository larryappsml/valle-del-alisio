import {box,closed,toTile,unit,validFeature,validate} from './model.mjs';
const $=id=>document.getElementById(id);
const c=$('canvas'),g=c.getContext('2d'),W=c.width,H=c.height;
const colors={edificio:'#ffbf69',agua:'#39e1ff',relieve:'#ffa2dc',camino:'#ffed65',conexion:'#fff5da',hito:'#ff916d',region:'#c8f595'};
const status=t=>{$('status').textContent=t};
const reference=new Image();
let data,active='',points=[],overlay=null,drag=null;
const expect=await fetch('./plano.json');
try{
 if(!expect.ok)throw Error('No se pudo leer plano.json.');
 data=validate(await expect.json());
 reference.src='../../assets/alisio-valle.png';
 await reference.decode();
 build();read();draw();
}catch(e){status(e.message);throw e}
function build(){
 $('features').replaceChildren(new Option('Nueva ficha',''));
 for(const f of data.features)$('features').add(new Option(f.label,f.id));
 $('features').value=active;
 for(const id of ['from','to']){
  $(id).replaceChildren(new Option('Sin asignar',''));
  for(const f of data.features.filter(x=>x.kind==='region'))$(id).add(new Option(f.label,f.id));
 }
}
function read(){
 const f=data.features.find(v=>v.id===active);
 points=f?f.points.map(p=>p.slice()):[];
 $('kind').value=f?.kind??'hito';$('label').value=f?.label??'';
 $('level').value=f?.level??'';$('from').value=f?.fromRegion??'';$('to').value=f?.toRegion??'';
 status(f?f.label+' · '+points.length+' puntos':'Plano inicial · '+data.features.length+' fichas. Selecciona una o añade un punto.');
 draw();
}
function render(f,selected){
 const p=f.points.map(([x,y])=>[x*W,y*H]);if(!p.length)return;
 const color=colors[f.kind];g.strokeStyle=color;g.fillStyle=color;g.lineWidth=selected?4:2;
 g.globalAlpha=selected?1:.64;g.setLineDash(f.kind==='region'?[10,6]:[]);
 g.beginPath();
 if(box(f.kind)&&p.length===2)g.rect(p[0][0],p[0][1],p[1][0]-p[0][0],p[1][1]-p[0][1]);
 else{
  g.moveTo(...p[0]);for(const a of p.slice(1))g.lineTo(...a);
  if(closed(f.kind)&&p.length>2){g.closePath();g.globalAlpha=selected?.23:.13;g.fill();g.globalAlpha=selected?1:.64;}
 }
 g.stroke();g.setLineDash([]);
 for(const a of p){if(!selected&&p.length>1)continue;g.beginPath();g.arc(...a,selected?6:5,0,Math.PI*2);g.fill();g.strokeStyle='#332031';g.lineWidth=2;g.stroke();}
 if(f.label&&(selected||f.kind==='hito')){
  g.font=(selected?'bold 20':'16')+'px system-ui';g.lineWidth=4;g.strokeStyle='#20202c';
  g.strokeText(f.label,p[0][0]+10,p[0][1]-10);g.fillText(f.label,p[0][0]+10,p[0][1]-10);
 }
 g.globalAlpha=1;
}
function draw(){
 if(!reference.complete||!reference.naturalWidth)return;
 g.imageSmoothingEnabled=false;g.drawImage(reference,0,0,W,H);
 if(overlay){g.globalAlpha=Number($('alpha').value)/100;g.drawImage(overlay,0,0,W,H);g.globalAlpha=1;}
 const spacing=Number($('grid').value);
 if(spacing){
  g.beginPath();g.strokeStyle='#fff9df5c';g.lineWidth=1;
  for(let x=spacing;x<data.target.columns;x+=spacing){const px=Math.round(x*W/data.target.columns)+.5;g.moveTo(px,0);g.lineTo(px,H);}
  for(let y=spacing;y<data.target.rows;y+=spacing){const py=Math.round(y*H/data.target.rows)+.5;g.moveTo(0,py);g.lineTo(W,py);}
  g.stroke();
 }
 for(const f of data.features)if(f.id!==active)render(f,false);
 render({kind:$('kind').value,label:$('label').value,points},true);
}
function position(e){
 const r=c.getBoundingClientRect();
 return [unit(e.clientX-r.left,r.width),unit(e.clientY-r.top,r.height)];
}
c.onpointerdown=e=>{
 if(e.button!==0)return;
 const p=position(e),r=c.getBoundingClientRect();
 drag=points.findIndex(q=>Math.hypot((q[0]-p[0])*r.width,(q[1]-p[1])*r.height)<10);
 if(drag<0){
  const k=$('kind').value;
  if(k==='hito')points=[p];else if(box(k)&&points.length===2)points[1]=p;else points.push(p);
  drag=k==='hito'?0:points.length-1;
 }
 c.setPointerCapture(e.pointerId);draw();
};
c.onpointermove=e=>{
 const p=position(e),[x,y]=toTile(p,data.target);
 if(drag!==null){points[drag]=p;draw();}
 status('Casilla '+x+', '+y+' · '+p.map(n=>(n*100).toFixed(2)+' %').join(' / ')+' · '+points.length+' puntos');
};
c.onpointerup=c.onpointercancel=()=>{drag=null};
$('features').onchange=e=>{active=e.target.value;read()};
for(const id of ['grid','alpha','kind','label'])$(id).oninput=draw;
$('zoom').oninput=e=>{c.style.width=e.target.value+'%'};
$('undo').onclick=()=>{points.pop();draw()};
$('apply').onclick=()=>{
 const old=data.features.find(f=>f.id===active);
 const f={...old,id:active||'ficha-'+crypto.randomUUID(),kind:$('kind').value,label:$('label').value.trim(),points:points.map(p=>p.slice())};
 delete f.level;delete f.fromRegion;delete f.toRegion;
 if($('level').value!=='')f.level=Number($('level').value);
 if(f.kind==='conexion'){
  if($('from').value)f.fromRegion=$('from').value;
  if($('to').value)f.toRegion=$('to').value;
 }
 if(!validFeature(f)){status('Pon un nombre y los puntos necesarios para ese tipo.');return;}
 try{
  data=validate({...data,features:old?data.features.map(v=>v===old?f:v):[...data.features,f]});active=f.id;build();read();
  status('Ficha guardada en esta sesión. Exporta el JSON para conservarla.');
 }catch(e){status(e.message)}
};
$('remove').onclick=()=>{
 if(!active)return;
 try{data=validate({...data,features:data.features.filter(f=>f.id!==active)});active='';build();read();}
 catch(e){status(e.message)}
};
$('download').onclick=()=>{
 const u=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)+'\n'],{type:'application/json'}));
 const a=document.createElement('a');a.href=u;a.download='plano-alisio.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);
};
$('import').onchange=async e=>{
 const f=e.target.files[0];if(!f)return;
 try{data=validate(JSON.parse(await f.text()));active='';build();read();status('Trazado importado.');}catch(error){status(error.message)}
};
$('overlay').onchange=async e=>{
 const f=e.target.files[0];if(!f){overlay=null;draw();return;}
 const u=URL.createObjectURL(f);
 try{
  const img=new Image();img.src=u;await img.decode();
  if(Math.abs(img.naturalWidth/img.naturalHeight-1.5)>.003)throw Error('La comparativa debe tener formato 3:2 para evitar deformación.');
  overlay=img;draw();status('Comparativa cargada. Ajusta la opacidad con el control.');
 }catch(error){status(error.message)}
 finally{URL.revokeObjectURL(u)}
};
