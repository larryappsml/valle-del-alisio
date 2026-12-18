/** Villa south face drawn from the existing 16 px terrain + stone sheet.
 * The navigation grid, not the artwork, defines the open runs. */
import {terrainArt} from './tierra-arte.mjs';
import {STATION_LIMESTONE} from './landing-joints.mjs?v=04211';
// x, y, tile count, native wall swatch, apparent height and local stone hue.
// The world grid remains authoritative. Never infer elevation from paving.
export const builtTerraces=Object.freeze([
 [11,72,93,3,33,'villa'],[10,94,50,3,29,'villa'],
 [35,105,66,3,36,'villa'],[13,118,86,1,39,'coast'],
 [119,36,70,1,33,'station'],[207,48,70,1,30,'farm']
].map(Object.freeze));
export const builtTerraceAt=(x,y)=>builtTerraces.some(([l,j,w])=>j===y&&x>=l&&x<l+w);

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
export function drawRetainingFace(g,{start,end,ground},y,stone,season='spring',stairs={},height=36,profile='villa'){
 if(ground!=='rock')return;
 const [green,leaf,edge,dirt,light]=ink[season]??ink.spring;
 const x=start*16,width=(end-start)*16,foot=(y+1)*16,top=foot-height;
 const grass=terrainArt[season==='winter'?2:season==='autumn'?1:0];
 // Native contact shadow: three pixels, without a second drop or collision.
 g.fillStyle='#26221d48';g.fillRect(x,foot,width,1);
 g.fillStyle='#26221d2f';g.fillRect(x+1,foot+1,width-2,1);
 g.fillStyle='#26221d17';g.fillRect(x+2,foot+2,width-4,1);
 // The near-vertical wall has deep courses. Existing authored masonry
 // stays sharp and continuous even across the 512 px repeat seam.
 for(let j=0;j<width;){
  const u=mod(x+j+y*13,512),len=Math.min(width-j,512-u);
  g.drawImage(stone,u,2,len,38,x+j,top+7,len,height-7);
  j+=len;
 }
 g.fillStyle=profile==='farm'?'#67502530':profile==='station'?'#655b4731':'#342c3b19';g.fillRect(x,top+11,width,height-11);
 if(profile==='station'&&(stairs.left||stairs.right))
  for(let px=0;px<12;px++){
   g.fillStyle='rgba('+STATION_LIMESTONE.cheek+','+((12-px)*.017).toFixed(3)+')';
   if(stairs.left)g.fillRect(x+px,top+9,1,height-12);
   if(stairs.right)g.fillRect(x+width-1-px,top+9,1,height-12);
  }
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

const stairColors={
 villa:['#41373a','#5e5050','#7e6a62','#a28c78','#b9a184','#d8bc97','#e9cea6'],
 coast:['#443935','#685348','#846f5b','#a38970','#c0a789','#d7bb93','#eacda5'],
 station:STATION_LIMESTONE.steps,
 farm:['#443b2e','#615337','#88754e','#ab9467','#b8a37a','#d2bc8f','#e0ca9d']
};

export function drawStoneFlight(g,{start,end,ground},y,height,profile='villa'){
 if(ground!=='stair')return;
 const [joint,deep,riser,threshold,body,nose,glint]=stairColors[profile]??stairColors.villa;
 const x=start*16,w=(end-start)*16,foot=(y+1)*16,top=foot-height+3;
 g.fillStyle=threshold;g.fillRect(x,top,w,4);
 g.fillStyle=deep;g.fillRect(x+1,foot,w-2,1);
 g.fillStyle='#27211f25';g.fillRect(x+2,foot+1,w-4,1);
 for(let yy=top+4,row=0;yy<foot;yy+=5,row++){
  const h=Math.min(5,foot-yy);
  // Treads have offset joints in each course, not unbroken wood-coloured stripes.
  g.fillStyle=body;g.fillRect(x+3,yy,w-6,h);
  g.fillStyle=nose;g.fillRect(x+3,yy,w-6,1);
  if(h>2){g.fillStyle=riser;g.fillRect(x+3,yy+h-2,w-6,2);}
  if(h>3){g.fillStyle=joint;g.fillRect(x+3,yy+h-1,w-6,1);}
  for(let col=9+(row*7)%13;col<w-4;col+=13+(row%3)){
   const stone=x+col,grain=hash(stone+yy);
   g.fillStyle=threshold;g.fillRect(stone,yy+1,1,Math.min(3,h-1));
   if(h>=4){g.fillStyle=glint;g.fillRect(stone+1,yy+1,Math.min(4+grain%3,w-col-4),1);}
   if(h===5&&grain%3===0){g.fillStyle=deep;g.fillRect(stone-2,yy+3,2,1);}
  }
 }
 // Narrow returns against the wall, completely inside the five-tile opening.
 for(const side of [0,w-3]){
  g.fillStyle=joint;g.fillRect(x+side,top+2,3,foot-top-2);
  g.fillStyle=threshold;g.fillRect(x+side+(side?0:1),top+2,2,foot-top-3);
  g.fillStyle=nose;g.fillRect(x+side+(side?0:1),top+2,1,foot-top-3);
  for(let j=top+7;j<foot;j+=7){g.fillStyle=deep;g.fillRect(x+side,j,3,1);}
 }
}
