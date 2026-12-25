'use strict';
// ================= 天賦內容（資料） =================
// 重要天賦：每個扇區一份固定清單，照環數由內往外放。[名字, 圖示字, 效果]
// 機制類的鍵（FIXK）數值固定，其他數值依環數與位置放大
export const NOTE=[
 [ // 刃
  ['赤刃','赤',[['dmg_ring',22],['dmg_phys',10]]],['咫尺','近',[['near',28],['armor',2]]],['裂骨','裂',[['bld_ring',35]]],['飲血','血',[['leech',0.5],['hp%',8]]],
  ['困獸','困',[['surround',30]]],['斷頭','斷',[['exec',30],['cull',6]]],['血債','債',[['lowdmg',60]]],['迴刃','迴',[['ring4',60],['dmg_ring',8]]],
  ['破甲','破',[['hitramp',4]]],['戰吼','吼',[['el_spd',25]]],['亂舞','亂',[['mob_cd',20],['area',5]]],['碎陣','陣',[['elk_cd',3],['dmg_ring',10]]]],
 [ // 矢
  ['裂羽','羽',[['proj',1]]],['連珠','珠',[['aspd',8],['dmg_proj',8]]],['風衣','衣',[['rng_dr',25],['hp%',8]]],['貫日','貫',[['pierce',1],['pierce_ramp',10]]],
  ['狙殺','狙',[['far',30]]],['折射','折',[['chain',1],['dmg_chain',10]]],['鷹眼','鷹',[['far_crit',20]]],['追獵','獵',[['vs_boss',25]]],
  ['蓄勢','蓄',[['calm3',40]]],['獵印','印',[['fresh',50]]],['散華','散',[['kill_shot',12],['dmg_proj',8]]],['密雨','雨',[['projdmg',4],['dmg_proj',8]]]],
 [ // 元素
  ['熾焰','焰',[['dmg_fire',20],['ignite',10]]],['凜冬','霜',[['dmg_cold',20],['chill',15]]],['驚雷','雷',[['dmg_light',20],['shock',12]]],['元能','元',[['dmg_elem',12],['dur',15]]],
  ['融霜','融',[['meltdmg',30]]],['三相','相',[['eltype',12]]],['燎原','燎',[['ig_spread',40],['dot',12]]],['冰爆','爆',[['ch_blast',25],['dmg_cold',10]]],
  ['導電','導',[['sh_arc',20],['shock',5]]],['餘燼','燼',[['ig_ramp',10],['ignite',6]]]],
 [ // 咒
  ['蝕骨','蝕',[['dmg_chaos',18],['psn',10]]],['厄咒','咒',[['dmg_curse',22],['curse_eff',10]]],['衰弱','衰',[['en_dmg',8]]],['劇毒','毒',[['ps_cap',4],['psn',10]]],
  ['疫潮','疫',[['explode',10]]],['連咒','連',[['cu_dmg',15]]],['枯萎','枯',[['ps_slow',4],['dmg_chaos',8]]],['傳染','染',[['ps_spread',40],['psn',5]]],
  ['怨縛','怨',[['cu_heal',0.5],['dmg_curse',8]]],['凋零','凋',[['dot_low',50]]],['蛛網','網',[['gr_vul',20],['dmg_area',8]]],['亡語','亡',[['dot_crit',60],['dot',10]]]],
 [ // 召
  ['白骨','骨',[['minion',1]]],['骸鋒','骸',[['dmg_minion',25]]],['歸魂','歸',[['mn_heal',0.15],['hp%',6]]],['戰鼓','鼓',[['mn_spd',30]]],
  ['護衛','衛',[['mn_dr',3],['dmg_minion',10]]],['狂軍','狂',[['mn_bld',30],['dmg_minion',12]]],['統御','御',[['mn_boss',60]]],['牧魂','牧',[['mn_self',8]]],
  ['祭壇','祭',[['tt_dur',50],['dmg_dur',8]]],['同調','同',[['mn_crit',20]]],['殉爆','殉',[['mn_burst',12],['dmg_minion',8]]],['增殖','殖',[['mn_grow',1],['dmg_minion',6]]]],
 [ // 盾
  ['鐵壁','鐵',[['x_taken',0.94]]],['巨岩','岩',[['hp%',22]]],['復甦','癒',[['regen',0.35]]],['庇護','庇',[['full_dr',20]]],
  ['聖域','聖',[['dmg_aura',22],['aura_r',10]]],['衛星','星',[['dmg_orbit',22],['aspd',4]]],['不滅','滅',[['onkill_heal',0.25]]],['厚土','土',[['hp_dmg',7]]],
  ['屹立','屹',[['sur_arm',0.6],['x_taken',0.96]]],['反震','震',[['reflect',7],['armor',2]]],['公轉','轉',[['orb_bonus',1],['dmg_orbit',8]]],['結界','界',[['aura_dr',10],['dmg_aura',8]]],
  ['壁壘','壘',[['block',1]]]],
 [ // 時
  ['急流','流',[['cdr',7]]],['沉潛','沉',[['growth',3]]],['閃現','閃',[['dmg_inst',14],['aspd',6]]],['凝滯','凝',[['dmg_dur',14],['dur',20]]],
  ['先見','先',[['xp',15]]],['遲暮','暮',[['late',40]]],['疊影','疊',[['cast_ramp',2]]],['流轉','輪',[['cd_pulse',1.5]]],
  ['回響','響',[['echo',12]]],['晚鐘','鐘',[['bell',2]]],['定格','定',[['boss_stop',3],['cdr',3]]],['啟示','啟',[['free_rr',1],['xp',8]]]],
 [ // 運
  ['鴻運','鴻',[['crit',6]]],['封喉','喉',[['critm',40]]],['聚寶','寶',[['shard',20]]],['反制','反',[['dmg_trig',22],['trig_ch',8]]],
  ['押注','押',[['gamble',50]]],['應變','應',[['trig_cd',0.4],['dmg_trig',8]]],['天降','降',[['bossdrop',25]]],['厄運','厄',[['pity',2]]],
  ['星屑雨','屑',[['kill_xs',1]]],['賭徒','賭',[['dice_tag',50]]],['福星','福',[['tri_crit',12],['critm',10]]],['雙吉','吉',[['crit_exp',20],['crit',2]]]],
];
// 數值固定、不隨環數放大的鍵
export const FIXK=new Set('proj,pierce,chain,minion,socket,orb_bonus,pierce_ramp,bld_ring,cull,lowdmg,ring4,hitramp,el_spd,mob_cd,elk_cd,rng_dr,far_crit,calm3,kill_shot,projdmg,eltype,ig_spread,ch_blast,sh_arc,ig_ramp,en_dmg,ps_cap,ps_slow,ps_spread,cu_heal,dot_low,dot_crit,mn_heal,mn_dr,mn_bld,mn_self,mn_crit,mn_burst,mn_grow,mn_psn,full_dr,hp_dmg,sur_arm,reflect,aura_dr,block,cast_ramp,cd_pulse,echo,bell,boss_stop,free_rr,gamble,trig_cd,pity,kill_xs,tri_crit,crit_exp,ig_ps,supamp,layer_more,layer_hp,arm_dmg'.split(','));
// 星座效果：每個扇區 8 種，點滿時 ×2（FIXK 除外）
export const COND=[
 [[['surround',25]],[['exec',25]],[['near',25]],[['bld',8]],[['vs_bd',14]],[['leech',0.3]],[['dmg_phys',10],['ignite',6]],[['area',8]]],
 [[['far',25]],[['dmg_chain',25]],[['crit',5]],[['aspd',6]],[['vs_boss',12]],[['dmg_proj',16]],[['rng_dr',10],['hp%',4]],[['fresh',22]]],
 [[['dmg_elem',18]],[['explode',5]],[['dur',22]],[['vs_ig',14]],[['chill_shatter',10]],[['shock_up',8]],[['supamp',12]],[['ignite',7],['dmg_fire',8]]],
 [[['weaken',5]],[['dot',28]],[['dmg_area',16]],[['psn',8]],[['vs_ps',14]],[['dmg_curse',16]],[['en_dmg',5]],[['dmg_chaos',16]]],
 [[['aspd',10],['dmg_minion',12]],[['dmg_minion',32]],[['onkill_heal',0.1]],[['mn_self',5]],[['mn_spd',14]],[['mn_bld',20]],[['mn_boss',26]],[['hp%',7],['regen',0.05]]],
 [[['x_taken',0.94]],[['hp%',16]],[['regen',0.2]],[['dmg_aura',16]],[['dmg_orbit',16]],[['full_dr',8]],[['hp_dmg',3]],[['layer_hp',6]]],
 [[['cdr',5]],[['growth',2]],[['late',32]],[['layer_more',5]],[['bell',1]],[['cast_ramp',1]],[['dmg_dur',10],['chill',6]],[['dmg_inst',16]]],
 [[['critm',30]],[['shard',15]],[['bossdrop',15]],[['crit',4],['critm',8]],[['pity',1]],[['dmg_trig',16]],[['trig_ch',5],['shock',5]],[['xp',8]]],
];
// 交界星座：第 i 組在扇區 i 與 i+1 之間，混合兩邊的主題
export const MIX=[
 [[['near',14],['far',14]],[['bld',6],['dmg_proj',10]]],
 [[['shock',7],['dmg_chain',10]],[['projdmg',2],['dmg_elem',8]]],
 [[['ig_ps',50],['dot',8]],[['chill',8],['weaken',3]]],
 [[['mn_psn',15],['dmg_chaos',8]],[['dmg_curse',10],['mn_boss',12]]],
 [[['mn_dr',1],['hp%',6]],[['dmg_orbit',10],['mn_spd',6]]],
 [[['arm_dmg',1],['armor',2],['cdr',1.5]],[['dmg_aura',10],['dmg_dur',10]]],
 [[['echo',5],['crit',2]],[['dmg_trig',10],['cdr',2.5]]],
 [[['critm',16],['bld',5]],[['exec',14],['crit',2]]],
];
// 星座星：主題傷害之外的兩種，[異常或範圍, 防禦]
export const STARU=[[['bld',1.5],['hp%',3]],[['crit',0.8],['hp%',3]],[['dur',4],['hp%',3]],[['psn',1.5],['regen',0.04]],[['aspd',4.5],['hp%',4]],[['aura_r',3],['armor',1.2]],[['cdr',1],['regen',0.04]],[['crit',0.8],['hp',12]]];
// 扇區入口：開局第一點選的出發方向
export const ENTRY=[[['dmg_ring',12],['bld',8]],[['dmg_proj',12],['aspd',5]],[['ignite',6],['chill',6],['shock',6]],[['psn',10],['dmg_curse',10]],[['dmg_minion',20],['minion',2]],[['hp%',10],['armor',3]],[['cdr',4],['aspd',4]],[['crit',4],['critm',15]]];
// 初階基石：第 2 環，每個扇區一個，取捨比外圈的小
export const KS2=[
 ['血怒',[['x_near',1.25],['x_regen',0.5]]],['輕裝',[['aspd',20],['x_hp',0.85]]],['失衡',[['ignite',15],['chill',15],['shock',15],['x_dmg',0.9]]],['慢毒',[['dot',70],['psn',10],['x_dmg',0.88]]],
 ['牧主',[['minion',1],['mn_self',4],['x_nonminion',0.85]]],['重鎧',[['armor',14],['aspd',-12]]],['急景',[['cdr',12],['x_hp',0.87]]],['險棋',[['critm',60],['crit',4],['x_taken',1.12]]],
];
// 各狀態與資源的產生與收益，檢查用：每種都要湊得起來
export const ROLE={
 點燃:[['ignite'],['vs_ig','ig_spread','ig_ramp','ig_ps','meltdmg','dot','dot_low','dot_crit']],
 冰緩:[['chill'],['chill_shatter','ch_blast','meltdmg']],
 感電:[['shock'],['shock_up','sh_arc','sx_shock']],
 中毒:[['psn','mn_psn','ig_ps'],['vs_ps','ps_spread','ps_slow','ps_cap','dot','dot_low','dot_crit']],
 流血:[['bld','bld_ring','mn_bld'],['vs_bd','dot','dot_low','dot_crit']],
 暴擊:[['crit','far_crit','mn_crit','pity'],['critm','tri_crit','crit_exp','dot_crit']],
 護甲:[['armor','sur_arm'],['reflect','cv_armor','arm_dmg']],
 生命:[['hp%','hp','layer_hp'],['hp_dmg','full_dr','lowdmg']],
 召喚物:[['minion','mn_grow'],['mn_self','mn_dr','mn_heal','mn_burst','mn_bld','mn_boss','mn_spd','mn_crit']],
 冷卻:[['cdr','cd_pulse','elk_cd','mob_cd','echo','trig_cd'],['cv_cdr','cast_ramp','ring4']],
};
// 天賦樹的篩選：狀態分「產生、收益」，技能形態只看相關
export const FORMT={近戰環:['ring','bld_ring','ring4','ksf_ring','ks_blades','ksa0','near','x_near'],投射物:['proj','proj','pierce','projdmg','x_proj','pierce_ramp','kill_shot','ksf_proj','ks_onearrow','ksa1'],區域:['area','area'],軌道:['orbit','orb_bonus'],連鎖:['chain','chain'],光環:['aura','aura_r','aura_dr','ksf_aura'],詛咒:['curse','curse_eff','cu_dmg','cu_heal','ksf_curse'],觸發:['trig','trig_ch','trig_cd','ksf_trig']};
