import {VILLA_SITES} from './villa-relief.mjs';
export const CHAPTERS=Object.freeze([
 {map:'town',x:17.2,y:13.6,pan:1.55,figure:[12.3,12.7,'left'],actor:'EL VALLE',title:'Donde cambia el viento',line:'Al amanecer, la tartana te deja en Villa de la Sal. Traes una maleta, la llave de una casa y la carta de tu tía Inés.'},
 {map:'town',x:14.5,y:11.3,pan:.75,figure:[12.6,11.8,'right'],actor:'VERA · LA ALACENA',portrait:'vera',title:'Un puñado de semillas',line:'«Tu tía decía que a la tierra no se le mete prisa. Te he dejado unos nabos y unas judías en la mochila. Cuando broten, puedes venderme la cosecha aquí mismo; tengo regaderas junto al mostrador».'},
 {map:'farm',x:17.2,y:7.8,pan:1.4,figure:[17,9,'up'],actor:'CARTA DE INÉS',title:'La llave de la finca',line:'«La cancela se atasca un poco. Hay que levantarla para abrir. Lo demás, ve descubriéndolo tú. Empieza por el claro bajo la casa. Y no te olvides de mirar al mar de vez en cuando».'}
]);
const landmarkIds=['lime-well','salt-pavilion','reed-lookout','survey-hut','sailors-rest',...VILLA_SITES.map(o=>o.id)];
export function loadLandmarks(state,raw){
 state.landmarks={};
 for(const id of landmarkIds)if(Number.isInteger(raw?.landmarks?.[id])&&raw.landmarks[id]>0&&raw.landmarks[id]<=state.day)state.landmarks[id]=raw.landmarks[id];
 state.restDay=Number.isInteger(raw?.restDay)&&raw.restDay>0&&raw.restDay<=state.day?raw.restDay:0;
 state.wellDay=Number.isInteger(raw?.wellDay)&&raw.wellDay>0&&raw.wellDay<=state.day?raw.wellDay:0;
}
export function visit(state,id){
 if(!landmarkIds.includes(id))return false;
 if(Object.hasOwn(state.landmarks,id))return false;
 state.landmarks[id]=state.day;return true;
}
export function refresh(state,atWell=false){
 const key=atWell?'wellDay':'restDay';
 if(state[key]===state.day)return {ok:false,message:atWell?'Ya has bebido del pozo hoy.':'Ya has hecho una pausa larga hoy.'};
 if(state.energy>=state.maxEnergy)return {ok:false,message:'Ya tienes toda la energía.'};
 const n=Math.min(atWell?10:16,state.maxEnergy-state.energy);
 state.energy+=n;state[key]=state.day;
 return {ok:true,message:atWell?'Bebes agua fresca. +'+n+' de energía.':'Descansas a la sombra. +'+n+' de energía.'};
}
