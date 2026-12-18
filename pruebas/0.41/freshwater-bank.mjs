/** Native north-bank wall and masked animated waterline, independent of walkability. */
import {isSeaTile} from './water-bands.mjs?v=0425';
export const BANK_FOAM=128;
export const BASE_DEPTH=127;
const walls={
 natural:['#8e9255','#736445','#887254','#726049','#584e48','#3c5a5f'],
 stone:['#c6b692','#908474','#a19784','#80766b','#6a6964','#516c75'],
 winter:['#d8dfce','#a4aaaa','#abb3ae','#929c9d','#75858a','#55737f']
};
const paving=new Set(['villa','stone','plaza','quay']);
const hard=k=>paving.has(k)||k==='rock';
const wet=k=>k==='water'||k==='marsh';
const hash=(x,y)=>(Math.imul(x+6253,374761393)^Math.imul(y+9527,668265263))>>>0;
export const freshwaterNorthBank=(x,y,material,isDeck)=>
 !isSeaTile(x,y)&&!isDeck(x,y)&&material(x,y)==='water'&&!wet(material(x,y-1));

/** Draw only where the existing depth mask says visible water. Covered
 * masonry/decks, dry corner cutouts and the sandy sea all stay untouched. */
export function paintFreshwaterBanks(g,mask,cx,cy,material,isDeck,season){
 const tx=cx*16,ty=cy*16;
 for(let v=0;v<16;v++)for(let u=0;u<16;u++){
  const wx=tx+u,wy=ty+v,top=v*16*256+u*16;
  if(!mask[top+5]&&!mask[top+10]&&!mask[top+261]&&!mask[top+266])continue;
  if(!freshwaterNorthBank(wx,wy,material,isDeck))continue;
  const north=material(wx,wy-1),wall=walls[season==='winter'&&north==='snow'?'winter':hard(north)?'stone':'natural'];
  const px=u*16,py=v*16;
  for(let i=0;i<16;i++){
   const h=hard(north)?5:4+(hash((wx*16+i)>>2,wy)%3===0?1:0);
   const seam=(wx*16+i+(wy%2)*2)%7===0;
   for(let j=0;j<h;j++){
    const index=(py+j)*256+px+i;
    if(!mask[index])continue;
    g.fillStyle=wall[j===0?0:j===h-1?5:seam?4:j===1?1:j===2?2:3];
    g.fillRect(px+i,py+j,1,1);
    mask[index]=0;
   }
   for(let j=h;j<=h+1;j++){
    const index=(py+j)*256+px+i;
    if(mask[index])mask[index]|=BANK_FOAM;
   }
  }
 }
}

export function paintFallFoam(g,left,top,time){
 const frame=Math.floor(time/115)%8;
 // Keep foam inside the paint extents on all three original falls frames.
 g.save();
 for(let i=0;i<4;i++){
  const step=(frame+i*3)%8, x=left+5+i*6+(step>>2),y=top+52+(step%3);
  g.fillStyle=step<4?'#d8fff3ab':'#b9eff772';
  g.fillRect(x,y,step<5?2+(step&1):1,1);
  if(step<3)g.fillRect(x+1,y-2,1,1);
 }
 for(let i=0;i<3;i++){
  const phase=(frame+i*3)%8,y=top+57+Math.min(3,phase>>1);
  const x=left+8+i*7-Math.floor(phase/4);
  g.fillStyle=phase<4?'#f2fff8d9':'#b8eef3a1';
  g.fillRect(x,y,phase<4?3:2,1);
 }
 g.restore();
}
