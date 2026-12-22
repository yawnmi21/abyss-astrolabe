import { it } from 'vitest';
import fs from 'fs';
const out = []; const log = (...a) => { out.push(a.join(' ')); fs.writeFileSync(process.env.TUNE_OUT || 'tune.out.txt', out.join('\n')); };
import { power } from './power.js';
// TUNE_RUN=1 npx vitest run test/power.tune.test.js：推薦路線／隨便點／不點的強度，與各來源佔比（調整用）
it.skipIf(!process.env.TUNE_RUN)('power', () => {
  for (const full of [true, false]) for (const h of ['ash', 'twin', 'blood']) {
    const r = {}; for (const k of ['rec', 'rand', 'none']) r[k] = power(h, k, full ? {} : { meta: {}, full: false, lv: 40 });
    const f = x => x.toExponential(2);
    log(full ? 'full' : 'new ', h, ...['rec', 'rand', 'none'].map(k => `${k} dps ${f(r[k].dps)} ehp ${Math.round(r[k].ehp)}`), '| rec/rand', (r.rec.p / r.rand.p).toFixed(2), 'rec/none', (r.rec.p / r.none.p).toFixed(2));
  }
  // 強度來源佔比：拿掉某一項後，強度（取 log）掉多少
  for (const h of ['ash', 'twin', 'blood']) {
    const L = o => Math.log(power(h, 'rec', { six: true, ...o }).p), all = L({}), noTree = Math.log(power(h, 'none', { six: true }).p);
    const d = { tree: all - noTree, imp: all - L({ imp: false }), glyph: all - L({ unsock: true }), dust: all - L({ meta: {} }) };
    const tot = Object.values(d).reduce((a, b) => a + b, 0);
    log('share', h, Object.entries(d).map(([k, v]) => `${k} ${Math.round(v / tot * 100)}%`).join(' '));
  }
}, 900000);
