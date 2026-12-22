'use strict';
import '../state.js';
import { hlv, save } from '../save.js';
import { MAPN, mc, tierName, topTier } from '../maps.js';
import { SEC } from '../sectors.js';
import { HE, SK } from '../skills.js';
import { TAGN } from '../text.js';
import { showOv } from './run.js';
import { $, ico } from '../util.js';

// ================= 英雄畫面 =================
export function rHero(){
 const busy=G&&!G.dead;
 $('he').innerHTML=Object.entries(HE).map(([k,h])=>{const sel=S.hero===k,hl=hlv(k);const need=2*(hl+1)**2,have=S.hxp[k]||0;
  return`<div class="box" style="${sel?'box-shadow:0 0 0 2px '+SEC[h.sec].c:''}"><div class="li">${ico('heroes',k+'_portrait',52)}<div class="m"><b style="font-size:17px">${h.nm}</b>${sel?' <span class="tag">使用中</span>':''}<small>英雄等級 ${hl}${hl<50?`（${Math.floor(have)}/${need} 分鐘）`:''} · 通關 ${mc(k).slice(1).filter(x=>x>=0).length}/${MAPN} · ${topTier(k)>=0?'最高 '+tierName(topTier(k)):'尚未通關'} · 傷害與生命 +${hl}%</small></div><button class="btn s ${sel?'':'p'}" data-hero="${k}" ${busy||sel?'disabled':''}>${sel?'已選':'選擇'}</button></div>
  <div class="li"><div class="m"><small style="color:#d1d1d6">本命技能：${SK[h.sig].nm} · 親和：${h.aff.map(t=>TAGN[t]).join('、')}（技能等級 +2）</small><small>${h.d}</small></div></div>
  <div class="li"><div class="m"><small>昇華（每通過一層得 1 點）：${h.asc.map(a=>a[0]).join(' → ')}</small></div></div></div>`}).join('')+(busy?'<div class="sub" style="text-align:center">戰鬥中不能更換英雄</div>':'');
}
$('he').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!b.dataset.hero)return;S.hero=b.dataset.hero;LAST=null;save();rHero();showOv();treeDirty=true});
