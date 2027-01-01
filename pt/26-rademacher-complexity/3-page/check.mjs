import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const M = require(path.join(here, 'model.js'));
const want = JSON.parse(readFileSync(path.join(here, '..', 'data', 'lab.json'), 'utf8'));
let bad = 0;
const close = (a, b) => (a === null || b === null ? a === b : Math.abs(a - b) < 1e-12);
const same = (name, got, exp, eq = (x, y) => JSON.stringify(x) === JSON.stringify(y)) => {
  const ok = eq(got, exp);
  if (!ok) bad += 1;
  console.log(`${ok ? 'equal' : 'DIFFERENT'} ${name}: ${JSON.stringify(got)}${ok ? '' : ` want ${JSON.stringify(exp)}`}`);
};
const all = (xs, ys) => xs.length === ys.length && xs.every((x, i) => close(x, ys[i]));

const p = M.proseRun();
for (const d of M.VOCABS) {
  same(`prose messages ${d}`, p.sets[d].slice(0, 3).map(x => [...x].sort((a, b) => a - b)), want.prose.head[d]);
  same(`prose l2 ${d}`, p.l2[d], want.prose.l2[d], close);
  same(`prose l1 ${d}`, p.l1[d], want.prose.l1[d], close);
  same(`extra message ${d}`, [...M.pool(d)[M.PROSE_M]].sort((a, b) => a - b), want.curves[d].extra_head);
  const rows = M.curve(d), w = want.curves[d].rows;
  for (const key of ['l2', 'l1', 'jensen', 'worst']) same(`curve ${d} ${key}`, rows.map(r => r[key]), w.map(r => r[key]), all);
  same(`curve ${d} l1 bound`, rows.map(r => r.l1Bound), w.map(r => r.l1_bound), all);
}
same('toy exact', M.toyExact(), want.toy, close);
const a2 = want.act2;
same('confidence coefficient', M.CONF, a2.conf_coef, close);
same('l1 unit', M.L1_UNIT, a2.l1_unit, close);
same('prediction certificate', M.certificate(M.CASES[0], 'l2', 4, M.BUDGET).total, a2.prediction, close);
same('vc at budget', M.vcRoute(M.BUDGET), a2.vc.at_budget, close);
const slider = [];
for (let m = M.M_MIN; m <= M.BUDGET; m += M.M_STEP) slider.push(M.vcRoute(m));
same('vc range on slider', [Math.min(...slider), Math.max(...slider)], [a2.vc.min_on_slider, a2.vc.max_on_slider], all);
M.CASES.forEach((c, k) => {
  const w = a2.cases[k];
  same(`case ${k} certificates at budget`, w.rows.map(r => M.certificate(c, r.norm, r.B, M.BUDGET).total), w.rows.map(r => r.at_budget), all);
  same(`case ${k} fewest`, w.rows.map(r => M.fewest(c, r.norm, r.B)), w.rows.map(r => r.fewest));
  const win = M.winner(c);
  same(`case ${k} winner`, [win.norm, win.B, win.fewest, win.top, win.passing], [w.winner.norm, w.winner.B, w.winner.fewest, w.winner.window_top, 1]);
  same(`case ${k} default fails`, M.certificate(c, M.DEFAULT.norm, M.DEFAULT.B, M.DEFAULT.m).total, w.default, close);
});
for (const d of M.VOCABS) {
  const r = M.mt(3), signs = Array.from({ length: 400 }, () => r.sign());
  const f2 = M.fit('l2-1', d, 400, signs), f1 = M.fit('l1-1', d, 400, signs);
  same(`fit contributions average to the value ${d}`, [f2.contrib.reduce((t, x) => t + x, 0) / 400, f1.contrib.reduce((t, x) => t + x, 0) / 400], [f2.value, f1.value], (x, y) => x.every((v, i) => Math.abs(v - y[i]) < 1e-9));
}
console.log(bad ? `${bad} different` : 'all equal');
process.exit(bad ? 1 : 0);
