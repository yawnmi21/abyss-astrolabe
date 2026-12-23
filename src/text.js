'use strict';
import './state.js';
import { SU } from './skills.js';

// ================= 文字與數值 =================
export const TAGN={orbit:'軌道',proj:'投射物',chain:'連鎖',area:'區域',ring:'近戰環',minion:'召喚',aura:'光環',curse:'詛咒',trig:'觸發',inst:'瞬發',dur:'持續',fire:'火',cold:'冰',light:'雷',phys:'物理',chaos:'混沌'};
export const TAGC={fire:'#ff7a45',cold:'#64d2ff',light:'#ffd60a',phys:'#d1d1d6',chaos:'#bf5af2'};
export const EL=new Set(['fire','cold','light']);
export const RAR={c:'普通',r:'稀有',l:'傳說'};
export const ST={dmg:'傷害 +{v}%',dmg_phys:'物理傷害 +{v}%',dmg_fire:'火焰傷害 +{v}%',dmg_cold:'冰冷傷害 +{v}%',dmg_light:'閃電傷害 +{v}%',dmg_chaos:'混沌傷害 +{v}%',dmg_elem:'元素傷害 +{v}%',dmg_proj:'投射物傷害 +{v}%',dmg_ring:'近戰環傷害 +{v}%',dmg_area:'區域傷害 +{v}%',dmg_orbit:'軌道傷害 +{v}%',dmg_minion:'召喚物傷害 +{v}%',dmg_aura:'光環傷害 +{v}%',dmg_curse:'詛咒傷害 +{v}%',dmg_trig:'觸發技能傷害 +{v}%',dmg_inst:'瞬發技能傷害 +{v}%',dmg_dur:'持續技能傷害 +{v}%',trig_ch:'觸發技能的觸發機率 +{v}%',curse_eff:'詛咒效果 +{v}%',aura_r:'光環範圍 +{v}%',dmg_chain:'連鎖傷害 +{v}%',
 near:'對 130 範圍內的傷害 +{v}%',far:'對 260 範圍外的傷害 +{v}%',aspd:'技能速度 +{v}%',area:'範圍 +{v}%',proj:'投射物 +{v}',pierce:'穿透 +{v}',chain:'連鎖 +{v}',crit:'暴擊率 +{v}%',critm:'暴擊傷害 +{v}%',hp:'最大生命 +{v}','hp%':'最大生命 +{v}%',regen:'每秒回復 {v}% 最大生命',armor:'護甲 +{v}',leech:'吸血 {v}%',xp:'經驗 +{v}%',shard:'碎片 +{v}%',cdr:'冷卻時間 −{v}%',dur:'異常狀態持續時間 +{v}%',ignite:'擊中 {v}% 機率點燃 3 秒',chill:'擊中 {v}% 機率冰緩 2 秒',shock:'擊中 {v}% 機率感電 3 秒',dot:'點燃傷害 +{v}%',explode:'擊殺時 {v}% 機率爆炸',exec:'對生命低於 30% 的敵人傷害 +{v}%',surround:'身邊有 15 名以上敵人時，傷害 +{v}%',growth:'每擊殺 100 名敵人，傷害 +{v}%',late:'開局 10 分鐘後，傷害 +{v}%',weaken:'敵人受到的傷害 +{v}%',minion:'召喚物 +{v}',onkill_heal:'擊殺時，回復 {v}% 最大生命',bossdrop:'首領多一張寶石的機率 +{v}%',socket:'所有主技能的輔助孔 +{v}',
 layer_inc:'每通過一層，傷害 +{v}%',tide_more:'深淵潮期間，傷害更多 {v}%',calm_dr:'深淵潮以外，受到的傷害 −{v}%',
 cv_pf:'火焰傷害加成也套用到物理',cv_spd:'技能速度加成的一半加到傷害',cv_fc:'火焰與冰冷的傷害加成互通',cv_ec:'混沌傷害加成也套用到元素',cv_mn:'近戰環、投射物、區域加成也套用到召喚物',cv_armor:'每 5 點護甲，傷害 +1%',cv_cdr:'每 1% 冷卻縮減，傷害 +2%',cv_shard:'碎片加成加到暴擊傷害',
 mu_orb:'質變：離心軌道',mu_fireaura:'質變：烈焰之心',mu_weak:'質變：虛脫',mu_counter:'質變：荊棘反彈',mu_shot:'質變：回力鏢',mu_chain:'質變：分岔閃電',mu_nova:'質變：冰棘',mu_slash:'質變：雙月斬',mu_rain:'質變：火毯',mu_skel:'質變：骨爆',mu_poison:'質變：瘟疫蔓延',mu_meteor:'質變：流星群',layer_more:'每通過一層，傷害更多 {v}%',layer_hp:'每通過一層，最大生命更多 {v}%',
 emb_need:'焚身所需擊殺數 −{v}',burn_dur:'焚身持續時間 +{v} 秒',orb_bonus:'環繞火球 +{v}',burn_dr:'焚身期間，受到的傷害 −{v}%',burn_more:'焚身的傷害加成 +{v}%',sun_more:'日相的傷害加成 +{v}%',moon_dr:'月相受到的傷害額外 −{v}%',twin_both:'日相與月相同時生效，效果各 60%',blood_heal:'擊殺時回復的生命 +{v}% 最大生命',blood_cap:'血誓上限 +{v} 層',cheat_death:'致命傷時回復 50% 生命（每局一次）',blood_spd:'血誓 80 層以上時，技能速度 +{v}%',
 lum0:'烈之星輝 +{v}（每點傷害 +1%）',lum1:'疾之星輝 +{v}（每點技能速度 +0.6%）',lum2:'元之星輝 +{v}（每點範圍 +0.8%）',lum3:'冥之星輝 +{v}（每點最大生命 +1%）',sklv:'所有主技能 +{v} 級',meteor:'流星：每局隨機獲得 {v} 種效果',
 ks_blades:'千刃',ks_onearrow:'萬箭歸宗',ks_tri:'三相共鳴',ks_venom:'萬毒歸一',ks_throne:'骸骨王座',ks_thorn:'荊棘之軀',ks_stop:'時停',ks_dice:'天命之骰',ksa0:'無間斬',ksa1:'回聲之矢',ksa2:'元素坍縮',ksa3:'蝕命',ksa4:'靈魂收割',ksa5:'血肉堡壘',ksa6:'時之裂隙',ksa7:'孤注'};
// D3b：標籤星座、輔助強化、精通第 5 選項
for(const t in TAGN){ST['tlv_'+t]=`${TAGN[t]}技能 +{v} 級`;ST['tsk_'+t]=`${TAGN[t]}技能的輔助孔 +{v}`}
for(const id in SU){ST['sx_'+id]=`「${SU[id].nm}」輔助的效果 +{v}%`;ST['np_'+id]=`「${SU[id].nm}」輔助的負面效果減半`}
Object.assign(ST,{supamp:'輔助技能的效果 +{v}%',nr_wide:'「近身」的判定範圍從 130 擴大到 200',pierce_ramp:'投射物每穿透一次，傷害更多 {v}%',chill_shatter:'冰緩中的敵人受到的傷害 +{v}%',shock_up:'感電的增傷 +{v}%',burst_chain:'爆炸擊殺的敵人也能再引爆'});
export const XN={x_dmg:'傷害',x_near:'對 130 範圍內敵人的傷害',x_far:'對 260 範圍外敵人的傷害',x_proj:'投射物傷害',x_elem:'元素傷害',x_phys:'物理傷害',x_nonminion:'非召喚技能的傷害',x_enemyspd:'敵人的移動速度',x_taken:'受到的傷害',x_regen:'生命回復速度',x_hp:'最大生命'};
export function descStat(k,v){if(k==='x_regen'&&v===0)return'無法自然回復生命';if(k.startsWith('x_'))return`${XN[k]} ×${+v.toFixed(2)}`;let s=(ST[k]||k).replace('{v}',Math.abs(v));if(v<0)s=s.replace('+','−');return s.replace(/更多 ([\d.]+)%/,(_,n)=>' ×'+ +(1+n/100).toFixed(3))}
