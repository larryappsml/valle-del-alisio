import test from 'node:test';
import assert from 'node:assert/strict';
import {GROUND_SIZE,SPAWN,MAPS,canWalk} from '../map.mjs';
import {ACTOR_NATIVE,ART_UNITS_PER_TILE,ART_UNITS_PER_PIXEL,screenGrid,snapArt} from '../pixel-grid.mjs';

test('native 16-pixel grid and 16 × 32 bodies; tile-based maps remain unchanged',()=>{
 assert.equal(GROUND_SIZE,16);
 assert.equal(ART_UNITS_PER_TILE,GROUND_SIZE*ART_UNITS_PER_PIXEL);
 assert.deepEqual(ACTOR_NATIVE,{width:16,height:32});
 assert.deepEqual(SPAWN,{map:'farm',x:17,y:9});
 assert.equal(canWalk(MAPS.farm,SPAWN.x,SPAWN.y,{}),true);
});
test('integer nearest-neighbour scaling crops edges rather than squashing cells',()=>{
 for(const [w,h,z,m] of [[1366,767,0,4],[1921,1081,3,6],[1920,1080,4,8],[1101,689,1,2],[391,841,0,2]]){
  const grid=screenGrid(w,h,z);
  assert.equal(grid.magnification,m);
  assert.equal(ART_UNITS_PER_TILE/grid.unitsWide*w,GROUND_SIZE*m);
  assert.ok(grid.pixelsWide*m>=w&&grid.pixelsWide*m-w<m);
  assert.ok(grid.pixelsHigh*m>=h&&grid.pixelsHigh*m-h<m);
 }
});
test('camera snaps in art texels independently of zoom, even west of origin',()=>{
 assert.deepEqual([-33.5,-2.49,.4,7.23,31.9].map(snapArt),[-34,-2,0,8,32]);
});
