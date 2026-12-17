/** Dusk, moonrise and dawn drawn at native resolution. No animation depends on the system clock. */
const W=288,H=148;
const colors={
 dusk:['#536882','#928197','#d49796','#e9af8a','#9d7890','#716580','#4c5369','#363e54','#333747'],
 night:['#25384f','#34465f','#4b5970','#637391','#5b627e','#47506d','#39465f','#303b52','#262e44'],
 dawn:['#777d9a','#ab93a0','#dfa6a3','#f4bd86','#b88e98','#9e788b','#70718b','#585875','#535367']
};
const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
const hill=x=>83+Math.round(11*Math.cos(x*.033)+4*Math.cos(x*.062+.9)+3*Math.sin(x*.087));
export const nightSize={width:W,height:H};
export function paintNight(g,stage,t,reduced=false){
 const r=(c,x,y,w=1,h=1)=>{g.fillStyle=c;g.fillRect(Math.floor(x),Math.floor(y),w,h);};
 const a=stage==='dusk'?colors.dusk:colors.night,b=stage==='dusk'?colors.night:stage==='night'?colors.night:colors.dawn;
 const p=a.map((c,i)=>mix(c,b[i],t));
 for(let y=0;y<91;y++){
   const u=Math.min(2,Math.floor(y/30));r(mix(p[u],p[u+1],Math.min(1,(y-u*30)/30)),0,y,W,1);
 }
 const star=stage==='dusk'?t*.65:stage==='night'?.85:1-t;
 for(let i=0;i<42;i++){
   const x=(i*83+11)%W,y=(i*17+2)%72,l=reduced||i%3?(i%4)/6:((Math.floor(t*13+i*3)%5)/7);
   if(l>star)continue;
   r(i%4===0?'#ead8b4':'#c4c6bc',x,y,i%4===0?2:1,1);
   if(i%11===0&&star>.65){r('#afbbb5',x-1,y+1,4,1);r('#c4c6bc',x,y+2,1,1);}
 }
 const disk=(x,y,n,c)=>{for(let v=-n;v<=n;v++){const w=Math.round(Math.sqrt(Math.max(0,n*n-v*v)));r(c,x-w,y+v,w*2+1,1);}};
 if(stage==='dawn'){
   const sunY=91-Math.floor(t*58);disk(232,sunY,15,'#fbd095');disk(232,sunY,12,'#fff0bd');
 }else{
   const moonY=69-Math.floor((stage==='night'?.66+t*.34:t*.66)*50);
   disk(226,moonY,10,'#c7c3b9');disk(225,moonY-1,8,'#ebe1c5');
   r('#d4cbb8',219,moonY+1,5,2);r('#d4cbb8',226,moonY-5,2,2);
 }
 const cloudOffset=reduced?0:Math.floor(t*11);
 for(let i=0;i<7;i++){
   const x=(42*i+10+cloudOffset)%W,y=52+(i%3)*6;
   r(p[4],x,y,19+i%3*3,2);r(p[3],x+4,y-2,12,1);r(p[4],x-6,y+2,35,2);
 }
 for(let x=0;x<W;x++){
   const y=hill(x);r(p[4],x,y,1,H-y);r(p[5],x,y+10,1,H-y-10);
   const v=102+Math.round(6*Math.cos(x*.051)+4*Math.sin(x*.026));
   r(p[6],x,v,1,H-v);const q=120+Math.round(3*Math.sin(x*.049+.9)+3*Math.cos(x*.023));r(p[7],x,q,1,H-q);
 }
 for(let x=12;x<W;x+=23){const y=108+(x%11),h=10+x%8;r(p[8],x,y-h,2,h);for(let z=0;z<h-3;z++){const d=Math.floor(z/2.5);r(p[8],x-d,y-h+z,2+2*d);}}
 const x=104,y=113;
 for(let j=0;j<12;j++)r(p[8],x-j,y-20+j,2*j+10,1);
 r(p[7],94,y-9,35,16);r(p[8],123,y-22,5,17);r('#cba276',101,y-5,5,5);r('#e1b580',102,y-4,2,3);
 r('#ddaf7a',117,y-5,4,5);r(p[8],110,y-2,5,9);r(p[8],94,y+6,35,2);
}
