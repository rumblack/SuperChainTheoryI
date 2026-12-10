// Superchain-I V0.3.2 · npc.js
function frame(s,u,v){let p=C[q.route[s]],dx=320-p[0],dy=320-p[1],l=Math.hypot(dx,dy),f=[dx/l,dy/l],left=[f[1],-f[0]];return [clamp(p[0]+u*left[0]+v*f[0]),clamp(p[1]+u*left[1]+v*f[1])]}
// Choose safe destinations from legal regions rather than a fixed ring.
// The chosen points are NPC movement goals only, never the player success criterion.
function polarPoint(center,a,r){return [center[0]+Math.cos(a)*r,center[1]+Math.sin(a)*r]}
function rayLimit(center,a){
 const dx=Math.cos(a),dy=Math.sin(a),lo=CFG.edge,hi=CFG.size-CFG.edge;
 return Math.min(dx>1e-9?(hi-center[0])/dx:dx< -1e-9?(lo-center[0])/dx:Infinity,
                 dy>1e-9?(hi-center[1])/dy:dy< -1e-9?(lo-center[1])/dy:Infinity);
}
function legalRadius(center,a,inside,rand,maxOutside){
 const limit=rayLimit(center,a);
 const low=inside?24:RAD.steel+9, high=inside?Math.min(RAD.donut-6,limit):Math.min(maxOutside,limit-2);
 return high>=low?low+(high-low)*rand:null;
}
function makeFirstPlan(){
 const center=C[q.route[0]],n=q.pair?4:8;
 // Random global orientation; target rays stay separated even with small jitter.
 const rotation=Math.random()*Math.PI*2;
 const dirs=Array.from({length:n},(_,i)=>rotation+i*Math.PI*2/n+(Math.random()-.5)*(q.pair?.20:.065));
 return roles.map((_,i)=>{
   const group=q.pair?i%4:i, bait=!q.pair||(q.pairDps?i>=4:i<4);
   const a=dirs[group]+(bait?0:(Math.random()-.5)*.23);
   const r=legalRadius(center,a,q.inside,Math.random(),215);
   return polarPoint(center,a,r===null?(q.inside?RAD.donut-6:RAD.steel+9):r);
 });
}
function makeThirdPlan(inside){
 const center=C[q.route[2]];
 return roles.map((_,i)=>{
   const a=Math.random()*Math.PI*2;
   const r=legalRadius(center,a,inside,Math.random(),155);
   return polarPoint(center,a,r===null?(inside?40:RAD.steel+9):r);
 });
}
function initRegionPlans(){
 q.firstPlan=makeFirstPlan();
 q.thirdPlans=[makeThirdPlan(q.first),makeThirdPlan(!q.first)];
 q.secondOffsets=roles.map(()=>[(Math.random()-.5)*30,(Math.random()-.5)*30]);
}
function regionSafe(pos,stage,inside){
 const d=dist(pos,C[q.route[stage]]);
 return inside?d<=RAD.donut:d>=RAD.steel;
}
let firstLivePlan=null,firstPlanAnchor=null;
function resetFirstLivePlan(){firstLivePlan=null;firstPlanAnchor=null}
function firstTarget(i){return (firstLivePlan||q.firstPlan)[i]}
function adaptFirstPlan(){
 if(auto()||t>=T.first||t<.25)return;
 const center=C[q.route[0]],m=me(),pos=P[m].p,r=dist(pos,center);
 if(r<16||!regionSafe(pos,0,q.inside))return;
 const angle=p=>Math.atan2(p[1]-center[1],p[0]-center[0]);
 const delta=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
 const a=angle(pos);
 if(firstPlanAnchor!==null&&Math.abs(delta(a,firstPlanAnchor))<.045)return;
 const ids=roles.map((_,j)=>j).filter(j=>!q.pair||Math.floor(j/4)===Math.floor(m/4));
 const nearest=ids.reduce((best,j)=>Math.abs(delta(a,angle(q.firstPlan[j])))<Math.abs(delta(a,angle(q.firstPlan[best])))?j:best,ids[0]);
 const perm=roles.map((_,j)=>j);
 // Only swap the player's role-group ray. Other players retain their distinct targets.
 [perm[m],perm[nearest]]=[perm[nearest],perm[m]];
 const shift=delta(a,angle(q.firstPlan[nearest]));
 const next=perm.map((j,i)=>{
   if(i===m)return pos.slice();
   const old=q.firstPlan[j],dir=angle(old)+shift;
   const radius=legalRadius(center,dir,q.inside,.5,215);
   if(radius===null)return old.slice();
   const min=q.inside?24:RAD.steel+9;
   const max=q.inside?Math.min(RAD.donut-6,rayLimit(center,dir)):Math.min(215,rayLimit(center,dir)-2);
   return polarPoint(center,dir,Math.max(min,Math.min(max,dist(old,center))));
 });
 // Do not pull the entire party into a new unreachable configuration just before impact.
 const budget=Math.max(0,(T.first-t-.05)*MOVE.npc);
 if(next.some((p,i)=>i!==m&&dist(P[i].p,p)>budget+1))return;
 firstLivePlan=next;firstPlanAnchor=a;
}
function white(b){return ['白分攤','黑偏轉','黑塔'].includes(b)}
function beam(i){let b=P[i].b,group=P.map((p,j)=>white(p.b)===white(b)?j:-1).filter(j=>j>=0),k=group.indexOf(i);return frame(1,white(b)?24:-24,(k-1.5)*7)}
function initTowerPlan(){
 const center=C[q.route[2]], minGap=TR*2+12;
 function sample(){
   const a=Math.random()*Math.PI*2;
   const r=Math.sqrt(32*32+Math.random()*(105*105-32*32));
   return polarPoint(center,a,r);
 }
 let plan=null;
 for(let n=0;n<250;n++){
   const w=sample(),b=sample();
   if([w,b].some(p=>p.some(v=>v<CFG.edge||v>CFG.size-CFG.edge)))continue;
   if(dist(w,b)<minGap)continue;
   const wi=q.b.indexOf('白塔'),bi=q.b.indexOf('黑塔');
   if(dist(w,q.thirdPlans[1][wi])>145||dist(b,q.thirdPlans[1][bi])>145)continue;
   plan={白:w,黑:b};break;
 }
 if(!plan){
   const pool=[];
   for(let r=32;r<=105;r+=8)for(let j=0;j<48;j++)pool.push(polarPoint(center,j*Math.PI/24,r));
   const wi=q.b.indexOf('白塔'),bi=q.b.indexOf('黑塔');
   const ws=pool.filter(p=>dist(p,q.thirdPlans[1][wi])<=145);
   const bs=pool.filter(p=>dist(p,q.thirdPlans[1][bi])<=145);
   for(const w of ws){const b=bs.find(p=>dist(w,p)>=minGap);if(b){plan={白:w,黑:b};break}}
 }
 if(!plan){const a=Math.random()*Math.PI*2;plan={白:polarPoint(center,a,48),黑:polarPoint(center,a+Math.PI,48)}}
 q.towerPlan=plan;
 q.soakOffsets={};
 for(let col of ['白','黑']){
   let a=Math.random()*Math.PI*2,r=4+Math.random()*8;
   q.soakOffsets[col]=[Math.cos(a)*r,Math.sin(a)*r];
 }
}
function towerPos(b){return q.towerPlan[b[0]]}
function towerPreview(col){
 let holder=P.find(p=>p.b===col+'塔');
 return holder===P[me()]&&!auto()?holder.p:towerPos(col);
}
function stageSoaker(i,col){
 let center=towerPreview(col), holder=P.find(p=>p.b===col+'塔');
 let other=P.find(p=>p.b===(col==='白'?'黑':'白')+'塔');
 let best=null,cost=Infinity;
 let origin=P[i].p;
 for(let r of [58,74,92])for(let j=0;j<24;j++){
   let a=j*Math.PI/12,p=[clamp(center[0]+Math.cos(a)*r),clamp(center[1]+Math.sin(a)*r)];
   if(dist(p,center)<48||dist(p,holder.p)<48||dist(p,other.p)<48||dist(p,towerPreview(other.b[0]))<48)continue;
   let v=dist(origin,p)+.25*dist(p,center);
   if(v<cost){best=p;cost=v}
 }
 return best||origin;
}
function soakTarget(i){
 let b=P[i].b,col=b[0]==='白'?'黑':'白';
 let z=towers.find(z=>z.color===col);
 if(!z)return stageSoaker(i,col);
 let center=z.p;
 let off=q.soakOffsets[col];
 let p=[clamp(center[0]+off[0]),clamp(center[1]+off[1])];
 // Keep the destination inside the actual tower even at the arena edge.
 return dist(p,center)<TR-4?p:center.slice();
}
let firePlan=new Map(),firePlanAt=-Infinity;
function dropperExit(i){
 let nominal=frame(2,P[i].b[0]==='白'?25:-25,35);
 if(towers.every(z=>dist(nominal,z.p)>TR+20))return nominal;
 let origin=towers.find(z=>z.color===P[i].b[0])?.p||P[i].p,best=nominal,bestCost=Infinity;
 for(let r of [48,64,80,100])for(let j=0;j<24;j++){
   let a=j*Math.PI/12,p=[clamp(origin[0]+Math.cos(a)*r),clamp(origin[1]+Math.sin(a)*r)];
   if(towers.some(z=>dist(p,z.p)<=TR+20))continue;
   let cost=dist(p,nominal);
   if(cost<bestCost){best=p;bestCost=cost}
 }
 return best
}
function nonFirePos(i){
 let b=P[i].b;
 if(b.includes('分攤'))return t>=T.soak?P[i].p:soakTarget(i);
 return t<T.tower?towerPos(b):dropperExit(i)
}
function planFire(force=false){
 if(t<T.thirdB||t>=T.fire)return;
 if(!force&&t-firePlanAt<CFG.fire.replan)return;
 firePlanAt=t;
 const safe=R+CFG.fire.buffer, preferredGap=R*CFG.fire.preferredRatio;
 const obstacles=[];
 P.forEach((p,i)=>{if(!p.b.includes('偏轉')){obstacles.push(p.p,nonFirePos(i));if(p.b.includes('塔'))obstacles.push(towerPreview(p.b[0]))}});
 towers.forEach(z=>obstacles.push(z.p));
 const ids=P.map((p,i)=>p.b.includes('偏轉')?i:-1).filter(i=>i>=0);
 // Reserve the manually controlled fire player's current position for NPCs.
 const manual=!auto()&&ids.includes(me())?me():-1;
 if(manual>=0)obstacles.push(P[manual].p);
 const next=new Map();
 const towerPoints=towers.length?towers.map(z=>z.p):P.filter(p=>p.b.includes('塔')).map(p=>towerPreview(p.b[0]));
 const candidates=(origin,limit)=>{
   let arr=[origin.slice()];
   // Random samples across the entire arena, plus a jittered reachable grid.
   for(let j=0;j<420;j++){
     let a=Math.random()*Math.PI*2,r=Math.sqrt(Math.random())*limit;
     let x=origin[0]+Math.cos(a)*r,y=origin[1]+Math.sin(a)*r;
     if(x>=12&&x<=628&&y>=12&&y<=628)arr.push([x,y]);
   }
   for(let x=24;x<=616;x+=32)for(let y=24;y<=616;y+=32){
     let p=[x+(Math.random()-.5)*22,y+(Math.random()-.5)*22];
     if(dist(origin,p)<=limit)arr.push(p)
   }
   return arr
 };
 function choose(i,blocked){
   let origin=P[i].p,old=firePlan.get(i),limit=Math.max(0,(T.fire-t-CFG.fire.arrivalBuffer)*(i===manual?MOVE.player:MOVE.npc));
   const clearance=p=>blocked.reduce((m,b)=>Math.min(m,dist(p,b)),Infinity);
   const towerGap=p=>towerPoints.reduce((m,b)=>Math.min(m,dist(p,b)),Infinity);
   // Keep a good destination stable unless changing conditions make it unsafe.
   if(old&&clearance(old)>=preferredGap&&dist(origin,old)<=limit+1)return old;
   let best=null,bestCost=Infinity,fallback=origin,bestClear=-Infinity;
   let pool=candidates(origin,limit);
   if(old)pool.push(old);
   for(let p of pool){
     let d=dist(origin,p);if(d>limit+1)continue;
     let gap=clearance(p);
     if(gap>bestClear){bestClear=gap;fallback=p}
     if(gap>=safe){
       const shortfall=Math.max(0,preferredGap-gap);
       const cost=-1.5*towerGap(p)-2.2*Math.min(gap,R*2.8)+shortfall*16+d*.12+Math.random()*65;
       if(cost<bestCost){best=p;bestCost=cost}
     }
   }
   return best||fallback
 }
 // Closest-to-danger first, then reserve each chosen destination.
 let orderScore=new Map(ids.map(i=>[i,obstacles.reduce((m,p)=>Math.min(m,dist(P[i].p,p)),Infinity)+Math.random()*80]));
 let ordered=ids.filter(i=>i!==manual).sort((a,b)=>orderScore.get(a)-orderScore.get(b));
 for(let i of ordered){let p=choose(i,obstacles);next.set(i,p);obstacles.push(p)}
 if(manual>=0){
   // Hint only: do not reserve the player's own current position against itself.
   let blocked=obstacles.filter(p=>p!==P[manual].p);
   next.set(manual,choose(manual,blocked))
 }
 firePlan=next
}
function finalPos(i){
 if(P[i].b.includes('偏轉'))return t>=T.fire?P[i].p:(firePlan.get(i)||P[i].p);
 return nonFirePos(i)
}
function target(i){if(t<T.first)return firstTarget(i);if(t<T.beam){let p=beam(i);if(t>=T.second)return p;let off=q.secondOffsets[i];return [clamp(p[0]+off[0]),clamp(p[1]+off[1])]}if(t<T.thirdA)return q.thirdPlans[0][i];if(t<T.thirdB)return q.thirdPlans[1][i];return finalPos(i)}
