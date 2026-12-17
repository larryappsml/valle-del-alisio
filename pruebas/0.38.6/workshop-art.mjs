/** Four handcrafted workshop machines, anchored to their existing 32px plots. */
const A={
 wood:['#534138','#775245','#a27055','#c68e62','#e3b27e','#f2ca91'],
 pottery:['#6d4948','#925e56','#ac6a58','#cf8867','#e8a77a','#f7c18a'],
 iron:['#465051','#586c6a','#78918a','#a4afa0','#d3c9a9'],
 brass:['#725148','#9b6e4f','#ba8c59','#dba971','#f4c985'],
 tile:['#666c68','#899487','#b0b09a','#d7c6a3','#f1e0b5'],
 blue:['#48606a','#688390','#82a4a4','#b1c6b0','#d8d8ae'],
 moss:['#476663','#5d8676','#83a181','#a9b08a','#c8c79e'],
 paper:['#926950','#bd926c','#e5bd87','#f6dc9e']
};
function pen(g,x=0,y=0){
 const px=(c,a,v,w=1,h=1)=>{if(w<=0||h<=0)return;g.fillStyle=c;g.fillRect(Math.floor(x+a),Math.floor(y+v),w,h);};
 const el=(c,x,y,rx,ry)=>{for(let v=-ry;v<=ry;v++){const w=Math.round(rx*Math.sqrt(1-(v/(ry+.51))**2));px(c,x-w,y+v,w*2+1);}};
 const ln=(c,x,y,u,v)=>{const n=Math.max(Math.abs(x-u),Math.abs(y-v),1);for(let i=0;i<=n;i++)px(c,x+(u-x)*i/n,y+(v-y)*i/n);};
 const rows=(c,x,y,lines)=>{for(let j=0;j<lines.length;j++){const row=lines[j];if(row)px(c,x+row[0],y+j,row[1]);}};
 return {px,el,ln,rows};
}
function shade(p,rx=14){
 p.el('#464f573b',18,27,rx,4);p.el('#424a4b30',16,28,rx-2,2);
}
function leg(p,x,y,h,c=A.wood){
 const {px}=p;
 px(c[0],x,y,4,h);px(c[2],x+1,y,2,h-1);px(c[3],x+1,y+1,1,h-3);
 px(c[0],x-1,y+h-2,6,2);px(c[1],x,y+h-2,4,1);
}
function beam(p,x,y,w,c=A.wood){
 const {px}=p;
 px(c[0],x,y+1,w,5);px(c[1],x+1,y,w-2,5);px(c[2],x+1,y+1,w-2,3);
 px(c[3],x+2,y+1,w-4);px(c[1],x+Math.round(w*.31),y+3,Math.max(1,Math.round(w*.23)));
}
function bolt(p,x,y,c=A.brass){
 const {px}=p;
 px(c[0],x,y,3,3);px(c[2],x,y,2,2);px(c[4],x,y);
}
function glint(p,x,y,phase){
 if(phase%5>2)return;
 const {px}=p;
 px('#cf9b6f',x-2,y,5);px('#f6d692',x-2,y-1,5);
 px('#f6d692',x,y-3,1,5);px('#fff0bc',x,y-1);
}
function crock(p,x,y,c=A.pottery){
 const {px,el}=p;
 el(c[0],x,y+4,4,4);el(c[1],x,y+4,4,3);px(c[2],x-2,y+3,3,3);px(c[3],x-2,y+3,1,2);
 px(c[0],x-3,y-1,6,3);px(c[2],x-2,y-1,4,2);px(c[3],x-2,y-1,3);
}
function press(p,status,phase){
 const {px,el,ln}=p,c=A.wood,m=A.moss,br=A.brass;
 shade(p,15);
 // Green cast-iron A-frame over thick ash runners and a copper spigot.
 beam(p,1,24,30,c);leg(p,4,25,5,c);leg(p,26,25,5,c);
 for(const x of [3,25]){
  px(m[0],x,-11,5,35);px(m[2],x+1,-9,3,31);px(m[3],x+1,-8,1,26);
  px(m[0],x+2,-3,2,2);px(m[3],x+2,3);px(m[0],x+1,18,3);
  bolt(p,x+1,-7);bolt(p,x+1,20);
 }
 ln(m[0],5,0,13,-8);ln(m[2],6,0,13,-7);
 ln(m[0],27,1,20,-8);ln(m[2],26,0,19,-7);
 beam(p,1,-11,30,m);beam(p,5,-4,22,m);
 bolt(p,4,-10);bolt(p,25,-10);px(m[4],10,-10,11,1);
 const down=status==='working'&&phase%8>=4?2:0;
 px(br[0],14,-16,5,21+down);px(br[2],15,-16,3,21+down);px(br[3],15,-16,1,20+down);
 for(let y=-13;y<4+down;y+=3)px(br[4],14,y,4,1);
 const width=status==='working'&&phase%6>=3?13:19;
 px(br[0],16-(width>>1),-17+down,width,3);px(br[3],17-(width>>1),-17+down,width-2,1);
 px(br[1],15-(width>>1),-17+down,3,3);px(br[1],15+(width>>1),-17+down,3,3);
 px(br[4],15,-17+down,4,1);
 beam(p,8,6+down,17,br);
 el(c[0],16,19,10,5);px(c[0],7,11,18,10);
 px(c[2],8,11,16,10);px(c[3],8,11,11,9);px(c[4],9,12,4,7);
 for(const x of [9,13,17,21])px(c[1],x,12,1,8);
 for(const y of [12,18]){px(br[0],7,y,18,2);px(br[2],8,y,15,1);px(br[3],9,y,6,1);}
 px(br[0],19,21,9,3);px(br[2],20,21,7,2);px(br[3],21,21,3);px(br[0],26,22,2,2);
 crock(p,21,23,['#734a5b','#946876','#b88289','#dfa49a']);
 if(status==='working'){const q=phase%4;if(q<3){px('#da9d8b',26,24+q,1,2);px('#f0b5a0',26,24+q);}}
 if(status==='ready'){px('#f0ba92',19,23,4);glint(p,25,10,phase);}
}
function bowl(p,x,y,c=A.blue){
 const {px,el}=p;
 el(c[0],x,y+2,5,3);el(c[1],x,y+1,5,3);el(c[3],x,y,4,2);
 px(c[4],x-3,y-1,5,1);px(c[2],x-2,y,5,1);px(c[3],x-4,y+2,2);
}
function prep(p,status,phase){
 const {px,el,ln}=p,c=A.tile,w=A.wood,m=A.blue;
 shade(p);
 leg(p,3,15,14,w);leg(p,25,15,14,w);beam(p,5,22,21,w);
 // Particular pale sage tiles, over a drawer and open linen shelf.
 px(c[0],1,7,30,13);px(c[1],2,5,29,12);px(c[2],1,6,30,9);
 px(c[3],2,5,28,7);px(c[4],3,6,25,1);
 for(const x of [6,12,18,24]){
   px(m[1],x,12,5,4);px(m[2],x,12,4,3);px(m[3],x,12,4,1);px(c[1],x-1,13,1,3);
 }
 px(w[1],2,17,28,2);px(w[3],5,18,22,1);
 px('#d9c99f',6,18,8,8);px('#f3e4bc',6,18,3,7);px('#8cb2a1',9,20,1,6);px('#8cb2a1',11,20,1,6);
 px('#897364',19,23,7,2);px('#d7b583',20,22,5,2);
 // Chopping board, knives, tucked herbs and a glazed bowl of preserves.
 px(w[0],4,6,17,7);px(w[2],5,6,15,7);px(w[3],5,5,15,6);px(w[4],6,5,12,2);
 px(w[2],9,8,9,1);px(w[4],5,9,3);
 const step=status==='working'&&phase%4<2?2:0;
 ln(A.iron[0],8,3-step,15,8-step);ln(A.iron[2],8,4-step,16,8-step);
 px(A.iron[4],8,4-step,4);px(w[1],15,7-step,6,3);px(w[4],16,7-step,3);
 bowl(p,25,7,m);
 px('#5e8068',23,6,5,2);px('#a5ab6a',24,6,4);
 if(status==='idle'){el('#a3a670',7,9,2,1);px('#8e995f',6,8,2);}
 else{
  for(const [x,y] of [[11,10],[13,9],[15,11],[24,7],[26,6]]){
   px('#a96d61',x,y,2,2);px('#e5a078',x,y,2);
  }
  if(status==='working'&&phase%3===1)px('#d79a77',20,8);
 }
 if(status==='ready'){px('#eac17f',23,6,4,2);glint(p,26,0,phase);}
}
function kiln(p,status,phase,winter){
 const {px,rows,el}=p,c=A.pottery,m=A.iron;
 shade(p,15);
 // Padded split-brick dome. The front arch is built in pale firebrick.
 rows(c[0],1,-8,[[10,11],[8,15],[6,19],[4,23],[3,25],[2,27],[1,29],[0,31],[0,31],[0,31],[0,31],[0,31],[0,31],[0,31],[0,31],[0,31],[0,31],[0,31],[0,31],[0,31],[0,31],[0,31],[0,31],[0,31],[0,31],[0,31],[0,31],[0,31],[1,29],[2,27]]);
 rows(c[1],1,-8,[[11,9],[9,13],[7,17],[5,21],[4,23],[3,25],[2,27],[1,29],[1,29],[1,29],[1,29],[1,29],[1,29],[1,29],[1,29],[1,29],[1,29],[1,29],[1,29],[1,29],[1,29],[1,29],[1,29],[1,29],[1,29],[1,29],[1,29],[2,27]]);
 rows(c[2],1,-8,[[11,8],[9,12],[7,15],[5,19],[4,21],[3,22],[2,24],[2,24],[2,24],[2,23],[2,24],[2,24],[2,23],[2,23],[2,23],[2,22],[2,22],[2,22],[2,22],[2,22],[2,22],[2,22],[2,22],[2,22],[2,20],[3,19]]);
 rows(c[3],1,-8,[[11,7],[9,11],[7,14],[6,16],[5,18],[4,19],[4,19],[3,20],[3,19],[3,18],[3,19],[3,17],[3,18],[3,15],[3,15],[3,14]]);
 for(const [x,y,w] of [[12,-7,7],[8,-4,6],[17,-3,5],[5,0,7],[13,1,7],[25,3,4],[4,5,7],[24,8,4],[4,10,5],[25,13,5],[4,16,5],[26,18,4]]){
  px(c[1],x,y,w);px(c[3],x+1,y-1,w-1);px(c[4],x+1,y-1,2);
 }
 px(c[0],21,-16,7,13);px(c[2],21,-15,6,11);px(c[3],22,-15,2,10);
 px(c[0],19,-16,10,3);px(c[3],20,-17,8,2);px(c[4],20,-17,6);
 rows('#b08d72',8,7,[[5,5],[3,10],[2,12],[1,14],[0,16],[0,16],[0,16],[0,16],[0,16],[0,16],[0,16],[0,16],[1,14]]);
 rows('#51464c',8,8,[[6,4],[4,8],[3,10],[2,12],[2,12],[2,12],[2,12],[2,12],[2,12],[2,12],[2,12]]);
 px(c[4],11,9,3,1);px(c[4],9,13,1,4);px('#745d56',22,13,1,5);
 px(m[0],5,20,23,5);px(m[1],6,20,21,3);px(m[3],7,20,20,1);px(m[2],8,22,17,1);
 leg(p,6,24,5,A.tile);leg(p,23,24,5,A.tile);
 if(status!=='idle'){
   const q=phase%4;
   el('#a66350',16,17,5,3);px('#d58b65',12,16,9,3);px('#f0a870',13,17,6,2);
   px('#f2b77f',13+q,14-(q%2),2,5);px('#f9d79c',17-(q%2),15,1,4);px('#f7d296',15,17,4);
   if(status==='working'){
    const d=phase%6,x=23+(d>>1),y=-19-d;
    el('#7b89808d',x,y,3,1);px('#a2a6919f',x-1,y-1,3);
   }else{px('#b48869',12,20,7,2);px('#d6a881',13,20,5);glint(p,22,10,phase);}
 }
 if(winter&&status==='idle'){px('#cce0d4',9,-5,9);px('#ecede2',11,-6,5);}
}
function polisher(p,status,phase){
 const {px,el,ln}=p,m=A.blue,w=A.wood,br=A.brass;
 shade(p);
 leg(p,3,13,15,w);leg(p,25,13,15,w);beam(p,5,19,22,w);beam(p,1,10,30,w);
 px(w[4],3,14,24,1);px(w[0],5,16,22,2);
 // Belt casing, spindle and ochre sandstone face.
 px(m[0],18,2,12,10);px(m[1],19,1,10,10);px(m[2],20,2,8,7);
 px(m[3],21,2,6,2);px(m[0],25,5,5,2);px(m[0],22,-2,5,5);px(m[2],23,-2,3,4);
 px(A.iron[0],5,5,17,4);px(A.iron[2],6,5,15,2);px(A.iron[3],8,5,11,1);
 el(br[0],12,1,10,9);el(br[1],12,1,9,8);el(br[2],11,1,8,8);
 el('#cda980',11,0,6,6);el('#d7b98c',11,-1,5,5);
 const off=status==='working'?(phase%5)-2:0;
 ln(br[1],6+off,-3,15-off,5);ln(br[3],6-off,3,15+off,-3);
 ln('#b29170',9+off,-4,11-off,6);px(br[4],8,-4,3);
 el(A.iron[0],12,1,2,2);px(A.iron[2],11,0,2,2);px(A.iron[4],11,0);
 // Half-wheel guard and crank pedal.
 ln(br[0],3,1,4,-5);ln(br[0],4,-5,8,-9);ln(br[0],8,-9,15,-9);ln(br[0],15,-9,18,-6);
 ln(br[2],5,-5,9,-8);px(br[3],10,-9,5);px(br[2],16,-8,2);
 ln(m[0],21,15,16,24);ln(m[2],20,16,16,23);px(m[0],12,23,9,3);px(m[2],13,23,7);
 px(m[0],23,8,6,3);px(m[2],24,8,4,2);
 if(status!=='idle'){
   px('#69857a',23,5,5,4);px('#9fb899',23,5,4,2);px('#c7d6ac',24,5,2);
 }
 if(status==='working'){
   const u=phase%6;
   px('#dfab78',21+u,Math.floor(u/2),2,1);px('#acbba2',22+(u>>1),-2+u%3);
 }
 if(status==='ready'){px('#bacead',24,4,3,1);glint(p,25,1,phase);}
}
import {drawProductionMachine} from "./produccion-mundo.mjs";
const drawers=Object.freeze({press,prep_station:prep,kiln,polisher});
const frames=new Map(),W=49,H=64,PX=8,PY=29;
function surface(g){
 if(typeof OffscreenCanvas!=='undefined')return new OffscreenCanvas(W,H);
 const d=g.canvas?.ownerDocument||(typeof document!=='undefined'?document:null);
 if(d){const c=d.createElement('canvas');c.width=W;c.height=H;return c;}
 return null;
}
export function drawWorkshop(g,kind,x,y,o={}){
 if(!Object.hasOwn(drawers,kind))return false;
 if(drawProductionMachine(g,kind,x,y,o))return true;
 const s=typeof o==='object'&&o!==null?o:{status:o};
 const status=s.status==='working'||s.status==='ready'?s.status:'idle';
 const phase=status!=='idle'&&Number.isFinite(s.time)&&s.time>0?Math.floor(s.time/140)%12:0;
 const winter=(s.season==='winter'||s.season===3)&&kind==='kiln'&&status==='idle';
 const key=[kind,status,phase,winter].join('/'),ax=Math.round(x),ay=Math.round(y),draw=drawers[kind];
 if(!frames.has(key)){
   const canvas=surface(g);
   if(canvas){draw(pen(canvas.getContext('2d'),PX,PY),status,phase,winter);frames.set(key,canvas);}
 }
 const c=frames.get(key);
 if(c&&typeof g.drawImage==='function')g.drawImage(c,ax-PX,ay-PY);
 else{g.save();draw(pen(g,ax,ay),status,phase,winter);g.restore();}
 return true;
}
