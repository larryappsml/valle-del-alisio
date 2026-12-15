/** Original, hand-cut icon lookup. Visible labels and focus are native HTML. */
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
export function itemEmblem(entry){
 if(entry==null||entry.empty)return fit(emptyGlyph);
 const key=typeof entry==='string'?entry:entry.key||entry.id;
 if(typeof key!=='string')return fit(unknownGlyph);
 if(Object.hasOwn(itemGlyphs,key))return fit(itemGlyphs[key]);
 if(Object.hasOwn(toolEmblems,key))return toolEmblems[key];
 if(Object.hasOwn(mapEmblems,key))return mapEmblems[key];
 return fit(unknownGlyph);
}
