'use strict';
import './state.js';
import { armorRed, newSlot, recalc, regenEff } from './game.js';
import { HE } from './skills.js';
import { ST, XN, descStat, num, plus } from './text.js';
import { lit, traitN } from './save.js';
import { fmt } from './util.js';

// ================= 能力值表：英雄頁（局外）與暫停頁（局內）共用 =================
// 開局那一刻的數值：借用同一套 recalc 算在替身局上，算完把進行中的局原封不動放回去
export function baseStat(h=S.hero){
 const g=G,p=P,oh=S.hero,run=g&&!g.dead&&oh===h;
 try{S.hero=h;G={silent:true,alloc:new Set([0,...lit(h)]),slots:[],Mn:[],lv:1,L:1,dl:0,gem:0,bst:0,vk:0,mhp:0,hp:0,tr:traitN(h),
  // 流星每局隨機：局內沿用這局抽到的，局外還沒抽，不算
  met:run?{...g.met}:new Proxy({},{get:()=>[]})};
  G.slots.push(newSlot(HE[h].sig));recalc();return snap(run?g:null)}
 finally{G=g;P=p;S.hero=oh}}
// 現在的 P 換成畫面上的數值；run 是進行中的局，用來帶入光譜與深淵侵蝕
export function snap(run){
 const ero=run?.ero||0;
 return{...P,_hp:Math.round(G.mhp),_dmg:Math.max(.1,1+P.dmg/100)*P.x_dmg,_crit:P.ks_venom?0:Math.min(100,5+P.crit),_critm:150+P.critm+(P.cv_shard?P.shard:0),_red:armorRed(Math.max(0,P.armor-ero*4))*100,
  _regen:P.ksa5||run?.p_noheal?0:(.6+regenEff())*P.x_regen*(run?.T>=2?.7:1)*Math.max(0,1-ero*.08)}}

const GRP={
 攻擊:'dmg x_dmg dmg_phys dmg_fire dmg_cold dmg_light dmg_chaos dmg_elem x_phys x_elem dmg_proj dmg_ring dmg_area dmg_orbit dmg_minion dmg_aura dmg_curse dmg_trig dmg_inst dmg_dur dmg_chain x_proj x_nonminion area aura_r cdr proj pierce chain orb_bonus minion mn_spd mn_crit tt_dur trig_ch sklv supamp socket weaken',
 防禦:'_red _regen leech rng_dr en_dmg x_taken x_enemyspd over_sh',
 異常:'ignite chill shock bld psn dot ig_dmg dur ps_cap dot_crit shock_up curse_eff',
 收益:'xp shard bossdrop free_rr'};
const LBL={dmg:'傷害加成',x_dmg:'傷害倍率',_red:'護甲減傷',_regen:'每秒回復生命',ignite:'點燃機率',chill:'冰緩機率',shock:'感電機率',bld:'流血機率',psn:'中毒機率',dot_crit:'點燃、中毒、流血暴擊加成',over_sh:'溢出回復轉護盾上限'};
// 遊戲裡有上限的，表上也只寫到上限
const CAP={ignite:100,chill:100,shock:100,bld:100,psn:100,cdr:60,rng_dr:60,en_dmg:40,full_dr:40,aura_dr:40,calm_dr:50,burn_dr:80,mob_cd:60,echo:50,cull:20,dot_crit:100,block:3,boss_stop:8};
// 已經算進總數的、別頁看得到的
const SKIP=/^(_|lum\d|sx_|np_|mu_)|^(hp|hp%|x_hp|aspd|crit|critm|armor|regen|x_regen|meteor)$/;
const DONE=new Set(Object.values(GRP).flatMap(s=>s.split(' ')));
const val=(k,s)=>{const v=s[k]??(k[1]==='_'?1:0);return CAP[k]?Math.min(CAP[k],v):k.startsWith('x_')?+v.toFixed(2):+v.toFixed(Math.abs(v)>=10?1:3)};
function row(k,c,b){
 const v=val(k,c),o=val(k,b),z=k.startsWith('x_')?1:0;if(v===z&&o===z)return'';
 let l=LBL[k],t;
 if(l)t=z?`×${v}${plus(v,o)}`:`${v<0?'−':k==='dmg'?'+':''}${num(Math.abs(v))}%${plus(num(v),num(o))}`;
 else{const s=descStat(k,v,o),i=s.indexOf('：');
  // 有條件的：左邊寫條件、右邊寫效果；其餘左邊寫名稱、右邊寫數字
  if(i>0){l=s.slice(0,i);t=s.slice(i+1)}
  else{const m=s.match(/^(\D*?) ?([+−×]?\d.*)$/);if(!m)return'';[,l,t]=m;if(z)l=l==='受傷'?'受到傷害':l+(l.endsWith('傷害')?'倍率':'')}}
 return`<dt>${l}</dt><dd>${t.replace(/（[^）]*）/g,'<span>$&</span>')}</dd>`}
let open=false;
document.addEventListener('toggle',e=>{if(e.target.classList?.contains('stx'))open=e.target.open},true);
// c 是現在的數值，b 是開局時的；英雄頁兩個一樣，就不會有括號
export function statHtml(c,b=c){
 const tile=(n,v,o,f)=>`<div>${n}<b>${f(v)}</b>${c===b?'':`<span>${f(v)===f(o)?'　':plusF(v,o,f)}</span>`}</div>`,pc=x=>num(x)+'%',r0=x=>+x.toFixed(1);
 const rest=[],cond=[];for(const k in c)if(!SKIP.test(k)&&!DONE.has(k)&&(/\{v\}/.test(ST[k]||'')||k in XN))((ST[k]||XN[k]).includes('：')?cond:rest).push(k);
 const sec=(n,ks)=>{const h=ks.map(k=>row(k,c,b)).join('');return h&&`<h4>${n}</h4><dl${ks===cond?' class="cn"':''}>${h}</dl>`};
 return`<div class="box hinf stb"><h3>能力值</h3><div class="kv k3">${tile('最大生命',c._hp,b._hp,fmt)}${tile('傷害',c._dmg,b._dmg,x=>'×'+num(x))}${tile('技能速度',c.aspd,b.aspd,x=>(x<0?'−':'+')+pc(Math.abs(r0(x))))}${tile('暴擊率',c._crit,b._crit,x=>pc(r0(x)))}${tile('暴擊傷害',c._critm,b._critm,x=>pc(r0(x)))}${tile('護甲',c.armor,b.armor,x=>''+num(r0(x)))}</div>
 <details class="stx" ${open?'open':''}><summary>全部</summary>${Object.entries(GRP).map(([n,s])=>sec(n,s.split(' '))).join('')}${sec('特性',rest)}${sec('條件',cond)}</details></div>`}
const plusF=(v,o,f)=>{const g=x=>f(x).replace(/^[+×]|%$/g,'');return`（${g(o)}${v>o?'＋':'−'}${g(Math.abs(v-o))}）`};
