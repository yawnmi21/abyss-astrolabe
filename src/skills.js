'use strict';
import './state.js';

// ================= 技能 =================
export const SK={
 orb:{ic:"球",nm:"環繞火球",tags:["orbit","fire"],r:"c",base:11,n0:4,rad:90,d:'火球環繞你旋轉，碰到敵人時造成傷害，並擋下遠程怪的攻擊'},
 shot:{ic:'散',nm:'散射',tags:['proj','phys'],r:'c',base:22,cd:0.9,n0:5,d:'朝最近的敵人發射扇形投射物，基本穿透 3。單體傷害高'},
 chain:{ic:'鏈',nm:'連鎖閃電',tags:['chain','light'],r:'c',base:85,cd:1.2,n0:6,d:'閃電擊中最近的敵人，並連鎖到附近的敵人'},
 nova:{ic:'霜',nm:'冰環',tags:['area','cold'],r:'c',base:14,cd:1.8,rad:140,d:'以你為中心爆發冰環，必定冰緩敵人'},
 slash:{ic:'斬',nm:'環斬',tags:['ring','phys'],r:'c',base:8,cd:1.0,rad:95,d:'揮砍身邊一圈的敵人'},
 rain:{ic:'雨',nm:'火雨',tags:['area','fire'],r:'r',base:16,cd:1.6,n0:3,rad:50,d:'火焰落在數名敵人身上，0.5 秒後爆炸'},
 skel:{ic:'骷',nm:'骷髏戰士',tags:['minion','phys'],r:'r',base:10,cd:0.8,n0:4,d:'召喚骷髏追擊敵人，揮砍會波及目標身旁的敵人（40% 傷害）'},
 poison:{ic:'毒',nm:'毒池',tags:['area','chaos'],r:'r',base:18,cd:3,rad:60,dur:4,d:'在敵人身上留下毒池，持續造成傷害'},
 meteor:{ic:'隕',nm:'隕石',tags:['area','fire'],r:'l',base:70,cd:6,rad:110,d:'隕石落在敵人身上，0.8 秒後造成巨大傷害'},
};
export const SU={
 brutal:{nm:'殘暴',r:'c',tags:['phys'],m:{more:1.4},d:'更多 40% 傷害'},
 elem:{nm:'元素集中',r:'c',tags:['fire','cold','light'],m:{more:1.35},d:'更多 35% 傷害'},
 haste:{nm:'速射',r:'c',m:{spd:30},d:'增加 30% 技能速度'},
 wide:{nm:'擴大',r:'c',tags:['area','ring','orbit'],m:{area:40},d:'增加 40% 範圍'},
 conc:{nm:'濃縮',r:'c',tags:['area','ring'],m:{area:-30,more:1.45},d:'減少 30% 範圍；更多 45% 傷害'},
 split:{nm:'分裂',r:'c',tags:['proj'],m:{proj:2,more:0.8},d:'投射物 +2；更少 20% 傷害'},
 pierce:{nm:'穿透',r:'c',tags:['proj'],m:{pierce:2},d:'穿透 +2'},
 chainp:{nm:'連鎖',r:'r',tags:['proj','chain'],m:{chain:2},d:'連鎖 +2'},
 orbs:{nm:'星環',r:'c',tags:['orbit'],m:{orb:2},d:'火球 +2'},
 legion:{nm:'軍團',r:'r',tags:['minion'],m:{minion:3,more:0.75},d:'召喚物 +3；更少 25% 傷害'},
 burst:{nm:'爆裂',r:'r',m:{explode:20},d:'擊殺時，20% 機率爆炸，造成敵人最大生命 10% 的傷害'},
 ignite:{nm:'點燃',r:'c',m:{ign:35},d:'擊中時，35% 機率點燃敵人'},
 chill:{nm:'冰緩',r:'c',m:{chill:40},d:'擊中時，40% 機率冰緩敵人'},
 shock:{nm:'感電',r:'c',m:{shock:30},d:'擊中時，30% 機率使敵人感電，受到的傷害 +20%'},
 crit:{nm:'精準',r:'c',m:{crit:20},d:'暴擊率 +20%'},
 lethal:{nm:'致命',r:'r',m:{critm:75},d:'暴擊傷害 +75%'},
 leech:{nm:'吸血',r:'c',m:{leech:1},d:'造成傷害的 1% 回復為生命'},
 blood:{nm:'血祭',r:'l',m:{more:1.6,hpPen:15},d:'更多 60% 傷害；最大生命 −15%'},
 over:{nm:'過載',r:'l',m:{cd:2,more:2.4},d:'冷卻時間 ×2；更多 140% 傷害'},
 near:{nm:'近身',r:'c',m:{near:1.5},d:'對 130 範圍內的敵人，更多 50% 傷害'},
 snipe:{nm:'狙擊',r:'c',m:{far:1.5},d:'對 260 範圍外的敵人，更多 50% 傷害'},
 exec:{nm:'處決',r:'r',m:{exec:1.8},d:'對生命低於 30% 的敵人，更多 80% 傷害'},
 boss:{nm:'屠王',r:'r',m:{boss:1.6},d:'對精英與首領，更多 60% 傷害'},
 abyss:{nm:'深淵共鳴',r:'l',m:{lmore:8},d:'每通過一層，傷害更多 8%'},
 echo:{nm:'多重施放',r:'l',tags:['area','ring','chain'],m:{cast:1,more:0.7},d:'施放兩次；更少 30% 傷害'},
};
export const SKK=Object.keys(SK),SUK=Object.keys(SU);
export const HE={
 ash:{nm:'餘燼祭司',sig:'orb',sec:2,aff:['fire','orbit'],d:'每擊殺 25 名敵人獲得 1 顆餘燼，每顆讓受到的傷害 −4%。集滿 10 顆時焚身 8 秒：傷害更多 100%，技能速度 +50%。',
  asc:[['餘燼之血',[['emb_need',7]]],['長燃',[['burn_dur',4]]],['火之親和',[['dmg_fire',40]]],['灰燼之環',[['orb_bonus',2]]],['焚身不滅',[['burn_dr',30]]],['烈焰傳導',[['ignite',25],['dot',40]]],['劫火',[['layer_more',5]]],['灰海',[['burn_more',100]]]]},
 twin:{nm:'日蝕雙生',sig:'shot',sec:1,aff:['proj','cold'],d:'每 10 秒切換日相與月相。日相：傷害更多 25%。月相：受到的傷害 −20%。投射物 +1。',
  asc:[['日冕',[['sun_more',15]]],['月影',[['moon_dr',15]]],['雙子投射',[['proj',1]]],['寒月',[['dmg_cold',40],['chill',15]]],['貫日',[['pierce',2]]],['蝕',[['crit',8],['critm',40]]],['永夜輪迴',[['layer_more',5]]],['日月同輝',[['twin_both',1]]]]},
 blood:{nm:'血誓者',sig:'slash',sec:5,aff:['ring','phys'],d:'擊殺時回復 0.3% 最大生命（擊殺回復每秒最多 2%）。生命越低傷害越高，最多更多 60%。',
  asc:[['血債',[['blood_heal',0.2]]],['狂血',[['blood_cap',40]]],['斬裂',[['dmg_ring',40]]],['血甲',[['armor',10]]],['不死之誓',[['cheat_death',1]]],['嗜殺',[['leech',1]]],['血之輪迴',[['layer_more',5]]],['血海',[['blood_spd',40]]]]},
};
export const SEAL_COST={c:600,r:1500,l:4000};
// 局外升級（星核）：每局變強的主要來源。傷害與生命是「更多」乘算，要靠它們才撐得過深層
export const META=[
 {id:'dmg',nm:'星辰之力',d:v=>`傷害更多 ${Math.round((Math.pow(1.1,v)-1)*100)}%（每級 ×1.1）`,max:30,c:l=>Math.round(6+4*Math.pow(l,1.6))},
 {id:'hp',nm:'不朽之軀',d:v=>`最大生命更多 ${Math.round((Math.pow(1.1,v)-1)*100)}%（每級 ×1.1）`,max:30,c:l=>Math.round(6+4*Math.pow(l,1.6))},
 {id:'pts',nm:'星核初啟',d:v=>`開局額外 ${v*2} 個天賦點`,max:5,c:l=>Math.round(12+14*Math.pow(l,1.5))},
 {id:'map',nm:'星圖擴展',d:v=>['只開放第 1～3 環與前 3 個星門','已開放第 4 環與第 4 個星門','已開放第 5 環與第 5 個星門','已開放蟲洞'][v],nx:v=>['開放第 4 環與第 4 個星門（第 5 個技能槽）','開放第 5 環與第 5 個星門（第 6 個技能槽）','開放 16 個蟲洞'][v],max:3,c:l=>[40,150,400][l]},
 {id:'aff',nm:'星辰親和',d:v=>`四種親和各 +${v}`,max:3,c:l=>[60,160,320][l]},
 {id:'xp',nm:'星辰智慧',d:v=>`經驗 +${v*10}%`,max:5,c:l=>Math.round(10+8*Math.pow(l,1.5))},
 {id:'shard',nm:'聚晶',d:v=>`碎片 +${v*10}%`,max:10,c:l=>6+5*l*l},
 {id:'drop',nm:'天恩',d:v=>`首領的技能掉落機率 +${v*5}%`,max:6,c:l=>15+12*l*l},
 {id:'pity',nm:'必然',d:v=>`技能槽空著時，保底掉落只要 ${300-v*30} 秒`,max:4,c:l=>20+20*l*l},
 {id:'depth',nm:'深潛',d:v=>`起始層數上限 +${v}`,max:5,c:l=>25+25*l*l},
 {id:'idle',nm:'星核共振',d:v=>v?`離線時持續累積碎片與星塵，最多 ${v*2} 小時`:'離線時不會累積收益',max:4,c:l=>20+30*l*l},
];
// 星核：每次刷新最深紀錄（第 3 層起）得到一個還沒有的星核，也可以用星塵鑄造
export const forgeCost=n=>40*(n+1);
export const PACT=[['血月','怪物生命 +50%','hp',.5],['獠牙','怪物傷害 +30%','dmg',.3],['疾風','怪物移動速度 +20%','spd',.2]];
export const REF_MAX=5,refCost=l=>400*(l+1);
export const MODS=[['怪物移動速度 +10%','spd',.1],['遠程怪增加','rng',.05],['精英出現頻率 +25%','elite',.25],['怪物生命 +20%','hp',.2],['怪物傷害 +15%','dmg',.15],['自爆怪增加','bomb',.04],['怪物數量 +15%','cnt',.15]];
export const AFX=['疾速','護盾','分裂','再生'];
