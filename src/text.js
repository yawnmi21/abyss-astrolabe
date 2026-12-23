'use strict';
import './state.js';
import { SU } from './skills.js';

// ================= 文字與數值 =================
export const TAGN={orbit:'軌道',proj:'投射物',chain:'連鎖',area:'區域',ring:'近戰環',minion:'召喚',aura:'光環',curse:'詛咒',trig:'觸發',inst:'瞬發',dur:'持續',fire:'火',cold:'冰',light:'雷',phys:'物理',chaos:'混沌'};
export const TAGC={fire:'#ff7a45',cold:'#64d2ff',light:'#ffd60a',phys:'#d1d1d6',chaos:'#bf5af2'};
export const EL=new Set(['fire','cold','light']);
export const RAR={c:'普通',r:'稀有',l:'傳說'};
export const ST={dmg:'傷害 +{v}%',dmg_phys:'物理傷害 +{v}%',dmg_fire:'火焰傷害 +{v}%',dmg_cold:'冰冷傷害 +{v}%',dmg_light:'閃電傷害 +{v}%',dmg_chaos:'混沌傷害 +{v}%',dmg_elem:'元素傷害 +{v}%',dmg_proj:'投射物傷害 +{v}%',dmg_ring:'近戰環傷害 +{v}%',dmg_area:'區域傷害 +{v}%',dmg_orbit:'軌道傷害 +{v}%',dmg_minion:'召喚物傷害 +{v}%',dmg_aura:'光環傷害 +{v}%',dmg_curse:'詛咒傷害 +{v}%',dmg_trig:'觸發技能傷害 +{v}%',dmg_inst:'瞬發技能傷害 +{v}%',dmg_dur:'持續技能傷害 +{v}%',trig_ch:'觸發技能的觸發機率 +{v}%',curse_eff:'詛咒效果 +{v}%',aura_r:'光環範圍 +{v}%',dmg_chain:'連鎖傷害 +{v}%',
 near:'對 130 範圍內的傷害 +{v}%',far:'對 260 範圍外的傷害 +{v}%',aspd:'技能速度 +{v}%',area:'範圍 +{v}%',proj:'投射物 +{v}',pierce:'穿透 +{v}',chain:'連鎖 +{v}',crit:'暴擊率 +{v}%',critm:'暴擊傷害 +{v}%',hp:'最大生命 +{v}','hp%':'最大生命 +{v}%',regen:'每秒回復 {v}% 最大生命',armor:'護甲 +{v}',leech:'吸血 {v}%',xp:'經驗 +{v}%',shard:'碎片 +{v}%',cdr:'冷卻時間 −{v}%',dur:'異常狀態持續時間 +{v}%',ignite:'擊中 {v}% 機率點燃 3 秒',chill:'擊中 {v}% 機率冰緩 2 秒',shock:'擊中 {v}% 機率感電 3 秒',dot:'點燃、中毒、流血的傷害 +{v}%',explode:'擊殺時 {v}% 機率爆炸',exec:'對生命低於 30% 的敵人傷害 +{v}%',surround:'身邊有 15 名以上敵人時，傷害 +{v}%',growth:'每擊殺 100 名敵人，傷害 +{v}%',late:'開局 10 分鐘後，傷害 +{v}%',weaken:'敵人受到的傷害 +{v}%',minion:'召喚物 +{v}',onkill_heal:'擊殺時，回復 {v}% 最大生命',bossdrop:'首領多一張寶石的機率 +{v}%',socket:'所有主技能的輔助孔 +{v}',
 layer_inc:'每通過一層，傷害 +{v}%',tide_more:'深淵潮期間，傷害更多 {v}%',calm_dr:'深淵潮以外，受到的傷害 −{v}%',
 cv_pf:'火焰傷害加成也套用到物理',cv_spd:'技能速度加成的一半加到傷害',cv_fc:'火焰與冰冷的傷害加成互通',cv_ec:'混沌傷害加成也套用到元素',cv_mn:'近戰環、投射物、區域加成也套用到召喚物',cv_armor:'每 5 點護甲，傷害 +1%',cv_cdr:'每 1% 冷卻縮減，傷害 +2%',cv_shard:'碎片加成加到暴擊傷害',
 mu_orb:'質變：離心軌道',mu_fireaura:'質變：烈焰之心',mu_weak:'質變：虛脫',mu_counter:'質變：荊棘反彈',mu_shot:'質變：回力鏢',mu_chain:'質變：分岔閃電',mu_nova:'質變：冰棘',mu_slash:'質變：雙月斬',mu_rain:'質變：火毯',mu_skel:'質變：骨爆',mu_poison:'質變：瘟疫蔓延',mu_meteor:'質變：流星群',layer_more:'每通過一層，傷害更多 {v}%',layer_hp:'每通過一層，最大生命更多 {v}%',
 emb_need:'焚身所需擊殺數 −{v}',burn_dur:'焚身持續時間 +{v} 秒',orb_bonus:'軌道物 +{v}',burn_dr:'焚身期間，受到的傷害 −{v}%',burn_more:'焚身的傷害加成 +{v}%',sun_more:'日相的傷害加成 +{v}%',moon_dr:'月相受到的傷害額外 −{v}%',twin_both:'日相與月相同時生效，效果各 90%',blood_heal:'擊殺時回復的生命 +{v}% 最大生命',blood_cap:'血誓上限 +{v} 層',cheat_death:'致命傷時回復 50% 生命（每局一次）',blood_spd:'血誓 80 層以上時，技能速度 +{v}%',
 lum0:'烈之星輝 +{v}（每點傷害 +1%）',lum1:'疾之星輝 +{v}（每點技能速度 +0.6%）',lum2:'元之星輝 +{v}（每點範圍 +0.8%）',lum3:'冥之星輝 +{v}（每點最大生命 +1%）',sklv:'所有主技能 +{v} 級',meteor:'流星：每局隨機獲得 {v} 種效果',
 ks_blades:'千刃',ks_onearrow:'萬箭歸宗',ks_tri:'三相共鳴',ks_venom:'萬毒歸一',ks_throne:'骸骨王座',ks_thorn:'荊棘之軀',ks_stop:'時停',ks_dice:'天命之骰',ksa0:'無間斬',ksa1:'回聲之矢',ksa2:'元素坍縮',ksa3:'蝕命',ksa4:'靈魂收割',ksa5:'血肉堡壘',ksa6:'時之裂隙',ksa7:'孤注'};
// D3b：標籤星座、輔助強化、精通第 5 選項
for(const t in TAGN){ST['tlv_'+t]=`${TAGN[t]}技能 +{v} 級`;ST['tsk_'+t]=`${TAGN[t]}技能的輔助孔 +{v}`}
for(const id in SU){ST['sx_'+id]=`「${SU[id].nm}」輔助的效果 +{v}%`;ST['np_'+id]=`「${SU[id].nm}」輔助的負面效果減半`}
// 天賦的機制（效果在 game.js）
Object.assign(ST,{
 bld:'擊中 {v}% 機率造成流血',bld_ring:'近戰環擊中 {v}% 機率造成流血',psn:'擊中 {v}% 機率造成中毒',ig_ps:'點燃敵人時，{v}% 機率同時中毒',
 vs_ig:'對點燃的敵人傷害 +{v}%',vs_ps:'對中毒的敵人傷害 +{v}%',vs_bd:'對流血的敵人傷害 +{v}%',vs_boss:'對精英與首領的傷害 +{v}%',fresh:'對生命全滿的敵人傷害 +{v}%',meltdmg:'對同時點燃與冰緩的敵人傷害 +{v}%',cu_dmg:'敵人每中一種詛咒，受到的傷害 +{v}%',gr_vul:'站在地面效果上的敵人，受到的傷害 +{v}%',
 cull:'非首領的敵人生命低於 {v}% 時直接斃命',lowdmg:'失去的生命越多傷害越高，最多 +{v}%',ring4:'近戰環每第 4 次施放，範圍 +{v}%',hitramp:'每命中同一個敵人一次，對牠的傷害 +{v}%，最多 10 次',el_spd:'精英或首領在場時，技能速度 +{v}%',mob_cd:'一次命中 5 名以上敵人時，該次冷卻 −{v}%',elk_cd:'擊殺精英時，所有技能冷卻 −{v} 秒',
 rng_dr:'受到的遠程傷害 −{v}%（最多 60%）',far_crit:'對 260 範圍外的敵人，暴擊率 +{v}%',calm3:'3 秒沒受傷時，傷害 +{v}%',kill_shot:'擊殺時 {v}% 機率向四周射出 3 支箭',projdmg:'每有 1 個額外投射物，傷害 +{v}%',
 eltype:'主技能每多一種屬性，傷害 +{v}%',ig_spread:'點燃的敵人死亡時，{v}% 機率把點燃傳給附近 3 名敵人',ch_blast:'冰緩的敵人死亡時，{v}% 機率爆炸',sh_arc:'擊中感電的敵人時，{v}% 機率跳電到旁邊的敵人（50% 傷害）',ig_ramp:'點燃每持續 1 秒，點燃傷害 +{v}%，最多 10 秒',
 en_dmg:'敵人造成的傷害 −{v}%（最多 40%）',ps_cap:'中毒上限 +{v} 層',ps_slow:'每層中毒讓敵人移動速度 −{v}%（最多 40%）',ps_spread:'中毒的敵人死亡時，{v}% 機率把毒傳給附近 3 名敵人',cu_heal:'受詛咒的敵人死亡時，回復 {v}% 最大生命',dot_low:'對生命低於一半的敵人，點燃、中毒、流血的傷害 +{v}%',dot_crit:'點燃、中毒、流血享有 {v}% 的暴擊加成',
 mn_heal:'召喚物擊殺時，回復 {v}% 最大生命',mn_spd:'召喚技能的速度 +{v}%',mn_dr:'每有 1 個召喚物，受到的傷害 −{v}%（最多 20%）',mn_bld:'召喚物擊中 {v}% 機率造成流血',mn_psn:'召喚物擊中 {v}% 機率造成中毒',mn_boss:'召喚物對精英與首領的傷害 +{v}%',mn_self:'每有 1 個召喚物，傷害 +{v}%（最多算 12 個）',tt_dur:'圖騰、砲塔、弩砲、蛛巢的持續時間 +{v}%',mn_crit:'召喚物的暴擊率 +{v}%',mn_burst:'召喚物擊中時，{v}% 機率在目標處爆炸',mn_grow:'每擊殺 200 名敵人，召喚物 +1（本局最多 +{v}）',
 full_dr:'生命高於 80% 時，受到的傷害 −{v}%（最多 40%）',hp_dmg:'每 100 點最大生命，傷害 +{v}%（最多算 3000 點）',sur_arm:'身邊每有 1 名敵人，護甲 +{v}（最多算 25 名）',reflect:'受傷時反震周圍敵人，每點護甲造成本命技能 {v}% 的傷害',aura_dr:'裝備光環技能時，受到的傷害 −{v}%（最多 40%）',block:'每 10 秒獲得 {v} 秒護盾，期間不受傷（最多 3 秒）',
 arm_dmg:'每 5 點護甲，傷害 +{v}%',cast_ramp:'同一個技能每施放 10 次，傷害 +{v}%，最多 20 次',cd_pulse:'每 8 秒，所有技能冷卻 −{v} 秒',echo:'施放後 {v}% 機率不進入冷卻（最多 50%）',bell:'首領在場每過 1 秒，傷害 +{v}%，最多 30 秒',boss_stop:'首領登場時，所有敵人停住 {v} 秒（最多 8 秒）',free_rr:'每局免費重抽 +{v} 次',
 gamble:'每次擊中的傷害隨機 −20%～+{v}%',trig_cd:'觸發技能發動時，其他技能冷卻 −{v} 秒',pity:'每次沒暴擊，暴擊率 +{v}%，暴擊後歸零',kill_xs:'擊殺時 {v}% 機率掉落 1 星屑',dice_tag:'每層隨機選一個主技能，它的傷害 +{v}%',tri_crit:'暴擊時，{v}% 機率傷害再 ×2',crit_exp:'暴擊擊殺的敵人，{v}% 機率爆炸'});
// 標籤共鳴 7 顆（說明在 reso.js）
Object.assign(ST,{re_frz:'凝霜',re_psx:'蝕骨',re_bld:'裂岩',re_fork:'流矢',re_wave:'漣漪'});
// 本命星域
Object.assign(ST,{emb_cap:'餘燼上限 +{v}，焚身持續時間 +{v} 秒',emb_boss:'首領在場時，每 10 秒獲得 {v} 顆餘燼',emb_dmg:'每顆餘燼：火焰傷害 +{v}%',burn_kill:'焚身中擊殺，焚身延長 {v} 秒，每次最多 4 秒',burn_blast:'焚身開始時引爆四周，造成火球 {v} 倍傷害',emb_keep:'焚身結束時，保留 {v} 顆餘燼',ig_dmg:'點燃傷害 +{v}%',ig_ground:'點燃的敵人死亡時，{v}% 機率留下火焰',
 sun_proj:'日相投射物 +{v}',sun_crit:'日相暴擊率 +{v}%',sun_ramp:'日相中每次擊殺，傷害 +{v}%，最多 60 次，輪替時歸零',moon_chill:'月相擊中 {v}% 機率冰緩 2 秒',moon_regen:'月相每秒回復 {v}% 最大生命',moon_store:'輪替時釋放月相擋下的傷害，最多為散射 {v} 倍傷害',ph_len:'日月輪替縮短 {v} 秒',ph_cd:'輪替時，所有技能冷卻 −{v} 秒',ph_both:'輪替後 {v} 秒，日相與月相同時生效',ph_ramp:'每次輪替，傷害 +{v}%，最多 10 次',
 vow_keep:'血誓每秒少消退 {v} 層',vow_boss:'首領在場時，每秒獲得 {v} 層血誓',low_max:'背水的傷害上限 +{v}%',vow_pay:'施放技能時消耗 1% 生命（每 0.5 秒最多一次），傷害更多 {v}%',low_leech:'生命低於一半時，吸血與擊殺回復 +{v}%',last_stand:'生命低於 30% 時無敵 {v} 秒，每 20 秒一次',over_sh:'溢出的回復變成護盾，最多 {v}% 最大生命',vow_hp:'每 10 層血誓，最大生命 +{v}%，最多算 20 次',
 f_pass:'傳火',f_ash:'灰海',f_ever:'長明',f_sun:'永晝',f_moon:'永夜',f_sea:'血海',f_low:'無歸',f_oath:'不死之誓'});
Object.assign(ST,{supamp:'輔助技能的效果 +{v}%',nr_wide:'「近身」的判定範圍從 130 擴大到 200',pierce_ramp:'投射物每穿透一次，傷害更多 {v}%',chill_shatter:'冰緩中的敵人受到的傷害 +{v}%',shock_up:'感電的增傷 +{v}%',burst_chain:'爆炸擊殺的敵人也能再引爆'});
export const XN={x_dmg:'傷害',x_near:'對 130 範圍內敵人的傷害',x_far:'對 260 範圍外敵人的傷害',x_proj:'投射物傷害',x_elem:'元素傷害',x_phys:'物理傷害',x_nonminion:'非召喚技能的傷害',x_enemyspd:'敵人的移動速度',x_taken:'受到的傷害',x_regen:'生命回復速度',x_hp:'最大生命'};
export function descStat(k,v){if(k==='x_regen'&&v===0)return'無法自然回復生命';if(k.startsWith('x_'))return`${XN[k]} ×${+v.toFixed(2)}`;let s=(ST[k]||k).replace('{v}',Math.abs(v));if(v<0)s=s.replace('+','−');return s.replace(/更多 ([\d.]+)%/,(_,n)=>' ×'+ +(1+n/100).toFixed(3))}
