'use strict';
import '../state.js';
import { buyHero, chase, hown, impCap, impUsed, lit, lvInfo, save } from '../save.js';
import { MAPN, MAPS, mapDone, mc, topTier } from '../maps.js';
import { talPts } from '../talent.js';
import { SEC } from '../sectors.js';
import { HE, SK } from '../skills.js';
import { TAGN, fx } from '../text.js';
import { showOv } from './run.js';
import { $, ask, ico } from '../util.js';

// ================= 英雄畫面 =================
const tags=h=>[SK[h.sig].nm,...(h.aff.length?h.aff.map(t=>TAGN[t]):['最多的共鳴']).map(x=>x+' +2')].map(x=>`<span class="tag">${x}</span>`).join('');
const pts=h=>`<dl class="pts">${h.pt.map(([t,x])=>`<dt>${t}</dt><dd>${fx(x)}</dd>`).join('')}</dl>`;
// 還沒帶回的：剪影、差什麼條件、花費
function lockBox(k,h){const[m,c]=h.un,ok=mapDone(m);
 return`<div class="box hero off" style="--hc:${SEC[h.sec].c}"><div class="li">${ico('heroes',k+'_portrait',60)}<div class="m"><b class="hnm">${h.nm}</b><div>${tags(h)}</div></div><button class="btn s ${ok&&S.shards>=c?'p':''}" data-buy="${k}" ${ok&&S.shards>=c?'':'disabled'}>帶回</button></div>
  ${pts(h)}<div class="need"><span class="${ok?'ok':''}">通關${MAPS[m].nm}</span><span class="${S.shards>=c?'ok':''}">碎片 ${Math.min(S.shards,c).toLocaleString()} / ${c.toLocaleString()}</span></div></div>`}
export function rHero(){
 $('he').innerHTML=Object.entries(HE).map(([k,h])=>{if(!hown(k))return lockBox(k,h);const sel=S.hero===k,li=lvInfo(k),hl=li.lv,c=SEC[h.sec].c,pc=li.cur/li.need*100,tt=topTier(k),n=mc(k).slice(1).filter(x=>x>=0).length;
  return`<div class="box hero ${sel?'on':''}" style="--hc:${c}"><div class="li">${ico('heroes',k+'_portrait',60)}<div class="m"><b class="hnm">${h.nm}</b><div>${tags(h)}</div></div><button class="btn s ${sel?'':'p'}" data-hero="${k}" ${sel?'disabled':''}>${sel?'使用中':'選擇'}</button></div>
  ${pts(h)}
  <div class="kv k3"><div>等級${chase(k)>1?' · 經驗 ×1.5':''}<b>${hl}</b><div class="dbar"><i style="width:${pc}%"></i></div><span>天賦 ${lit(k).length}/${talPts(k)}</span></div><div>通關<b>${n}/${MAPN}</b><span>${tt>0?`光譜加成 ×${Math.pow(1.05,tt).toFixed(2)}`:'　'}</span></div><div>印記<b>${impUsed(k)}/${impCap(k)}</b>${impUsed(k)?`<button class="lk" data-ireset="${k}">重置</button>`:'<span>　</span>'}</div></div></div>`}).join('');
}
$('he').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&b.dataset.ireset){ask('重置這位英雄的印記？點數全部退回','重置',()=>{S.imp[b.dataset.ireset]={};save();treeDirty=true;rHero()});return}if(b&&b.dataset.buy){const k=b.dataset.buy,h=HE[k];ask(`花 ${h.un[1].toLocaleString()} 碎片帶回${h.nm}？`,'帶回',()=>{if(buyHero(k)){rHero();showOv()}});return}if(!b||!b.dataset.hero)return;S.hero=b.dataset.hero;LAST=null;save();rHero();showOv();treeDirty=true});
