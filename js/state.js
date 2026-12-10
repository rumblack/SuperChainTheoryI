// Superchain-I V0.3.1 · state.js
const $=id=>document.getElementById(id), c=$('arena'),g=c.getContext('2d'),keys=new Set(),R=c.width*RAD.fireRatio,TR=RAD.tower;
roles.forEach(r=>$('role').add(new Option(r,r)));$('role').value='H2';
let q,P,t=0,run=false,paused=false,last=0,idx=0,fx=[],towers=[],logs=[],ok=0,bad=0,dest=null,audio;
const auto=()=>$('mode').value==='auto';
const showAOE=()=>$('showAOE').checked;
const showPartyBuff=()=>$('showPartyBuff').checked;
const me=()=>roles.indexOf($('role').value),dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),clamp=x=>Math.max(CFG.edge,Math.min(CFG.size-CFG.edge,x));
