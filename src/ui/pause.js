'use strict';
import '../state.js';
import { clock, endRun, hooks, moveSup, zone } from '../game.js';
import { MAPS, tierName } from '../maps.js';
import { SKV, boardHtml, reportHtml } from './skill.js';
import { baseStat, snap, statHtml } from '../stats.js';
import { $, ask, fmt, mmss } from '../util.js';

// ================= 暫停：這局的寶石盤、共鳴、詞綴 =================
const draw=()=>{const m=MAPS[G.m],el=$('pz'),y=el.firstChild?el.firstChild.scrollTop:0;
 el.innerHTML=`<div class="scroll"><div class="pzh"><b>${m?`${m.nm} ${G.L-m.L0+1}/${m.n}`:`歸墟之下 · 第 ${G.L} 層`}</b><span class="ty">${m?tierName(G.T):zone()[0]}</span></div>
 <div class="kv k3"><div>時間<b>${mmss(clock())}</b></div><div>等級<b>${G.lv}</b></div><div>擊殺<b>${fmt(G.kills)}</b></div></div>${statHtml(snap(G),baseStat())}${G.t?reportHtml(G.ds,G.di,G.ev):''}${boardHtml()}</div>
 <div class="pzf"><button class="btn s" id="pzq">結束這局</button><button class="btn" id="pzc">${G.t?'繼續':'出發'}</button></div>`;
 el.firstChild.scrollTop=y;
 $('pzc').onclick=closePause;
 $('pzq').onclick=()=>ask('結束這局？獎勵保留','結束',()=>{closePause();G.quit=1;endRun()})};
export function openPause(){if(!G||G.dead)return;G.pz=1;SKV.mv='';$('pz').style.display='flex';draw()}
export function closePause(){if(G)G.pz=0;$('pz').style.display='none'}
$('pz').addEventListener('click',e=>{const b=e.target.closest('[data-mv],[data-mt]');if(!b)return;
 if(b.dataset.mv)SKV.mv=SKV.mv===b.dataset.mv?'':b.dataset.mv;
 else{const[a,u]=SKV.mv.split(':');if(moveSup(G.slots[+a],u,G.slots[+b.dataset.mt]))SKV.mv=b.dataset.mt+':'+u}
 draw()});
