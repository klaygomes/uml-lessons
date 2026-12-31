import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const M = createRequire(import.meta.url)(join(here, 'model.js'));
const TARGET = 0.10, DELTA = 0.05, RUNS = 5, STREAK = 3, TEST_SEED = 999, TEST_N = 20000;
const BUDGETS = [12000, 10000];
const r4 = v => Math.round(v * 1e4) / 1e4;
const monthSeed = i => 5000 + i;
const runSeed = (seed, k, r) => seed * 1000 + k * 100 + r;

const RATE_MONTHS = Number(process.argv[2] || 100);
function rate(k, B) {
  let pass = 0;
  for (let i = 0; i < RATE_MONTHS; i++) {
    const W = M.draw(B, monthSeed(i));
    for (let r = 0; r < RUNS; r++) if (M.certify(W, k, B, runSeed(monthSeed(i), k, r), DELTA).cert <= TARGET) { pass++; break; }
  }
  return Math.round((100 * pass) / RATE_MONTHS);
}
const rates = Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8].map(k => [k, Object.fromEntries(BUDGETS.map(B => [B, rate(k, B)]))]));
console.log(JSON.stringify(rates));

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
  target: TARGET, delta: DELTA, runs: RUNS, streak: STREAK, budgets: BUDGETS, monthSeed: monthSeed(0), rates,
  testSeed: TEST_SEED, testN: TEST_N, act1Seed: 77, act1N: 2000, labelsK8At3: facts.labelsK8At3, keepAll: facts.keepAll,
})};\n`);
