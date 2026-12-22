import { it } from 'vitest';
import { writeFileSync } from 'fs';
import { newSlot, recalc, startRun, step } from '../src/game.js';
import { SK } from '../src/skills.js';
// 單一技能、同等級，跑 90 秒的擊殺數與總傷害，用來對齊新舊技能強度
it.skipIf(!process.env.TUNE_RUN)('技能強度', () => {
  const out = [];
  for (const id of Object.keys(SK)) {
    let k = 0, dm = 0;
    for (const seed of [1, 2, 3]) {
      S.hero = 'ash'; S.meta = {}; S.mc = {}; S.imp = {}; S.rsock = {}; G = null; startRun(3, 2); G.silent = true; G.god = true;
      G.slots = (id === 'mirror' ? ['mirror', 'nova'] : [id]).map(x => Object.assign(newSlot(x), { lv: 20, sup: [] })); G.slotN = G.slots.length; recalc();
      let hp0 = 0; for (let i = 0; i < 90 * 30; i++) { hp0 = G.E.reduce((a, e) => a + Math.max(0, e.hp), 0); step(1 / 30); }
      k += G.kills; G = null;
    }
    out.push(`${id.padEnd(10)} ${SK[id].r} kills ${Math.round(k / 3)}`);
  }
  writeFileSync(process.env.TUNE_OUT, out.join('\n'));
}, 300000);
