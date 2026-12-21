import { it } from 'vitest';
import { SK } from '../src/skills.js';
import { skillTest } from './balance.js';
// TUNE='{"orb":{"base":20}}' npx vitest run test/tune.test.js --reporter=verbose
it.skipIf(!process.env.TUNE_RUN)('技能對比（調整用）', () => {
  const ov = JSON.parse(process.env.TUNE || '{}');
  for (const k in ov) Object.assign(SK[k], ov[k]);
  const out = {};
  for (const id of Object.keys(SK)) { const r = skillTest(id); out[id] = `${r.clear}/${r.boss}s`; }
  console.log(JSON.stringify(out));
});
