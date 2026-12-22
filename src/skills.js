'use strict';
import './state.js';

// ================= 技能 =================
export const SK={
 orb:{ic:"球",nm:"環繞火球",tags:['orbit','fire','dur'],r:"c",base:11,n0:4,rad:90,d:'火球環繞你旋轉，碰到敵人時造成傷害，並擋下遠程怪的攻擊'},
 shot:{ic:'散',nm:'散射',tags:['proj','phys','inst'],r:'c',base:22,cd:0.9,n0:5,d:'朝最近的敵人發射扇形投射物，基本穿透 3。單體傷害高'},
 chain:{ic:'鏈',nm:'連鎖閃電',tags:['chain','light','inst'],r:'c',base:85,cd:1.2,n0:6,d:'閃電擊中最近的敵人，並連鎖到附近的敵人'},
 nova:{ic:'霜',nm:'冰環',tags:['area','cold','inst'],r:'c',base:14,cd:1.8,rad:140,d:'以你為中心爆發冰環，必定冰緩敵人'},
 slash:{ic:'斬',nm:'環斬',tags:['ring','phys','inst'],r:'c',base:8,cd:1.0,rad:95,d:'揮砍身邊一圈的敵人'},
 rain:{ic:'雨',nm:'火雨',tags:['area','fire','inst'],r:'r',base:16,cd:1.6,n0:3,rad:50,d:'火焰落在數名敵人身上，0.5 秒後爆炸'},
 skel:{ic:'骷',nm:'骷髏戰士',tags:['minion','phys','dur'],r:'r',base:10,cd:0.8,n0:4,d:'召喚骷髏追擊敵人，揮砍會波及目標身旁的敵人（40% 傷害）'},
 poison:{ic:'毒',nm:'毒池',tags:['area','chaos','dur'],r:'r',base:18,cd:3,rad:60,dur:4,d:'在敵人身上留下毒池，持續造成傷害'},
 meteor:{ic:'隕',nm:'隕石',tags:['area','fire','inst'],r:'l',base:70,cd:6,rad:110,d:'隕石落在敵人身上，0.8 秒後造成巨大傷害'},
 // D4
 boomer:{ic:'迴',nm:'迴旋刃',tags:['proj','phys','inst'],r:'c',base:40,cd:1.3,n0:1,d:'擲出迴旋刃，飛到盡頭後折返，去程回程都能命中，不限穿透'},
 spike:{ic:'刺',nm:'地刺',tags:['area','phys','inst'],r:'c',base:22,cd:1.5,n0:6,rad:26,d:'朝最近的敵人，地面依序竄出一排尖刺'},
 cloud:{ic:'雲',nm:'雷雲',tags:['area','light','inst'],r:'c',base:30,cd:0.85,rad:32,d:'雷雲跟著你移動，不斷劈向附近隨機的敵人'},
 trail:{ic:'跡',nm:'火焰足跡',tags:['area','fire','dur'],r:'c',base:6,cd:0.25,rad:30,dur:2.5,d:'移動時在腳下留下火焰；站著不動時，腳下的火會越燒越大'},
 dash:{ic:'衝',nm:'星辰衝鋒',tags:['ring','phys','inst'],r:'r',base:140,cd:2.5,rad:34,d:'朝最近的敵人衝刺，路徑上的敵人都受到傷害'},
 totem:{ic:'騰',nm:'守衛圖騰',tags:['minion','fire','dur'],r:'r',base:30,cd:6,n0:1,dur:8,d:'在腳下放置圖騰，會慢慢跟著你，持續朝附近敵人發射 3 發火彈'},
 blackhole:{ic:'洞',nm:'黑洞',tags:['area','chaos','dur'],r:'r',base:16,cd:4,rad:85,dur:3,d:'在敵人之間製造黑洞，把周圍的敵人吸向中心，並持續造成傷害'},
 beam:{ic:'束',nm:'旋轉光束',tags:['orbit','light','dur'],r:'r',base:8,rad:220,d:'兩道光束繞著你旋轉，掃過的敵人每 0.2 秒受到一次傷害'},
 // D6：光環、詛咒（dp：帳號打通第幾張地圖後，首領才會掉）
 fireaura:{ic:'灼',nm:'灼熱光環',tags:['aura','fire','dur'],r:'c',dp:1,base:9,cd:0.5,rad:115,d:'身邊一圈的敵人每 0.5 秒受到火焰傷害'},
 frostaura:{ic:'凜',nm:'霜寒領域',tags:['aura','cold','dur'],r:'c',dp:1,base:6,cd:0.5,rad:150,d:'身邊一圈的敵人持續受到冰冷傷害，並且一直被冰緩'},
 stormaura:{ic:'霆',nm:'雷霆光環',tags:['aura','light','inst'],r:'r',dp:2,base:34,cd:0.3,n0:3,rad:175,d:'不斷電擊光環範圍裡生命最低的敵人'},
 weak:{ic:'衰',nm:'衰弱詛咒',tags:['curse','chaos','dur'],r:'c',dp:1,base:6,cd:3,rad:160,dur:4,d:'詛咒附近的敵人：受到的傷害更多 30%，造成的傷害減少 20%'},
 rot:{ic:'腐',nm:'腐化詛咒',tags:['curse','chaos','dur'],r:'r',dp:2,base:14,cd:3.5,rad:140,dur:5,d:'被詛咒的敵人持續受到混沌傷害，死亡時詛咒傳給附近 3 名敵人'},
 mark:{ic:'印',nm:'凋零印記',tags:['curse','phys','inst'],r:'r',dp:3,base:70,cd:3,dur:6,d:'在附近生命最高的敵人身上烙下印記：受到的傷害更多 60%；牠死亡時炸開，並讓其他技能冷卻減少 1 秒'},
 // D6：觸發、反擊（不會自己施放，cd 是內建冷卻）
 counter:{ic:'反',nm:'反擊新星',tags:['trig','phys','inst'],r:'c',dp:1,pas:1,base:80,cd:0.5,rad:130,d:'受到傷害時，以你為中心爆發衝擊波'},
 deathburst:{ic:'爆',nm:'死亡爆裂',tags:['trig','fire','inst'],r:'c',dp:2,pas:1,base:45,cd:0.1,rad:60,d:'任何技能擊殺敵人時，25% 機率讓屍體爆炸'},
 critbolt:{ic:'鳴',nm:'暴擊雷鳴',tags:['trig','light','inst'],r:'r',dp:3,pas:1,base:50,cd:0.3,n0:3,d:'其他技能暴擊時，從目標放出閃電，連鎖 3 名敵人'},
 frostarmor:{ic:'甲',nm:'寒霜護甲',tags:['trig','cold','dur'],r:'r',dp:2,pas:1,base:70,cd:1.5,rad:150,d:'受到傷害時，凍住身邊的敵人 1 秒並造成冰冷傷害'},
 vengeance:{ic:'仇',nm:'復仇',tags:['trig','chaos','dur'],r:'r',dp:4,pas:1,base:40,cd:3,rad:180,d:'累積受到的傷害，每 3 秒爆發一次；受到的傷害越多，爆發越強'},
 combo:{ic:'連',nm:'星辰連擊',tags:['trig','light','inst'],r:'l',dp:4,pas:1,base:35,cd:0,n0:5,rad:45,d:'其他技能每施放 6 次，降下 5 道星光'},
 // 第二批：近戰環、投射物
 whirl:{ic:'旋',nm:'旋風',tags:['ring','phys','dur'],r:'c',dp:1,base:5,cd:0.3,rad:95,d:'不停揮砍身邊的敵人；移動時傷害多 50%'},
 quake:{ic:'震',nm:'裂地',tags:['ring','phys','inst'],r:'c',dp:2,base:30,cd:1.8,rad:120,d:'重踏地面把身邊的敵人震開，0.3 秒後外圈再震一次'},
 frostcleave:{ic:'凍',nm:'霜刃迴旋',tags:['ring','cold','inst'],r:'c',dp:1,base:16,cd:1,rad:140,d:'朝最近的敵人橫掃半圈，命中的敵人都會冰緩'},
 thunderstomp:{ic:'踏',nm:'雷鳴踏擊',tags:['ring','light','inst'],r:'r',dp:3,base:20,cd:1.4,rad:115,d:'踏擊身邊一圈的敵人，命中的敵人都會感電'},
 flamespin:{ic:'旋',nm:'熾焰旋舞',tags:['ring','fire','dur'],r:'r',dp:2,base:6,cd:0.4,rad:95,d:'帶著火圈旋轉，經過的地方留下短暫的火焰'},
 reaper:{ic:'鐮',nm:'蝕骨鐮',tags:['ring','chaos','inst'],r:'l',dp:5,base:40,cd:2.2,rad:150,d:'揮出大鐮刀；生命低於 15% 的敵人直接斬殺（首領除外）'},
 homing:{ic:'追',nm:'追蹤箭',tags:['proj','phys','inst'],r:'c',dp:1,base:30,cd:0.8,n0:3,d:'射出會自己轉彎追敵人的箭'},
 icelance:{ic:'錐',nm:'冰錐',tags:['proj','cold','inst'],r:'c',dp:2,base:30,cd:0.6,n0:2,d:'一直線穿透所有敵人並冰緩；打到已冰緩的敵人會凍住 0.8 秒'},
 fireball:{ic:'焰',nm:'火球',tags:['proj','fire','inst'],r:'c',dp:1,base:45,cd:1.1,n0:1,rad:55,d:'火球打中敵人後爆炸，波及周圍'},
 venom:{ic:'鏢',nm:'毒鏢',tags:['proj','chaos','dur'],r:'r',dp:3,base:16,cd:1,n0:5,d:'扇形射出毒鏢，中毒可以疊 10 層，持續 4 秒'},
 spear:{ic:'槍',nm:'雷槍',tags:['proj','light','inst'],r:'r',dp:4,base:60,cd:0.9,n0:2,d:'擲出飛得極快的雷槍，一直線穿透並感電'},
 barrage:{ic:'彈',nm:'星屑彈幕',tags:['proj','phys','inst'],r:'r',dp:2,base:14,cd:0.12,n0:1,d:'對最近的敵人連續快速射擊'},
 shadowknife:{ic:'影',nm:'暗影飛刀',tags:['proj','chaos','inst'],r:'l',dp:4,base:26,cd:1,n0:3,d:'飛刀命中後，影子在敵人身後再補一刀（70% 傷害）'},
 // 第二批：光束、連鎖
 searbeam:{ic:'灼',nm:'灼熱光束',tags:['chain','fire','dur'],r:'c',dp:1,base:9,cd:0.2,d:'光束持續照向最近的敵人，穿過整條線上的敵人；照同一個目標越久，傷害越高（最多 3 倍）'},
 frostchain:{ic:'晶',nm:'冰晶連鎖',tags:['chain','cold','inst'],r:'c',dp:2,base:40,cd:1.2,n0:5,rad:22,d:'冰晶在敵人之間跳躍，每跳一次爆開的範圍更大，命中的敵人都會冰緩'},
 vine:{ic:'藤',nm:'毒藤',tags:['chain','chaos','dur'],r:'r',dp:3,base:38,cd:0.5,n0:6,dur:4,d:'把附近幾隻敵人綁在一起持續造成傷害；被綁的敵人死亡時，其他被綁的敵人受到爆發傷害'},
 prism:{ic:'稜',nm:'稜光折射',tags:['chain','light','inst'],r:'r',dp:4,base:115,cd:0.8,n0:4,d:'光束打中敵人後折射成 4 道，射向附近的敵人（70% 傷害）'},
 hook:{ic:'鉤',nm:'鎖鏈鉤',tags:['chain','phys','inst'],r:'c',dp:2,base:130,cd:1.4,n0:1,d:'鉤住遠處的敵人拉到身邊，連同旁邊的敵人一起拉過來'},
 // 第二批：軌道（不用施放，一直繞著你轉）
 bladestorm:{ic:'刃',nm:'刀刃風暴',tags:['orbit','phys','dur'],r:'c',dp:1,base:9,n0:6,rad:95,d:'多把小刀高速繞著你轉'},
 frostorb:{ic:'衛',nm:'冰晶衛星',tags:['orbit','cold','dur'],r:'r',dp:3,base:30,n0:3,rad:105,d:'冰晶繞著你轉，每秒朝外射出冰片，冰片會冰緩'},
 ballorb:{ic:'球',nm:'雷球',tags:['orbit','light','dur'],r:'r',dp:3,base:46,n0:2,rad:115,d:'雷球繞著你轉，碰到敵人時放電跳到附近另一隻敵人'},
 voidmoon:{ic:'月',nm:'暗月',tags:['orbit','chaos','dur'],r:'l',dp:5,base:88,n0:1,rad:160,d:'一顆巨大的暗月慢慢繞著你轉，把附近的敵人吸過去'},
 // 第二批：召喚、圖騰、砲塔
 turret:{ic:'砲',nm:'雷砲塔',tags:['minion','light','inst'],r:'c',dp:1,base:58,cd:8,n0:2,dur:10,d:'在腳下放一座砲塔，持續射擊附近的敵人，電彈會連鎖 2 次並感電'},
 ballista:{ic:'弩',nm:'弩砲台',tags:['minion','phys','inst'],r:'r',dp:3,base:105,cd:8,n0:1,dur:10,d:'在腳下放一座弩砲，射程很遠，弩箭會穿透整排敵人'},
 fireelem:{ic:'炎',nm:'火焰元素',tags:['minion','fire','dur'],r:'r',dp:2,base:14,cd:0.5,n0:1,rad:60,d:'火焰元素跟著你衝向敵人，邊走邊燒，留下火焰'},
 golem:{ic:'偶',nm:'冰霜傀儡',tags:['minion','cold','dur'],r:'c',dp:2,base:20,cd:0.6,n0:1,rad:70,d:'冰霜傀儡擋在你前面，持續重擊周圍的敵人並冰緩'},
 wisps:{ic:'魂',nm:'幽魂',tags:['minion','chaos','inst'],r:'c',dp:1,base:40,cd:1.5,n0:4,d:'放出一群幽魂，自己找敵人衝過去自爆'},
 wolves:{ic:'狼',nm:'星辰狼群',tags:['minion','phys','dur'],r:'r',dp:4,base:16,cd:0.6,n0:3,d:'三隻狼跟著你，速度很快，會自己追咬敵人，撕咬會波及旁邊的敵人'},
 spider:{ic:'蛛',nm:'毒蛛巢',tags:['minion','chaos','dur'],r:'l',dp:5,base:18,cd:8,n0:1,dur:8,d:'在腳下放一個蛛巢，不斷生出小蜘蛛去咬敵人，咬到會中毒'},
 rift:{ic:'裂',nm:'歸墟裂口',tags:['proj','chaos','dur'],r:'l',ab:1,base:16,cd:5,dur:4,d:'在敵人最多的地方撕開裂口，持續朝四周亂射星屑彈'},
 mirror:{ic:'鏡',nm:'鏡像分身',tags:['minion','chaos','inst'],r:'l',base:0,cd:1.6,d:'分身複製你另一個技能的一次施放，傷害 60%（需要有其他主動施放的技能）'},
};
export const SU={
 brutal:{nm:'殘暴',r:'c',tags:['phys'],m:{more:1.4},d:'更多 40% 傷害'},
 elem:{nm:'元素集中',r:'c',tags:['fire','cold','light'],m:{more:1.35},d:'更多 35% 傷害'},
 haste:{nm:'速射',r:'c',m:{spd:30},d:'增加 30% 技能速度'},
 wide:{nm:'擴大',r:'c',tags:['area','ring','orbit','aura','curse'],m:{area:40},d:'增加 40% 範圍'},
 conc:{nm:'濃縮',r:'c',tags:['area','ring','aura'],m:{area:-30,more:1.45},d:'減少 30% 範圍；更多 45% 傷害'},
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
 // D4：觸發
 kcast:{nm:'擊殺施放',r:'r',m:{kcast:12},d:'擊殺時，12% 機率立刻再施放一次'},
 hcast:{nm:'受傷施放',r:'c',m:{hcast:1,more:1.1},d:'受到傷害時立刻施放（每秒最多一次）；更多 10% 傷害'},
 dcast:{nm:'衝鋒施放',r:'c',m:{dcast:1},d:'星辰衝鋒時，立刻施放這個技能'},
 // 移動
 moving:{nm:'疾行之力',r:'c',m:{mv:1.3},d:'移動中，更多 30% 傷害'},
 still:{nm:'靜止護盾',r:'c',m:{still:1},d:'站著不動時，受到的傷害 −30%'},
 swift:{nm:'疾步',r:'c',m:{spd:20,mspd:15},d:'增加 20% 技能速度；移動速度 +15%'},
 // 轉化
 frost:{nm:'寒鋼',r:'c',tags:['phys'],m:{cvt:'cold',chill:20,more:1.1},d:'物理傷害改為冰冷；擊中時 20% 機率冰緩；更多 10% 傷害'},
 scorch:{nm:'焚刃',r:'c',tags:['phys'],m:{cvt:'fire',ign:15,more:1.1},d:'物理傷害改為火焰；擊中時 15% 機率點燃；更多 10% 傷害'},
 melt:{nm:'熔冰',r:'r',tags:['cold'],m:{cvt:'fire',ign:20,more:1.1},d:'冰冷傷害改為火焰；擊中時 20% 機率點燃；更多 10% 傷害'},
 void:{nm:'虛化',r:'l',tags:['fire','cold','light'],m:{cvt:'chaos',more:1.35},d:'元素傷害改為混沌；更多 35% 傷害'},
 // 召喚、圖騰
 frenzy:{nm:'狂奔號令',r:'c',tags:['minion'],m:{spd:40},d:'召喚物與圖騰的攻擊速度 +40%'},
 feast:{nm:'食屍',r:'r',tags:['minion'],m:{feast:0.4},d:'召喚物與圖騰擊殺時，回復你 0.4% 最大生命'},
 ward:{nm:'守護圖騰',r:'r',tags:['minion'],m:{minion:1,more:1.15},d:'召喚物與圖騰 +1；更多 15% 傷害'},
 // 投射物軌跡
 forkp:{nm:'分岔',r:'l',tags:['proj'],m:{fork:1},d:'投射物第一次擊中時，分裂成 2 個（50% 傷害）'},
 ret:{nm:'回返',r:'c',tags:['proj'],m:{ret:1,more:0.9},d:'投射物飛到盡頭後折返，回程可再命中；更少 10% 傷害'},
 spiral:{nm:'蛇行',r:'c',tags:['proj'],m:{spiral:1,more:1.15},d:'投射物左右蛇行前進，掃到更多敵人；更多 15% 傷害'},
 home:{nm:'追蹤',r:'r',tags:['proj'],m:{home:1},d:'投射物會轉向最近的敵人'},
 // 範圍
 grav:{nm:'重力',r:'r',tags:['area'],m:{pull:1,more:1.1},d:'爆炸與地面效果把周圍的敵人往中心拉；更多 10% 傷害'},
 linger:{nm:'殘留',r:'c',tags:['area'],m:{linger:1},d:'爆炸後留下 1.5 秒的地面，每秒造成 30% 傷害'},
 pulse:{nm:'脈衝',r:'c',tags:['ring','area'],m:{pulse:1},d:'以你為中心的範圍技能，0.4 秒後再爆發一次（50% 傷害）'},
 giant:{nm:'巨大化',r:'c',tags:['area','ring','orbit','aura'],m:{area:60,spd:-20},d:'增加 60% 範圍；減少 20% 技能速度'},
 // 通用
 quick:{nm:'迅捷',r:'c',m:{cd:0.7,more:0.85},d:'冷卻時間 ×0.7；更少 15% 傷害'},
 stack:{nm:'疊勢',r:'l',m:{stack:1},d:'這局每施放一次，傷害更多 0.5%，最多 60%'},
 cull:{nm:'斬殺',r:'l',m:{cull:1},d:'擊中生命低於 10% 的非首領敵人時，直接擊殺'},
 nihil:{nm:'虛無之觸',r:'l',ab:1,m:{nihil:5},d:'擊中時 5% 機率讓敵人陷入虛無 3 秒：受到的傷害 +50%'},
 abd:{nm:'深淵回聲',r:'l',ab:1,m:{abd:2},d:'只在歸墟之下有效：從第 17 層起，每深一層，傷害更多 2%'},
 // D6：光環、詛咒、觸發的輔助
 empower:{nm:'光環強化',r:'c',dp:1,tags:['aura'],m:{more:1.3,area:-15},d:'更多 30% 傷害；減少 15% 範圍'},
 sanct:{nm:'聖域',r:'r',dp:2,tags:['aura'],m:{sanct:1},d:'光環每次擊中敵人，回復你 0.1% 最大生命'},
 hex:{nm:'詛咒蔓延',r:'c',dp:1,tags:['curse'],m:{area:40,cdur:50},d:'增加 40% 範圍；詛咒持續時間 +50%'},
 doom:{nm:'末日',r:'l',dp:3,tags:['curse'],m:{doom:1},d:'被這個技能詛咒的敵人死亡時必定爆炸'},
 retal:{nm:'報復',r:'c',dp:1,tags:['trig'],m:{more:1.4,cd:1.5},d:'更多 40% 傷害；內建冷卻 ×1.5'},
 reson:{nm:'連鎖反應',r:'r',dp:3,tags:['trig'],m:{retrig:30},d:'觸發時，30% 機率再觸發一次'},
 thunder:{nm:'雷擊',r:'c',m:{thunder:10},d:'擊中時，10% 機率落雷，造成一次相同的傷害'},
};
export const SKK=Object.keys(SK),SUK=Object.keys(SU);
// 只在歸墟之下第 30 層解鎖的技能與輔助
export const ABU=[...SKK,...SUK].filter(k=>(SK[k]||SU[k]).ab);
export const HE={
 ash:{nm:'餘燼祭司',sig:'orb',awk:['燼環','焚身期間，每 0.5 秒對身邊 140 範圍的敵人造成火球 4 倍的傷害'],sec:2,aff:['fire','orbit'],d:'每擊殺 25 名敵人獲得 1 顆餘燼，每顆讓受到的傷害 −4%。集滿 10 顆時焚身 8 秒：傷害更多 100%，技能速度 +50%。',
  asc:[['餘燼之血',[['emb_need',7]]],['長燃',[['burn_dur',4]]],['火之親和',[['dmg_fire',40]]],['灰燼之環',[['orb_bonus',2]]],['焚身不滅',[['burn_dr',30]]],['烈焰傳導',[['ignite',25],['dot',40]]],['劫火',[['layer_more',5]]],['灰海',[['burn_more',100]]]]},
 twin:{nm:'日蝕雙生',sig:'shot',awk:['日蝕','每 10 秒朝四周射出 16 道貫穿光束，每道是散射 3 倍的傷害'],sec:1,aff:['proj','cold'],d:'每 10 秒切換日相與月相。日相：傷害更多 80%。月相：受到的傷害 −30%。投射物 +2。',
  asc:[['日冕',[['sun_more',30]]],['月影',[['moon_dr',15]]],['雙子投射',[['proj',1]]],['寒月',[['dmg_cold',40],['chill',15]]],['貫日',[['pierce',2]]],['蝕',[['crit',8],['critm',40]]],['永夜輪迴',[['layer_more',5]]],['日月同輝',[['twin_both',1]]]]},
 blood:{nm:'血誓者',sig:'slash',awk:['血爆','血誓滿層時引爆，消耗一半層數，對 180 範圍造成環斬 12 倍的傷害'],sec:5,aff:['ring','phys'],d:'擊殺時回復 0.3% 最大生命（擊殺回復每秒最多 2%）。擊殺累積血誓，每層傷害更多 1%、受到的傷害 −0.2%，最多 100 層，每秒消退 3 層。生命越低傷害再更多，最多 60%。',
  asc:[['血債',[['blood_heal',0.2]]],['狂血',[['blood_cap',40]]],['斬裂',[['dmg_ring',40]]],['血甲',[['armor',10]]],['不死之誓',[['cheat_death',1]]],['嗜殺',[['leech',1]]],['血之輪迴',[['layer_more',5]]],['血海',[['blood_spd',40]]]]},
};
export const SEAL_COST={c:600,r:1500,l:4000};
// 星譜（技能牌組）：每位英雄 3 副；星譜等級越高，最少要放的技能越少（池子越小越容易抽到想要的）
export const DECK_N=3,DECK_XP=[0,3,8,15,25,40,60,85,115,150],DECK_MIN={sk:[40,36,32,29,26,24,22,20,19,18],su:[120,105,92,80,70,60,52,45,40,35]};
export const deckLv=d=>{let l=1;while(l<DECK_XP.length&&d.xp>=DECK_XP[l])l++;return l};
export const REROLL=20,BAN=10;
// 局外升級（星塵）：通用的傷害、生命只佔一部分，其他都是放大天賦樹
const tc=l=>Math.round(15+10*Math.pow(l,1.5));
export const META=[
 {id:'dmg',nm:'星辰之力',d:v=>`傷害更多 ${Math.round((Math.pow(1.05,v)-1)*100)}%（每級 ×1.05）`,max:20,c:l=>Math.round(6+4*Math.pow(l,1.6))},
 {id:'hp',nm:'不朽之軀',d:v=>`最大生命更多 ${Math.round((Math.pow(1.05,v)-1)*100)}%（每級 ×1.05）`,max:20,c:l=>Math.round(6+4*Math.pow(l,1.6))},
 {id:'tsm',nm:'星路',d:v=>`路徑點與星座星的效果增加 ${v*5}%`,max:10,c:tc},
 {id:'tcl',nm:'星座共鳴',d:v=>`星座點滿的獎勵增加 ${v*10}%`,max:10,c:tc},
 {id:'res',nm:'共鳴增幅',d:v=>`共鳴孔的輔助效果 ${60+v*4}%`,max:10,c:tc},
 {id:'pts',nm:'星核初啟',d:v=>`開局額外 ${v*2} 個天賦點`,max:5,c:l=>Math.round(12+14*Math.pow(l,1.5))},
 {id:'aff',nm:'星辰親和',d:v=>`四種親和各 +${v}`,max:3,c:l=>[60,160,320][l]},
 {id:'xp',nm:'星辰智慧',d:v=>`經驗 +${v*10}%`,max:5,c:l=>Math.round(10+8*Math.pow(l,1.5))},
 {id:'shard',nm:'聚晶',d:v=>`碎片 +${v*10}%`,max:10,c:l=>6+5*l*l},
 {id:'drop',nm:'天恩',d:v=>`首領的技能掉落機率 +${v*5}%`,max:6,c:l=>15+12*l*l},
 {id:'pity',nm:'必然',d:v=>`技能槽空著時，保底掉落只要 ${300-v*30} 秒`,max:4,c:l=>20+20*l*l},
 {id:'idle',nm:'星核共振',d:v=>v?`離線時持續累積碎片與星塵，最多 ${v*2} 小時`:'離線時不會累積收益',max:4,c:l=>20+30*l*l},
];
// 星核：每次刷新最深紀錄（第 3 層起）得到一個還沒有的星核，也可以用星塵鑄造
export const forgeCost=n=>40*(n+1);
export const REF_MAX=5,refCost=l=>400*(l+1);
// 深淵契約：歸墟之下出發前自選，最多 5 條；每條獎勵 +25%、首領多掉 1 個星核材料
export const PACT=[['怪物生命 +60%','hp',.6],['怪物傷害 +40%','dmg',.4],['怪物移動速度 +25%','spd',.25],['精英怪多一倍','elite',1],['遠程怪大量增加','rng',.15],['自爆怪大量增加','bomb',.12],['首領生命 ×2','boss',1],['無法回復生命，換層才回滿','noheal',1]],PACT_MAX=5;
export const MODS=[['怪物移動速度 +10%','spd',.1],['遠程怪增加','rng',.05],['精英出現頻率 +25%','elite',.25],['怪物生命 +20%','hp',.2],['怪物傷害 +15%','dmg',.15],['自爆怪增加','bomb',.04],['怪物數量 +15%','cnt',.15]];
export const AFX=['疾速','護盾','分裂','再生'];
