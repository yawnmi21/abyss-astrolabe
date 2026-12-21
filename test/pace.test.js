import { it } from 'vitest';
import { sim } from './sim.js';
// META='{"dmg":5}' npx vitest run test/pace.test.js --reporter=verbose
it.skipIf(!process.env.TUNE_RUN)('整局節奏（調整用）', () => {
  const meta = JSON.parse(process.env.META || '{}'), glyphs = JSON.parse(process.env.GLYPHS || '{}');
  for (const h of ['ash', 'twin', 'blood']) {
    const rs = [1, 2].map(() => sim(h, 1800, { meta, glyphs }));
    console.log(h, rs.map(r => `${Math.floor(r.t / 60)}:${String(r.t % 60).padStart(2, '0')} L${r.layer} Lv${r.lv} ${r.cause} E${r.E} [${r.slots}]`).join(' | '), '層:', rs[0].layers.map(l => `${l[0]}@${l[1]}s`).join(' '));
  }
});
