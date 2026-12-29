'use strict';
import '../state.js';
import { whereUnl } from '../maps.js';
import { cdOf, moveTo, recalc, sockets, supTxt } from '../game.js';
import { RESO, RT, hits, resoLv, resoN, starOf } from '../reso.js';
import { deckFull, decks, fav, isSig, save, unl } from '../save.js';
import { resPct } from '../tree.js';
import { DECK_MAX, DECK_N, DECK_XP, SEAL_COST, SK, SKK, SU, SUK, deckLv, deckMul, fits, needCast, refCost, supTags } from '../skills.js';
import { EVO, EVO_LV, EVO_MAX, evoWant, skn } from '../evo.js';
import { RAR, TAGC, TAGN, TN, flv, fx, num } from '../text.js';
import { $, ask, bulk, fmt, ico, showOn } from '../util.js';

// ================= 技能畫面 =================
const EVK=u=>Object.keys(EVO).filter(k=>EVO[k].su===u);
export const SKV={tab:'main',tag:'all',onlyF:false,onlyH:false,onlyD:false,dsub:'sk',dv:null,mv:''};
export function supIcon(id){return ico('supports',id,20,'display:inline-block;vertical-align:middle')}
export function card(id,isMain){
 const s=isMain?SK[id]:SU[id],u=unl(id);
 const bg=isMain?TAGC[s.tags[1]]:({c:'#8e8e93',r:'#5ac8fa',l:'#ff9f0a'})[s.r];
 return`<div class="cd r${s.r} ${u?'':'lock'}" data-id="${id}">${fav(id)?'<span class="st">★</span>':''}${isMain&&S.seal[id]?`<span class="cnt">刻印 ${S.seal[id]}</span>`:''}${ico(isMain?'skills':'supports',id,46)}<div class="nm">${u?s.nm:'？？？'}</div><div class="sub">${s.tags?s.tags.slice(0,2).map(t=>TAGN[t]).join('・'):'通用'}</div></div>`;
}
// 點主技能：看效果與目前數值；點輔助：看效果，並移到其他插得下的主技能
const skBox=s=>{const k=SK[s.id];return`<div class="mvb"><small>${k.tags.map(t=>TAGN[t]).join('、')}</small><small class="fxl">${fx(k.d)}</small><small>等級傷害 ×${num(s.lvm)}${k.cd&&!k.pas?`・冷卻 ${num(cdOf(s))} 秒`:''}</small></div>`};
const mvBox=(s,i)=>{const[a,u]=SKV.mv.split(':');if(!a||+a!==i)return'';if(!u)return skBox(s);if(!s.sup.includes(u))return'';const st=starOf(s,u),to=moveTo(s,u);
 return`<div class="mvb"><small class="fxl">${fx(supTxt(u,st))}</small>${to.length?`<small>移到</small><div class="gb">${to.map(t=>`<button data-mt="${G.slots.indexOf(t)}">${SK[t.id].nm}</button>`).join('')}</div>`:'<small>沒有可放的主技能</small>'}</div>`};
// 共鳴進度：有寶石的才列，顆數多的在前
const resoBox=()=>{const l=resoN(G.slots).map((n,i)=>[n,RESO[i]]).filter(x=>x[0]).sort((a,b)=>b[0]-a[0]);
 return`<div class="box"><h3>共鳴</h3>${l.map(([n,r])=>`<div class="li"><div class="m"><b style="color:${r.c}">${r.nm}</b> <span class="sub" style="display:inline">${r.tags.map(t=>TAGN[t]).join('、')} ${n} 顆</span>${flv(r.nm)}${r.d.map((d,j)=>`<small class="rz${j<resoLv(n)?' on':''}"><i>${RT[j]}</i>${d}</small>`).join('')}</div></div>`).join('')}</div>`};
// 戰報：每個技能的傷害佔比、受傷來源
const DOTN={_ig:'點燃',_ps:'中毒',_bd:'流血',_th:'反傷',_ex:'連環爆炸'},HURT={contact:'怪物貼身',ranged:'遠程怪',bomb:'自爆怪',boss:'首領',elite:'精英招式',fire:'火池'};
const share=(o,n)=>{const l=Object.entries(o).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]),t=l.reduce((a,x)=>a+x[1],0),r=l.slice(0,n).map(([k,v])=>[k,v,v/t*100]);const m=l.slice(n).reduce((a,x)=>a+x[1],0);if(m)r.push(['',m,m/t*100]);return r};
const pct=p=>p<1?'<1%':Math.round(p)+'%';
export function reportHtml(ds,di,ev=[]){const d=share(ds,5),h=share(di,3);if(!d.length)return'';
 return`<div class="rpt"><h3>傷害</h3>${d.map(([k,v,p])=>`<div class="rp"><span>${k?DOTN[k]||skn({id:k,evo:ev.includes(k)}):'其他'}</span><i><u style="width:${p}%"></u></i><em>${fmt(v)}</em><b>${pct(p)}</b></div>`).join('')}${h.length?`<h3>受傷來源</h3><p>${h.map(([k,,p])=>`${HURT[k]||'其他'} ${pct(p)}`).join('・')}</p>`:''}</div>`}
// 進化還差什麼；進化過的寫效果
const evoLine=s=>{const e=EVO[s.id];if(!e)return'';if(s.evo)return`<small>${fx(e.d)}</small>`;if(G.ev.length>=EVO_MAX)return'';
 const ok=s.sup.includes(e.su);return`<small class="evl">進化 <b>${e.nm}</b>　<u class="${s.lv>=EVO_LV?'on':''}">Lv ${EVO_LV}</u><u class="${ok?'on':''}">${SU[e.su].nm}</u>${!ok&&!evoWant(x=>x.sup.length<sockets(x)).includes(s)?'　孔已滿':''}</small>`};
// 寶石盤：暫停時看這局的技能、共鳴、詞綴
export function boardHtml(){
 let h='';
 h+=`<div class="box"><h3>技能槽 ${G.slots.length}/${G.slotN}</h3>${G.slots.map((s,i)=>`<div class="li"><div class="m"><button class="skh" data-mv="${i}:" aria-expanded="${SKV.mv===i+':'}">${ico('skills',s.id,40)}<span><b class="${s.evo?'evn':''}">${skn(s)}</b><small>Lv ${s.lv} · 輔助孔 ${s.sup.length}/${sockets(s)}</small></span><i>›</i></button><div class="gb">${s.sup.map(u=>`<button data-mv="${i}:${u}" class="${SKV.mv===i+':'+u?'on':''}" aria-pressed="${SKV.mv===i+':'+u}">${SU[u].nm}${starOf(s,u)>1?` <b>${'★'.repeat(starOf(s,u))}</b>`:''}</button>`).join('')||'<span class="sub">沒有輔助</span>'}</div>${evoLine(s)}${mvBox(s,i)}</div></div>`).join('')}</div>`;
 h+=resoBox();
 if(G.mods.length)h+=`<div class="box"><h3>深淵詞綴</h3>${G.mods.map(m=>`<div class="li"><div class="m">${m}</div></div>`).join('')}</div>`;
 if((G.rs||[]).length)h+=`<div class="box"><h3>輔星孔 · 效果 ${resPct()}%</h3>${G.rs.map(u=>`<div class="li">${supIcon(u)}<div class="m">${SU[u].nm}<small>${fx(supTxt(u,1,resPct()/100))}${SU[u].tags?' · '+SU[u].tags.map(t=>TAGN[t]).join('、'):''}</small></div></div>`).join('')}</div>`;
 return h;
}
const MTAGS=['all','fire','cold','light','phys','chaos','orbit','proj','area','ring','minion','aura','curse','trig'];
const STAGS=['all','dmg','spd','crit','trig','surv','grow','fire','cold','light','phys','chaos','proj','chain','area','orbit','ring','minion','aura','curse'];
const inTag=id=>SKV.tag==='all'||(SK[id]?SK[id].tags:supTags(id)).includes(SKV.tag);
const tagBar=l=>l.map(t=>`<button data-tag="${t}" class="${SKV.tag===t?'on':''}">${TN[t]}</button>`).join('');
// 正在看哪一副：沒選過就看使用中的
const viewD=()=>SKV.dv??Math.max(0,S.dk[S.hero]??-1);
export function rSkill(){
 let h=`<div class="seg">${[['deck','星譜'],['main','主技能'],['sup','輔助'],['seal','刻印']].map(([k,n])=>`<button data-tab="${k}" class="${SKV.tab===k?'on':''}">${n}</button>`).join('')}</div>`;
 if(SKV.tab==='deck'){
  // 星譜：上排選要看哪一副，兩類都收滿才能使用
  const H=S.hero,use=S.dk[H]??-1,di=viewD();
  h+=`<div class="chips">${decks(H).map((d,i)=>`<button data-dk="${i}" class="${di===i?'on':''}">星譜 ${i+1}${use===i&&deckFull(d)?' · 使用中':''}</button>`).join('')}</div>`;
  {const d=decks(H)[di],lv=deckLv(d),nx=DECK_XP[lv],k=SKV.dsub,isM=k==='sk';
   h+=`<div class="box"><h3>星譜 ${di+1} · Lv ${lv}</h3><div class="li"><div class="m">收錄的寶石出現率 ×${deckMul(d).toFixed(2)}<div class="dbar"><i style="width:${nx!=null?Math.min(100,d.xp/nx*100):100}%"></i></div><small>${nx!=null?`經驗 ${d.xp}/${nx}`:'已滿級'}</small></div>${use===di&&deckFull(d)?'<button class="btn s" data-du="-1">停用</button>':`<button class="btn s p" data-du="${di}" ${deckFull(d)?'':'disabled'}>使用</button>`}</div></div>`;
   const pool=(isM?SKK:SUK).filter(id=>unl(id)&&!(isM&&isSig(id))&&(!SKV.onlyD||d[k].includes(id))&&inTag(id)),sel=new Set(d[k]);
   h+=`<div class="seg">${[['sk','主技能'],['su','輔助']].map(([x,nm])=>`<button data-ds="${x}" class="${k===x?'on':''}">${nm} ${d[x].length}/${DECK_MAX[x]}</button>`).join('')}</div>
    <div class="chips"><button data-tg="d" class="${SKV.onlyD?'on':''}">已收錄</button>${tagBar(isM?MTAGS:STAGS)}</div>${SKV.onlyD&&d[k].length?`<button class="btn s" data-dall="0" style="margin-bottom:10px">清空${isM?'主技能':'輔助'}</button>`:''}
    <div class="grid">${pool.map(id=>{const s=isM?SK[id]:SU[id],on=sel.has(id);return`<div class="cd r${s.r} ${on?'din':'dout'}" data-dt="${id}" role="button" tabindex="0" aria-pressed="${on}">${on?'<span class="ck">✓</span>':''}<button class="ci" data-inf="${id}" aria-label="${s.nm}說明">i</button>${ico(isM?'skills':'supports',id,46)}<div class="nm">${s.nm}</div><div class="sub">${s.tags?s.tags.slice(0,2).map(t=>TAGN[t]).join('・'):'通用'}</div></div>`}).join('')||'<div class="sub">沒有符合的技能</div>'}</div>`}
 } else if(SKV.tab==='main'||SKV.tab==='sup'){
  const isM=SKV.tab==='main',pool=isM?SKK:SUK;
  const tags=isM?MTAGS:STAGS;
  h+=`<div class="chips">${tagBar(tags)}<button data-tg="f" class="${SKV.onlyF?'on':''}">★ 偏好</button></div>`;
  const list=pool.filter(id=>unl(id)&&(!SKV.onlyF||fav(id))&&inTag(id));
  const nU=pool.filter(unl).length;
  h+=`<div class="sub" style="margin:0 2px 8px">已解鎖 ${nU}/${pool.length}</div><div class="grid">${list.map(id=>card(id,isM)).join('')||'<div class="sub">沒有符合的技能</div>'}</div>`;
 } else {
  const sealable=SKK.filter(id=>(S.seal[id]||0)>0);
  h+=`<div class="box"><h3>刻印欄</h3>${S.load.map((L,i)=>`<div class="li"><div class="m">刻印 ${i+1}</div><select data-ld="${i}"><option value="">不使用</option>${sealable.map(id=>`<option value="${id}" ${L.id===id?'selected':''}>${SK[id].nm} ×${S.seal[id]}</option>`).join('')}</select><select data-ls="${i}">${[2,3,4,5,6].map(k=>`<option value="${k}" ${L.slot===k?'selected':''}>第 ${k} 槽</option>`).join('')}</select></div>`).join('')}</div>`;
  // 圖示格：點開才合成；持有的排前面，碎片不夠的變暗
  const own=id=>S.seal[id]||0,cr=SKK.filter(id=>unl(id)&&(!SKV.onlyH||own(id))&&inTag(id)).sort((a,b)=>(own(b)>0)-(own(a)>0));
  h+=`<div class="chips"><button data-tg="h" class="${SKV.onlyH?'on':''}">持有</button>${tagBar(MTAGS)}</div><div class="grid mini">${cr.map(id=>`<div class="cd r${SK[id].r}${S.shards<SEAL_COST[SK[id].r]&&!own(id)?' lock':''}" data-id="${id}">${own(id)?`<span class="cnt">×${own(id)}</span>`:''}${ico('skills',id,34)}<div class="nm">${SK[id].nm}</div></div>`).join('')||'<div class="sub">沒有符合的技能</div>'}</div>`;
 }
 $('sk').innerHTML=h;showOn($('sk'));
}
export function openSheet(id){
 const isM=!!SK[id],s=isM?SK[id]:SU[id],u=unl(id);
 const rf=S.refine[id]||0,[rn,rc]=bulk(rf,10,refCost,S.shards),refTxt=l=>`主技能 +${l} 級・傷害 ×${num(1.1**l)}`;
 const rs=RESO.filter(r=>hits(r,id)).map(r=>r.nm).join('、');let compat='';const seal=SKV.tab==='seal';// 刻印頁只看效果與持有數
 if(isM){const l=SUK.filter(k=>fits(k,id)&&unl(k));compat=l.length?`<details><summary>可用輔助 ${l.length}</summary>${l.map(k=>SU[k].nm).join('、')}</details>`:'可用輔助：未解鎖'}
 else compat=`可輔助：${s.tags?SKK.filter(k=>unl(k)&&fits(id,k)).map(k=>SK[k].nm).join('、')||'未解鎖':needCast(id)?'需要施放的主技能':(ok=>{const no=SKK.filter(k=>unl(k)&&!ok.includes(k)),nm=x=>x.map(k=>SK[k].nm).join('、');return !no.length?'全部主技能':no.length>8?nm(ok):`${nm(no)}以外的主技能`})(SKK.filter(k=>unl(k)&&fits(id,k)))}`;
 $('sheet').innerHTML=`<h4 class="r-${s.r}" style="color:${({c:'#fff',r:'#5ac8fa',l:'#ff9f0a'})[s.r]}">${u?s.nm:'未解鎖'}</h4><div class="ty">${isM?'主技能':'輔助技能'} · ${RAR[s.r]}${s.tags?' · '+s.tags.map(t=>TAGN[t]).join('、'):' · 通用'}</div>
  <ul><li>${u?fx(s.d):'解鎖：'+whereUnl(id)}</li>${u&&!seal?`<li>${compat}</li>`:''}${isM&&u&&!seal&&EVO[id]?`<li>進化「${EVO[id].nm}」：${fx(EVO[id].d)}<br><small>條件：Lv ${EVO_LV}・${SU[EVO[id].su].nm}</small></li>`:''}${u&&!seal&&rs?`<li>共鳴：${rs}</li>`:''}${isM&&u&&S.seal[id]?`<li>持有刻印 ${S.seal[id]} 個</li>`:''}${!isM&&u&&EVK(id).length?`<li>進化所需：${EVK(id).map(k=>`${unl(k)?SK[k].nm:'未解鎖的主技能'} → ${EVO[k].nm}`).join('、')}</li>`:''}${!isM&&u?`<li>精煉 ${rf} 級 · ${rf?refTxt(rf)+' ':''}<span class="nx">→ ${refTxt(rf+1)}</span></li>`:''}</ul>
  <div class="bt"><button class="btn s" id="sfav">${fav(id)?'取消偏好':'★ 設為偏好'}</button>${isM&&u?`<button class="btn s p" id="scraft" ${S.shards<SEAL_COST[s.r]?'disabled':''}>合成刻印 · ${SEAL_COST[s.r]} 碎片</button>`:''}${!isM&&u?`<button class="btn s p" id="sref" ${S.shards<refCost(S.refine[id]||0)?'disabled':''}>精煉 · ${refCost(S.refine[id]||0)} 碎片</button>${rn>1?`<button class="btn s p" id="sref2">+${rn} 級 · ${rc} 碎片</button>`:''}`:''}<button class="btn s" id="sclose">關閉</button></div>`;
 $('sheet').style.display=$('sheetBg').style.display='block';
 $('sfav').onclick=()=>{S.fav=fav(id)?S.fav.filter(x=>x!==id):[...S.fav,id];save();rSkill();openSheet(id)};
 if($('scraft'))$('scraft').onclick=()=>{const c=SEAL_COST[s.r];if(S.shards>=c){S.shards-=c;S.seal[id]=(S.seal[id]||0)+1;save();rSkill();openSheet(id)}};
 const ref=(n,c)=>{if(S.shards<c)return;S.shards-=c;S.refine[id]=rf+n;save();if(G&&!G.dead)recalc();rSkill();openSheet(id)};
 if($('sref'))$('sref').onclick=()=>ref(1,refCost(rf));if($('sref2'))$('sref2').onclick=()=>ref(rn,rc);
 $('sclose').onclick=closeSheet;
}
export function closeSheet(){$('sheet').style.display=$('sheetBg').style.display='none'}
$('sheetBg').onclick=closeSheet;
$('sk').addEventListener('click',e=>{
 const inf=e.target.closest('[data-inf]');if(inf){openSheet(inf.dataset.inf);return}
 const dt=e.target.closest('[data-dt]');if(dt){const d=decks(S.hero)[viewD()],k=SKV.dsub,id=dt.dataset.dt;if(!d[k].includes(id)&&d[k].length>=DECK_MAX[k]){ask(`最多收錄 ${DECK_MAX[k]} 個`);return}d[k]=d[k].includes(id)?d[k].filter(x=>x!==id):[...d[k],id];save();rSkill();return}
 const c=e.target.closest('.cd');if(c){openSheet(c.dataset.id);return}
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.tab){SKV.tab=b.dataset.tab;SKV.tag='all'}
 else if(b.dataset.tag)SKV.tag=b.dataset.tag;
 else if(b.dataset.tg==='f')SKV.onlyF=!SKV.onlyF;
 else if(b.dataset.tg==='h')SKV.onlyH=!SKV.onlyH;
 else if(b.dataset.tg==='d')SKV.onlyD=!SKV.onlyD;
 else if(b.dataset.dk!=null)SKV.dv=+b.dataset.dk;
 else if(b.dataset.du!=null)S.dk[S.hero]=+b.dataset.du;
 else if(b.dataset.ds){SKV.dsub=b.dataset.ds;SKV.tag='all'}
 else if(b.dataset.dall!=null){decks(S.hero)[viewD()][SKV.dsub]=[]}
 save();rSkill()});
$('sk').addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.dataset.dt){e.preventDefault();e.target.click()}});
$('sk').addEventListener('change',e=>{const t=e.target;if(t.dataset.ld!=null)S.load[+t.dataset.ld].id=t.value;if(t.dataset.ls!=null)S.load[+t.dataset.ls].slot=+t.value;save()});
