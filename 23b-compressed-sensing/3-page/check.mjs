import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const M = require(path.join(here, 'model.js'));
const want = JSON.parse(readFileSync(path.join(here, '..', 'data', 'lab.json'), 'utf8'));
const r3 = v => v.map(t => Math.round(t * 1000) / 1000 + 0);
const r4 = t => Math.round(t * 10000) / 10000;
let bad = 0;
const same = (name, got, exp) => {
  const ok = JSON.stringify(got) === JSON.stringify(exp);
  if (!ok) bad += 1;
  console.log(`${ok ? 'equal' : 'DIFFERENT'} ${name}: ${JSON.stringify(got)}${ok ? '' : ` want ${JSON.stringify(exp)}`}`);
};

const a1 = want.act1, x = [0, 0, 0, 2.5, 0, 0], y = M.measure(M.ICO, x), back = M.shortest(M.ICO, y);
same('stored numbers', r3(y), a1.y);
same('smear', r3(back), a1.back);
same('smear l1 total', r4(M.l1norm(back)), a1.smear_l1);
same('smear length', r4(M.norm(back)), a1.smear_len);
const ta = [1, 0, 0, 0, 1, 0], ya = M.measure(M.ICO, ta);
same('twin stored numbers', ya.map(r4), a1.twin_y);
same('twin l1 decodes', r3(M.l1(M.ICO, ya).v), a1.twin_l1_decodes);
same('twin sparsest decodes', r3(M.sparsest(M.ICO, ya).v), a1.twin_sparsest_decodes);
const xm = [2, 0, 0], ym = M.MERCEDES[0].map((_, r) => M.MERCEDES.reduce((s, c, j) => s + c[r] * xm[j], 0));
same('mercedes y', ym.map(t => Math.round(t * 1e6) / 1e6 + 0), a1.mercedes_y);
const p = xm.map(t => t - 2 / 3);
same('touch length', r4(M.norm(p)), a1.mercedes_touch.len);

const a2 = want.act2;
same('limit', Math.round(M.LIMIT * 1e5) / 1e5, a2.limit);
for (const [name, cols] of [['three', M.ICO], ['four', M.FOUR], ['five', M.FIVE]]) {
  same(`${name} constant`, Math.round(M.constant(cols) * 1e5) / 1e5, a2[name].constant);
  same(`${name} tests`, { shortest: M.tests(cols, 'shortest'), sparsest: M.tests(cols, 'sparsest'), l1: M.tests(cols, 'l1') },
    { shortest: a2[name].tests.shortest, sparsest: a2[name].tests.sparsest, l1: a2[name].tests.l1 });
  same(`${name} shortest on 2.5 urgent`, r3(M.shortest(cols, M.measure(cols, x))), a2[name].shortest_urgent);
}
const r = M.rng(7);
let lowest = 1, unchanged = true;
for (let k = 0; k < 200; k++) {
  const d4 = M.disguise(M.FOUR, r), d3 = M.disguise(M.ICO, r), d5 = M.disguise(M.FIVE, r), nm = M.nearMiss(r);
  unchanged = unchanged && Math.abs(M.constant(d4) - M.constant(M.FOUR)) < 1e-9 && Math.abs(M.constant(d3) - M.constant(M.ICO)) < 1e-9 && Math.abs(M.constant(d5) - 0.2) < 1e-9;
  unchanged = unchanged && M.tests(d4, 'l1') === 30 && M.tests(nm, 'l1') === 30 && M.tests(d3, 'sparsest') === 30;
  lowest = Math.min(lowest, M.constant(nm));
}
same('disguised constants and tests unchanged over 200 catalogs', unchanged, true);
same('near misses stay above the limit', lowest > M.LIMIT + 0.01, true);
process.exit(bad ? 1 : 0);
