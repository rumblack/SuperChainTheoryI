// Superchain-I V0.3.0 · mechanics.js
function shuffle(a){for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function generate(){let a=Math.random()*4|0,d=Math.random()<.5?1:3;let x=shuffle(['白偏轉','白偏轉','黑偏轉','黑偏轉']),y=shuffle(['白塔','黑塔','白分攤','黑分攤']);return {route:[a,(a+d)%4,(a+2)%4],inside:Math.random()<.5,pair:Math.random()<.5,pairDps:Math.random()<.5,first:Math.random()<.5,b:Math.random()<.5?x.concat(y):y.concat(x)}}
function record(n,v){if(v===true)ok++;if(v===false)bad++;logs.push({n,v,t})}
function add(type,p,r,extra={}){fx.push({type,p,r,end:t+CFG.effectDuration,...extra})}
function aoe(s,inside){let p=C[q.route[s]],d=dist(P[me()].p,p);add(inside?'donut':'circle',p,inside?RAD.donut:RAD.steel);return inside?d<=RAD.donut:d>=RAD.steel}
function beamHit(p,end){let dx=end[0]-320,dy=end[1]-320,l=Math.hypot(dx,dy)||1,x=p[0]-320,y=p[1]-320;return (x*dx+y*dy)/l>=0&&Math.abs(x*dy-y*dx)/l<=RAD.beamHalfWidth}
function event(k){let m=P[me()],b=m.b;
if(k===0){P.forEach(p=>{if(p.b.includes('偏轉')){p.pol=p.b[0];p.polUntil=T.soak;p.fire=true}else p.mark=p.b});record(names[k])}
if(k===1){record('第一組內外圈',aoe(0,q.inside));add('fan',C[q.route[0]],RAD.fanLength,{angles:fanAngles(),pair:q.pair});record(q.pair?'兩人分攤站位':'八人分散站位',dist(m.p,ring(me(),0,q.inside,q.pair))<28)}
if(k===2){record(names[k],aoe(1,true));add('circle',C[(q.route[1]+2)%4],RAD.steel)}
if(k===3){let w=P.find(p=>p.b==='白分攤').p.slice(),d=P.find(p=>p.b==='黑分攤').p.slice();add('beam',w,RAD.beamHalfWidth,{color:'白'});add('beam',d,RAD.beamHalfWidth,{color:'黑'});let hits=P.map(p=>[beamHit(p.p,w),beamHit(p.p,d)]);let h=hits[me()],col=white(b)?'白':'黑';record(names[k],h[col==='白'?0:1]&&!h[col==='白'?1:0]&&hits.filter(x=>x[col==='白'?0:1]).length===4&&m.pol!==col);P.forEach((p,i)=>{let a=hits[i];if(a[0]!==a[1]){let color=a[0]?'白':'黑';if(p.pol!==color)setPol(p,color)}if(p.mark.includes('分攤'))p.mark=''})}
if(k===4)record(names[k],aoe(2,q.first));
if(k===5){record(names[k],aoe(2,!q.first));planFire(true)}
if(k===6){towers=P.filter(p=>p.b.includes('塔')).map(p=>({p:p.p.slice(),color:p.b[0]}));P.forEach(p=>{if(p.mark.includes('塔')){let col=p.mark[0];if(p===m&&p.pol===col)record('放塔同色極性',false);if(p.pol!==col)setPol(p,col);p.mark=''}});record(names[k],b.includes('塔')?dist(towers[0].p,towers[1].p)>TR*2:undefined);planFire(true)}
if(k===7){
let fire=P.filter(p=>p.b.includes('偏轉'));
let fireOK=fire.every(p=>p===m?P.every(x=>x===m||dist(x.p,m.p)>R):dist(p.p,m.p)>R);
fire.forEach(p=>add('fire',p.p.slice(),R));
record('天火分散',fireOK);P.forEach(p=>p.fire=false);
}
if(k===8){
let z=towers.find(z=>z.color!==b[0]);
let towerOK=b.includes('分攤')?!!z&&m.pol!==z.color&&dist(m.p,z.p)<=TR:towers.every(z=>dist(m.p,z.p)>TR);
towers.forEach(z=>add('towerHit',z.p.slice(),TR,{color:z.color}));
record('黑白踩塔',towerOK);P.forEach(p=>{let h=towers.filter(z=>dist(p.p,z.p)<=TR);if(h.length===1&&p.pol!==h[0].color)setPol(p,h[0].color)});
towers=[];
}
if(k===9){run=false;P.forEach(p=>{p.pol='';p.polUntil=0;p.mark='';p.fire=false});record('機制結束')}
}
