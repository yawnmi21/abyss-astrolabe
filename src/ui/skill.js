'use strict';
import '../state.js';
import { whereUnl } from '../maps.js';
import { recalc, sockets } from '../game.js';
import { deck, deckMin, decks, fav, isSig, save, unl } from '../save.js';
import { resPct } from '../tree.js';
import { DECK_N, DECK_XP, REF_MAX, SEAL_COST, SK, SKK, SU, SUK, deckLv, refCost } from '../skills.js';
import { RAR, TAGC, TAGN, descStat } from '../text.js';
import { $, ico } from '../util.js';

// ================= 技能畫面 =================
export const SKV={tab:'main',tag:'all',onlyU:false,onlyF:false,dsub:'sk'};
export function supIcon(id){return ico('supports',id,20,'display:inline-block;vertical-align:middle')}
export function card(id,isMain){
 const s=isMain?SK[id]:SU[id],u=unl(id);
 const bg=isMain?TAGC[s.tags[1]]:({c:'#8e8e93',r:'#5ac8fa',l:'#ff9f0a'})[s.r];
 return`<div class="cd r${s.r} ${u?'':'lock'}" data-id="${id}">${fav(id)?'<span class="st">★</span>':''}${isMain&&S.seal[id]?`<span class="cnt">刻印 ${S.seal[id]}</span>`:''}${ico(isMain?'skills':'supports',id,46)}<div class="nm">${u?s.nm:'？？？'}</div><div class="sub">${RAR[s.r]}</div></div>`;
}
export function rSkill(){
 let h=`<div class="seg">${[['run','本局'],['deck','星譜'],['main','主技能'],['sup','輔助'],['seal','刻印']].map(([k,n])=>`<button data-tab="${k}" class="${SKV.tab===k?'on':''}">${n}</button>`).join('')}</div>`;
 if(SKV.tab==='run'){
  if(!G||G.dead)h+=`<div class="box"><div class="li"><div class="m">還沒開始戰鬥<small>開局後，這裡會顯示本局的技能、輔助與深淵詞綴</small></div></div></div>`;
  else{
   h+=`<div class="box"><h3>技能槽 ${G.slots.length}/${G.slotN}</h3>${G.slots.map((s,i)=>`<div class="li">${ico('skills',s.id,40)}<div class="m"><b class="">${SK[s.id].nm}</b> <span class="sub" style="display:inline">Lv ${s.lv} · 輔助孔 ${s.sup.length}/${sockets(s)}</span><div>${s.sup.map(u=>`<span class="tag" style="color:#d4b0ff">${SU[u].nm}</span>`).join('')||'<span class="sub">沒有輔助</span>'}</div></div></div>`).join('')}</div>`;
   h+=`<div class="box"><h3>深淵詞綴</h3>${G.mods.length?G.mods.map(m=>`<div class="li"><div class="m">${m}</div></div>`).join(''):'<div class="li"><div class="m sub">還沒有詞綴，第 2 層開始每層加一條</div></div>'}</div>`;
   h+=`<div class="box"><h3>共鳴孔 · 效果 ${resPct()}%</h3>${(G.rs||[]).length?G.rs.map(u=>`<div class="li">${supIcon(u)}<div class="m">${SU[u].nm}<small>${SU[u].d}${SU[u].tags?'（只對'+SU[u].tags.map(t=>TAGN[t]).join('、')+'技能）':''}</small></div></div>`).join(''):'<div class="li"><div class="m sub">還沒有點到插著輔助的共鳴孔</div></div>'}</div>`;
  }
 } else if(SKV.tab==='deck'){
  // 星譜：選這局會掉哪些技能
  const H=S.hero,di=S.dk[H]??-1;
  h+=`<div class="chips">${[-1,...Array.from({length:DECK_N},(_,i)=>i)].map(i=>`<button data-dk="${i}" class="${di===i?'on':''}">${i<0?'不用星譜':`星譜 ${i+1} · Lv ${deckLv(decks(H)[i])}`}</button>`).join('')}</div>`;
  if(di<0)h+=`<div class="box"><div class="li"><div class="m">不用星譜<small>首領會從全部已解鎖的技能裡挑。技能越多，越難拿到想要的，建議選一副星譜。</small></div></div></div>`;
  else{const d=decks(H)[di],lv=deckLv(d),nx=DECK_XP[lv],k=SKV.dsub,isM=k==='sk';
   const n={sk:d.sk.filter(unl).length,su:d.su.filter(unl).length},mn={sk:deckMin(d,'sk'),su:deckMin(d,'su')},ok=n.sk>=mn.sk&&n.su>=mn.su;
   h+=`<div class="box"><h3>星譜 ${di+1} · Lv ${lv}</h3><div class="li"><div class="m">${nx!=null?`經驗 ${d.xp}/${nx}`:'已滿級'}<div class="dbar"><i style="width:${nx!=null?Math.min(100,d.xp/nx*100):100}%"></i></div><small>用這副星譜打完一局 +1，每 5 分鐘再 +1。等級越高，最少要放的數量越少。</small></div></div>
    <div class="li"><div class="m">主技能 <b style="color:${n.sk>=mn.sk?'#30d158':'#ff9f0a'}">${n.sk}</b> / 最少 ${mn.sk} · 輔助 <b style="color:${n.su>=mn.su?'#30d158':'#ff9f0a'}">${n.su}</b> / 最少 ${mn.su}<small>${ok?'下一局會套用：首領只會掉星譜裡的技能（還沒解鎖的新技能例外）':'還沒湊滿，下一局不套用'}</small></div></div></div>`;
   const pool=(isM?SKK:SUK).filter(id=>unl(id)&&!(isM&&isSig(id))),sel=new Set(d[k]);
   h+=`<div class="seg">${[['sk','主技能'],['su','輔助']].map(([x,nm])=>`<button data-ds="${x}" class="${k===x?'on':''}">${nm}</button>`).join('')}</div>
    <div class="chips"><button data-dall="1">全部放入</button><button data-dall="0">全部拿掉</button></div>
    <div class="grid">${pool.map(id=>{const s=isM?SK[id]:SU[id],on=sel.has(id);return`<div class="cd r${s.r} ${on?'din':'dout'}" data-dt="${id}" role="button" tabindex="0" aria-pressed="${on}">${on?'<span class="ck">✓</span>':''}${ico(isM?'skills':'supports',id,46)}<div class="nm">${s.nm}</div><div class="sub">${s.tags?s.tags.slice(0,2).map(t=>TAGN[t]).join('・'):'通用'}</div></div>`}).join('')}</div>`}
 } else if(SKV.tab==='main'||SKV.tab==='sup'){
  const isM=SKV.tab==='main',pool=isM?SKK:SUK,src=isM?SK:SU;
  const tags=isM?['all','fire','cold','light','phys','chaos','orbit','proj','area','ring','minion','aura','curse','trig']:['all','phys','fire','proj','area','orbit','minion','aura','curse','trig','none'];
  const TN=Object.assign({all:'全部',none:'通用'},TAGN);
  h+=`<div class="chips">${tags.map(t=>`<button data-tag="${t}" class="${SKV.tag===t?'on':''}">${TN[t]}</button>`).join('')}<button data-tg="u" class="${SKV.onlyU?'on':''}">已解鎖</button><button data-tg="f" class="${SKV.onlyF?'on':''}">★ 偏好</button></div>`;
  const list=pool.filter(id=>{const s=src[id];if(SKV.onlyU&&!unl(id))return false;if(SKV.onlyF&&!fav(id))return false;if(SKV.tag==='all')return true;if(SKV.tag==='none')return!s.tags;return s.tags?s.tags.includes(SKV.tag)||(!isM&&SKV.tag==='fire'&&s.tags.includes('cold')&&false):false});
  const nU=pool.filter(unl).length;
  h+=`<div class="sub" style="margin:0 2px 8px">已解鎖 ${nU}/${pool.length} · 點卡片看詳情</div><div class="grid">${list.map(id=>card(id,isM)).join('')||'<div class="sub">沒有符合的技能</div>'}</div>`;
  h+=`<div class="box" style="margin-top:12px"><div class="li"><div class="m">只收偏好<small>開啟後，沒標 ★ 的掉落一律轉成碎片</small></div><button class="tg ${S.onlyFav?'on':''}" id="ofav"></button></div></div>`;
 } else {
  const sealable=SKK.filter(id=>(S.seal[id]||0)>0);
  h+=`<div class="box"><h3>技能碎片</h3><div class="li"><div class="m"><b style="font-size:22px">${S.shards}</b><small>來自首領、精英、存活時間與新紀錄</small></div></div></div>`;
  h+=`<div class="box"><h3>刻印欄 · 技能槽開啟時直接放入，用完就消失</h3>${S.load.map((L,i)=>`<div class="li"><div class="m">刻印 ${i+1}</div><select data-ld="${i}"><option value="">不使用</option>${sealable.map(id=>`<option value="${id}" ${L.id===id?'selected':''}>${SK[id].nm} ×${S.seal[id]}</option>`).join('')}</select><select data-ls="${i}">${[2,3,4,5,6].map(k=>`<option value="${k}" ${L.slot===k?'selected':''}>第 ${k} 槽</option>`).join('')}</select></div>`).join('')}</div>`;
  const cr=SKK.filter(unl);
  h+=`<div class="box"><h3>合成刻印（普通 600 · 稀有 1500 · 傳說 4000）</h3>${cr.map(id=>`<div class="li">${ico('skills',id,36)}<div class="m">${SK[id].nm}<small>持有 ${S.seal[id]||0}</small></div><button class="btn s p" data-craft="${id}" ${S.shards<SEAL_COST[SK[id].r]?'disabled':''}>${SEAL_COST[SK[id].r]}</button></div>`).join('')}</div>`;
 }
 $('sk').innerHTML=h;
}
export function openSheet(id){
 const isM=!!SK[id],s=isM?SK[id]:SU[id],u=unl(id);
 let compat='';
 if(isM)compat=`可用輔助：${SUK.filter(k=>!SU[k].tags||SU[k].tags.some(t=>s.tags.includes(t))).filter(unl).map(k=>SU[k].nm).join('、')||'（尚未解鎖任何可用輔助）'}`;
 else compat=`可輔助：${s.tags?SKK.filter(k=>s.tags.some(t=>SK[k].tags.includes(t))).map(k=>SK[k].nm).join('、'):'全部主技能'}`;
 $('sheet').innerHTML=`<h4 class="r-${s.r}" style="color:${({c:'#fff',r:'#5ac8fa',l:'#ff9f0a'})[s.r]}">${u?s.nm:'未解鎖'}</h4><div class="ty">${isM?'主技能':'輔助技能'} · ${RAR[s.r]}${s.tags?' · '+s.tags.map(t=>TAGN[t]).join('、'):' · 通用'}</div>
  <ul><li>${u?s.d:'解鎖：'+whereUnl(id)}</li>${u?`<li class="sub" style="display:list-item">${compat}</li>`:''}${!isM&&u?`<li>精煉 ${S.refine[id]||0}/${REF_MAX}：每級讓插著它的主技能 +1 級；精煉滿的輔助插在共鳴孔時，再給 5 點星輝</li>`:''}</ul>
  <div class="bt"><button class="btn s" id="sfav">${fav(id)?'取消偏好':'★ 設為偏好'}</button>${isM&&u?`<button class="btn s p" id="scraft" ${S.shards<SEAL_COST[s.r]?'disabled':''}>合成刻印（${SEAL_COST[s.r]}）</button>`:''}${!isM&&u&&(S.refine[id]||0)<REF_MAX?`<button class="btn s p" id="sref" ${S.shards<refCost(S.refine[id]||0)?'disabled':''}>精煉（${refCost(S.refine[id]||0)} 碎片）</button>`:''}<button class="btn s" id="sclose">關閉</button></div>`;
 $('sheet').style.display=$('sheetBg').style.display='block';
 $('sfav').onclick=()=>{S.fav=fav(id)?S.fav.filter(x=>x!==id):[...S.fav,id];save();rSkill();openSheet(id)};
 if($('scraft'))$('scraft').onclick=()=>{const c=SEAL_COST[s.r];if(S.shards>=c){S.shards-=c;S.seal[id]=(S.seal[id]||0)+1;save();rSkill();openSheet(id)}};
 if($('sref'))$('sref').onclick=()=>{const l=S.refine[id]||0,c=refCost(l);if(l>=REF_MAX||S.shards<c)return;S.shards-=c;S.refine[id]=l+1;save();if(G&&!G.dead)recalc();rSkill();openSheet(id)};
 $('sclose').onclick=closeSheet;
}
export function closeSheet(){$('sheet').style.display=$('sheetBg').style.display='none'}
$('sheetBg').onclick=closeSheet;
$('sk').addEventListener('click',e=>{
 const dt=e.target.closest('[data-dt]');if(dt){const d=deck(S.hero),k=SKV.dsub,id=dt.dataset.dt;d[k]=d[k].includes(id)?d[k].filter(x=>x!==id):[...d[k],id];save();rSkill();return}
 const c=e.target.closest('.cd');if(c){openSheet(c.dataset.id);return}
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.tab){SKV.tab=b.dataset.tab;SKV.tag='all'}
 else if(b.dataset.tag)SKV.tag=b.dataset.tag;
 else if(b.dataset.tg==='u')SKV.onlyU=!SKV.onlyU;
 else if(b.dataset.tg==='f')SKV.onlyF=!SKV.onlyF;
 else if(b.dataset.craft){const id=b.dataset.craft,c=SEAL_COST[SK[id].r];if(S.shards>=c){S.shards-=c;S.seal[id]=(S.seal[id]||0)+1}}
 else if(b.id==='ofav')S.onlyFav=!S.onlyFav;
 else if(b.dataset.dk!=null){S.dk[S.hero]=+b.dataset.dk;const d=deck(S.hero);if(d&&!d.sk.length&&!d.su.length){d.sk=SKK.filter(id=>unl(id)&&!isSig(id));d.su=SUK.filter(unl)}}
 else if(b.dataset.ds)SKV.dsub=b.dataset.ds;
 else if(b.dataset.dall!=null){const d=deck(S.hero),k=SKV.dsub,isM=k==='sk';d[k]=b.dataset.dall==='1'?(isM?SKK:SUK).filter(id=>unl(id)&&!(isM&&isSig(id))):[]}
 save();rSkill()});
$('sk').addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.dataset.dt){e.preventDefault();e.target.click()}});
$('sk').addEventListener('change',e=>{const t=e.target;if(t.dataset.ld!=null)S.load[+t.dataset.ld].id=t.value;if(t.dataset.ls!=null)S.load[+t.dataset.ls].slot=+t.value;save()});
