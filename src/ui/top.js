'use strict';
import '../state.js';
import { hlv } from '../save.js';
import { SEC } from '../sectors.js';
import { HE } from '../skills.js';
import { $, fmt, ico } from '../util.js';

// ================= 頂列：每個選單頁共用（英雄、等級、三種資源） =================
let sig='';
export function rTop(){
 const H=S.hero,s=[H,hlv(H),S.dust,S.shards,S.gmat].join();if(s===sig)return;sig=s;
 $('top').innerHTML=`<button id="t-he" aria-label="更換英雄">${ico('heroes',H+'_portrait',38)}<span><b style="color:${SEC[HE[H].sec].c}">${HE[H].nm}</b><small>Lv ${hlv(H)}</small></span></button>`+
  [['星塵',S.dust],['碎片',S.shards],['星核材料',S.gmat||0]].map(([n,v])=>`<div class="rs"><b>${fmt(v)}</b><small>${n}</small></div>`).join('');
}
