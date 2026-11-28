import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const M = createRequire(import.meta.url)(path.join(here, 'model.js'));
const want = JSON.parse(readFileSync(path.join(here, '..', 'data', 'lab.json'), 'utf8'));
let bad = 0;
const r = (v, n) => Math.round(v * 10 ** n) / 10 ** n;
const same = (name, got, exp) => {
  const ok = JSON.stringify(got) === JSON.stringify(exp);
  if (!ok) bad += 1;
  console.log(`${ok ? 'equal' : 'DIFFERENT'} ${name}${ok ? '' : `: ${JSON.stringify(got)} want ${JSON.stringify(exp)}`}`);
};

const e = M.analyse(M.EIGHT, 2);
same('eight: list', e.I, want.eight.I);
const after = M.EIGHT.slice(1), a = M.analyse(after, 2);
same('eight: list after deleting message 1', a.I.map(i => i + 1), want.eight.after_delete_1);
same('eight: distinct after deleting message 1', a.distinct, want.eight.distinct_after);
same('eight: box after deleting message 1', a.box, want.eight.box_after);
same('eight: mistakes after deleting message 1', a.errors, want.eight.errors_after);
const noisy = M.EIGHT.map(([x, y], i) => [x, i + 1 === 3 ? 0 : y]), n = M.analyse(noisy, 2);
same('eight: noise', [n.errors, n.V, n.LV], [want.eight.noise_errors, want.eight.noise_V, want.eight.noise_L_V]);

const A = M.auditor();
for (const m of [200, 1000, 2000, 5000, 10000]) {
  const s = M.analyse(A.slice(0, m), 2);
  same(`auditor m = ${m}`, { junk: s.junk, I: s.I, risk: r(0.2 - M.volume(s.box), 6), cert: r(M.certified(0, 4, m, 0.05), 4) }, want.auditor[m]);
}
const full = M.analyse(A, 2);
const flip = A.findIndex(([, y], i) => y === 1 && !full.I.includes(i + 1)) + 1;
const fl = M.analyse(A.map(([x, y], i) => [x, i + 1 === flip ? 0 : y]), 2);
same('auditor noise', { flip, L_V: r(fl.LV, 8), cert: r(M.certified(fl.LV, 4, 10000, 0.05), 4) }, want.auditor.noise);

same('size-5 scheme failures, largest misspellings dropped', M.dropOne(5), want.drop_largest_misspellings);
same('cases', M.cases().map(c => ({ d: c.d, eps: c.eps, delta: c.delta, budget: c.budget, start: c.start, k: c.k, need: c.need, need_next: c.needNext, top: c.top, cert_at_top: r(M.certified(0, c.k, c.top, c.delta), 5), start_cert: r(M.certified(0, 4 * c.d, c.start, c.delta), 4) })), want.cases);
same('one run per case', M.cases().map((c, i) => r(M.oneRun(c, c.need, 300 + i), 6)), want.one_run);
same('labels', Object.fromEntries([4, 5, 6, 7, 8, 12].map(k => [k, M.minLabels(k, 0.05, 0.05)])), want.labels);

let schemeBad = 0, passes = 0, tried = 0;
for (const d of [2, 3, 4]) {
  for (let bits = 0; bits < 2 ** (4 * d); bits++) {
    const scheme = Array.from({ length: 4 * d }, (_, q) => (bits >> q) & 1);
    if (!M.valid(scheme, d)) { const ce = M.counterexample(scheme, d); if (!ce.missed || ce.I.includes(ce.target)) schemeBad += 1; }
  }
}
same('every invalid scheme loses its counterexample message', schemeBad, 0);
const c0 = M.cases()[0];
for (let bits = 0; bits < 2 ** 12; bits++) {
  const scheme = Array.from({ length: 12 }, (_, q) => (bits >> q) & 1);
  for (const m of [6000, 11883, 11884, 12000, 12001, 14052]) { tried += 1; if (M.judge(c0, scheme, m).ok) passes += 1; }
}
same('case 0: passing filings out of every scheme at six label counts', passes, 2);
const verdicts = [[[1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], 6000], [[1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 0, 0], 12000], [[1, 0, 1, 0, 1, 0, 1, 0, 0, 1, 1, 0], 12000],
  [[1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0], 11000], [[1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0], 11884], [[1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0], 12000], [[1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0], 12500], [[1, 1, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0], 12000]]
  .map(([s, m]) => { const j = M.judge(c0, s, m); return `k ${j.k}, m ${m}: ${j.kind}, certified ${j.cert.toFixed(4)}`; });
console.log(verdicts.join('\n'));
for (const c of M.cases()) {
  const flags = Array.from({ length: 4 * c.d }, (_, q) => (q % 2 === 0 ? 1 : 0));
  const lo = M.judge(c, flags, c.need - 1).kind, at = M.judge(c, flags, c.need).kind, top = M.judge(c, flags, c.top).kind, past = M.judge(c, flags, c.top + 1).kind;
  const okWin = lo === 'short' && at === 'ok' && top === 'ok' && past !== 'ok' && c.need > M.SLIDER[0] * 5 && c.need < M.SLIDER[1] * 0.8 && c.needNext > c.budget;
  if (!okWin) bad += 1;
  console.log(`${okWin ? 'equal' : 'DIFFERENT'} window d ${c.d}, ε ${c.eps}, δ ${c.delta}: ${c.need} to ${c.top}, next size needs ${c.needNext} > budget ${c.budget}`);
}
console.log(bad ? `${bad} check(s) differ` : 'all checks pass');
process.exit(bad ? 1 : 0);
