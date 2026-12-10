// Superchain-I V0.3.1 · config.js
'use strict';
// V0.2.16 baseline: all simulation units are logical canvas pixels / seconds.
const CFG = Object.freeze({
  size: 640, center: 320, edge: 12,
  roles: ['MT','ST','H1','H2','D1','D2','D3','D4'],
  cores: [[490,150],[490,490],[150,490],[150,150]],
  time: Object.freeze({mark:3, first:8, second:14, beam:14.5, thirdA:19, thirdB:21, tower:22, fire:24, soak:26, end:28}),
  radius: Object.freeze({fireRatio:.15,tower:24,donut:65,steel:69,beamHalfWidth:15,fanLength:920}),
  move: Object.freeze({player:125,npc:165,frameMax:.05}),
  fire: Object.freeze({buffer:8,preferredRatio:1.65,replan:.20,arrivalBuffer:.08}),
  fanHalfAngle:18, effectDuration:.65,
  orb: Object.freeze({firstVisible:0,firstStart:1,secondVisible:5,secondStart:9,thirdVisible:12,thirdStart:14}),
  names: ['靈魂刻印','第一組超鏈','第二組月環','黑白直線分攤','第三組第一次','第三組第二次','黑白塔生成','天火分散','黑白踩塔','結束']
});
const T=CFG.time, RAD=CFG.radius, MOVE=CFG.move;
const roles=CFG.roles, C=CFG.cores;
const times=Object.values(T), names=CFG.names;
