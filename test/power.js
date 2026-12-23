// 天賦樹的強度：同一個帳號、同樣 60 級，只換路線，比「打木樁的傷害 × 有效生命」
import { armorRed, autoImp, autoRes, hooks, levelUp, newSlot, recalc, recommend, spawn, startRun, step } from '../src/game.js';
import { HE, SKK, SUK } from '../src/skills.js';
import { N } from '../src/tree.js';
import { talPts } from '../src/talent.js';
import { randomRoute } from './sim.js';
hooks.showOv = () => {};
export const FULLM = { dmg: 20, hp: 20, aff: 3, tsm: 10, tcl: 10, res: 10 };
const FILL = ['chain', 'nova', 'rain', 'poison', 'slash', 'shot', 'orb', 'skel'];
export const FULLG = { blaze: 8, hole: 8, gale: 8, umbra: 8, prism: 8, abyss: 8 };
export function power(h, kind, { meta = FULLM, full = true, lv = 60, glyphs = FULLG, imp = true, unsock = false, six = false } = {}) {
  S.hero = h; S.meta = { ...meta }; S.unl = [...SKK, ...SUK]; S.glyphs = { ...glyphs }; S.gsock = {}; S.rsel = {}; S.imp = {}; S.rsock = {};
  S.mc = full ? { [h]: [0, 10, 10, 10, 10, 10] } : {}; S.hxp = full ? { [h]: 1490 } : {};
  if (full && imp) autoImp(h, []);
  const rt = kind === 'rec' ? recommend(h, 200) : kind === 'rand' ? randomRoute(200) : [];
  S.routes = { [h]: [rt, [], []] }; S.tal = { [h]: rt.slice(0, full ? talPts(h) : lv) }; if (full) { if (imp) autoImp(h, rt); autoRes(h, rt); }
  const gk = Object.keys(S.glyphs), gs = S.gsock[h] = {}; rt.filter(i => N[i].t === 'glyph').forEach((i, j) => { if (gk[j]) gs[i] = gk[j]; });
  if (unsock) S.gsock[h] = {};
  G = null; startRun(0); G.silent = true; G.still = true; while (G.lv < lv) levelUp();
  // 技能槽照同一份清單補滿，避免掉落運氣影響
  const sig = HE[h].sig; G.slots = [sig, ...FILL.filter(k => k !== sig)].slice(0, six ? 6 : G.slotN).map(id => { const s = newSlot(id); s.lv = 10; return s; }); recalc(); G.defer = true;
  G.L = 6; G.d = 5; G.E = []; const b = spawn('boss'); b.x = 60; b.y = 0; b.spd = 0; b.hp = b.mhp = 1e12; b.dmg = 0;
  for (let i = 0; i < 20 * 60; i++) { G.lt = 0; G.spawnAcc = -99; G.eliteT = 99; G.hp = G.mhp; step(1 / 60); }
  const dps = (1e12 - b.hp) / 20, ehp = G.mhp / (1 - armorRed(P.armor)) / P.x_taken;
  G = null;
  return { dps, ehp, p: dps * ehp };
}
