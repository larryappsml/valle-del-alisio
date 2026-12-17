/** Native art texels are independent of save coordinates and CSS zoom. */
export const TILE_PIXELS=16;
export const ART_UNITS_PER_PIXEL=2;
export const ART_UNITS_PER_TILE=TILE_PIXELS*ART_UNITS_PER_PIXEL;
export const ACTOR_NATIVE=Object.freeze({width:TILE_PIXELS,height:TILE_PIXELS*2});

export function screenGrid(width,height,zoom){
 const w=Math.max(1,Math.round(width)),h=Math.max(1,Math.round(height));
 const magnification=ART_UNITS_PER_PIXEL*([1,2,3,4].includes(zoom)?zoom:w<690?1:2);
 return {width:w,height:h,magnification,
  pixelsWide:Math.ceil(w/magnification),pixelsHigh:Math.ceil(h/magnification),
  unitsWide:w*ART_UNITS_PER_PIXEL/magnification,unitsHigh:h*ART_UNITS_PER_PIXEL/magnification};
}
export function snapArt(n){return Math.round(n/ART_UNITS_PER_PIXEL)*ART_UNITS_PER_PIXEL;}

/** Prepare an independently drawn legacy plate on the common native grid.
 * Coordinates are bridge units; the returned cached bitmap is native pixels.
 */
export function nativePlate(w,h,draw){
 const source=document.createElement('canvas');
 source.width=w*ART_UNITS_PER_PIXEL;source.height=h*ART_UNITS_PER_PIXEL;
 draw(source.getContext('2d'));
 const sprite=document.createElement('canvas');sprite.width=w;sprite.height=h;
 const pen=sprite.getContext('2d');pen.imageSmoothingEnabled=false;
 pen.drawImage(source,0,0,w,h);
 return sprite;
}
