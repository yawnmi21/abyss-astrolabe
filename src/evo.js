'use strict';
import './state.js';
import { SK } from './skills.js';
// ================= 技能進化 =================
// 主技能 Lv 8 以上、插著 su 指定的輔助，下一隻首領給進化卡；每局最多 2 個。打法寫在 game.js 各技能裡（看 sl.evo）
// 指定的輔助都在 BASE_SU，新帳號也拿得到；兩個主技能可以指定同一個輔助
export const EVO_LV=8,EVO_MAX=2;
export const EVO={
 homing:{nm:'天狼箭',su:'brutal',d:'命中後裂成 3 支小箭追擊・各 70% 傷害'},
 orb:{nm:'日輪',su:'orbitfast',d:'外側多一圈火球・反向旋轉・60% 傷害'},
 slash:{nm:'月蝕斬',su:'ringup',d:'再補一道更大的斬擊・半徑 ×1.4・60% 傷害'},
 shot:{nm:'雙向星雨',su:'pierce',d:'背後同時射出一排・穿透 +2'},
 skel:{nm:'骸骨禁軍',su:'claw',d:'揮砍波及更遠・波及傷害 40% → 80%'},
 poison:{nm:'深淵沼澤',su:'wide',d:'毒池數量 ×2・半徑 ×1.2'},
 chain:{nm:'天網',su:'elem',d:'閃電走到盡頭後，再連鎖一輪'},
 nova:{nm:'絕對零度',su:'addcold',d:'多爆發一次・凍住敵人 0.5 秒，首領除外'},
 rain:{nm:'天火',su:'fireup',d:'落點 ×2'},
 fireball:{nm:'炎爆',su:'bigshot',d:'第一次命中時：濺出 4 顆小火球・各 50% 傷害'},
 whirl:{nm:'風暴之眼',su:'haste',d:'半徑 ×1.2・每 4 次揮砍甩出 6 道風刃'},
 turret:{nm:'雷網',su:'crit',d:'每次開火多瞄準一名敵人'},
 boomer:{nm:'三相月',su:'rend',d:'同時擲向三個方向・另外兩邊 60% 傷害'},
 spike:{nm:'地裂',su:'sear',d:'左右各多竄出一排・60% 傷害'},
 cloud:{nm:'雷暴',su:'amp',d:'落雷處再炸開一圈・半徑 ×1.8・50% 傷害'},
 icelance:{nm:'極光',su:'addcold',d:'第一次命中時：爆開寒氣・30% 傷害'},
 fireaura:{nm:'日冕',su:'vital',d:'每 6 次跳動：爆發一次・400% 傷害'},
 frostaura:{nm:'永凍',su:'wide',d:'每 6 次跳動：爆發一次・400% 傷害，凍住 0.8 秒，首領除外'},
 golem:{nm:'霜巨人',su:'claw',d:'重擊後震出寒波・半徑 ×1.5・70% 傷害'},
 wisps:{nm:'百鬼夜行',su:'haste',d:'自爆範圍 ×1.4・自爆後再衝一次・70% 傷害'},
};
export const skn=s=>s.evo?EVO[s.id].nm:SK[s.id].nm;
// 這局還能進化的主技能，等級高的在前
const cand=()=>G.ev.length>=EVO_MAX?[]:G.slots.filter(s=>EVO[s.id]&&!s.evo).sort((a,b)=>b.lv-a.lv);
export const evoReady=()=>cand().filter(s=>s.lv>=EVO_LV&&s.sup.includes(EVO[s.id].su));
// 還缺指定輔助的主技能（free：判斷有沒有空孔）
export const evoWant=free=>cand().filter(s=>!s.sup.includes(EVO[s.id].su)&&free(s));
