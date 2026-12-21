import { describe, expect, it } from 'vitest';
import { sim } from './sim.js';
describe('模擬', () => {
  for (const h of ['ash', 'twin', 'blood']) it(`${h} 跑 2 分鐘不出錯`, () => {
    const r = sim(h, 120);
    expect(r.t).toBeGreaterThan(30);
  });
});
