import {drawProductionCrop} from './production-crops.mjs';
// Original 16 × 16 pixel crop frames. One sprite occupies exactly one cell.
// Logical 32-unit world coordinates are unchanged; no fractional sample sizes.
export const cropArtIds=Object.freeze(['turnip','radish','berry','wild','bean','snowpea','wheat','corn','melon','pumpkin','frost','beet','eggplant','potato']);
const cache=new Map(), soilCache=new Map();
const greens={
 turnip:['#244a49','#326a52','#4b8c56','#79a85c','#b2ca75'],
 radish:['#264e52','#346d65','#538d73','#7bb38b','#b2ca97'],
 berry:['#273f4e','#315b50','#498158','#73a057','#a9bd73'],
 wild:['#334b3c','#4f7150','#739650','#a1b364','#d0ca7f'],
 bean:['#2c4c49','#3c6b4c','#5a8b51','#86ad58','#bdd376'],
 snowpea:['#254c52','#3b6d6a','#548b7a','#7fada0','#b2ceaa'],
 wheat:['#374d3c','#59704a','#7d9255','#a5b266','#c4c487'],
 corn:['#2a4d3e','#44734b','#61964c','#87af57','#b7cb69'],
 melon:['#2f594d','#497b53','#679653','#97b260','#c4ca82'],
 pumpkin:['#39483d','#5f6c45','#888a4c','#a8a557','#d6c778'],
 frost:['#3d4d69','#5b6d8b','#7b91a2','#a5b2bf','#d3cdd5'],
 beet:['#324a45','#497459','#639365','#94b479','#c1cc90'],
 eggplant:['#3f4b51','#596d5e','#758c62','#9ca66f','#bec184'],
 potato:['#3b513e','#527345','#71965a','#98b067','#bdcb87']
};
const produce={
 turnip:['#956260','#c79977','#e8c190','#f7deaa','#fff2c7'],
 radish:['#843857','#b4596b','#d77c87','#e9a29d','#f6c7ae'],
 berry:['#792b4b','#b8375c','#d94d66','#f47c87','#ffbfb0'],
 wild:['#733e4f','#ad4552','#d86157','#ee8768','#fbd1aa'],
 beet:['#62314d','#873950','#a94759','#c76569','#e99583'],
 eggplant:['#493362','#704786','#9e67ac','#c68cbd','#e4b3ce'],
 potato:['#785745','#ab794d','#c89662','#deb279','#f3d299'],
 melon:['#346254','#52866b','#81aa76','#adbd7c','#dbd691'],
 pumpkin:['#8e4845','#c85e3c','#e98543','#f8ad56','#ffda78'],
 frost:['#525777','#7e7c9a','#a4a4b8','#d0bac7','#ecd4d5'],
 wheat:['#82704c','#a78a4f','#c8a05a','#e7bf73','#f9dda0'],
 corn:['#856b42','#b69046','#d5a74d','#ecc367','#f9df92'],
 bean:['#335a40','#528145','#7bab50','#a9cd62','#dee088'],
 snowpea:['#315951','#42806c','#64a28a','#96c09c','#bfe0ac']
};
function mix(a,b,c=0){
 let n=Math.imul(a|0,1597334677)^Math.imul(b|0,3812015801)^Math.imul(c|0,1013904223);
 return ((Math.imul(n^(n>>>16),2246822519)>>>0)%65536)/65536;
}
function pen(g){return {b:(c,x,y,w=1,h=1)=>{g.fillStyle=c;g.fillRect(x,y,w,h);}};}
// Cada línea es un trazo original de la rejilla, sin reducción ni remuestreo.
// Un punto desplaza el trazo o deja aire. El borde irregular no sale de la casilla.
const pixels={
 turnip:[
   '...c/ab.cbc/bcd.ba/.bcba/..b',
   '..dc.b/bcd.cda/abdcddcb/.abdcb/..bca/..bb',
   '..cd...bc/aacdd.cbca/abcdcbcdcb/.bcadaccb/..bbccbb/..1221/.123321/.234432/..1221/..1',
   '...cd..d./.acdd.abca/abcdc.cbdbca/.bbcdabcdcba/..adcbcdcbb/..abbccbab/...11221/..12333221/.1234433321/.2344433321/..23433321/...12221/....11/....1',
 ],
 radish:[
   '..d.c/.c.db/a.bca/.bcba/..a',
   '...b.c.../.cd.c..cd/bbabcc.dba/.acdabdba/...bca/...ba',
   '....d.c...../.cc..bca..b/cdad.bcb.cc/.bbccccdcba/..bcdcaca/..ab2ba/...12221/..1233321/...23421/....21/....1',
   '.....ac.../...c.bca.c./.bcd.ca.cda../acbacdbcbcbc/..adccadcdcba/...bcabbacb/..bca22ba/...112221/...1233321/...1234321/....23421/....3421/.....21/.....1',
 ],
 berry:[
   'c..d/ab.cda/.bcdc/..ba/..a',
   '...cd.../.dccba..c/a.bcb.cddb/.ccacddcc/..cbcaba/..aba/..ba',
   '.....d..c../.cbc.cda.bca/acdb.ccbbccda/.bcaabccdcb/..bcdcpfc/....baaac/..fpabacba/...aaabcb/.....aba/.....aa',
   '.....cd...c.../.d.cddccb.ccd../bcdcbbddcbcdcb/.bcdcp3cdcdaa/..bc323accf../...213aab321/..321dcc23421/.2342cbc231/..221a22321/..bcd32421/...bcc231/...bcba/....aa',
 ],
 wild:[
   '..c.d/a.dbb/.bcbc/..ba',
   '...c..c./.bcbb.cdba/abdcbcbdcb/.abcbccbb/..bcaba/...aa',
   '...c.b....../.bcba.d...c/bcdcb.ccb.bca/.bcabpfaccdc/..bcfpfcaba/..bccfba..b/.fpbaab.cd../..ababcaba/...cba',
   '....d.....c../.bcd.c.cbccb/bcdc.ccacdbca/.bcabbcbdccc/..bcdaccdcba/.132baccb2331/12332ab312321/.134a23b1342./..21.1342321/..bcb123aba/...bc11ca/....baa',
 ],
 bean:[
   '..dc/..cb/bdcbb/.abca/..ba/..a',
   '.....d....../..dc.ba...c/bcda.Wa.bcdb/.bcbcWccdc/..accaacb/....bWc./.bcbaW.../..cbcW/...baW/....aW',
   '......c....../...c.cWc.ca/.dcdadWcabb/bcdab.Wcdbcc/.bca.pfW.ca/...c.dWba/...cdbWb/.bcab.Wc.c../.cccbaWcdb./..bcdcWcbc/....aaWc/.....aW',
   '......c....../...c.cWc.c.../.dcdadWcadcb/bcdab.Wcdbcc/.bca.cdW.caa/...3.dWbc/...34aWbac/..bc3aWcab../.cccbaWb3c./..bcdcWa342/..234aWa2322/...232Wc.21/....11Wb/.....aW',
 ],
 snowpea:[
   'd...c/bd.cba/.bccc/..ba',
   '.w....w./.w.cd.w./.wcdb.w./abwcbccWa/.wwcacw/.wabcbW/.wbbbaw/.w.a.ba/.w....w',
   '.w.......w./.W.c..cd.W./.Wccbdca.w./.WccbcbfpW./aabbccafpWa/.wcccaacca/.WcccaaabW./.W.bcb..cW./.W.cabcc.W./.W..bca..W./.w.......w.',
   '.w.........w./.W.cd..c...W./.Wcbcbcdba.W./.Wcdbcbccb.W./aaccabaccccWa/.Wc31abba34W./.W342cab343W./.W234abcc32W./.Wc32a..c21W./.Wb2123ccbaW./.W..234cdbaW./.W.cc23dcb.W./.W..b11ba..W./.w.........w.',
 ],
 wheat:[
   '.c..d/.bb.cd/.cbbcb/..ab',
   'c....d.dc/c.d..c.b./.bb.ac.cb/.dbab.bca/..bbccba/...aaa',
   '.c.cd.d.cd/.bcdbcdbc./ccbdacbbdbc/dbcabcdbcba/.bcbbcabc/..cbabbca/..aabacaa/...aba',
   '.....43....../....344..4.../.4..444.344../344.342.434../434.242.342../342.232.231../232.131.131c./121.131.131ca/.1b.121.12cb./..1b.1b.1cb../...1b1b1bb.../...aabaa/...baaa/....a',
 ],
 corn:[
   '....c/.c.dc/b...cb/.bdabb/..bcba/....a',
   '...c..d..../...d.c....c/.c.c.c.c.dd/bdacaabbcba/.bcbbcbcbba/..abbcbbca/....abba/.....a',
   '..c..3..c..../.c..c..3.c../bc...c.c33cd/.c.bcbcb323b/..c33cbcb21c/...323bbacb/.cdc22bc.ba/cba.cbabbba/..bbbcccba/...abbaa/....aba',
   '...3.c..3...../..43c..43...../.c.cb.333..c../.c.bc.432abc../dc.33c432caaa./bcb432bc21aca./.ca432cabccaaa/..c321abcabba./...2acbbabaca./.cccabcabacab./caba.cbabaca../..bbcacabba.../...cabba/....baa',
 ],
 melon:[
   '...c/..dab/bcdcb/.bcaa/..a',
   '...d..c....../.dcda.dbb.../cdcdacbccb./.bcacbbdcbb/..cbbabcca/...a.aa',
   '....c.b.c.../.bcd.cabcb./abdcbabcdbba/.bbcaf4cdbba/..ccf454aba./..3bc4debc../..2343aa..../...131',
   '.....c..c...../..cdcc.cba..c/.bcdcdabcbcda/abcddcdcbcbba/.bccacc33cba/..bca23121ba/..123432321./.12354323221/123533232321/123433232321/.1332332321./..12212211',
 ],
 pumpkin:[
   '.d.c/.c.cdb/bdcbb/.bbac/..aa',
   '...db..c.../.dcd.c.dbb./bcddcaccdcba/.bccbdcdbca/..abbcbaa/....a',
   '......d....../..bdc.a..cd../.cdcdc.cdcba/bcdcbcddcdca/.bcaacf43bba/..bca3443c../..cd2443ba/..bc232ca/...a11aa',
   '.....d....c../..cdd.c.acba./.cdcdc.ccddca/bcdbdcadbbdca/.bcaabacbabac/...a3213ba/..133443311./.13445434331/1344454343331/1344433433221/.13434333221/..12212211',
 ],
 frost:[
   '..d.c/.c.cba/..bba/..a',
   '..d..c.../.cdd.ccb./.bcddcdaa/aaabccbaa/.abcbaa/...aa',
   '...c..d...../.cdd.cbcd.../bcdcbcdbdca./.bccd433cca./..bc33433b../.cba3223bba./..abc112aba./....bba',
   '......c....../....cddca..c./..cdcb44ca.cda/.abdc45543cdcb/bcdca544433ba/.bcc4444332cb/..b4334332cb./.cc343332abc./bcdb23321bccb/.abc11221bcaa/..bcbbcbacb/...abaa',
 ],
 beet:[
   '...c/..dab/.c2ba/.b2a/..a',
   '...cd....c./.dcda..cdb./bcdcb2cdbca/.bcd2ccbdca/..2bc2baa/...a2/...ba',
   '......d...../.dcd.cc...../acddb2cadbc../.cccbc32cdbaa/..b2adbc34cba/...b32a43ba../...12321/..123322/...12321/...21',
   '.....cd....../.dcd.cd..d.../acddcacd.cdca/.ccdac32dcdba/..32adbc3ccba/...b33db32b../....23323/...b121ba/..1123221/.123333221/12343333221/.133333221/..122221/...11',
 ],
 eggplant:[
   '...d.c./a.cdcb./.badba/..cba/...a',
   '......c.../.cd..dc.c./bcdcb.ccdb./.bccaccbcca/..cbfbaa/..cabb/....a',
   '......cd....../.....dcbc..c./.c..bcdca.dcb/bcdbcdbcacdb../.bccabcccdbaa/..bba.pfcba../..f23b23ba/..a23baa/...bab/....a',
   '.......c......./..c...cdb..d../.cdba.bcdc.cdc/bcdcbcddbccbca/.bccacaabccbba/...bca433ba/..3424322ca/.134223211ba/.13421122abb/.1221cba1231/..21..b12321/....cba12321/.....ab111/......a',
 ],
 potato:[
   '...d.c./..c.cd./dc.cbc./.babcba/..a',
   '...d..c.../.dccbccdba/bcdcbcdccba/.abcccba/.bcaaba/...aa',
   '...d...c....../.cdd..cdb..d./bcdcabcdbc.dca/.bcaabccabcdb/..fcaabbbcdb./.cdcbcbabbab./..babbcba/...bba/....a',
   '.....cd...d..../.cdc.ccd.c..d./bcdcacdbc..cda/.bcfabcdbccdb./....bacaabcb../.bcdaccbaccc../bcddabbabcaba./.cba.abba112./..a11212b23321/.1233431234331/.234433234331./..1231232321/....123321/.....1112',
 ],
};
const plantWood={w:'#634b43',W:'#b69065',p:'#d081a8',f:'#f9dab3'};
const nativeFrames=new Map();
for(const [id,stages] of Object.entries(pixels)){
 const ink={...plantWood};
 greens[id].forEach((value,i)=>{ink['abcde'[i]]=value;});
 produce[id].forEach((value,i)=>{ink['12345'[i]]=value;});
 nativeFrames.set(id,Object.freeze(stages.map(pattern=>{
  const rows=pattern.replace(/\s/g,'').split('/'),matrix=new Array(256).fill(null),top=14-rows.length;
  if(top<0||rows.some(row=>row.length>16))throw new Error('Dibujo de cultivo fuera de 16×16: '+id);
  rows.forEach((row,j)=>{
   const left=Math.floor((16-row.length)/2);
   for(let i=0;i<row.length;i++){
    const c=row[i];if(c==='.')continue;
    if(!ink[c])throw new Error('Píxel de cultivo sin color: '+id+'/'+c);
    matrix[(top+j)*16+left+i]=ink[c];
   }
  });
  const r=rows.length<6?3:rows.length<9?4:5;
  for(let x=8-r;x<=8+r;x++)matrix[14*16+x]='#392f3f5e';
  return Object.freeze(matrix);
 })));
}
function brush(frame,g,x,y,scale){
 for(let j=0;j<16;j++)for(let i=0;i<16;i++){
  const color=frame[j*16+i];if(color===null)continue;
  g.fillStyle=color;g.fillRect(x+scale*i,y+scale*j,scale,scale);
 }
}
// Solo lectura. Cada celda es un único color CSS o null (transparente).
export function cropFrame(id,stage=0){
 return nativeFrames.get(id)?.[Math.max(0,Math.min(3,stage|0))]??null;
}
export function drawCrop(g,x,y,o){
 if(drawProductionCrop(g,x,y,o))return true;
 const f=cropFrame(o.crop,o.stage);if(!f)return false;
 const k=o.crop+'/'+Math.max(0,Math.min(3,o.stage|0));
 let source=cache.get(k);
 if(!source){
  if(typeof OffscreenCanvas!=='undefined')source=new OffscreenCanvas(16,16);
  else if(typeof document!=='undefined'){source=document.createElement('canvas');source.width=source.height=16;}
  if(source){brush(f,source.getContext('2d'),0,0,1);cache.set(k,source);}
 }
 if(source){
  const smoothing=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;
  g.drawImage(source,Math.round(x),Math.round(y),32,32);g.imageSmoothingEnabled=smoothing;
 }else brush(f,g,Math.round(x),Math.round(y),2);
 return true;
}
export function drawFurrow(g,x,y,o,wet){
 const sides=o.soil||{},seed=((o.seed|0)%23+23)%23;
 const mask=(sides.n?1:0)|(sides.s?2:0)|(sides.w?4:0)|(sides.e?8:0);
 const key=seed+23*(mask+(wet?16:0));
 if(!soilCache.has(key)){
  const c=document.createElement('canvas');c.width=c.height=32;
  furrowTexture(c.getContext('2d'),0,0,sides,seed,wet);
  soilCache.set(key,c);
 }
 g.drawImage(soilCache.get(key),x,y);
}
function furrowTexture(g,x,y,{n,s,w,e},seed,wet){
 const {b}=pen(g);
 const p=wet?['#805448','#735148','#674543','#543e40','#91634e']:['#b97d4f','#ad7048','#a36743','#91563d','#c8915e'];
 for(let yy=0;yy<32;yy++){
  const left=w?0:Math.floor(mix(seed,yy>>1,1)*3)+(yy<2&&!n||yy>29&&!s?2:0);
  const right=e?0:Math.floor(mix(seed,yy>>1,2)*3)+(yy<2&&!n||yy>29&&!s?2:0);
  const a=n?0:Math.floor(mix(seed,3,yy)*2),z=s?0:Math.floor(mix(seed,4,yy)*2);
  if(yy<a||yy>31-z)continue;
  const row=yy%8;
  b(row===3||row===4?p[2]:row===5?p[3]:row===6?p[1]:p[0],x+left,y+yy,32-left-right);
 // Interrupt a few edges with small terraces and turned clods.
  for(let k=0;k<4;k++){
   let u=2+k*8+(mix(seed,yy>>1,k+37)*3|0);
   if(u>=left&&u+5<32-right&&mix(seed,yy,k+43)>.40)b(p[(row+1+k%2)%4],x+u,y+yy,2+(mix(seed,k,yy)*4|0));
  }
  if(!w&&yy%3!==1)b(p[4],x+left,y+yy,1);
  if(!e&&yy%3===1)b(p[3],x+31-right,y+yy,1);
 }
 for(let j=0;j<35;j++){
  const u=3+(mix(seed,j,5)*26|0),v=2+(mix(seed,j,7)*28|0);
  b(j%5===0?p[4]:p[j%4],x+u,y+v,1+(mix(seed,j,8)*4|0));
 }
 if(!s)for(let j=2;j<30;j+=2){
  const v=1+(mix(seed,j,9)*2|0);b(p[3],x+j,y+32-v,1+(j%4===0?1:0));
 }
}
