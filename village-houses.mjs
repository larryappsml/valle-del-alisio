import {ART_UNITS_PER_PIXEL as U} from './pixel-grid.mjs';
/* Seven original Villa de la Sal façades, in local pixels from the front threshold. */
const PALETTES={
 clay:['#803b3b','#b14d3c','#d86946','#eb8153','#f9a565','#ffda93'],
 sienna:['#6d4145','#97554c','#b96c57','#d78769','#eda482','#ffcd99'],
 cool:['#345267','#487989','#55949d','#75b0ab','#a1c6b8','#d0e0bd'],
 rose:['#7a4657','#a55b6a','#c37378','#db8e82','#eca68d','#ffd5af']
};
const SEASONS={spring:0,summer:1,autumn:2,winter:3};
const cache=new Map();
// Dimensions and pivots are in native pixels; each silhouette still takes its old logical slots.
export const ARCHITECTURE_NATIVE_BOUNDS=Object.freeze({
 village:Object.freeze([80,64,40,56]),
 farmstead:Object.freeze([112,80,56,65]),
 coop:Object.freeze([64,48,32,41]),
 mill:Object.freeze([64,80,32,63]),
 rotor:Object.freeze([64,64,32,32]),
 civic:Object.freeze([144,112,72,104]),
 region:Object.freeze([108,108,54,98])
});
const selected=[
 ['Casa del limonero','lemon'],['Casa de Alba','alba'],['Casa de la Loma','slope'],['Casa del Mirador','lookout'],['Casa del Patio','courtyard'],
 ['La Alacena','store'],['Ayuntamiento','townhall'],['Taberna El Candil','tavern'],['Consultorio','clinic'],['Herrería','smith'],['Taller','smith']
];
const hash=(n,m=0)=>{let h=Math.imul(n+193,1597334677)^Math.imul(m+191,3812015801);h=Math.imul(h^(h>>>16),73244475);return ((h^(h>>>16))>>>0);};
function box(g,c,x,y,w=1,h=1){if(w>0&&h>0){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h);}}
function line(g,c,x,y,u,v,s=1){
 const n=Math.max(Math.abs(x-u),Math.abs(y-v))||1;
 for(let i=0;i<=n;i++)box(g,c,x+(u-x)*i/n,y+(v-y)*i/n,s,s);
}
function poly(g,c,p){
 const y0=Math.min(...p.map(a=>a[1])),y1=Math.max(...p.map(a=>a[1]));
 for(let y=y0;y<y1;y++){
  const hits=[];
  for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[j],b=p[i];
   if((a[1]>y+.5)===(b[1]>y+.5))continue;
   hits.push(Math.ceil(a[0]+(y+.5-a[1])/(b[1]-a[1])*(b[0]-a[0])));
  }
  hits.sort((a,b)=>a-b);
  for(let i=0;i<hits.length;i+=2)box(g,c,hits[i],y,hits[i+1]-hits[i],1);
 }
}
const stone=['#736371','#b28f7d','#d5aa8b','#e6c6a1','#f5d9ae'];
const WOOD=['#624052','#855347','#b37352','#dfac77','#f7c188','#ffe4aa'];
const LEAVES=[
 ['#3b725c','#568361','#70a36c','#a0bd71'],['#507258','#6b8959','#81a460','#b0bd69'],
 ['#6b6b52','#8b8355','#ad965c','#cdb46d'],['#4c6c6c','#6a8680','#8c9f8b','#b0bba0']
];
function sill(g,w){box(g,'#887062',-w,-4,w*2,8);box(g,'#bf9c81',-w+1,-4,2*w-2,3);box(g,'#e1ba91',-w+2,-4,2*w-4,1);}
function wall(g,l,y,w,h,tone='lime',id=0){
 const p=tone==='blush'?['#ad776d','#d4a284','#e8b99a','#f0c9a0','#fff0c8']:tone==='sand'?['#a78666','#ceb292','#ddc7a6','#ead4b0','#fff2c8']:['#998579','#cbb29a','#e9d8b7','#f2e5c7','#fff6da'];
 box(g,p[0],l,y,w,h);box(g,p[2],l+2,y,w-4,h-1);box(g,p[3],l+3,y,w-7,Math.max(1,h-9));
 box(g,p[1],l+2,y+1,w-4,4);box(g,p[4],l+3,y+5,2,Math.max(1,h-8));
 box(g,p[1],l+2,y+h-6,w-4,4);
 for(let i=0;i<38;i++){
  const n=hash(id+i,w),x=l+4+n%Math.max(1,w-9),yy=y+6+((n>>>7)%Math.max(1,h-13));
  if(i%4===0)box(g,p[4],x,yy,1+n%4,1);
  else if(i%3===0){box(g,p[1],x,yy,2+n%6,1);box(g,p[2],x+1,yy+1,2+n%4,1);}
  else box(g,p[2],x,yy,1+n%4,1);
 }
 for(let r=0;r<2;r++)for(let x=l+r*5+2;x<l+w-7;x+=10){
  box(g,stone[1+(hash(x,id+r)%3)],x,y+h-8+r*4,9,3);
  box(g,stone[4],x,y+h-8+r*4,4);
 }
}
function roof(g,l,r,top,eave,c,style='hip',season=0){
 const h=eave-top,seed=hash(top,l),p=PALETTES[c]||PALETTES.clay;
 const slope=style==='gable'?(r-l-7)*.48: style==='hip'?18:style==='lean'?7:0;
 const ends=(f)=>style==='lean'?[l+Math.floor(slope*(1-f)),r-Math.floor(slope*(1-f)*.4)]:
  [Math.round(l+slope*(1-f)),Math.round(r-slope*(1-f))];
 for(let y=top;y<eave;y++){
  const f=(y-top)/h,[aa,bb]=ends(f),pp=(y-top)%5,row=Math.floor((y-top)/5),start=Math.floor((aa+row%2*4)/8)*8;
  box(g,pp===4?p[0]:p[2],aa,y,bb-aa+1,1);
  for(let i=start;i<=bb;i+=8){
   const q=hash(i+seed,row),xx=Math.max(i+1,aa+1),ww=Math.min(bb,i+7)-xx+1;
   if(ww>0){
    box(g,p[(pp===0?4:pp===4?1:2)+(q%4===0&&pp>0&&pp<4?1:0)],xx,y,ww,1);
    if(pp===0)box(g,p[q%5===0?5:3],xx,y,Math.min(ww,3));
    if(pp===1||pp===2)box(g,p[4],xx,y,1);
    if(season===3&&row<2&&q%5===0&&pp<2)box(g,'#e2ebdb',xx,y,Math.min(ww,4));
   }
  }
 }
 const [a,b]=ends(0);
 if(style==='flat'||style==='hip'||style==='lean'){box(g,p[0],a-2,top-2,b-a+5,4);box(g,p[5],a-1,top-2,b-a+2);}
 box(g,p[0],l-2,eave,r-l+5,5);box(g,p[1],l-2,eave,r-l+5,2);box(g,p[4],l+1,eave,r-l-1,1);
 for(let x=l+3;x<r-1;x+=8)box(g,p[3],x,eave+3,4);
}
function glass(g,x,y,w,h,shutter='teal',arch=false){
 const p=shutter==='blue'?['#304d6d','#4b7599','#83aac3']:shutter==='green'?['#426154','#678466','#9eaf76']:['#3c5a62','#4b8789','#8bb7a4'];
 box(g,stone[0],x-1,y+1,w+2,h);box(g,'#53526b',x,y+1,w,h);
 box(g,'#70a6ac',x+2,y+2,w-4,h-5);box(g,'#9bcec2',x+2,y+2,w-5,3);
 line(g,'#c8d6b7',x+2,y+7,x+5,y+4,1);box(g,'#e5c48f',x+Math.round(w/2),y+2,1,h-3);
 box(g,'#e5c48f',x+1,y+Math.round(h/2),w-2,1);
 if(arch)poly(g,stone[2],[[x-2,y+2],[x,y-2],[x+3,y-4],[x+w-3,y-4],[x+w,y-2],[x+w+2,y+2],[x+w-1,y+2],[x+w-4,y],[x+4,y],[x+1,y+2]]);
 else{
  for(const u of [x-6,x+w+1]){
   box(g,p[0],u,y+1,5,h-2);
   for(let v=y+2;v<y+h-2;v+=3){box(g,p[1],u+1,v,4,2);box(g,p[2],u+1,v,3,1);}
  }
 }
 box(g,stone[0],x-3,y+h,w+6,3);box(g,stone[3],x-3,y+h,w+6,1);
}
function woodDoor(g,w=21,h=26,type='wood'){
 const x=-Math.floor(w/2),y=-h;
 const p=type==='blue'?['#314f66','#547b89','#83a799','#b8c5a5','#f4c884']:
  type==='green'?['#425a53','#548473','#79977a','#a7aa81','#f5cb91']:WOOD;
 poly(g,stone[0],[[x-3,0],[x-3,y+2],[x+1,y-2],[x+w-1,y-2],[x+w+3,y+2],[x+w+3,0]]);
 poly(g,p[0],[[x,0],[x,y+4],[x+3,y],[x+w-3,y],[x+w,y+4],[x+w,0]]);
 for(let j=x+2;j<x+w-1;j+=4){
  const u=j-x,dy=Math.max(0,3-Math.min(u,w-u));
  box(g,p[1],j,y+2+dy,3,h-2-dy);box(g,p[2],j,y+3+dy,1,h-4-dy);
 }
 if(type==='blue'||type==='green'){box(g,'#344e5f',x+4,y+4,w-8,8);box(g,'#83b1af',x+5,y+6,w-10,4);box(g,'#d7c89b',-1,y+5,1,6);}
 box(g,p[3],x+1,-10,w-2,2);box(g,p[4],x+w-5,-13,2,2);sill(g,Math.ceil(w/2)+4);
}
function pot(g,x,y,season,type='ivy'){
 const p=LEAVES[season],seed=hash(x,y);
 poly(g,'#97655b',[[x-6,y-9],[x+7,y-9],[x+5,y],[x-4,y]]);
 box(g,'#bd8368',x-6,y-9,13,3);box(g,'#e6a988',x-5,y-9,10,1);
 box(g,'#ca8d70',x-3,y-6,5,4);
 for(let i=0;i<18;i++){
  const n=hash(i,seed),u=x+(n%13)-6,v=y-8-((n>>>8)%Math.max(1,(type==='lemon'?17:13)-Math.abs(u-x)));
  box(g,p[0],u,v,3,2);box(g,p[1+n%3],u,v,2,1);
  if(i%5===0&&season!==3)box(g,type==='lemon'?'#fad483':'#e4a494',u+1,v,2,2);
 }
}
function pipe(g,x,y,w=11,h=28,color='brick'){
 const p=color==='iron'?['#465364','#5e7180','#92a29f','#d3c09d']:['#8f5a53','#ad745d','#d9a681','#f4c798'];
 box(g,p[0],x,y,w,h);box(g,p[1],x+1,y+1,w-3,h-2);
 for(let j=3;j<h-1;j+=4){box(g,p[2],x+2,y+j,w-4,2);if(j%3===0)box(g,p[1],x+w-4,y+j,2,3);}
 box(g,p[0],x-2,y-2,w+4,5);box(g,p[3],x-2,y-2,w+4,1);
}
function rails(g,x,y,w){
 for(let u=x;u<x+w;u+=6){box(g,'#566263',u,y,2,13);box(g,'#a4a69a',u,y+1,1,11);}
 box(g,'#526063',x-2,y,w+4,2);box(g,'#adab96',x-2,y,w+4,1);
 box(g,stone[0],x-3,y+12,w+6,5);box(g,stone[3],x-3,y+12,w+6,2);
}
function beam(g,x,y,w,h){box(g,WOOD[0],x,y,w,h);box(g,WOOD[1],x+1,y+1,w-2,h-1);box(g,WOOD[3],x+1,y,w-2,1);}
function trellis(g,x,y,w,h,seas){
 const p=LEAVES[seas];
 for(let u=x;u<x+w;u+=7)beam(g,u,y,2,h);
 for(let v=y;v<y+h;v+=7)beam(g,x,v,w,2);
 for(let i=0;i<24;i++){
  const n=hash(i,x),u=x+n%w,v=y+((n>>>7)%h);
  box(g,p[n%4],u,v,3,2);if(i%6===0&&seas!==3)box(g,'#dda594',u,v,2,2);
 }
}
function apron(g,w=21,steps=2){
 for(let i=0;i<steps;i++){
  const a=w+4*i,v=-2+i*2;
  box(g,stone[0],-a,v,a*2,4);box(g,stone[2],-a+1,v,a*2-2,3);box(g,stone[4],-a+1,v,a*2-2,1);
 }
}
function vent(g,x,y,w=9){
 box(g,'#71545d',x-2,y-2,w+4,w+2);box(g,'#566470',x,y,w,w-2);
 for(let v=y+1;v<y+w-1;v+=3){box(g,'#9b9282',x+1,v,w-2,1);}
}
function mosaic(g,x,y,w,h,tone='juniper'){
 const colors=tone==='blue'?['#6d8791','#a2b3a5','#c1ccad','#d9c892']:['#7c927f','#a6b097','#c6bd92','#edd7a2'];
 box(g,stone[0],x-1,y-1,w+2,h+2);box(g,colors[0],x,y,w,h);
 for(let v=1;v<h-1;v++)for(let u=1;u<w-1;u++){
  const k=(u+v*3)%7;if(k<3||(u%5===v%5))box(g,colors[(k%3)+1],x+u,y+v);
 }
}
function archFrame(g,x,y,w,h,c=stone[2]){
 poly(g,c,[[x-3,y+h],[x-3,y+8],[x+2,y+2],[x+7,y-1],[x+w-7,y-1],[x+w-2,y+2],[x+w+3,y+8],[x+w+3,y+h],[x+w,y+h],[x+w,y+8],[x+w-4,y+3],[x+5,y+3],[x,y+8],[x,y+h]]);
 box(g,stone[4],x+7,y-1,Math.max(1,w-14),1);
 box(g,stone[3],x-3,y+9,1,Math.max(1,h-9));
}
function wideSlit(g,x,y,w,h){
 box(g,'#64505a',x-2,y-3,w+4,h+5);box(g,'#3e5a69',x,y,w,h);
 box(g,'#85b1ad',x+1,y+1,w-2,3);
 box(g,'#b1aa8d',x+w/2,y+1,1,h-2);
 box(g,stone[4],x-3,y+h,w+6,2);
}
function planter(g,x,y,w,s,tone){
 const p=LEAVES[s];
 beam(g,x,y,w,5);
 for(let i=0;i<w-3;i+=2){
  const n=hash(x+i,y),u=x+2+i,v=y-1-n%4;
  box(g,p[n%4],u,v,3,2);
  if(i%6===0&&s!==3)box(g,tone,u+1,v-1,2,2);
 }
}
// Deliberate individual details follow the palette and proportions of the atlas.
// Coordinates are anchored at the door and sampled by bakeNativeStructure.
function quoins(g,x,y,h,c='#f6d4ab'){
 for(let j=0;j<h;j+=8){
  box(g,'#ae826d',x,y+j,10-j%3,6);box(g,c,x,y+j,8-j%3,4);
  box(g,'#ffe9c1',x+1,y+j,4,2);
 }
}
function wrought(g,x,y,w){
 box(g,'#5e544d',x-3,y-2,w+6,3);box(g,'#e8c495',x-3,y+12,w+6,3);
 box(g,'#9b715d',x-4,y+15,w+8,4);
 for(let q=x;q<x+w;q+=6){
  box(g,'#544956',q,y,2,13);
  line(g,'#a97c76',q,y+4,q+2,y+7,2);
  line(g,'#66576b',q+2,y+7,q,y+10,2);
 }
}
function storefront(g,x,y,w,colors){
 box(g,'#604442',x-3,y-1,w+6,18);box(g,'#593e3f',x,y+16,w,4);
 for(let u=0;u<w;u+=6){
  const c=colors[u%12===0?0:1];
  box(g,c[1],x+u,y,6,13);box(g,c[2],x+u,y,6,2);
  box(g,c[0],x+u,y+10,6,3);box(g,c[1],x+u+1,y+13,5,3);
 }
}
function portico(g,x,y,w,h,inside='#613d45'){
 for(let j=0;j<h;j+=2){
  const inset=j<12?Math.ceil(13*Math.pow(1-j/12,1.8)):0;
  box(g,'#6a4c55',x+inset-3,y+j,w-2*inset+6,2);
  box(g,'#e1b382',x+inset,y+j,w-2*inset,2);
  if(j>2)box(g,j>8?inside:'#815246',x+inset+4,y+j,w-2*inset-8,2);
 }
 for(let v=14;v<h-2;v+=6){
  box(g,'#ab7c63',x-2,y+v,6,2);box(g,'#ad7d65',x+w-5,y+v,7,2);
 }
 box(g,'#ffe2ac',x+w/2-3,y+2,6,6);
}
function ceramic(g,x,y,s,blue=true){
 const p=blue?['#37536b','#729ab1','#d2ddbf','#c09871']:['#7c483f','#cf7953','#f9b679','#8a624c'];
 box(g,p[0],x-3,y-5,8,2);box(g,p[1],x-4,y-3,10,5);box(g,p[2],x-2,y-2,3,2);
 box(g,p[0],x-3,y+2,8,2);box(g,p[3],x-1,y+3,4);
 if(s!==3)box(g,'#ecdd9d',x+1,y-2,2);
}
function clump(g,x,y,s,tone){
 const p=LEAVES[s];
 const spots=[[0,0],[4,-2],[6,-8],[11,-6],[13,-13],[19,-10],[21,-16],[22,-7],[27,-5]];
 for(const [u,v] of spots){
  box(g,p[0],x+u-2,y+v,10,7);box(g,p[1],x+u,y+v-2,8,7);
  box(g,p[3],x+u,y+v-2,4,2);
  if(s!==3){
   box(g,'#aa5062',x+u+4,y+v,5,4);box(g,tone,x+u+2,y+v-1,5,3);
   box(g,'#ffecbc',x+u+4,y+v-1,2,1);
  }
 }
}
function facade(g,id,s){
 // Hand-pixelled shadow touching only the building's footprint.
 const widths={townhall:128,tavern:58,clinic:56,lemon:63,alba:55,slope:48,lookout:52,courtyard:55,store:66,smith:66,farmstead:54,coop:39};
 const w=widths[id]??50;
 for(let i=0;i<6;i++)box(g,i<3?'#3e5b5148':'#53675937',-w+i,-i,w*2+5-i*2);
 if(id==='townhall'){
  // Casa consistorial: symmetrical lime front, clock pediment, belfry and three arches.
  wall(g,-122,-96,244,96,'lime',21);
  for(const x of [-123,113])quoins(g,x,-95,92);
  poly(g,'#a1806f',[[121,-96],[132,-104],[132,-9],[121,0]]);box(g,'#c19d81',125,-94,5,82);
  roof(g,-130,-34,-122,-95,'clay','hip',s);roof(g,34,130,-122,-95,'clay','hip',s);
  // Central bay steps forward under its own gable and belfry.
  wall(g,-40,-132,80,132,'lime',22);quoins(g,-42,-130,126,'#fbe0b8');quoins(g,32,-130,126,'#fbe0b8');
  poly(g,'#87321f',[[-50,-130],[0,-160],[50,-130]]);
  poly(g,'#c74722',[[-44,-131],[0,-157],[44,-131]]);
  poly(g,'#ee6736',[[-36,-132],[0,-153],[0,-132]]);
  box(g,'#fff4d6',-46,-131,92,4);box(g,'#c9ad90',-46,-127,92,2);
  // Belfry with a small bronze bell.
  box(g,'#a1806f',-11,-184,22,30);box(g,'#f2e5c7',-9,-182,18,26);box(g,'#5b4652',-6,-176,12,15);
  poly(g,'#c38a3d',[[-4,-171],[0,-175],[4,-171],[5,-164],[-5,-164]]);box(g,'#ffe08a',-2,-172,2,5);
  poly(g,'#87321f',[[-15,-182],[0,-196],[15,-182]]);poly(g,'#ee6736',[[-10,-183],[0,-192],[0,-183]]);
  box(g,'#5f4b43',-1,-204,2,10);box(g,'#d8b45f',-3,-200,6,2);
  // Clock face tied to no state: hands at a gentle ten past ten.
  box(g,'#8f7262',-13,-127,26,24);box(g,'#fff6da',-11,-125,22,20);box(g,'#e6d6b4',-9,-123,18,16);
  for(const [u,v] of [[0,-124],[0,-108],[-10,-116],[9,-116]])box(g,'#3f3b4b',u-1,v,2,2);
  line(g,'#3f3b4b',0,-116,-6,-120,1);line(g,'#3f3b4b',0,-116,5,-121,1);box(g,'#b84e33',-1,-117,3,3);
  // Balcony of the council chamber.
  for(const x of [-104,-66,48,86])glass(g,x,-86,18,22,'green',true);
  glass(g,-11,-96,22,26,'teal',true);
  wrought(g,-28,-70,56);
  for(const [x,c] of [[-36,'#4b7599'],[28,'#c74722']]){box(g,'#5f4b43',x,-92,2,30);poly(g,c,[[x+2,-92],[x+12,-89],[x+2,-80]]);box(g,'#fff4d6',x+3,-89,4,2);}
  planter(g,-106,-62,24,s,'#f477be');planter(g,84,-62,24,s,'#f477be');
  // Three arches: the central one is the real door.
  box(g,'#c9ad90',-122,-36,244,3);
  for(const x of [-96,56]){archFrame(g,x,-34,32,32,stone[3]);box(g,'#53526b',x,-26,32,26);box(g,'#70a6ac',x+3,-24,26,10);box(g,'#9bcec2',x+3,-24,22,3);box(g,'#e5c48f',x+15,-24,2,22);box(g,'#e5c48f',x+3,-14,26,2);}
  archFrame(g,-18,-38,36,38,'#f5d9ae');woodDoor(g,30,34,'wood');
  box(g,'#593d45',-20,-50,40,9);box(g,'#d8b45f',-18,-48,36,5);
  for(const x of [-14,-8,-2,4,10])box(g,'#6b4b2f',x,-47,4,3);
  apron(g,30,3);
  for(const x of [-118,104]){pot(g,x+6,0,s);}
  clump(g,-128,-6,s,'#f477be');
 }else if(id==='tavern'){
  // El Candil: warm ochre inn, deep arch, oil-lamp sign and a vine pergola on the plaza side.
  wall(g,-58,-84,104,84,'sand',23);
  poly(g,'#9b766d',[[45,-84],[56,-93],[56,-9],[45,0]]);
  roof(g,-64,52,-116,-84,'sienna','hip',s);pipe(g,-40,-122,12,24);pipe(g,22,-118,10,20);
  quoins(g,-59,-83,80,'#f0c48f');
  for(const x of [-44,-14,16])glass(g,x,-74,14,16,'green',false);
  planter(g,-48,-54,22,s,'#ff9952');planter(g,12,-54,22,s,'#f477be');
  // Bottle niche window and a broad arch over the true door.
  box(g,'#64505a',-50,-38,24,22);box(g,'#3e3140',-48,-36,20,18);
  for(let u=-46;u<-30;u+=4){box(g,['#477e5d','#8b3c3c','#c79a3e'][(u+48)%3],u,-33,3,7);box(g,'#e7d9a8',u+1,-33,1,2);}
  box(g,'#9b715d',-50,-16,24,3);
  archFrame(g,-6,-40,30,40,'#f5d9ae');
  g.fillStyle='#4a3346';box(g,'#4a3346',-4,-35,26,8);
  woodDoor(g,22,30,'wood');
  // Hanging candil sign on a wrought bracket.
  box(g,'#4c4146',22,-56,20,2);box(g,'#4c4146',38,-56,2,8);
  box(g,'#6a4c3a',28,-48,20,14);box(g,'#d7a35a',30,-46,16,10);
  poly(g,'#7b4f2a',[[33,-38],[38,-44],[44,-38]]);box(g,'#ffdf7d',37,-43,2,3);
  // Pergola with grape vine over the terrace.
  for(const x of [50,74])beam(g,x,-50,4,50);
  box(g,WOOD[0],46,-54,33,4);box(g,WOOD[3],46,-54,33,1);
  for(let x=48;x<78;x+=7)beam(g,x,-58,3,6);
  trellis(g,48,-52,29,12,s);
  for(let i=0;i<4;i++){const u=50+i*7,v=-40+(i%3);if(s===1||s===2)box(g,'#6e3a5b',u,v,3,4);}
  for(const [x,y] of [[-56,-3],[30,-2]]){box(g,'#5b3b2e',x,y-12,12,13);box(g,'#9c6a42',x+1,y-11,10,11);box(g,'#3b3b43',x,y-9,12,1);box(g,'#3b3b43',x,y-4,12,1);}
  apron(g,14,2);clump(g,-62,-4,s,'#ffb2dc');
 }else if(id==='clinic'){
  // Consultorio de Gabriel: rose plaster, blue door with transom, herb boxes, mortar sign.
  wall(g,-50,-58,100,58,'blush',25);
  poly(g,'#a8867d',[[49,-58],[58,-66],[58,-9],[49,0]]);
  roof(g,-56,56,-88,-57,'clay','gable',s);
  wall(g,-12,-106,24,22,'lime',26);roof(g,-16,16,-118,-98,'rose','gable',s);glass(g,-5,-102,10,10,'blue',false);
  pipe(g,30,-96,10,16);
  for(const x of [-40,24])glass(g,x,-48,16,22,'blue',false);
  for(const x of [-42,22]){box(g,'#9b715d',x,-24,20,4);for(let j=0;j<6;j++)box(g,['#6d9b56','#a6da19','#84c51d'][j%3],x+2+j*3,-28-(j%2),3,4);if(s!==3)box(g,'#c7b2e8',x+8,-29,2,2);}
  box(g,'#f6d3a3',-14,-40,28,6);box(g,'#4b7599',-12,-39,24,4);box(g,'#c4f9ff',-10,-38,20,1);
  woodDoor(g,22,30,'blue');
  // Pestle-and-mortar sign on a short bracket.
  box(g,'#4c4146',-1,-58,2,4);box(g,'#4c4146',-9,-58,18,2);
  box(g,'#efe2c4',-9,-55,18,13);box(g,'#8f7262',-9,-55,18,1);box(g,'#8f7262',-9,-43,18,1);
  poly(g,'#4b7599',[[-5,-50],[5,-50],[3,-45],[-3,-45]]);line(g,'#7b4f2a',2,-54,-2,-49,1);
  // Bench for those who wait and a tidy bottle crate.
  box(g,WOOD[0],-48,-6,24,4);box(g,WOOD[3],-48,-6,24,1);box(g,WOOD[0],-46,-2,2,3);box(g,WOOD[0],-28,-2,2,3);
  box(g,'#7c5a44',32,-10,14,10);for(let u=34;u<44;u+=3)box(g,'#9bcec2',u,-13,2,4);
  apron(g,13,2);pot(g,46,0,s);clump(g,-56,-4,s,'#f6a0ad');
 }else 
if(id==='lemon'){
  // West house: chunky ochre porch beneath a two-storey cream farmhouse.
  wall(g,-48,-65,98,65,'lime',1);
  poly(g,'#a78070',[[49,-66],[60,-75],[60,-9],[49,0]]);box(g,'#b99175',52,-64,6,55);
  pipe(g,26,-100,13,22);
  roof(g,-54,58,-92,-64,'clay','hip',s);
  glass(g,-25,-57,16,16,'green',true);glass(g,14,-56,16,16,'teal',true);
  planter(g,11,-39,23,s,'#f3bc61');
  quoins(g,-47,-63,59);quoins(g,40,-62,56);
  wall(g,-55,-28,28,28,'sand',2);
  roof(g,-60,-25,-48,-27,'sienna','lean',s);
  portico(g,-54,-23,24,22);
  box(g,'#b88c69',-51,-5,18,3);ceramic(g,-39,-9,s,false);
  wideSlit(g,21,-24,15,12);woodDoor(g,18,27,'green');
  clump(g,29,-5,s,'#e6ad55');pot(g,-24,0,s,'lemon');apron(g,11,2);
 }else if(id==='alba'){
  // Eastern dwelling: narrow blue-gated tower with a Juliet balcony and tiled loggia.
  wall(g,-47,-50,37,50,'blush',3);
  roof(g,-52,-12,-67,-49,'rose','lean',s);
  wall(g,-14,-81,55,81,'lime',4);
  poly(g,'#a8867d',[[40,-82],[53,-91],[53,-8],[40,0]]);
  box(g,'#8e6e62',49,-74,3,52);box(g,'#d0b093',44,-72,5,56);
  roof(g,-19,52,-110,-80,'clay','gable',s);
  box(g,'#8c4e46',-2,-85,41,3);quoins(g,-13,-78,75);quoins(g,31,-78,74);
  wideSlit(g,4,-72,20,20);wrought(g,3,-61,24);
  glass(g,3,-42,20,13,'blue',true);
  mosaic(g,-41,-21,15,10,'blue');wideSlit(g,-40,-38,15,12);
  for(const [x,y] of [[-45,-3],[40,-4]])ceramic(g,x,y,s);
  archFrame(g,-11,-30,23,29,stone[3]);woodDoor(g,16,25,'blue');
  apron(g,12,2);clump(g,-49,-7,s,'#f6a0ad');pot(g,32,-1,s);
 }else if(id==='slope'){
  wall(g,-48,-44,98,44,'blush',5);wall(g,-46,-15,94,15,'sand',6);pipe(g,29,-84,12,22);
  roof(g,-54,54,-69,-42,'clay','hip',s);
  glass(g,-33,-33,18,14,'green');wideSlit(g,21,-31,17,12);
  for(let x=-50;x<-13;x+=10){
    const c=stone[(hash(x,4)%3)+1];box(g,c,x,-11,9,4);box(g,stone[4],x+1,-11,5,1);
  }
  for(let i=0;i<3;i++){box(g,stone[0],13+i*11,-5+i,12,4);box(g,stone[3],13+i*11,-5+i,11,1);}
  woodDoor(g,18,25);pot(g,-42,-1,s);mosaic(g,-16,-15,6,6);
 }else if(id==='lookout'){
  wall(g,-49,-65,98,65,'sand',7);wall(g,-49,-79,31,76,'lime',8);
  roof(g,-22,54,-87,-62,'sienna','hip',s);roof(g,-53,-13,-103,-76,'clay','hip',s);
  for(let x=-15;x<=36;x+=17)glass(g,x,-60,11,16,'teal',true);
  rails(g,-18,-46,64);glass(g,-42,-67,12,15,'teal',true);glass(g,-39,-31,13,13,'teal');
  mosaic(g,23,-27,20,11,'blue');woodDoor(g,17,28,'blue');apron(g,12,2);pot(g,38,0,s);
 }else if(id==='courtyard'){
  wall(g,-51,-37,102,37,'blush',9);wall(g,-53,-48,32,43,'sand',10);wall(g,21,-47,32,40,'lime',11);
  roof(g,-56,-19,-65,-43,'sienna','hip',s);roof(g,18,56,-61,-43,'rose','lean',s);
  box(g,WOOD[1],-22,-47,44,4);
  for(let i=0;i<6;i++)beam(g,-21+i*8,-46,5,5);
  trellis(g,-19,-42,39,14,s);
  glass(g,-42,-34,13,14,'green',true);glass(g,31,-31,12,14,'green',true);
  archFrame(g,-12,-30,24,29,stone[3]);woodDoor(g,18,25,'green');pot(g,-25,0,s);pot(g,24,0,s);pot(g,47,-2,s);
 }else if(id==='store'){
  // North of the market: a broad merchant's townhouse and its striped shop front.
  wall(g,-56,-69,112,69,'lime',12);wall(g,-44,-16,88,16,'sand',13);
  poly(g,'#9b766d',[[55,-67],[65,-76],[65,-9],[55,0]]);
  roof(g,-62,62,-100,-69,'clay','hip',s);pipe(g,-44,-103,10,17);
  for(const x of [-35,-8,20])glass(g,x,-60,14,15,x===-8?'teal':'blue',x===-8);
  wrought(g,-19,-48,42);
  planter(g,-49,-45,24,s,'#e98d9e');planter(g,27,-43,24,s,'#edc167');
  quoins(g,-57,-68,63);quoins(g,48,-68,61);
  portico(g,-43,-25,27,24);portico(g,16,-25,27,24);
  storefront(g,-49,-39,96,[['#9b3b40','#d05a55','#f98f72'],['#c4a674','#f4e3b6','#fff0d0']]);
  box(g,'#593d45',-12,-41,25,9);box(g,'#57816f',-10,-39,21,5);
  for(const [x,w] of [[-7,4],[-1,2],[4,4]])box(g,'#f1deb1',x,-38,w,2);
  woodDoor(g,20,25,'green');
  for(const [x,y] of [[-46,-5],[-31,-8],[19,-5],[36,-7]]){
   beam(g,x,y,12,5);
   for(let j=0;j<4;j++)box(g,['#ddae63','#789877','#d78f73'][j%3],x+1+j*2,y-2-(j%2),3,3);
  }
  clump(g,40,-5,s,'#eaa4bf');
 }else if(id==='smith'){
  // Eastern arcades: one true door under an arch; warm refractory glass in flanking bays.
  wall(g,-54,-51,108,51,'sand',14);wall(g,-56,-23,112,23,'sand',15);
  poly(g,'#8d645d',[[53,-49],[65,-60],[65,-9],[53,0]]);
  pipe(g,25,-105,19,40);pipe(g,-51,-79,10,29);
  roof(g,-60,62,-75,-48,'sienna','lean',s);
  for(let x=-54;x<58;x+=11)beam(g,x,-48,5,5);
  for(let x=-49;x<54;x+=10)box(g,stone[1+hash(x,9)%3],x,-41,8,3);
  quoins(g,-56,-42,41,'#e8b795');quoins(g,47,-42,41,'#e0ad88');
  for(const x of [-47,16]){
   portico(g,x,-33,32,31,'#633649');
   box(g,'#443347',x+5,-20,22,17);box(g,'#94433e',x+7,-18,18,14);
   box(g,'#d66e4a',x+8,-13,15,9);box(g,'#f4af61',x+9,-11,11,5);
   box(g,'#ffdfa1',x+13,-9,4,3);
   for(const u of [9,16,23])box(g,'#614353',x+u,-21,2,18);
   box(g,'#664c51',x+4,-13,24,2);
   box(g,'#ab7d68',x+3,-2,25,2);
  }
  archFrame(g,-12,-32,24,31,'#d4a681');woodDoor(g,18,26,'wood');
  box(g,'#65525a',-10,-43,22,6);box(g,'#c4ada0',-8,-42,16,2);
  box(g,'#a7a4aa',-4,-35,7,2);box(g,'#72656d',-1,-40,2,5);
  beam(g,-54,-6,9,5);box(g,'#777079',-53,-8,6,3);apron(g,11,1);
 }else if(id==='farmstead'){
  wall(g,-67,-61,126,61,'lime',17);wall(g,-67,-16,126,16,'sand',18);
  wall(g,43,-42,45,41,'sand',19);wall(g,-83,-36,28,36,'blush',13);
  pipe(g,-37,-113,14,24);
  roof(g,-75,69,-92,-58,'clay','hip',s);
  roof(g,-89,-50,-55,-34,'rose','lean',s);roof(g,41,90,-60,-41,'sienna','lean',s);
  poly(g,'#bb8c73',[[-24,-56],[-14,-75],[11,-75],[24,-56]]);
  roof(g,-25,23,-88,-57,'sienna','gable',s);glass(g,-8,-72,15,12,'teal',true);
  for(let x=-67;x<65;x+=11)beam(g,x,-57,4,5);
  glass(g,-48,-44,16,16,'teal');glass(g,29,-43,16,15,'teal');
  planter(g,-53,-25,26,s,'#d98583');planter(g,25,-25,25,s,'#ebc47a');
  vent(g,61,-28,13);vent(g,-78,-25,12);
  for(const x of [51,83,-79,-56])beam(g,x,-38,3,36);
  for(let x=49;x<84;x+=7)beam(g,x,-11,2,9);
  beam(g,49,-13,36,3);
  archFrame(g,-12,-32,24,31,stone[1]);woodDoor(g,17,28,'blue');apron(g,13,3);
  for(const u of [-63,42])pot(g,u,-1,s);mosaic(g,14,-12,8,7,'blue');
 }else if(id==='coop'){
  wall(g,-34,-34,70,34,'sand',20);wall(g,14,-25,24,24,'blush',21);
  roof(g,-39,37,-54,-31,'sienna','lean',s);roof(g,14,42,-42,-27,'clay','lean',s);
  for(const x of [-34,-25,26,34])beam(g,x,-28,4,27);
  vent(g,-27,-25,11);woodDoor(g,15,25,'green');
  box(g,'#644e54',19,-17,13,12);line(g,WOOD[3],20,-8,33,-3,3);line(g,WOOD[4],20,-8,32,-4,1);
  beam(g,-28,-5,13,5);box(g,'#dbad68',-27,-5,10,2);
 }
}

function tower(g,s,fixed){
 // Limestone cylinder: lit lip at left, cooler plaster at right and a broken apron until restored.
 for(let i=0;i<8;i++)box(g,i<3?'#3e5b5155':'#64705130',-38+i,-i,83-i*2);
 for(let y=-91;y<1;y++){
   const w=Math.round(24+(y+91)*.12),o=y>=-17;
   box(g,o?'#a28377':'#a3958a',-w,y,w*2+1);
   box(g,o?'#d0a489':'#e2caac',-w+2,y,w*2-5);
   box(g,o?'#e4b898':'#efe0bf',-w+3,y,w-6);
   if(y%7===0){
    for(let i=-w+4;i<w-3;i+=8){
     const n=hash(i,y);if(n%4===0)box(g,'#c7af9a',i,y,4+n%3);
     if(n%7===0)box(g,'#f9ebcd',i+1,y+1,3);
    }
   }
 }
 for(const v of [-40,-69]){
   archFrame(g,-6,v,12,16,stone[1]);box(g,'#4e6774',-6,v+7,12,9);box(g,'#7ba7a7',-5,v+8,10,3);box(g,'#cabc9c',-1,v+7,1,8);
 }
 box(g,stone[0],-34,-39,70,5);box(g,stone[3],-34,-39,70,2);box(g,stone[1],-30,-35,62,2);
 roof(g,-36,37,-120,-91,'clay','hip',s);
 for(let x=-32;x<=34;x+=9)beam(g,x,-91,3,7);
 woodDoor(g,18,26,'blue');apron(g,13,2);
 if(!fixed){
   for(let j=0;j<5;j++)line(g,'#8e6661',-24+j*2,-69+j*3,-21+j*2,-65+j*3);
   line(g,WOOD[1],-12,-11,11,-20,4);line(g,WOOD[3],-12,-11,11,-20,1);
   beam(g,22,-7,11,7);box(g,'#6f7874',22,-8,2,2);
 }else{
   glass(g,15,-26,9,10,'teal',true);planter(g,16,-14,8,s,'#edc586');
 }
 pot(g,-25,0,s);pot(g,32,-1,s);
}
const rotorCache=new Map(),MILL_PHASE=36;
function blades(g,phase,fixed){
 const angle=phase*Math.PI*2/MILL_PHASE;
 for(let d=0;d<4;d++){
  const a=angle+d*Math.PI/2,c=Math.cos(a),s=Math.sin(a),pt=(u,v)=>[Math.round(u*c-v*s),Math.round(u*s+v*c)];
  const end=fixed?52:d%2===0?37:16;
  const shape=(ink,q)=>poly(g,ink,q.map(([u,v])=>pt(u,v)));
  const mark=(ink,u,v,j,k,w=1)=>line(g,ink,...pt(u,v),...pt(j,k),w);
  shape(WOOD[0],[[0,-2],[end,-2],[end,2],[0,2]]);
  mark(WOOD[3],3,0,end-1,0,1);
  if(fixed){
    shape(WOOD[1],[[13,1],[49,1],[51,11],[18,11],[13,7]]);
    shape(d%2?'#e8c99a':'#f3d9ae',[[16,2],[47,2],[48,9],[18,9]]);
    for(let pos=18;pos<49;pos+=5)mark('#ba986f',pos,2,pos,10);
    mark('#fff0c8',17,2,47,2,1);mark('#9a7860',18,10,51,10,1);
    mark('#d0b38b',23,6,47,6,1);
  }else if(d%2===0){
    for(let pos=13;pos<end;pos+=5)mark(WOOD[3],pos,2,pos+1,8);
    mark(WOOD[0],12,8,end-6,9,2);
  }else mark(WOOD[4],end-5,-2,end-1,0,1);
 }
 box(g,WOOD[0],-4,-4,9,9);box(g,WOOD[3],-3,-3,6,6);box(g,WOOD[5],-2,-2,3,3);
 box(g,'#675c66',0,0,2,2);
}
function getCanvas(w,h){
 if(typeof OffscreenCanvas==='function')return new OffscreenCanvas(w,h);
 if(typeof document!=='undefined'&&typeof document.createElement==='function'){
  const c=document.createElement('canvas');c.width=w;c.height=h;return c;
 }
 return null;
}
/** Paint the original motifs onto a true, unsmoothed 16 px-per-tile backing image. */
export function bakeNativeStructure([w,h,ax,ay],paint){
 const c=getCanvas(w,h),pen=c?.getContext('2d');if(!pen)return null;
 // Snap both rectangle edges onto the same world-parity sample. Single old
 // half-pixels may intentionally vanish, rather than broaden to doubled outlines.
 const snap=x=>Math.ceil(x/U);
 const native={
  set fillStyle(color){pen.fillStyle=color;},
  fillRect(x,y,w,h){
   const u=snap(x),v=snap(y),endX=snap(x+w),endY=snap(y+h);
   if(endX>u&&endY>v)pen.fillRect(ax+u,ay+v,endX-u,endY-v);
  }
 };
 paint(native);return c;
}
export function stampNativeStructure(g,c,bounds,x,y){
 const [w,h,ax,ay]=bounds,smoothing=g.imageSmoothingEnabled;
 g.imageSmoothingEnabled=false;
 try{g.drawImage(c,x-ax*U,y-ay*U,w*U,h*U);}
 finally{g.imageSmoothingEnabled=smoothing;}
}
function drawMillRotor(g,x,y,o){
 const fixed=!!o.fixed,phase=fixed?Math.floor(Math.max(0,o.time||0)*.00031*MILL_PHASE/(Math.PI*2))%MILL_PHASE:4;
 const key=(fixed?'a':'b')+phase;
 const bounds=ARCHITECTURE_NATIVE_BOUNDS.rotor;
 if(!rotorCache.has(key)){
  const c=bakeNativeStructure(bounds,g=>blades(g,phase,fixed));if(!c)return;
  rotorCache.set(key,c);
 }
 stampNativeStructure(g,rotorCache.get(key),bounds,x+16,y+26-86);
}

function find(k,o){
 if(o?.map!=='town'||!['farmhouse','shop','villa','forge'].includes(k))return null;
 return selected.find(([label])=>o.label===label||o.label?.startsWith(label+' '))?.[1]||null;
}
function stampBuilding(g,id,x,y,o,season){
 const s=typeof season==='number'?Math.max(0,Math.min(3,season|0)):SEASONS[season]??0,key=id+'/'+s;
 const mill=id.startsWith('mill-'),bounds=ARCHITECTURE_NATIVE_BOUNDS[mill?'mill':id==='farmstead'||id==='coop'?id:id==='townhall'?'civic':'village'];
 if(!cache.has(key)){
  const c=bakeNativeStructure(bounds,g=>mill?tower(g,s,id==='mill-fixed'):facade(g,id,s));
  if(!c)return false;
  cache.set(key,c);
 }
 stampNativeStructure(g,cache.get(key),bounds,x+16,y+26);
 return true;
}
export function drawVillageHouse(g,k,x,y,o={},season=o.season){
 const id=find(k,o);return !!id&&stampBuilding(g,id,x,y,o,season);
}
export function drawFarmArchitecture(g,k,x,y,o={},season=o.season){
 const id=k==='mill'?(o.fixed?'mill-fixed':'mill-broken'):o.map==='farm'&&k==='farmhouse'?'farmstead':o.map==='farm'&&(k==='barn'||k==='coop')?'coop':null;
 if(!id||!stampBuilding(g,id,x,y,o,season))return false;
 if(k==='mill')drawMillRotor(g,x,y,o);
 return true;
}

// ── Arquitectura de las regiones (0.33) ─────────────────────────────────────
// Cada casa de región tiene su ficha: muro, tejado, plantas, puerta y un rasgo
// propio del oficio. Ninguna repite a otra ni a las casas de la villa.
const REGION_HOUSES={
 'Hospedería':{skin:'brick',w:34,h:44,tone:'blush',roof:'cool',style:'hip',door:'blue',shutter:'blue',floors:2,extra:'balcony',sign:'#4b7599'},
 'Equipajes':{skin:'brick',w:26,h:30,tone:'blush',roof:'cool',style:'lean',door:'wood',shutter:'blue',floors:1,extra:'trunks',awning:['#4b7599','#fff0c2']},
 'Casa del remo':{skin:'timber',w:30,h:30,tone:'sand',roof:'sienna',style:'gable',door:'blue',shutter:'teal',floors:1,extra:'oars'},
 'Estación biológica':{skin:'timber',w:30,h:34,tone:'lime',roof:'sienna',style:'hip',door:'green',shutter:'green',floors:1,extra:'lab'},
 'Bodega de Olivia':{skin:'ochre',w:32,h:30,tone:'lime',roof:'clay',style:'hip',door:'arch',shutter:'green',floors:1,extra:'barrels'},
 'Casa del rancho':{skin:'lime',w:32,h:30,tone:'lime',roof:'clay',style:'gable',door:'wood',shutter:'teal',floors:1,extra:'porch'},
 'Cooperativa':{skin:'ochre',w:28,h:30,tone:'sand',roof:'clay',style:'lean',door:'wood',shutter:'green',floors:1,extra:'crates',awning:['#678466','#fff0c2']},
 'Casa de comidas':{skin:'blueband',w:30,h:40,tone:'lime',roof:'cool',style:'hip',door:'blue',shutter:'blue',floors:2,extra:'menu',awning:['#b54041','#fff0c2']},
 'Casa del buzo':{skin:'blueband',w:24,h:34,tone:'lime',roof:'cool',style:'gable',door:'blue',shutter:'blue',floors:1,extra:'helmet'},
 'Lonja':{skin:'stone',w:36,h:28,tone:'sand',roof:'cool',style:'flat',door:'open',shutter:'blue',floors:1,extra:'fish'},
 'Herbolario':{skin:'stone',w:26,h:30,tone:'sand',roof:'rose',style:'gable',door:'green',shutter:'green',floors:1,extra:'herbs'},
 'Escuela':{skin:'lime',w:34,h:34,tone:'lime',roof:'clay',style:'hip',door:'wood',shutter:'teal',floors:1,extra:'bell'},
 'Establo de Darío':{skin:'barnred',w:36,h:34,tone:'sand',roof:'sienna',style:'gable',door:'barn',shutter:'teal',floors:1,extra:'hayloft'},
 'Astillero':{skin:'stone',w:38,h:32,tone:'sand',roof:'cool',style:'gable',door:'open',shutter:'blue',floors:1,extra:'hull'},
 'Suministros de Inés':{skin:'blueband',w:32,h:34,tone:'lime',roof:'cool',style:'hip',door:'blue',shutter:'blue',floors:1,extra:'crates',awning:['#3f6d8a','#fff0c2']},
 'Taller de Hugo':{skin:'timber',w:32,h:32,tone:'sand',roof:'sienna',style:'gable',door:'wood',shutter:'teal',floors:1,extra:'barrels'},
 'Taller de costura':{skin:'timber',w:26,h:32,tone:'blush',roof:'rose',style:'lean',door:'wood',shutter:'teal',floors:1,extra:'fabric',awning:['#db8e82','#fff0c2']}
};
function awning(g,x,y,w,cols){
 for(let i=0;i<w;i+=4)box(g,cols[(i/4)%2],x+i,y,Math.min(4,w-i),6);
 box(g,'#593d45',x-1,y-1,w+2,1);
 for(let i=0;i<w;i+=4)box(g,cols[(i/4)%2],x+i+1,y+6,2,2);
}
function regionExtra(g,spec,w,H,s){
 const k=spec.extra;
 if(k==='balcony'){box(g,'#593d45',-w+6,-28,2*w-12,2);for(let x=-w+7;x<w-6;x+=3)box(g,'#593d45',x,-27,1,6);box(g,'#593d45',-w+6,-22,2*w-12,1);box(g,spec.sign,-8,-40,16,6);box(g,'#fff0c2',-6,-38,12,2);}
 else if(k==='trunks'){for(const [x,c] of [[-w+2,'#8a5a3c'],[-w+10,'#4b7599'],[w-12,'#b54041']]){box(g,'#3e2f33',x,-9,9,9);box(g,c,x+1,-8,7,7);box(g,'#d8b45f',x+1,-5,7,1);}}
 else if(k==='oars'){line(g,WOOD[1],-14,-H+6,14,-H+20,2);line(g,WOOD[1],14,-H+6,-14,-H+20,2);box(g,'#4b7599',-17,-H+3,5,5);box(g,'#4b7599',13,-H+3,5,5);box(g,'#c74722',-w+2,-6,10,4);box(g,'#eb8153',-w+3,-6,8,1);}
 else if(k==='lab'){box(g,'#5f4b43',w-10,-H-24,2,16);box(g,'#d8b45f',w-14,-H-24,10,2);box(g,'#9bcec2',-w+5,-H+6,18,10);box(g,'#70a6ac',-w+6,-H+7,16,8);for(let x=-w+7;x<-w+21;x+=4)box(g,'#3e5a69',x,-H+7,1,8);}
 else if(k==='barrels'){for(const x of [-w+2,-w+11,w-11]){box(g,'#5b3b2e',x,-10,9,10);box(g,'#8a5a3c',x+1,-9,7,8);box(g,'#3e2f33',x,-7,9,1);box(g,'#3e2f33',x,-3,9,1);}trellis(g,w-22,-H+2,18,16,s);}
 else if(k==='porch'){box(g,WOOD[0],-w-2,-24,2*w+4,3);box(g,WOOD[3],-w-2,-24,2*w+4,1);for(const x of [-w,-w+16,w-17,w-1])beam(g,x,-21,2,21);}
 else if(k==='crates'){for(const [x,c] of [[-w+2,'#e5b649'],[-w+11,'#b54041'],[w-11,'#a6da19']]){box(g,WOOD[0],x,-8,8,8);box(g,WOOD[2],x+1,-7,6,6);for(let i=0;i<3;i++)box(g,c,x+1+i*2,-9,2,2);}}
 else if(k==='menu'){box(g,'#3e2f33',w-12,-16,10,14);box(g,'#344e3f',w-11,-15,8,10);for(let i=0;i<3;i++)box(g,'#fff0c2',w-10,-13+i*3,6,1);}
 else if(k==='helmet'){box(g,'#8f7262',-5,-H+2,10,10);box(g,'#c38a3d',-4,-H+3,8,8);box(g,'#9bcec2',-2,-H+5,4,4);box(g,'#3e2f33',-5,-H+11,10,2);}
 else if(k==='fish'){for(let x=-w+4;x<w-6;x+=11){box(g,WOOD[0],x,-7,9,7);box(g,'#83aac3',x+1,-8,7,3);box(g,'#c8e0c4',x+2,-8,2,1);}}
 else if(k==='herbs'){for(let x=-w+3;x<w-3;x+=5){box(g,'#5f4b43',x,-H+2,1,3);box(g,(x>>2)%2?'#6b8959':'#9371ab',x-1,-H+5,3,5);}}
 else if(k==='hayloft'){box(g,'#3e2f33',-7,-H+3,14,11);box(g,'#e5b649',-6,-H+8,12,6);box(g,'#f5cd5a',-5,-H+8,4,2);box(g,WOOD[1],-9,-H+2,18,2);}
 else if(k==='hull'){poly(g,'#7a4f36',[[-w+10,-18],[w-10,-18],[w-16,-6],[-w+16,-6]]);box(g,'#b98a61',-w+12,-18,2*w-24,2);box(g,'#c74722',-w+14,-12,2*w-28,2);for(const x of [-w+18,w-20])box(g,WOOD[0],x,-6,2,6);}
 else if(k==='bell'){box(g,'#a1806f',-7,-H-30,14,14);box(g,'#f2e5c7',-5,-H-28,10,10);poly(g,'#c38a3d',[[-3,-H-24],[0,-H-27],[3,-H-24],[4,-H-19],[-4,-H-19]]);box(g,'#2f3b33',w-14,-22,12,9);box(g,'#e6d6b4',w-13,-21,3,1);}
 else if(k==='fabric'){for(const [x,c] of [[-w+3,'#db8e82'],[-w+8,'#4b7599'],[-w+13,'#e5b649']]){box(g,'#3e2f33',x,-20,4,14);box(g,c,x+1,-19,2,12);}}
}
// Acabado del muro: ladrillo de la estación, entramado del lago, sillar de la costa y las ruinas, zócalo azul del puerto.
function skin(g,k,w,H,id){
 if(k==='brick'){
  box(g,'#9c4f3f',-w+1,-H+1,2*w-2,H-2);
  for(let y=-H+1,r=0;y<-1;y+=4,r++)for(let x=-w+1-(r%2)*4;x<w-1;x+=8){const xx=Math.max(x,-w+1),ww=Math.min(x+7,w-1)-xx;if(ww>0){box(g,hash(x+id,y)%5?'#b9634a':'#c9775a',xx,y,ww,3);box(g,'#d98c69',xx,y,Math.min(ww,3),1);}}
 }else if(k==='timber'){
  for(const x of [-w+1,-w+Math.round(w*.66),w-Math.round(w*.66)-3,w-4])box(g,WOOD[1],x,-H+1,3,H-2);
  box(g,WOOD[1],-w+1,-H+1,2*w-2,3);box(g,WOOD[1],-w+1,-Math.round(H*.55),2*w-2,3);
  line(g,WOOD[1],-w+3,-Math.round(H*.55),-w+Math.round(w*.66),-H+4,2);line(g,WOOD[1],w-4,-Math.round(H*.55),w-Math.round(w*.66)-2,-H+4,2);
 }else if(k==='stone'){
  box(g,'#8f8478',-w+1,-H+1,2*w-2,H-2);
  for(let y=-H+1,r=0;y<-1;y+=6,r++)for(let x=-w+1-(r%2)*6;x<w-1;x+=11){const xx=Math.max(x,-w+1),ww=Math.min(x+10,w-1)-xx;if(ww>0){box(g,hash(x,y+id)%4?'#b4a894':'#c7bba3',xx,y,ww,5);box(g,'#d8cdb4',xx,y,ww,1);}}
 }else if(k==='blueband'){
  box(g,'#3f6f99',-w+1,-9,2*w-2,8);box(g,'#5d8fb9',-w+1,-9,2*w-2,2);
  box(g,'#3f6f99',-w+1,-H+1,2*w-2,2);
 }else if(k==='barnred'){
  box(g,'#8f3b30',-w+1,-H+1,2*w-2,H-2);for(let x=-w+2;x<w-1;x+=4){box(g,'#a94a3a',x,-H+1,3,H-2);box(g,'#c25f48',x,-H+1,1,H-2);}
  box(g,'#f2e5c7',-w+1,-H+1,2*w-2,2);box(g,'#f2e5c7',-w+1,-3,2*w-2,2);
 }else if(k==='ochre'){
  box(g,'#7d6a5a',-w+1,-8,2*w-2,7);for(let x=-w+1;x<w-1;x+=7)box(g,'#a39181',x,-8,6,3);
 }
}
function regionFacade(g,spec,s,id){
 // Escala de paseo: una planta mide algo más que una persona (32 px) y la puerta la deja pasar.
 const w=Math.round(spec.w*1.1),H=Math.round(spec.h*1.5);
 for(let i=0;i<5;i++)box(g,i<3?'#3e5b5148':'#53675937',-w-2+i,-i,w*2+6-i*2);
 wall(g,-w,-H,2*w,H,spec.tone,id);
 skin(g,spec.skin,w,H,id);
 roof(g,-w-5,w+5,-H-(spec.style==='flat'?6:spec.style==='lean'?12:18),-H,spec.roof,spec.style,s);
 const rows=spec.floors===2?[-H+8,-34]:[-H+12];
 for(const y of rows)for(const x of [-w+10,w-24])if(!(spec.door==='open'))glass(g,x,y,14,17,spec.shutter,spec.extra==='bell'&&y===rows[0]);
 if(spec.awning)awning(g,-w+3,-36,2*w-6,spec.awning);
 if(spec.door==='open'){box(g,'#53526b',-w+4,-32,2*w-8,32);box(g,'#3e3a45',-w+4,-32,2*w-8,3);for(const x of [-w+3,0,w-5])beam(g,x,-32,3,32);}
 else if(spec.door==='barn'){
  box(g,'#3e2f33',-15,-30,30,30);for(const x of [-14,1]){box(g,WOOD[2],x,-29,13,29);box(g,'#f2e5c7',x,-29,13,2);box(g,'#f2e5c7',x,-2,13,2);line(g,'#f2e5c7',x,-27,x+12,-3,2);line(g,'#f2e5c7',x+12,-27,x,-3,2);}
 }
 else if(spec.door==='arch'){archFrame(g,-13,-34,26,34,'#f5d9ae');woodDoor(g,22,30,'wood');}
 else woodDoor(g,19,31,spec.door);
 regionExtra(g,spec,w,H,s);
 apron(g,Math.max(16,w-6),1);
}
const regionCache=new Map();
/** Casas, tiendas y talleres de las regiones, por su rótulo. */
export function drawRegionHouse(g,x,y,o={},season=o.season){
 const label=Object.keys(REGION_HOUSES).find(l=>o.label===l||o.label?.startsWith(l+' '));
 if(!label)return false;
 const sea=typeof season==='number'?Math.max(0,Math.min(3,season|0)):SEASONS[season]??0,key=label+'/'+sea;
 const bounds=ARCHITECTURE_NATIVE_BOUNDS.region;
 if(!regionCache.has(key)){
  // Se dibuja con el doble de unidades: la puerta mide lo mismo que una persona (32 px nativos).
  const c=bakeNativeStructure(bounds,g=>regionFacade({set fillStyle(v){g.fillStyle=v;},fillRect:(x,y,w,h)=>g.fillRect(x*2,y*2,w*2,h*2)},REGION_HOUSES[label],sea,hash(label.length,label.charCodeAt(2))%97));
  if(!c)return false;regionCache.set(key,c);
 }
 stampNativeStructure(g,regionCache.get(key),bounds,x+16,y+26);
 return true;
}
export const REGION_HOUSE_LABELS=Object.freeze(Object.keys(REGION_HOUSES));
