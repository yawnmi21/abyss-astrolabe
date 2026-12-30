// 平衡量測工具：技能對比（清怪、打王）與整局節奏
import { SK } from '../src/skills.js';
import { hooks, newSlot, recalc, spawn, startRun, step } from '../src/game.js';
import { bossHp } from '../src/boss.js';
hooks.showOv = () => {};
// 同條件比技能：不點天賦、技能固定 5 級、英雄不會死
export function skillTest(id, L = Number(process.env.TL || 5), sec = 60, BL = 2) {
  S.hero = 'blood'; S.meta = {}; S.routes = {}; for (const k of ['tal', 'imp', 'mast', 'gsock', 'rsock', 'glyphs', 'refine', 'hxp', 'mc']) S[k] = {}; G = null; startRun(0); G.silent = G.defer = true;
  G.still = true; G.L = L; G.slots = [newSlot(id)]; G.slots[0].lv = 5; recalc();
  for (let i = 0; i < sec * 60; i++) { G.lt = 0; G.hp = G.mhp; step(1 / 60); }
  const clear = G.kills;
  // 打王：場上只有一隻首領
  G.L = BL; G.d = BL - 1; G.E = []; G.Mn.forEach(m => { m.x = 0; m.y = 0; }); const b = spawn('boss'); b.x = 120; b.y = 0; b.spd = 0; b.hp = b.mhp /= bossHp();
  let t = 0; while (b.hp > 0 && t < 60) { G.lt = 0; G.spawnAcc = -99; G.eliteT = 99; G.hp = G.mhp; step(1 / 60); t += 1 / 60; }
  G = null;
  return { clear, boss: Math.round(t * 10) / 10 };
}
