import {terrainArt} from './tierra-arte.mjs';
import {residentHomeSites,residentHomeById,residentHomeInterior} from './resident-home-sites.mjs';
import {buildResidentInteriors,scheduleResidentHomes,homeTime} from './resident-homes.mjs';
import {buildResidentUpperFloors,drawResidentFloorObject,residentFloorGuide} from './resident-upper-floors.mjs';
import {residentInteriorRevision} from './resident-interior-art.mjs';
import {paintResidentModularGround,residentModularRevision,isModularGroundProp} from './resident-modular-art.mjs';
import {residentRoomBackdrop,paintFurnishedRoomBackdrop,suppressBackdropObject,paintResidentBackdropOcclusion,paintResidentBackdropConnector} from './resident-room-backdrops.mjs';
import {paintDetailedInterior} from './interiors-detail.mjs';
import {tallerTree,drawTaller,drawTallerTree} from './taller.mjs';
import {album,tiles as ceramics,ceramic} from './azulejos.mjs';
import {drawProductionFurrow,drawProductionOrchard,drawProductionOre,drawProductionCoop,drawProductionPort} from './produccion-mundo.mjs';
import {ORIGINS,WORLD_BOUNDS,toWorld,worldCell,scene,contacts,piece,populate,services,refreshPeople,arrive,entryAt,pins,nearest,residentDeparturePoints,residentMotionSources} from './valle.mjs';
import {guide} from './atlas-guide.mjs';
import {setShifts,installSites,secondShift} from './valley-residents.mjs';
import {profiles,residents,lineFor,migrateCast} from './valley-life.mjs';
import {identify,explore,loadLife,seasonFairs} from './exploration.mjs';
import {drawSite,ambience} from './atlas-art.mjs';
import {CITY_MAPS,CITY_ARRIVAL,drawCityGround,drawCityDetail} from './metropolis.mjs';
import {STATION_ARRIVAL,installStation,paintStation} from './estuary-station.mjs';
import {drawUmbriaObject,umbriaPassable,UMBRIA_FORAGE} from './umbria.mjs';
import {loadPersonalQuests,personalQuest,listPersonalQuests,acceptPersonalQuest,turnInPersonalQuest,completedPersonalQuestCount,notePersonalQuestEvent} from './personal-quests.mjs';
import {ALBOR_GOODS,LIGHTS,registerAlborItems,loadAlbor,trainPass,buyTrainPass,openAlborGallery,claimAlborPostcard,marketPurchased,buyAlborGoods,arcadeStatus,arcadeSequence,finishArcadeRound,installAlborResidents} from './albor-progress.mjs';
import {installRouteResidents} from './valley-residents.mjs';
import {RELIC_HOUSE_ID,RELIC_HOUSE_NAME,createRelicHouse,installRelics,loadRelics,relicSites,relicProgress,relicIsCollected,collectRelic,depositRelic,claimRelicTier,drawRelicGlyph,drawRelicHouseInterior,drawRelicHouseObject} from './relic-house.mjs';
import {FARM_FEATURES,FARM_CAVE,featureOpen,caveYield,harvestCave,unlockFarmFeature,isTerraceTile,drawFarmExpansionObject,drawFarmCave} from './farm-expansion.mjs';
import {installRidge,drawRidgeDetail} from './ridge-expansion.mjs';
import {installCoast,drawCoastDetail,coastTide,poolStatus} from './coast-expansion.mjs';
import {NORA_ROOM,WORK_ORDERS,makeNoraRoom,installNora,buyNora,loadNora,installAnnex,drawNoraRoom,drawAnnex,drawCarpenter,eatAnnex} from './carpenter.mjs';
import {TILE_PIXELS,ART_UNITS_PER_PIXEL,ART_UNITS_PER_TILE as T,ACTOR_NATIVE,screenGrid,snapArt} from './pixel-grid.mjs';
import {drawHarbor,drawHarborLine,harborPieces} from './harbor-art.mjs';
import './homestead-emblems.mjs';
import {fishingTarget,drawFishingSite,drawFishingRipples} from './fishing-sites.mjs';
import {drawFarmhouseInterior,drawFarmhouseObject,FARMHOUSE_OBJECTS,FARMHOUSE_WAKE} from './farmhouse-interior.mjs';
import {drawOrchard,drawFarmResource,drawTreeFall} from './orchard-art.mjs';
import {paintNight} from './night-art.mjs';
import {drawHeroWake} from './hero-art.mjs';
import {unitVector,approachPoint,cellOf,sweep} from './free-motion.mjs';
import {settings,binding,options,storage,sound,play} from './desktop.mjs'
import {arm,commit,accent,fishingLine,duration} from './motion.mjs'
import {trailTile} from './illustration.mjs'
import {geoTile,isGeoGround,drawGeoProp} from './atlas-geo-art.mjs'
import {shortestWalk} from './navigation.mjs';
import {createNeighborMotion} from './neighbor-motion.mjs';
import {drawOutdoorGround} from './outdoor-ground.mjs';
import {HIGH_VILLA_ID,VILLA_SITES,villaCanStep} from './villa-relief.mjs';
import {paintVillaWaterfall,drawVillaProp} from './villa-art.mjs';
import {drawPlazaProp,plazaRemark,migratePlazaPosition,PLAZA_VERSION} from './villa-plaza.mjs';

import * as E from './engine.mjs';
import {schedule,MAPS,LANDMARKS,SPAWN,BRIDGE,farmLanding,getMap,groundAt,canWalk,interactAt,exitAt} from './map.mjs';
import {OUTDOOR_MAPS,OVERWORLD_IDS,isOverworld,landAtWorld,placeTrailSave,ATLAS_VERSION,shoreField,openWaterKind} from './world-layout.mjs';
import {VILLAGE_INTERIORS,VILLAGE_DOORS,isVillageInterior,drawVillageInterior,drawVillageInteriorObject,scheduleVillageInteriors,villagerIndoors} from './village-interiors.mjs';
import {drawVillageExterior} from './village-exteriors.mjs';
import {drawTile as baseTile,drawObject as baseObject} from './art.mjs';
import {interior,sprite,terrain,person as drawPerson} from './atelier.mjs';
let caveFloor;
function drawTile(...args){
 if(!terrain(...args))baseTile(...args);
 const [g,id,x,y]=args;
 if(id!=='mine')return;
 if(!caveFloor){
  caveFloor=document.createElement('canvas');
  caveFloor.width=caveFloor.height=64;
  const pen=caveFloor.getContext('2d'),im=pen.createImageData(64,64),src=terrainArt[11];
  for(let i=0;i<4096;i++){
   im.data.set(src.subarray(i*3,i*3+3),4*i);
   im.data[i*4+3]=78;
  }
  pen.putImageData(im,0,0);
 }
 g.drawImage(caveFloor,(x>>1)&63,(y>>1)&63,16,16,x,y,32,32);
}
function drawObject(...args){const [g,k,x,y,o]=args;
 if(drawResidentFloorObject(...args))return;
 const detail=o?.id==='survey-hut'?'shed-mine':k==='ridge-cart'?'minecart':o?.label==='Refugio de los Veleros'?300:null;
 if(detail||(['weeds','wood','rock','log','boulder','chest','board','mailbox','stall','well','trough','minecart'].includes(k)&&!(o?.hp!=null&&o.hp<o.maxHp)&&!o?.open)){
  g.save();g.scale(2,2);
  const drawn=drawTaller(g,detail??k,x/2+8,y/2+14,{rain:o?.rain},o?.time);
  g.restore();
  if(drawn)return;
 }
 if(k==='valley-site'){drawSite(g,x,y,o,drawObject);return}
 if(drawUmbriaObject(g,k,x,y,o,{state:o?.state,season:o?.season,time:o?.time})||
    paintStation(g,k,x,y,{unlocked:o?.state?.albor?.pass,time:o?.time})||drawCityDetail(...args))return;
 if(!drawRelicHouseObject(...args)&&!drawFarmExpansionObject(...args)&&!drawRidgeDetail(...args)&&!drawCoastDetail(...args)&&!drawCarpenter(...args)&&!drawHarbor(...args)&&!drawWorkshop(...args)&&!drawFarmhouseObject(...args)&&!drawFishingSite(...args)&&!drawFarmResource(...args)&&!drawLandmark(...args)&&!drawVillageInteriorObject(...args)&&!drawVillageExterior(...args)&&!sprite(...args))baseObject(...args)}
import {decorateTile,castPixelShadow} from './scenery.mjs';
import {animateWater,paintOpenWater} from './shore-art.mjs';
import {CHAPTERS,loadLandmarks,visit,refresh} from './arrival.mjs';
import * as W from './workshop.mjs';
import {drawWorkshop} from './workshop-art.mjs';
import {drawLandmark} from './landmarks-art.mjs';
import {KIT_TOOLS,loadKit,hasTool,buyKitTool,kitEntry,equipBeltSlot,equipKitItem,clearKitSelection} from './kit.mjs';
import {renderInventory,renderBelt} from './inventory-ui.mjs';
import {drawPortrait,PORTRAIT_W,PORTRAIT_H} from './portraits.mjs';
import {drawVillaPortrait} from './villa-actors.mjs';
import {drawGeneratedPortrait, generatedNeighborsReady} from './generated-neighbors.mjs';
import {voiceMood,spriteMood} from './conversation-art.mjs';
import {villageVoice} from './village-voices.mjs';
import {panelEmblems,mapEmblem,itemEmblem} from './ui-icons.mjs';
import {atlasLamp,eveningLight,localEmission,shadeValley} from './local-light.mjs';
import {addStreetLights,drawStreetLamp} from './street-lights.mjs';
const $=id=>document.getElementById(id);
const ui=Object.fromEntries(['world','area','calendar','clock','money','quest-text','energy','energy-text','health','toast','taskline','near-label','journal','map','bag','act','joystick','thumb','hotbar','panel','panel-kicker','panel-title','panel-body','close','splash','start'].map(id=>[id,$(id)]));
const output=ui.world.getContext('2d',{alpha:false});
const worldPixels=document.createElement('canvas');
const ctx=worldPixels.getContext('2d',{alpha:false});
const key='valle-del-alisio-prueba-041-v1', keys=new Set();
let saved=null;try{saved=JSON.parse(localStorage.getItem(key))}catch{}
migrateCast(saved);
W.registerWorkshop();installRelics(E.ITEMS);registerAlborItems(E.ITEMS);
for(const d of VILLAGE_DOORS){
 const m=MAPS[d.map]||OUTDOOR_MAPS[d.map];
 if(!m)continue;
 const old=m.objects.find(o=>o.x===d.x&&o.y===d.y&&o.hitbox);
 if(old)Object.assign(old,{...d,action:'door',label:'Entrar · '+d.label});
 else m.objects.push({id:d.to,kind:d.map==='town'?'archive-front':'light-front',solid:true,hitbox:d.map==='town'?{x:d.x-1,y:d.y-1,w:3,h:2}:{x:d.x-1,y:d.y-1,w:2,h:2},...d,action:'door',label:'Entrar · '+d.label,opts:{venue:d.to,...d.opts}});
}
MAPS.house.objects=MAPS.house.objects.filter(o=>!['sleep','chest','craft'].includes(o.action)&&!['bench','flower'].includes(o.kind)).map(o=>o.action==='travel'?{...o,kind:'room-exit'}:o).concat(FARMHOUSE_OBJECTS);
installStation(MAPS.town);installAlborResidents(CITY_MAPS);
const noraRoom=makeNoraRoom();
installNora(OUTDOOR_MAPS['pine-pass']);
installRidge(MAPS.ridge);installCoast(MAPS.beach);installRouteResidents(OUTDOOR_MAPS);
const northTerrain=new Set(['tree','pine','rock','wood','weeds','bush','flower']);
MAPS.farm.objects=MAPS.farm.objects.filter(o=>!northTerrain.has(o.kind)||(!isTerraceTile(o.x,o.y)&&!(o.x>=33&&o.x<=35&&o.y>=2&&o.y<=3)));
MAPS.farm.objects.push({...FARM_FEATURES.terrace.object},{...FARM_FEATURES.cave.object});
const {room:relicRoom,door:relicDoor}=createRelicHouse();
OUTDOOR_MAPS[relicDoor.map].objects.push(relicDoor);
for(const o of relicSites())OUTDOOR_MAPS[o.map]?.objects.push(o);
addStreetLights(OUTDOOR_MAPS,canWalk);
installSites(OUTDOOR_MAPS);
const HOME_INTERIORS=buildResidentInteriors(residentHomeSites,site=>{
 const origin=ORIGINS[site.map];return {x:site.x-origin.x,y:site.y-origin.y};
});
const eveningWalks=new Map(),neighborMotion=createNeighborMotion();
let neighborScope=null,neighborSchedule=-1;
const UPPER_INTERIORS=buildResidentUpperFloors({...VILLAGE_INTERIORS,...HOME_INTERIORS});
const specialRooms={[FARM_CAVE.id]:FARM_CAVE,[NORA_ROOM]:noraRoom,[RELIC_HOUSE_ID]:relicRoom,...HOME_INTERIORS,...UPPER_INTERIORS};
const indoors=id=>isVillageInterior(id)||Object.hasOwn(specialRooms,id)||CITY_MAPS[id]?.indoors===true;
const mapFor=id=>CITY_MAPS[id]||specialRooms[id]||VILLAGE_INTERIORS[id]||OUTDOOR_MAPS[id]||MAPS[id]||null;
const exterior=id=>id==='trail'||isOverworld(id);
const city=id=>Object.hasOwn(CITY_MAPS,id);
const worldPos=(id,x,y)=>isOverworld(id)?toWorld(id,x,y):{x,y};

const state=saved?E.loadGame(saved):E.newGame();
loadLife(state,saved);loadAlbor(state,saved);loadPersonalQuests(state,saved);
state.umbriaOpen=saved?.umbriaOpen===true;
state.umbriaShrineOpen=saved?.umbriaShrineOpen===true;
state.umbriaCacheOpen=state.umbriaShrineOpen&&saved?.umbriaCacheOpen===true;
state.chatTurns=Object.fromEntries(E.NPCS.filter(n=>{
 const mark=saved?.chatTurns?.[n.id];return mark?.day===state.day&&Number.isInteger(mark.turn)&&mark.turn>=0&&mark.turn<=200;
}).map(n=>[n.id,{...saved.chatTurns[n.id]}]));
loadNora(state,saved);loadRelics(state,saved);if(state.houseAnnex)installAnnex(MAPS.house);
// Named districts keep local coordinates, even when they move in the atlas.
if(saved&&mapFor(saved.location))state.location=saved.location;
if(saved&&(city(saved.location)&&!state.albor.pass||saved.location==='albor-gallery'&&!state.albor.gallery))
 Object.assign(state,{location:STATION_ARRIVAL.map,x:STATION_ARRIVAL.x,y:STATION_ARRIVAL.y});
// 0.33 moved every district to the master-plan atlas: trail saves from 0.32 are re-anchored to local coordinates.
if(saved?.location==='trail'){const p=placeTrailSave(saved,state);Object.assign(state,p?.location&&p.location!=='trail'?p:{location:'farm',x:17,y:9});}
if(!saved)Object.assign(state,{x:SPAWN.x,y:SPAWN.y,location:SPAWN.map});
else if(state.location!=='mine'&&!mapFor(state.location)&&state.location!=='trail')Object.assign(state,{x:SPAWN.x,y:SPAWN.y,location:SPAWN.map});
if(state.location==='farm'&&!resourceCleared(state.x,state.y))Object.assign(state,farmLanding(state.x,state.y,state));
// 0.33: the plaza was recomposed. Old positions move to the same house or the nearest legitimate tile.
if(saved&&state.location==='town'&&!(saved.plazaVersion>=PLAZA_VERSION))Object.assign(state,migratePlazaPosition(state.x,state.y,(x,y)=>canWalk(MAPS.town,x,y,state)));
state.plazaVersion=PLAZA_VERSION;
if(!exterior(state.location)&&state.location!=='mine'&&state.location!=='house'){
 const m=mapFor(state.location);
 if(m&&!canWalk(m,state.x,state.y,state))Object.assign(state,m.spawn);
}else if(exterior(state.location)&&state.location!=='trail'&&state.location!=='farm'&&(!umbriaPassable(mapFor(state.location),state.x,state.y,state)||!canWalk(mapFor(state.location),state.x,state.y,state))){
 const m=mapFor(state.location);let best=null,d=Infinity;
 for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++){
   const dist=Math.abs(state.x-x)+Math.abs(state.y-y);
   if(dist<d&&umbriaPassable(m,x,y,state)&&canWalk(m,x,y,state)){d=dist;best={x,y};}
 }
 Object.assign(state,best||m.spawn);
}
state.bridge=!!saved?.bridge;
state.expanded=!!saved?.expanded;
state.craftTally=saved?.craftTally||0;
state.fishing=null;
W.loadWorkshop(state,saved);loadLandmarks(state,saved);loadKit(state,saved);
if(state.location==='mine'&&!state.mine.floor)state.location='ridge';
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h));
const mobile=matchMedia('(pointer:coarse)').matches;
let reduced=settings.reduced,running=false;
const nf=new Intl.NumberFormat('es-ES');
let tool='none',seed=E.CROPS[saved?.selectedSeed]?.id||null,decor=null;
const toolName={none:'A pie',auto:'Auto',harvest:'Recoger',plant:'Sembrar',clear:'Hacha',hoe:'Azada',water:'Regadera',pickaxe:'Pico',sword:'Espada',rod:'Caña'};
if(state.kit.equipped){
 const item=equipKitItem(state,state.kit.equipped);
 if(item.ok){tool=item.action||'none';seed=item.seed||seed;decor=item.decor||null;}
}
const dirs={ArrowUp:[0,-1,'up'],KeyW:[0,-1,'up'],ArrowDown:[0,1,'down'],KeyS:[0,1,'down'],ArrowLeft:[-1,0,'left'],KeyA:[-1,0,'left'],ArrowRight:[1,0,'right'],KeyD:[1,0,'right']};
const foot=()=>worldPos(state.location,state.x,state.y);
let face='down',vX=foot().x,vY=foot().y,camX=0,camY=0,lastStep=-1e6,moveLock=0,stroke=null,phase=0,stepRun=false,started=!!saved,last=performance.now(),lastHUD=0,lastSave=0,lastClock=0,lastMine=0,toastUntil=0;
let route=[],nextAction=null,tap=null,stick=null,vJoy=[0,0],hover=null,lastInteract='',panel=null,context=null,fishingStart=0,retrieval=null,fishPointer=null,fishWindow=null,damagedUntil=0,particles=[],frameTime=0;
let arcadeRun=null;
let prologue=null,conversation=null,inventorySlot=-1,rest=null,wakeUntil=0,stepDistance=0;
let magnification=2,viewW=420,viewH=300;
const distance=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
const here=()=>({x:state.x,y:state.y});
const priceText=cost=>Object.entries(cost).map(([k,n])=>k==='money'?nf.format(n)+' soles':nf.format(n)+' × '+(E.ITEMS[k]?.name.toLowerCase()||k)).join(' + ');
const seasonName=()=>E.SEASONS.find(a=>a.id===state.season)?.name||'Primavera';
const trailMap={id:'trail',name:'Senderos del Alisio',objects:[],exits:[]};
const currentMap=()=>state.location==='trail'?trailMap:mapFor(state.location)||getMap(state.location);
const mine=()=>state.location==='mine';
function save(){
 if(!started)return;
 try{
  const c=state.location==='trail'?{worldX:state.x,worldY:state.y,atlasVersion:ATLAS_VERSION}:null;
  localStorage.setItem(key,JSON.stringify({...state,...c,detalle:1,wx:foot().x,wy:foot().y,selectedSeed:seed,feet:{map:state.location,x:vX,y:vY}}));
 }catch{}
}
function toast(message,past=2400){
 if(!message)return;
 ui.toast.textContent=message;ui.toast.hidden=false;toastUntil=performance.now()+past;
}
function react(result,ms=1750){toast(result?.message,ms);paintBelt();updateHUD();save();return !!result?.ok;}
function el(tag,text,cl){const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cl)e.className=cl;return e}
function card(title,text){const root=el('section',null,'card');root.append(el('h3',title));if(text)root.append(el('p',text));ui['panel-body'].append(root);return root}
function btn(root,label,func,{off=false,secondary=false}={}){
 const b=el('button',label,secondary?'secondary':null);b.type='button';b.disabled=off;b.addEventListener('click',func);root.append(b);return b
}
function row(root){const r=el('div',null,'panel-row');root.append(r);return r}
function pos(x,y){state.x=x;state.y=y;({x:vX,y:vY}=foot());camX=vX*T-viewW/2;camY=vY*T-viewH/2;}
function fade(){stroke=null;phase=0;stepDistance=0;particles=[];hover=null;route=[];nextAction=null;moveLock=performance.now()+210;lastStep=moveLock;updateHUD();save()}
function travel(ex){
 if(!ex||!mapFor(ex.to))return;
 const dest=exterior(ex.to)?arrive(state,ex.to,ex.tx,ex.ty,state.location):{location:ex.to,x:ex.tx,y:ex.ty};
 state.location=dest.location;notePersonalQuestEvent(state,'visit',state.location);pos(dest.x,dest.y);fade();toast(currentMap().name,1700);
}
function getMine(x,y){
 if(x===20&&y>=22&&y<=24)return {kind:'portal',action:'outside',label:'Volver a la superficie',x,y};
 if(x===20&&y===4)return {kind:'portal',action:'descend',label:state.mine.opened?'Bajar al siguiente piso':'Escalera bloqueada',x,y};
 const enemy=state.mine.enemies.find(a=>a.hp&&a.x===x&&a.y===y);
 const node=state.mine.nodes.find(a=>a.hp&&a.x===x&&a.y===y);
 if(enemy)return {action:'combat',label:enemy.type==='bat'?'Murciélago':enemy.type==='spirit'?'Espíritu de sal':'Baba de musgo',x,y,entity:enemy};
 if(node)return {action:'ore',label:E.ITEMS[node.type]?.name||'Mineral',x,y,entity:node};
 return null;
}
const coopSite={x:25,y:6,action:'coop',label:'Gallinero'};
const impactMarks=new Map();
const nature=[
 ['river','wood',12,6],['river','wood',13,12],['river','wood',9,22],['river','wood',17,12],['river','wood',8,26],['river','reed',17,18],
 ['ridge','stone',12,14],['ridge','stone',19,14],['ridge','stone',22,15],['ridge','stone',25,10],['ridge','stone',26,18],['ridge','wood',6,16],
 ['farm','wood',24,7],['farm','stone',24,21],['beach','stone',18,20],['beach','reed',15,22],
 ['orchard-road','wood',23,20],['orchard-road','reed',27,17],['pine-pass','stone',22,19],['pine-pass','wood',11,17],
 ...UMBRIA_FORAGE.map(o=>[o.map,o.item,o.x,o.y])
].map(([map,type,x,y],i)=>({id:type+'-'+i,map,x,y,action:'forage',type:type==='reed'?'fiber':type,kind:({wood:'wood',stone:'rock',reed:'weeds'})[type],label:({wood:'Leña caída',stone:'Piedras sueltas',reed:'Juncos'})[type]}));
populate(OUTDOOR_MAPS,nature);
function visibleObject(o,map){
 const residence=o.npc&&residentHomeById[o.npc];
 if(residence&&homeTime(state.minute)){
  return map===residentHomeInterior(residence)&&!o.away&&!eveningWalks.has(o.npc);
 }
 if(o.npc&&secondShift(state,o.npc))return !!o.resident;
 return !o.away&&!(o.action==='relic-pickup'&&relicIsCollected(state,o.relic))&&(!o.npc||!isOverworld(map)||!villagerIndoors(o.npc,state.minute));
}
function neighborTarget(actor){
 if(!actor)return null;
 const {source,pose}=actor,org=ORIGINS[source.map];
 return {...source,map:source.map,x:Math.round(pose.x)-(org?.x??0),y:Math.round(pose.y)-(org?.y??0)};
}
function trackedNeighbor(o,map){return !!(o?.npc&&neighborScope===(exterior(map)?'valley':map)&&neighborMotion.has(o.npc));}
function neighborCanPass(source,x,y){
 if(source.indoor){
  const m=mapFor(source.map);
  return !!m&&canWalk(m,x,y,state)&&!exitAt(m,x,y)
   &&!m.objects.some(o=>o.action&&o.x===x&&o.y===y&&!o.npc);
 }
 const c=worldCell(x,y,state),use=entryAt(x,y);
 return !!c?.walkable&&c.map===source.map&&c.ground!=='stair'
    &&!c.apron&&(!use||use.npc===source.npc)&&walkable(c.x,c.y,c.map);
}
function tickNeighbors(now,dt){
 const outside=exterior(state.location),zone=outside?'valley':state.location;
 if(neighborScope!==zone||neighborSchedule!==lastSchedule){
  neighborScope=zone;neighborSchedule=lastSchedule;
  const list=outside?residentMotionSources():
   (mapFor(zone)?.objects||[]).filter(o=>visibleObject(o,zone)).map(o=>({...o,map:zone,indoor:true}));
  neighborMotion.sync(zone,list.filter(o=>residentHomeById[o.npc]),now,neighborCanPass);
 }
 neighborMotion.tick(now,dt,{canPass:neighborCanPass,player:{x:vX,y:vY},
   freezeId:conversation?.npc.id,enabled:!reduced&&!ui.panel.open});
}
function targetAt(x,y,map=state.location){
 if(map==='mine')return getMine(x,y);
 if(map==='trail')return null;
 const place=mapFor(map);
 if(!place)return null;
 const machine=map==='farm'&&W.machineAt(state,x,y);
 if(machine)return {x,y,action:'machine',label:W.MACHINES[machine].name+(W.jobAt(state,x,y)?.status==='ready'?' · listo':''),machine};
 if(map==='farm'){
  const orchard=E.treeAt(state,x,y);
  if(orchard)return {x,y,action:'orchard',label:orchard.ripe?'Recoger '+orchard.fruitName:orchard.name,orchard};
  const item=wildResource(x,y);
  if(item&&!resourceCleared(x,y))return {x,y,action:'resource',resource:item.kind==='rock'?'rock':'tree',label:item.kind==='rock'?'Roca · Pico':'Árbol · Hacha'};
 }
 if(map==='farm'&&state.coop&&x===coopSite.x&&y===coopSite.y)return coopSite;
 if(neighborScope===(exterior(map)?'valley':map)){
  const p=worldPos(map,x,y),local=neighborTarget(neighborMotion.at(p.x,p.y));
  if(local?.map===map)return local;
 }
 if(exterior(map)){
  const p=worldPos(map,x,y),v=entryAt(p.x,p.y);
  if(trackedNeighbor(v,map))return null;
  if(!v||!visibleObject(v.original,v.map)||v.action==='forage'&&state.foraged[v.id]&&state.day-state.foraged[v.id]<2)return null;
  return v.action?v:identify(v,v.map);
 }
 return place.objects.find(o=>o.action&&o.x===x&&o.y===y&&visibleObject(o,map)&&!trackedNeighbor(o,map)&&!(exterior(map)&&o.action==='travel'))
   ||nature.find(o=>o.map===map&&o.x===x&&o.y===y&&(!state.foraged[o.id]||state.day-state.foraged[o.id]>=2))
   ||(farmTile(x,y,map)?null:identify(place.objects.find(o=>o.x===x&&o.y===y&&!o.action),map));
}
function farmTile(x,y,map=state.location){
 return (map==='farm'&&E.tileAt(state,x,y))||null;
}
function landAt(x,y,map=state.location){
 if(map==='mine')return x>=5&&x<=34&&y>=4&&y<=25?'mine':'mineWall';
 if(exterior(map)){const p=worldPos(map,x,y);return worldCell(p.x,p.y,state)?.ground||'wall'}
 return groundAt(mapFor(map)||getMap(map),x,y,state);
}
function wildResource(x,y){
 return worldCell(218+x,17+y,state)?.resource;
}
function resourceCleared(x,y){
 const o=wildResource(x,y);
 return !!o&&(o.kind==='rock'?E.rockGone(state,x,y):E.felled(state,x,y));
}
function walkable(x,y,map=state.location){
 if(map==='mine')return landAt(x,y,map)==='mine'&&!state.mine.nodes.some(a=>a.hp&&a.x===x&&a.y===y)&&!state.mine.enemies.some(a=>a.hp&&a.x===x&&a.y===y);
 if(exterior(map)){
  const p=worldPos(map,x,y),c=worldCell(p.x,p.y,state);
  if(!c?.walkable)return false;
  if(c.map!=='farm')return true;
  const t=farmTile(c.x,c.y,'farm');
  return (!c.resource||resourceCleared(c.x,c.y))&&!E.treeAt(state,c.x,c.y)&&!['fence','flowerpot'].includes(t?.decor)&&!W.machineAt(state,c.x,c.y);
 }
 const m=mapFor(map);if(!m||!umbriaPassable(m,x,y,state))return false;
 const felled=map==='farm'&&resourceCleared(x,y);
 if(!felled&&!canWalk(m,x,y,state))return false;
 const tile=farmTile(x,y,map);
 return !(map==='farm'&&E.treeAt(state,x,y))&&tile?.decor!=='fence'&&tile?.decor!=='flowerpot'&&(!W.machineAt(state,x,y)||map!=='farm'||(map===state.location&&x===state.x&&y===state.y));
}

function front(){
 const d=Object.values(dirs).find(a=>a[2]===face)||[0,1];
 return {x:state.x+d[0],y:state.y+d[1]};
}
function waterAction(x,y){
 if(tool!=='rod'&&tool!=='auto')return null;
 if(!hasTool(state,'rod'))return null;
 const land=(a,b)=>landAt(a,b,state.location);
 return fishingTarget(state.location,here(),{x,y},land,(a,b)=>walkable(a,b,state.location));
}
function autoTarget(){
 if(exterior(state.location)){
  const hereNow=foot(),door=entryAt(hereNow.x,hereNow.y);
  if(door&&(door.action==='resident-home'||residentHomeSites.some(h=>h.existing===door.to&&h.x===hereNow.x&&h.y===hereNow.y)))return door;
 }
 const f=front();
 let o=targetAt(f.x,f.y);
 if(o)return o;
 const water=waterAction(f.x,f.y);if(water)return water;
 if(farmTile(f.x,f.y)&&(tool!=='none'||decor))return {...f,action:'farm',label:'Trabajar la tierra'};
 o=targetAt(state.x,state.y);
 if(o)return o;
 if(exterior(state.location)){
  for(const [u,v] of [[0,1],[0,-1],[1,0],[-1,0]]){
   const a=targetAt(state.x+u,state.y+v);if(a&&a.map===state.location)return a;
  }
  return null;
 }
 const close=mine()?[]:currentMap().objects.filter(a=>visibleObject(a,state.location)&&!trackedNeighbor(a,state.location)&&a.action&&distance(a,here())<=1&&a.action!=='travel');
 return close[0]||null;
}
function stepInWorld(x,y,dx,dy){
 const b=worldCell(x+dx,y+dy,state);
 return b?.walkable&&(b.map!=='farm'||walkable(b.x,b.y,b.map))?b:null;
}
function startStroke(action,x,y,apply){
 const now=performance.now()
 stroke=arm(action,x,y,now,apply)
 moveLock=stroke.end
 lookAt(x,y)
}
function updateStroke(now){
 if(!stroke)return
 const {x,y,action,end}=stroke
 const r=commit(stroke,now)
 if(r){
  react(r,1450)
  if(r.fainted){travel({to:'ridge',tx:27,ty:11});return}
  if(!r.ok){stroke=null;moveLock=now;return}
  if(r.kind&&r.hp!=null){impactMarks.set(x+','+y,{until:now+(r.gone&&r.kind==='tree'?690:r.shakeMs||300),born:now,kind:r.kind,gone:r.gone,hp:r.hp,max:r.maxHp});}
  if(!reduced&&action==='clear'&&r.gone&&r.kind==='tree'){
   for(let i=0;i<15;i++)particles.push({x:x*T+16+Math.sin(i*7)*24,y:y*T-16-i*2,b:now,
    dx:Math.cos(i)*48,dy:3+i*2,color:i%2?'#70ae3a':'#c6da51',leaf:true})
  }
  play(({water:730,plant:460,pickaxe:990,sword:580})[action]||178)
  const palette=({water:['#90dbf7','#e8fffe'],sword:['#fff4cd','#ff9d38'],pickaxe:['#fff4cd','#ff9d38'],clear:['#a35c2e','#ffd088'],harvest:['#95cb40','#ffed83']})[action]||['#a85e3a','#d98b59']
  for(let i=0;i<(reduced?0:r.chipCount||10);i++){
   const angle=i*2.4,speed=14+Math.random()*32
   particles.push({x:x*T+16,y:y*T+18,b:now,dx:Math.cos(angle)*speed,dy:Math.sin(angle)*speed*.5-40,color:palette[i%2]})
  }
 }
 if(now>=end)stroke=null
}
function allowed(id,requireSelection=false){
 if(!hasTool(state,id)){toast('Consigue '+toolName[id].toLowerCase()+' en el pueblo.');return false;}
 if(requireSelection&&tool!==id&&tool!=='auto'){toast('Equipa '+toolName[id].toLowerCase()+' en el cinturón.');return false;}
 return true;
}
function work(x,y){
 const t=farmTile(x,y);
 if(!t){toast('Trabaja dentro de la finca.');return}
 let action=tool;
 if(decor)action=decor==='fertilizer'?'fertilize':E.ORCHARD[decor]?'plantTree':'build';
 else if(t.decor&&tool==='clear')action='remove';
 else if(tool==='none'){toast('Equipa una herramienta o una especie de semilla desde el Inventario.');return}
 else if(tool==='rod'||tool==='sword'){toast(tool==='rod'?'Acércate a la orilla o ponte sobre un embarcadero.':'Usa la espada en la mina.');return}
 else if(action==='auto')action=t.debris?'clear':t.crop&&t.age>=E.CROPS[t.crop].days?'harvest':t.crop?'water':!t.tilled?'hoe':'plant';
 else if(action==='pickaxe'){
   if(!['stone','boulder'].includes(t.debris)){toast('El pico sirve para quitar piedras y romper vetas.');return;}
   action='clear';
 }
 const stone=['stone','boulder'].includes(t.debris);
 const required=action==='clear'?(stone?'pickaxe':'clear'):action==='remove'?'clear':action==='hoe'||action==='water'?action:null;
 if(required&&!allowed(required,true))return;
 if(action==='build'&&W.MACHINES[decor]&&(!canWalk(currentMap(),x,y,state)||(x===state.x&&y===state.y))){toast('Elige una casilla libre para colocar la máquina.');return}
 if(action==='build'&&W.MACHINES[decor]&&t.compost){toast('Guarda ese bancal abonado para el cultivo.');return}
 if(action==='plantTree'&&(!walkable(x,y)||(x===state.x&&y===state.y))){toast('Elige tierra libre, sin plantarte encima.');return}
 const chosen=action==='build'||action==='plantTree'?decor:action==='plant'?seed:null;
 if(action==='plant'&&!chosen){toast('Elige una especie de semilla en el Inventario.');return}
 if(action==='plant'&&!E.itemCount(state,chosen)){toast('Se te han acabado: '+E.ITEMS[chosen].name.toLowerCase()+'. Elige otras o compra más en La Alacena.');return}
 const pose=action==='clear'&&stone?'pickaxe':action==='plantTree'?'plant':action;
 startStroke(pose,x,y,()=>{
  const wasPaved=t.decor==='path';
  const result=action==='plantTree'?E.plantTree(state,x,y,chosen):E.farmAction(state,x,y,action,chosen)
  if(result.ok&&wasPaved!==(t.decor==='path'))pavingRevision++;
  if(decor&&!E.itemCount(state,decor)){decor=null;tool='none';clearKitSelection(state);}
  return result
 })
}
function doAction(o=autoTarget()){
 if(!started||prologue||rest||conversation||ui.panel.open||stroke)return;
 if(!o){toast(mine()?'Acércate a una veta o una criatura.':'Acércate a algo y mira hacia ello.');return}
 if(o.type==='forestGate'){openPanel('umbriaGate',o);return}
 if(o.action==='explore'){
   if(distance(o,here())<=1&&(!o.map||o.map===state.location))openPanel('explore',o);
   return;
 }
 if(o.action==='farm'){work(o.x,o.y);return}
 if(o.action==='resource'){
   const toolId=o.resource==='tree'?'clear':'pickaxe';
   if(!allowed(toolId,true))return;
   startStroke(toolId,o.x,o.y,()=>E.hitResource(state,o.x,o.y,o.resource));return;
 }
 if(o.action==='orchard'){
   const t=E.treeAt(state,o.x,o.y);if(!t)return;
   if(tool==='clear'){if(!allowed('clear',true))return;startStroke('clear',o.x,o.y,()=>E.removeTree(state,o.x,o.y));}
   else if(t.ripe)startStroke('harvest',o.x,o.y,()=>E.harvestTree(state,o.x,o.y));
   else toast(t.mature?'Este frutal da fruta en '+E.SEASONS.find(z=>z.id===t.season)?.name.toLowerCase()+'.':'Le quedan '+t.daysLeft+' días para crecer. No necesita riego.');
   return;
 }
 if(o.action==='forage'){startStroke('harvest',o.x,o.y,()=>E.forage(state,o.id,o.type));return}
 if(o.action==='machine'){openPanel('machine',o);return}
 if(o.action==='landmark'){
   notePersonalQuestEvent(state,'inspect',o.id);
   if(visit(state,o.id))toast('Nuevo lugar anotado en el Cuaderno.',1900);
   openPanel('landmark',o);save();return;
 }
 if(o.action==='coop'){openPanel('coop',o);return}
 if(o.map&&o.map!==state.location&&o.map!=='trail')return;
 if(o.action==='door'&&o.to==='albor-gallery'&&!state.albor.gallery){openPanel('gallery-entry',o);return}
 if((o.action==='door'||o.action==='resident-home')&&exterior(state.location)){openPanel('threshold',o);return}
 if(o.action==='door'||o.action==='travel'||o.action==='resident-stair'){travel(o);return}
 if(o.action==='city-train'){openPanel('city-train');return}
 if(o.action==='city-return'){openPanel('city-return');return}
 if(o.action==='city-arcade'){arcadeRun=null;openPanel('albor-arcade');return}
 if(o.action==='city-market'){openPanel('albor-market');return}
 if(o.action==='city-gallery'){openPanel('albor-gallery');return}
 if(['umbriaGate','umbriaShrine','umbriaCache'].includes(o.action)){openPanel(o.action,o);return}
 if(o.action==='plaza-inspect'){if(notePersonalQuestEvent(state,'inspect',o.id))save();toast(plazaRemark(o,state),3900);return}
 if(o.action==='interior-note'||o.action==='notice'){if(notePersonalQuestEvent(state,'inspect',o.id))save();toast(o.text||o.description||o.label,3900);return}
 if(o.action==='relic-pickup'){react(collectRelic(state,o.relic),3400);return}
 if(o.action==='relic-display'){openPanel('relic-display',o);return}
 if(o.action==='tidepool'){
   const check=poolStatus(state,o);
   if(!check.ok){toast(check.label,3500);return;}
   startStroke('harvest',o.x,o.y,()=>E.forage(state,o.id,'shell'));return;
 }
 if(o.action==='carpenter'){openPanel('carpenter',o);return}
 if(o.action==='workroom-rest'){react(eatAnnex(state));return}
 if(o.action==='farm-terrace'||o.action==='farm-cave-upgrade'){
   openPanel('farm-feature',o.action==='farm-terrace'?'terrace':featureOpen(state,'cave')?'mycology':'cave');return;
 }
 if(o.action==='farm-cave-door'){travel(o);return}
 if(o.action==='farm-cave-harvest'){react(harvestCave(state,o.bed),3000);return}
 if(o.action==='mine'){openPanel('entrance',o);return}
 if(o.action==='outside'){react(E.leaveMine(state));travel({to:'ridge',tx:27,ty:11});return}
 if(o.action==='descend'){
   const r=E.descend(state);react(r);if(r.ok){pos(20,23);fade()}return;
 }
 if(o.action==='combat'||o.action==='ore'){
   if(distance(here(),o)>2){toast('Acércate un poco más.');return}
   const action=o.action==='combat'?'sword':'pickaxe';
   if(!allowed(action,true))return;
   startStroke(action,o.x,o.y,()=>E.mineAction(state,action,o.x,o.y));return
 }
 if(o.action==='talk'){
   const pose=trackedNeighbor(o,state.location)&&neighborMotion.pose(o.npc);
   if(pose){
    const p=foot();
    if(Math.abs(Math.round(pose.x)-p.x)+Math.abs(Math.round(pose.y)-p.y)>1){toast('Acércate un poco más.');return;}
   }else if(o.resident&&!currentMap().objects.some(a=>a.npc===o.npc&&distance(a,here())<=1)){toast('Ha cambiado de lugar. Consulta el mapa.');return}
   const r=E.talk(state,o.npc);if(!r.ok){react(r);return}
   notePersonalQuestEvent(state,'talk',o.npc);
   const p=state.chatTurns[o.npc],turn=p?.day===state.day?p.turn:0;
   state.chatTurns[o.npc]={day:state.day,turn:turn>=200?1:turn+1};
   openConversation(o.npc,r.scene?r.message:o.resident?lineFor(state,profiles[o.npc],turn):villageVoice(o.npc,state,r.message,{turn}),r.scene?'memory':'greeting');
   save();return;
 }
 if(o.action==='fish'){if(!allowed('rod',true))return;const spot=waterTarget(o);lookAt(spot.x,spot.y);openPanel('fish',o);return}
 if(o.action==='repair'){openPanel('repair',o);return}
 if(o.action==='home'){travel({to:'house',tx:20,ty:17});return}
 if(['craft','chest','mill'].includes(o.action)){openPanel(o.action,o);return}
 if(o.action==='sleep'){openPanel('sleep',o);return}
 if(o.action==='shipping'){openPanel('shipping',o);return}
 if(o.action==='shop'||o.action==='upgrade'||o.action==='quests'){openPanel(o.action,o);return}
}
function canStepFeet(ax,ay,bx,by){
 const dx=bx-ax,dy=by-ay;
 if(Math.abs(dx)+Math.abs(dy)!==1)return false;
 return exterior(state.location)?!!stepInWorld(ax,ay,dx,dy):walkable(bx,by);
}
function moveFeet(x,y){
 const old={x:vX,y:vY},p=sweep(old,x-vX,y-vY,canStepFeet),c=cellOf(p.x,p.y);
 stepDistance=Math.hypot(p.x-vX,p.y-vY);
 if(stepDistance<.000001)return false;
 vX=p.x;vY=p.y;lastStep=performance.now();
 const outside=exterior(state.location),cell=outside?worldCell(c.x,c.y,state,true):{map:state.location,...c};
 if(!cell)return false;
 const changed=state.location!==cell.map,was=state.location;
 state.location=cell.map;state.x=cell.x;state.y=cell.y;
 if(changed){notePersonalQuestEvent(state,'visit',cell.map);updateHUD();save();}
 const end=!outside&&was!=='mine'&&exitAt(currentMap(),state.x,state.y);
 if(end){travel(end);return true;}
 return true;
}
function beginEveningWalks(now){
 if(!exterior(state.location)||reduced)return;
 const p=foot();
 // Show the real departure to players nearby. Out-of-view schedules update
 // normally; don't run dozens of A* searches on the browser at once.
 const nearby=residentDeparturePoints().map(o=>{
   const live=neighborMotion.pose(o.id);
   return live?{...o,x:Math.round(live.x),y:Math.round(live.y),visual:{x:live.x,y:live.y}}:o;
  }).filter(o=>Math.abs(o.x-p.x)<19&&Math.abs(o.y-p.y)<15)
   .sort((a,b)=>distance(a,p)-distance(b,p)).slice(0,7);
 for(const from of nearby){
  const home=residentHomeById[from.id];
  if(!home||(from.x===home.x&&from.y===home.y))continue;
  const goal={x:home.x,y:home.y};
  if(!worldCell(goal.x,goal.y,state)?.walkable)continue;
  const route=shortestWalk(from,goal,{
   keyOf:(x,y)=>x+y*WORLD_BOUNDS.width,isGoal:()=>true,
   canStep:(x,y,dx,dy)=>!!stepInWorld(x,y,dx,dy)
  });
  if(!route||route.length<2)continue;
  const duration=(route.length-1)*180;
  eveningWalks.set(from.id,{route,born:now,duration,visual:from.visual});
 }
}
function drawEveningDepartures(now,stack,left,right,top,bottom){
 for(const [id,{route,born,duration,visual}] of eveningWalks){
  const along=Math.max(0,Math.min(route.length-1,(now-born)/duration*(route.length-1)));
  const i=Math.min(route.length-2,Math.floor(along)),t=along-i;
  const a=i===0&&visual?visual:route[i],b=route[i+1],x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t;
  if(x<left-1||x>right+1||y<top-2||y>bottom+2)continue;
  const dir=Math.abs(b.x-a.x)>Math.abs(b.y-a.y)?(b.x>a.x?'right':'left'):(b.y>a.y?'down':'up');
  stack.push({kind:'npc',npc:id,x,y,motion:{dir,moving:true,phase:(along/1.05)%1}});
 }
}
function pathTo(x,y,action){
 const outside=exterior(state.location),cell=outside?worldCell(x,y,state,true):null;
 if(outside?!cell:x<0||x>=40||y<0||y>=30)return false;
 const start=foot(),area=state.location;
 if(!action&&(start.x!==x||start.y!==y)&&!(outside?walkable(cell.x,cell.y,cell.map):walkable(x,y)))return false;
 const next=shortestWalk(start,{x,y},{
  reach:action?1:0,
  keyOf:(x,y)=>x+y*WORLD_BOUNDS.width,
  isGoal:(nx,ny)=>!outside||!action?.map||worldCell(nx,ny,state,true)?.map===action.map,
  canStep:(ax,ay,dx,dy)=>{
    if(outside)return !!stepInWorld(ax,ay,dx,dy);
    const nx=ax+dx,ny=ay+dy;
    return walkable(nx,ny,area)&&(mine()||!exitAt(currentMap(),nx,ny)||nx===x&&ny===y);
  }
 });
 if(!next)return false;
 if(action?.npc&&trackedNeighbor(action,area))neighborMotion.hold(action.npc,performance.now()+Math.max(2400,(next.length/5+2)*1000));
 route=next;
 if(route.length&&(Math.abs(vX-start.x)>.05||Math.abs(vY-start.y)>.05))route.unshift(start);
 nextAction=action;
 if(!route.length&&action&&!stroke){nextAction=null;lookAt(action.x,action.y);doAction(action);}
 return true;
}

function waterTarget(o){
 if(o.water)return o.water;
 for(let d=0;d<=5;d++)for(let dx=-d;dx<=d;dx++)for(const dy of [d-Math.abs(dx),Math.abs(dx)-d]){
  if(landAt(o.x+dx,o.y+dy)==='water')return {x:o.x+dx,y:o.y+dy}
 }
 return o
}
function lookAt(x,y){if(x===state.x&&y===state.y)return;face=Math.abs(x-state.x)>Math.abs(y-state.y)?(x>state.x?'right':'left'):(y>state.y?'down':'up')}
function worldTap(cx,cy){
 if(!started||prologue||rest||ui.panel.open||conversation)return;
 const b=ui.world.getBoundingClientRect();
 const px=(cx-b.left)*viewW/b.width+camX,py=(cy-b.top)*viewH/b.height+camY;
 const wx=Math.floor(px/T),wy=Math.floor(py/T);
 const cell=exterior(state.location)?worldCell(wx,wy,state):{x:wx,y:wy,map:state.location};
 if(!cell)return;
 const {x,y,map}=cell;
 const body=neighborScope===(exterior(map)?'valley':map)&&neighborMotion.all().filter(({pose})=>{
   const dx=px-(pose.x*T+16),dy=py-(pose.y*T+29);
   return Math.abs(dx)<T*.42&&dy>=-ACTOR_NATIVE.height*ART_UNITS_PER_PIXEL&&dy<=1;
  }).sort((a,b)=>b.pose.y-a.pose.y)[0];
 let o=body?neighborTarget(body):targetAt(x,y,map);
 if(!o&&map===state.location){
   const f=waterAction(x,y);
   if(f){route=[];nextAction=null;lookAt(f.water.x,f.water.y);doAction(f);return;}
   if((tool==='rod'||tool==='auto')&&landAt(x,y,map)==='water'){toast('Acércate a esa orilla o al embarcadero y vuelve a lanzar.');return;}
 }
 if(!o&&exterior(map)){
  const door=entryAt(wx,wy,true),person=entryAt(wx,wy+1);
  o=person?.npc&&!trackedNeighbor(person,map)?person:door;
 }
 if(!o&&!exterior(map)&&map!=='mine'){
   const objects=mapFor(map)?.objects||[];
   const villagers=objects.filter(v=>{
     if(!v.npc||!visibleObject(v,map)||trackedNeighbor(v,map))return false;
     const q=worldPos(map,v.x,v.y),dx=px-(q.x*T+16),dy=py-(q.y*T+29);
     return Math.abs(dx)<T/2&&dy>=-ACTOR_NATIVE.height*ART_UNITS_PER_PIXEL&&dy<=1;
   });
   const buildings=objects.filter(v=>v.action&&v.hitbox);
   o=villagers.sort((a,b)=>b.y-a.y)[0]
     ||buildings.find(b=>x>=b.hitbox.x&&x<b.hitbox.x+b.hitbox.w&&y<=b.y&&y>=b.y-2)
     ||(!farmTile(x,y,map)?objects.find(b=>b.action==='landmark'&&b.x===x&&y>=b.y-1&&y<b.y):null)||null;
 }
 if(o?.action==='travel')o=null;
 if(!o&&farmTile(x,y,map)&&(tool!=='none'||decor))o={x,y,action:'farm'};
 if(o)o={...o,map:o.map||map};
 const goal=o?worldPos(o.map,o.x,o.y):{x:wx,y:wy};
 if(!pathTo(goal.x,goal.y,o))toast('No hay camino hasta aquí.');
}
function openPanel(mode,value=null){
 if(prologue||rest||stroke?.apply)return;
 if(conversation)endConversation(false);
 panel=mode;context=value;keys.clear();route=[];nextAction=null;clearStick();
 renderPanel();if(!ui.panel.open)ui.panel.showModal();
}
function milestones(host,items){
 const ul=el('ul',null,'milestones');
 for(const {label,current,total,met} of items)ul.append(el('li',label+(total===1?'':' · '+Math.min(current,total)+' / '+total),met?'met':''));
 host.append(ul);
}
const passProgress=()=>({quests:completedPersonalQuestCount(state),best:Math.max(...Object.keys(state.skills).map(id=>E.level(state,id)))});
function takeTrain(toCity){
 ui.panel.close();
 E.tick(state,25);
 if(toCity)travel(CITY_ARRIVAL);
 else travel({to:STATION_ARRIVAL.map,tx:STATION_ARRIVAL.x,ty:STATION_ARRIVAL.y});
}
const shrineCost=Object.freeze({stone:6,lantern:1});
function lightIcon(light){
 const icon=el('span');icon.setAttribute('aria-hidden','true');
 icon.innerHTML='<svg viewBox="0 0 16 16" shape-rendering="crispEdges"><path fill="'+light.ink+'" d="'+light.glyph+'" fill-rule="evenodd"/></svg>';
 return icon;
}
function renderArcade(){
 const status=arcadeStatus(state),round=status.next;
 const b=card(status.finished?'Reto de hoy completado':'Ronda '+round+' de 3',
  status.finished?'La próxima jornada habrá otra secuencia.':'Mira las luces y repítelas en orden. Puedes practicar gratis; no se apuesta dinero ni se compran fichas.');
 if(status.finished)return;
 if(arcadeRun?.round!==round)arcadeRun=null;
 if(!arcadeRun){
  btn(b,'Ver la secuencia',()=>{arcadeRun={round,reveal:true,typed:[]};renderPanel();});return;
 }
 if(arcadeRun.reveal){
  const ribbon=el('div',null,'arcade-pattern');
  for(const id of arcadeSequence(state,round)){
   const light=LIGHTS.find(x=>x.id===id),chip=el('span',null,'light');
   chip.append(lightIcon(light),el('b',light.label));ribbon.append(chip);
  }
  b.append(ribbon);
  btn(b,'Ocultar y jugar',()=>{arcadeRun.reveal=false;renderPanel();ui['panel-body'].querySelector('.arcade-choice')?.focus();});
 }else{
  const total=arcadeSequence(state,round).length;
  b.append(el('p','Luces elegidas: '+arcadeRun.typed.length+' de '+total+'.','albor-kicker'));
  const r=row(b);
  for(const light of LIGHTS){
   const key=btn(r,light.label,()=>{
    arcadeRun.typed.push(light.id);
    if(arcadeRun.typed.length===total){
      const result=finishArcadeRound(state,round,arcadeRun.typed);
      arcadeRun=null;react(result,3200);renderPanel();
    }else{
     renderPanel();ui['panel-body'].querySelector('[data-light="'+light.id+'"]')?.focus();
    }
   });
   key.classList.add('arcade-choice');key.dataset.light=light.id;key.prepend(lightIcon(light));
  }
  btn(b,'Volver a mirar',()=>{arcadeRun.reveal=true;arcadeRun.typed=[];renderPanel();},{secondary:true});
 }
}
function renderPanel(){
 const body=ui['panel-body'];body.replaceChildren();
 const set=(sub,title)=>{ui['panel-kicker'].textContent=sub;ui['panel-title'].textContent=title};
 body.dataset.mode=panel;ui.panel.dataset.mode=panel;
 const crest=document.getElementById('panel-crest');
 if(crest)crest.innerHTML='<svg viewBox="0 0 24 24" shape-rendering="crispEdges">'+(panelEmblems[panel]||panelEmblems[({grocer:'shop',smith:'upgrade',machine:'craft',landmark:'map',carpenter:'craft','farm-feature':'craft','relic-display':'journal',personal:'journal','personal-log':'journal','city-train':'map','city-return':'map','albor-market':'shop','albor-gallery':'journal','albor-arcade':'map',umbriaGate:'map',umbriaShrine:'landmark',umbriaCache:'chest'})[panel]]||panelEmblems.journal)+'</svg>';
 if(panel==='explore'){
   set(currentMap().name,context.label);
   const detail=explore(state,context);
   const host=card(context.label,detail.text);
   for(const action of detail.actions)btn(host,action.label,()=>{
    if(!ui.panel.open)return;
    const result=action.run();
    ui.panel.close();
    if(result?.to){
     const m=mapFor(result.to);
     if(!exterior(result.to)&&!canWalk(m,result.tx,result.ty,state)){toast('El destino está ocupado.');return}
     E.tick(state,result.minutes);travel(result);return;
    }
    if(result?.sleep){beginRest();return}
    if(result?.panel){openPanel(result.panel);return}
    state.life.last=context.id;state.life.until=performance.now()+1400;
    if(['music','bell','villa-bell'].includes(context.type)){
     sound();play(523,.5);setTimeout(()=>play(659,.55),190);setTimeout(()=>play(784,.7),420);
    }
    const witness=currentMap().objects.find(a=>a.npc&&visibleObject(a,state.location)&&distance(a,here())<=3);
    const reaction=witness&&['music','bell','fountain','swing'].includes(context.type)?' '+witness.label+' te sonríe.':'';
    react({ok:true,message:result+reaction},3800);
   },{off:action.blocked});
 }else if(panel==='threshold'){
   const door=context;
   set('En la puerta',door.label);
   const room=mapFor(door.to);
   const house=door.residentId||room?.residentId||residentHomeSites.find(s=>s.existing===door.to)?.id;
   const resident=house&&room.objects.find(a=>a.npc===house&&visibleObject(a,room.id));
   const host=card(room.name,house?(resident?'Hay alguien en casa.':'Ahora no hay nadie en casa. Puedes echar un vistazo.'):state.minute>=1140?'Se ve luz por la ventana.':'Se oyen pasos al otro lado.');
   btn(host,'Llamar',()=>{play(180);host.append(el('p',house&&!resident?'Nadie contesta.':'«¡Adelante!»'))});
   btn(host,'Entrar',()=>{ui.panel.close();travel(door)});
 }else if(panel==='personal'){
   const q=personalQuest(state,context),npc=E.NPCS.find(n=>n.id===q?.npc);if(!q||!npc)return;
   set('ENCARGO DE '+npc.name.toUpperCase(),q.title);
   const b=card(q.phase==='done'?'Encargo cumplido':q.phase==='offer'?'Lo que te pide '+npc.name:'Tu próximo paso',
     q.phase==='done'?q.closing:q.phase==='offer'?q.offer:q.progressLine);
   milestones(b,q.goals);
   const loot=priceText({money:q.reward.money,...q.reward.items});
   b.append(el('p','Recompensa: '+loot+' y '+q.reward.friendship+' puntos de amistad.'));
   if(q.phase==='offer')btn(b,'Aceptar encargo',()=>{react(acceptPersonalQuest(state,npc.id),2800);renderPanel();});
   if(q.phase==='ready')btn(b,'Entregar encargo',()=>{react(turnInPersonalQuest(state,npc.id),4300);renderPanel();});
   if(q.phase==='active')b.append(el('p','Vuelve a hablar con '+npc.name+' para entregarlo.'));
 }else if(panel==='personal-log'){
   set('CUADERNO DEL VALLE','Encargos de los vecinos');
   const quests=listPersonalQuests(state),seen=new Set(quests.filter(q=>q.phase!=='offer').map(q=>q.npc));
   card(completedPersonalQuestCount(state)+' de '+quests.length+' terminados','Acepta los encargos al hablar con cada vecino. Cuando estén listos, vuelve con quien te los pidió.');
   for(const q of quests.filter(q=>seen.has(q.npc)).sort((a,b)=>['ready','active','done'].indexOf(a.phase)-['ready','active','done'].indexOf(b.phase))){
    const npc=E.NPCS.find(n=>n.id===q.npc);
    const b=card(q.title,npc.name+' · '+({ready:'Listo para entregar',active:'En marcha',done:'Terminado'})[q.phase]);
    milestones(b,q.goals);
   }
   if(!seen.size)card('Todavía no has aceptado ninguno','Habla con Vera, Clara o Alba en la villa para empezar.');
 }else if(panel==='city-train'){
   set('ESTACIÓN DE LA VILLA','Tren a Puerto Albor');
   const progress=passProgress(),p=trainPass(state,progress);
   const b=card(p.passed?'Abono en vigor':'Un viaje más allá del valle',p.passed?'El viaje de ida y vuelta está incluido.':'El abono se paga una sola vez. Completa cuatro encargos de vecinos y alcanza el nivel 3 en cualquier habilidad.');
   if(!p.passed){
    milestones(b,p.conditions.map(c=>({label:c.label,current:c.have,total:c.need,met:c.met})));
    btn(b,'Comprar abono · 240 soles',()=>{react(buyTrainPass(state,passProgress()),3000);renderPanel();},{off:!p.available});
   }else btn(b,'Subir al tren',()=>takeTrain(true));
 }else if(panel==='city-return'){
   set('ESTACIÓN DEL ESTUARIO','Vuelta a la villa');
   btn(card('Ferrocarril del Alisio','Te deja en el andén del sur de la Villa de la Sal.'),'Volver al valle',()=>takeTrain(false));
 }else if(panel==='gallery-entry'){
   set('PUERTO ALBOR','Galería de las Mareas');
   const shown=relicProgress(state).count;
   const b=card('Puerta de la exposición',shown>=2?'El expositor de la Casa de los Recuerdos te da entrada gratuita.':'La entrada cuesta 90 soles una sola vez. Si expones dos reliquias en el valle, puedes entrar gratis.');
   btn(b,shown>=2?'Presentar carta del valle':'Comprar entrada · 90 soles',()=>{
    const r=openAlborGallery(state,shown);react(r);
    if(r.ok){const door=context;ui.panel.close();travel(door);}
   },{off:shown<2&&state.money<90});
 }else if(panel==='albor-gallery'){
   set('GALERÍA DE LAS MAREAS','El primer tren');
   const b=card('Los planos del estuario','Celia ha conservado la primera vista del puerto dibujada desde un vagón. La postal de la exposición está incluida con la visita.');
   btn(b,state.albor.postcard?'Postal recogida':'Guardar postal',()=>{react(claimAlborPostcard(state));renderPanel();},{off:state.albor.postcard});
 }else if(panel==='albor-market'){
   set('MERCADO DEL ESTUARIO','Puesto de especialidades');
   card('Remesas del ferrocarril','Una cesta de cada tipo al día. Te quedan '+nf.format(state.money)+' soles.');
   for(const [id,order] of Object.entries(ALBOR_GOODS)){
    const c=card(order.name,order.detail);
    btn(c,marketPurchased(state,id)?'Comprado hoy':'Comprar · '+order.cost+' soles',()=>{react(buyAlborGoods(state,id));renderPanel();},{off:marketPurchased(state,id)||state.money<order.cost});
   }
 }else if(panel==='albor-arcade'){
   set('SALÓN DEL FARO','Juego de las boyas');renderArcade();
 }else if(panel==='umbriaGate'){
   set('COLLADO DEL PINAR','El paso de la Umbría');
   const lv=state.tools.clear||1;
   const b=card('El bosque está abierto','Puedes entrar por el este de las ruinas y la verbena o por el sur de la Aldea de las Viñas.');
   if(!state.umbriaOpen){
    b.append(el('p','Si quieres, puedes apartar el tronco del borde con un hacha de nivel 2.'));
    btn(b,'Apartar el tronco',()=>{
     if(lv<2||state.umbriaOpen)return;
     state.umbriaOpen=true;react({ok:true,message:'Dejas despejada la orilla del sendero.'},3200);
     ui.panel.close();save();
    },{off:lv<2});
   }
 }else if(panel==='umbriaShrine'){
   set('BOSQUE DE LA UMBRÍA','Santuario del Manantial');
   const b=card(state.umbriaShrineOpen?'Agua al otro lado':'Una luz junto al manantial',state.umbriaShrineOpen?'La repisa del norte queda abierta.':'La pequeña presa se ha desplazado. Hace falta colocar seis piedras y dejar un farol de cobre que alumbre el paso.');
   if(!state.umbriaShrineOpen)btn(b,'Restaurar el santuario',()=>{
    if(!E.canAfford(state,shrineCost)||state.umbriaShrineOpen)return;
    for(const [id,n] of Object.entries(shrineCost))if((state.inventory[id]-=n)===0)delete state.inventory[id];
    state.umbriaShrineOpen=true;react({ok:true,message:'El farol se enciende y queda libre el sendero del manantial.'},3400);ui.panel.close();
   },{off:!E.canAfford(state,shrineCost)});
 }else if(panel==='umbriaCache'){
   set('SANTUARIO DEL MANANTIAL','Arca del Manantial');
   const b=card(state.umbriaCacheOpen?'El arca está vacía':'El legado de quien cuidó el agua','La tapa tiene una ramita de fresa tallada. Guarda un puñado de soles, semillas silvestres y ámbar.');
   if(!state.umbriaCacheOpen)btn(b,'Abrir el arca',()=>{
    if(state.umbriaCacheOpen||!state.umbriaShrineOpen)return;
    state.umbriaCacheOpen=true;state.money+=120;
    for(const [id,n] of Object.entries({amber:1,seed_wild:2}))state.inventory[id]=E.itemCount(state,id)+n;
    react({ok:true,message:'Recoges 120 soles, ámbar y dos semillas silvestres.'},3400);renderPanel();
   },{off:!state.umbriaShrineOpen});
 }else if(panel==='relic-display'){
   set('COLLADO DEL PINAR',RELIC_HOUSE_NAME);
   const p=relicProgress(state);
   card('Expositor · '+p.count+' de '+p.total,'Explora el valle, trae las piezas en la mochila y colócalas en el expositor. La casa recupera luz y muebles a medida que crece la colección.');
   for(const f of p.finds){
    const c=card(f.name,f.displayed?f.story:f.carried?'Llevas esta pieza en la mochila.':f.stored?'Guardada en el cofre de tu casa.':f.region+' · '+f.hint);
    const img=el('canvas',null,'relic-glyph');img.width=14;img.height=14;img.style.cssText='width:28px;height:28px;image-rendering:pixelated';img.setAttribute('aria-hidden','true');
    drawRelicGlyph(img.getContext('2d'),f.id,0,0);c.firstChild.prepend(img);
    if(f.carried&&!f.displayed)btn(c,'Colocar en el expositor',()=>{react(depositRelic(state,f.id),3500);renderPanel()});
   }
   for(const t of p.tiers){
    const c=card(t.title,t.count+' piezas · '+t.reward+(t.claimed?' · Recogido':''));
    if(t.available)btn(c,'Recoger premio',()=>{react(claimRelicTier(state,t.id));renderPanel()});
   }
 }else if(panel==='carpenter'){
   set('COLLADO DEL PINAR','Taller de Nora');
   card('Obras a medida','Estos encargos solo se hacen aquí. Tienes '+nf.format(state.money)+' soles.');
   for(const [id,order] of Object.entries(WORK_ORDERS)){
    const completed=id==='workroom'&&state.houseAnnex;
    const c=card(order.name,completed?'El ala este ya está abierta.':order.description+' Requiere '+priceText(order.cost)+'.');
    btn(c,completed?'Obra terminada':id==='workroom'?'Encargar ampliación':'Comprar horno',()=>{
     const r=buyNora(state,id);
     if(r.ok&&id==='workroom')installAnnex(MAPS.house);
     react(r,3300);renderPanel();
    },{off:completed||!E.canAfford(state,order.cost)});
   }
 }else if(panel==='farm-feature'){
   const f=FARM_FEATURES[context],done=featureOpen(state,f.id);
   set('FINCA DEL ALISIO',f.name);
   const b=card(done?'Obra terminada':'Recupera este rincón',f.description+' Requiere '+priceText(f.cost)+'.');
   btn(b,done?'Ya está preparado':'Aportar materiales',()=>{
    const r=unlockFarmFeature(state,f.id);react(r,3500);
    if(r.ok)save();
    renderPanel();
   },{off:done||!E.canAfford(state,f.cost)});
 }else if(panel==='machine'){
   const {machine,x,y}=context,j=W.jobAt(state,x,y),m=W.MACHINES[machine];
   set('TALLER DE LA FINCA',m.name);
   if(j){
     const recipe=W.PRODUCTION[j.recipe];
     const b=card((j.status==='ready'?'Listo para recoger':'Lote en marcha')+' · '+(j.qty*recipe.yieldQty)+' × '+E.ITEMS[recipe.output].name,j.remaining?'Faltan '+j.remaining+' minutos de juego. El reloj avanza al volver a la finca.':'Recógelo para liberar la máquina y cargar el siguiente lote.');
     b.classList.add('machine-status');
     if(j.status==='ready')btn(b,'Recoger lote',()=>{react(W.collectBatch(state,x,y));renderPanel()});
   }else{
     card('Recetas',m.detail+' Puedes cargar hasta 5 tandas de una vez. El trabajo continúa mientras exploras y al dormir.');
     for(const r of W.recipesFor(machine)){
       const n=W.availableBatches(state,r),b=card(r.yieldQty+' × '+E.ITEMS[r.output].name,W.ingredients(r.cost)+' por tanda · '+r.minutes+' min · valor '+(r.yieldQty*E.ITEMS[r.output].sell)+' soles.');
       const actions=row(b);
       btn(actions,r.yieldQty===1?'Procesar 1':'Fundir '+r.yieldQty+' lingotes',()=>{react(W.startBatch(state,x,y,r.id));renderPanel()},{off:n<1});
       if(n>1)btn(actions,'Procesar '+(n*r.yieldQty),()=>{react(W.startBatch(state,x,y,r.id,n));renderPanel()},{secondary:true});
     }
     const b=card('Mover la máquina','Guárdala en la mochila para volver a colocarla en otra casilla.');
     btn(b,'Guardar en la mochila',()=>{react(E.farmAction(state,x,y,'remove'));ui.panel.close()},{secondary:true});
   }
 }else if(panel==='landmark'){
   const {id,label,description,notice}=context;
   set(currentMap().name.toUpperCase(),label);
   const b=card('Un lugar del valle',description);
   if(notice)b.append(el('p',notice));
   if(id==='lime-well')btn(b,'Beber agua',()=>{react(refresh(state,true));renderPanel()},{off:state.wellDay===state.day||state.energy>=state.maxEnergy});
   if(id==='salt-pavilion'||id==='sailors-rest')btn(b,'Sentarse a descansar',()=>{react(refresh(state));renderPanel()},{off:state.restDay===state.day||state.energy>=state.maxEnergy});
   if(id==='reed-lookout')b.append(el('p','El camino de la ribera lleva al puerto y a la cala. La restauración del puente es opcional.'));
   if(id==='survey-hut')b.append(el('p','En la mina, abre la escalera rompiendo cuatro vetas. El horno y la pulidora del banco de trabajo convierten el mineral en piezas de mayor valor.'));
   btn(b,'Consultar el mapa',()=>{panel='map';renderPanel()},{secondary:true});
 }else if(panel==='mill'){
   set('FINCA DEL ALISIO','Molino del Alisio')
   const c=card(state.mill?'Piedras en marcha':'Las aspas rotas',state.mill?'Un trigo produce una harina en 15 minutos. Combínala con huevo en el banco de trabajo.':'Vera vende trigo en primavera, verano y otoño. Aporta 12 de madera, 8 de piedra y 3 de trigo.')
   btn(c,state.mill?'Moler trigo':'Restaurar',()=>{react(E.mill(state));renderPanel()},{off:!E.canAfford(state,state.mill?{wheat:1}:E.millCost)})
 }else if(panel==='options'){set('VALLE DEL ALISIO','Ajustes');options({card,btn,renderPanel})}
 else if(panel==='chest'){set('TU CASA','Cofre');storage(state,{card,btn,renderPanel,save})}
 else if(panel==='journal'||panel==='quests'){
   set('CUADERNO DEL VALLE',panel==='quests'?'Tablón de encargos':'Cuaderno');
   const b=card('Tu historia en el valle','Cultiva, explora, pesca y conoce a los vecinos. En vez de correr, puedes cambiar de actividad cuando te apetezca.');
   if(panel==='journal'){
    const a=album(state);
    const book=card('Los seis oficios · '+a.count+'/6',a.hint);
    const strip=el('canvas');strip.width=144;strip.height=26;strip.style.cssText='width:min(288px,100%);image-rendering:pixelated';
    const pen=strip.getContext('2d');
    for(const t of ceramics){
     pen.globalAlpha=state.life.flags[t.id]?1:.24;
     ceramic(pen,12+t.i*24,24,t.i,true,0);
    }
    book.append(strip);
    const r=row(b);btn(r,'Encargos de vecinos',()=>openPanel('personal-log'));btn(r,'Ver tablón',()=>{panel='quests';renderPanel()},{secondary:true});btn(r,'Fabricar',()=>openPanel('craft'),{secondary:true});}
   if(panel==='journal'){
     const trade=card('De la huerta al mercado','Vera compra cosechas en La Alacena. Entra en casa y usa el banco de trabajo del fondo para montar una prensa, una mesa de preparación, un horno o una pulidora. Mateo compra los minerales junto al taller.');
     trade.classList.add('trade-guide');
     const allPlaces=LANDMARKS.concat(VILLA_SITES.map(o=>({...o,map:HIGH_VILLA_ID})));
     const discoveries=card('Lugares descubiertos',Object.keys(state.landmarks).length+' de '+allPlaces.length+' lugares anotados. Habla con los vecinos y examina las construcciones del camino.');
     const places=el('div',null,'landmark-file');for(const place of allPlaces)places.append(el('p',state.landmarks[place.id]?place.label:'Por descubrir · '+mapFor(place.map).name));discoveries.append(places);
     const origin=card('La llegada al valle','Vuelve a ver la historia de la finca sin reiniciar la partida.');
     btn(origin,'Ver la introducción',()=>{ui.panel.close();showArrival(true)},{secondary:true});
     const y=card('Legado del valle',state.year<2?'A partir del segundo año, entrega harina y calcita para recuperar una variedad perenne.':'La cooperativa intercambia dos harinas y una calcita celeste por cinco semillas de fresa de monte.')
     if(state.year>=2)btn(y,'Intercambiar',()=>{react(E.exchange(state));renderPanel()},{off:!E.canAfford(state,{gem:1,flour:2})})
     const x=card('Habilidades','Niveles por experiencia.');
     x.append(el('p',[['farming','Granja'],['foraging','Campo'],['fish','Pesca'],['mining','Mina'],['combat','Combate'],['social','Amistad']].map(([id,n])=>n+' '+E.level(state,id)).join(' · ')));
     const h=card('Cómo jugar',mobile?'Toca una casilla para ir a ella o trabajarla. Usa el mando para moverte. Abre el Inventario para colocar herramientas y semillas concretas en el cinturón.':'WASD o flechas para moverte, E o espacio para usar, Q para el Inventario, M para mapa. También puedes pulsar una casilla. En Inventario puedes ordenar los bolsillos y activar Auto como ayuda opcional.');
     h.append(el('p','Para vender, deja el producto en el cajón de la finca y duerme. Puedes pescar, minar o hacer encargos mientras crecen los cultivos.'));
   }
   for(const q of E.QUESTS.map(q=>E.questStatus(state,q)).filter(q=>q.available)){
     const a=card(q.title,q.desc+' · '+Math.min(q.goal,q.count)+' / '+q.goal+(q.claimed?' · Completado':''));
     if(q.ready)btn(a,'Cobrar '+nf.format(q.coins)+' soles',()=>{react(E.claim(state,q.id));renderPanel()});
   }
 }else if(panel==='bag'){
   set('EQUIPO Y SUMINISTROS','Inventario');
   const container=el('div',null,'inventory-root');body.append(container);
   const slot=inventorySlot;inventorySlot=-1;
   renderInventory(container,state,{slot,onEquip:entry=>{equipKit(entry);ui.panel.close()},onChange:()=>{paintBelt();save()},onToast:result=>toast(result?.message||result),
     onEat:id=>{react(E.eat(state,id));renderPanel()},onCraft:()=>openPanel('craft'),onClear:()=>{equipKit(null);ui.panel.close()}});
 }else if(panel==='grocer'||panel==='smith'){
   const smith=panel==='smith';
   set('VILLA DE LA SAL',smith?'Herrería de Mateo':'La Alacena');
   const a=card('Venta en el acto',smith?'Compramos mineral bruto, lingotes y gemas pulidas. Tienes '+nf.format(state.money)+' soles.':'Compramos fruta, verdura, zumos y otros productos de la finca. Tienes '+nf.format(state.money)+' soles.');
   btn(a,smith?'Volver a herramientas':'Volver a comprar',()=>{panel=smith?'upgrade':'shop';renderPanel()},{secondary:true});
   const list=Object.entries(state.inventory).filter(([id,n])=>n>0&&W.accepts(panel,id));
   if(!list.length)card('Nada que vender',smith?'Baja a la mina o recoge un lote de la pulidora o el horno.':'Vuelve cuando tengas una cosecha o algún producto preparado.');
   for(const [id,n] of list){
     const price=E.ITEMS[id].sell,b=card(n+' × '+E.ITEMS[id].name,nf.format(price)+' soles por unidad.');
     const r=row(b);btn(r,'Vender 1 · '+nf.format(price),()=>{react(W.sellNow(state,panel,id));renderPanel()});
     if(n>1)btn(r,'Vender todo · '+nf.format(n*price),()=>{react(W.sellNow(state,panel,id,n));renderPanel()},{secondary:true});
   }
 }else if(panel==='shop'){
   set('VILLA DE LA SAL','La Alacena');
   const trade=card('Compra y venta','Compra semillas de temporada o vende la cosecha, entera o preparada, y cobra al momento.');
   btn(trade,'Vender cosecha y elaborados',()=>{panel='grocer';renderPanel()});
   toolShop('shop');
   card('Semillas y suministros','Soles disponibles: '+nf.format(state.money)+'. Las semillas cambian con la estación.');
   for(const item of E.shopInventory(state)){
     const crop=E.CROPS[item.id],t=E.ORCHARD[item.id],b=card(item.name,crop?crop.days+' días con riego · Cosecha: '+E.ITEMS[crop.harvest].name:t?t.days+' días sin riego · Fruta en '+E.SEASONS.find(z=>z.id===t.season)?.name.toLowerCase()+'. Deja una casilla limpia alrededor.':'Para tu próxima salida o tu finca.');
     const r=row(b);btn(r,'Comprar 1 · '+item.price,()=>{react(E.buy(state,item.id));renderPanel()},{off:state.money<item.price});
     btn(r,'Comprar 5 · '+item.price*5,()=>{react(E.buy(state,item.id,5));renderPanel()},{off:state.money<item.price*5,secondary:true});
   }
 }else if(panel==='upgrade'){
   set('VILLA DE LA SAL','Herrería de Mateo');
   const market=card('Minerales y metales','Puedes vender el mineral en bruto o cobrar más si lo procesas en la finca.');
   btn(market,'Vender minerales y piezas',()=>{panel='smith';renderPanel()});
   toolShop('upgrade');
   card('Mejora tus herramientas','El cobre de la mina se invierte aquí. Los niveles altos requieren lingotes que puedes fabricar.');
   for(const [id,n] of Object.entries(state.tools)){
     if(!hasTool(state,id))continue;
     const c=E.upgradeCost(state,id),profile=E.toolProfile(state,id),next=E.toolProfile({tools:{[id]:n+1}},id),b=card(profile.name,c?nf.format(c.money)+' soles'+(c.copper?' + '+c.copper+' de cobre':'')+(c.bar?' + '+c.bar+' lingotes':''):'Nivel máximo.');
     if(['clear','pickaxe'].includes(id))b.append(el('p',profile.power+' de fuerza en la finca · '+profile.energy+' de energía por golpe'+(c?' · Siguiente: '+next.name+' ('+next.power+' de fuerza)':'')+'.'));
     if(c)btn(b,'Mejorar',()=>{react(E.upgrade(state,id));renderPanel()},{off:state.money<c.money||E.itemCount(state,'copper')<c.copper||E.itemCount(state,'copper_bar')<c.bar});
   }
 }else if(panel==='craft'){
   set('BANCO DE TRABAJO','Fabricación');
   card('Máquinas para la finca','Fabrica una máquina y colócala en tierra limpia. Después, úsala desde el mapa para cargar ingredientes.');
   for(const [id,m] of Object.entries(W.MACHINES)){
     if(m.exclusive)continue;
     const b=card(m.name,m.detail+' Materiales: '+W.ingredients(m.cost)+'.');
     btn(b,'Construir y colocar',()=>{if(react(W.buildMachine(state,id))){equipKit(equipKitItem(state,id));ui.panel.close();toast('Toca una casilla limpia y libre dentro de tu finca.')}},{off:!E.canAfford(state,m.cost)});
   }
   card('Otras recetas','Adornos, materiales y comida.');
   const list=E.recipes;
   for(const [id,cost] of Object.entries(list)){
     const b=card(E.ITEMS[id].name,Object.entries(cost).map(([k,n])=>n+' × '+E.ITEMS[k].name+' ('+E.itemCount(state,k)+')').join(' + '));
     btn(b,'Fabricar',()=>{react(E.craft(state,id));renderPanel()},{off:Object.entries(cost).some(([k,n])=>E.itemCount(state,k)<n)});
   }
 }else if(panel==='shipping'){
   set('FINCA DEL ALISIO','Cajón de envíos');
   const count=Object.values(state.shipping).reduce((a,b)=>a+b,0),worth=Object.entries(state.shipping).reduce((a,[id,n])=>a+E.ITEMS[id].sell*n,0);
   const main=card('Venta al amanecer',count+' en el cajón · cobrarás '+nf.format(worth)+' soles al dormir.');
   btn(main,'Enviar todas las cosechas, los huevos y los peces',()=>{react(E.shipAll(state));renderPanel()});
   for(const [id,n] of Object.entries(state.inventory)){
     if(!n||!E.ITEMS[id]?.sell)continue;
     const b=card(n+' × '+E.ITEMS[id].name,E.ITEMS[id].sell+' soles por unidad.');
     const r=row(b);btn(r,'Enviar 1',()=>{react(E.ship(state,id,1));renderPanel()});btn(r,'Enviar '+n,()=>{react(E.ship(state,id,n));renderPanel()},{secondary:true,off:n===1});
   }
 }else if(panel==='sleep'){
   set('TU CASA','Terminar el día');
   const b=card('Mañana será otro día','Al dormir vendes el contenido del cajón, crecen los cultivos regados y recuperas energía.');
   btn(b,'Dormir hasta mañana',()=>beginRest());
   const project=card('Obras de la finca','Puedes recuperar el bancal este o construir un gallinero. Recoge leña en la ribera y piedra en la sierra.');
   btn(project,state.expanded?'Bancal este restaurado':'Abrir bancal este · 450 soles, 12 madera, 10 piedra',()=>{react(E.expandFarm(state));renderPanel()},{off:state.expanded||!E.canAfford(state,E.FARM_EXPANSION)});
   btn(project,state.coop?'Gallinero construido':'Construir gallinero · 350 soles, 14 madera, 9 piedra',()=>{react(E.buildCoop(state));renderPanel()},{off:!!state.coop||!E.canAfford(state,E.COOP_COST)});
 }else if(panel==='coop'){
   set('FINCA DEL ALISIO','Gallinero');
   const c=state.coop,b=card(c.birds+' gallina'+(c.birds===1?'':'s'),c.eggs+' huevos y '+state.duckeggs+' de pata listos · Mezcla para gallinas: '+E.itemCount(state,'grain')+'.');
   btn(b,'Recoger huevos',()=>{react(E.collectEggs(state));renderPanel()},{off:!c.eggs&&!state.duckeggs});
   btn(b,'Alimentar (1 ración por ave)',()=>{react(E.feedHens(state));renderPanel()},{off:c.lastFed===state.day||E.itemCount(state,'grain')<c.birds+state.ducks});
   btn(b,'Comprar pata · 190 soles ('+state.ducks+'/2) · pone cada dos días',()=>{react(E.buyDuck(state));renderPanel()},{off:state.ducks>=2||state.money<190})
   btn(b,'Comprar otra gallina · 120 soles',()=>{react(E.buyHen(state));renderPanel()},{off:c.birds>=4||state.money<120,secondary:true});
 }else if(panel==='repair'){
   set('PROYECTOS DEL VALLE','Puente de la Ribera');
   const a=card(state.bridge?'Puente reparado':'Mejora opcional',state.bridge?'El puente de la ribera queda restaurado.':'La costa ya está abierta. Si quieres restaurar el puente, aporta 18 de madera y 10 de piedra.');
   btn(a,state.bridge?'Puente reparado':'Aportar madera y piedra',()=>{
     for(const [k,n] of Object.entries(BRIDGE.cost))state.inventory[k]-=n;
     state.bridge=true;react({ok:true,message:'Puente de la Ribera restaurado.'},3500);save();renderPanel();
   },{off:state.bridge||Object.entries(BRIDGE.cost).some(([id,n])=>E.itemCount(state,id)<n)});
 }else if(panel==='entrance'){
   set('SIERRA BERMEJA','Mina Bermeja');
   const b=card('Explora 30 pisos','Abre la escalera rompiendo cuatro vetas o limpiando las criaturas y una veta. Puedes volver por el acceso del sur.');
   const entry=f=>{react(E.enterMine(state,f));state.location='mine';notePersonalQuestEvent(state,'visit','mine');pos(20,22);moveLock=performance.now()+240;ui.panel.close();fade()};
   btn(b,'Entrar por el piso 1',()=>entry(1));
   for(let f=5;f<=state.mine.maxFloor;f+=5)btn(b,'Ascensor · piso '+f,()=>entry(f),{secondary:true});
 }else if(panel==='fish'){
   set('PESCA',context?.label||'Orilla del Alisio');
   const b=card(state.fishing?'¡Ha picado!':'Lanza la caña',state.fishing?'Pulsa Recoger cuando el indicador atraviese la zona clara.':'Las especies cambian según el lugar y la lluvia. El cebo facilita la captura.');
   if(!state.fishing){btn(b,'Lanzar la caña',()=>{const r=E.cast(state,context?.spot||'river');react(r);if(r.ok){retrieval=null;fishingStart=performance.now();renderPanel()}});}
   else{
     const bar=el('div',null,'fishbar');
     fishWindow=el('span',null,'fish-target');fishPointer=el('span',null,'fish-pointer');
     const width=2*(1-state.fishing.difficulty)/2.15;
     const fish=el('canvas');fish.width=34;fish.height=32;fish.style.cssText='width:68px;image-rendering:pixelated';drawObject(fish.getContext('2d'),'fish',0,0,{seed:1,type:state.fishing?.id,fishingIcon:true});b.append(fish);
     fishWindow.style.left=100*(state.fishing.target-width/2)+'%';fishWindow.style.width=width*100+'%';bar.append(fishWindow,fishPointer);b.append(bar);
     btn(b,'Recoger',()=>{const p=fishPhase(performance.now()),delta=Math.abs(p-state.fishing.target);const r=E.reel(state,Math.max(0,1-delta*2.15));retrieval={start:performance.now(),caught:r.ok,type:r.id};react(r,2300);renderPanel()});
   }
 }else if(panel==='map'){
   if(city(state.location)){
    set('ATLAS LOCAL','Plano de Puerto Albor');
    const view=el('div',null,'real-atlas');view.setAttribute('role','img');
    view.setAttribute('aria-label','Plano de Puerto Albor: estación al sur, galería al norte, salón al noreste y mercado al este.');
    const surface=el('canvas'),m=CITY_MAPS['puerto-albor'];
    surface.width=400;surface.height=300;
    const g=surface.getContext('2d');g.imageSmoothingEnabled=false;
    const C={grass:'#9aa365',darkGrass:'#718764',water:'#598da6',path:'#dfc48c',stone:'#bdb19a',woodFloor:'#ad845e',sand:'#e1bc81',wall:'#775d69',bridge:'#b1805d'};
    for(let y=0;y<30;y++)for(let x=0;x<40;x++){
     g.fillStyle=C[m.tiles[y][x]]||'#55515c';g.fillRect(x*10,y*10,10,10);
    }
    const pin=(x,y,text)=>{
     g.font='bold 12px Georgia';g.textAlign='center';g.textBaseline='middle';
     const w=g.measureText(text).width+14;
     g.fillStyle='#426258';g.fillRect(x*10-w/2,y*10-8,w,17);
     g.fillStyle='#fff0c8';g.fillText(text,x*10,y*10);
    };
    pin(8,21,'Estación');pin(13,7,'Galería');pin(26,9,'Salón del Faro');pin(30,17,'Mercado');
    if(state.location==='puerto-albor'){
     g.fillStyle='#fff3c9';g.fillRect(state.x*10+1,state.y*10+1,9,9);
     g.fillStyle='#ac4f4a';g.fillRect(state.x*10+3,state.y*10+3,5,5);
    }
    view.append(surface);body.append(view);
    card('Estación al suroeste','Desde el andén puedes volver al valle con el mismo abono.');
   }else{
   set('ATLAS LOCAL','Mapa del valle');
   const view=el('div',null,'real-atlas');view.setAttribute('role','img');view.setAttribute('aria-label','Atlas continuo: la finca al noreste, la villa al oeste, el lago en el centro y el puerto al sur.');
   const surface=el('canvas'),legend=el('div',null,'atlas-legend');
   surface.width=WORLD_BOUNDS.width*4;surface.height=WORLD_BOUNDS.height*4;
   const a=surface.getContext('2d');a.imageSmoothingEnabled=false;
   const paint={wall:'#8a8072',mineWall:'#7b5d58',void:'#414f4b',grass:'#9fae72',darkGrass:'#70865a',sand:'#d5b881',path:'#e5ca93',stone:'#b0a393',water:'#628e91',bridge:'#b17c54',rock:'#958a78',snow:'#e9f0f5',cliff:'#877354','cliff-low':'#766849',stair:'#dbc692',slope:'#caad78'};
   const ox=WORLD_BOUNDS.minX,oy=WORLD_BOUNDS.minY;
   for(let y=oy;y<WORLD_BOUNDS.maxY;y++)for(let x=ox;x<WORLD_BOUNDS.maxX;x++){
     const c=worldCell(x,y,state,true);a.fillStyle=paint[c.ground]||'#8a9b71';a.fillRect((x-ox)*4,(y-oy)*4,4,4);
   }
   a.font='bold 11px Georgia';a.textAlign='center';a.textBaseline='middle';
   for(const id of OVERWORLD_IDS){
     const title=mapFor(id).name;
     const p=worldPos(id,20,22);const x=(p.x-ox)*4,y=(p.y-oy)*4;
     a.fillStyle='#3f5d50';a.fillRect(x-a.measureText(title).width/2-5,y-7,a.measureText(title).width+10,14);
     a.fillStyle='#fff0c6';a.fillText(title,x,y);
   }
   if(exterior(state.location)){const p=foot();const x=(p.x-ox)*4+2,y=(p.y-oy)*4+2;
     a.fillStyle='#fff2bf';a.fillRect(x-4,y-4,9,9);a.fillStyle='#aa4d48';a.fillRect(x-2,y-2,5,5);
   }
   for(const h of residentHomeSites){
    const x=(h.x-ox)*4+2,y=(h.y-oy)*4+2;
    a.fillStyle='#594336';a.fillRect(x-2,y-2,5,5);a.fillStyle='#f8c779';a.fillRect(x-1,y-1,3,3);
   }
   legend.append(el('span','● Aquí estás'),el('span','━━ Caminos a pie'),el('span','▪ Casas de los vecinos'));
   view.append(surface,legend);
   guide(ui['panel-body'],view,state,(map,x,y,i)=>{
    if(!exterior(state.location)){toast('Sal al exterior para seguir el camino.');return}
    const cell=nearest(...pins[i],state,c=>walkable(c.x,c.y,c.map));
    const target={x:cell.wx,y:cell.wy};
    ui.panel.close();
    if(!pathTo(target.x,target.y,null))toast('Paso ocupado. Prueba otra salida.');
   },exterior(state.location)?foot():null);
   const venues=services();
   const venue=card('Puertas y servicios','Elige un destino. Al llegar podrás entrar o usar el servicio.');
   const select=el('select');select.setAttribute('aria-label','Puertas y servicios');
   for(const {label,v} of venues){
    const option=new Option(label,label);
    option.disabled=!worldCell(v.wx,v.wy,state)?.walkable;
    select.add(option);
   }
   venue.append(select);
   btn(venue,'Seguir ruta',()=>{
    if(!exterior(state.location)){toast('Sal primero al exterior.');return;}
    const v=venues[select.selectedIndex]?.v;
    if(!v||!worldCell(v.wx,v.wy,state)?.walkable)return;
    ui.panel.close();
    if(!pathTo(v.wx,v.wy,v))toast('El camino está ocupado.');
   });
   const tips=card('Los caminos del lago','Desde la finca ve al oeste a la estación o baja a la aldea. Los huertos llevan al lago. Sigue la orilla sur hacia la ribera y gira al oeste para visitar la villa. Al sur de los huertos están las ruinas y la verbena.');
   card(seasonFairs[state.season],'Días 7, 14, 21 y 28 de 16:00 a 20:00 · Fauna observada '+Object.keys(state.life.photos).length+'/3');
   const homes=card('Las 44 casas','Todos tienen casa propia. Desde las 19:00 puedes encontrarlos allí; de día suelen estar trabajando o paseando.');
   const homePicker=el('select');homePicker.setAttribute('aria-label','Casas de los vecinos');
   const homeList=[...residents].sort((a,b)=>a.name.localeCompare(b.name,'es')).map(n=>({n,site:residentHomeById[n.id]})).filter(x=>x.site);
   for(const {n,site} of homeList){
    const option=new Option('Casa de '+n.name+' · '+(mapFor(site.map)?.name||site.map),site.id);
    option.disabled=!worldCell(site.x,site.y,state)?.walkable;homePicker.add(option);
   }
   homes.append(homePicker);
   btn(homes,'Ir a esta casa',()=>{
    if(!exterior(state.location)){toast('Sal primero a la calle.');return;}
    const h=residentHomeById[homePicker.value];if(!h)return;
    const target=entryAt(h.x,h.y);
    ui.panel.close();
    if(!pathTo(h.x,h.y,target&&target.to===residentHomeInterior(h)?target:null))toast('El camino está ocupado.');
   });
   const directory=el('details',null,'card');
   directory.append(el('summary','Dónde encontrar a los 44 vecinos'));
   for(const n of residents){
    const place=[...Object.values(OUTDOOR_MAPS),...Object.values(VILLAGE_INTERIORS),...Object.values(specialRooms),...Object.values(CITY_MAPS)].find(m=>m.objects.some(o=>o.npc===n.id&&visibleObject(o,m.id)));
    directory.append(el('p',n.name+' · '+n.role+' — '+(place?.name||(eveningWalks.has(n.id)?'Camino de casa':'De camino'))));
   }
   ui['panel-body'].append(directory);
   for(const d of VILLAGE_DOORS.filter(d=>d.additional))tips.append(el('p',d.label+' · '+(MAPS[d.map]||OUTDOOR_MAPS[d.map]).name));
   const z=card('Camino a la costa','La cala y el puerto son accesibles desde el primer día.');
   z.append(el('p','En la Cala del Nácar se recogen conchas con marea baja: 06:00–09:40 y 16:30–20:20.'));
   card('Bosque y ferrocarril','Umbría está abierta al este de las ruinas y de la verbena. El apeadero hacia Puerto Albor queda al sureste de la villa.');
   }
 }
 updateHUD();
}
function openConversation(id,line,moment){
 const npc=E.NPCS.find(n=>n.id===id);if(!npc)return;
 conversation={npc,line,moment};keys.clear();route=[];nextAction=null;clearStick();
 const root=$('conversation');root.hidden=false;$('game').dataset.talking='';
 $('voice-name').textContent=npc.name;$('voice-role').textContent=npc.role;
 renderConversation();$('voice-close').focus({preventScroll:true});
}
function paintResidentFace(face,id,mood,hasVillaFallback=false){
 const brush=face.getContext('2d');
 brush.imageSmoothingEnabled=false;
 brush.clearRect(0,0,face.width,face.height);
 if(!drawGeneratedPortrait(brush,id)&&!(hasVillaFallback&&drawVillaPortrait(brush,id,0,0,{expression:mood}))){
  drawPortrait(brush,id,0,0,hasVillaFallback?{expression:mood,framed:false}:{expression:mood});
 }
}
function renderConversation(){
 if(!conversation)return;
 const {npc,line,moment}=conversation,body=$('voice-actions');body.replaceChildren();
 const mood=voiceMood(npc.id,{moment,points:state.friendship[npc.id].points});
 conversation.mood=mood;
 const face=$('voice-face');
 if(face.width!==PORTRAIT_W)face.width=PORTRAIT_W;
 if(face.height!==PORTRAIT_H)face.height=PORTRAIT_H;
 face.dataset.expression=mood;
 paintResidentFace(face,npc.id,mood,true);
 $('voice-text').textContent=line;
 const ids=Object.keys(state.inventory).filter(k=>E.ITEMS[k]&&E.ITEMS[k].kind!=='collectible'&&E.itemCount(state,k)>0&&!['seed','decoration'].includes(E.ITEMS[k].kind));
 if(ids.length&&state.friendship[npc.id].giftDay!==state.day){
   const menu=el('details',null,'voice-options');menu.append(el('summary','Dar un regalo'));
   const select=el('select');select.setAttribute('aria-label','Elegir regalo');
   for(const id of ids){const o=el('option',E.ITEMS[id].name);o.value=id;select.append(o)}
   menu.append(select);
   btn(menu,'Entregar',()=>{const id=select.value,r=E.gift(state,npc.id,id);conversation.line=r.message;conversation.moment=r.ok?(npc.likes.includes(id)?'favourite':'gift'):'unavailable';save();renderConversation();$('voice-close').focus()});
   body.append(menu);
 }
 if(npc.id==='clara'){
   const menu=el('details',null,'voice-options');menu.append(el('summary','Donar al archivo'));
   const available=['copper','quartz','amber','gem','copper_bar'].filter(id=>!state.museum[id]&&E.itemCount(state,id));
   if(!available.length)menu.append(el('p','No llevas muestras nuevas.'));
   for(const id of available)btn(menu,'Donar '+E.ITEMS[id].name,()=>{const r=E.donate(state,id);conversation.line=r.message;conversation.moment=r.ok?'archive':'unavailable';save();renderConversation();$('voice-close').focus()});
   body.append(menu);
 }
 const q=personalQuest(state,npc.id);
 if(q&&q.phase!=='done'){
   const title=q.phase==='offer'?'Escuchar encargo':q.phase==='ready'?'Encargo listo':'Ver tu encargo';
   btn(body,title,()=>{endConversation(false);openPanel('personal',npc.id);},{secondary:true});
 }
 if(npc.id==='ines'||npc.id==='vera')btn(body,'Ver semillas y vender',()=>openPanel('shop'),{secondary:true});
 if(npc.id==='hugo'||npc.id==='nora'&&state.location===NORA_ROOM)btn(body,'Consultar encargos',()=>{endConversation(false);openPanel('carpenter');},{secondary:true});
 if(npc.id==='mateo')btn(body,'Ver el mostrador',()=>openPanel('upgrade'),{secondary:true});
 const points=state.friendship[npc.id].points;
 body.append(el('small',Math.floor(points/40)+' corazones · '+points%40+'/40','voice-hearts'));
}
function endConversation(focus=true){
 if(!conversation)return;
 conversation=null;$('conversation').hidden=true;delete $('game').dataset.talking;
 lastClock=performance.now();if(focus)ui.world.focus({preventScroll:true});updateHUD();save();
}
$('voice-close').addEventListener('click',()=>endConversation());
function fishPhase(t){const p=(Math.max(0,t-fishingStart-600)/1320)%2;return p<1?p:2-p;}
function toolShop(shop){
 const ids=Object.values(KIT_TOOLS).filter(i=>i.shop===shop);
 if(!ids.length)return;
 const head=card(shop==='shop'?'Útiles de huerta y pesca':'Herramientas de taller','Compra con los soles del juego. Equipa cada herramienta desde el Inventario.');
 head.classList.add('trade-guide');
 for(const item of ids){
   const b=card(item.name,item.desc||'Herramienta básica.');
   btn(b,hasTool(state,item.id)?'Ya en tu inventario':'Comprar · '+nf.format(item.price)+' soles',()=>{
     const r=buyKitTool(state,item.id);react({...r,message:r.message||(r.ok?'Compras '+item.name.toLowerCase()+'.':'No puedes comprar esa herramienta.')});paintBelt();renderPanel();
   },{off:hasTool(state,item.id)||state.money<item.price});
 }
}
function equipKit(entry){
 if(entry?.action==='eat'){react(E.eat(state,entry.key));paintBelt();return;}
 if(!entry)clearKitSelection(state);
 tool=entry?.action||'none';if(entry?.seed)seed=entry.seed;
 decor=entry?.decor||null;
 paintBelt();updateHUD();save();
}
function pickSlot(i){
 const item=equipBeltSlot(state,i);
 if(item.ok)equipKit(item);
 else if(!state.kit.belt[i]){inventorySlot=i;openPanel('bag');}
 else toast(item.message||'No puedes usar lo que hay en este bolsillo.');
}
function paintBelt(){
 renderBelt(ui.hotbar,state,{onEquip:equipKit,onOpen:i=>{inventorySlot=i;openPanel('bag')},onToast:r=>toast(r?.message||r)});
}
paintBelt();
function setText(node,val){if(node.textContent!==val)node.textContent=val}
function updateHUD(){
 const hereMap=currentMap();
 setText(ui.area,mine()?'Mina Bermeja · '+state.mine.floor:hereMap.residentFloor===1?hereMap.name+' · Planta 1':hereMap.name);
 setText(ui.calendar,seasonName()+' '+state.seasonDay+' · Año '+state.year+(state.rain?' · Lluvia':''));
 setText(ui.clock,String(Math.floor(state.minute/60)).padStart(2,'0')+':'+String(state.minute%60).padStart(2,'0'));
 setText(ui.money,nf.format(state.money)+' soles');
 setText(ui['energy-text'],state.energy+' de energía');ui.energy.style.width=100*state.energy/state.maxEnergy+'%';
 ui.health.hidden=!mine();setText(ui.health,'Vida '+state.hp);
 const q=E.questStatus(state,'first_plant'),harv=E.questStatus(state,'first_harvest');
 const needsBasics=!hasTool(state,'hoe')||!hasTool(state,'water');
 const guide=state.location===HIGH_VILLA_ID?'Barrio Alto · Lavadero, Jardín de los Aromas y Mirador de la Campana':state.location==='town'?'Sube al Barrio Alto por las escalinatas detrás de la plaza.':state.location==='puerto-albor'?'Salón del Faro y galería al norte · Mercado al este · Tren de vuelta al sur':state.location==='umbria'?'Al norte, el antiguo santuario protege el manantial.':state.location==='beach'?'Cala del Nácar · '+coastTide(state.minute).label+'. Busca las pozas al sur del muelle.':state.location==='orchard-road'?'Oeste · Lago y villa. Este · Aldea. Sur · Ruinas.':state.location==='pine-pass'?'La sierra queda al oeste. Para llegar a Umbría, sigue hacia el sureste del valle.':state.location==='house'?'Cama y cofre a la izquierda · Banco y cocina a la derecha':indoors(state.location)?(residentFloorGuide(currentMap())||'E para hablar, examinar o usar el mostrador · Salida al sur'):mine()?(state.mine.opened?'Escalera al norte abierta.':'Rompe 4 vetas o limpia las criaturas y una veta.'):needsBasics?'Consigue la azada en la herrería y la regadera en La Alacena.':!state.stats.planted?'Equipa la azada, elige una semilla y usa la regadera en el primer surco.':q.ready?'Tienes una recompensa en el Cuaderno.':state.stats.harvested===0?'Riega y duerme para que crezca.':harv.ready?'Reclama tu cosecha en el Cuaderno.':'La costa está abierta. El puerto queda al oeste de la cala.';
 setText(ui['quest-text'],guide);
 const a=autoTarget();
 const near=$('near-icon');
 const pict=decor?'item:'+decor:tool==='plant'&&seed?'item:'+seed:a?.action==='resource'?(a.resource==='tree'?'tree':'rock'):a?.action==='machine'?a.machine:a?.action;
 if(near&&near.dataset.glyph!==(pict||'')){
   near.dataset.glyph=pict||'';near.hidden=!pict;
   near.innerHTML=pict?'<svg viewBox="0 0 24 24" shape-rendering="crispEdges">'+(pict.startsWith('item:')?itemEmblem(pict.slice(5)):mapEmblem(pict))+'</svg>':'';
 }
 setText(ui['near-label'],decor?(E.ORCHARD[decor]?'Plantar ':'Colocar ')+E.ITEMS[decor]?.name:tool==='plant'&&seed?'Sembrar · '+E.ITEMS[seed].name+' ('+E.itemCount(state,seed)+')':a?.label||(mine()?'Usa la escalera para avanzar':(mobile?'Toca para caminar':'Clic para caminar · Mayús para correr')));
 const label=mine()?a?.action==='ore'?'Picar':a?.action==='combat'?'Atacar':'Usar':a?.action==='farm'?(decor?'Colocar':toolName[tool]||'Usar'):'Usar';
 setText(ui.act,label==='Auto'?'Usar':label);
}
function clearStick(){stick=null;vJoy=[0,0];ui.thumb.style.setProperty('--jx','0px');ui.thumb.style.setProperty('--jy','0px')}
function stickMove(e){
 const r=ui.joystick.getBoundingClientRect(),rx=e.clientX-r.left-r.width/2,ry=e.clientY-r.top-r.height/2,d=Math.hypot(rx,ry)||1,m=Math.min(d/(r.width*.33),1);
 vJoy=[rx/d*m,ry/d*m];ui.thumb.style.setProperty('--jx',vJoy[0]*24+'px');ui.thumb.style.setProperty('--jy',vJoy[1]*24+'px');
}
ui.joystick.addEventListener('pointerdown',e=>{if(!started||prologue||rest||conversation||stick!==null||ui.panel.open)return;stick=e.pointerId;ui.joystick.setPointerCapture(stick);route=[];nextAction=null;stickMove(e)});
ui.joystick.addEventListener('pointermove',e=>{if(stick===e.pointerId)stickMove(e)});
for(const type of ['pointerup','pointercancel','lostpointercapture'])ui.joystick.addEventListener(type,e=>{if(stick===e.pointerId)clearStick()});
ui.world.addEventListener('pointerdown',e=>{tap={id:e.pointerId,x:e.clientX,y:e.clientY};ui.world.setPointerCapture(e.pointerId)});
ui.world.addEventListener('pointerup',e=>{if(tap?.id===e.pointerId&&Math.hypot(tap.x-e.clientX,tap.y-e.clientY)<16)worldTap(e.clientX,e.clientY);tap=null});
ui.world.addEventListener('pointermove',e=>{if(e.pointerType==='touch'||ui.panel.open)return;const b=ui.world.getBoundingClientRect();hover={x:Math.floor(((e.clientX-b.left)*viewW/b.width+camX)/T),y:Math.floor(((e.clientY-b.top)*viewH/b.height+camY)/T)}});
ui.world.addEventListener('pointerleave',()=>{hover=null});
ui.act.addEventListener('click',()=>doAction());
ui.journal.addEventListener('click',()=>openPanel('journal'));
ui.map.addEventListener('click',()=>openPanel('map'));
ui.bag.addEventListener('click',()=>openPanel('bag'));
ui.close.addEventListener('click',()=>ui.panel.close());
ui.panel.addEventListener('close',()=>{if(ui.panel.open)return;if(panel==='fish'&&state.fishing)E.cancelFish(state);fishPointer=null;retrieval=null;panel=null;context=null;document.activeElement?.blur();updateHUD();save()});
const arrival=$('arrival');
function beginGame(){
 started=true;ui.splash.hidden=true;lastClock=performance.now();ui.world.focus({preventScroll:true});save();
 toast('Abre Mapa y elige Villa de la Sal. En la herrería venden la azada y en La Alacena la regadera.',4800);
}
function showArrival(replay=false){
 prologue={index:0,born:performance.now(),replay};keys.clear();route=[];nextAction=null;clearStick();
 ui.splash.hidden=true;$('game').dataset.prologue='';
 arrival.showModal();arrivalChapter();
}
function arrivalChapter(){
 const next=$('arrival-next'),c=CHAPTERS[prologue.index],last=prologue.index===CHAPTERS.length-1,portrait=$('arrival-portrait');
 prologue.born=performance.now();$('arrival-scene').textContent=c.actor;
 $('arrival-steps').textContent=CHAPTERS.map((_,i)=>i===prologue.index?'◆':'◇').join('');
 $('arrival-steps').setAttribute('aria-label','Escena '+(prologue.index+1)+' de '+CHAPTERS.length);
 $('arrival-title').textContent=c.title;$('arrival-line').textContent=c.line;
 $('arrival-back').hidden=prologue.index===0;
 $('arrival-skip').textContent=prologue.replay?'Volver a la partida':'Saltar introducción';
 next.textContent=last?(prologue.replay?'Volver a la partida':'Abrir la cancela'):'Continuar';
 portrait.hidden=!c.portrait;
 if(c.portrait){portrait.width=PORTRAIT_W;portrait.height=PORTRAIT_H;paintResidentFace(portrait,c.portrait,voiceMood(c.portrait));}
 next.focus();
}
// If a dialog opened during an unusually slow PNG load, repaint just its
// portrait. Leave conversation choices, focus and progress completely alone.
generatedNeighborsReady.then(ok=>{
 if(!ok)return;
 if(conversation)paintResidentFace($('voice-face'),conversation.npc.id,conversation.mood,true);
 if(prologue){
  const id=CHAPTERS[prologue.index]?.portrait;
  if(id)paintResidentFace($('arrival-portrait'),id,voiceMood(id));
 }
});
function endArrival(){
 if(!prologue)return;
 const {replay}=prologue;prologue=null;arrival.close();delete $('game').dataset.prologue;
 lastClock=performance.now();
 if(!replay)beginGame();
 else ui.world.focus({preventScroll:true});
}
function renderArrival(now){
 const c=CHAPTERS[prologue.index],old={location:state.location,minute:state.minute,season:state.season,rain:state.rain,vX,vY,camX,camY,face};
 const t=reduced?0:Math.min(1,(now-prologue.born)/5800);const shift=c.pan*(t*t*(3-2*t)-.41);
 try{state.location=c.map;state.minute=390;state.season='spring';state.rain=false;schedule(390);scheduleVillageInteriors(390);({x:vX,y:vY}=worldPos(c.map,c.x+shift,c.y));face=c.figure[2];render(now,0,c.figure);}
 finally{Object.assign(state,{location:old.location,minute:old.minute,season:old.season,rain:old.rain});schedule(old.minute);scheduleVillageInteriors(old.minute);({vX,vY,camX,camY,face}=old);}
}
ui.start.addEventListener('click',()=>showArrival());
$('start-direct').addEventListener('click',beginGame);
$('arrival-next').addEventListener('click',()=>{if(prologue.index===CHAPTERS.length-1)endArrival();else{prologue.index++;arrivalChapter()}});
$('arrival-back').addEventListener('click',()=>{if(prologue.index>0){prologue.index--;arrivalChapter()}});
$('arrival-skip').addEventListener('click',endArrival);
arrival.addEventListener('cancel',e=>{e.preventDefault();endArrival()});
function beginRest(automatic=false){
 if(!started||rest||prologue)return;
 rest={at:performance.now(),automatic,done:false,lastFrame:-1};
 keys.clear();running=false;route=[];nextAction=null;clearStick();stepDistance=0;wakeUntil=0;
 if(conversation)endConversation(false);
 if(ui.panel.open)ui.panel.close();
 const root=$('nightfall');
 root.hidden=false;root.dataset.phase='dusk';root.style.opacity='0';root.tabIndex=-1;root.focus({preventScroll:true});
 $('night-caption').textContent=automatic?'Se hizo tarde':'Termina la jornada';
 $('night-heading').textContent='Cae la noche';
}
function morning(){
 if(!rest||rest.done)return;
 rest.done=true;rest.result=E.sleep(state);
 state.location='house';notePersonalQuestEvent(state,'visit','house');face='down';pos(FARMHOUSE_WAKE.x,FARMHOUSE_WAKE.y);fade();lastClock=performance.now();

}
function finishRest(){
 if(!rest)return;
 morning();
 const msg=rest.result?.message||'Amanece un día nuevo.';
 rest=null;$('nightfall').hidden=true;lastClock=performance.now();
 if(!reduced&&wakeUntil<=lastClock)wakeUntil=lastClock+1050;
 ui.world.focus({preventScroll:true});react({ok:true,message:msg},3300);
}
function updateRest(now){
 const root=$('nightfall'),elapsed=now-rest.at,end=reduced?760:3550,dayAt=reduced?410:2110;
 if(elapsed>=end){finishRest();return;}
 if(elapsed>=dayAt&&!rest.done){morning();wakeUntil=rest.at+end+520;}
 const stage=elapsed<end*.28?'dusk':elapsed<dayAt?'night':'dawn';
 if(root.dataset.phase!==stage){
   root.dataset.phase=stage;
   $('night-heading').textContent=stage==='night'?'El valle descansa':'Amanece en casa';
   $('night-caption').textContent=stage==='night'?'Finca del Alisio':seasonName()+' · Día '+state.seasonDay+(rest.result?.paid?' · Envíos: +'+nf.format(rest.result.paid)+' soles':'');
 }
 const opacity=Math.min(1,elapsed/(reduced?140:760),(end-elapsed)/(reduced?170:810));
 root.style.opacity=String(Math.max(0,opacity));
 const frame=Math.floor(elapsed/90);
 if(frame!==rest.lastFrame){
   rest.lastFrame=frame;
   const t=stage==='dusk'?elapsed/(end*.28):stage==='night'?(elapsed-end*.28)/(dayAt-end*.28):(elapsed-dayAt)/(end-dayAt);
   paintNight($('night-paint').getContext('2d'),stage,reduced?.7:clamp(t,0,1),reduced);
 }
}
function suspend(){running=false;keys.clear();clearStick();route=[];nextAction=null;save()}
addEventListener('blur',suspend);addEventListener('pagehide',suspend);document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()});
if(!mobile)document.querySelector('.top-actions').append(ui.bag)
btn(document.querySelector('.top-actions'),'Ajustes',()=>openPanel('options')).id='settings-toggle';
addEventListener('pointerdown',sound)
ui.world.addEventListener('wheel',e=>{
 if(!started||prologue||rest||conversation||ui.panel.open)return
 e.preventDefault()
 const slots=state.kit.belt.length,j=state.kit.active>=0?state.kit.active:0,dir=Math.sign(e.deltaY);
 if(!dir)return;
 for(let k=1;k<=slots;k++){const i=(j+k*dir+slots)%slots;if(state.kit.belt[i]&&kitEntry(state,state.kit.belt[i])?.usable){pickSlot(i);break;}}
},{passive:false})
addEventListener('keydown',e=>{
 if(rest){if(e.code==='Escape'){finishRest();e.preventDefault();}return;}
 if(conversation){
   if(e.code==='Escape'||e.code==='KeyE'){endConversation();e.preventDefault();}
   return;
 }
 if(e.ctrlKey||e.altKey||e.metaKey||!started||prologue||rest||ui.panel.open)return
 sound()
 const code=binding(e.code)
 if(!code)return
 if(code==='ShiftLeft'||code==='ShiftRight')running=true
 if(Object.hasOwn(dirs,code)){keys.add(code);route=[];nextAction=null;e.preventDefault()}
 if(e.repeat)return
 if(code==='KeyE'||(code==='Space'&&!(e.target instanceof HTMLButtonElement))){doAction();e.preventDefault()}
 if(code==='KeyQ')openPanel('bag')
 if(code==='KeyM')openPanel('map')
 if(code==='KeyJ')openPanel('journal')
 const n=Number(code.replace('Digit',''));if(n>=1&&n<=state.kit.belt.length)pickSlot(n-1)
})
addEventListener('keyup',e=>{
 const code=binding(e.code);keys.delete(code)
 if(code?.startsWith('Shift'))running=false
})
function movement(now,dt){
 stepDistance=0;
 if(!started||prologue||rest||conversation||ui.panel.open||stroke||now<moveLock)return;
 const held=(...list)=>list.some(k=>keys.has(k));
 let sx=Number(held('KeyD','ArrowRight'))-Number(held('KeyA','ArrowLeft')),sy=Number(held('KeyS','ArrowDown'))-Number(held('KeyW','ArrowUp'));
 if(!sx&&!sy&&Math.hypot(...vJoy)>.16)[sx,sy]=vJoy;
 stepRun=running;
 const pace=dt*(stepRun?9.8:6.25);
 if(sx||sy){
   route=[];nextAction=null;
   const d=unitVector(sx,sy);
   face=Math.abs(sx)>Math.abs(sy)?(sx>0?'right':'left'):(sy>0?'down':'up');
   moveFeet(vX+d.x*pace,vY+d.y*pace);return;
 }
 if(route.length){
   const next=route[0],x=vX,y=vY,dx=next.x-x,dy=next.y-y;
   const p=approachPoint(x,y,next.x,next.y,pace);
   if(Math.abs(dx)+Math.abs(dy)>.0001)face=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');
   if(!p.done&&!moveFeet(p.x,p.y)){route=[];nextAction=null;return;}
   if(p.done){
     if(Math.abs(dx)+Math.abs(dy)>.0001)moveFeet(p.x,p.y);
     if(route.length&&route[0]===next&&(Math.abs(vX-next.x)+Math.abs(vY-next.y)<.015||(foot().x===next.x&&foot().y===next.y)))route.shift();
     else if(route.length&&route[0]===next){route=[];nextAction=null;}
   }
   return;
 }
 if(nextAction){const a=nextAction;nextAction=null;lookAt(a.x,a.y);doAction(a);}
}
// Movement and recoil live only in the renderer. Saved coordinates stay integral.
const enemyMotion=new WeakMap()
function enemyPosition(o,now){
 const m=enemyMotion.get(o)
 if(!m||reduced)return o
 const t=clamp((now-m.start)/m.ms,0,1)
 const f=m.lunge?Math.sin(t*Math.PI):1-t*t*(3-2*t)
 return {...o,x:o.x+f*m.dx,y:o.y+f*m.dy-(o.type==='slime'?.18:.06)*Math.sin(t*Math.PI)}
}
function enemies(now){
 if(!started||!mine()||ui.panel.open||stroke?.apply||now-lastMine<1030)return;
 lastMine=now;
 for(const o of state.mine.enemies.filter(e=>e.hp)){
   const d=distance(o,here());if(d>1)o.warn=false;
   if(d<=1){
     if(!o.warn){o.warn=true;continue}
     o.warn=false;
     if(now>damagedUntil){
       enemyMotion.set(o,{start:now,ms:260,lunge:true,dx:(state.x-o.x)*.55,dy:(state.y-o.y)*.55})
       state.hp=Math.max(0,state.hp-(o.type==='spirit'?11:6));damagedUntil=now+1040;toast('Cuidado, la criatura se acerca.',650);}
   }else if(d<=6&&now-lastStep<2000){
     const dx=Math.sign(state.x-o.x),dy=Math.sign(state.y-o.y);
     for(const [ox,oy] of [[dx,0],[0,dy]]){if((ox||oy)&&walkable(o.x+ox,o.y+oy)&&!(o.x+ox===state.x&&o.y+oy===state.y)){enemyMotion.set(o,{start:now,ms:o.type==='bat'?210:325,dx:-ox,dy:-oy});o.x+=ox;o.y+=oy;break;}}
   }
 }
 if(!state.hp){E.leaveMine(state);state.location='house';pos(FARMHOUSE_WAKE.x,FARMHOUSE_WAKE.y);state.hp=50;state.energy=Math.max(18,state.energy);fade();toast('Te retiras a la finca. No has perdido tus objetos.',3200);}
}
const groundCache=new Map(),GROUND_LIMIT=16;
const distantSea=new Map();
function seaTile(g,x,y,season,land){
 // Open water outside the playable chunks is scenery. Reuse its native
 // pixels instead of rebuilding dozens of wave shapes on every frame.
 const dry=(u,v)=>{const k=land?.(u,v);return !!k&&k!=='water'&&k!=='bridge';};
 const edge={n:dry(x,y-1),s:dry(x,y+1),w:dry(x-1,y),e:dry(x+1,y)};
 const seed=(x*127+y)%127,key=season+'/'+seed+'/'+Object.values(edge).map(Number).join('');
 let canvas=distantSea.get(key);
 if(!canvas){
  canvas=document.createElement('canvas');canvas.width=canvas.height=TILE_PIXELS;
  const p=canvas.getContext('2d',{alpha:false});p.scale(1/ART_UNITS_PER_PIXEL,1/ART_UNITS_PER_PIXEL);
  p.imageSmoothingEnabled=false;
  drawTile(p,'water',0,0,{season,time:0,seed,edge});
  distantSea.set(key,canvas);
  if(distantSea.size>384)distantSea.delete(distantSea.keys().next().value);
 }
 g.drawImage(canvas,x*T,y*T,T,T);
}
// 0.33: open water between districts uses the same tone ramp as district water,
// with a per-pixel curved shore from the atlas distance field.
const openWaterTiles=new Map();
function openWater(g,x,y,season){
 const id=x+','+y+'/'+season;let c=openWaterTiles.get(id);
 if(c===undefined){
  c=document.createElement('canvas');c.width=c.height=TILE_PIXELS;
  if(!paintOpenWater(c.getContext('2d'),season,openWaterKind(x,y),x,y,shoreField,TILE_PIXELS))c=null;
  openWaterTiles.set(id,c);if(openWaterTiles.size>2400)openWaterTiles.delete(openWaterTiles.keys().next().value);
 }
 if(c)g.drawImage(c,x*T,y*T,T,T);
}
let pavingRevision=0;
const waterMaps=new Set(['lake','port','station','farm','river','beach','orchard-road','pine-pass','umbria',HIGH_VILLA_ID,'arrabal']),waterLand=new Map();
function terrainSampler(map){
 const tag=map+'/'+(map==='river'&&state.bridge);
 let fn=waterLand.get(tag);
 if(!fn){fn=(x,y)=>landAt(x,y,map);waterLand.set(tag,fn);}
 return fn;
}

function groundKey(map,backdrop){
 const modular=backdrop?0:residentModularRevision(mapFor(map));
 return [map,state.season,backdrop?.revision??(modular?'m'+modular:residentInteriorRevision(map)),map==='river'?state.bridge:false,map==='mine'?state.mine.floor:map==='house'?[state.minute>=1130||state.minute<390,state.rain,state.houseAnnex].join('-'):map==='farm'?[Number(featureOpen(state,'terrace')),pavingRevision].join('-'):map===RELIC_HOUSE_ID?relicProgress(state).stage:0].join('/');
}
function outsideInput(map){
 const {x:ox,y:oy}=ORIGINS[map];
 const base=waterMaps.has(map)?terrainSampler(map):(x,y)=>landAt(x,y,map);
 const land=map==='town'?(x,y)=>base(x,y)==='water'?'stone':base(x,y):
  map==='farm'?(x,y)=>farmTile(x,y,map)?.decor==='path'?'stone':base(x,y):base;
 // Fuera del distrito, la roca y la nieve se funden como monte y la pasarela como camino.
 const outside=k=>k==='rock'||k==='snow'?'darkGrass':k==='bridge'?'path':k;
 const across=(x,y)=>x>=0&&y>=0&&x<40&&y<30?land(x,y):outside(landAtWorld(ox+x,oy+y,state));
 return {info:{map,ox,oy,season:state.season,terrace:map==='farm'&&featureOpen(state,'terrace')},land:across,raw:base};
}
function storeGround(k,ground){
 groundCache.set(k,ground);
 while(groundCache.size>GROUND_LIMIT){
  const gone=groundCache.keys().next().value,asset=groundCache.get(gone);groundCache.delete(gone);
  if(asset.close)asset.close();else asset.width=asset.height=1;
 }
}
let terrainWorker=null,warmEntry=null,warmFailed=false,lastWarm=-1e9;
function canvasGround(map,backdrop){
 const outside=isOverworld(map),k=groundKey(map,backdrop);
 const old=groundCache.get(k);
 if(old){groundCache.delete(k);groundCache.set(k,old);return old;}
 const ground=document.createElement('canvas');ground.width=40*TILE_PIXELS;ground.height=30*TILE_PIXELS;
 const g=ground.getContext('2d',{alpha:false});g.scale(1/ART_UNITS_PER_PIXEL,1/ART_UNITS_PER_PIXEL);g.imageSmoothingEnabled=false;
 if(outside){
  const {info,land,raw}=outsideInput(map);drawOutdoorGround(g,info,land,raw);
 }else if(!paintFurnishedRoomBackdrop(g,backdrop,mapFor(map))&&!paintResidentModularGround(g,mapFor(map))){
  const land=(x,y)=>landAt(x,y,map);
  if(!drawCityGround(g,land,map,{season:state.season,rain:state.rain})){
   for(let y=0;y<30;y++)for(let x=0;x<40;x++){
    const id=land(x,y);
    drawTile(g,id,x*T,y*T,{map,floor:state.mine.floor,season:state.season,seed:x*127+y});
    decorateTile(g,id,x,y,land,state.season,map);
   }
  }
  if(map==='house'){
   drawFarmhouseInterior(g,{minute:state.minute,rain:state.rain});
   if(state.houseAnnex)drawAnnex(g);
  }
  if(map===FARM_CAVE.id)drawFarmCave(g);
  if(map===NORA_ROOM)drawNoraRoom(g);
  if(map===RELIC_HOUSE_ID)drawRelicHouseInterior(g,{stage:relicProgress(state).stage});
  if(isVillageInterior(map))drawVillageInterior(g,map);
  else if(HOME_INTERIORS[map]||UPPER_INTERIORS[map])paintDetailedInterior(g,map,mapFor(map).room);
 }
 storeGround(k,ground);
 return ground;
}

let fitGrid=null,fitZoom=null;
if(typeof ResizeObserver==='function')new ResizeObserver(()=>{fitGrid=null;}).observe(ui.world);
else addEventListener('resize',()=>{fitGrid=null;});
function fit(){
 const zoom=settings.zoom??0;
 if(fitGrid&&zoom===fitZoom){reduced=settings.reduced;return;}
 const b=ui.world.getBoundingClientRect();
 const grid=screenGrid(b.width,b.height,zoom);fitGrid=grid;fitZoom=zoom;
 reduced=settings.reduced;
 magnification=grid.magnification;viewW=grid.unitsWide;viewH=grid.unitsHigh;
 if(ui.world.width!==grid.width||ui.world.height!==grid.height){
   ui.world.width=grid.width;ui.world.height=grid.height;
 }
 if(worldPixels.width!==grid.pixelsWide||worldPixels.height!==grid.pixelsHigh){
   worldPixels.width=grid.pixelsWide;worldPixels.height=grid.pixelsHigh;
 }
 ctx.setTransform(1/ART_UNITS_PER_PIXEL,0,0,1/ART_UNITS_PER_PIXEL,0,0);
 ctx.imageSmoothingEnabled=false;
}
function outline(x,y,color){
 ctx.lineWidth=ART_UNITS_PER_PIXEL;ctx.strokeStyle=color;
 ctx.strokeRect(x*T+1,y*T+1,T-2,T-2);
}
function render(now,dt,figure=null){
 fit();
 const feet=foot(),isOutside=exterior(state.location),moving=!prologue&&stepDistance>0;
 phase=moving?(phase+stepDistance*T/(stepRun?48:32))%1:0;
 const {minX,minY,maxX,maxY}=isOutside?WORLD_BOUNDS:{minX:0,minY:0,maxX:40,maxY:30};
 const focusX=state.location==='house'&&viewW>=525?(state.houseAnnex?23:20):vX;
 const mx=clamp(focusX*T+16-viewW/2,minX*T,Math.max(minX*T,maxX*T-viewW));
 const focusY=state.location==='house'?14.5:indoors(state.location)?city(state.location)?(vY+16.5)/2:16.4:vY;
 const my=clamp(focusY*T+19-viewH*.56,minY*T,Math.max(minY*T,maxY*T-viewH));
 camX=snapArt(mx);camY=snapArt(my);
 const left=Math.max(minX,Math.floor(camX/T)-1),right=Math.min(maxX-1,Math.ceil((camX+viewW)/T)+1),top=Math.max(minY,Math.floor(camY/T)-2),bottom=Math.min(maxY-1,Math.ceil((camY+viewH)/T)+2);
 ctx.fillStyle=mine()?'#434858':'#587c52';ctx.fillRect(0,0,worldPixels.width*ART_UNITS_PER_PIXEL,worldPixels.height*ART_UNITS_PER_PIXEL);
 ctx.save();ctx.translate(-camX,-camY);
 const outdoors=isOutside||state.location==='puerto-albor',night=outdoors?eveningLight(state.minute).lamps:0;
 const lights=[],stack=[],relics=Object.keys(state.relicHouse.shown),relicStage=Number(relics.length>=2)+Number(relics.length>=4)+Number(relics.length>=6);
 if(isOutside){
   scene(ctx,state,{left,right,top,bottom},reduced?0:now,stack,visibleObject,resourceCleared,id=>neighborScope==='valley'?neighborMotion.pose(id):null);
   if(!reduced)drawEveningDepartures(now,stack,left,right,top,bottom);
 }
 const chunks=isOutside?['farm']:[state.location];
 const backdrop=isOutside?null:residentRoomBackdrop(mapFor(state.location));
 for(const map of chunks){
   const {x:ox,y:oy}=worldPos(map,0,0);
   if(ox>right+5||oy>bottom+5||ox+39<left-5||oy+29<top-5)continue;
   const visibleGround=ox*T<camX+viewW&&oy*T<camY+viewH&&(ox+40)*T>camX&&(oy+30)*T>camY;
   if(!isOutside)ctx.drawImage(canvasGround(map,backdrop),ox*T,oy*T,40*T,30*T);
   if(backdrop)for(const mask of backdrop.masks){
    const l=backdrop.rect[0]/T+ox+mask.cut[0]/TILE_PIXELS;
    const t=backdrop.rect[1]/T+oy+mask.cut[1]/TILE_PIXELS;
    if(l+mask.cut[2]/TILE_PIXELS<left||l>right||t+mask.cut[3]/TILE_PIXELS<top||t>bottom)continue;
    stack.push({kind:'authored-room-occlusion',mask,ox,oy,x:mask.x+ox,y:mask.y+oy});
   }
   const land=(x,y)=>landAt(x,y,map);
   if(!isOutside&&visibleGround&&waterMaps.has(map)&&!reduced){
     ctx.save();ctx.translate(ox*T,oy*T);
     animateWater(ctx,terrainSampler(map),state.season,map,reduced?0:now,{left:left-ox,right:right-ox,top:top-oy,bottom:bottom-oy},{rain:state.rain});
     ctx.restore();
   }
   if(map===HIGH_VILLA_ID&&ox+36>=left&&ox+30<=right&&oy+15>=top&&oy+11<=bottom)paintVillaWaterfall(ctx,ox*T,oy*T,reduced?0:now);
   if(map==='farm'){
     const x1=Math.max(0,left-ox),y1=Math.max(0,top-oy),x2=Math.min(39,right-ox),y2=Math.min(29,bottom-oy);
     for(let y=y1;y<=y2;y++)for(let x=x1;x<=x2;x++){
       const t=farmTile(x,y,map);if(!t)continue;
       const wx=x+ox,wy=y+oy,py=wy*T,px=wx*T;
       if(t.decor==='path')drawTile(ctx,'stone',px,py,{season:state.season,seed:x*137+y});
       if(t.tilled){
         const soil=t.tilled?{n:farmTile(x,y-1,map)?.tilled,s:farmTile(x,y+1,map)?.tilled,w:farmTile(x-1,y,map)?.tilled,e:farmTile(x+1,y,map)?.tilled}:null;
         if(!drawProductionFurrow(ctx,px,py,t,soil,(u,v)=>farmTile(x+u,y+v,map)?.tilled))drawTile(ctx,t.watered?'wet':'tilled',px,py,{season:state.season,time:reduced?0:now,seed:x*127+y,soil});
       }
       const tree=E.treeAt(state,x,y);
       if(tree)stack.push({x:wx,y:wy,map,sx:x,sy:y,kind:'planted-orchard',opts:tree});
       if(t.crop){const c=E.CROPS[t.crop],stage=Math.min(3,Math.floor(t.age*3/c.days));stack.push({x:wx,y:wy,map,kind:'crop',opts:{crop:c.harvest,name:c.harvest,stage,ready:t.age>=c.days}});}
       if(t.debris)stack.push({x:wx,y:wy,map,sx:x,sy:y,kind:({grass:'weeds',twig:'wood',stone:'rock',log:'log',boulder:'boulder'})[t.debris],opts:{hp:t.debrisHP,maxHp:t.debris==='boulder'?8:6}});
       if(t.decor&&t.decor!=='path')stack.push({x:wx,y:wy,map,kind:t.decor==='flowerpot'?'flower':t.decor,opts:W.MACHINES[t.decor]?{status:W.jobAt(state,x,y)?.status||'idle'}:undefined});
       if(t.compost){ctx.fillStyle='#b19068';ctx.fillRect(px+4,py+5,2,2);ctx.fillRect(px+23,py+22,3,2);}
     }
   }
   const push=o=>stack.push({...o,map,sx:o.x,sy:o.y,x:o.x+ox,y:o.y+oy});
   if(map!=='mine'){
     if(!isOutside&&map==='beach'){
       for(const o of harborPieces)if(o.x>left-ox-4&&o.x<right-ox+4&&o.y>top-oy-4&&o.y<bottom-oy+4)push(o);
       if(ox+20<right+3&&ox+29>left-3&&oy+16>=top&&oy+16<=bottom+3)drawHarborLine(ctx,ox*T,oy*T,reduced?0:now,state.minute);
     }
     if(!isOutside)for(const o of nature)if(o.map===map&&(!state.foraged[o.id]||state.day-state.foraged[o.id]>=2))push(o);
     if(!isOutside)for(const o of mapFor(map).objects){
       if(backdrop&&o.kind==='resident-stair'&&!backdrop.info.paintedConnectors?.includes(o.id)&&
          (Math.hypot(vX-o.x,vY-o.y)<=3||hover?.x===o.x+ox&&hover?.y===o.y+oy))paintResidentBackdropConnector(ctx,o,ox,oy);
       if(isModularGroundProp(o)||suppressBackdropObject(backdrop,o))continue;
       const motion=trackedNeighbor(o,map)&&neighborMotion.pose(o.npc);
       const x=motion?.x??o.x,y=motion?.y??o.y;
       if(!visibleObject(o,map)||x<left-ox-3||x>right-ox+3||y<top-oy-4||y>bottom-oy+4)continue;
       if(motion){push({...o,x,y,motion});continue;}
       if(exterior(map)&&o.action==='travel')continue;
       if(map==='farm'&&o.solid&&resourceCleared(o.x,o.y)){
         if(o.kind!=='rock')push({...o,kind:'stump',opts:{...o.opts,formerly:o.kind}});
         continue;
       }
       push(o.kind==='portal'&&o.action==='travel'?{...o,kind:'sign'}:o);
     }
     if(map==='farm'&&state.coop){
       push({x:coopSite.x,y:coopSite.y,kind:'barn',label:'Gallinero'});
       // Fauna renders around the coop; these offsets never affect saved actors or collision.
       for(let i=0;i<state.ducks;i++){
         const awake=state.minute>=390&&state.minute<1180&&!reduced;
         const step=awake?(now/3600+i*.43)%1:0;
         const part=step<.26?step/.26:step<.55?1:step<.81?1-(step-.55)/.26:0;
         const x=coopSite.x-1.25+i*.88+part*.19;
         const moving=awake&&(step<.26||step>=.55&&step<.81);
         const direction=awake?(step<.55?'right':'left'):(i%2?'left':'right');
         push({x,y:coopSite.y+1.9+(i%2)*.28,kind:'duck',opts:{direction,motion:moving?'walk':'idle'}});
       }
       for(let i=0;i<state.coop.birds;i++){
         const phase=now*.0018+i,t=reduced?0:phase;
         const x=coopSite.x+(i%2)*.98+.30+Math.sin(t)*.12;
         const y=coopSite.y+1.25+Math.floor(i/2)*.59+(reduced?0:Math.cos(now*.001+i)*.17);
         const motion=state.minute>=1200||state.minute<380?'sleep':Math.abs(Math.cos(t))>.72?'walk':'peck';
         const direction=Math.cos(t)<0?'left':'right';
         push({x,y,kind:'chicken',opts:{direction,motion,coat:i%2?'brown':'white'}});
       }
     }
   }else{
     for(let x=6;x<35;x+=7)for(let y of [5,13,24])push({x,y,kind:'torch'});
     push({x:20,y:4,kind:'portal'});push({x:20,y:23,kind:'portal'});
     for(const o of state.mine.nodes)if(o.hp)push({...o,kind:'ore',opts:{ore:o.type,damaged:o.hp<o.maxHp,floor:state.mine.floor,name:o.type,color:({copper:'#d59266',quartz:'#eedcc8',amber:'#e5b35b',gem:'#84d1d2',coal:'#34434e'})[o.type]}});
     for(const o of state.mine.enemies)if(o.hp){
       const anim=enemyMotion.get(o);
       const lunge=anim?.lunge&&now<anim.start+anim.ms?Math.max(0,(now-anim.start)/anim.ms):undefined;
       const direction=state.x<o.x?'left':'right';
       push({...enemyPosition(o,now),kind:'enemy',opts:{type:o.type,alert:o.warn,lunge,direction,color:({slime:'#8fbc94',bat:'#967bb1',spirit:'#78c3cc'})[o.type]}});
     }
   }
 }
 const f=front(),fWorld=worldPos(state.location,f.x,f.y);
 if(!prologue&&!rest&&!state.fishing&&tool==='rod'){
  const wet=waterAction(f.x,f.y);
  if(wet){const q=worldPos(state.location,wet.water.x,wet.water.y);drawFishingRipples(ctx,q.x*T+16,q.y*T+16,reduced?0:now,{rain:state.rain});}
 }
 const hoverCell=hover&&isOutside?worldCell(hover.x,hover.y,state):hover?{...hover,map:state.location}:null;
 if(started&&!prologue&&hover&&hoverCell&&(farmTile(hoverCell.x,hoverCell.y,hoverCell.map)||((hoverCell.map!=='trail'||hoverCell.walkable)&&distance(feet,hover)<=2)))outline(hover.x,hover.y,'#fff4bfaa');
 else if(started&&!prologue&&(farmTile(f.x,f.y)||targetAt(f.x,f.y)))outline(fWorld.x,fWorld.y,'#fff1c679');
 if(isOutside&&route.length){
  ctx.fillStyle='#704631';
  for(let i=1;i<Math.min(11,route.length);i+=2){
   const {x,y}=route[i],u=x*T+14,v=y*T+16;
   ctx.fillStyle='#67463299';ctx.fillRect(u-2,v,8,6);
   ctx.fillStyle='#ffed9a';ctx.fillRect(u,v-2,4,6);
  }
 }
 if(nextAction&&route.length){const p=worldPos(nextAction.map||state.location,nextAction.x,nextAction.y);outline(p.x,p.y,'#ffe690');}
 if(!mine())for(const o of stack)if(o.kind!=='piece'&&o.kind!=='authored-room-occlusion'&&!(isOutside&&(o.kind==='tree'||o.kind==='pine'||o.kind==='bench')))castPixelShadow(ctx,o.kind,o.x*T,o.y*T,state.season,state.rain?.5:1);
 const figurePos=figure?worldPos(state.location,figure[0],figure[1]):{x:vX,y:vY};
 stack.push({...figurePos,kind:'player'});
 if(isOutside)contacts(ctx,stack,state.rain,state.minute,night,state.season);
 const pull=retrieval?(now-retrieval.start)/470:1
 const retrieving=!reduced&&pull>=0&&pull<1
 let playerKey
 const artModularRoom=!!mapFor(state.location)?.room?.modular;
 // On the same row the hands and tools must remain visible over signs and trunks.
 stack.sort((a,b)=>a.y-b.y||Number(a.kind==='player')-Number(b.kind==='player')||a.x-b.x);
 for(const o of stack){
   if(o.kind==='authored-room-occlusion'){paintResidentBackdropOcclusion(ctx,backdrop,o.mask,o.ox,o.oy);continue;}
   const mark=o.map==='farm'&&impactMarks.get((o.sx??o.x)+','+(o.sy??o.y)),pulse=!reduced&&mark&&mark.until>now?Math.sin((mark.until-now)*.072)*1.75:0;
   const x=snapArt(o.x*T+pulse),y=snapArt(o.y*T);
   if(o.kind==='azulejo'){
    ctx.save();ctx.scale(2,2);ceramic(ctx,x/2+8,y/2+15,o.i,state.life.flags[o.id],reduced?0:now);ctx.restore();continue;
   }
   if(o.kind==='piece'){if(night>.012&&state.life.switches[o.key]!==false){
     const lamp=atlasLamp(o.id,x,y);if(lamp)lights.push(lamp);
    }
    piece(ctx,o,reduced?0:now,{...figurePos,season:state.season,minute:state.minute,rain:state.rain,switches:state.life.switches,night:night>.012,lamplight:night,lights,crest:o.id===73&&album(state).count===6});continue;}
   if(o.kind==='player'){
     if(now<wakeUntil&&!prologue&&!reduced&&state.location==='house'&&!moving){
       drawHeroWake(ctx,x,y,1-(wakeUntil-now)/1050,{dir:'down'});continue;
     }
     if(moving)wakeUntil=0;
     ctx.save();ctx.translate(x+16,y+29);
     const cast=(now-fishingStart)/duration.fish
     playerKey=drawPerson(ctx,-16,-29,{dir:face,moving,phase,time:reduced?0:now,style:'player',run:stepRun,
       progress:retrieving?.64-.58*pull:state.fishing?(reduced?.65:Math.min(.64,cast)):stroke?(now-stroke.start)/(stroke.end-stroke.start):0,
       action:state.fishing||retrieving?'fish':stroke?.action})
     ctx.restore();
   }
   else if(o.kind==='npc'){
     const dx=feet.x-o.x,dy=feet.y-o.y,moving=!!o.motion?.moving;
     const toward=Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down');
     const dir=moving?o.motion.dir:distance(o,feet)<2.8?toward:o.motion?.dir||'down';
     drawPerson(ctx,x,y,{dir,moving,phase:o.motion?.phase,time:reduced?0:now+(o.sx??Math.round(o.x))*137,style:o.npc,mood:conversation?.npc.id===o.npc?spriteMood(conversation.mood):undefined});
   }
   else {
     const occludes=['tree','pine','mill','farmhouse','shop','barn'].includes(o.kind)&&Math.abs(vX-o.x)<1.25&&o.y>vY&&o.y-vY<2.8
     if(occludes)ctx.globalAlpha=.48
     const art={artModularRoom,stage:o.kind.startsWith('relic-')?relicStage:undefined,shown:relics,time:reduced?0:now,minute:state.minute,season:state.season,rain:state.rain,fixed:state.mill,seed:(o.sx??o.x)*131+(o.sy??o.y)*37,id:o.id,label:o.label,map:o.map,...o.opts,state,harvested:!!state.foraged[o.id]&&state.day-state.foraged[o.id]<2,fruit:false};
     if(o.kind==='village-lamp'&&Object.hasOwn(state.life.switches,o.id)){
       if(state.life.switches[o.id]&&night>.012)lights.push(localEmission(o.kind,o.x,o.y));
       drawSite(ctx,x,y,{...art,type:'lamp'});continue;
     }
     if(night>.012){const light=localEmission(o.kind,o.x,o.y);if(light)lights.push(light);}
     if(isOutside&&(o.kind==='tree'||o.kind==='pine')){
      const tree=tallerTree(o.kind==='pine'?148:145,state.season,(o.x*5+o.y*3)%9,true);
      if(tree){
       ctx.save();ctx.scale(2,2);
       drawTallerTree(ctx,tree,x/2+8,y/2+14);ctx.restore();
      }else drawObject(ctx,o.kind,x,y,art);
     }
     else if(isOutside&&o.kind==='mill'){
      ctx.save();ctx.scale(2,2);
      const drawn=drawTaller(ctx,state.mill?'mill':'mill-broken',x/2+8,y/2+15,{rain:art.rain},art.time);
      ctx.restore();
      if(!drawn)drawObject(ctx,o.kind,x,y,art);
     }
     else if(o.kind==='planted-orchard'){if(!drawProductionOrchard(ctx,x,y,art))drawOrchard(ctx,x,y,art);}
     else if(o.kind==='ore'&&drawProductionOre(ctx,x,y,art)||o.kind==='barn'&&o.label==='Gallinero'&&drawProductionCoop(ctx,x,y)||state.location==='mine'&&o.kind==='portal'&&drawProductionPort(ctx,x,y,state.mine.floor,state.mine.opened&&o.y===4)){}
     else if(!drawStreetLamp(ctx,o.kind,x,y,art,isOutside)&&!drawVillaProp(ctx,o.kind,x,y,art)&&!drawPlazaProp(ctx,o.kind,x,y,art)&&!drawGeoProp(ctx,o.kind,x,y,art))drawObject(ctx,o.kind,x,y,art);
     if(!reduced&&o.opts?.formerly&&mark?.gone&&mark.until>now)drawTreeFall(ctx,x,y,(now-mark.born)/(mark.until-mark.born),o.opts.formerly==='pine');
     if(!reduced&&['farmhouse','shop','inn','shopfront'].includes(o.type||o.kind)&&mapFor(o.map)?.objects.some(v=>v.npc&&visibleObject(v,o.map)&&Math.abs(v.x-o.sx)<6&&Math.abs(v.y-o.sy)<5)){
       for(let j=0;j<4;j++){
        const rise=(Math.floor(now/140)+j*7)%28;
        ctx.fillStyle='rgba(246,239,210,'+(.65-rise/50)+')';
        ctx.fillRect(x+34+Math.round(Math.sin(rise*.2)*4),y-72-rise,6+Math.floor(rise/4),6);
       }
     }
     if(mark&&mark.until>now&&mark.hp>0&&mark.max){
       ctx.fillStyle='#4b3b39';ctx.fillRect(x+5,y+29,22,3);
       ctx.fillStyle='#ddbd78';ctx.fillRect(x+6,y+30,Math.max(1,Math.round(20*mark.hp/mark.max)),1);
     }
     ctx.globalAlpha=1
   }
   if(o.kind==='enemy'&&o.hp<o.maxHp){ctx.fillStyle='#362c3f';ctx.fillRect(x+8,y+5,16,2);ctx.fillStyle='#f2ad92';ctx.fillRect(x+8,y+5,Math.round(16*o.hp/o.maxHp),2);}
 }
 const px=snapArt(vX*T)+16,py=snapArt(vY*T)+29
 if(stroke&&!reduced){const t=worldPos(state.location,stroke.x,stroke.y);accent(ctx,playerKey,px,py,t.x*T+16,t.y*T+17,(now-stroke.start)/(stroke.end-stroke.start));}
 if((state.fishing||retrieving)&&context){
  const local=waterTarget(context),spot=worldPos(state.location,local.x,local.y);
  const t=retrieving?pull:0
  const fx=spot.x*T+16,fy=spot.y*T+16
  const x=fx+(px-fx)*t,y=fy+(py-22-fy)*t-34*Math.sin(t*Math.PI)
  if(!retrieving&&(reduced||now-fishingStart>duration.fish*.75))drawFishingRipples(ctx,fx,fy,reduced?0:now,{force:true,rain:state.rain});
  fishingLine(ctx,playerKey,px,py,x,y,reduced?700:now-fishingStart)
  if(retrieving&&retrieval.caught)drawObject(ctx,'fish',x-16,y-10,{time:now,type:retrieval.type})
 }
 particles=particles.filter(p=>now-p.b<(p.leaf?720:390));
 for(const p of particles){if(now<p.b)continue;const f=(now-p.b)/1000;ctx.globalAlpha=clamp(1.2-f*(p.leaf?1.7:3),0,1);ctx.fillStyle=p.color;ctx.fillRect(Math.floor((isOverworld(state.location)?ORIGINS[state.location].x*T:0)+p.x+p.dx*f+(p.leaf?Math.sin(f*16+p.x)*4:0)),Math.floor((isOverworld(state.location)?ORIGINS[state.location].y*T:0)+p.y+p.dy*f+117*f*f),p.leaf?4:2,2);}
 ctx.globalAlpha=1;
 ctx.restore();
 if(outdoors){
   if(night>.012&&state.location==='port'){
    const b={x:22,y:135};
    for(let i=0;i<9;i++){
     const x=20.55+i*.9;
     lights.push({style:'harbor',x:(b.x+x)*T+12,y:(b.y+16)*T-15+4*Math.sin((x-20.55)*1.3)});
    }
   }
   shadeValley(ctx,{x:camX,y:camY,w:viewW,h:viewH},lights,{minute:state.minute,coast:state.location==='beach',rain:state.rain});
 }
 if(outdoors&&state.rain&&!reduced){ctx.fillStyle='#cadee95c';for(let j=0;j<90;j++){const x=((j*83+now*.071)%viewW)|0,y=((j*53+now*.36)%viewH)|0;ctx.fillRect(x,y,1,5);}}
 if(outdoors&&!state.rain&&!reduced){
   const dusk=state.minute>=1080;
   for(let i=0;i<13;i++){
     const x=((i*91+now*.011)%viewW)|0,y=(i*67%viewH+Math.sin(now*.002+i)*13)|0;
     ctx.fillStyle=dusk?'#fded83ad':i%3?'#fff5b340':'#ffe6b177';ctx.fillRect(x,y,2,2);
     if(i%5===0){
       const wave=(Math.floor(now/140)+i)%4;
       ctx.fillStyle=dusk?'#f7dc5288':'#eec0a5';
       ctx.fillRect(x-2,y-wave,2,2);ctx.fillRect(x+2,y-wave,2,2);
     }
   }
 }
 if(outdoors&&night){
   const b={x:22,y:135};
   if(b.x+20<right+3&&b.x+29>left-3&&b.y+16>=top&&b.y+16<=bottom+3){
     ctx.save();ctx.translate(-camX,-camY);drawHarborLine(ctx,b.x*T,b.y*T,reduced?0:now,state.minute,true);ctx.restore();
   }
 }
 const topWash=ctx.createLinearGradient(0,0,0,102);topWash.addColorStop(0,outdoors&&night<.15&&!state.rain?'#23433623':'#203d353e');topWash.addColorStop(1,'#203d3500');
 ctx.fillStyle=topWash;ctx.fillRect(0,0,viewW,102);
 // The final sample is integer nearest-neighbour; only the outer edge is cropped.
 output.imageSmoothingEnabled=false;
 output.drawImage(worldPixels,0,0,worldPixels.width*magnification,worldPixels.height*magnification);
}
let lastSchedule=-1;
function tick(now){
 requestAnimationFrame(tick);
 const dt=Math.max(.002,Math.min(.04,(now-last)/1000));last=now;
 if(document.hidden)return;
 if(!prologue&&!rest){
  updateStroke(now);
  if(lastSchedule!==state.minute){
   if(lastSchedule>=0&&state.minute-lastSchedule<=8&&!homeTime(lastSchedule)&&homeTime(state.minute))beginEveningWalks(now);
   if(!homeTime(state.minute))eveningWalks.clear();
   lastSchedule=state.minute;schedule(state.minute);scheduleVillageInteriors(state.minute);scheduleResidentHomes(HOME_INTERIORS,state.minute);
   setShifts(state,OUTDOOR_MAPS);refreshPeople(OUTDOOR_MAPS,visibleObject);
  }
  for(const [id,walk] of eveningWalks)if(now>=walk.born+walk.duration)eveningWalks.delete(id);
  movement(now,dt);tickNeighbors(now,dt);enemies(now);
 }
 if(rest)updateRest(now);
 if(started&&!prologue&&!rest&&!conversation&&!ui.panel.open&&!stroke&&now-lastClock>3000){E.tick(state,4);lastClock=now;if(state.minute>=1440)beginRest(true);}
 if(now-lastHUD>132){lastHUD=now;updateHUD()}
 if(now-lastSave>3000){lastSave=now;save()}
 if(!ui.toast.hidden&&now>toastUntil)ui.toast.hidden=true;
 if(panel==='fish'&&state.fishing&&fishPointer)fishPointer.style.left=100*fishPhase(now)+'%';
 if(prologue){lastSchedule=-1;renderArrival(now);}else{render(now,dt);}
}
ui.splash.hidden=started;
if(exterior(state.location)){
 const restored=saved?.detalle===1&&Number.isInteger(saved.wx)&&Number.isInteger(saved.wy)&&worldCell(saved.wx,saved.wy,state);
 Object.assign(state,arrive(state,state.location==='trail'?'farm':state.location,state.x,state.y,null,restored?[saved.wx,saved.wy]:null));
}
fit();pos(state.x,state.y);
const oldFeet=saved?.feet,anchor=foot();
if((saved?.detalle===1||!exterior(state.location))&&oldFeet?.map===state.location&&Number.isFinite(oldFeet.x)&&Number.isFinite(oldFeet.y)&&Math.abs(oldFeet.x-anchor.x)<.49&&Math.abs(oldFeet.y-anchor.y)<.49){
 const restored=sweep({x:vX,y:vY},oldFeet.x-vX,oldFeet.y-vY,canStepFeet);
 vX=restored.x;vY=restored.y;
}
updateHUD();requestAnimationFrame(tick);
