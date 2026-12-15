/** Cala del Nácar: hand-drawn stonework and safe in-world low-tide activity.
 * Install after building the beach's roads, dock and existing features.
 */
const LOW=[[360,580],[990,1220]];
const kind=k=>typeof k==='string'&&k.startsWith('coast-');
const dry=id=>id!==undefined&&!['water','deepWater','void','bridge','wall'].includes(id);
const result=(ok,reason,label)=>({ok,reason,label});

export function coastTide(minute=390){
 const n=Number.isFinite(minute)?Math.floor(minute):390,m=((n%1440)+1440)%1440;
 const low=LOW.find(([a,b])=>m>=a&&m<b);
 const next=low?low[1]:(LOW.find(([a])=>m<a)?.[0]??LOW[0][0]+1440);
 return {low:!!low,label:low?'Marea baja':'Marea alta',nextAt:next};
}
const poolIds=new Set(['shell-801','shell-802','shell-803']);
const timeLabel=n=>String(Math.floor(n%1440/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
export function poolStatus(state,node){
 if(!poolIds.has(node?.id))return result(false,'site','Aquí no hay una poza de recogida.');
 const day=Number.isFinite(state?.day)?state.day:0,stamp=state?.foraged?.[node.id];
 if(Number.isFinite(stamp)&&day-stamp<2)return result(false,'regrow','La poza está vacía. Deja que pasen dos amaneceres desde la recogida.');
 const tide=coastTide(state?.minute);
 if(!tide.low)return result(false,'tide','La marea cubre las conchas. Volverá a bajar a las '+timeLabel(tide.nextAt)+'.');
 return result(true,null,'Recoger una concha de nácar');
}

const site=(id,kind,x,y,o={})=>({id,kind,x,y,...o});
const inspect=(text,label)=>({action:'interior-note',label,text,description:text});
const tideNote='Esta cala queda al abrigo del muelle. Las pozas se descubren de 06:00 a 09:40 y de 16:30 a 20:20. Cuando la marea está baja, acércate a una poza para recoger una concha de nácar.';
const pref=[
 site('coast-cala','coast-marker',15,23,inspect(tideNote,'Cala del Nácar')),
 site('shell-801','coast-pool',16,26,{solid:true,action:'tidepool',label:'Poza del alga roja',opts:{variant:0}}),
 site('shell-802','coast-pool',19,26,{solid:true,action:'tidepool',label:'Poza del poniente',opts:{variant:1}}),
 site('shell-803','coast-pool',17,28,{solid:true,action:'tidepool',label:'Poza del Nácar',opts:{variant:2}}),
 site('coast-cascos','coast-cache',13,27,{solid:true,...inspect('Una tablilla del antiguo bote de correo. La cala era la primera parada de las cartas que llegaban a la Villa de la Sal.','Restos del bote de correo'),opts:{variant:1}}),
 site('coast-mirador','coast-drift',21,24,inspect('Desde esta repisa se ven los veleros pasar detrás del faro. A tus pies, una corriente fría dibuja franjas claras en la arena.','Mirador de los veleros')),
 site('coast-driftwood','coast-drift',20,27,{opts:{variant:1}}),
 site('coast-ledge-a','coast-ledge',12,24,{solid:true,opts:{variant:0}}),
 site('coast-ledge-b','coast-ledge',13,24,{solid:true,opts:{variant:1}}),
 site('coast-ledge-c','coast-ledge',12,25,{solid:true,opts:{variant:2}}),
 site('coast-ledge-d','coast-ledge',13,28,{solid:true,opts:{variant:0}}),
 site('coast-ledge-e','coast-ledge',14,29,{solid:true,opts:{variant:1}}),
 site('coast-ledge-f','coast-ledge',18,29,{solid:true,opts:{variant:2}}),
 site('coast-ledge-g','coast-ledge',19,29,{solid:true,opts:{variant:0}}),
 site('coast-ledge-h','coast-ledge',21,28,{solid:true,opts:{variant:1}}),
];
const sandTrail=[
 [15,22],[16,22],[15,23],[16,23],[16,24],[17,24],[14,25],[15,25],[16,25],[17,25],[18,25],[19,25],[20,25],
 [14,26],[15,26],[16,26],[17,26],[18,26],[19,26],[20,26],
 [14,27],[15,27],[16,27],[17,27],[18,27],[19,27],[20,27],
 [15,28],[16,28],[17,28],[18,28],[19,28],[20,28]
];

/** Uses existing ground categories only. No shore tiles or tide-sensitive
 * collision are introduced. A saved avatar never becomes stranded at high tide. */
export function installCoast(map){
 if(map?.id!=='beach'||map.objects.some(o=>o.id==='coast-cala'))return map;
 const cell=(x,y)=>map.tiles[y]?.[x];
 const at=(x,y)=>x+'/'+y;
 const original=new Set(map.objects.filter(o=>o.action||o.hitbox).map(o=>at(o.x,o.y)));
 const pieces=pref.filter(o=>dry(cell(o.x,o.y))&&!original.has(at(o.x,o.y)));
 const project=new Set(pieces.map(o=>at(o.x,o.y)));
 const passage=new Set(sandTrail.filter(([x,y])=>dry(cell(x,y))).map(([x,y])=>at(x,y)));
 const scenery=new Set(['tree','pine','bush','wood','rock','flower','weeds']);
 for(const [x,y] of sandTrail)if(dry(cell(x,y))&&(!original.has(at(x,y))||project.has(at(x,y))))map.tiles[y][x]='sand';
 // Only clear unlabelled decorative clutter where the new authored paths sit.
 map.objects=map.objects.filter(o=>o.action||o.hitbox||!scenery.has(o.kind)||!passage.has(at(o.x,o.y))&&!project.has(at(o.x,o.y)));
 map.objects.push(...pieces.map(o=>({...o,opts:{...o.opts}})));
 return map;
}

const shadow='#48454164',limestone='#a89f89',stoneLight='#dcc5a1',ledgeMid='#bcac89',wet='#567e78';
const moss='#82956f',spray='#b7d4b8',shell='#e4b7aa';
const poly=(p,c,points)=>{
 const ys=points.map(a=>a[1]);for(let y=Math.min(...ys);y<Math.max(...ys);y++){
  const h=[],k=y+.5;
  for(let i=0,j=points.length-1;i<points.length;j=i++){const [x,v]=points[j],[a,b]=points[i];
   if(v<=k&&b>k||b<=k&&v>k)h.push(x+(k-v)*(a-x)/(b-v));
  }
  h.sort((a,b)=>a-b);
  for(let u=0;u+1<h.length;u+=2){const a=Math.round(h[u]),b=Math.round(h[u+1]);p(c,a,y,b-a,1);}
 }
};
function ledge(p,v){
 const vx=v%3;
 poly(p,shadow,[[2,24],[9,21],[26,22],[31,25],[31,29],[21,31],[6,30],[1,28]]);
 poly(p,'#676760',[[1,25],[2,18],[6,14-vx],[10,9-vx],[16,7+vx],[20,10],[25,10],[29,14],[30,22],[29,27],[24,28],[11,29],[4,28]]);
 poly(p,limestone,[[2,21],[6,15-vx],[11,10-vx],[16,8+vx],[20,11],[24,11],[28,15],[29,21],[26,24],[20,25],[13,26],[6,27]]);
 poly(p,ledgeMid,[[5,18],[9,13-vx],[13,10],[16,9+vx],[20,12],[23,12],[26,15],[24,19],[15,22],[9,23],[6,21]]);
 poly(p,stoneLight,[[7,16],[11,12],[15,10+vx],[19,12],[23,13],[25,15],[21,15],[18,14],[14,15],[10,16]]);
 p('#ecdbb8',12,12,4,1);p('#dfccaa',14,15,4,1);p('#d0b998',7,17,5,1);
 p('#8d8777',5,23,8,2);p('#8d8777',17,20,7,1);p('#7d7a6e',19,22,6,2);
 p('#6d7664',8,26,6,1);p(moss,8,24,5,1);p('#b0a477',10,24,3,1);p('#74846c',23,20,4,1);
 p('#6c7869',25,24,4,1);p('#9ea276',23,25,4,1);p('#948777',17,26,5,1);
}
function tidepool(p,v,low,spent,t){
 const a=v%3;
 poly(p,shadow,[[0,22],[7,15],[19,14],[30,19],[32,26],[28,30],[9,31],[1,28]]);
 poly(p,'#756d61',[[1,21],[5,15-a],[11,12],[23,13+a],[29,16],[31,21],[29,26],[27,29],[9,30],[4,28],[1,26]]);
 poly(p,limestone,[[2,20],[6,15-a],[12,12],[21,13+a],[28,16],[29,21],[27,26],[22,28],[10,29],[5,27],[2,24]]);
 poly(p,stoneLight,[[3,19],[8,15-a],[13,13],[19,14+a],[26,16],[27,19],[22,17],[16,17],[12,16],[8,17],[6,20]]);
 p('#ebd6b1',10,14,4);p('#e2c99e',4,19,4);p('#7b806b',5,25,5,2);p(moss,6,25,4);
 poly(p,'#4e625e',[[5,20],[10,17],[16,17],[24,18],[28,21],[26,25],[22,27],[11,27],[6,24]]);
 if(low){
  poly(p,wet,[[6,20],[10,18],[16,18],[24,19],[26,21],[25,24],[22,25],[12,26],[7,24]]);
  poly(p,'#709689',[[8,21],[12,19],[19,19],[24,20],[24,23],[21,25],[12,25],[9,23]]);
  p('#90ad93',9,22,6);p('#85ad9c',18,23,6);p('#576f60',7,24,3);p('#a59770',6,23,2);
  if(!spent){
   const u=12+a*2,vv=21+a%2;
   p('#4d7068',u-1,vv+1,7,2);p('#a87973',u,vv-2,5,4);p(shell,u,vv-2,5,2);p('#f4d0b0',u+1,vv-3,3);p('#fff0cb',u+2,vv-2,1);p('#c7908b',u+1,vv+1,3);
  }else{p('#7f9d83',12,21,5);p('#b2a877',17,24,3);}
 }else{
  poly(p,'#507e80',[[6,20],[10,17],[15,17],[25,18],[29,20],[27,24],[23,26],[12,27],[6,24]]);
  poly(p,'#74a69d',[[7,20],[11,18],[19,18],[26,19],[27,22],[23,24],[18,25],[13,25],[8,23]]);
  p('#a4c6a9',10,19,9);p('#98c1ad',21,21,5);p('#6b918a',10,23,4);p('#68968d',20,24,4);
 }
 const w=t?Math.floor(t/263)%4:0;
 if(w===1||w===2){p(spray,7+w*3,20,2+w);p('#89b5a4',20-w,23,4);}
 p('#656f62',7,26,4);p('#8a9173',8,26,3);p('#c1ac89',25,25,3);p('#e2c09b',24,26,2);
}
function drift(p,v){
 const x=v?2:0,y=v?1:0;
 poly(p,shadow,[[2,24],[10,20],[24,21],[31,25],[30,29],[17,29],[2,27]]);
 poly(p,'#88765e',[[3,23],[7,23],[11,19],[16,19],[22,15],[25,15],[26,18],[22,20],[29,23],[28,25],[23,25],[18,23],[14,26],[10,27],[5,27]]);
 poly(p,'#b29a73',[[4,23],[12,21],[17,20],[22,16],[25,16],[25,17],[20,20],[21,22],[27,23],[27,24],[22,24],[17,22],[13,25],[7,25]]);
 p('#dabd92',8,22,7);p('#d1af84',19,18,4);p('#796b59',13,23,4);p('#5b6d59',22,25,6);
 p(moss,3+x,26-y,4);p('#b7b17e',4+x,26-y,2);p('#e8c39b',28-x,26,2);
}
function marker(p){
 poly(p,shadow,[[6,24],[12,23],[24,24],[27,27],[21,29],[9,28],[5,27]]);
 poly(p,'#7f796a',[[6,22],[8,16],[11,11],[16,9],[22,11],[25,16],[25,23],[20,26],[11,26]]);
 poly(p,'#b4a48a',[[7,21],[9,16],[12,12],[16,10],[22,12],[24,17],[23,22],[20,24],[12,25]]);
 poly(p,stoneLight,[[10,16],[13,12],[17,11],[22,13],[23,15],[20,15],[16,14],[13,16]]);
 p('#756c5b',12,17,9);p('#8e755f',13,18,7);p('#806950',13,20,6);p('#a98968',18,21,2);
 p('#e6c399',12,15,6);p('#5e8267',13,13,6);p('#8b9b74',15,13,3);p('#d9ae8a',11,23,5);p('#a59a69',18,24,4);
}
function cache(p){
 drift(p,1);
 p('#554f4a',6,13,19,10);p('#927559',7,12,17,10);p('#b29167',8,13,15,8);
 p('#c8a47a',8,13,13);p('#b89b72',9,16,11);p('#aa835e',9,19,14);
 p('#536467',9,12,3,10);p('#859084',9,13,1,7);p('#536467',20,12,3,10);p('#859084',20,14,1,6);
 p('#d7af80',13,15,5,3);p('#6c6256',14,16,2);p('#95816e',14,17,3);p('#debd90',16,15,2);
}
/** Draw only kinds belonging to this feature. */
export function drawCoastDetail(g,k,x,y,o={}){
 if(!kind(k))return false;
 x=Math.round(x);y=Math.round(y);const v=o.variant|0;
 const p=(c,u,j,w,h=1)=>{if(w>0&&h>0){g.fillStyle=c;g.fillRect(x+u,y+j,w,h);}};
 if(k==='coast-ledge')ledge(p,v);
 else if(k==='coast-pool')tidepool(p,v,coastTide(o.minute).low,!!o.harvested,o.time||0);
 else if(k==='coast-cache')cache(p);
 else if(k==='coast-marker')marker(p);
 else if(k==='coast-drift')drift(p,v);
 else return false;
 return true;
}
