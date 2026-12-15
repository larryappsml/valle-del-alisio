/* Painted two larger silhouettes for the walk-in archive and lighthouse. */
const r=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
export function drawVillageExterior(g,kind,x,y,o={}){
 if(kind!=='archive-front'&&kind!=='light-front')return false;
 const a=(c,u,v,w,h)=>r(g,c,Math.round(x+16+u),Math.round(y+27+v),w,h);
 const winter=o.season==='winter';
 a('#46455753',-34,-2,70,7);a('#46455742',-37,0,76,3);
 if(kind==='archive-front'){
   a('#635158',-43,-45,86,45);a('#cba983',-41,-43,80,40);a('#e4bf93',-36,-40,72,37);
   a('#99745e',-40,-7,79,6);a('#ac866a',-39,-47,79,5);
   a('#5e4d60',-48,-45,96,4);
   for(let v=0;v<17;v++){const span=46-Math.floor(v*.35);
      a(winter?'#c9d5c9':v%3===0?'#697482':'#536474',-span,-46-v,span*2,1);
      if(v%3===1)for(let u=-span+3;u<span-4;u+=10)a('#8d98a2',u+(v%2),-46-v,3,1);
   }
   a('#5f5561',-18,-43,36,37);a('#b8a082',-15,-46,30,39);
   a('#766556',-12,-42,24,39);a('#815e55',-9,-35,18,33);
   for(let u=-7;u<9;u+=5)a('#946c5c',u,-32,1,29);
   a('#a58b73',-13,-5,26,4);a('#e7cda5',-15,-2,30,2);a('#dbb26e',5,-20,2,2);
   for(const u of [-31,21]){
     a('#7d685f',u-2,-30,15,16);a('#577580',u,-28,11,11);a('#b9cbac',u+1,-28,10,2);
     a('#e9cda6',u-2,-17,15,4);a('#603f48',u+5,-28,1,11);
   }
   a('#526b68',-14,-49,28,8);a('#eddab1',-13,-49,26,1);for(let u=-9;u<12;u+=4)a('#eca870',u,-46,2,2);
 } else {
   for(let v=-70;v<0;v++){
     const w=12+Math.floor((v+70)/6.7),stripe=v>=-45&&v<-28;
     a(stripe?'#a55656':'#a9a197',-w,v,w*2+1,1);
     a(stripe?'#c76d62':'#ebd3a9',-w+3,v,w*2-7,1);
     a(stripe?'#d57f69':'#fae3b5',-w+4,v,5,1);
     if((v+70)%7===0)a(stripe?'#ac5858':'#c3ac96',-w+5,v,Math.max(3,w-7),1);
   }
   a('#625c66',-25,-71,50,5);a('#a9a79c',-24,-74,48,3);
   a('#5d656d',-20,-92,40,22);a('#bad1aa',-17,-90,34,16);
   a('#f0d7a1',-7,-88,15,13);a('#fce9b9',-3,-86,7,9);
   for(const u of [-16,-8,6,14])a('#67777a',u,-89,2,16);
   for(let v=0;v<13;v++){const span=23-Math.floor(v*1.6);a(v%3===0?'#b66d61':'#9a5659',-span,-92-v,span*2+1,1);}
   a('#574e61',-1,-108,2,5);a('#f1c97b',-2,-107,4,3);
   a('#685064',-8,-22,16,22);a('#476c73',-6,-20,12,20);a('#729193',-5,-19,4,17);a('#ddbb79',4,-10,2,2);
   a('#b2a08d',-11,-2,22,4);a('#e4c59d',-13,1,27,3);
 }
 return true;
}
