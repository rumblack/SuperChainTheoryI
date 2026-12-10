// Superchain-I V0.3.1 · arena.js
function circ(p,r,fill,stroke,w=1){g.beginPath();g.arc(...p,r,0,Math.PI*2);if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}}
function txt(s,p,size=14,col='#e9f0f7'){g.font=`600 ${size}px system-ui`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=col;g.fillText(s,...p)}
function line(a,b,col,w=2){g.beginPath();g.moveTo(...a);g.lineTo(...b);g.strokeStyle=col;g.lineWidth=w;g.stroke()}
function orb(s,type,start,end,angle,other=false,len=85){let p=C[other?(q.route[s]+2)%4:q.route[s]],a=[clamp(p[0]+Math.cos(angle)*len),clamp(p[1]+Math.sin(angle)*len)],f=Math.max(0,Math.min(1,(t-start)/(end-start))),z=[a[0]+(p[0]-a[0])*f,a[1]+(p[1]-a[1])*f],col={donut:'#73baf4',circle:'#6aca78',pair:'#d892d2',spread:'#f0ae61'}[type];circ(p,12,t>=start?'#e8c565':'#79acd6','#e8e1b9',2);line(z,p,col);circ(z,12,type==='donut'?null:col,col,type==='donut'?5:1);if(type==='pair'||type==='spread')star(z,type==='pair'?4:8,17,type==='pair'?6:8,col)}
function star(p,n,outer,inner,col){
 g.beginPath();
 for(let i=0;i<n*2;i++){let a=-Math.PI/2+(n===4?Math.PI/4:0)+i*Math.PI/n,r=i%2?inner:outer,x=p[0]+Math.cos(a)*r,y=p[1]+Math.sin(a)*r;if(i===0)g.moveTo(x,y);else g.lineTo(x,y)}
 g.closePath();g.fillStyle=col;g.fill();g.strokeStyle='#fff0db';g.lineWidth=1.5;g.stroke()
}
function fanAngles(){
 let center=C[q.route[0]];
 let chosen=P.map((p,i)=>({p,i})).filter(({i})=>!q.pair||(q.pairDps?i>=4:i<4));
 return chosen.map(({p,i})=>{let dx=p.p[0]-center[0],dy=p.p[1]-center[1];if(Math.hypot(dx,dy)<.001){let v=q.firstPlan[i];dx=v[0]-center[0];dy=v[1]-center[1]}return Math.atan2(dy,dx)})
}
function drawFans(p,angles,pair,preview=false,r=RAD.fanLength){
 let half=CFG.fanHalfAngle*Math.PI/180;
 g.save();
 angles.forEach(a=>{g.beginPath();g.moveTo(...p);g.arc(...p,r,a-half,a+half);g.closePath();g.fillStyle=pair?(preview?'#d892d226':'#d892d25c'):(preview?'#f0ae6126':'#f0ae615c');g.fill();g.strokeStyle=pair?'#edb2e5':'#ffc27d';g.lineWidth=preview?1:2;g.stroke()});
 g.restore()
}
function draw(){g.fillStyle='#303e49';g.fillRect(0,0,640,640);for(let i=0;i<=640;i+=40){line([i,0],[i,640],'#42525e',1);line([0,i],[640,i],'#42525e',1)}circ([320,320],151,'#282f3d','#8290a2',2);txt('ATHENA',[320,320],20,'#9aa8ba');[[320,75,'A'],[565,320,'B'],[320,565,'C'],[75,320,'D']].forEach(([x,y,n])=>{circ([x,y],15,'#903b48','#dfc5ca');txt(n,[x,y])});C.forEach((p,i)=>{circ(p,15,'#294d69','#bad3e2');txt(i+1,p)});
if(run||t>0){if(t<T.first){orb(0,q.inside?'donut':'circle',CFG.orb.firstStart,T.first,.4);orb(0,q.pair?'pair':'spread',CFG.orb.firstStart,T.first,2.3)}if(t>=CFG.orb.secondVisible&&t<T.second){orb(1,'donut',CFG.orb.secondStart,T.second,1);orb(1,'circle',CFG.orb.secondStart,T.second,2,true)}if(t>=CFG.orb.thirdVisible&&t<T.thirdB){if(t<T.thirdA)orb(2,q.first?'donut':'circle',CFG.orb.thirdStart,T.thirdA,1,false,70);orb(2,q.first?'circle':'donut',CFG.orb.thirdStart,T.thirdB,2.5,false,112)}if($('mode').value==='practice'&&t<T.end){
 if(t<T.first){circ(C[q.route[0]],q.inside?RAD.donut:RAD.steel,null,'#a8f6cd',2);let center=C[q.route[0]],p=firstTarget(me()),a=Math.atan2(p[1]-center[1],p[0]-center[0]);line(polarPoint(center,a,q.inside?18:RAD.steel+4),polarPoint(center,a,Math.min(rayLimit(center,a),q.inside?RAD.donut:175)),'#a8f6cd88',2)}
 else if(t<T.thirdA&&t>=T.beam)circ(C[q.route[2]],q.first?RAD.donut:RAD.steel,null,'#a8f6cd',2);
 else if(t>=T.thirdA&&t<T.thirdB)circ(C[q.route[2]],q.first?RAD.steel:RAD.donut,null,'#a8f6cd',2);
 else if(t<T.second)circ(C[q.route[1]],RAD.donut,null,'#a8f6cd',2);
 else circ(target(me()),13,'#75ddad33','#a8f6cd',2);
}
if(showAOE()&&t>=0&&t<T.first&&($('mode').value==='practice'||auto()))drawFans(C[q.route[0]],fanAngles(),q.pair,true);if(showAOE())fx.filter(e=>e.end>t).forEach(e=>{if(e.type==='fan')drawFans(e.p,e.angles,e.pair,false,e.r);else if(e.type==='donut'){g.beginPath();g.rect(0,0,640,640);g.arc(...e.p,e.r,0,Math.PI*2,true);g.fillStyle='#78baff44';g.fill('evenodd');circ(e.p,e.r,null,'#83c2ff',2)}else if(e.type==='beam'){let dx=e.p[0]-320,dy=e.p[1]-320,l=Math.hypot(dx,dy)||1;line([320,320],[320+dx/l*900,320+dy/l*900],e.color==='白'?'#bfe8ff99':'#ed647999',30)}else if(e.type==='towerHit')circ(e.p,e.r,e.color==='白'?'#a6dcff66':'#e7637766',e.color==='白'?'#a6dcff':'#e76377',3);else circ(e.p,e.r,'#eea75b55','#f0bc7c',2)});towers.forEach(z=>{circ(z.p,showAOE()?TR:10,z.color==='白'?'#a6dcff44':'#e7637744',z.color==='白'?'#a6dcff':'#e76377',3);txt('塔',z.p)})}
P.forEach((p,i)=>{if(i===me())circ(p.p,17,null,'#fff',3);circ(p.p,12,i<2?'#528aca':i<4?'#549d76':'#b95165','#d7e0eb');txt(roles[i],p.p,11);if(t>=T.first&&t<=T.beam){let dx=320-p.p[0],dy=320-p.p[1],l=Math.hypot(dx,dy)||1;line(p.p,[p.p[0]+dx/l*22,p.p[1]+dy/l*22],'#fff1a0',2)}let live=(i!==me()&&showPartyBuff())?liveBuffs(p):[];live.forEach((key,j)=>{let im=buffImages[key];if(im&&im.complete&&im.naturalWidth)g.drawImage(im,p.p[0]-live.length*10+j*20,p.p[1]-39,18,24)})})}
