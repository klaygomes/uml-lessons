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

const groups = D.act2.length / 5;
const lucky = [];
for (let g = 0; g < groups; g++) {
  const seeds = D.act2.slice(g * 5, g * 5 + 5);
  const all = (method, opt) => seeds.map(s => M.spec(D.batches[s].pts, method, opt, s));
  const pass = rs => rs.every(r => r.line1 && r.line2 && r.line3);
  const av = all('average', { k: 4 });
  if (!av.every(r => r.line1 && r.line2 && !r.line3)) fail(`group ${g}: average linkage does not fail exactly line 3`);
  for (const how of ['single', 'max']) if (pass(all(how, { k: 4 }))) fail(`group ${g}: ${how} linkage passes`);
  for (let r = 0.2; r <= 3.001; r += 0.1) if (pass(all('bound', { r }))) fail(`group ${g}: bound r = ${r.toFixed(1)} passes`);
  for (let f = 0.05; f <= 0.501; f += 0.05) if (pass(all('scaled', { frac: f }))) fail(`group ${g}: scaled ${f.toFixed(2)} passes`);
  for (const sigma of [0.5, 1, 1.5, 2, 3]) if (pass(all('spectral', { k: 4, sigma }))) fail(`group ${g}: spectral σ = ${sigma} passes`);
  for (let k = 2; k <= 6; k++) {
    for (const restarts of [1, 2, 5, 10, 20]) {
      const ok = pass(all('kmeans', { k, restarts, init: 'messages' }));
      if (ok !== (k === 4)) fail(`group ${g}: k-means k = ${k}, ${restarts} runs ${ok ? 'passes' : 'fails'}`);
    }
  }
  const grid = all('kmeans', { k: 4, init: 'grid' });
  const gridBad = grid.filter(r => !r.line2).length;
  if (!grid.every(r => r.line1 && r.line3)) fail(`group ${g}: fixed spots fail line 1 or 3`);
  if (!gridBad) lucky.push(g);
  console.log(`act 2 group ${g} (seeds ${seeds[0]} to ${seeds[4]}): average fails line 3 only; k-means k = 4 from messages passes for 1 to 20 runs; fixed spots fail line 2 on ${gridBad} of 5`);
}
const gridPool = D.act2.filter(s => !M.spec(D.batches[s].pts, 'kmeans', { k: 4, init: 'grid' }, s).line2).length;
console.log(`fixed spots change the groups under ×10 on ${gridPool} of ${D.act2.length} act 2 batches; lucky groups (all five pass): ${lucky.length ? lucky.join(', ') : 'none'}`);
console.log(problems ? `${problems} problem(s)` : 'all checks pass');
process.exit(problems ? 1 : 0);
