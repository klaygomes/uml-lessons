import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const M = createRequire(import.meta.url)(join(here, 'model.js'));
const window = {};
new Function('window', readFileSync(join(here, 'lab-data.js'), 'utf8'))(window);
const D = window.LAB_DATA;
const py = JSON.parse(readFileSync(join(here, '..', 'data', 'lab_check.json'), 'utf8'));
let problems = 0;
const fail = msg => { problems += 1; console.log(`problem: ${msg}`); };
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

for (const s of D.act1) {
  const b = D.batches[s];
  for (const how of ['single', 'average', 'max']) if (!eq(M.sizes(M.linkage(b.pts, how, { k: 4 }).lab), py[`${how}-${s}`])) fail(`${how} linkage differs from Python on seed ${s}`);
  for (const r of [1, 10]) {
    const run = M.kmeansRun(b.pts, 4, r, s), [sizes, cost] = py[`kmeans${r}-${s}`];
    if (!eq(M.sizes(run.lab), sizes) || Math.abs(run.log[run.log.length - 1] - cost) > 1e-6) fail(`k-means best of ${r} differs from Python on seed ${s}`);
  }
}
console.log('JS model matches the Python script on act 1 batches (linkage sizes, k-means costs)');

const today = D.batches[D.act1[0]], single = M.sizes(M.linkage(today.pts, 'single', { k: 4 }).lab);
console.log(`act 1 prediction: single linkage, k = 4, today's batch: sizes ${single.join(', ')}; biggest ${Math.max(...single)}`);
if (Math.max(...single) !== 77) fail('act 1 answer is not 77');

const judge = (seed, method, opt) => {
  const b = D.batches[seed], r = M.spec(b.pts, method, opt, seed);
  return { ...r, cheap: M.kCost(b.pts, M.canon(r.run.lab)) <= 1.05 * b.best };
};
const misses = (method, opt, key, seeds = D.act2) => seeds.filter(s => !judge(s, method, opt)[key]).length;
const expect = (what, got, want) => { console.log(`${what}: ${got}`); if (got !== want) fail(`${what}: expected ${want}`); };

expect('average linkage, batches over the ceiling (act 2 prediction)', misses('average', { k: 4 }, 'cheap'), 5);
expect('one k-means run, batches over the ceiling (act 2 prediction)', misses('kmeans', { k: 4, restarts: 1 }, 'cheap'), 6);
expect('two runs, over the ceiling', misses('kmeans', { k: 4, restarts: 2 }, 'cheap'), 2);
for (let r = 3; r <= 20; r++) {
  const all = D.act2.map(s => judge(s, 'kmeans', { k: 4, restarts: r }));
  if (!all.every(x => x.line1 && x.line2 && x.cheap)) fail(`k-means with ${r} runs breaks a line in the pool`);
}
expect('fixed spots, batches where line 2 breaks', misses('kmeans', { k: 4, init: 'grid' }, 'line2'), 7);
const week1 = D.act2.slice(0, 5);
expect('week 1, average linkage over the ceiling', misses('average', { k: 4 }, 'cheap', week1), 1);
expect('week 1, one run over the ceiling', misses('kmeans', { k: 4, restarts: 1 }, 'cheap', week1), 2);
expect('week 1, two runs over the ceiling', misses('kmeans', { k: 4, restarts: 2 }, 'cheap', week1), 0);
expect('week 1, fixed spots breaking line 2', misses('kmeans', { k: 4, init: 'grid' }, 'line2', week1), 2);
for (const how of ['single', 'average', 'max']) if (!misses(how, { k: 4 }, 'cheap')) fail(`${how} linkage never misses the ceiling`);
for (let r = 0.2; r <= 3.001; r += 0.1) if (D.act2.every(s => { const x = judge(s, 'bound', { r }); return x.line1 && x.line2 && x.cheap; })) fail(`bound r = ${r.toFixed(1)} passes the pool`);
for (let f = 0.05; f <= 0.501; f += 0.05) if (D.act2.every(s => { const x = judge(s, 'scaled', { frac: f }); return x.line1 && x.line2 && x.cheap; })) fail(`scaled ${f.toFixed(2)} passes the pool`);
console.log(problems ? `${problems} problem(s)` : 'all checks pass');
process.exit(problems ? 1 : 0);
