// Superchain-I V0.3.2 · buffs.js
const buffAssets={"黑塔": "assets/buffs/215183.png", "白塔": "assets/buffs/215182.png", "白偏轉": "assets/buffs/215179.png", "黑偏轉": "assets/buffs/215180.png", "黑分攤": "assets/buffs/215185.png", "白分攤": "assets/buffs/215184.png", "天火刻印": "assets/buffs/215181.png"};
const buffImages=Object.fromEntries(Object.entries(buffAssets).map(([k,v])=>{let im=new Image();im.src=v;im.onload=()=>{if(typeof P!=='undefined'&&P)draw()};return [k,im]}));
function buffIcon(b){return buffAssets[b]?`<img class="buffIcon" src="${buffAssets[b]}" alt="${b}" title="${b}">`:''}
function setPol(p,color){p.pol=color;p.polUntil=T.end}
function activePol(p){return p.pol&&t<p.polUntil?p.pol:''}
function liveBuffs(p){let a=[];let pol=activePol(p);if(pol)a.push(pol+'偏轉');if(p.mark)a.push(p.mark);if(p.fire)a.push('天火刻印');return a}
function liveIcons(p){return liveBuffs(p).map(buffIcon).join('')}
