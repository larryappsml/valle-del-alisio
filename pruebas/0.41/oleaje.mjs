// Coordinates are native art pixels. Depth zero is reserved for dry ground.
import {eveningLight} from './local-light.mjs';
import {BANK_FOAM,BASE_DEPTH} from './freshwater-bank.mjs?v=0425';
import {isSeaTile} from './water-bands.mjs?v=0425';

// Each crest is a succession of horizontal pixel runs [x,y,length] in a 16px tile.
const crests=[
 [[3,8,2],[6,7,2]],
 [[3,8,2],[5,7,4],[10,8,1]],
 [[2,8,3],[5,7,5],[10,8,2]],
 [[2,8,2],[4,7,3],[8,7,3],[11,8,2]],
 [[3,7,2],[6,7,4],[11,8,2]],
 [[4,7,1],[7,7,2],[10,8,2]],
 [[8,7,1],[11,8,1]],[]
];
const swash=[2,3,5,7,8,7,5,3];
const ramps={spring:[.95,1.04,.99],summer:[1,1.03,1.06],autumn:[1.14,.99,.90],winter:[.94,1.03,1.11]};
export function waterLight({season,minute,rain}){
 const {dusk,shade}=eveningLight(minute);
 const [r,g,b]=ramps[season]||ramps.spring;
 return [r*(rain?.86:1)+dusk*3-shade*.3,g*(rain?.92:1)-dusk*.68-shade*.22,b-dusk*1.35+shade*.08].map(n=>Math.round(n*64)/64);
}
export function tideFrame(time){return Math.floor(time/240)%8;}
const surfaces=new WeakMap();
export function drawTide(ctx,tile,cx,cy,frame,light,rain){
 const {depth,image}=tile;
 const X=cx*256,Y=cy*256;
 if(!depth){ctx.drawImage(image,X*2,Y*2,512,512);return;}
 let s=surfaces.get(tile);
 if(!s){
  const c=document.createElement('canvas');c.width=c.height=256;
  const g=c.getContext('2d');g.drawImage(image,0,0);
  const pixels=g.getImageData(0,0,256,256);
  s={c,g,pixels,base:pixels.data.slice()};surfaces.set(tile,s);
 }
 const key=[frame,...light,rain].join('/');
 if(s.key!==key){
  const {pixels,base,g}=s,a=pixels.data,[r,v,b]=light;
  for(let i=0;i<65536;i++){
   const cell=depth[i],d0=cell&BASE_DEPTH;
   if(!d0)continue;
   const x=X+(i&255),y=Y+(i>>8),sea=isSeaTile(x>>4,y>>4);
   const j=i*4;
   a[j]=base[j]*r;a[j+1]=base[j+1]*v;a[j+2]=base[j+2]*b;
   if(cell&BANK_FOAM){
    const wave=((x>>1)+frame*2+(y>>4)*3)&15;
    const crest=(wave>=1&&wave<=5? .66:wave===13?.21:0);
    if(crest){a[j]+=(204-a[j])*crest;a[j+1]+=(244-a[j+1])*crest;a[j+2]+=(233-a[j+2])*crest;}
    continue;
   }
   if(d0>15)continue;
   const arc=Math.floor((x+y*2)/57)&7;
   const d=d0-1-swash[(frame+arc)&7]-(sea?0:6);
   const broken=((x>>2)*7+(y>>1)*3+frame)&7;
   if((d===0||d===1&&broken<3||d===-3&&broken===0)&&broken!==6){
    const t=sea?.78:.34;
    a[j]+=(220-a[j])*t;a[j+1]+=(255-a[j+1])*t;a[j+2]+=(250-a[j+2])*t;
   }
  }
  g.putImageData(pixels,0,0);
  for(let y=0;y<256;y+=16)for(let x=0;x<256;x+=16){
   const u=(X+x)>>4,w=(Y+y)>>4;
   const seed=Math.imul(u,374761393)^Math.imul(w,668265263);
   const h=Math.imul(seed^(seed>>>13),1274126177)>>>0;
   const sea=isSeaTile(u,w);
   if(h%7<(rain?6:sea?4:2)){
    const row=y+((h>>>10)%11)-5,phase=(frame+(h>>>16))&7;
    for(const [dx,dy,len] of crests[phase]){
     const left=x+dx+((h>>>6)%3)-1,top=row+dy;
     let clear=true;
     for(let i=top*256+left;i<top*256+left+len;i++)if((depth[i]&BASE_DEPTH)<14||(depth[i+256]&BASE_DEPTH)<14)clear=false;
     if(!clear)continue;
     g.fillStyle='#15375442';g.fillRect(left,top+1,len,1);
     g.fillStyle=sea?'#bbffff99':'#a0f4f775';g.fillRect(left,top,len,1);
    }
   }
   if(rain&&((frame+(h>>>12))&7)<3){
    const k=(frame+(h>>>12))&7,p=x+5+h%6,q=y+4+(h>>>8)%7;
    let clear=true;
    for(let i=q*256+p-3;i<=q*256+p+3;i++)if((depth[i]&BASE_DEPTH)<12||(depth[i+256]&BASE_DEPTH)<12)clear=false;
    if(!clear)continue;
    g.fillStyle=['#ffffffbd','#d3f7ff99','#cef3ff55'][k];
    g.fillRect(p-k-1,q,2,1);g.fillRect(p+k,q,2,1);
    if(k)g.fillRect(p-1,q+1,2,1);
   }
  }
  s.key=key;
 }
 ctx.drawImage(s.c,X*2,Y*2,512,512);
}
