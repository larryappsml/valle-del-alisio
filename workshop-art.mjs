/* Valle del Alisio: four original workshop silhouettes. Local foot point x=16,y=29. */
const A={
 wood:['#685142','#8a614c','#a97954','#c59162','#e1b581','#f0cf96'],
 clay:['#73504e','#935646','#ab6b54','#c78563','#dfa071','#f1b77f'],
 iron:['#4b5c62','#607577','#7b8d84','#a0aa94','#c7c7a6'],
 brass:['#765945','#8e6e4e','#b68c57','#d0a76c','#f0cc83'],
 tile:['#76716d','#ad9781','#d5ba95','#e9d4ac','#f9e9bd'],
 teal:['#466a67','#5b8177','#6d9887','#a1bba4','#c9d4b8'],
 foliage:['#5b7460','#80916b','#adab79'],
};
function pen(g,x,y){
 const b=(c,a,v,w=1,h=1)=>{if(w<=0||h<=0)return;g.fillStyle=c;g.fillRect(Math.floor(x+a),Math.floor(y+v),w,h);};
 const el=(c,x,y,rx,ry)=>{for(let v=-ry;v<=ry;v++){const w=Math.round(rx*Math.sqrt(1-(v/(ry+.51))**2));b(c,x-w,y+v,w*2+1);}};
 const ln=(c,x,y,u,v)=>{const n=Math.max(Math.abs(x-u),Math.abs(y-v),1);for(let i=0;i<=n;i++)b(c,x+(u-x)*i/n,y+(v-y)*i/n);};
 const span=(c,x,y,w)=>{for(let i=0;i<w.length;i++)if(w[i]>0)b(c,x-(w[i]>>1),y+i,w[i]);};
 return {b,el,ln,span};
}
function shade(p,rx=14){
 p.el('#43564d25',18,27,rx,3);p.el('#55575e26',16,28,rx-2,2);
}
function leg(p,x,y,h,c=A.wood){
 const {b}=p;b(c[0],x,y,4,h);b(c[2],x+1,y,2,h-1);b(c[3],x+1,y+1,1,h-3);
 b(c[0],x-1,y+h-2,6,2);b(c[1],x,y+h-2,4,1);
}
function rung(p,x,y,w){
 const {b}=p,c=A.wood;b(c[0],x,y,w,5);b(c[2],x+1,y,w-2,3);b(c[4],x+1,y,w-2);b(c[1],x+3,y+3,w-7);
}
function nut(p,x,y){
 const {b}=p,c=A.brass;b(c[0],x,y,4,4);b(c[2],x+1,y,2,3);b(c[4],x+1,y+1,1,1);
}
function crock(p,x,y,palette){
 const {b,el}=p,c=palette;
 el(c[0],x,y+6,4,4);el(c[1],x,y+5,4,3);el(c[2],x-1,y+4,2,2);b(c[3],x-2,y+4);
 b(c[0],x-3,y+1,6,2);b(c[1],x-2,y,4,2);b(c[3],x-2,y,3);
}
function glint(p,x,y,phase){
 if(phase%5>2)return;
 const {b}=p;
 b('#bd926a',x-2,y,5);b('#fee4a0',x-2,y-1,5);
 b('#fee4a0',x,y-3,1,5);b('#fff3bc',x,y-1);
 b('#e1b67c',x+5,y+2);
}
function press(p,status,phase){
 const {b,el,ln}=p,c=A.wood,z=A.brass;
 shade(p);
 leg(p,3,7,22);leg(p,25,7,22);rung(p,2,22,28);
 for(const x of [3,25]){
  b(c[0],x,-11,5,21);b(c[3],x+1,-10,3,18);b(c[4],x+1,-10,1,18);
  b(c[2],x+2,-5,2,4);b(c[4],x+2,1);b(c[1],x+2,7,2);
 }
 rung(p,1,-11,30);
 rung(p,3,-4,26);nut(p,3,-4);nut(p,25,-4);
 b(z[0],14,-16,4,20);b(z[2],15,-15,2,18);
 for(let y=-13;y<3;y+=3)b(z[3],14,y,3);
 const turn=status==='working'?(phase%6<3?2:0):1;
 b(z[0],9+turn,-16,13-turn*2,3);b(z[2],9+turn,-16,11-turn*2);b(z[4],10+turn,-16,4);
 b(c[0],8,6+turn,16,5);b(c[3],9,6+turn,14,2);b(c[5],9,6+turn,10);
 el(c[0],15,17,9,5);b(c[0],7,10,17,9);
 b(c[2],8,10,15,9);b(c[3],9,11,11,7);b(c[4],10,11,2,7);
 for(const x of [10,14,18,22])b(c[0],x,11,1,7);
 for(const y of [12,17]){b(z[0],7,y,17,2);b(z[2],8,y,13);b(z[3],9,y,5);}
 b(z[0],14,18,9,3);b(z[2],15,18,7);b(z[1],20,20,3,3);b(z[4],17,18,3);
 crock(p,21,20,['#765366','#a27779','#c78e87','#efaf98']);
 if(status==='working'||status==='ready'){
  const pos=status==='working'?20+phase%3:21;b('#b57c73',22,pos,1,2);b('#e1a18c',22,pos);
 }
 if(status==='ready'){b('#f6d1a1',20,23,3);glint(p,24,7,phase);}
 ln(c[0],6,22,6,23);
}
function bowl(p,x,y){
 const {el,b}=p,c=A.teal;
 el(c[0],x,y+1,5,3);el(c[1],x,y+1,4,2);el(c[3],x,y,4,2);
 b(c[4],x-3,y,6);b(c[2],x-1,y,3);
}
function prep(p,status,phase){
 const {b,ln}=p,c=A.tile,w=A.wood;
 shade(p);
 leg(p,3,15,14);leg(p,24,15,14);
 rung(p,4,21,23);
 b(c[0],1,8,30,11);b(c[1],2,5,29,12);b(c[2],1,6,30,8);
 b(c[3],2,5,28,6);b(c[4],3,6,25,1);
 b(c[0],2,16,27,2);b(c[2],2,15,27,1);b(c[3],3,12,25,2);
 for(const x of [7,15,23]){b('#8b9b81',x,12,4,2);b('#a1b091',x+1,13,2,1);b(c[1],x-2,15,1);}
 b(w[0],6,6,14,7);b(w[3],6,5,13,6);b(w[4],7,5,10,2);b(w[2],9,8,8,1);
 const j=status==='working'?phase%4>>1:0;
 ln(A.iron[0],11,4-j,17,8-j);ln(A.iron[2],12,4-j,18,7-j);
 b(A.iron[4],11,4-j,3);b(w[1],17,7-j,5,3);b(w[4],18,7-j,3);
 bowl(p,25,8);
 if(status==='working'||status==='ready'){
  for(const [x,y] of [[11,10],[13,9],[15,11],[24,8],[26,7]]){
   b('#ad745e',x,y,2,2);b('#eaa77a',x,y,2);
  }
  if(status==='working'&&phase%3===1)b('#d79a77',20,8);
 }
 if(status==='ready'){b('#efbc85',23,6,4,2);glint(p,23,1,phase);}
}
function kiln(p,status,phase,winter){
 const {b,span,el}=p,c=A.clay,m=A.iron;
 shade(p,15);
 span(c[0],16,-11,[9,15,19,23,25,27,28,29,29,29,29,30,30,30,30,30,30,30,30,30,30,30,30,30,28,27,25]);
 span(c[1],16,-10,[8,14,18,22,24,25,26,27,27,27,28,28,28,28,28,28,28,28,28,28,28,28,27,26]);
 span(c[2],15,-9,[8,13,17,19,21,23,23,23,24,24,24,24,24,23,22,21,20,20,19,18]);
 span(c[3],14,-8,[6,11,12,15,15,17,18,19,19,20,19,17,16,14,13]);b(c[4],9,-5,9);b(c[4],6,-3,6);
 for(const [x,y,w] of [[7,-4,4],[12,-2,7],[20,1,5],[5,4,6],[24,5,4],[4,10,5],[24,11,4],[6,14,5],[24,15,4],[4,19,8],[22,20,6]]){
   b(c[1],x,y,w);b(c[3],x+1,y-1,w-1);b(c[4],x+1,y-1,Math.min(w-1,2));
 }
 b(c[0],18,-15,7,8);b(c[2],19,-15,5,7);b(c[3],19,-14,2,6);
 b(c[0],17,-15,9,3);b(c[3],18,-15,7,1);
 // Ash-black doorway and forged threshold, not a flat orange light over the bricks.
 span(c[0],16,8,[7,11,14,16,17,17,17,17,17,16,15,15]);
 span('#574d56',16,10,[5,9,11,13,13,13,13,13,12]);
 b(m[0],7,20,19,5);b(m[2],8,20,17,2);b(m[3],9,20,10);b(m[0],8,23,17);
 leg(p,5,23,6,A.tile);leg(p,24,23,6,A.tile);
 if(status==='working'||status==='ready'){
  const q=status==='working'?phase%4:1;
  el('#ac644e',16,17,6,3);b('#ca8256',12,16,9,3);b('#ecab67',13,17,6,2);
  b('#e5a564',13+q,13,2,5);b('#f2c07f',15+q,12+q%2,1,5);b('#f7d296',15,17,4);
  if(status==='working'){
   const dy=phase%6;b('#738176',21+dy/2,-19-dy,5,2);b('#9a9d8a',22+dy/2,-20-dy,4,1);
  } else {b('#b48869',12,20,7,2);b('#d6a881',13,20,5);glint(p,22,11,phase);}
 }
 if(winter&&status==='idle'){b('#ced9d0',8,-5,9);b('#e5e9d8',10,-6,5);}
}
function polisher(p,status,phase){
 const {b,el,ln}=p,c=A.iron,w=A.wood;
 shade(p);
 leg(p,4,13,15);leg(p,24,13,15);rung(p,3,18,25);
 rung(p,1,9,29);
 b(c[0],18,3,8,8);b(c[2],19,3,6,7);b(c[3],20,3,3,6);
 b(c[0],21,-1,4,6);b(c[2],21,0,3,4);
 b(c[0],6,5,16,4);b(c[2],7,5,15,2);b(c[4],9,5,11);
 // The abrasive disk rotates, but the copper guard and shaft keep a steady silhouette.
 el(c[0],13,1,10,8);el(c[1],13,1,9,7);el(c[2],12,1,8,7);
 el(c[3],12,0,5,5);
 const off=status==='working'?(phase%5)-2:0;
 ln(c[1],7+off,-1,17-off,4);ln(c[4],7-off,4,17+off,-2);ln(c[2],11+off,-5,13-off,5);
 el(A.brass[0],12,1,2,2);b(A.brass[2],11,0,2,2);b(A.brass[4],11,0);
 const brass=A.brass;
 ln(brass[0],3,1,4,-4);ln(brass[0],4,-4,8,-8);ln(brass[0],8,-8,14,-9);
 ln(brass[2],5,-5,9,-8);b(brass[3],10,-8,4);
 ln(c[0],20,15,16,24);ln(c[2],19,15,15,23);b(c[0],12,23,8,3);b(c[2],13,23,6);
 if(status!=='idle'){
   b('#647e76',23,5,5,4);b('#9fafa0',23,5,4,2);b('#c7d6ac',24,5,2);
 }
 if(status==='working'){
   const u=phase%6;b('#e0b07e',22+u,0+u/2,2,1);b('#a5bba3',22+u/2,-2+u%3);
 }
 if(status==='ready')glint(p,24,1,phase);
}
const draw={press,prep_station:prep,kiln,polisher};
export function drawWorkshop(g,kind,x,y,o={}){
 if(!Object.hasOwn(draw,kind))return false;
 const s=typeof o==='object'&&o!==null?o:{status:o};
 const status=s.status==='working'||s.status==='ready'?s.status:'idle';
 const phase=Number.isFinite(s.time)&&s.time>0?Math.floor(s.time/125)%120:0;
 draw[kind](pen(g,Math.round(x),Math.round(y)),status,phase,s.season==='winter'||s.season===3);
 return true;
}

