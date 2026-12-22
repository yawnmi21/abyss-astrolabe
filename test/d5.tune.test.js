import { it } from 'vitest';
import fs from 'fs';
import { sim } from './sim.js';
// TUNE_RUN=1：超深淵帶各光譜（養成完）、中期帳號各地圖、歸墟之下能撐多深
const MID = { meta: { dmg: 10, hp: 10, pts: 3, aff: 1, xp: 3, tsm: 4, tcl: 4, res: 4 }, glyphs: { blaze: 4, hole: 4, gale: 4 }, cleared: 3 };
const HIGH = { meta: { dmg: 20, hp: 20, pts: 5, aff: 3, xp: 5, tsm: 10, tcl: 10, res: 10 }, glyphs: { blaze: 8, hole: 8, gale: 8, umbra: 8, prism: 8, abyss: 8 }, full: true };
it.skipIf(!process.env.TUNE_RUN)('d5', () => {
  const out = []; const log = s => { out.push(s); fs.writeFileSync(process.env.TUNE_OUT, out.join('\n')); };
  const which = (process.env.D5 || 'hi,mid,ab').split(',');
  for (const h of ['ash', 'twin', 'blood']) {
    if (which.includes('hi')) log('high ' + h + ' ' + [0, 3, 6, 8, 10].map(t => { const r = sim(h, 1200, { ...HIGH, map: 5, tier: t }); return `T${t}:${r.win ? 'W' : 'x'}${r.t}s/L${r.layer}`; }).join(' '));
    if (which.includes('mid')) log('mid  ' + h + ' ' + [2, 3, 4].map(m => { const r = sim(h, 1200, { ...MID, map: m }); return `M${m}:${r.win ? 'W' : 'x'}${r.t}s/L${r.layer}`; }).join(' '));
    if (which.includes('ab')) { const r = sim(h, 1500, { ...HIGH, abyss: true }); log(`abyss ${h} ${r.t}s L${r.layer}`); }
  }
}, 1800000);
