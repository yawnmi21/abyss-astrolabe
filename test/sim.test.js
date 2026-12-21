import { describe, expect, it } from 'vitest';
import { sim } from './sim.js';
import { skillTest } from './balance.js';
import { SK } from '../src/skills.js';
// 平衡驗收：一局快節奏、靠局外升級越撐越遠
const HIGH = { meta: { dmg: 20, hp: 20, pts: 5, map: 3, aff: 3, xp: 5 }, glyphs: { blaze: 8, hole: 8, gale: 8, umbra: 8, prism: 8, abyss: 8 } };
const avg = (h, o) => { const rs = [1, 2].map(() => sim(h, 1800, o)); return rs.reduce((a, r) => a + r.t, 0) / rs.length; };
describe('平衡', () => {
  for (const h of ['ash', 'twin', 'blood']) it(`${h}：沒有局外升級 3～12 分鐘內死亡，滿局外升級至少撐 2 倍久`, () => {
    const none = avg(h, {}), high = avg(h, HIGH);
    console.log(h, 'none', Math.round(none), 's  high', Math.round(high), 's');
    expect(none).toBeGreaterThan(180); expect(none).toBeLessThan(720);
    expect(high).toBeGreaterThan(none * 2);
  });
  it('技能之間的清怪差距不超過 3 倍、打王都在 35 秒內', () => {
    const r = Object.keys(SK).map(id => skillTest(id));
    const c = r.map(x => x.clear);
    expect(Math.max(...c) / Math.min(...c)).toBeLessThan(3);
    expect(Math.max(...r.map(x => x.boss))).toBeLessThan(35);
  });
});
