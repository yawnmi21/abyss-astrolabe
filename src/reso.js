'use strict';
import { SK, supTags } from './skills.js';
// ================= 標籤共鳴與輔助升星 =================
// 盤面上同標籤的寶石（主技能＋輔助）達 3／5／7 顆時生效。st 直接加進數值；el／fm 是 5 顆時 ×1.2 的對象
export const RESO=[
 {id:'fire',nm:'燎原',tags:['fire'],c:'#ff7a45',st:[[['ignite',15]],[],[['ig_spread',100]]],d:['點燃機率 +15%','火焰傷害 ×1.2','點燃的敵人死亡時：傳給 3 名敵人']},
 {id:'cold',nm:'凝霜',tags:['cold'],c:'#64d2ff',st:[[['chill',15]],[],[['re_frz',1]]],d:['冰緩機率 +15%','冰冷傷害 ×1.2','第一次冰緩：凍住 1 秒']},
 {id:'light',nm:'驚雷',tags:['light'],c:'#ffd60a',st:[[['shock',15]],[],[['sh_arc',40]]],d:['感電機率 +15%','閃電傷害 ×1.2','擊中感電的敵人時：40% 機率跳電']},
 {id:'chaos',nm:'蝕骨',tags:['chaos'],c:'#bf5af2',st:[[['ps_cap',2],['psn',10]],[],[['re_psx',1]]],d:['中毒機率 +10%・中毒上限 +2 層','混沌傷害 ×1.2','中毒的敵人死亡時：爆炸']},
 {id:'phys',nm:'裂傷',tags:['phys'],c:'#d1d1d6',st:[[['bld',15]],[],[['re_bld',1]]],d:['流血機率 +15%','物理傷害 ×1.2','流血最多疊 5 層']},
 {id:'proj',nm:'流矢',tags:['proj'],c:'#ffb340',st:[[['pierce',1]],[['proj',1]],[['re_fork',1]]],d:['穿透 +1','投射物 +1','投射物命中後分裂']},
 {id:'minion',nm:'群骸',tags:['minion'],c:'#6cf2a0',st:[[['dmg_minion',20]],[['minion',1]],[['mn_burst',25]]],d:['召喚物傷害 +20%','召喚物 +1','召喚物擊中時：25% 機率爆炸']},
 {id:'area',nm:'漣漪',tags:['area','ring'],c:'#ff8fa3',st:[[['area',15]],[],[['re_wave',1]]],d:['範圍 +15%','區域與近戰環傷害 ×1.2','爆炸與揮砍多一道餘波']},
];
export const RT=[3,5,7];
// 輔助看篩選分類：附火、點燃這類沒有技能標籤的也算
export const hits=(r,id)=>{const t=SK[id]?SK[id].tags:supTags(id);return r.tags.some(x=>t.includes(x))};
// 每種共鳴目前幾顆；多算 extra 這顆（選卡時預覽用）
export const topOf=n=>n.indexOf(Math.max(...n));
// 提燈人「拾星」：顆數最多的多算；「獨明」只留最多的那種
export function resoN(slots,extra){const n=cnt(slots,extra);if(S.hero!=='lamp'||!(G&&G.tr>1))return n;const i=topOf(n);if(n[i])n[i]+=1+(P.lamp_top||0);return P.f_only?n.map((x,j)=>j===i?x:0):n}
const cnt=(slots,extra)=>RESO.map(r=>slots.reduce((n,s)=>n+hits(r,s.id)+s.sup.filter(u=>hits(r,u)).length,0)+(extra&&hits(r,extra)?1:0));
export const resoLv=n=>RT.filter(t=>n>=t).length;
// 輔助升星：同一格拿到 2 顆升 2 星、4 顆升 3 星
export const COPY=4,STARF=[0,1,1.5,2];
export const copies=(s,u)=>(s.cp&&s.cp[u])||1;
export const starOf=(s,u)=>{const n=copies(s,u);return n>=COPY?3:n>=2?2:1};
