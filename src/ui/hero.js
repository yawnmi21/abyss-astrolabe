'use strict';
import '../state.js';
import { buyHero, chase, hlv, hown, impCap, impUsed, lit, lvInfo, save, traitN } from '../save.js';
import { DLV, DOMAIN } from '../domain.js';
import { N } from '../tree.js';
import { MAPN, MAPS, mapDone, mc, topTier } from '../maps.js';
import { talPts } from '../talent.js';
import { HE, PT_LV, SK } from '../skills.js';
import { TAGN, fx } from '../text.js';
import { baseStat, statHtml } from '../stats.js';
import { showOv } from './run.js';
import { QDEEP, QDEEP_DUST, QDUST, QUEST, qDone, qv } from '../feats.js';
import { $, ask, ico } from '../util.js';

// ================= 英雄畫面 =================
// 全身立繪：art/full/<英雄>.webp；還沒有圖的先放大頭圖示
const FULL={};{const f=import.meta.glob('../../art/full/*.webp',{eager:true,query:'?url',import:'default'});for(const p in f)FULL[p.match(/([^/]+)\.webp$/)[1]]=f[p]}
let see=null;// 正在看哪一位（不一定是使用中的）
// 還沒帶回的不放圖，只放鎖頭；特質也只寫一個
const LOCK='<svg class="lock" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6zM12 14.5v2"/></svg>';
const tags=h=>[SK[h.sig].nm,...(h.aff.length?h.aff.map(t=>TAGN[t]):['最多的共鳴']).map(x=>x+' +2')].map(x=>`<span class="tag">${x}</span>`).join('');
function stats(k){const li=lvInfo(k),tt=topTier(k),n=mc(k).slice(1).filter(x=>x>=0).length;
 return`<div class="kv k3"><div>等級${chase(k)>1?'・經驗 ×1.5':''}<b>${li.lv}</b><div class="dbar"><i style="width:${li.cur/li.need*100}%"></i></div><span>天賦 ${lit(k).length}/${talPts(k)}</span></div><div>通關<b>${n}/${MAPN}</b><span>${tt>0?`光譜加成 ×${Math.pow(1.05,tt).toFixed(2)}`:'　'}</span></div><div>印記<b>${impUsed(k)}/${impCap(k)}</b>${impUsed(k)?`<button class="ire" data-ireset="${k}">重置</button>`:'<span>　</span>'}</div></div>`}
// 三條星路與各自的宿命；宿命開放前不寫名字，已經點了的那條亮起來
const paths=k=>{const op=hlv(k)>=DLV.f,f=lit(k).map(i=>N[i]).find(n=>n.hk==='f');return`<div class="hpa"><small>宿命 · ${op?'':`Lv ${DLV.f} 開放 · `}三選一</small>${DOMAIN[k].map((r,i)=>`<div class="${f&&f.hr===i?'on':''}"><i></i>${r.nm}${op?`<b>${r.f[0]}</b>`:''}</div>`).join('')}</div>`};
// 任務：全部做完開放這位英雄的星誌
const quests=k=>{const all=qDone(k)===QUEST[k].length,L=all?QDEEP:QUEST[k];return`<div class="box hinf hq" style="--hc:${HE[k].c}"><h3>任務${all?' · 深處':''} ${L.filter(q=>qv(k,q[1])>=q[2]).length}/${L.length}<span>每項星塵 ${all?QDEEP_DUST:`${QDUST}・全完成：星誌`}</span></h3>${L.map(([d,key,n])=>{const v=Math.min(qv(k,key),n);return`<div class="qr ${v>=n?'ok':''}"><span>${d}</span><b>${v>=n?'完成':`${v}/${n}`}</b></div>`}).join('')}</div>`};
export function rHero(){
 const k=see||S.hero,h=HE[k],own=hown(k),[m,cost]=h.un||[],ok=own||mapDone(m),pay=ok&&S.shards>=cost;
 const go=own?`<button class="btn go" data-hero="${k}" ${S.hero===k?'disabled':''}>${S.hero===k?'使用中':'選擇'}</button>`:`<button class="btn go" data-buy="${k}" ${pay?'':'disabled'}>${ok?`帶回 · ${cost.toLocaleString()} 碎片`:`先通關${MAPS[m].nm}`}</button>`;
 $('he').innerHTML=`<div class="hs ${own?'':'off'}" style="--hc:${h.c}">
  <div class="hart">${!own?LOCK:FULL[k]?`<img class="full" src="${FULL[k]}" alt="${h.nm}">`:ico('heroes',k+'_portrait',190)}</div>
  <div class="hid"><small>${h.ti}</small><h2>${h.nm}</h2>${own?`<div>${tags(h)}</div><p>${h.qt.replace(/\n/g,'<br>')}</p>`:''}</div>${own?paths(k):''}</div>
 <div class="hrow">${Object.keys(HE).map(x=>`<button data-see="${x}" class="${x===k?'on':''} ${hown(x)?'':'off'}" style="--hc:${HE[x].c}" aria-label="${HE[x].nm}">${hown(x)?ico('heroes',x+'_portrait',46):LOCK}${x===S.hero?'<i></i>':''}</button>`).join('')}</div>
 <div class="box hinf" style="--hc:${h.c}"><h3>特質</h3><dl class="pts">${(own?h.pt:[h.pt[h.main||0]]).map(([t,x],i)=>own&&i>=traitN(k)?`<dt class="pl">${t}</dt><dd class="pl">Lv ${PT_LV[i]} 開放</dd>`:`<dt>${t}</dt><dd>${fx(x)}</dd>`).join('')}</dl>
  ${own?stats(k):`<div class="need"><span class="${ok?'ok':''}">通關${MAPS[m].nm}</span><span class="${S.shards>=cost?'ok':''}">碎片 ${Math.min(S.shards,cost).toLocaleString()} / ${cost.toLocaleString()}</span></div>`}</div>
 ${own?statHtml(baseStat(k))+quests(k):''}<div class="hgo">${go}</div>`;
}
$('he').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.see){see=d.see;rHero()}
 else if(d.ireset)ask('重置印記？全數退回','重置',()=>{S.imp[d.ireset]={};save();treeDirty=true;rHero()});
 else if(d.buy){const h=HE[d.buy];ask(`花 ${h.un[1].toLocaleString()} 碎片帶回${h.nm}？`,'帶回',()=>{if(buyHero(d.buy)){rHero();showOv()}})}
 else if(d.hero){S.hero=d.hero;LAST=null;save();rHero();showOv();treeDirty=true}});
