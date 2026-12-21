'use strict';
import '../state.js';
import { toast } from '../game.js';
import { ML, save } from '../save.js';
import { META } from '../skills.js';
import { $, ico } from '../util.js';

// ================= 星核（局外升級） =================
export function rMeta(){
 const busy=G&&!G.dead;
 let h=`<div class="box"><div class="li">${ico('ui','stardust',30)}<div class="m"><b style="font-size:20px">${S.dust}</b> 星塵<small>每抵達新的一層，以及擊敗首領時獲得。深淵契約可以加成。</small></div>${ico('ui','shard',26)}<div style="text-align:right"><b>${S.shards}</b><small>碎片</small></div></div></div>`;
 if(busy)h+=`<div class="sub" style="padding:0 4px 10px">戰鬥進行中：購買的升級從下一局開始生效。</div>`;
 h+=`<div class="box"><h3>星核祭壇</h3>${META.map(m=>{const l=ML(m.id),mx=l>=m.max,c=mx?0:m.c(l);
  return`<div class="li"><div class="m"><b>${m.nm}</b> <span class="sub" style="display:inline">${l}/${m.max}</span><small>${m.d(l)}${mx?'':`<br><span style="color:#5ac8fa">下一級：${m.nx?m.nx(l):m.d(l+1)}</span>`}</small></div>${mx?'<span class="sub">已滿</span>':`<button class="btn s p" data-mt="${m.id}" ${S.dust<c?'disabled':''}>${c} 星塵</button>`}</div>`}).join('')}</div>`;
 $('me').innerHTML=h;
 $('me').querySelectorAll('[data-mt]').forEach(b=>b.onclick=()=>{const m=META.find(x=>x.id===b.dataset.mt),l=ML(m.id),c=m.c(l);if(l>=m.max||S.dust<c)return;S.dust-=c;S.meta[m.id]=l+1;save();treeDirty=true;rMeta()});
}
// 離線收益：需要星核共振
(function offline(){const lv=ML('idle');if(!lv||!S.seen)return;const mins=Math.min(lv*120,(Date.now()-S.seen)/60000);if(mins<5)return;
 const b=Math.max(1,...Object.values(S.best));const sh=Math.floor(mins*(1+b)*0.4),du=Math.floor(mins/20*(1+b/5));
 S.shards+=sh;S.dust+=du;save();setTimeout(()=>toast(`離線收益：碎片 +${sh}、星塵 +${du}`,'#5ac8fa'),600)})();
