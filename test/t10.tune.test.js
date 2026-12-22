import { it } from 'vitest';
import fs from 'fs';
import { sim } from './sim.js';
// TUNE_RUN=1：養成完的帳號打超深淵帶光譜 10，每位英雄 5 次。目標：每位 3～4 次通關（5 次全過又很快就是太強）
const HIGH = { meta: { dmg: 20, hp: 20, pts: 5, aff: 3, xp: 5, tsm: 10, tcl: 10, res: 10 }, glyphs: { blaze: 8, hole: 8, gale: 8, umbra: 8, prism: 8, abyss: 8 }, full: true };
it.skipIf(!process.env.TUNE_RUN)('光譜 10 驗收', () => {
  const o = [];
  for (const h of (process.env.HEROES || 'ash,twin,blood').split(',')) {
    const rs = []; for (let i = 0; i < 5; i++) { const r = sim(h, 1200, { ...HIGH, map: 5, tier: 10 }); rs.push(r); }
    o.push(`${h} 通關 ${rs.filter(r => r.win).length}/5：${rs.map(r => `${r.win ? 'W' : 'x'}${r.t}s/L${r.layer}${r.win ? '' : ' ' + r.cause}`).join('，')}`);
    fs.writeFileSync(process.env.TUNE_OUT, o.join('\n'));
  }
}, 1800000);
