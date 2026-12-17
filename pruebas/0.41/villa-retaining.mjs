/** Villa south face drawn from the existing 16 px terrain + stone sheet.
 * The navigation grid, not the artwork, defines the open runs. */
import {terrainArt} from './tierra-arte.mjs';
export const RETAINING_PILOT_ROW=105;
export const RETAINING_HEIGHT=43;

export function retainingRuns(x,y,width,get){
 const runs=[];
 for(let i=x;i<x+width;){
  const start=i,ground=get(i,y)?.ground;
  while(i<x+width&&get(i,y)?.ground===ground)i++;
  runs.push({start,end:i,ground});
 }
 return runs;
}

const ink={
 spring:[[153,171,66],'#abc24c','#465825','#5b5136','#a49854'],
 summer:[[153,174,59],'#a9c24a','#4a5023','#645536','#a89a55'],
 autumn:[[162,143,76],'#b69751','#60502d','#665135','#ae955d'],
 winter:[[183,200,189],'#d0dbd6','#616a5d','#676253','#b0aa83']
};
const mod=(a,b)=>((a%b)+b)%b;
const hash=x=>(Math.imul(x^27,0x45d9f3b)>>>19)&31;

/** All coordinates are native pixels. The two stone cheeks remain on the
 * solid wall; never encroach on the stair or the adjacent level path. */
export function drawRetainingFace(g,{start,end,ground},y,stone,season='spring',stairs={}){
 if(ground!=='rock')return;
 const [green,leaf,edge,dirt,light]=ink[season]??ink.spring;
 const x=start*16,width=(end-start)*16,foot=(y+1)*16,top=foot-RETAINING_HEIGHT;
 const grass=terrainArt[season==='winter'?2:season==='autumn'?1:0];
 g.fillStyle='#24221922';g.fillRect(x+3,foot+5,width-6,4);
 g.fillStyle='#25201b3b';g.fillRect(x+1,foot+2,width-2,4);
 g.fillStyle='#33272a60';g.fillRect(x,foot-1,width,4);
 // The near-vertical wall has deep courses. Existing authored masonry
 // stays sharp and continuous even across the 512 px repeat seam.
 for(let j=0;j<width;){
  const u=mod(x+j+y*13,512),len=Math.min(width-j,512-u);
  g.drawImage(stone,u,2,len,38,x+j,top+7,len,RETAINING_HEIGHT-7);
  j+=len;
 }
 g.fillStyle='#342c3b19';g.fillRect(x,top+11,width,RETAINING_HEIGHT-11);
 g.fillStyle='#2d233027';g.fillRect(x,foot-10,width,10);
 g.fillStyle='#2f232943';g.fillRect(x,foot-4,width,4);
 // Irregular grass shoulder over the entire flank; unscaled green texels
 // are sampled from the actual seasonal terrain used by the game.
 for(let j=0;j<width;j++){
  const wx=x+j,h=hash(Math.floor(wx/3)),pixel=hash(wx*3+29);
  const lip=top+7+(h%3),shoulder=top-3+(h%3);
  for(let wy=shoulder;wy<lip;wy++){
   const a=3*(mod(wx,64)+64*mod(wy,64));
   const shade=(wy-shoulder)*1.3+(pixel%5)-2;
   const rgb=green.map((c,k)=>Math.round(c*.70+grass[a+k]*.30-shade));
   g.fillStyle='rgb('+rgb.join(',')+')';
   g.fillRect(wx,wy,1,1);
  }
  g.fillStyle=edge;g.fillRect(wx,lip,1,2);
  g.fillStyle=dirt;g.fillRect(wx,lip+2,1,1+(h%2));
  if(pixel%7===0){g.fillStyle=light;g.fillRect(wx,lip+4,1,1);}
  if(pixel%6===0){
   g.fillStyle=edge;g.fillRect(wx,lip-2,1,1);
   g.fillStyle=leaf;g.fillRect(wx,shoulder-1,1,2);
  }
 }
 if(stairs.left)cheek(g,x,top,foot,true);
 if(stairs.right)cheek(g,x+width-7,top,foot,false);
}

function cheek(g,x,top,foot,west){
 // Light coping on top; the darker right return looks into the stairwell.
 const face=west?x+1:x+5;
 g.fillStyle='#514144';g.fillRect(x,top+8,7,foot-top-8);
 g.fillStyle='#a6816a';g.fillRect(x+1,top+8,5,foot-top-10);
 g.fillStyle='#664d48';g.fillRect(face,top+9,1,foot-top-11);
 for(let y=top+14;y<foot-1;y+=7){
  g.fillStyle='#756058';g.fillRect(x+1,y,5,1);
  g.fillStyle='#c9a688';g.fillRect(x+1,y+1,4,1);
 }
 g.fillStyle='#654c43';g.fillRect(x,top+6,7,4);
 g.fillStyle='#e2c89b';g.fillRect(x+1,top+6,5,2);
}
