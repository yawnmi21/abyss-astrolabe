'use strict';
import '../state.js';
import { supTxt } from '../game.js';
import { abPick } from '../maps.js';
import { SW_M, SW_S, swapBad, swapCost, swapDo, swapOpts } from '../swap.js';
import { starOf } from '../reso.js';
import { skn } from '../evo.js';
import { HE, SK, SU } from '../skills.js';
import { TAGN, fx } from '../text.js';
import { $, ico } from '../util.js';

// ================= 歸墟標記：換技能 =================
// 先在草稿上換，按下更換才扣碎片、寫回標記
let W=null;
const cards=(l,cur,dir)=>`<div class="grid mini swg">${l.map(k=>`<button class="cd r${(SK[k]||SU[k]).r} ${k===cur?'din':''}" data-to="${k}" aria-pressed="${k===cur}">${ico(dir,k,34)}<div class="nm">${(SK[k]||SU[k]).nm}</div></button>`).join('')||'<div class="sub">沒有可換的技能</div>'}</div>`;
export function swapHtml(){
 const L=abPick(S.hero),K=S.mk[S.hero][L];
 if(!W||W.K!==K)W={K,L,d:K.sl.map(s=>({id:s.id,sup:[...s.sup]})),i:-1,j:-1};
 const{d,i:si,j:sj}=W,c=swapCost(K,d,L),bad=d.some((_,i)=>swapBad(K,d,i).length);
 const box=(s,i)=>{const o=K.sl[i],own=o.id===HE[S.hero].sig,b=swapBad(K,d,i),on=si===i,same=s.id===o.id,st=j=>starOf(o,o.sup[j]);
  const head=`${ico('skills',s.id,40)}<span><b class="${same&&o.evo?'evn':''}">${skn(same?o:{id:s.id})}</b><small>Lv ${o.lv}${own?' · 本命':''}</small></span>`;
  return`<div class="box"><div class="li"><div class="m">${own?`<div class="skh">${head}</div>`:`<button class="skh" data-si="${i}" data-sj="-1" aria-expanded="${on&&sj<0}">${head}<i>›</i></button>`}
  <div class="gb">${s.sup.map((u,j)=>`<button data-si="${i}" data-sj="${j}" class="${on&&sj===j?'on':''} ${b.includes(u)?'bad':''}" aria-pressed="${on&&sj===j}">${SU[u].nm}${st(j)>1?` <b>${'★'.repeat(st(j))}</b>`:''}</button>`).join('')}</div>
  ${b.length?'<small class="badt">紅框輔助不適用・需更換</small>':''}
  ${on?`<div class="mvb">${sj<0?`<small>${SK[s.id].tags.map(t=>TAGN[t]).join('、')}</small><small class="fxl">${fx(SK[s.id].d)}</small>`:`<small class="fxl">${fx(supTxt(s.sup[sj],st(sj)))}</small>`}</div>${cards(swapOpts(d,i,sj),sj<0?s.id:s.sup[sj],sj<0?'skills':'supports')}`:''}</div></div></div>`};
 return`<div class="scroll"><div class="pzh"><b>第 ${L} 層標記</b></div>
 <div class="sub swn">主技能 ${SW_M*L} 碎片・輔助 ${SW_S*L} 碎片<br>等級與星數保留・換主技能會失去進化</div>${d.map(box).join('')}</div>
 <div class="pzf"><button class="btn s" id="swx">取消</button><button class="btn" id="swok" ${c&&!bad&&S.shards>=c?'':'disabled'}>更換${c?` · ${c.toLocaleString()} 碎片`:''}</button></div>`}
export function bindSwap(back){
 // 重畫後留在原本捲到的位置；換看別格時清單從頭開始
 const o=$('ov'),re=keep=>{const q=['.scroll','.swg'],p=q.map(x=>{const e=o.querySelector(x);return e?e.scrollTop:0});o.innerHTML=swapHtml();bindSwap(back);q.forEach((x,n)=>{const e=o.querySelector(x);if(e&&(!n||keep))e.scrollTop=p[n]})};
 const end=()=>{W=null;back()};
 $('swx').onclick=end;$('swok').onclick=()=>{if(swapDo(W.K,W.d,W.L))end()};
 o.querySelectorAll('[data-si]').forEach(b=>b.onclick=()=>{const i=+b.dataset.si,j=+b.dataset.sj;if(W.i===i&&W.j===j)W.i=-1;else{W.i=i;W.j=j}re()});
 o.querySelectorAll('[data-to]').forEach(b=>b.onclick=()=>{const s=W.d[W.i],k=b.dataset.to;if(W.j<0)s.id=k;else s.sup[W.j]=k;re(1)})}
