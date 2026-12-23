'use strict';
import '../state.js';
import { impCap, impUsed, lit, lvInfo, save } from '../save.js';
import { MAPN, mc, topTier } from '../maps.js';
import { talPts } from '../talent.js';
import { SEC } from '../sectors.js';
import { HE, SK } from '../skills.js';
import { TAGN, fx } from '../text.js';
import { showOv } from './run.js';
import { $, ico } from '../util.js';

// ================= 英雄畫面 =================
export function rHero(){
 const busy=G&&!G.dead;
 $('he').innerHTML=Object.entries(HE).map(([k,h])=>{const sel=S.hero===k,li=lvInfo(k),hl=li.lv,c=SEC[h.sec].c,pc=li.cur/li.need*100,tt=topTier(k),n=mc(k).slice(1).filter(x=>x>=0).length;
  return`<div class="box hero ${sel?'on':''}" style="--hc:${c}"><div class="li">${ico('heroes',k+'_portrait',60)}<div class="m"><b class="hnm">${h.nm}</b><div>${[SK[h.sig].nm,...h.aff.map(t=>TAGN[t]+' +2')].map(x=>`<span class="tag">${x}</span>`).join('')}</div></div><button class="btn s ${sel?'':'p'}" data-hero="${k}" ${busy||sel?'disabled':''}>${sel?'使用中':'選擇'}</button></div>
  <dl class="pts">${h.pt.map(([t,x])=>`<dt>${t}</dt><dd>${fx(x)}</dd>`).join('')}</dl>
  <div class="kv k3"><div>等級<b>${hl}</b><div class="dbar"><i style="width:${pc}%"></i></div><span>天賦 ${lit(k).length}/${talPts(k)}</span></div><div>通關<b>${n}/${MAPN}</b><span>${tt>0?`光譜加成 ×${Math.pow(1.05,tt).toFixed(2)}`:'　'}</span></div><div>印記<b>${impUsed(k)}/${impCap(k)}</b>${impUsed(k)?`<button class="lk" data-ireset="${k}">重置</button>`:'<span>　</span>'}</div></div></div>`}).join('')+(busy?'<div class="sub" style="text-align:center">戰鬥中不能更換英雄</div>':'');
}
$('he').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&b.dataset.ireset){if(confirm('重置這位英雄的印記？點數全部退回')){S.imp[b.dataset.ireset]={};save();treeDirty=true;rHero()}return}if(!b||!b.dataset.hero)return;S.hero=b.dataset.hero;LAST=null;save();rHero();showOv();treeDirty=true});
