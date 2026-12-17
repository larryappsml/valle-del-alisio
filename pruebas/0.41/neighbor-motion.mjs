/** Short, staggered walks near a scheduled stop, independent of schedules and saves. */
const steps=[[0,-1,'up'],[1,0,'right'],[0,1,'down'],[-1,0,'left']];
const xy=(x,y)=>x+','+y;
const cell=a=>({x:Math.round(a.x),y:Math.round(a.y)});
const manhattan=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
const hash=id=>{let v=2166136261;for(const c of id)v=Math.imul(v^c.charCodeAt(0),16777619);return v>>>0;};
const random=m=>{
 let v=m.random;v^=v<<13;v^=v>>>17;v^=v<<5;m.random=v>>>0;return m.random/4294967296;
};
const frame=(x,y,dir='down')=>({x,y,dir,moving:false,phase:0});
function direction(a,b){return steps.find(v=>v[0]===Math.sign(b.x-a.x)&&v[1]===Math.sign(b.y-a.y))?.[2]||a.dir||'down';}
function candidates(start,anchor,canPass,{radius,depth}){
 const seen=new Set([xy(start.x,start.y)]),q=[{...start,route:[]}];
 for(const c of q){
  if(c.route.length>=depth)continue;
  for(const [dx,dy] of steps){
   const x=c.x+dx,y=c.y+dy,k=xy(x,y);
   if(seen.has(k)||manhattan({x,y},anchor)>radius||!canPass(x,y))continue;
   seen.add(k);
   q.push({x,y,route:[...c.route,{x,y}]});
  }
 }
 return q.slice(1);
}
function chooseRoam(m,canPass){
 const radius=m.source.indoor?2:3;
 const origin=cell(m.pose),options=candidates(origin,m.anchor,canPass,{radius,depth:3});
 if(!options.length)return [];
 const size=random(m)<.35?1:random(m)<.70?2:3,close=manhattan(origin,m.anchor)>=radius-1;
 const scores=options.map(o=>{
  const back=!!m.previous&&manhattan(o,m.previous)===0;
  const near=manhattan(o,m.anchor);
  return {o,score:Math.abs(o.route.length-size)*1.2+(back?.75:0)+(close?near*.6:0)+random(m)*1.7};
 }).sort((a,b)=>a.score-b.score);
 m.previous=origin;
 return scores[0].o.route;
}
/** Arrays use current area coordinates. Keys, routes and gait never enter the save. */
export function createNeighborMotion(){
 let scope=null;
 const roster=new Map(),placed=new Map();
 const reindex=()=>{
  placed.clear();
  for(const m of roster.values()){
   const p=cell(m.pose),k=xy(p.x,p.y);
   if(!placed.has(k))placed.set(k,m);
  }
 };
 return {
  sync(zone,sources,now,canPass){
   if(scope!==zone){roster.clear();scope=zone;}
   const found=new Set();
   for(const source of sources){
    const {npc:id,x,y,map}=source;
    if(found.has(id))continue;
    found.add(id);const anchor={x,y};
    const m=roster.get(id);
    if(!m||m.source.map!==map){
     const n=hash(id)||1;
     roster.set(id,{source,anchor,pose:frame(x,y),traveled:0,route:[],random:n,at:now+1200+n%2700,holdUntil:0,previous:null,speed:1.28+n%11*.045});
     continue;
    }
    m.source=source;
    if(m.anchor.x===x&&m.anchor.y===y)continue;
    // Small changes to a schedule's stop/local anchor can be walked. Large
    // timetable jumps and cross-district shifts retain the real schedule.
    const from=cell(m.pose);
    const step=manhattan(from,anchor)<=4?candidates(from,from,(u,v)=>canPass(source,u,v),{radius:5,depth:5})
      .find(c=>c.x===x&&c.y===y):null;
    m.anchor=anchor;
    if(step){
     m.route=[from,...step.route];
     m.at=now+120;
    }else{
     m.pose=frame(x,y,m.pose.dir);m.route=[];
     m.at=now+700+Math.floor(random(m)*2200);
    }
   }
   for(const id of roster.keys())if(!found.has(id))roster.delete(id);
   reindex();
  },
  tick(now,dt,{canPass,player,focus=player,freezeId,enabled=true}){
   const reserved=new Map();
   for(const [id,m] of roster){
    const c=cell(m.pose);reserved.set(xy(c.x,c.y),id);
    if(m.route[0]){const n=m.route[0],k=xy(n.x,n.y);if(!reserved.has(k))reserved.set(k,id);}
   }
   const playerCell=player?cell(player):null;
   for(const [id,m] of roster){
    const p=m.pose;
    p.moving=false;
    if(!enabled||now<m.holdUntil||id===freezeId||focus&&(Math.abs(focus.x-p.x)>24||Math.abs(focus.y-p.y)>21))continue;
    const pass=(x,y)=>{
     const there=reserved.get(xy(x,y));
     return (!there||there===id)&&(!playerCell||x!==playerCell.x||y!==playerCell.y)&&canPass(m.source,x,y);
    };
    if(m.route.length===0){
     if(now<m.at)continue;
     m.route=chooseRoam(m,pass);
     if(!m.route.length){m.at=now+1400+random(m)*2300;continue;}
    }
    const next=m.route[0],from=cell(p);
    if((next.x!==from.x||next.y!==from.y)&&!pass(next.x,next.y)){
     // Never swap through another neighbour or through the player. A route
     // blocked from its starting tile can be safely picked again soon.
     if(Math.abs(p.x-from.x)+Math.abs(p.y-from.y)<.015){m.route=[];m.at=now+1100+random(m)*1600;}
     continue;
    }
    const d=Math.hypot(next.x-p.x,next.y-p.y);
    const move=Math.min(d,m.speed*Math.min(.05,Math.max(0,dt)));
    if(d>.00001&&move>0){
     p.dir=direction(p,next);
     p.x+=(next.x-p.x)*(move/d);p.y+=(next.y-p.y)*(move/d);
     m.traveled+=move;p.moving=true;p.phase=(m.traveled/1.05)%1;
     reserved.set(xy(next.x,next.y),id);
    }
    if(d-move<.00001){
     p.x=next.x;p.y=next.y;m.route.shift();
     if(!m.route.length)m.at=now+(m.source.indoor?3600:2800)+random(m)*4300;
    }
   }
   reindex();
  },
  pose(id){return roster.get(id)?.pose||null;},
  has(id){return roster.has(id);},
  at(x,y){const m=placed.get(xy(x,y));return m?{source:m.source,pose:m.pose}:null;},
  all(){return Array.from(roster.values(),m=>({source:m.source,pose:m.pose}));},
  hold(id,until){const m=roster.get(id);if(m)m.holdUntil=Math.max(m.holdUntil,until);},
 };
}
