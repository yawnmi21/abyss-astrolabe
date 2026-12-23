'use strict';
import '../state.js';
import { toast } from '../game.js';
import { ML, save } from '../save.js';
import { META, forgeCost } from '../skills.js';
import { GLYPH, GLYPH_MAX, glyphMat } from '../talents.js';
import { glyphText } from './tree.js';
import { $ } from '../util.js';

// ================= 星核（局外升級） =================
export function rMeta(){
 const busy=G&&!G.dead;
 let h='';
 if(busy)h+=`<div class="sub" style="padding:0 4px 10px">戰鬥中購買的升級，下一局生效</div>`;
 h+=`<div class="box"><h3>星塵強化</h3>${META.map(m=>{const l=ML(m.id),mx=l>=m.max,c=mx?0:m.c(l);
  return`<div class="li"><div class="m"><b>${m.nm}</b> <span class="sub" style="display:inline">${m.max===Infinity?'Lv '+l:l+'/'+m.max}</span><small>${m.s} ${m.d(l)}${mx?'':` <span class="nx">→ ${m.d(l+1)}</span>`}</small></div>${mx?'<span class="sub">已滿</span>':`<button class="btn s p" data-mt="${m.id}" ${S.dust<c?'disabled':''}>${c} 星塵</button>`}</div>`}).join('')}</div>`;
 const own=Object.keys(GLYPH).filter(k=>S.glyphs[k]),no=Object.keys(GLYPH).length-own.length;
 h+=`<div class="box"><h3>星核 · 插在天賦樹的星核孔</h3>${own.map(k=>{const l=S.glyphs[k],mx=l>=GLYPH_MAX,c=glyphMat(l);
  return`<div class="li"><div class="m"><b>${GLYPH[k].nm}</b> <span class="sub" style="display:inline">Lv ${l}/${GLYPH_MAX}</span><small>${glyphText(k,l)}</small></div>${mx?'<span class="sub">已滿</span>':`<button class="btn s" data-gu="${k}" ${(S.gmat||0)<c?'disabled':''}>${c} 材料</button>`}</div>`}).join('')}
  ${no?`<div class="li"><div class="m"><b>鑄造星核</b><small>隨機一個新星核，還有 ${no} 種</small></div><button class="btn s p" id="gforge" ${S.dust<forgeCost(own.length)?'disabled':''}>${forgeCost(own.length)} 星塵</button></div>`:''}</div>`;
 $('me').innerHTML=h;
 $('me').querySelectorAll('[data-gu]').forEach(b=>b.onclick=()=>{const k=b.dataset.gu,l=S.glyphs[k],c=glyphMat(l);if(l>=GLYPH_MAX||(S.gmat||0)<c)return;S.gmat-=c;S.glyphs[k]=l+1;save();treeDirty=true;rMeta()});
 if($('gforge'))$('gforge').onclick=()=>{const own=Object.keys(GLYPH).filter(k=>S.glyphs[k]),no=Object.keys(GLYPH).filter(k=>!S.glyphs[k]),c=forgeCost(own.length);if(!no.length||S.dust<c)return;S.dust-=c;const k=no[Math.floor(Math.random()*no.length)];S.glyphs[k]=1;save();toast(`鑄造星核：${GLYPH[k].nm}`,'#5ac8fa');rMeta()};
 $('me').querySelectorAll('[data-mt]').forEach(b=>b.onclick=()=>{const m=META.find(x=>x.id===b.dataset.mt),l=ML(m.id),c=m.c(l);if(l>=m.max||S.dust<c)return;S.dust-=c;S.meta[m.id]=l+1;save();treeDirty=true;rMeta()});
}
// 離線收益：需要星核共振
(function offline(){const lv=ML('idle');if(!lv||!S.seen)return;const mins=Math.min(lv*120,(Date.now()-S.seen)/60000);if(mins<5)return;
 const b=Math.max(1,...Object.values(S.best));const sh=Math.floor(mins*(1+b)*0.4),du=Math.floor(mins/20*(1+b/5));
 S.shards+=sh;S.dust+=du;save();setTimeout(()=>toast(`離線收益：碎片 +${sh}、星塵 +${du}`,'#5ac8fa'),600)})();
