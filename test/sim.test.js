import { describe, expect, it } from 'vitest';
import { sim } from './sim.js';
import { skillTest } from './balance.js';
import { SK } from '../src/skills.js';
// 平衡驗收：一局快節奏、靠局外升級越撐越遠
// Lv 60 測試帳號：星塵全買、地圖全通關、英雄 30 級（印記與輔星孔照推薦放）、6 個 8 級星核
const HIGH = { meta: { dmg: 20, hp: 20, xp: 5, tsm: 10, tcl: 10, res: 10 }, glyphs: { blaze: 8, hole: 8, gale: 8, umbra: 8, prism: 8, abyss: 8 }, full: true };
const avg = (h, o) => { const rs = [1, 2].map(() => sim(h, 1800, o)); return rs.reduce((a, r) => a + r.t, 0) / rs.length; };
describe('平衡', () => {
  for (const h of ['ash', 'twin', 'blood']) it(`${h}：沒有局外升級 3～16 分鐘內死亡，Lv 60 測試帳號至少撐 1.5 倍久`, () => {
    const none = avg(h, {}), high = avg(h, HIGH);
    console.log(h, 'none', Math.round(none), 's  high', Math.round(high), 's');
    // 上限 16 分鐘：D6 的機制標籤（瞬發／持續）讓沒升級的英雄也多一條加成路線
    expect(none).toBeGreaterThan(180); expect(none).toBeLessThan(960);
    expect(high).toBeGreaterThan(none * 1.5);
  });
  it('技能之間的清怪差距不超過 3 倍、打王都在 35 秒內', () => {
    // 鏡像分身只會複製別的技能，單獨測沒有意義（d4.test 會搭冰環測）
    // 不單獨比的：鏡像分身只複製別的技能；觸發技能要有別的技能或受傷才會出手；衰弱詛咒、凋零印記是削弱型（d6.test 搭配測）
    const solo = ['mirror', 'deathburst', 'critbolt', 'combo', 'weak', 'mark'], hurt = ['counter', 'frostarmor', 'vengeance'];
    const r = Object.keys(SK).filter(id => !solo.includes(id)).map(id => { const l = [0, 1, 2].map(() => skillTest(id)), m = k => l.reduce((a, x) => a + x[k], 0) / 3; return { id, clear: m('clear'), boss: m('boss') }; }); // 單次誤差約 ±10%，取三次平均
    const c = r.map(x => x.clear);
    expect(Math.max(...c) / Math.min(...c)).toBeLessThan(3);
    expect(Math.max(...r.filter(x => !hurt.includes(x.id)).map(x => x.boss))).toBeLessThan(35);
  });
});
