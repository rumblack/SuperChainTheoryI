// Superchain-I V0.3.0 · ui.js
let hudKey=null;
function updateSelfHud(){
 let p=P[me()], buffs=liveBuffs(p),key=JSON.stringify([roles[me()],buffs,t<T.mark]);
 if(key===hudKey)return;
 hudKey=key;
 $('hudRole').textContent='自身 Buff · '+roles[me()];
 $('selfHud').innerHTML=buffs.length?buffs.map(buffIcon).join(''):'<span class="self-hud-empty">'+(t<T.mark?'等待點名':'無生效 Buff')+'</span>';
}
let partyKey=null, logKey=null, scoreKey=null;
function updateTimeline(){
 $('clock').textContent=t.toFixed(1)+'s';
 $('progress').max=T.end; $('progress').value=t;
 let stage=t<T.first?0:t<T.beam?1:t<T.thirdB?2:3;
 let ended=!run&&t>=T.end;
 document.querySelectorAll('[data-stage]').forEach((el,i)=>{
   el.classList.toggle('complete',ended||(run&&i<stage));
   el.classList.toggle('active',run&&i===stage);
 });
 const labels=['第一組超鏈','第二組超鏈','第三組超鏈','黑白塔／天火'];
 $('phase').textContent=run?($('mode').value==='real'?labels[stage]:(names[idx]||'結束')):t?'機制結束':'準備';
}
function ui(){
 updateSelfHud();updateTimeline();
 let m=P[me()];$('currentRole').textContent=roles[me()];
 $('buff').textContent=t<T.mark?'等待點名':'初始身分：'+m.b;
 const sk=ok+':'+bad;
 if(sk!==scoreKey){scoreKey=sk;$('score').innerHTML=`<span class="score-chip ok">成功 <b>${ok}</b></span><span class="score-chip bad">失敗 <b>${bad}</b></span>`}
 const pk=JSON.stringify([me(),auto(),showPartyBuff(),P.map(p=>liveBuffs(p))]);
 if(pk!==partyKey){
   partyKey=pk;
   $('party').innerHTML=P.map((p,i)=>`<div class="member ${i===me()?'self':''}"><i class="role-dot ${i<2?'tank':i<4?'heal':'dps'}"></i><b>${roles[i]}</b>${i===me()?'<span class="self-mark">自身</span>':''}<span class="member-buffs">${t>=T.mark&&(i===me()||showPartyBuff())?liveIcons(p):''}</span></div>`).join('');
 }
 const filter=$('logFilter').value;
 const lk=JSON.stringify([filter,logs]);
 if(lk!==logKey){
   logKey=lk;
   const shown=logs.filter(x=>filter==='all'||(filter==='ok'?x.v===true:x.v===false));
   $('log').innerHTML=shown.length?shown.map(x=>`<div class="log-row ${x.v===true?'ok':x.v===false?'bad':''}"><span class="log-time">${x.t.toFixed(1)}s</span><span>${x.v===true?'✓':x.v===false?'×':'·'}</span><span>${x.n}</span></div>`).join(''):'<div class="log-empty">尚無紀錄</div>';
   $('log').scrollTop=$('log').scrollHeight;
 }
 $('pause').disabled=!run;
 $('hint').textContent=auto()?(run?'自動模式：八名角色由系統控制，觀察機制與跑位。':'自動模式：按開始觀看完整跑位。'):$('mode').value==='real'?'自行辨識機制':!run?'開始練習或重試同組':t<T.first?(q.inside?'月環':'鋼鐵')+'／'+(q.pair?'兩人分攤':'八人分散'):t<T.beam?'面向 BOSS：白左黑右':t<T.thirdB?'依球體連線順序進出':'放塔、天火隨機尋找遠離黑白塔的空曠位置、反色踩塔';
}
