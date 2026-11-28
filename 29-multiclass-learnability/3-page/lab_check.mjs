import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const M = createRequire(import.meta.url)(path.join(here, 'model.js'));
const want = JSON.parse(readFileSync(path.join(here, '..', 'data', 'lab.json'), 'utf8'));
let bad = 0;
const same = (name, got, exp) => {
  const ok = JSON.stringify(got) === JSON.stringify(exp);
  if (!ok) { bad += 1; console.log(`DIFFERENT ${name}: ${JSON.stringify(got)} want ${JSON.stringify(exp)}`); }
  return ok;
};

let cells = 0;
for (let k = 2; k <= 5; k++) for (let r = 1; r <= 4; r++) {
  const s = M.search(r, k), w = want.act1.table[`${k},${r}`];
  if (same(`act 1 k=${k} r=${r}`, { shatter: s.count, choices: s.total, first: s.first }, w)) cells++;
}
console.log(`act 1: ${cells} of 16 (k, r) counts equal`);

let cutFails = 0, filings = 0;
for (let k = 2; k <= 5; k++) for (let r = 1; r <= 4; r++) {
  const P = M.pairsOf(k), total = P.length ** r;
  for (let n = 0; n < total; n++) {
    const cands = [];
    let v = n;
    for (let i = 0; i < r; i++) { cands.unshift(P[v % P.length]); v = Math.floor(v / P.length); }
    M.mixtures(cands).filter(m => m.ok).forEach(m => {
      filings++;
      const t = M.cuts(m.filing, M.SCORES[r], k);
      const sorted = t.every((x, i) => i === 0 || t[i - 1] <= x);
      if (!sorted || M.SCORES[r].some((x, i) => M.fileBy(t, x) !== m.filing[i])) cutFails++;
    });
  }
}
console.log(`act 1: cut points checked on ${filings} achieved mixtures, ${cutFails} wrong`);
if (cutFails) bad++;

M.CASES.forEach(([eps, delta], i) => {
  const w = want.act2.cases[i];
  same(`case ${i}`, { eps, delta, m: M.goodLabels(eps, delta), every_erm: M.everyErm(eps, delta) }, { eps: w.eps, delta: w.delta, m: w.m, every_erm: w.every_erm });
});
same('prose numbers', { every_erm_005: M.everyErm(0.05, 0.05), good_005: M.goodLabels(0.05, 0.05) }, want.act2.prose_check);
same('act 2 prediction floor', Math.round(M.badFloor(120) * 1e4) / 1e4, want.act2.predict.floor);

let passes = 0, tried = 0, wrongPass = 0;
M.CASES.forEach(([eps, delta]) => {
  for (const erm of ['good', 'bad']) for (let m = M.MIN_M; m <= M.BUDGET; m++) {
    tried++;
    const j = M.judge(eps, delta, erm, m);
    if (j.verdict === 'fewest') { passes++; if (erm !== 'good' || m < j.need || m > j.need + M.MARGIN) wrongPass++; }
  }
});
console.log(`act 2: ${passes} passing settings of ${tried} (${M.CASES.length} cases × 2 ERMs × ${M.BUDGET - M.MIN_M + 1} budgets), ${wrongPass} outside the window`);
if (passes !== M.CASES.length * (M.MARGIN + 1) || wrongPass) bad++;
const defaults = M.CASES.map(([e, d]) => M.judge(e, d, 'bad', 60).verdict);
console.log(`act 2: default (team's ERM, 60 labels) verdicts: ${[...new Set(defaults)].join(', ')}`);
if (defaults.some(v => v === 'fewest')) bad++;
const good60 = M.CASES.filter(([e, d]) => M.judge(e, d, 'good', 60).verdict === 'fewest').length;
console.log(`act 2: good ERM at 60 passes ${good60} cases`);
if (good60) bad++;

let floorBreaks = 0, sum = 0;
const T = 3000;
for (let s = 0; s < T; s++) {
  const run = M.train(120, { group: new Set(), share: 0 }, 1000 + s), o = M.outcome('bad', run, { group: new Set(), share: 0 });
  sum += o.risk;
  if (o.risk < M.badFloor(120) - 1e-12) floorBreaks++;
}
console.log(`act 2: team's ERM at 120 labels over ${T} runs: mean true risk ${(sum / T).toFixed(4)} (expected ${want.act2.predict.typical}), ${floorBreaks} below the floor ${want.act2.predict.floor}`);
if (floorBreaks || Math.abs(sum / T - want.act2.predict.typical) > 0.002) bad++;

let fails = 0, runs = 0;
const eps = 0.06, m = M.goodLabels(eps, 0.01), truth = { group: new Set(Array.from({ length: 600 }, (_, i) => i + 1)), share: 600 * M.Q };
for (let s = 0; s < 20000; s++) { runs++; if (M.outcome('good', M.train(m, truth, 50000 + s), truth).risk > eps) fails++; }
console.log(`act 2: good ERM, D(A) = ${truth.share.toFixed(4)}, m = ${m}: failure rate ${(fails / runs).toFixed(4)}, exact ${((1 - truth.share) ** m).toFixed(4)}, δ = 0.01`);
if (fails / runs > 0.01 + 0.004) bad++;

console.log(bad ? `${bad} check(s) differ` : 'all checks pass');
process.exit(bad ? 1 : 0);
