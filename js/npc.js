// Superchain-I V0.3.0 · npc.js
function frame(s,u,v){let p=C[q.route[s]],dx=320-p[0],dy=320-p[1],l=Math.hypot(dx,dy),f=[dx/l,dy/l],left=[f[1],-f[0]];return [clamp(p[0]+u*left[0]+v*f[0]),clamp(p[1]+u*left[1]+v*f[1])]}
function ring(i,s,inside,pair=false){let k=pair?i%4*2:i,a=k*Math.PI/4+Math.PI/8,r=inside?40:96;return frame(s,Math.cos(a)*r,Math.sin(a)*r)}
function white(b){return ['白分攤','黑偏轉','黑塔'].includes(b)}
function beam(i){let b=P[i].b,group=P.map((p,j)=>white(p.b)===white(b)?j:-1).filter(j=>j>=0),k=group.indexOf(i);return frame(1,white(b)?24:-24,(k-1.5)*7)}
function initTowerPlan(){
 let plan;
 for(let n=0;n<100;n++){
   plan={白:frame(2,30+Math.random()*36,-55+Math.random()*45),黑:frame(2,-30-Math.random()*36,-55+Math.random()*45)};
   if(dist(plan.白,plan.黑)>=TR*2+12)break;
 }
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
 let origin=P[i].p,best=nominal,bestCost=Infinity;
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
function target(i){if(t<T.first)return ring(i,0,q.inside,q.pair);if(t<T.beam)return beam(i);if(t<T.thirdA)return ring(i,2,q.first);if(t<T.thirdB)return ring(i,2,!q.first);return finalPos(i)}
