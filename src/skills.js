'use strict';
import './state.js';

// ================= 技能 =================
// base 是每次命中的傷害，bk 是對首領再乘的倍率（技能平衡架構.md）
export const SK={
 orb:{ic:"球",nm:"環繞火球",tags:['orbit','fire','dur'],r:"c",base:22,n0:4,rad:90,d:'火球環繞・擋下遠程攻擊'},
 shot:{ic:'散',nm:'散射',tags:['proj','phys','inst'],r:'c',base:22,cd:0.9,n0:5,d:'朝最近的敵人扇形射擊・穿透 3'},
 chain:{ic:'鏈',nm:'連鎖閃電',tags:['chain','light','inst'],r:'c',base:94,cd:1.2,n0:6,d:'閃電在附近敵人之間連鎖'},
 nova:{ic:'霜',nm:'冰環',tags:['area','cold','inst'],r:'c',base:28,cd:1.8,rad:140,d:'四周爆發・必定冰緩'},
 slash:{ic:'斬',nm:'環斬',tags:['ring','phys','inst'],r:'c',base:9,cd:1.0,rad:95,d:'揮砍身邊一圈敵人'},
 rain:{ic:'雨',nm:'火雨',tags:['area','fire','inst'],r:'r',base:24,cd:1.6,n0:3,rad:50,d:'火焰落在多名敵人身上爆炸'},
 skel:{ic:'骷',nm:'骷髏戰士',tags:['minion','phys','dur'],r:'r',base:12,cd:0.8,n0:4,d:'骷髏追擊敵人・波及旁邊 40% 傷害'},
 poison:{ic:'毒',nm:'毒池',tags:['area','chaos','dur'],r:'r',base:23,cd:3,rad:60,dur:4,d:'在敵人腳下留下毒池'},
 meteor:{ic:'隕',nm:'隕石',tags:['area','fire','inst'],r:'l',base:296,cd:6,rad:110,d:'隕石砸向敵人・範圍極大'},
 // D4
 boomer:{ic:'迴',nm:'迴旋刃',tags:['proj','phys','inst'],r:'c',base:67,cd:1.3,n0:1,d:'飛到盡頭後折返・去回都命中'},
 spike:{ic:'刺',nm:'地刺',tags:['area','phys','inst'],r:'c',base:44,bk:0.8,cd:1.5,n0:6,rad:36,d:'朝最近的敵人竄出一排尖刺'},
 cloud:{ic:'雲',nm:'雷雲',tags:['area','light','inst'],r:'c',base:39,cd:0.85,rad:32,d:'跟著你移動・隨機劈向附近敵人'},
 trail:{ic:'跡',nm:'火焰足跡',tags:['area','fire','dur'],r:'c',base:8,cd:0.25,rad:30,dur:2.5,d:'走過留下火焰・站定時火會變大'},
 dash:{ic:'衝',nm:'星辰衝鋒',tags:['ring','phys','inst'],r:'r',base:134,bk:0.7,cd:2.5,rad:34,d:'衝向最近的敵人・沿路都受傷'},
 totem:{ic:'騰',nm:'守衛圖騰',tags:['minion','fire','dur'],r:'r',base:29,cd:6,n0:1,dur:8,d:'放置圖騰・每次連發 3 顆火彈・追加的 40% 傷害'},
 blackhole:{ic:'洞',nm:'黑洞',tags:['area','chaos','dur'],r:'r',base:49,cd:4,rad:85,dur:3,d:'吸住敵人・持續傷害'},
 beam:{ic:'束',nm:'旋轉光束',tags:['orbit','light','dur'],r:'r',base:19,bk:2,rad:220,d:'兩道光束繞著你掃射'},
 // D6：光環、詛咒（dp：帳號打通第幾張地圖後，首領才會掉）
 fireaura:{ic:'灼',nm:'灼熱光環',tags:['aura','fire','dur'],r:'c',dp:1,base:7.5,bk:1.9,cd:0.5,rad:115,d:'持續灼燒身邊敵人'},
 frostaura:{ic:'凜',nm:'霜寒領域',tags:['aura','cold','dur'],r:'c',dp:1,base:5,bk:2.6,cd:0.5,rad:150,d:'持續傷害身邊敵人・冰緩'},
 stormaura:{ic:'霆',nm:'雷霆光環',tags:['aura','light','inst'],r:'r',dp:2,base:38,cd:0.3,n0:3,rad:175,d:'不斷電擊身邊生命最低的敵人'},
 weak:{ic:'衰',nm:'衰弱詛咒',tags:['curse','chaos','dur'],r:'c',dp:1,base:12,cd:3,rad:160,dur:4,d:'附近敵人：受傷 ×1.3・傷害 −20%'},
 rot:{ic:'腐',nm:'腐化詛咒',tags:['curse','chaos','dur'],r:'r',dp:2,base:35,bk:1.8,cd:3.5,rad:140,dur:5,d:'持續傷害・死亡時傳給 3 名敵人'},
 mark:{ic:'印',nm:'凋零印記',tags:['curse','phys','inst'],r:'r',dp:3,base:140,bk:0.7,cd:3,dur:6,d:'標記生命最高的敵人：受傷 ×1.6・死亡時炸開，其他技能冷卻 −1 秒'},
 // D6：觸發、反擊（不會自己施放，cd 是內建冷卻）
 counter:{ic:'反',nm:'反擊新星',tags:['trig','phys','inst'],r:'c',dp:1,pas:1,base:48,bk:2.5,cd:0.5,rad:130,d:'受擊時：爆發衝擊波・至少每 3 秒一次'},
 deathburst:{ic:'爆',nm:'死亡爆裂',tags:['trig','fire','inst'],r:'c',dp:2,pas:1,base:73,cd:0.1,rad:60,d:'技能擊殺時：25% 機率引爆屍體・擊中首領時：每秒引爆一次'},
 critbolt:{ic:'鳴',nm:'暴擊雷鳴',tags:['trig','light','inst'],r:'r',dp:3,pas:1,base:112,bk:1.5,cd:0.3,n0:3,d:'其他技能暴擊時：閃電連鎖 3 名敵人'},
 frostarmor:{ic:'甲',nm:'寒霜護甲',tags:['trig','cold','dur'],r:'r',dp:2,pas:1,base:50,bk:2.5,cd:1.5,rad:150,d:'受擊時：傷害身邊敵人・凍住 1 秒・至少每 3 秒一次'},
 vengeance:{ic:'仇',nm:'復仇',tags:['trig','chaos','dur'],r:'r',dp:4,pas:1,base:38,bk:2.5,cd:3,rad:180,d:'每 3 秒爆發一次・期間受傷越多越痛'},
 combo:{ic:'連',nm:'星辰連擊',tags:['trig','light','inst'],r:'l',dp:4,pas:1,base:42,cd:0,n0:5,rad:45,d:'其他技能每施放 6 次：降下 5 道星光'},
 // 第二批：近戰環、投射物
 whirl:{ic:'旋',nm:'旋風',tags:['ring','phys','dur'],r:'c',dp:1,base:4,cd:0.3,rad:95,d:'不停揮砍身邊敵人・移動中傷害 ×1.5'},
 quake:{ic:'震',nm:'裂地',tags:['ring','phys','inst'],r:'c',dp:2,base:13.5,bk:1.3,cd:1.8,rad:120,d:'震開身邊敵人・外圈再震一次'},
 frostcleave:{ic:'凍',nm:'霜刃迴旋',tags:['ring','cold','inst'],r:'c',dp:1,base:15,cd:1,rad:140,d:'朝最近的敵人橫掃半圈・冰緩'},
 thunderstomp:{ic:'踏',nm:'雷鳴踏擊',tags:['ring','light','inst'],r:'r',dp:3,base:18,cd:1.4,rad:115,d:'踏擊身邊一圈敵人・感電'},
 flamespin:{ic:'旋',nm:'熾焰旋舞',tags:['ring','fire','dur'],r:'r',dp:2,base:5,cd:0.4,rad:95,d:'火圈旋轉・沿路留下火焰'},
 reaper:{ic:'鐮',nm:'蝕骨鐮',tags:['ring','chaos','inst'],r:'l',dp:5,base:37,bk:1.2,cd:2.2,rad:150,d:'揮砍一大圈・斬殺生命低於 15% 的敵人・首領除外'},
 homing:{ic:'追',nm:'追蹤箭',tags:['proj','phys','inst'],r:'c',dp:1,base:26,cd:0.8,n0:3,d:'自動追蹤敵人'},
 icelance:{ic:'錐',nm:'冰錐',tags:['proj','cold','inst'],r:'c',dp:2,base:23,cd:0.6,n0:2,d:'貫穿直線・冰緩・已冰緩的凍住 0.8 秒'},
 fireball:{ic:'焰',nm:'火球',tags:['proj','fire','inst'],r:'c',dp:1,base:67,cd:1.1,n0:1,rad:55,d:'命中後爆炸・波及周圍'},
 venom:{ic:'鏢',nm:'毒鏢',tags:['proj','chaos','dur'],r:'r',dp:3,base:21,cd:1,n0:5,d:'扇形射出毒鏢・必定中毒'},
 spear:{ic:'槍',nm:'雷槍',tags:['proj','light','inst'],r:'r',dp:4,base:43,cd:0.9,n0:2,d:'高速貫穿直線・感電'},
 barrage:{ic:'彈',nm:'星屑彈幕',tags:['proj','phys','inst'],r:'r',dp:2,base:15,cd:0.12,n0:1,d:'對最近的敵人快速連射'},
 shadowknife:{ic:'影',nm:'暗影飛刀',tags:['proj','chaos','inst'],r:'l',dp:4,base:27,cd:1,n0:3,d:'命中後影子補一刀・70% 傷害'},
 // 第二批：光束、連鎖
 searbeam:{ic:'灼',nm:'灼熱光束',tags:['chain','fire','dur'],r:'c',dp:1,base:7,cd:0.2,d:'光束貫穿直線・照同一目標越久越痛，最多 ×3'},
 frostchain:{ic:'晶',nm:'冰晶連鎖',tags:['chain','cold','inst'],r:'c',dp:2,base:19,bk:2.6,cd:1.2,n0:5,rad:22,d:'冰晶連鎖・冰緩・每跳一次範圍更大'},
 vine:{ic:'藤',nm:'毒藤',tags:['chain','chaos','dur'],r:'r',dp:3,base:22,bk:1.4,cd:0.5,n0:6,dur:4,d:'綁住附近敵人・其中一名死亡時其餘受爆發傷害'},
 prism:{ic:'稜',nm:'稜光折射',tags:['chain','light','inst'],r:'r',dp:4,base:70,cd:0.8,n0:4,d:'命中後折射成 4 道光・各 70% 傷害'},
 hook:{ic:'鉤',nm:'鎖鏈鉤',tags:['chain','phys','inst'],r:'c',dp:2,base:101,cd:1.4,n0:1,d:'把遠處一群敵人拉到身邊'},
 // 第二批：軌道（不用施放，一直繞著你轉）
 bladestorm:{ic:'刃',nm:'刀刃風暴',tags:['orbit','phys','dur'],r:'c',dp:1,base:5.5,bk:1.2,n0:6,rad:95,d:'小刀高速環繞'},
 frostorb:{ic:'衛',nm:'冰晶衛星',tags:['orbit','cold','dur'],r:'r',dp:3,base:22,bk:1.7,n0:3,rad:105,d:'冰晶環繞・每秒射出冰片・冰緩'},
 ballorb:{ic:'球',nm:'雷球',tags:['orbit','light','dur'],r:'r',dp:3,base:28,bk:2,n0:2,rad:115,d:'雷球環繞・觸敵時放電跳向另一名'},
 voidmoon:{ic:'月',nm:'暗月',tags:['orbit','chaos','dur'],r:'l',dp:5,base:32,bk:1.9,n0:1,rad:160,d:'巨大暗月環繞・吸引附近敵人'},
 // 第二批：召喚、圖騰、砲塔
 turret:{ic:'砲',nm:'雷砲塔',tags:['minion','light','inst'],r:'c',dp:1,base:24,cd:8,n0:2,dur:10,d:'放置 2 座砲塔・電彈連鎖 2 次・感電・追加的 40% 傷害'},
 ballista:{ic:'弩',nm:'弩砲台',tags:['minion','phys','inst'],r:'r',dp:3,base:83,cd:8,n0:1,dur:10,d:'放置遠程弩砲・貫穿整排敵人・追加的 40% 傷害'},
 fireelem:{ic:'炎',nm:'火焰元素',tags:['minion','fire','dur'],r:'r',dp:2,base:23,cd:0.5,n0:1,rad:60,d:'衝向敵人・沿路留下火焰'},
 golem:{ic:'偶',nm:'冰霜傀儡',tags:['minion','cold','dur'],r:'c',dp:2,base:30,bk:1.3,cd:0.6,n0:1,rad:70,d:'擋在你前方・重擊敵人・冰緩'},
 wisps:{ic:'魂',nm:'幽魂',tags:['minion','chaos','inst'],r:'c',dp:1,base:22,cd:1.5,n0:4,d:'自動追敵・自爆'},
 wolves:{ic:'狼',nm:'星辰狼群',tags:['minion','phys','dur'],r:'r',dp:4,base:14.5,cd:0.6,n0:3,d:'三隻狼追咬敵人・波及旁邊'},
 spider:{ic:'蛛',nm:'毒蛛巢',tags:['minion','chaos','dur'],r:'l',dp:5,base:11.5,cd:8,n0:1,dur:8,d:'不斷生出小蜘蛛・咬到會中毒・追加的 40% 傷害'},
 rift:{ic:'裂',nm:'歸墟裂口',tags:['proj','chaos','dur'],r:'l',ab:1,base:10,cd:5,dur:4,d:'在敵群中撕開裂口・朝四周亂射'},
 mirror:{ic:'鏡',nm:'鏡像分身',tags:['minion','chaos','inst'],r:'l',base:0.8,cd:1.6,d:'複製另外兩個主動技能・80% 傷害・放置型除外'},
};
export const SU={
 brutal:{nm:'殘暴',r:'c',tags:['phys'],m:{more:1.4},d:'傷害 ×1.4'},
 elem:{nm:'元素集中',r:'c',tags:['fire','cold','light'],m:{more:1.35},d:'傷害 ×1.35'},
 haste:{nm:'速射',r:'c',m:{spd:30},d:'技能速度 +30%'},
 wide:{nm:'擴大',r:'c',tags:['area','ring','orbit','aura','curse'],m:{area:40},d:'範圍 +40%'},
 conc:{nm:'濃縮',r:'c',tags:['area','ring','aura'],m:{area:-30,more:1.45},d:'傷害 ×1.45・範圍 −30%'},
 split:{nm:'分裂',r:'c',tags:['proj'],m:{proj:2,more:0.75},d:'投射物 +2・傷害 ×0.75'},
 pierce:{nm:'穿透',r:'c',tags:['proj'],m:{pierce:2},d:'穿透 +2'},
 chainp:{nm:'連鎖',r:'r',tags:['proj','chain'],m:{chain:2},d:'連鎖 +2'},
 orbs:{nm:'星環',r:'c',tags:['orbit'],m:{orb:2,more:0.9},d:'軌道物 +2・傷害 ×0.9'},
 legion:{nm:'軍團',r:'r',tags:['minion'],m:{minion:3,more:0.75},d:'召喚物 +3・傷害 ×0.75'},
 burst:{nm:'爆裂',r:'r',m:{explode:30},d:'擊殺時：30% 機率爆炸・敵人最大生命 10% 的傷害'},
 ignite:{nm:'點燃',r:'c',m:{ign:35},d:'擊中時：35% 機率點燃'},
 chill:{nm:'冰緩',r:'c',m:{chill:40},d:'擊中時：40% 機率冰緩'},
 shock:{nm:'感電',r:'c',m:{shock:30},d:'擊中時：30% 機率感電'},
 crit:{nm:'精準',r:'c',m:{crit:20},d:'暴擊率 +20%'},
 lethal:{nm:'致命',r:'r',m:{critm:150},d:'暴擊傷害 +150%'},
 leech:{nm:'吸血',r:'c',m:{leech:1},d:'吸血 1%'},
 blood:{nm:'血祭',r:'l',m:{more:1.6,hpPen:15},d:'傷害 ×1.6・最大生命 −15%'},
 over:{nm:'過載',r:'l',m:{cd:2,more:2.8},d:'傷害 ×2.8・冷卻時間 ×2'},
 near:{nm:'近身',r:'c',m:{near:1.5},d:'近處敵人：傷害 ×1.5'},
 snipe:{nm:'狙擊',r:'c',m:{far:1.5},d:'遠處敵人：傷害 ×1.5'},
 exec:{nm:'處決',r:'r',m:{exec:2.4},d:'生命低於 30% 的敵人：傷害 ×2.4'},
 boss:{nm:'屠王',r:'r',m:{boss:1.6},d:'精英與首領：傷害 ×1.6'},
 abyss:{nm:'深淵共鳴',r:'l',m:{lmore:8},d:'每過一層：傷害 ×1.08'},
 echo:{nm:'多重施放',r:'l',tags:['area','ring','chain'],m:{cast:1,more:0.78},d:'施放兩次・傷害 ×0.78'},
 // D4：觸發
 kcast:{nm:'擊殺施放',r:'r',m:{kcast:16},d:'擊殺時：16% 機率再施放一次'},
 hcast:{nm:'受傷施放',r:'c',m:{hcast:1,more:1.1},d:'傷害 ×1.1・受擊時：再施放一次'},
 dcast:{nm:'衝鋒施放',r:'c',m:{dcast:1},d:'星辰衝鋒時：再施放一次'},
 // 移動
 moving:{nm:'疾行之力',r:'c',m:{mv:1.3},d:'移動中：傷害 ×1.3'},
 still:{nm:'靜止護盾',r:'c',m:{still:1},d:'站定時：減傷 30%'},
 swift:{nm:'疾步',r:'c',m:{spd:20,mspd:15},d:'技能速度 +20%・移動速度 +15%'},
 // 轉化
 frost:{nm:'寒鋼',r:'c',tags:['phys'],m:{cvt:'cold',chill:20,more:1.1},d:'物理轉冰冷・傷害 ×1.1・擊中時：20% 機率冰緩'},
 scorch:{nm:'焚刃',r:'c',tags:['phys'],m:{cvt:'fire',ign:15,more:1.1},d:'物理轉火焰・傷害 ×1.1・擊中時：15% 機率點燃'},
 melt:{nm:'熔冰',r:'r',tags:['cold'],m:{cvt:'fire',ign:20,more:1.25},d:'冰冷轉火焰・傷害 ×1.25・擊中時：20% 機率點燃'},
 void:{nm:'虛化',r:'l',tags:['fire','cold','light'],m:{cvt:'chaos',more:1.5},d:'元素轉混沌・傷害 ×1.5'},
 // 召喚、圖騰
 frenzy:{nm:'狂奔號令',r:'c',tags:['minion'],m:{spd:40},d:'召喚物與圖騰攻擊速度 +40%'},
 feast:{nm:'食屍',r:'r',tags:['minion'],m:{feast:0.4},d:'召喚物與圖騰擊殺時：回復 0.4% 生命'},
 ward:{nm:'守護圖騰',r:'r',tags:['minion'],m:{minion:1,more:1.15},d:'召喚物與圖騰 +1・傷害 ×1.15'},
 // 投射物軌跡
 forkp:{nm:'分岔',r:'l',tags:['proj'],m:{fork:1,more:1.15},d:'第一次擊中時：分裂成 2 個・各 50% 傷害・傷害 ×1.15'},
 ret:{nm:'回返',r:'c',tags:['proj'],m:{ret:1,more:0.9},d:'飛到盡頭後折返・去回都命中・傷害 ×0.9'},
 spiral:{nm:'蛇行',r:'c',tags:['proj'],m:{spiral:1,more:1.15},d:'蛇行前進・傷害 ×1.15'},
 home:{nm:'追蹤',r:'r',tags:['proj'],m:{home:1},d:'投射物自動追蹤敵人'},
 // 範圍
 grav:{nm:'重力',r:'r',tags:['area'],m:{pull:1,more:1.1},d:'把周圍敵人拉向中心・傷害 ×1.1'},
 linger:{nm:'殘留',r:'c',tags:['area'],m:{linger:1},d:'爆炸後留下 1.5 秒地面・每秒 30% 傷害'},
 pulse:{nm:'脈衝',r:'c',tags:['ring','area'],m:{pulse:1},d:'爆發後 0.4 秒：再爆發一次・50% 傷害'},
 giant:{nm:'巨大化',r:'c',tags:['area','ring','orbit','aura'],m:{area:100,spd:-20},d:'範圍 +100%・技能速度 −20%'},
 // 通用
 quick:{nm:'迅捷',r:'c',m:{cd:0.7,more:0.85},d:'冷卻時間 ×0.7・傷害 ×0.85'},
 stack:{nm:'疊勢',r:'l',m:{stack:1,more:1.15},d:'這局每施放一次：傷害 +1%・最多 60 次・傷害 ×1.15'},
 cull:{nm:'斬殺',r:'l',m:{cull:1,more:1.25},d:'傷害 ×1.25・擊中時：斬殺生命低於 10% 的敵人・首領除外'},
 nihil:{nm:'虛無之觸',r:'l',ab:1,m:{nihil:12,more:1.2},d:'傷害 ×1.2・擊中時：12% 機率陷入虛無 3 秒・敵人受傷 +50%'},
 abd:{nm:'深淵回聲',r:'l',ab:1,m:{abd:4},d:'歸墟第 15 層起，每深一層：傷害 +4%'},
 // D6：光環、詛咒、觸發的輔助
 empower:{nm:'光環強化',r:'c',dp:1,tags:['aura'],m:{more:1.3,area:-15},d:'傷害 ×1.3・範圍 −15%'},
 sanct:{nm:'聖域',r:'r',dp:2,tags:['aura'],m:{sanct:1},d:'光環擊中時：回復 0.1% 生命'},
 hex:{nm:'詛咒蔓延',r:'c',dp:1,tags:['curse'],m:{area:40,cdur:50},d:'範圍 +40%・詛咒時間 +50%'},
 doom:{nm:'末日',r:'l',dp:3,tags:['curse'],m:{doom:1},d:'被它詛咒的敵人死亡時：必定爆炸'},
 retal:{nm:'報復',r:'c',dp:1,tags:['trig'],m:{more:1.4,cd:1.5},d:'傷害 ×1.4・冷卻時間 ×1.5'},
 reson:{nm:'連鎖反應',r:'r',dp:3,tags:['trig'],m:{retrig:30},d:'觸發時：30% 機率再觸發一次'},
 thunder:{nm:'雷擊',r:'c',m:{thunder:10},d:'擊中時：10% 機率落雷・相同傷害'},
 // 第二批輔助（k 是類別，沒有專屬圖示時用類別圖示）
 fireup:{nm:'烈焰之力',r:'c',dp:1,k:'num',tags:['fire'],m:{more:1.3},d:'傷害 ×1.3'},
 coldup:{nm:'寒冰之力',r:'c',dp:2,k:'num',tags:['cold'],m:{more:1.3},d:'傷害 ×1.3'},
 lightup:{nm:'雷霆之力',r:'c',dp:3,k:'num',tags:['light'],m:{more:1.3},d:'傷害 ×1.3'},
 chaosup:{nm:'混沌之力',r:'c',dp:4,k:'num',tags:['chaos'],m:{more:1.3},d:'傷害 ×1.3'},
 heavy:{nm:'重擊',r:'c',dp:5,k:'num',m:{more:1.25,spd:-10},d:'傷害 ×1.25・技能速度 −10%'},
 tempo:{nm:'節拍',r:'r',dp:1,k:'num',m:{spd:45},d:'技能速度 +45%'},
 hone:{nm:'精進',r:'r',dp:2,k:'num',m:{lv:2},d:'技能等級 +2'},
 master:{nm:'極意',r:'l',dp:3,k:'num',m:{lv:4,cd:1.1},d:'技能等級 +4・冷卻時間 ×1.1'},
 hawk:{nm:'鷹眼',r:'r',dp:4,k:'num',m:{crit:15,critm:50},d:'暴擊率 +15%・暴擊傷害 +50%'},
 assassin:{nm:'暗殺',r:'l',dp:5,k:'num',m:{crit:30,critm:60},d:'暴擊率 +30%・暴擊傷害 +60%'},
 amp:{nm:'強化',r:'c',dp:1,k:'num',m:{more:1.2},d:'傷害 ×1.2'},
 cool:{nm:'冷卻縮減',r:'c',dp:2,k:'num',m:{cd:0.8},d:'冷卻時間 ×0.8'},
 instup:{nm:'瞬爆',r:'c',dp:3,k:'num',tags:['inst'],m:{more:1.3},d:'傷害 ×1.3'},
 durup:{nm:'綿延',r:'c',dp:4,k:'num',tags:['dur'],m:{more:1.3},d:'傷害 ×1.3'},
 projup:{nm:'投射強化',r:'c',dp:5,k:'num',tags:['proj'],m:{more:1.25,pierce:1},d:'傷害 ×1.25・穿透 +1'},
 ringup:{nm:'刃風',r:'c',dp:1,k:'num',tags:['ring'],m:{more:1.25,area:15},d:'傷害 ×1.25・範圍 +15%'},
 chainup:{nm:'導電',r:'c',dp:2,k:'num',tags:['chain'],m:{more:1.2,chain:1},d:'傷害 ×1.2・連鎖 +1'},
 orbitup:{nm:'星軌',r:'c',dp:3,k:'num',tags:['orbit'],m:{more:1.2,spd:20},d:'傷害 ×1.2・轉速 +20%'},
 minionup:{nm:'統御',r:'c',dp:4,k:'num',tags:['minion'],m:{more:1.3},d:'傷害 ×1.3'},
 curseup:{nm:'惡咒',r:'r',dp:5,k:'num',tags:['curse'],m:{more:1.3,cdur:30},d:'傷害 ×1.3・詛咒時間 +30%'},
 trigup:{nm:'機關',r:'c',dp:1,k:'num',tags:['trig'],m:{more:1.3,cd:0.85},d:'傷害 ×1.3・冷卻時間 ×0.85'},
 fresh:{nm:'先制',r:'c',dp:2,k:'num',m:{vs_full:1.6},d:'滿血的敵人：傷害 ×1.6'},
 charge:{nm:'蓄力',r:'c',dp:3,k:'num',m:{stl:1.4},d:'站定時：傷害 ×1.4'},
 bossup:{nm:'破甲',r:'c',dp:4,k:'num',m:{boss:1.35,crit:5},d:'精英與首領：傷害 ×1.35・暴擊率 +5%'},
 multi:{nm:'多重投射',r:'r',dp:5,k:'form',tags:['proj'],m:{proj:4,more:0.65},d:'投射物 +4・傷害 ×0.65'},
 bigshot:{nm:'巨型投射物',r:'c',dp:1,k:'form',tags:['proj'],m:{psz:8,more:1.1},d:'投射物變大・傷害 ×1.1'},
 longshot:{nm:'遠射',r:'c',dp:2,k:'form',tags:['proj'],m:{prng:1.5,far:1.4},d:'飛行距離 +50%・遠處敵人：傷害 ×1.4'},
 pierceall:{nm:'貫穿',r:'r',dp:3,k:'form',tags:['proj'],m:{pierce:5,more:1.2},d:'穿透 +5・傷害 ×1.2'},
 allshot:{nm:'環射',r:'r',dp:4,k:'form',tags:['proj'],m:{proj:4,all:1,more:1.05},d:'投射物 +4・傷害 ×1.05・朝四面八方射出'},
 echoproj:{nm:'連射',r:'r',dp:5,k:'form',tags:['proj'],m:{cast:1,more:0.72},d:'施放兩次・傷害 ×0.72'},
 overcharge:{nm:'超導',r:'l',dp:1,k:'form',tags:['chain'],m:{chain:4,more:0.9},d:'連鎖 +4・傷害 ×0.9'},
 wideplus:{nm:'廣域',r:'r',dp:2,k:'form',tags:['area', 'ring'],m:{area:70,more:0.95},d:'範圍 +70%・傷害 ×0.95'},
 pinpoint:{nm:'精準落點',r:'c',dp:3,k:'form',tags:['area'],m:{area:-20,more:1.3,crit:10},d:'傷害 ×1.3・暴擊率 +10%・範圍 −20%'},
 scorchearth:{nm:'焦土',r:'r',dp:4,k:'form',tags:['area'],m:{linger:1,ign:20,more:1.05},d:'爆炸後留下地面・傷害 ×1.05・擊中時：20% 機率點燃'},
 orbitplus:{nm:'星群',r:'r',dp:5,k:'form',tags:['orbit'],m:{orb:3,more:0.8},d:'軌道物 +3・傷害 ×0.8'},
 orbitfast:{nm:'疾轉',r:'c',dp:1,k:'form',tags:['orbit'],m:{spd:50,more:0.9},d:'轉速 +50%・傷害 ×0.9'},
 orbitwide:{nm:'遠軌',r:'c',dp:2,k:'form',tags:['orbit'],m:{area:50},d:'範圍 +50%'},
 swarm:{nm:'群集',r:'c',dp:3,k:'form',tags:['minion'],m:{minion:2,more:0.78},d:'召喚物 +2・傷害 ×0.78'},
 elite:{nm:'精銳',r:'r',dp:4,k:'form',tags:['minion'],m:{minion:-1,more:2},d:'傷害 ×2・召喚物 −1'},
 twincast:{nm:'雙重施放',r:'l',dp:5,k:'form',m:{cast:1,more:0.83,cd:1.2},d:'施放兩次・傷害 ×0.83・冷卻時間 ×1.2'},
 ringtwin:{nm:'迴刃',r:'r',dp:1,k:'form',tags:['ring'],m:{cast:1,more:0.7},d:'施放兩次・傷害 ×0.7'},
 tcrit:{nm:'暴擊施放',r:'r',dp:2,k:'trig',m:{tcrit:35},d:'暴擊時：35% 機率再施放一次'},
 ttime:{nm:'定時施放',r:'c',dp:3,k:'trig',m:{ttime:3,more:1.1},d:'傷害 ×1.1・每 3 秒：額外施放一次'},
 pulse2:{nm:'律動',r:'r',dp:4,k:'trig',m:{ttime:1.5,more:0.7},d:'每 1.5 秒：額外施放一次・傷害 ×0.7'},
 tlink:{nm:'共振',r:'r',dp:5,k:'trig',m:{tlink:20},d:'其他技能施放時：20% 機率跟著施放・冷卻越長機率越低'},
 sync:{nm:'同調',r:'l',dp:1,k:'trig',m:{tlink:40,more:0.8},d:'其他技能施放時：40% 機率跟著施放・冷卻越長機率越低・傷害 ×0.8'},
 hunt:{nm:'獵王',r:'c',dp:2,k:'trig',m:{bspd:40},d:'首領在場：技能速度 +40%'},
 lastst:{nm:'背水',r:'c',dp:3,k:'trig',m:{lspd:50},d:'生命低於 50%：技能速度 +50%'},
 reap:{nm:'收割',r:'r',dp:4,k:'trig',m:{kcd:0.3},d:'擊殺時：冷卻 −0.3 秒，每次施放最多省一半'},
 spree:{nm:'連殺',r:'l',dp:5,k:'trig',m:{kcast:25},d:'擊殺時：25% 機率再施放一次'},
 tboss:{nm:'迎王',r:'r',dp:1,k:'trig',m:{tboss:1,more:1.25},d:'傷害 ×1.25・首領登場時：連續施放 3 次'},
 pain:{nm:'痛覺',r:'r',dp:2,k:'trig',m:{hcast:1,more:1.15,sdr:3},d:'傷害 ×1.15・減傷 3%・受擊時：再施放一次'},
 galv:{nm:'雷鋼',r:'c',dp:3,k:'elem',tags:['phys'],m:{cvt:'light',shock:15,more:1.1},d:'物理轉閃電・傷害 ×1.1・擊中時：15% 機率感電'},
 corrode:{nm:'蝕鋼',r:'c',dp:4,k:'elem',tags:['phys'],m:{cvt:'chaos',psn:15,more:1.1},d:'物理轉混沌・傷害 ×1.1・擊中時：15% 機率中毒'},
 addfire:{nm:'附火',r:'c',dp:5,k:'elem',m:{addel:'fire'},d:'多算一次火焰加成・傷害 ×1.15・擊中時：15% 機率點燃'},
 addcold:{nm:'附冰',r:'c',dp:1,k:'elem',m:{addel:'cold'},d:'多算一次冰冷加成・傷害 ×1.15・擊中時：15% 機率冰緩'},
 addlight:{nm:'附雷',r:'c',dp:2,k:'elem',m:{addel:'light'},d:'多算一次閃電加成・傷害 ×1.15・擊中時：15% 機率感電'},
 addchaos:{nm:'附毒',r:'c',dp:3,k:'elem',m:{addel:'chaos'},d:'多算一次混沌加成・傷害 ×1.15・擊中時：15% 機率中毒'},
 addphys:{nm:'附刃',r:'c',dp:4,k:'elem',m:{addel:'phys'},d:'多算一次物理加成・傷害 ×1.15・擊中時：15% 機率流血'},
 cfire:{nm:'冰火交融',r:'r',dp:5,k:'elem',tags:['fire'],m:{vs_ch:1.5},d:'冰緩的敵人：傷害 ×1.5'},
 toxbolt:{nm:'雷毒共鳴',r:'r',dp:1,k:'elem',tags:['light'],m:{vs_ps:1.6},d:'中毒的敵人：傷害 ×1.6'},
 shatter:{nm:'碎冰',r:'r',dp:2,k:'elem',tags:['phys'],m:{vs_frz:2},d:'凍住的敵人：傷害 ×2'},
 kindle:{nm:'引燃',r:'c',dp:3,k:'elem',tags:['light', 'cold'],m:{vs_ig:1.4},d:'點燃的敵人：傷害 ×1.4'},
 frostbite:{nm:'霜咬',r:'c',dp:4,k:'elem',tags:['chaos'],m:{vs_ch:1.4},d:'冰緩的敵人：傷害 ×1.4'},
 conduct:{nm:'導體',r:'c',dp:5,k:'elem',tags:['cold', 'fire'],m:{vs_sh:1.4},d:'感電的敵人：傷害 ×1.4'},
 sear:{nm:'灼傷加劇',r:'c',dp:1,k:'elem',tags:['phys'],m:{vs_ig:1.4},d:'點燃的敵人：傷害 ×1.4'},
 hexbolt:{nm:'咒雷',r:'c',dp:2,k:'elem',tags:['light', 'fire', 'cold'],m:{vs_cu:1.35},d:'受詛咒的敵人：傷害 ×1.35'},
 exploit:{nm:'趁虛',r:'r',dp:3,k:'elem',m:{vs_any:1.4},d:'有任何狀態的敵人：傷害 ×1.4'},
 woundx:{nm:'傷口感染',r:'c',dp:4,k:'elem',tags:['chaos'],m:{vs_bd:1.4},d:'流血的敵人：傷害 ×1.4'},
 ignup:{nm:'烈焰灼燒',r:'c',dp:5,k:'ail',tags:['fire'],m:{igm:1.6,ign:10},d:'點燃傷害 ×1.6・擊中時：10% 機率點燃'},
 ignmax:{nm:'焚盡',r:'r',dp:1,k:'ail',m:{ign:60,more:1.05},d:'擊中時：60% 機率點燃・傷害 ×1.05'},
 wildfire:{nm:'野火',r:'r',dp:2,k:'ail',m:{igsp:1,ign:25},d:'點燃的敵人死亡時：傳給 3 名敵人・擊中時：25% 機率點燃'},
 deepcold:{nm:'深寒',r:'c',dp:3,k:'ail',tags:['cold'],m:{vs_ch:1.35},d:'冰緩的敵人：傷害 ×1.35'},
 freeze:{nm:'凍結',r:'r',dp:4,k:'ail',m:{frz:15},d:'擊中時：15% 機率凍住 1 秒・首領除外'},
 icecrack:{nm:'冰裂',r:'r',dp:5,k:'ail',m:{frsh:1,frz:8},d:'凍住的敵人死亡時：碎裂波及周圍・擊中時：8% 機率凍住'},
 overvolt:{nm:'過電',r:'c',dp:1,k:'ail',tags:['light'],m:{shock:60},d:'擊中時：60% 機率感電'},
 arcspread:{nm:'雷擴散',r:'r',dp:2,k:'ail',m:{shsp:1,shock:25},d:'感電的敵人死亡時：傳給 3 名敵人・擊中時：25% 機率感電'},
 toxin:{nm:'淬毒',r:'c',dp:3,k:'ail',m:{psn:40},d:'擊中時：40% 機率中毒'},
 virulent:{nm:'劇毒',r:'r',dp:4,k:'ail',m:{psm:1.8,psn:20},d:'中毒傷害 ×1.8・擊中時：20% 機率中毒'},
 plague:{nm:'瘟疫',r:'r',dp:5,k:'ail',m:{pssp:1,psn:20},d:'中毒的敵人死亡時：傳給 3 名敵人・擊中時：20% 機率中毒'},
 rend:{nm:'撕裂',r:'c',dp:1,k:'ail',tags:['phys'],m:{bld:40},d:'擊中時：40% 機率流血'},
 hemo:{nm:'放血',r:'r',dp:2,k:'ail',tags:['phys'],m:{bdm:2,bld:10},d:'流血傷害 ×2・擊中時：10% 機率流血'},
 dotup:{nm:'持續加劇',r:'c',dp:3,k:'ail',m:{igm:1.3,psm:1.3,bdm:1.3,ign:10,psn:10},d:'點燃、中毒、流血傷害 ×1.3・擊中時：各 10% 機率點燃、中毒'},
 storm:{nm:'元素風暴',r:'l',dp:4,k:'ail',m:{ign:30,chill:30,shock:30,psn:30},d:'擊中時：各 30% 機率點燃、冰緩、感電、中毒'},
 thunderx:{nm:'雷殛',r:'r',dp:5,k:'ail',tags:['light'],m:{vs_sh:1.45,shock:20},d:'感電的敵人：傷害 ×1.45・擊中時：20% 機率感電'},
 minleech:{nm:'血契',r:'r',dp:1,k:'mn',tags:['minion'],m:{leech:2,feast:0.2},d:'吸血 2%・擊殺時：回復 0.2% 生命'},
 minfire:{nm:'火種',r:'c',dp:2,k:'mn',tags:['minion'],m:{ign:40,more:1.1},d:'傷害 ×1.1・擊中時：40% 機率點燃'},
 minpsn:{nm:'毒牙',r:'c',dp:3,k:'mn',tags:['minion'],m:{psn:50},d:'擊中時：50% 機率中毒'},
 minhunt:{nm:'獵殺本能',r:'r',dp:4,k:'mn',tags:['minion'],m:{boss:1.6,exec:1.5},d:'精英與首領：傷害 ×1.6・生命低於 30% 的敵人：傷害 ×1.5'},
 army:{nm:'大軍',r:'l',dp:5,k:'mn',tags:['minion'],m:{minion:4,more:0.7},d:'召喚物 +4・傷害 ×0.7'},
 claw:{nm:'利爪',r:'c',dp:1,k:'mn',tags:['minion'],m:{crit:20,critm:30},d:'暴擊率 +20%・暴擊傷害 +30%'},
 martyr:{nm:'殉爆',r:'r',dp:2,k:'mn',tags:['minion'],m:{explode:25,more:1.1},d:'傷害 ×1.1・擊殺時：25% 機率爆炸'},
 drill:{nm:'操練',r:'c',dp:3,k:'mn',tags:['minion'],m:{spd:25,more:1.1},d:'攻擊速度 +25%・傷害 ×1.1'},
 guard:{nm:'護衛',r:'c',dp:4,k:'surv',m:{sdr:6},d:'減傷 6%'},
 bulwark:{nm:'壁壘',r:'r',dp:5,k:'surv',m:{sdr:12,more:0.85},d:'減傷 12%・傷害 ×0.85'},
 vital:{nm:'生機',r:'c',dp:1,k:'surv',m:{sreg:1},d:'每秒回復 1% 生命'},
 vamp:{nm:'血宴',r:'r',dp:2,k:'surv',m:{leech:2.5,more:0.9},d:'吸血 2.5%・傷害 ×0.9'},
 soul:{nm:'噬魂',r:'c',dp:3,k:'surv',m:{feast:0.3},d:'擊殺時：回復 0.3% 生命'},
 evade:{nm:'閃身',r:'r',dp:4,k:'surv',m:{sdr:8,mspd:10},d:'減傷 8%・移動速度 +10%'},
 thorn:{nm:'荊棘',r:'c',dp:5,k:'surv',m:{hcast:1,sdr:5},d:'減傷 5%・受擊時：再施放一次'},
 undying:{nm:'再起',r:'l',dp:1,k:'surv',m:{cheat:1,more:0.95},d:'致命傷時：回到 50% 生命，每局一次・傷害 ×0.95'},
 lifeburn:{nm:'燃命',r:'r',risk:1,dp:2,k:'cost',m:{hpc:1,more:1.5},d:'傷害 ×1.5・每次施放失去 1% 目前生命'},
 glass:{nm:'玻璃大砲',r:'l',risk:1,dp:3,k:'cost',m:{vuln:30,more:1.7},d:'傷害 ×1.7・受傷 +30%'},
 ponder:{nm:'沉重',r:'c',dp:4,k:'cost',m:{spd:-25,more:1.45},d:'傷害 ×1.45・技能速度 −25%'},
 narrow:{nm:'專注',r:'c',dp:5,k:'cost',tags:['area', 'ring', 'aura', 'orbit'],m:{area:-40,more:1.5},d:'傷害 ×1.5・範圍 −40%'},
 store:{nm:'蓄能',r:'r',dp:1,k:'cost',m:{cd:1.6,more:2},d:'傷害 ×2・冷卻時間 ×1.6'},
 lone:{nm:'孤高',r:'l',risk:1,dp:2,k:'cost',m:{lone:1},d:'只插這一顆輔助：傷害 ×2'},
 fury:{nm:'狂怒',r:'r',dp:3,k:'cost',m:{lowm:2},d:'生命低於 50%：傷害 ×2'},
 steady:{nm:'穩定',r:'c',dp:4,k:'cost',m:{nocrit:1,more:1.25},d:'傷害 ×1.25・無法暴擊'},
 debt:{nm:'血債',r:'r',risk:1,dp:5,k:'cost',m:{hpPen:10,more:1.35},d:'傷害 ×1.35・最大生命 −10%'},
 lore:{nm:'學識',r:'c',dp:1,k:'eco',m:{xpk:30},d:'擊殺時：經驗 +30%'},
 sage:{nm:'博學',r:'r',dp:2,k:'eco',m:{xpk:60,more:0.9},d:'擊殺時：經驗 +60%・傷害 ×0.9'},
 grow:{nm:'成長',r:'r',dp:3,k:'eco',m:{grow:1},d:'每擊殺 100 名敵人：傷害 +1%・最多 +50%'},
 thrive:{nm:'茁壯',r:'l',dp:4,k:'eco',m:{grow:3},d:'每擊殺 100 名敵人：傷害 +3%・最多 +50%'},
 shardk:{nm:'碎晶',r:'r',dp:5,k:'eco',m:{shk:2},d:'擊殺時：2% 機率多得 1 碎片'},
 aurawide:{nm:'廣域光環',r:'c',dp:1,k:'aura',tags:['aura'],m:{area:50,more:0.9},d:'範圍 +50%・傷害 ×0.9'},
 aurafast:{nm:'光環脈動',r:'r',dp:2,k:'aura',tags:['aura'],m:{spd:40},d:'跳動速度 +40%'},
 auraleech:{nm:'汲取光環',r:'r',dp:3,k:'aura',tags:['aura'],m:{leech:1.5},d:'吸血 1.5%'},
 aurachill:{nm:'寒意光環',r:'c',dp:4,k:'aura',tags:['aura'],m:{chill:50},d:'擊中時：50% 機率冰緩'},
 cursedeep:{nm:'詛咒加深',r:'r',dp:5,k:'aura',tags:['curse'],m:{cfx:1.5},d:'衰弱詛咒增傷 ×1.5'},
 cursefast:{nm:'速咒',r:'c',dp:1,k:'aura',tags:['curse'],m:{cd:0.7},d:'冷卻時間 ×0.7'},
 cursepsn:{nm:'咒毒',r:'c',dp:2,k:'aura',tags:['curse'],m:{psn:50},d:'擊中時：50% 機率中毒'},
 brand:{nm:'烙印',r:'r',dp:3,k:'aura',tags:['curse'],m:{more:1.4,cdur:30},d:'傷害 ×1.4・詛咒時間 +30%'},
};
export const SKK=Object.keys(SK),SUK=Object.keys(SU);
// 常駐召喚物與軌道不用施放；放置型的副本不會留在場上
export const PERM=new Set(['skel','wolves','golem','fireelem']),PLACED=new Set(['turret','ballista','spider','totem','rift']);
export const NOCAST=id=>SK[id].tags[0]==='orbit'||PERM.has(id);
// 靠施放才有用的輔助，不給不用施放的技能與觸發技能
const CASTK=['cast','hcast','kcast','dcast','tlink','ttime','tcrit','tboss','kcd','stack','hpc'];
export const needCast=u=>CASTK.some(k=>k in SU[u].m);
// 砲塔類：場上常駐，一次放滿；冷卻時間的加減改算在射擊間隔
export const TOWER=new Set(['turret','ballista','spider','totem']);
// 標籤對得上、但插了沒作用的組合
const CHL=['nova','icelance','frostorb','golem','frostchain','frostcleave','frostaura','frostarmor'],SHK=['ballorb','spear','turret','thunderstomp'],THRU=['boomer','icelance','spear'],GND=['trail','blackhole','poison'];
const NOFIT={pierce:THRU,pierceall:THRU,chainp:THRU,ret:['boomer','fireball'],home:['homing'],grav:['trail','blackhole'],linger:GND,scorchearth:GND,pulse:[...GND,'dash'],chill:CHL,aurachill:CHL,freeze:['frostarmor'],shock:SHK,overvolt:SHK,dcast:['dash'],cursedeep:['mark','rot'],over:['critbolt','deathburst'],store:['critbolt','deathburst','combo'],retal:['critbolt','deathburst','combo'],
 legion:['mirror'],ward:['mirror'],swarm:['mirror'],army:['mirror'],elite:['mirror','turret','ballista','spider','totem','golem','fireelem']};
// 跟技能上已插的輔助互斥：穩定無法暴擊，暴擊類就白插；孤高要獨自一顆
const CRITS=['crit','lethal','hawk','assassin','claw','tcrit'];
export const clash=(u,sup)=>u==='lone'?sup.length>0:u==='steady'?sup.some(k=>CRITS.includes(k)):CRITS.includes(u)&&sup.includes('steady');
// 打不到遠處（260 以外）的技能，不給狙擊
const SHORT=id=>['ring','orbit','aura'].includes(SK[id].tags[0])||['nova','trail','counter','frostarmor','vengeance','weak','rot','golem','fireelem'].includes(id);
export const fits=(u,id)=>{const s=SU[u];return(!s.tags||s.tags.some(t=>SK[id].tags.includes(t)))&&!(NOFIT[u]&&NOFIT[u].includes(id))&&!(u==='snipe'&&SHORT(id))&&!((NOCAST(id)||TOWER.has(id)||SK[id].pas)&&needCast(u))};
globalThis.SUCAT=Object.fromEntries(SUK.filter(k=>SU[k].k).map(k=>[k,SU[k].k]));
// 只在歸墟之下第 30 層解鎖的技能與輔助
export const ABU=[...SKK,...SUK].filter(k=>(SK[k]||SU[k]).ab);
// pt 特質由弱到強，依 PT_LV 的英雄等級開放；main 是沒帶回時展示的那一個（預設第 1 個）
export const PT_LV=[0,3,8];
export const HE={
 lamp:{nm:'提燈人',c:'#ffcf5c',ti:'燈塔學徒',qt:'跟著光走，\n別離我太遠，\n水會再合起來。',sig:'homing',awk:['燈塔','每 8 秒：光束掃過全場一圈・追蹤箭 20 倍傷害'],sec:1,aff:[],pt:[['回光','生命低於 30%：回復 30% 生命・每層一次'],['拾星','顆數最多的共鳴多算 1 顆・追蹤箭 +2 支'],['燈火','每顆寶石：傷害 +10%・減傷 3.5%・最多 15 顆']]},
 ash:{nm:'餘燼祭司',c:'#ff9f45',ti:'廟裡最後的守火人',qt:'那晚大家都去堵門，\n叫我把火顧好。\n我一直顧到現在。',un:[1,300],sig:'orb',awk:['燼環','焚身中每 0.5 秒：身邊敵人受火球 4 倍傷害'],sec:2,aff:['fire','orbit'],pt:[['餘燼','每擊殺 20 名敵人：餘燼 +1・每顆減傷 4%・最多 5 顆'],['焚身','餘燼上限變 10 顆・集滿時：8 秒傷害 ×2・技能速度 +50%']]},
 blood:{nm:'血誓者',c:'#ff5a6e',ti:'最後一名船員',qt:'說好要一起回去的。\n名牌還沒找齊，\n我不上去。',un:[2,900],sig:'slash',awk:['血爆','血誓滿層時：引爆環斬 12 倍傷害・耗去一半層數'],sec:5,aff:['ring','phys'],main:2,pt:[['嗜血','擊殺時：回復 0.3% 生命'],['背水','生命越低：傷害越高・最多 ×1.5'],['血誓','擊殺時累積・每層傷害 +1.3%・減傷 0.2%・上限 100 層']]},
 twin:{nm:'日蝕雙生',c:'#b98cff',ti:'輪流醒著的兩張臉',qt:'白天歸我，\n晚上歸另一個。\n你猜，\n現在是誰在說話？',un:[3,2000],sig:'shot',awk:['日蝕','每 10 秒：四周射出 16 道光束・各散射 3 倍傷害'],sec:1,aff:['proj','cold'],main:1,pt:[['月相','減傷 50%・每 10 秒輪替一次'],['日相','傷害 ×2.4・與月相輪替'],['散射','投射物 +3']]},
 sleep:{nm:'沉眠者',c:'#7fd3ff',ti:'枕著沉船的人',qt:'小聲點，\n牠們剛睡著。\n吵醒了，你來哄。',un:[4,3500],sig:'skel',awk:['大夢','每 20 秒：全場敵人沉睡 2 秒・首領除外'],sec:3,aff:['minion','cold'],pt:[['入眠','擊中時：8% 機率沉睡 2 秒・沉睡中受傷 +50%'],['夢魘','沉睡的敵人死亡時：為你作戰 12 秒・最多 6 隻'],['護夢','每隻夢魘：傷害 +8%・減傷 5%・最多算 10 隻']]},
 walk:{nm:'深淵行者',c:'#5f86ff',ti:'刻下每一次深度的人',qt:'上去的路，我忘了。\n往下的，\n閉著眼都會走。',un:[5,5000],sig:'poison',awk:['歸途','每 10 秒：每枚刻痕落下一道暗影・各毒池 8 倍傷害'],sec:2,aff:['chaos','curse'],main:1,pt:[['耳語','擊中時：15% 機率詛咒 4 秒・敵人受傷 +30%'],['刻痕','每到一層 +1・最多 10 枚・每 4 枚毒池 +1'],['深行','每枚刻痕：傷害 +15%・減傷 5%']]},
};
export const SEAL_COST={c:600,r:1500,l:4000};
// 輔助的篩選標籤：自己的標籤，加上依效果分的用途；都不屬於就算增傷
const SUG=[['trig',/^(kcast|hcast|dcast|tcrit|ttime|tlink|tboss)$/],['crit',/^(crit|critm|tcrit)$/],['spd',/^(cast|bspd|lspd|kcd)$/],['surv',/^(leech|sreg|sdr|feast|cheat|still)$/],['grow',/^(xpk|grow|shk|stack|abd|lmore|lv)$/],['phys',/^(bld|bdm)$/],['fire',/^(ign|igsp|igm)$/],['cold',/^(chill|frz)$/],['light',/^(shock|shsp|thunder)$/],['chaos',/^(psn|psm|pssp|nihil)$/]];
export const supTags=id=>{const{tags,m}=SU[id],K=Object.keys(m),r=new Set(tags);for(const[g,x]of SUG)if(K.some(k=>x.test(k)))r.add(g);
 if(m.spd>0||m.cd<1)r.add('spd');if(m.addel)r.add(m.addel);if(![...r].some(t=>t!=='inst'&&t!=='dur')||!tags&&m.more>=1.2)r.add('dmg');return[...r]};
// 天賦樹輔星孔：每個扇區只收對應分類的輔助
export const HOLE=[['dmg','phys','ring'],['proj','chain'],['fire','cold','light'],['chaos','curse'],['minion'],['surv','aura','orbit'],['spd','area','grow'],['crit','trig']];
export const holeOk=(s,u)=>supTags(u).some(t=>HOLE[s].includes(t));
// 星譜（技能牌組）：每位英雄 3 副；星譜等級越高，收錄的寶石越常出現
export const DECK_N=3,DECK_XP=[0,3,8,15,25,40,60,85,115,150],DECK_MAX={sk:18,su:35};
export const deckLv=d=>{let l=1;while(l<DECK_XP.length&&d.xp>=DECK_XP[l])l++;return l};
// 收錄的寶石出現率：Lv 1 ×1.5 → Lv 10 ×2
export const deckMul=d=>1.5+(deckLv(d)-1)/18;
// 星屑（本局貨幣）：每局免費重抽 2 次，之後 10／20／40；封掉 5；不選這次的寶石換 5
export const FREE_RR=2,RR_COST=[10,20,40],BAN=5,SELL=5;
// 技能槽隨本局等級開啟；每 GEM_LV 級選一次寶石
export const SLOT_LV=[3,8,15,24,34],GEM_LV=5;
// s 是效果名稱，d(等級) 是數值
// 局外升級（星塵）：通用的傷害、生命只佔一部分，其他都是放大天賦樹
const tc=l=>Math.round((15+10*Math.pow(l,1.5))*Math.pow(1.12,Math.max(0,l-10)));
// 數值類強化沒有上限，後段每級再貴 12% 形成軟牆；機率、時數、輔星孔 100% 這類到頂就停
const mc20=l=>Math.round((6+4*Math.pow(l,1.6))*Math.pow(1.12,Math.max(0,l-20)));
export const META=[
 {id:'dmg',nm:'星辰之力',s:'傷害',d:v=>`×${Math.pow(1.05,v).toFixed(2)}`,max:Infinity,c:mc20},
 {id:'hp',nm:'不朽之軀',s:'最大生命',d:v=>`×${Math.pow(1.05,v).toFixed(2)}`,max:Infinity,c:mc20},
 {id:'tsm',nm:'星軌增幅',s:'星軌與星座星效果',d:v=>`+${v*5}%`,max:Infinity,c:tc},
 {id:'tcl',nm:'星座共鳴',s:'星座點滿獎勵',d:v=>`+${v*10}%`,max:Infinity,c:tc},
 {id:'res',nm:'輔星增幅',s:'輔星孔輔助效果',d:v=>`${60+v*4}%`,max:10,c:tc},
 {id:'xp',nm:'星辰智慧',s:'經驗',d:v=>`+${v*10}%`,max:5,c:l=>Math.round(10+8*Math.pow(l,1.5))},
 {id:'shard',nm:'聚晶',s:'碎片',d:v=>`+${v*10}%`,max:Infinity,c:l=>6+5*l*l},
 {id:'drop',nm:'天恩',s:'首領多一張寶石的機率',d:v=>`+${v*5}%`,max:6,c:l=>15+12*l*l},
];
// 星核：只能用星塵鑄造
export const forgeCost=n=>40*(n+1);
// 精煉沒有上限；到 REF_MAX 級有星輝加成，之後每級再貴 35%
export const REF_MAX=5,refCost=l=>Math.round(400*(l+1)*Math.pow(1.35,Math.max(0,l-REF_MAX+1)));
// 深淵契約：歸墟之下出發前自選，最多 5 條；每條獎勵 +25%、首領多掉 1 個星核材料
export const PACT=[['怪物生命 +60%','hp',.6],['怪物傷害 +40%','dmg',.4],['怪物移動速度 +25%','spd',.25],['精英怪多一倍','elite',1],['遠程怪大量增加','rng',.15],['自爆怪大量增加','bomb',.12],['首領生命 ×2','boss',1],['無法回復，換層回滿','noheal',1],['每層兩隻首領','twin',1],['無法重抽','norr',1],['每個主技能少一個輔助孔','sock',1]],PACT_MAX=5;
export const MODS=[['怪物移動速度 +10%','spd',.1],['遠程怪增加','rng',.05],['精英出現頻率 +25%','elite',.25],['怪物生命 +20%','hp',.2],['怪物傷害 +15%','dmg',.15],['自爆怪增加','bomb',.04],['怪物數量 +15%','cnt',.15]];
export const AFX=['疾速','護盾','分裂','再生'];
