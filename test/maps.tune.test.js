import { it } from 'vitest';
import fs from 'fs';
const out = [];const log = (...a) => { out.push(a.join(' ')); fs.writeFileSync(process.env.TUNE_OUT || 'tune.out.txt', out.join('\n')); };
import { sim } from './sim.js';
// TUNE_RUN=1 npx vitest run test/maps.tune.test.js：各地圖、各光譜的通關情況（調整用）
const MID = { meta: { dmg: 10, hp: 10, pts: 3, aff: 1, xp: 3, tsm: 4, tcl: 4, res: 4 }, glyphs: { blaze: 4, hole: 4, gale: 4 }, cleared: 3 };
const HIGH = { meta: { dmg: 20, hp: 20, pts: 5, aff: 3, xp: 5, tsm: 10, tcl: 10, res: 10 }, glyphs: { blaze: 8, hole: 8, gale: 8, umbra: 8, prism: 8, abyss: 8 }, full: true };
it.skipIf(!process.env.TUNE_RUN)('地圖', () => {
  const e = sim('ash', 1500, {});
  log('endless lvAt', JSON.stringify(e.lvAt));
  for (const [nm, o] of [['none', {}], ['mid', MID], ['high', HIGH]]) for (const h of ['ash', 'twin', 'blood']) {
    const row = [];
    for (let m = 1; m <= 5; m++) { const r = sim(h, 900, { ...o, map: m }); row.push(`M${m}:${r.win ? 'W' : 'x'}${r.t}s/L${r.layer}`); }
    for (const t of [3, 6, 10]) { const r = sim(h, 900, { ...o, map: 5, tier: t }); row.push(`M5T${t}:${r.win ? 'W' : 'x'}${r.t}s/L${r.layer}`); }
    log(nm, h, row.join(' '));
  }
}, 900000);
