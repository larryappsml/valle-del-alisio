/** Original, hand-cut icon lookup. Visible labels and focus are native HTML. */
import {RELICS,drawRelicGlyph} from './relic-house.mjs';
import {itemGlyphs,toolGlyphs,interactionGlyphs,emptyGlyph,unknownGlyph,ITEM_ICON_SIZE} from './item-icon-art.mjs';
// The three existing consumers keep a 24×24 outer viewBox; paths remain native 16×16.
const fit=(glyph)=>'<g transform="scale('+24/ITEM_ICON_SIZE+')">'+glyph+'</g>';
const fitGroup=(keys)=>Object.freeze(Object.fromEntries(Object.entries(keys).map(([id,body])=>[id,fit(body)])));
export const toolEmblems=fitGroup(toolGlyphs);
export const panelEmblems=fitGroup(interactionGlyphs);
export const mapEmblems=panelEmblems;
export function mapEmblem(kind){
 return typeof kind==='string'&&Object.hasOwn(mapEmblems,kind)?mapEmblems[kind]:mapEmblems.landmark;
}
function relicMarkup(id){
 const paths=new Map();
 let fillStyle='';
 drawRelicGlyph({
  set fillStyle(c){fillStyle=c;},
  fillRect(x,y,w,h){paths.set(fillStyle,(paths.get(fillStyle)||'')+'M'+(x+1)+' '+(y+1)+'h'+w+'v'+h+'h-'+w+'z');}
 },id);
 return [...paths].map(([fill,d])=>'<path fill="'+fill+'" d="'+d+'"/>').join('');
}
const newIcons=Object.freeze({
 ...Object.fromEntries(Object.keys(RELICS).map(id=>[id,relicMarkup(id)])),
 industrial_kiln:'<path fill="#55464a" d="M10 1h4v4h1v9H1V5h2V3h7z"/><path fill="#b07563" d="M4 4h6v1h4v8H2V6h2z"/><path fill="#43343c" d="M4 6h8v3H4zm0 4h8v2H4z"/><path fill="#f3a268" d="M6 7h4v1H6z"/><path fill="#8c9a8b" d="M11 1h3v2h-3z"/>',
 shell:'<path fill="#6b4c62" d="M4 4h8v1h2v5h-2v2H9v2H6v-2H4v-2H2V6h2z"/><path fill="#cf938d" d="M4 5h8v1h1v4h-2v1H9v2H7v-2H5V9H3V6h1z"/><path fill="#f7c4a4" d="M5 6h6v2H9v2H7V8H5z"/>',
 oyster_mushroom:'<path fill="#534651" d="M6 3h7v1h2v5h-4v3H8v2H4v-2H2V9h2V6h2z"/><path fill="#d9bc97" d="M6 4h7v1h1v3H9v2H6v3H4v-2H3v-1h2V7h1z"/><path fill="#f6dbab" d="M7 4h6v2H7zM4 10h3v1H4z"/>',
 copper_mushroom:'<path fill="#634a55" d="M5 2h6v2h2v2h2v4h-5v4H6v-4H1V7h2V4h2z"/><path fill="#c67658" d="M5 3h6v2h2v2h1v2H2V7h2V5h1z"/><path fill="#f3cc94" d="M5 4h4v1H5zm4 2h2v1H9zM7 9h2v4H7z"/>'
});
export function itemEmblem(entry){
 if(entry==null||entry.empty)return fit(emptyGlyph);
 const key=typeof entry==='string'?entry:entry.key||entry.id;
 if(typeof key!=='string')return fit(unknownGlyph);
 if(Object.hasOwn(newIcons,key))return fit(newIcons[key]);
 if(Object.hasOwn(itemGlyphs,key))return fit(itemGlyphs[key]);
 if(Object.hasOwn(toolEmblems,key))return toolEmblems[key];
 if(Object.hasOwn(mapEmblems,key))return mapEmblems[key];
 return fit(unknownGlyph);
}
