import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const here = p => fileURLToPath(new URL(p, import.meta.url));
vm.runInThisContext(readFileSync(here('model.js'), 'utf8'));
const M = globalThis.CoverModel, data = JSON.parse(readFileSync(here('../data/lab_data.json'), 'utf8'));
let pass = 0, fail = 0;
const same = (name, a, b, tol = 1e-9) => {
  const ok = typeof a === 'number' ? Math.abs(a - b) <= tol : a === b;
  ok ? pass++ : fail++;
  if (!ok) console.log(`mismatch ${name}: js ${a} python ${b}`);
};
Object.entries(data.act1.sizes).forEach(([r, n], i) => same(`size ${r}`, M.gridSize(i + 1, 'min'), n));
const p = data.act2_prediction;
same('prediction base', M.fewest(0.25, 0.05), p.base);
same('prediction strict', M.fewest(0.25, 0.001), p.strict);
same('prediction base100', M.fewest(0.25, 0.05, 'min', 100), p.base100);
same('prediction strict100', M.fewest(0.25, 0.001, 'min', 100), p.strict100);
data.cases.forEach((c, i) => {
  const j = M.CASES[i];
  same(`case ${i} eps`, j.eps, c.eps); same(`case ${i} delta`, j.delta, c.delta); same(`case ${i} budget`, j.budget, c.budget);
  same(`case ${i} fewest`, M.fewest(c.eps, c.delta), c.fewest);
  same(`case ${i} depth`, M.bestM(c.fewest), c.depth);
  same(`case ${i} gap`, M.gap(c.fewest, c.depth, c.delta), c.gap, 1e-12);
  for (let m = c.fewest; m <= c.top; m++) if (M.gap(m, M.bestM(m), c.delta) > c.eps) { fail++; console.log(`case ${i} m ${m} fails in window`); }
  if (M.gap(c.fewest - 1, M.bestM(c.fewest - 1), c.delta) <= c.eps) { fail++; console.log(`case ${i} fewest-1 certifies`); }
});
data.probes.forEach(r => {
  same(`probe ${r.m} ${r.M} ${r.rule} best`, M.bestM(r.m, r.rule), r.best);
  same(`probe ${r.m} ${r.M} ${r.rule} gap`, M.gap(r.m, r.M, r.delta, r.rule), r.gap, 1e-12);
  same(`probe ${r.m} closed`, M.closedGap(r.m, r.delta), r.closed, 1e-12);
});
same('closed constant', M.CLOSED, data.closed_constant, 1e-12);
const est = M.measuredR(9900);
same('measured 9900 near 0.0126', Math.abs(est - 0.0126) < 0.0005, true);
console.log(`${pass} of ${pass + fail} checks match`);
process.exit(fail ? 1 : 0);
