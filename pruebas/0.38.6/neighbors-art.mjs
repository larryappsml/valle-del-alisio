import {residents,costumeBases} from './valley-life.mjs';
/* Coherent 16×32 body lattice. Costume textures and tools are original texels. */
import {actorFrame,actorBrush,CHARACTER_PIXEL,paintActorExpression,actorFaceMood} from './hero-art.mjs';
const ink='#4c4554', boot=['#57505b','#8c695a'], bright='#ecd19c';
const cast={
 vera:{d:1,skirt:true,skin:['#aa7062','#d9947b','#f4bd96'],hair:['#674651','#885462','#ae7382'],body:['#937357','#c59b72','#efc895'],under:['#506e67','#779384','#a7b291']},
 nil:{d:0,skin:['#aa715e','#d39876','#ecb88b'],hair:['#53595a','#736d63','#a89572'],body:['#4b6967','#698880','#a6bda8'],under:['#445b69','#617e86','#8ca3a4']},
 maia:{d:0,skin:['#926250','#bf8268','#e0a487'],hair:['#514052','#6f4f59','#9f6b6d'],body:['#694e58','#97655c','#bf8767'],under:['#514f65','#736f84','#969399']},
 elio:{d:1,skin:['#986b63','#c48d76','#eeb596'],hair:['#555660','#78747d','#a59ca3'],body:['#594c64','#806b82','#aa8ba1'],under:['#615c74','#837b8a','#a7a097']},
 alba:{d:0,skirt:true,skin:['#916d58','#ca9b77','#e9bf90'],hair:['#686764','#9f9588','#cabcaa'],body:['#825c66','#ac7679','#ce938b'],under:['#45675e','#628d79','#8cad8a']},
 bruna:{d:0,skin:['#936954','#ca9b75','#edc193'],hair:['#594d4b','#825e52','#b18766'],body:['#86714f','#bb996c','#dec396'],under:['#536353','#748571','#a2a984']},
 irene:{d:1,skirt:true,skin:['#97665c','#c78f73','#efbd95'],hair:['#6d5059','#926264','#bc8978'],body:['#926e66','#b98b7d','#dcaa8e'],under:['#495f76','#667e91','#a5aba0']},
 dario:{d:0,skin:['#845c58','#b58b70','#e1ab83'],hair:['#514654','#6b5562','#987e80'],body:['#57644f','#77846c','#a0aa7e'],under:['#625865','#857365','#b09279']},
 simon:{d:0,skin:['#855b52','#bd8566','#e8a47f'],hair:['#4b515d','#656a76','#a19b8b'],body:['#415d74','#557e87','#8daaa0'],under:['#49586c','#687986','#9ea9a3']},
 nora:{d:0,skin:['#945b50','#c98461','#edaa7a'],hair:['#4c373c','#69494b','#a77161'],body:['#355c5a','#568e7c','#a0bc91'],under:['#4f5363','#687382','#9ca19a']},
 mateo:{d:2,skin:['#a76d56','#d69b72','#efbd8d'],hair:['#69616a','#a7a0a0','#ddd0b6'],body:['#5c6346','#929753','#c8bc77'],under:['#71644f','#927e56','#b5a16b']},
 ines:{d:0,skin:['#895760','#bd7775','#e6a18b'],hair:['#373e58','#4d5c76','#8290ae'],body:['#474d72','#64749a','#a5b7c2'],under:['#3b5f67','#617f85','#8aa39e']},
 celia:{d:1,skirt:true,skin:['#81585a','#ba8270','#eab798'],hair:['#574754','#7a6576','#c3b39f'],body:['#34465f','#536c8b','#839dae'],under:['#4b435f','#706381','#a3939e']},
 julian:{d:0,skin:['#8c5c58','#c48570','#edac81'],hair:['#4b3b4e','#705360','#a27a72'],body:['#826457','#b38b70','#e9c197'],under:['#474b60','#687284','#97a29f']},
};
const wave=[0,0,0,-1,-1,0,0,0];
const touch={
  vera:[0,0,1,1,1,0,0,0],nil:[0,-1,-1,0,1,1,0,0],maia:[0,0,-1,0,0,1,0,0],elio:[0,0,0,1,1,0,0,0],
  alba:[0,1,0,1,0,0,0,0],bruna:[0,0,1,1,1,0,0,0],irene:[0,1,1,1,0,0,0,0],dario:[0,0,1,1,0,0,0,0],simon:[0,-1,-1,0,1,1,0,0],
  nora:[0,0,1,1,0,0,-1,0],mateo:[0,0,1,0,-1,-1,0,0],ines:[0,0,-1,-1,0,1,0,0],
  celia:[0,-1,-1,0,0,1,0,0],julian:[0,0,1,1,0,-1,0,0],
};
function costume(p,id,c,side,up,v,d){
 const {b,rows,line}=p,x=side?-1:0;
 if(id==='vera'){
  if(!up){line('#815f54',x-3,v+1,x-2,v+6);line('#815f54',x+3,v+1,x+2,v+6);rows('#a8b08b',x,v+5,[5,6,6,7,7,7,6]);b('#748e79',x+1,v+9,2,2);}
  else{line('#917761',-3,v+2,2,v+7);line('#977968',3,v+2,-2,v+7);rows('#a58865',0,v+5,[5,6,6,5]);}
  b('#8d6653',3,v+8+d,4,3);b('#c8a576',3,v+8+d,4,2);b('#e1c096',4,v+7+d,2);b('#6e926d',6,v+7+d,1,2);
 }else if(id==='nil'){
  for(const z of [v+3,v+5,v+7])b('#acb9a2',x-4,z,8);
  if(!up){rows('#ad6b61',x,v,[5,4,3,2]);b('#d78b75',x-1,v+1,3);}
  else{rows('#998669',x,v+2,[4,6,6,6,5]);b('#776a5d',x-2,v+5,4);}
  line('#ab8667',6,v+8,7,v-6+d);b('#e1b080',7,v-6+d);
  if(!up){line('#a4a996',8,v-6+d,8,v-1);b('#bf7c72',8,v-1);}
 }else if(id==='maia'){
  for(const u of [-4,3]){b('#654c50',x+u,v+1,2,8);b('#b18b67',x+u,v+2,1,4);}
  if(!up){rows('#7f5e54',x,v+4,[5,7,8,8,8,8,7]);rows('#af826a',x-1,v+5,[5,6,7,7,7,6]);b('#daa37a',x-3,v+8,4);}
  else{line('#d6a77a',x-3,v+3,x+3,v+9);line('#a27763',x+3,v+3,x-3,v+9);}
  b('#695253',x-4,v+8,9,2);b('#d7b391',x,v+8);
  line('#ac8266',5,v+8+d,6,v+12+d);b('#708792',4,v+7+d,4,2);b('#b8b8a0',4,v+7+d,2);
 }else if(id==='elio'){
  if(!up){rows('#e3c9ac',x,v+1,[4,5,4,3,2]);b('#6e8d81',x,v+3,1,4);}
  else{b('#a38287',x-3,v+2,7);line('#d1a888',x-3,v+3,x+2,v+8);}
  b('#5d4b62',4,v+7+d,4,5);b('#9e737d',4,v+7+d,3,4);b(bright,4,v+8+d,1,2);b('#c6ae7c',6,v+8+d);
 }else if(id==='alba'){
  rows('#c18b87',x,v,[8,9,8,6,4]);b('#e1a79a',-3,v+2,4);b('#e1a79a',3,v+2);
  if(up)line('#a77e6e',-4,v+4,3,v+9);
  rows('#a46a5a',5,v+7+d,[4,5,4,3]);b('#e4aa80',3,v+7+d,4);b('#cf8d70',4,v+8+d,2,2);
  line('#648675',5,v+7+d,4,v+4+d);line('#a3a879',5,v+6+d,6,v+4+d);b('#dba38f',4,v+3+d);
 }else if(id==='bruna'){
  for(const u of [-3,-1,1,3])b('#a78763',x+u,v+2,1,7);
  b('#dfc391',x-4,v+6,8);b('#c39b72',x-5,v+8,3);
  rows('#8e704f',5,v+6+d,[3,4,5,5,4]);b('#c79763',4,v+8+d,3,2);b('#ecc691',4,v+8+d,2);b('#9f8565',4,v+6+d,3);
 }else if(id==='irene'){
  if(!up){rows('#d4be9e',x,v+3,[4,5,5,6,7,7,7,6]);b('#efdab6',x-2,v+5,4,3);b('#ba9c90',x+1,v+8,2,2);}
  else{line('#d0b89d',-3,v+2,3,v+8);line('#d4bda1',3,v+2,-3,v+8);}
  rows('#a76d56',5,v+7+d,[4,6,6,5]);b('#dba676',3,v+8+d,5,2);b('#efd39c',4,v+7+d,2);b('#edc38b',6,v+8+d);
 }else if(id==='dario'){
  for(const u of [-4,3]){b('#b58d6c',x+u,v+1,2,8);b('#cca779',x+u,v+1,1,4);}
  if(!up){rows('#856b5e',x,v+5,[5,7,8,8,8,7]);b('#b28e6f',x-3,v+7,6,3);b('#d9b68a',x-3,v+7,4);}
  else{line('#a98465',-4,v+2,4,v+9);line('#bd996e',4,v+2,-4,v+9);}
  b('#6f7781',5,v+6+d,1,6);b('#c1bbab',5,v+7+d,1,3);b('#b99173',5,v+10+d,3,2);
 }else if(id==='nora'){
  if(!up){rows('#715446',x,v+3,[4,6,6,7,7,7,6]);b('#b1815f',x-3,v+4,6,5);b('#d5a171',x-3,v+4,5);b('#e1b481',x+1,v+6,2);b('#6e5754',x-4,v+9,8);}
  else{line('#d4a778',-4,v+1,3,v+8);line('#b68663',3,v+1,-3,v+8);}
  b('#9cb190',x-6,v+5,2);b('#a9bf9f',x+4,v+5,2);
  line('#6c514b',5,v+6-d,5,v+13-d);b('#c99366',5,v+7-d,1,6);b('#76564a',3,v+5-d,5,3);b('#bf9a6e',3,v+5-d,4);b('#876751',7,v+5-d,1,2);
 }else if(id==='mateo'){
  if(!up){rows('#c8b78d',x,v+1,[4,5,5,4,3,3,3,2]);b('#cab57b',x-4,v+6,2,2);b('#787a49',x+3,v+5,1,4);}
  else{line('#b0a16c',-4,v+1,3,v+7);b('#c6bc83',-4,v+2,3);}
  line('#86604b',x-3,v+3,x+4,v+9);rows('#98614f',x+3,v+7+d,[4,6,6,5,4]);b('#d2965d',x+1,v+8+d,5,2);b('#efbb73',x+1,v+7+d,4);b('#e0b367',x+3,v+10+d,2);b('#a5794d',x-2,v+6);
 }else if(id==='ines'){
  rows('#aeb6a7',x,v,[5,6,4,3,2,1]);if(up){rows('#546e90',x,v+1,[6,7,6,5]);b('#95aeb8',x-3,v+2,2);}
  line('#568778',x-3,v+3,x+4,v+10);b('#b7c3a0',x,v+5);b('#9ab7aa',x-2,v+8,1,2);b('#a8b7b2',x+1,v+10,1,2);
  b('#4a5368',4,v+6+d,4,6);b('#7e9e9a',4,v+6+d,3,5);b('#e0cba3',6,v+7+d,1,4);b('#b3c2a8',4,v+7+d,2);b('#dfa981',5,v+11+d,1);
 }else if(id==='celia'){
  if(!up){
   rows('#c5a899',x,v,[5,6,5,4,3,2,1]);b('#e4c3a0',x-3,v+1,2);b('#d6b598',x+2,v+1,2);
   line('#324c67',x-4,v+2,x-3,v+9);line('#88a4b1',x+3,v+3,x+2,v+10);
   b('#e5b97c',x+2,v+4,3);b('#edce8f',x+3,v+3,1,3);b('#87666a',x+3,v+4);
  }else{b('#657c96',x-3,v+2,7);line('#708ba2',x-2,v+3,x-1,v+10);}
  b('#b5a291',x-6,v+5,2);b('#cdb199',x+4,v+5,2);
  b('#4f485f',4,v+6+d,4,5);b('#877489',4,v+6+d,3,4);b('#c4a99b',4,v+7+d,2);b('#d8ad76',5,v+8+d);
 }else if(id==='julian'){
  if(!up){
   line('#61566c',x-3,v+1,x-2,v+4);line('#61566c',x+3,v+1,x+2,v+4);
   rows('#51485e',x,v+3,[6,7,8,8,8,8,7,7]);b('#777684',x-3,v+4,6,5);b('#989691',x-3,v+4,5);
   b('#48586b',x-2,v+7,2,2);b('#556175',x+1,v+8,2);b('#48586b',x+2,v+6);
  }else{line('#70616f',-4,v+1,3,v+8);line('#584b60',4,v+1,-3,v+9);}
  b('#ead1a0',4,v+5-d,4,2);b('#bda98f',4,v+7-d,3,4);b('#dfc7a2',5,v+7-d,2,4);b('#696279',5,v+6-d,2);
 }else{
  b('#94b2aa',x-4,v+3,8);b('#afc0a9',x-4,v+3,4);b('#cea876',x-1,v+5,2);b('#aa8e6e',x,v+6,1,4);
  rows('#826a5b',5,v+6+d,[4,5,6,5,4]);rows('#c1a47d',5,v+6+d,[3,5,5,4,3]);b('#806d5d',5,v+8+d,2);b('#d5b68b',4,v+8+d);line('#b9a07b',6,v+10+d,7,v+12+d);
 }
}
function head(p,id,c,y,side,up,blink,mood){
 const {b,rows,line}=p,q=side?1:0;
 rows(c.hair[0],q,y+2,[6,8,9,10,10,10,10,9,8,7,6]);
 if(!up){
   rows(c.skin[0],q,y+4,[6,8,9,9,9,8,7,6]);
   rows(c.skin[1],q-1,y+4,[5,7,8,8,8,7,6,5]);
   b(c.skin[2],q-3,y+5,5,2);b(c.skin[2],q-3,y+7,2);b(c.skin[1],q-2,y+11,5,2);b(c.skin[2],q-2,y+11,4);
   if(side){b(c.skin[1],q+4,y+7,1,3);b(c.skin[0],q-3,y+8,1,2);b(c.skin[2],q-3,y+8);}
   else {b(c.skin[1],q-4,y+8,1,2);b(c.skin[2],q-4,y+8);b(c.skin[1],q+4,y+8,1,2);}
 }else{
   rows(c.hair[1],q,y+3,[6,8,9,9,9,8,8,7,5]);line(c.hair[2],q-3,y+5,q,y+6);b(c.hair[0],q-3,y+10,6);b(c.skin[0],q-2,y+12,4);
 }
 if(id==='vera'){
  rows(c.hair[0],q,y,[5,7,9,10,10,10,9]);rows(c.hair[1],q-1,y+1,[6,8,8,8,6]);b(c.hair[2],q-4,y+2,4);
  b(c.hair[1],q-5,y+5,2,5);b(c.hair[0],q+4,y+6,2,5);b('#ad8c73',q-5,y+4,1,2);b('#e7a796',q-5,y+3,2);
 }else if(id==='nil'){
  rows('#576962',q,y-1,[3,6,8,9,10,10,11,12]);rows('#7f9079',q-1,y,[5,7,8,9,9]);b('#a4a482',q-3,y+1,4);b('#c3b48e',q-5,y+4,10);b('#60746a',q-6,y+5,12);if(!up)b(c.hair[1],q-3,y+10,6);
 }else if(id==='maia'){
  rows(c.hair[0],q,y-1,[4,6,8,10,10,10]);rows(c.hair[1],q-1,y,[4,7,8,8,8]);b(c.hair[2],q-3,y+2,4);
  b('#ae866c',q-5,y+4,10);if(!up)for(const u of side?[1]:[-4,1]){b('#605455',q+u,y+3,3,3);b('#a8afa1',q+u,y+3,2,2);b('#d6b98b',q+u,y+3);}
  b(c.hair[0],q-5,y+6,2,5);b(c.hair[2],q-5,y+8);b('#d1a276',q-4,y+10);if(!side){b(c.hair[0],q+4,y+6,2,5);b(c.hair[2],q+5,y+8);}
 }else if(id==='elio'){
  rows(c.hair[0],q,y,[4,7,9,10,10,10,9]);rows(c.hair[1],q-1,y+1,[6,8,9,9,7]);b(c.hair[2],q-4,y+2,2);b(c.hair[2],q+1,y+1,2);

 }else if(id==='alba'){
  rows(c.hair[0],q-1,y-2,[3,5,5,6,8,10,10,10,9]);rows(c.hair[1],q-2,y-1,[4,4,5,7,8,8,7]);
  b(c.hair[2],q-4,y,3);b(c.hair[2],q-3,y+3,4);b(c.hair[1],q-5,y+6,2,4);if(!up)b('#db9b83',q-4,y+9);
 }else if(id==='bruna'){
  rows('#997b5d',q,y-2,[4,6,8,10,11,11,12,12]);rows('#c8a676',q-1,y-1,[5,7,9,10,10]);b('#ead2a4',q-4,y,5);b('#6b7868',q-6,y+3,12);b('#e6cca2',q-5,y+4,11);
  if(!up){for(const u of [-4,-2,0,2,4])b('#bbad90',q+u,y+5);b('#c3af93',q-4,y+10);b('#c3af93',q+4,y+10);}
 }else if(id==='irene'){
  rows('#a59085',q,y-2,[4,6,9,11,11,11,11,10]);rows('#decbac',q-1,y-1,[5,8,10,10,9,8]);b('#f5dfb9',q-4,y,6);b('#b6847c',q-5,y+4,10);b(c.hair[1],q-5,y+6,2,4);
 }else if(id==='dario'){
  rows(c.hair[0],q,y-1,[4,6,9,10,11,10,9]);rows(c.hair[1],q-1,y,[5,7,9,9,8,7]);b(c.hair[2],q-3,y+1,4);b(c.hair[2],q-2,y+2,2);
  if(!up){rows(c.hair[0],q+(side?2:0),y+9,[side?5:7,side?5:8,side?4:6]);b(c.hair[1],q-1,y+10,4);}
 }else if(id==='nora'){
  rows(c.hair[0],q,y+1,[6,8,9,10,10,10,9]);b(c.hair[1],q-5,y+5,2,5);b(c.hair[1],q+4,y+6,1,4);b('#dfa866',q-4,y+10);
  rows('#774951',q,y,[5,7,9,10,10,9]);rows('#af6058',q-1,y+1,[6,8,9,8]);b('#de8d71',q-3,y+1,4);b('#f0b185',q-3,y+2,2);b('#8d5555',q-4,y+4,7);
  const a=up?q+3:q-5;b('#774951',a,y+1,3,3);b('#d68872',a,y+1,2);b('#bb6b62',a-1,y,2,2);b('#ecab89',a,y+2);
 }else if(id==='mateo'){
  if(!up){rows(c.skin[0],q,y,[4,6,8,9,10,9,9]);rows(c.skin[1],q-1,y+1,[5,7,8,8,8]);b(c.skin[2],q-3,y+2,5,2);b('#dea57d',q-3,y+4,4);}
  else{rows(c.skin[0],q,y,[4,6,8,8,8,8]);rows(c.skin[1],q-1,y+1,[5,6,7,7]);b(c.skin[2],q-3,y+2,5);b(c.hair[1],q-4,y+7,8,3);b(c.hair[2],q-3,y+8,3);}
  b(c.hair[0],q-5,y+4,2,6);b(c.hair[1],q-5,y+5,2,4);b(c.hair[2],q-4,y+5,1,3);b(c.hair[1],q+4,y+4,2,5);b(c.hair[2],q+4,y+6,1,2);
  if(!up){b(c.hair[1],q-2,y+5,2);b(c.hair[2],q+2,y+5,2);b(c.hair[0],q-2,y+10,5);b(c.hair[2],q-2,y+10,2);b(c.hair[1],q+1,y+10,2);}
 }else if(id==='ines'){
  rows(c.hair[0],q,y,[5,7,9,10,10,11,11]);rows(c.hair[1],q-1,y+1,[6,8,9,9,8]);b(c.hair[2],q-3,y+2,4);b(c.hair[2],q-4,y+3,2);
  b(c.hair[0],q-5,y+5,2,8);b(c.hair[1],q-5,y+6,1,5);if(!side||up){b(c.hair[0],q+4,y+5,2,8);b(c.hair[1],q+4,y+7,1,4);}
  if(!up){b('#a7d0bc',q-5,y+4,3);b('#7baea6',q-4,y+3,2);b('#e5d7a5',q-4,y+4);}
 }else if(id==='celia'){
  rows(c.hair[0],q,y,[5,8,10,11,11,11,10]);rows(c.hair[1],q-1,y+1,[6,8,9,9,8]);
  line(c.hair[2],q-4,y+4,q-2,y+2);b(c.hair[2],q-2,y+1,3);b('#e5cdb2',q-2,y+1);
  rows('#9f8b91',q+2,y+1,[3,4,4,3]);b('#d4b8a5',q+1,y+2,2);b(c.hair[0],q-5,y+5,2,4);b('#ccb4a4',q-5,y+5,1,3);
  if(up){rows(c.hair[0],q+2,y+8,[4,5,5,4]);b(c.hair[1],q+1,y+9,4,2);b('#baa19a',q+1,y+9,3);b('#8f7f84',q+3,y+10,1,2);}
  else{b(c.hair[0],q+4,y+6,1,4);b('#ddb078',q-4,y+9);}
 }else if(id==='julian'){
  rows('#654857',q,y,[5,8,9,11,11,11]);rows('#93626b',q-1,y+1,[7,9,9,8]);b('#c08978',q-3,y+1,4);b('#ad7980',q-4,y+3,8);
  if(!up){b('#5b485d',q-5,y+4,11);b('#5b485d',q+(side?2:0),y+5,side?5:6);b('#98727a',q-3,y+4,7);}
  else b('#7b596c',q-3,y+4,7);
  b(c.hair[1],q-5,y+6,2,4);b(c.hair[1],q+4,y+6,1,4);
 }else{
  rows('#795565',q,y-2,[4,6,8,10,11,11,11]);rows('#a97062',q-1,y-1,[5,7,9,10,10]);b('#cc9678',q-3,y,4);b('#6c5665',q-5,y+4,11);b('#c2886f',q-5,y+3,6);
  if(!up){b(c.hair[1],q-3,y+10,6);b(c.hair[2],q-3,y+10,2);}
 }
 if(!up){
   const f={x:q,y:y+7,side,blink,mood,skin:c.skin};
   if(id==='celia'||id==='julian')cityFace(p,id,f);
   else if(id==='nora'||id==='mateo'||id==='ines')ruralFace(p,id,f);
   else paintActorExpression(p,id,f);
 }
}
function cityFace(p,id,{x,y,side,blink,mood,skin}){
 const {b}=p,[deep,mid,lit]=skin,m=mood||(id==='celia'?'warm':'smile'),curator=id==='celia';
 const ink=curator?'#45475d':'#4c4055',brow=curator?'#78646e':'#654654',lip=curator?'#995f68':'#a35e62';
 for(const a of side?[2]:curator?[-2,2]:[-2,1]){
  const sign=Math.sign(a);
  b(brow,x+a,y-2+(m==='focus'&&a<0?1:0));
  if(curator||m==='curious')b(brow,x+a-sign,y-1);
  if(blink||m==='yawn'){b(ink,x+a,y+1);b(brow,x+a+sign,y);}
  else{
   b(lit,x+a+sign,y);b(ink,x+a,y,1,curator&&m!=='curious'?1:2);
   if(curator)b(mid,x+a+sign,y+1);
  }
 }
 b(lit,x+(side?4:0),y+1);b(deep,x+(side?4:0),y+2);
 if(curator){b('#9d6d70',x+(side?1:-3),y+2);if(!side)b('#a77978',x+3,y+2);b(mid,x-2,y+3);}
 else{b('#df947c',x+(side?1:-3),y+2);if(!side)b('#b97e71',x+3,y+2);}
 const u=x+(side?2:-1);
 if(m==='smile'){b(lip,u,y+4,3);b(lit,u+1,y+4);b(lip,u+2,y+3);}
 else if(m==='curious'||m==='yawn')b(lip,u+1,y+3,1,2);
 else if(m==='concern'){b(lip,u+1,y+3,2);b(lip,u,y+4);}
 else{b(lip,u,y+4,2);b(mid,u+2,y+4);}
}
function ruralFace(p,id,{x,y,side,blink,mood,skin}){
 const {b}=p,[deep,mid,lit]=skin,m=mood||({nora:'focus',mateo:'smile',ines:'warm'})[id];
 const ink=id==='ines'?'#3f475e':id==='mateo'?'#614858':'#443e4c';
 const lip=id==='ines'?'#96596a':id==='mateo'?'#9e635b':'#9b5654';
 const brow=id==='mateo'?'#b49991':id==='ines'?'#57627b':'#754e4c';
 for(const a of side?[2]:id==='ines'?[-2,1]:[-2,2]){
  const outer=Math.sign(a)||1;
  b(brow,x+a,y-2+(m==='focus'&&a<0?1:0));
  if(id==='nora'||m==='concern')b(brow,x+a-outer,y-1);
  if(blink||m==='yawn'||m==='smile'&&id==='mateo'){
   b(ink,x+a,y+1);b(ink,x+a-outer,y);
  }else{
   b(lit,x+a+outer,y);b(ink,x+a,y,1,id==='ines'||m==='curious'?2:1);
   if(m==='focus'&&id==='nora')b(ink,x+a-outer,y);
  }
 }
 b(lit,x+(side?4:0),y+1);b(deep,x+(side?4:0),y+2);
 if(id==='mateo'){b('#d78b73',x+(side?1:-3),y+2,2);if(!side)b('#d78b73',x+2,y+2,2);}
 if(id==='ines'){b('#bc7679',x+(side?0:-3),y+2);if(!side)b('#bc7679',x+3,y+2);}
 if(id==='nora'){b('#d7916d',x+(side?1:-3),y+2);b('#b17156',x+(side?2:3),y+2);}
 const u=x+(side?2:-1);
 if(m==='curious'||m==='yawn'){b(lip,u+1,y+3,1,2);if(id==='mateo')b(lit,u,y+3);}
 else if(m==='smile'){b(lip,u,y+4,3);b(lit,u+1,y+4);b(lip,u+2,y+3);}
 else if(m==='concern'){b(lip,u+1,y+3,2);b(lip,u,y+4);}
 else{b(lip,u,y+4,id==='ines'?1:2);b(mid,u+2,y+4);}
}
function person(p,id,dir,n,mood=''){
 const c=cast[id];
 id=tailoring[id]||id;
 const y0=c.d,dy=wave[n],side=dir==='right'||dir==='left',up=dir==='up',x=side?-1:0;
 const waist=-20+y0+dy,dyH=-31+y0+dy+(['alba','bruna','irene','simon'].includes(id)?2:['nil','maia','dario'].includes(id)?1:0);
 const {b,rows,line}=p;
 for(const u of side?[-2,2]:[-3,2]){
   if(!c.skirt){b(c.under[0],u-1,-11,4,10);b(c.under[1],u,-10,2,8);b(c.under[2],u,-7,1,3);}
   b(boot[0],u-1,-2,4,2);b(boot[1],u,-2,2);
 }
 if(c.skirt){
   rows(c.under[0],x,-13,[7,8,8,9,9,10,10,11,11,12,12]);rows(c.under[1],x-1,-13,[6,7,7,8,8,9,9,10,10,11]);line(c.under[2],x-2,-10,x-3,-4);b(c.under[2],x,-4,4);
 }
 const w=['maia','alba','bruna','dario','simon','mateo'].includes(id)?11:id==='ines'?9:10;
 rows(c.body[0],x,waist,[6,8,w,w,w,w,w-1,w-1,w-1,w-1,w-2,w-2]);rows(c.body[1],x-1,waist+1,[6,8,w-2,w-2,w-2,w-2,w-3,w-3,w-3,w-3]);b(c.body[2],x-4,waist+3,3,2);b(c.body[2],x-3,waist+5,1,2);
 const wrist=touch[id][n];
 line(c.body[0],x-4,waist+2,x-6,waist+6,2);line(c.body[1],x-4,waist+3,x-6,waist+6);line(c.skin[0],x-6,waist+7,x-6,waist+9+wrist,2);b(c.skin[1],x-6,waist+8+wrist);
 line(c.body[0],x+4,waist+2,x+5,waist+5,2);line(c.body[1],x+4,waist+3,x+5,waist+5);line(c.skin[0],x+5,waist+6,x+5,waist+9-wrist,2);b(c.skin[2],x+5,waist+8-wrist);
 costume(p,id,c,side,up,waist,wrist);head(p,id,c,dyH,side,up,n===7,mood||(!up&&n===3&&['vera','alba','irene','nil','mateo'].includes(id)?'smile':!up&&n===5&&['bruna','elio','ines'].includes(id)?'curious':''));
}
const tailoring={};
const models=Object.keys(cast);
for(const {id,index} of residents){
 if(cast[id])continue;
 const base=costumeBases[index];
 tailoring[id]=base;
 cast[id]={...cast[base],body:cast[models[(index*3+1)%models.length]].body,
  hair:cast[models[(index*5+Math.floor(index/7))%models.length]].hair,
  under:cast[models[(index+3)%models.length]].under};
}
const clip=new Map();
export function paintNeighbor(g,name,x,y,dir,frame,mood=''){
 if(!Object.hasOwn(cast,name))return false;
 person(actorBrush(g,x,y,CHARACTER_PIXEL,dir==='left'),name,dir,frame,actorFaceMood(mood));
 return true;
}
export function drawNeighbor(g,x,y,o={}){
 const name=o.style;if(!Object.hasOwn(cast,name))return false;
 const dir=['down','up','left','right'].includes(o.dir)?o.dir:'down';
 const frame=Number.isFinite(o.time)&&o.time>0?Math.floor(o.time/250)%8:0;
 const mood=actorFaceMood(o.mood);
 return actorFrame(clip,g,name+'/'+dir+'/'+frame+(mood?'/'+mood:''),x,y,dir==='left',p=>person(p,name,dir,frame,mood));
}
