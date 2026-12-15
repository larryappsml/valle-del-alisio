/** Original, hand-cut icon lookup. Visible labels and focus are native HTML. */
import {itemGlyphs,toolGlyphs,interactionGlyphs,emptyGlyph,unknownGlyph} from './item-icon-art.mjs';
export const toolEmblems=toolGlyphs;
export const panelEmblems=interactionGlyphs;
export const mapEmblems=interactionGlyphs;
export function mapEmblem(kind){
 return typeof kind==='string'&&Object.hasOwn(mapEmblems,kind)?mapEmblems[kind]:mapEmblems.landmark;
}
export function itemEmblem(entry){
 if(entry==null||entry.empty)return emptyGlyph;
 const key=typeof entry==='string'?entry:entry.key||entry.id;
 if(typeof key!=='string')return unknownGlyph;
 if(Object.hasOwn(itemGlyphs,key))return itemGlyphs[key];
 if(Object.hasOwn(toolEmblems,key))return toolEmblems[key];
 if(Object.hasOwn(mapEmblems,key))return mapEmblems[key];
 return unknownGlyph;
}
