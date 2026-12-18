/** Visual-only retouches for the Ruins–Umbría–Fiesta crossing. */
const routeKind=new Set(['path','pave','calzada','stair']);
export function southeastTreeClearance(o,cell){
 const {x,y}=o;
 const ford=x>=237&&x<=257&&y>=148&&y<=164;
 const easternTrail=x>=268&&x<=286&&y>=143&&y<=170;
 const stairs=x>=250&&x<=263&&y>=122&&y<=136;
 if(!(ford||easternTrail||stairs))return false;
 if(stairs&&x>=254&&x<=262&&y>=132&&y<=136)return true;
 return [[0,-1],[-1,-1],[1,-1],[0,-2],[-1,0],[1,0]].some(([u,v])=>{
  const c=cell(x+u,y+v);
  return !!c&&!c.solid&&routeKind.has(c.ground);
 });
}

// Keep the interactable fire and the tents on grass. The purple twins
// were two decorative copies laid across the same three-way trail.
export const southeastOmitProp=(id,x,y)=>id===143&&y===181&&(x===190||x===192)||
 id===327&&y===118&&(x===260||x===267);

// The trail is visual wear on an already clear exit. Taper around the
// existing trunk at [256,133]; no dirt or edited collision under any tree.
const landings=[
 [257.8,132.8,1.05],[257.9,133.45,.92],[258.17,134.25,.78],[258.8,134.90,.64],[259.55,135.17,.43],
];
export function southeastLandingGround(x,y,b,c){
 if(x<256||x>261||y<132.65||y>136||b.k!=='grass'||c?.solid||c?.resource||c?.apron||c?.ground!=='grass')return null;
 let d=-1;
 for(const [u,v,r] of landings)d=Math.max(d,r-Math.hypot(x-u,y-v));
 const verge=y>=133&&y<133.22&&x>=257&&x<259;
 if(d<0&&!verge)return null;
 return {...b,k:'path',d:Math.max(.09,d)};
}

const glyphs={
 sun:['..#..','.#.#.','#.#.#','.#.#.','..#..'],
 wave:['.....','..#.#','.#.#.','#.#..','.....'],
 moon:['..###','.#...','.#...','.#...','..###'],
};
export function paintSoutheastAltar(r,kind,lit=false){
 const rows=glyphs[kind];if(!rows)return false;
 const color=kind==='sun'?'#dca460':kind==='wave'?'#83bcc1':'#e6d9bb';
 // Worn limestone plinth seen from the existing 3/4 camera, the marker
 // is set into its face instead of a UI-like square floating over dirt.
 r('#57534d',-6,-4,13,4);r('#746756',-5,-3,11,2);r('#aea38a',-5,-4,11);
 r('#635b4c',-5,-11,11,8);r('#baac92',-4,-11,9,7);r('#dccfb0',-4,-12,8);
 r('#8a7a65',4,-10,1,6);r('#a6987f',-4,-10,8,1);r('#6c6958',-3,-9,7,5);
 r('#d4c6a9',-4,-6,1,2);r('#8f8067',3,-4,2,1);r('#898965',-5,-1,2,1);
 for(let y=0;y<rows.length;y++)for(let x=0;x<rows[y].length;x++){
  if(rows[y][x]==='#')r(lit?'#fff0c1':color,x-2,y-9);
 }
 return true;
}
