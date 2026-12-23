'use strict';
import './state.js';
import { SU } from './skills.js';

// ================= 文字與數值 =================
export const TAGN={orbit:'軌道',proj:'投射物',chain:'連鎖',area:'區域',ring:'近戰環',minion:'召喚',aura:'光環',curse:'詛咒',trig:'觸發',inst:'瞬發',dur:'持續',fire:'火',cold:'冰',light:'雷',phys:'物理',chaos:'混沌'};
export const TAGC={fire:'#ff7a45',cold:'#64d2ff',light:'#ffd60a',phys:'#d1d1d6',chaos:'#bf5af2'};
export const EL=new Set(['fire','cold','light']);
export const RAR={c:'普通',r:'稀有',l:'傳說'};
export const ST={dmg:'傷害 +{v}%',dmg_phys:'物理傷害 +{v}%',dmg_fire:'火焰傷害 +{v}%',dmg_cold:'冰冷傷害 +{v}%',dmg_light:'閃電傷害 +{v}%',dmg_chaos:'混沌傷害 +{v}%',dmg_elem:'元素傷害 +{v}%',dmg_proj:'投射物傷害 +{v}%',dmg_ring:'近戰環傷害 +{v}%',dmg_area:'區域傷害 +{v}%',dmg_orbit:'軌道傷害 +{v}%',dmg_minion:'召喚物傷害 +{v}%',dmg_aura:'光環傷害 +{v}%',dmg_curse:'詛咒傷害 +{v}%',dmg_trig:'觸發技能傷害 +{v}%',dmg_inst:'瞬發技能傷害 +{v}%',dmg_dur:'持續技能傷害 +{v}%',trig_ch:'觸發技能的觸發機率 +{v}%',curse_eff:'詛咒效果 +{v}%',aura_r:'光環範圍 +{v}%',dmg_chain:'連鎖傷害 +{v}%',
 near:'近處敵人：傷害 +{v}%',far:'遠處敵人：傷害 +{v}%',aspd:'技能速度 +{v}%',area:'範圍 +{v}%',proj:'投射物 +{v}',pierce:'穿透 +{v}',chain:'連鎖 +{v}',crit:'暴擊率 +{v}%',critm:'暴擊傷害 +{v}%',hp:'最大生命 +{v}','hp%':'最大生命 +{v}%',regen:'每秒回復 {v}% 生命',armor:'護甲 +{v}',leech:'吸血 {v}%',xp:'經驗 +{v}%',shard:'碎片 +{v}%',cdr:'冷卻時間 −{v}%',dur:'異常狀態持續時間 +{v}%',ignite:'擊中時：{v}% 機率點燃',chill:'擊中時：{v}% 機率冰緩',shock:'擊中時：{v}% 機率感電',dot:'點燃、中毒、流血傷害 +{v}%',explode:'擊殺時：{v}% 機率爆炸',exec:'生命低於 30% 的敵人：傷害 +{v}%',surround:'身邊 15 名以上敵人：傷害 +{v}%',growth:'每擊殺 100 名敵人：傷害 +{v}%',late:'開局 10 分鐘後：傷害 +{v}%',weaken:'敵人受傷 +{v}%',minion:'召喚物 +{v}',onkill_heal:'擊殺時：回復 {v}% 生命',bossdrop:'首領多一張寶石的機率 +{v}%',socket:'所有輔助孔 +{v}',
 layer_inc:'每過一層：傷害 +{v}%',tide_more:'深淵潮中：傷害更多 {v}%',calm_dr:'深淵潮外：減傷 {v}%',
 cv_pf:'火焰傷害加成也算進物理',cv_spd:'技能速度加成的一半算進傷害',cv_fc:'火焰與冰冷傷害加成互通',cv_ec:'混沌傷害加成也算進元素',cv_mn:'近戰環、投射物、區域加成也算進召喚物',cv_armor:'每 5 點護甲：傷害 +1%',cv_cdr:'每 1% 冷卻縮減：傷害 +2%',cv_shard:'碎片加成算進暴擊傷害',
 mu_orb:'質變：離心軌道',mu_fireaura:'質變：烈焰之心',mu_weak:'質變：虛脫',mu_counter:'質變：荊棘反彈',mu_shot:'質變：回力鏢',mu_chain:'質變：分岔閃電',mu_nova:'質變：冰棘',mu_slash:'質變：雙月斬',mu_rain:'質變：火毯',mu_skel:'質變：骨爆',mu_poison:'質變：瘟疫蔓延',mu_meteor:'質變：流星群',layer_more:'每過一層：傷害更多 {v}%',layer_hp:'每過一層：最大生命更多 {v}%',
 emb_need:'焚身所需擊殺數 −{v}',burn_dur:'焚身時間 +{v} 秒',orb_bonus:'軌道物 +{v}',burn_dr:'焚身中：減傷 {v}%',burn_more:'焚身傷害加成 +{v}%',sun_more:'日相傷害加成 +{v}%',moon_dr:'月相減傷 +{v}%',twin_both:'日月相並存・效果各 90%',blood_heal:'擊殺時：多回復 {v}% 生命',blood_cap:'血誓上限 +{v} 層',cheat_death:'致命傷時：回復 50% 生命・每局一次',blood_spd:'血誓 80 層以上：技能速度 +{v}%',
 lum0:'烈之星輝 +{v}・每點傷害 +1%',lum1:'疾之星輝 +{v}・每點技能速度 +0.6%',lum2:'元之星輝 +{v}・每點範圍 +0.8%',lum3:'冥之星輝 +{v}・每點最大生命 +1%',sklv:'所有主技能 +{v} 級',meteor:'流星：每局隨機得 {v} 種效果',
 ks_blades:'千刃',ks_onearrow:'萬箭歸宗',ks_tri:'三相共鳴',ks_venom:'萬毒歸一',ks_throne:'骸骨王座',ks_thorn:'荊棘之軀',ks_stop:'時停',ks_dice:'天命之骰',ksa0:'無間斬',ksa1:'回聲之矢',ksa2:'元素坍縮',ksa3:'蝕命',ksa4:'靈魂收割',ksa5:'血肉堡壘',ksa6:'時之裂隙',ksa7:'孤注'};
// D3b：標籤星座、輔助強化、精通第 5 選項
for(const t in TAGN){ST['tlv_'+t]=`${TAGN[t]}技能 +{v} 級`;ST['tsk_'+t]=`${TAGN[t]}技能輔助孔 +{v}`}
for(const id in SU){ST['sx_'+id]=`「${SU[id].nm}」效果 +{v}%`;ST['np_'+id]=`「${SU[id].nm}」代價減半`}
// 天賦的機制（效果在 game.js）
Object.assign(ST,{
 bld:'擊中時：{v}% 機率流血',bld_ring:'近戰環擊中時：{v}% 機率流血',psn:'擊中時：{v}% 機率中毒',ig_ps:'點燃敵人時：{v}% 機率中毒',
 vs_ig:'點燃的敵人：傷害 +{v}%',vs_ps:'中毒的敵人：傷害 +{v}%',vs_bd:'流血的敵人：傷害 +{v}%',vs_boss:'精英與首領：傷害 +{v}%',fresh:'滿血的敵人：傷害 +{v}%',meltdmg:'點燃且冰緩的敵人：傷害 +{v}%',cu_dmg:'敵人每中一種詛咒：敵人受傷 +{v}%',gr_vul:'站在地面效果上的敵人：敵人受傷 +{v}%',
 cull:'擊中時：斬殺生命低於 {v}% 的敵人・首領除外',lowdmg:'失去的生命越多：傷害最多 +{v}%',ring4:'近戰環每第 4 次施放：範圍 +{v}%',hitramp:'每命中同一名敵人一次：對牠傷害 +{v}%',el_spd:'精英或首領在場：技能速度 +{v}%',mob_cd:'一次命中 5 名以上敵人：該次冷卻 −{v}%',elk_cd:'擊殺精英時：所有冷卻 −{v} 秒',
 rng_dr:'遠程減傷 {v}%',far_crit:'遠處敵人：暴擊率 +{v}%',calm3:'3 秒沒受擊：傷害 +{v}%',kill_shot:'擊殺時：{v}% 機率向四周射出 3 支箭',projdmg:'每多 1 個投射物：傷害 +{v}%',
 eltype:'主技能每多一種屬性：傷害 +{v}%',ig_spread:'點燃的敵人死亡時：{v}% 機率傳給 3 名敵人',ch_blast:'冰緩的敵人死亡時：{v}% 機率爆炸',sh_arc:'擊中感電的敵人時：{v}% 機率跳電',ig_ramp:'點燃每持續 1 秒：點燃傷害 +{v}%',
 en_dmg:'敵人傷害 −{v}%',ps_cap:'中毒上限 +{v} 層',ps_slow:'每層中毒：敵人移動速度 −{v}%',ps_spread:'中毒的敵人死亡時：{v}% 機率傳給 3 名敵人',cu_heal:'受詛咒的敵人死亡時：回復 {v}% 生命',dot_low:'生命低於一半的敵人：點燃、中毒、流血傷害 +{v}%',dot_crit:'點燃、中毒、流血享有 {v}% 暴擊加成',
 mn_heal:'召喚物擊殺時：回復 {v}% 生命',mn_spd:'召喚技能速度 +{v}%',mn_dr:'每個召喚物：減傷 {v}%',mn_bld:'召喚物擊中時：{v}% 機率流血',mn_psn:'召喚物擊中時：{v}% 機率中毒',mn_boss:'精英與首領：召喚物傷害 +{v}%',mn_self:'每個召喚物：傷害 +{v}%',tt_dur:'圖騰、砲塔、弩砲、蛛巢時間 +{v}%',mn_crit:'召喚物暴擊率 +{v}%',mn_burst:'召喚物擊中時：{v}% 機率爆炸',mn_grow:'每擊殺 200 名敵人：召喚物 +1・本局最多 +{v}',
 full_dr:'生命高於 80%：減傷 {v}%',hp_dmg:'每 100 點最大生命：傷害 +{v}%',sur_arm:'身邊每名敵人：護甲 +{v}',reflect:'受擊時：反震四周・每點護甲 {v}% 本命技能傷害',aura_dr:'裝備光環技能：減傷 {v}%',block:'每 10 秒：護盾 {v} 秒・期間不受傷',
 arm_dmg:'每 5 點護甲：傷害 +{v}%',cast_ramp:'同一技能每施放 10 次：傷害 +{v}%',cd_pulse:'每 8 秒：所有冷卻 −{v} 秒',echo:'施放後：{v}% 機率不進冷卻',bell:'首領在場每過 1 秒：傷害 +{v}%',boss_stop:'首領登場時：敵人停住 {v} 秒',free_rr:'每局免費重抽 +{v} 次',
 gamble:'每次擊中：傷害隨機 −20%～+{v}%',trig_cd:'觸發技能發動時：其他技能冷卻 −{v} 秒',pity:'每次沒暴擊：暴擊率 +{v}%・暴擊後歸零',kill_xs:'擊殺時：{v}% 機率掉落 1 星屑',dice_tag:'每層隨機一個主技能：傷害 +{v}%',tri_crit:'暴擊時：{v}% 機率傷害 ×2',crit_exp:'暴擊擊殺時：{v}% 機率爆炸'});
// 標籤共鳴 7 顆（說明在 reso.js）
Object.assign(ST,{re_frz:'凝霜',re_psx:'蝕骨',re_bld:'裂岩',re_fork:'流矢',re_wave:'漣漪'});
// 本命星域
Object.assign(ST,{emb_cap:'餘燼上限 +{v}・焚身時間 +{v} 秒',emb_boss:'首領在場：每 10 秒得 {v} 顆餘燼',emb_dmg:'每顆餘燼：火焰傷害 +{v}%',burn_kill:'焚身中擊殺：焚身延長 {v} 秒',burn_blast:'焚身開始時：引爆四周・火球 {v} 倍傷害',emb_keep:'焚身結束時：保留 {v} 顆餘燼',ig_dmg:'點燃傷害 +{v}%',ig_ground:'點燃的敵人死亡時：{v}% 機率留下火焰',
 sun_proj:'日相投射物 +{v}',sun_crit:'日相暴擊率 +{v}%',sun_ramp:'日相中擊殺：傷害 +{v}%・輪替時歸零',moon_chill:'月相擊中時：{v}% 機率冰緩',moon_regen:'月相中：每秒回復 {v}% 生命',moon_store:'輪替時：釋放月相擋下的傷害・最多散射 {v} 倍',ph_len:'日月輪替縮短 {v} 秒',ph_cd:'輪替時：所有冷卻 −{v} 秒',ph_both:'輪替後 {v} 秒：日月相並存',ph_ramp:'每次輪替：傷害 +{v}%',
 vow_keep:'血誓每秒少消退 {v} 層',vow_boss:'首領在場：每秒得 {v} 層血誓',low_max:'背水傷害上限 +{v}%',vow_pay:'施放時：傷害更多 {v}%・失去 1% 生命',low_leech:'生命低於一半：吸血與擊殺回復 +{v}%',last_stand:'生命低於 30%：無敵 {v} 秒・每 20 秒一次',over_sh:'溢出的回復變成護盾・最多 {v}% 生命',vow_hp:'每 10 層血誓：最大生命 +{v}%',
 f_pass:'傳火',f_ash:'灰海',f_ever:'長明',f_sun:'永晝',f_moon:'永夜',f_sea:'血海',f_low:'無歸',f_oath:'不死之誓',
 lamp_spot:'顆數最多的共鳴：同標籤傷害 +{v}%',lamp_gem:'燈火每顆：傷害再 +{v}%',lamp_top:'拾星多算 {v} 顆',lamp_xs:'每拿一顆寶石：得 {v} 星屑',lamp_kind:'每種生效的共鳴：技能速度 +{v}%',lamp_star:'拿到輔助時：{v}% 機率多升一星',lamp_hp:'燈火每顆：最大生命 +{v}%',lamp_heal:'回光多回復 {v}% 生命',lamp_inv:'回光時：無敵 {v} 秒',f_only:'獨明',f_each:'群星',f_undy:'不滅燈',
 slp_ch:'入眠機率 +{v}%',slp_dur:'沉睡時間 +{v} 秒',slp_dmg:'沉睡中的敵人：受傷再 +{v}%',slp_sp:'沉睡的敵人死亡時：讓附近 {v} 名敵人沉睡',mare_cap:'夢魘上限 +{v} 隻',mare_dur:'夢魘停留 +{v} 秒',mare_dmg:'夢魘傷害 +{v}%',mare_all:'每隻夢魘：傷害 +{v}%・最多算 20 隻',mare_boss:'精英與首領：夢魘傷害 +{v}%',mare_dr:'每隻夢魘：減傷再 +{v}%',mare_heal:'夢魘出現時：回復 {v}% 生命',mare_area:'夢魘攻擊範圍 +{v}%',f_slp:'永眠',f_many:'百夢',f_lord:'夢主'});
Object.assign(ST,{supamp:'輔助效果 +{v}%',nr_wide:'「近身」的近處範圍 130 → 200',pierce_ramp:'投射物每次穿透：傷害更多 {v}%',chill_shatter:'冰緩的敵人：敵人受傷 +{v}%',shock_up:'感電增傷 +{v}%',burst_chain:'爆炸擊殺的敵人也會引爆'});
// 意象：只給地圖、換層、奇遇、共鳴、基石、宿命、覺醒，最多 8 個字，不解釋機制
export const FLV={透光帶:'還看得見天光',暮光帶:'影子比魚多',午夜帶:'燈只照到腳邊',深淵帶:'鐵在這裡會響',超深淵帶:'底下有東西醒著',歸墟之下:'水都往這裡流',
 守燈:'火光不動',逐暗:'越暗，越亮',聽潮:'潮聲裡有人',沉船商人:'他只收星屑',無名祭壇:'給它一點血',封燈之匣:'開了就別回頭',
 燎原:'一點火就夠',凝霜:'呼吸先結冰',驚雷:'光比聲音先到',蝕骨:'從裡面開始爛',裂岩:'石頭也會流血',流矢:'箭不會回頭',群骸:'底下的都起來了',漣漪:'碰一下，傳很遠',
 孤注一擲:'退一步都嫌遠',箭雨風暴:'天上沒有空隙',元素超載:'火不認得鐵',瘟疫之主:'病比刀走得遠',軍團主宰:'他們替你動手',不屈意志:'還站著就不算輸',永劫輪迴:'越深越醒',豪賭:'押上剩下的命',
 血怒:'聞到血就停不下',輕裝:'丟了護甲才追上',失衡:'三種天氣同時來',慢毒:'不急，牠會倒',牧主:'羊群比牧人兇',重鎧:'慢，但推不動',急景:'蠟燭兩頭燒',險棋:'下一手見生死',
 刃環:'刀停不下來',彈幕:'四面都是前方',純元素:'只留一種顏色',咒王:'一句咒就夠',圖騰大師:'木頭也會守夜',唯一光環:'天上只有一輪',永續:'燒得久才算火',無間觸發:'回聲追著回聲',
 千刃:'一刀之後還有刀',萬箭歸宗:'千支箭，一個字',三相共鳴:'火冰雷輪流開口',萬毒歸一:'火裡摻了毒',骸骨王座:'王座只容一人',荊棘之軀:'靠近我，就流血',時停:'潮水忘了流動',天命之骰:'骰子替你決定',
 無間斬:'刀與刀之間沒縫',回聲之矢:'箭記得來時的路',元素坍縮:'兩種光撞在一起',蝕命:'它吃你，也吃牠',靈魂收割:'亡者替你數時間',血肉堡壘:'傷口不再癒合',時之裂隙:'剛才那刻還在',孤注:'十次裡賭一次',
 傳火:'火交給下一盞燈',灰海:'燒完的都沉在這',長明:'這盞燈不熄',永晝:'太陽忘了下山',永夜:'月亮不肯走',日月同輝:'日與月都沒有讓',血海:'血漫過了腳踝',無歸:'船已經燒了',不死之誓:'誓言還沒還完',
 燼環:'灰燼繞著你轉',日蝕:'兩道光疊成黑',血爆:'盛滿了就會裂',
 獨明:'只看著一顆星',群星:'每一顆都算數',不滅燈:'風再大也沒熄',燈塔:'光掃過整片海',
 永眠:'連心跳都放慢了',百夢:'一個人作不完的夢',夢主:'牠也作過好夢',大夢:'整片海都睡著了'};
export const flv=n=>FLV[n]?`<p class="flv">${FLV[n]}</p>`:'';
// 代價：排在最後，換顏色
export const isCost=s=>{const t=s.split('：').pop();if(/隨機/.test(t))return false;if(/^受傷 (×1|\+)|冷卻時間 ×[1-9]|^無法|失去|耗去|^不再|^只有第一個|消退/.test(t))return!s.startsWith('附近敵人')&&!/敵人：受傷/.test(s);
 if(/受傷|冷卻|減傷|敵人|代價|輪替|少消退/.test(t))return false;return/ ×0\.| −\d/.test(t)};
export const fx=s=>s.split('・').map(x=>isCost(x)?`<span class="neg">${x}</span>`:x).join('・');
export const XN={x_dmg:'傷害',x_near:'近處敵人：傷害',x_far:'遠處敵人：傷害',x_proj:'投射物傷害',x_elem:'元素傷害',x_phys:'物理傷害',x_nonminion:'非召喚技能傷害',x_enemyspd:'敵人移動速度',x_taken:'受傷',x_regen:'生命回復',x_hp:'最大生命'};
export function descStat(k,v){if(k==='x_regen'&&v===0)return'無法自然回復';if(k.startsWith('x_'))return`${XN[k]} ×${+v.toFixed(2)}`;let s=(ST[k]||k).replaceAll('{v}',Math.abs(v));if(v<0)s=s.replace('+','−');return s.replace(/更多 ([\d.]+)%/,(_,n)=>' ×'+ +(1+n/100).toFixed(3))}
