/** Use a camera overlap on each edge. Each destination pixel is written once. */
export function axisWindows(length, camera, margin){
 if(![length,camera,margin].every(Number.isSafeInteger)||length<1||camera<1||margin<0||margin*2>=camera)throw Error('Medidas de cámara inválidas.');
 const out=[], stride=camera-margin*2;
 for(let dest=0;dest<length;dest+=stride){
  const origin=Math.max(0,Math.min(dest-margin,length-camera));
  const size=Math.min(stride,length-dest);
  out.push({origin,source:dest-origin,dest,size});
 }
 return out;
}
/** Pad, never stretch. The translation is recorded in the output metadata. */
export function pad3x2(width,height){
 const n=Math.max(Math.ceil(width/3),Math.ceil(height/2));
 return {width:3*n,height:2*n,x:Math.floor((3*n-width)/2),y:Math.floor((2*n-height)/2)};
}
export function attachAtlasCapture(source){
 // This shim runs only in the isolated QA browser, not in the shipped game.
 const swap=(old,value)=>{
  if(source.split(old).length!==2)throw Error('Cambió el renderizador: revisar el anclaje '+old);
  source=source.replace(old,value);
 };
 swap('function render(now,dt,figure=null){', 'let captureAtlas=null; function render(now,dt,figure=null){');
 swap('camX=snapArt(mx);camY=snapArt(my);','camX=captureAtlas?.x??snapArt(mx);camY=captureAtlas?.y??snapArt(my);');
 swap("stack.push({...figurePos,kind:'player'});","if(!captureAtlas)stack.push({...figurePos,kind:'player'});");
 swap("const occludes=['tree'", "const occludes=!captureAtlas&&['tree'");
 swap('ctx.fillRect(0,0,viewW,102);','if(!captureAtlas)ctx.fillRect(0,0,viewW,102);');
 swap('updateHUD();requestAnimationFrame(tick);', `updateHUD();
 const fixedNow=performance.now();
 schedule(state.minute);scheduleVillageInteriors(state.minute);setShifts(state,OUTDOOR_MAPS);refreshPeople(OUTDOOR_MAPS,visibleObject);
 globalThis.qaAtlas={
  bounds:WORLD_BOUNDS,origins:ORIGINS,
  render(x,y){
   captureAtlas={x:x*ART_UNITS_PER_PIXEL,y:y*ART_UNITS_PER_PIXEL};
   try{render(fixedNow,0);return worldPixels;}finally{captureAtlas=null;}
  }
 };`);
 return source;
}
