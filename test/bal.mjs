// 平衡檢查：npm run bal -- [新技能或輔助的 id…] [--save] [--quick]
// 量全部主技能、輔助與整局，跟 test/bal.base.json 比。--save 把這次結果存成新基準；--quick 不跑整局
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), BASE = path.join(root, 'test/bal.base.json');
const args = process.argv.slice(2), flag = f => args.includes(f), ids = args.filter(a => !a.startsWith('--')), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bal-'));
const N = Math.max(2, Math.min(16, os.cpus().length - 4)), GAMES = 4;
const src = fs.readFileSync(path.join(root, 'src/skills.js'), 'utf8'), [skSrc, suSrc] = src.split('export const SU={');
const read = s => Object.fromEntries([...s.matchAll(/^ (\w+):\{.*$/gm)].map(m => [m[1], { nm: /nm:'([^']+)'/.exec(m[0])?.[1], r: /\br:'([crl])'/.exec(m[0])?.[1] }]).filter(x => x[1].r));
const SK = read(skSrc), SU = read(suSrc), bad = ids.filter(x => !SK[x] && !SU[x]);
if (bad.length) { console.error('找不到：' + bad.join('、')); process.exit(1); }
const job = (file, env, i) => new Promise((ok, no) => { const out = path.join(dir, Object.keys(env)[0] + i + '.json'); let log = '';
  const p = spawn(process.execPath, [path.join(root, 'node_modules/vitest/vitest.mjs'), 'run', 'test/' + file], { cwd: root, env: { ...process.env, ...env, OUT: out } });
  p.stdout.on('data', d => log += d); p.stderr.on('data', d => log += d);
  p.on('close', c => c || !fs.existsSync(out) ? no(Error(log.slice(-1500))) : ok(JSON.parse(fs.readFileSync(out, 'utf8')))); });
const all = async (nm, file, env) => { const t = Date.now(); const r = await Promise.all(Array.from({ length: N }, (_, i) => job(file, env(i), i))); console.log(`${nm} ${Math.round((Date.now() - t) / 1000)} 秒`); return r; };
const med = l => { const s = [...l].sort((a, b) => a - b); return s.length ? s[s.length >> 1] : NaN; }, f = x => x.toFixed(2), RN = { c: '普通', r: '稀有', l: '傳說' };

const main = Object.assign({}, ...await all('主技能', 'bal.tune.test.js', i => ({ ZK: `${i}/${N}`, IT: '0', KT: 'melee:1,far:1,minion:1,ground:1' })));
const sup = Object.assign({}, ...await all('輔助', 'bal.tune.test.js', i => ({ CS: `${i}/${N}` })));
const link = ids.length ? await all('有沒有作用', 'link.tune.test.js', i => ({ LN: ids.join(), LI: `${i}/${N}` })) : [];
const real = {}; if (!flag('--quick')) for (const o of await all('整局', 'bal.tune.test.js', i => ({ CG: `${i}/${N}/${GAMES}` }))) for (const k in o) { real[k] ||= [0, 0]; real[k][0] += o[k][0]; real[k][1] += o[k][1]; }
const now = { main: Object.fromEntries(Object.entries(main).map(([k, v]) => [k, [v.t, +f(v.now.s)]])), sup: Object.fromEntries(Object.entries(sup).map(([k, v]) => [k, v.map(x => +f(x))])), real };
const old = fs.existsSync(BASE) ? JSON.parse(fs.readFileSync(BASE, 'utf8')) : null; let over = 0;
const grade = d => { const a = Math.abs(d - 1); if (a > 0.35) over++; return a <= 0.2 ? '過關' : a <= 0.35 ? '要有理由' : d > 1 ? '太強' : '太弱'; };

for (const x of ids) { const none = link.flatMap(o => o[x] || []), L = SK[x] ? SU : SK, me = SK[x] || SU[x]; console.log(`\n【${me.nm}】${RN[me.r]}${SK[x] ? '主技能' : '輔助'}`);
  // 跟現有同稀有度、同類型的中位數比；同類不到 3 個就只看稀有度
  if (SK[x]) { const v = now.main[x]; if (!v) console.log('  不能單獨量，只看整局'); else { const same = t => Object.keys(now.main).filter(k => k !== x && SK[k]?.r === me.r && (!t || now.main[k][0] === v[0])).map(k => now.main[k][1]), p = same(1).length > 2 ? same(1) : same(0), d = v[1] / med(p); console.log(`  強度 ${f(v[1])}，同級中位 ${f(med(p))} → ${grade(d)}`); } }
  else { const v = now.sup[x]; if (!v) console.log('  沒有能量的主技能'); else [0, 1].forEach(j => { const m = med(Object.keys(now.sup).filter(k => k !== x && SU[k].r === me.r && now.sup[k][0] > 1.05).map(k => now.sup[k][j])); console.log(`  ${j ? 3 : 1} 星 ×${f(v[j])}，同級中位 ×${f(m)} → ${v[0] <= 1.05 ? '沒有加傷（生存、成長類看整局）' : grade(v[j] / m)}`); }); }
  console.log(none.length ? `  沒作用的搭配（該擋掉）：${none.map(k => L[k].nm).join('、')}` : '  搭配都有作用'); }

if (old) {
  const ch = (a, b, lim) => a && b && Math.abs(b / a - 1) > lim, side = [];
  for (const k in now.main) if (!ids.includes(k) && ch(old.main[k]?.[1], now.main[k][1], 0.2)) side.push(`${SK[k].nm} ${f(old.main[k][1])}→${f(now.main[k][1])}`);
  for (const k in now.sup) if (!ids.includes(k) && ch(old.sup[k]?.[1], now.sup[k][1], 0.35)) side.push(`${SU[k].nm} 3 星 ×${f(old.sup[k][1])}→×${f(now.sup[k][1])}`);
  console.log('\n舊技能被牽動：' + (side.join('、') || '沒有'));
  if (Object.keys(real).length && old.real) { const H = [...new Set(Object.keys(real).map(k => k.slice(0, -1)))], add = l => l.reduce((a, b) => [a[0] + b[0], a[1] + b[1]], [0, 0]), sum = (r, h) => add(Object.keys(r).filter(k => k.slice(0, -1) === h).map(k => r[k])), sec = (r, i) => add(Object.keys(r).filter(k => k.endsWith(i)).map(k => r[k])), pc = ([w, n]) => Math.round(w / n * 100) + '%';
    // 差超過 10% 而且大於兩倍抽樣誤差才算
    const cmp = (nm, a, b) => { const p = (a[0] + b[0]) / (a[1] + b[1]), d = b[0] / b[1] - a[0] / a[1], hit = Math.abs(d) > Math.max(0.1, 2 * Math.sqrt(p * (1 - p) * (1 / a[1] + 1 / b[1]))); if (hit) over++; console.log(`  ${nm} ${pc(a)}→${pc(b)} ${hit ? (d > 0 ? '變太強' : '變太弱') : '正常'}`); };
    console.log('\n整局通關率（基準→現在）'); 
    for (const h of H) if (sum(old.real, h)[1]) cmp(h, sum(old.real, h), sum(real, h)); else console.log(`  ${h} ${pc(sum(real, h))} 新英雄`);
    '刃矢元咒召盾時運'.split('').forEach((nm, i) => cmp(nm + '扇區', sec(old.real, i), sec(real, i)));
    cmp('全部', add(Object.values(old.real)), add(Object.values(real))); }
}
if (flag('--save')) { fs.writeFileSync(BASE, JSON.stringify({ ...now, real: Object.keys(real).length ? real : old?.real || {} }) + '\n'); console.log('\n已存成新基準'); } else console.log(over ? `\n${over} 項超出範圍` : '\n都在範圍內');
fs.rmSync(dir, { recursive: true, force: true });
process.exit(over && !flag('--save') ? 1 : 0);
