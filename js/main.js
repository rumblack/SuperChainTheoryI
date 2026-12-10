// Superchain-I V0.3.2 · main.js
function reset(keep){resetFirstLivePlan();firePlan.clear();firePlanAt=-Infinity;if(!keep||!q){q=generate();initRegionPlans();initTowerPlan()}P=roles.map((r,i)=>({p:[320+Math.cos(i*Math.PI/4)*50,320+Math.sin(i*Math.PI/4)*50],b:q.b[i],pol:'',polUntil:0,mark:'',fire:false}));t=0;idx=0;run=false;paused=false;dest=null;fx=[];towers=[];logs=[];ok=bad=0;$('pause').textContent='暫停';ui();draw()}
function tone(){if(!$('sound').checked)return;try{audio=audio||new AudioContext();audio.resume();let o=audio.createOscillator(),v=audio.createGain(),p=audio.createStereoPanner();p.pan.value=q.route[0]<2?.85:-.85;o.frequency.value=q.route[0]===0||q.route[0]===3?700:440;v.gain.value=.05;o.connect(v).connect(p).connect(audio.destination);o.start();o.stop(audio.currentTime+.2)}catch(e){}}
function start(keep){reset(keep);run=true;ui();c.focus({preventScroll:true});tone()}
function toggle(){if(run){paused=!paused;$('pause').textContent=paused?'繼續':'暫停'}}
$('start').onclick=()=>start(false);$('retry').onclick=()=>start(true);$('pause').onclick=toggle;$('role').onchange=()=>reset(true);$('mode').onchange=()=>{dest=null;keys.clear();ui();draw()};$('showAOE').onchange=$('showPartyBuff').onchange=()=>{ui();draw()};$('logFilter').onchange=ui;
reset(false);requestAnimationFrame(loop);
