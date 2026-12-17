// Colour and cloth finish for the original Blender poses. We do not change the
// alpha silhouette, frame indices, foot pivot or hand/implement coordinates.
const ramp=new Map(),painted=new Map(),LIMIT=144;
const strength=[.66,.79,.92,1.04,1.14];
const rgb=h=>[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)];
const key=(r,g,b)=>(r<<16)|(g<<8)|b;
function material(base,colors,kind){
 const v=rgb(base);
 for(let i=0;i<5;i++){
  const t=strength[i];
  ramp.set(key(Math.min(255,v[0]*t|0),Math.min(255,v[1]*t|0),Math.min(255,(v[2]*t|0)+(4-i)*4)),
   {color:rgb(colors[i]),kind,shade:i});
 }
}
material('199b8c',['244953','326467','437d73','58a190','7fbfa1'],'linen');
material('bd3952',['6d425b','9b4c62','bb5969','d76b77','e78d8c'],'linen');
material('b76031',['674652','8b5749','ad6f4a','ca8054','df9a68'],'linen');
material('575096',['46465c','53577b','68678a','867fa2','a098b5'],'linen');
material('347da2',['304c68','3d637e','54829a','679db1','8bbac2'],'linen');
material('ffb779',['a86565','bc7c69','db987a','edb58f','ffd0a6'],'skin');
material('87402c',['4b3242','69414b','895141','aa6748','c07c52'],'hair');
material('9c4325',['513341','714047','965341','b46541','d18754'],'hair');
material('f4b437',['9c674b','bb854e','dca259','ebbe70','ffe29f'],'straw');
material('be422e',['69364d','823d50','a64d51','be5a54','d5715b'],'cloth');
for(const c of ['3b456e','394062','37446d'])
 material(c,['31384f','3c4964','4d5c74','61738b','7c8b9b'],'cloth');
material('6a3431',['4e3848','623e48','794d4f','976257','b47b64'],'leather');
material('ae5d33',['5d3d47','865342','a66845','c78b56','e0a870'],'wood');
for(const c of ['9cadbd','809bae','7190a3'])
 material(c,['49556b','62788b','7c929d','9aadb3','cbdad1'],'metal');
material('348f91',['36576a','4a7781','589992','76b7a4','9bd1b8'],'tin');
function surface(kind,shade,x,y){
 // Low-contrast clustered grain at world scale instead of salt-and-pepper noise.
 const row=((y%7)+7)%7,col=((x%9)+9)%9;
 if(kind==='straw'){
  if((row===0&&col<6)||(row===4&&col>=4))return shade>1?10:4;
  if(row===2&&col>5)return -8;
 }
 if(kind==='linen'){
  if((row===2&&col>=6)||(row===3&&col>=7))return shade>1?9:4;
  if(row===6&&col<4)return -5;
 }
 if(kind==='hair'&&row===1&&col>3&&shade>=2)return 10;
 if(kind==='wood'&&col===0&&row<4)return 13;
 if(kind==='metal'&&shade>=2&&row===1&&col>=4)return 12;
 if(kind==='tin'&&shade>=2&&col===5&&row<=3)return 8;
 return 0;
}
export function stampPerson(g,atlas,frame,frameName,scale,x,y){
 if(!frame)return false;
 const [u,v,w,h,cx,cy]=frame,k=scale+'/'+frameName;
 let canvas=painted.get(k);
 if(!canvas){
  canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  const q=canvas.getContext('2d',{willReadFrequently:true});q.drawImage(atlas,u,v,w,h,0,0,w,h);
  const a=q.getImageData(0,0,w,h),d=a.data;
  for(let i=0,j=0;i<d.length;i+=4,j++){
   if(!d[i+3])continue;
   const m=ramp.get(key(d[i],d[i+1],d[i+2]));if(!m)continue;
   const offset=surface(m.kind,m.shade,Math.floor(j%w/scale)-cx,Math.floor(j/w/scale)-cy);
   for(let c=0;c<3;c++)d[i+c]=m.color[c]+offset;
  }
  q.putImageData(a,0,0);
  if(painted.size>=LIMIT)painted.delete(painted.keys().next().value);
 }else painted.delete(k);
 painted.set(k,canvas);
 g.drawImage(canvas,Math.round(x-cx),Math.round(y-cy),w/scale,h/scale);
 return true;
}
