import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const M = createRequire(import.meta.url)(join(here, 'model.js'));
const TARGET = 0.10, DELTA = 0.05, RUNS = 5, STREAK = 3, POOL = 36, TEST_SEED = 999, TEST_N = 20000;
const BUDGETS = [12000, 10000];
const r4 = v => Math.round(v * 1e4) / 1e4;
const budget = i => BUDGETS[i % BUDGETS.length];
const monthSeed = i => 5000 + i;
const runSeed = (seed, k, r) => seed * 1000 + k * 100 + r;

function month(i) {
  const B = budget(i), W = M.draw(B, monthSeed(i)), out = {};
  for (let k = 1; k <= 8; k++) {
    const runs = [];
    for (let r = 0; r < RUNS; r++) runs.push(M.certify(W, k, B, runSeed(monthSeed(i), k, r), DELTA));
    const certs = runs.map(c => r4(c.cert));
    out[k] = { first: runs.findIndex(c => c.cert <= TARGET) + 1, best: Math.min(...certs), worst: Math.max(...certs), LS: runs.map(c => r4(c.LS)) };
  }
  return { i, B, seed: monthSeed(i), k: out };
}

const months = Array.from({ length: POOL }, (_, i) => month(i));
const passers = mo => Object.entries(mo.k).filter(([, v]) => v.first > 0).map(([k]) => Number(k));
const summary = months.map(mo => ({ i: mo.i, B: mo.B, pass: passers(mo).join(','), k3: mo.k[3], k4: mo.k[4], k5best: mo.k[5].best, k8best: mo.k[8].best, k2best: mo.k[2].best }));
console.log(JSON.stringify(summary, null, 0).replace(/\},\{/g, '},\n{'));

const expected = B => (B === 12000 ? '3,4' : '3');
const bad = months.filter(mo => passers(mo).join(',') !== expected(mo.B));
console.log('months left out, passing sizes differ from the plan:', bad.map(mo => `${mo.i} (${mo.B}: ${passers(mo).join(',')})`).join('; ') || 'none');
const kept = months.filter(mo => !bad.includes(mo));
console.log('kept', kept.length, 'k=3 first passing run per kept month', kept.map(mo => mo.k[3].first).join(''), 'k=4 at 12000', kept.filter(mo => mo.B === 12000).map(mo => mo.k[4].first).join(''));

const test = M.draw(TEST_N, TEST_SEED);
const W0 = M.draw(12000, monthSeed(0));
const trap = M.certify(W0, 6, 12000, runSeed(monthSeed(0), 6, 0), DELTA);
const facts = {
  labelsK8At3: M.labelsFor(8, TARGET - 0.03, DELTA),
  marginK8At12000: r4(M.margin(8, 12000, DELTA)),
  margins12000: [1, 2, 3, 4, 5, 6, 7, 8].map(k => r4(M.margin(k, 12000, DELTA))),
  margins10000: [1, 2, 3, 4, 5, 6, 7, 8].map(k => r4(M.margin(k, 10000, DELTA))),
  keepAll: r4(0.16 * 0.98 + 0.84 * 0.02),
  trapK6: { LS: r4(trap.LS), cert: r4(trap.cert), measured: r4(M.risk(trap.net, test, TEST_N)) },
};
console.log(JSON.stringify(facts));

let area = 0, orAll = 0;
const G = 401;
for (let a = 0; a < G; a++) for (let b = 0; b < G; b++) {
  const u = [-1 + 2 * a / (G - 1), -1 + 2 * b / (G - 1)];
  if (M.truth(u)) area++;
  if (M.EDGES.some(w => M.score(w, u) > 0)) orAll++;
}
console.log(JSON.stringify({ triangleShare: r4(area / G / G), orShare: r4(orAll / G / G) }));

const act1 = M.draw(2000, 77, 0);
let in1 = 0, in2 = 0;
for (let j = 0; j < 2000; j++) { const u = [act1.X[2 * j], act1.X[2 * j + 1]]; if (M.truth(u)) in1++; if (M.truth2(u)) in2++; }
console.log(JSON.stringify({ act1Junk: in1, act1Keep: 2000 - in1, act1Junk2: in2 }));

writeFileSync(join(here, 'lab-data.js'), `window.LAB_DATA = ${JSON.stringify({
  target: TARGET, delta: DELTA, runs: RUNS, streak: STREAK, budgets: BUDGETS, months: kept.map(mo => ({ seed: mo.seed, budget: mo.B })),
  testSeed: TEST_SEED, testN: TEST_N, act1Seed: 77, act1N: 2000, labelsK8At3: facts.labelsK8At3, keepAll: facts.keepAll,
})};\n`);
