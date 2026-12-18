/** Native-pixel house sheet: unique exterior artwork, separate from collisions. */
import {ART_UNITS_PER_PIXEL as U,snapArt} from './pixel-grid.mjs';
import {drawDetailedFacade} from './resident-facade-overrides.mjs?v=0429';
export const houseFrames=Object.freeze({"adrian":[0,0,64,72,32],"mateo":[64,0,64,72,32],"bruno":[128,0,64,72,36],"vera":[192,0,64,72,32],"gabriel":[256,0,64,72,32],"ines":[320,0,64,72,32],"hugo":[384,0,64,72,34],"nora":[448,0,64,72,28],"samuel":[0,72,64,72,32],"elisa":[64,72,64,72,32],"nicolas":[128,72,64,72,33],"celia":[192,72,64,72,32],"marina":[256,72,64,72,32],"leonardo":[320,72,64,72,32],"olivia":[384,72,64,72,32],"valentina":[448,72,64,72,26],"tomas":[0,144,64,72,32],"hector":[64,144,64,72,32],"ulises":[128,144,64,72,32],"aitana":[192,144,64,72,32],"erik":[256,144,64,72,32],"gael":[320,144,64,72,32],"esteban":[384,144,64,72,32],"amalia":[448,144,64,72,32],"iris":[0,216,64,72,34],"elias":[64,216,64,72,32],"lia":[128,216,64,72,37],"ismael":[192,216,64,72,32],"rodrigo":[256,216,64,72,32],"mia":[320,216,64,72,20],"baltasar":[384,216,64,72,33],"alex":[448,216,64,72,25],"candela":[0,288,64,72,32],"noa":[64,288,64,72,32],"felix":[128,288,64,72,32],"silvana":[192,288,64,72,28],"leandro":[256,288,64,72,32],"abril":[320,288,64,72,32],"sira":[384,288,64,72,32]});
let houseAtlas=null;
if(typeof Image!=='undefined'){
 houseAtlas=new Image();
 houseAtlas.decoding='async';
 houseAtlas.src=new URL('./assets/resident-houses.png?v=04211',import.meta.url).href;
}
export function residentFacadeFrame(id){return Object.hasOwn(houseFrames,id)?houseFrames[id]:null;}
export function drawResidentFacade(g,id,anchorX,anchorY){
 if(drawDetailedFacade(g,id,anchorX,anchorY))return true;
 const f=residentFacadeFrame(id);
 if(!f||!houseAtlas?.complete||houseAtlas.naturalWidth!==512||houseAtlas.naturalHeight!==360)return false;
 const [sx,sy,w,h,doorX]=f;
 const sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;
 g.drawImage(houseAtlas,sx,sy,w,h,snapArt(anchorX-doorX*U),snapArt(anchorY-h*U),w*U,h*U);
 g.imageSmoothingEnabled=sm;return true;
}
