'use strict';
import '../state.js';
import { toast } from '../game.js';
import { ML, save } from '../save.js';
import { META, forgeCost } from '../skills.js';
import { GLYPH, glyphMat } from '../talents.js';
import { glyphNext, glyphText } from './tree.js';
import { nb } from '../text.js';
import { $, bulk } from '../util.js';

// ================= 星核（局外升級） =================
let BN=1;// 一次升幾級
export function rMeta(){
 let h=`<div class="seg">${[[1,'×1'],[10,'×10'],[1e4,'最多']].map(([n,t])=>`<button data-bn="${n}" class="${BN===n?'on':''}">${t}</button>`).join('')}</div>`;
 h+=`<div class="box"><h3>星塵強化</h3>${META.map(m=>{const l=ML(m.id),mx=l>=m.max,[k,c]=mx?[0,0]:bulk(l,BN,m.c,S.dust,m.max);
  return`<div class="li"><div class="m"><b>${m.nm}</b> <span class="sub" style="display:inline">${m.max===Infinity?'Lv '+l:l+'/'+m.max}</span><small>${m.s} ${m.d(l)}${mx?'':` <span class="nx">→ ${m.d(l+k)}</span>`}</small></div>${mx?'<span class="sub">已滿</span>':`<button class="btn s p" data-mt="${m.id}" ${S.dust<c?'disabled':''}>${c} 星塵</button>`}</div>`}).join('')}</div>`;
 const own=Object.keys(GLYPH).filter(k=>S.glyphs[k]),no=Object.keys(GLYPH).length-own.length;
 h+=`<div class="box"><h3>星核 · 插在天賦樹的星核孔</h3>${own.map(k=>{const l=S.glyphs[k],[n,c]=bulk(l,BN,glyphMat,S.gmat||0);
  return`<div class="li"><div class="m"><b>${GLYPH[k].nm}</b> <span class="sub" style="display:inline">Lv ${l}</span><small>${nb(glyphText(k,l))}<br><span class="nx">${n>1?`+${n} 級`:'下一級'}：${nb(glyphNext(k,l,n))}</span></small></div><button class="btn s" data-gu="${k}" ${(S.gmat||0)<c?'disabled':''}>${c} 材料</button></div>`}).join('')}
  ${no?`<div class="li"><div class="m"><b>鑄造星核</b><small>隨機 1 種 · 剩 ${no} 種</small></div><button class="btn s p" id="gforge" ${S.dust<forgeCost(own.length)?'disabled':''}>${forgeCost(own.length)} 星塵</button></div>`:''}</div>`;
 $('me').innerHTML=h;
 $('me').querySelectorAll('[data-gu]').forEach(b=>b.onclick=()=>{const k=b.dataset.gu,l=S.glyphs[k],[n,c]=bulk(l,BN,glyphMat,S.gmat||0);if((S.gmat||0)<c)return;S.gmat-=c;S.glyphs[k]=l+n;save();treeDirty=true;rMeta()});
 $('me').querySelectorAll('[data-bn]').forEach(b=>b.onclick=()=>{BN=+b.dataset.bn;rMeta()});
 if($('gforge'))$('gforge').onclick=()=>{const own=Object.keys(GLYPH).filter(k=>S.glyphs[k]),no=Object.keys(GLYPH).filter(k=>!S.glyphs[k]),c=forgeCost(own.length);if(!no.length||S.dust<c)return;S.dust-=c;const k=no[Math.floor(Math.random()*no.length)];S.glyphs[k]=1;save();toast(`鑄造星核：${GLYPH[k].nm}`,'#5ac8fa');rMeta()};
 $('me').querySelectorAll('[data-mt]').forEach(b=>b.onclick=()=>{const m=META.find(x=>x.id===b.dataset.mt),l=ML(m.id),[k,c]=bulk(l,BN,m.c,S.dust,m.max);if(l>=m.max||S.dust<c)return;S.dust-=c;S.meta[m.id]=l+k;save();treeDirty=true;rMeta()});
}
