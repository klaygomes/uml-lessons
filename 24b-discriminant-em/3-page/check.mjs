import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const M = require(path.join(here, 'model.js'));
const want = JSON.parse(readFileSync(path.join(here, '..', 'data', 'lab.json'), 'utf8'));
const r = (v, d) => Math.round(v * 10 ** d) / 10 ** d + 0;
let bad = 0;
const same = (name, got, exp) => {
  const ok = JSON.stringify(got) === JSON.stringify(exp);
  if (!ok) bad += 1;
  console.log(`${ok ? 'equal' : 'DIFFERENT'} ${name}: ${JSON.stringify(got)}${ok ? '' : ` want ${JSON.stringify(exp)}`}`);
};

same('archive 4 head', M.archive(4).slice(0, 5).map(x => r(x, 6)), want.archive4);
const xs = M.archive(4);
for (const e of ['exact', 'hard']) {
  const run = M.run(xs, { e });
  same(`seed 4 ${e} lls`, run.lls.map(v => r(v, 2)), want.seed4[e].lls);
  same(`seed 4 ${e} centres and shares`, [run.mu.map(v => r(v, 2)), run.c.map(v => r(v, 2))], [want.seed4[e].mu, want.seed4[e].c]);
  same(`seed 4 ${e} falls`, M.falls(run.lls), want.seed4[e].falls);
}
const hs = M.run(xs, { e: 'hard', start: 'same' });
same('seed 4 hard same start', { stopped: hs.stopped, lls: hs.lls.slice(0, 3).map(v => r(v, 2)), mu: hs.mu }, want.seed4.hard_same);
for (const start of ['story', 'random', 'same']) for (const e of ['exact', 'hard']) {
  const v = M.sweep(start, e);
  same(`sweep ${start} ${e}`, { falls: v.falls, separated: v.separated, stopped: v.stopped }, want.sweep[`${start}:${e}`]);
}
for (const e of ['exact', 'hard', 'equal']) for (const m of ['exact', 'half', 'centres', 'jitter']) {
  const runs = M.battery(0, e, m), v = M.atT(runs, 40), w = want.grid[`${e}:${m}`];
  same(`battery ${e} ${m}`, { falls: v.falls, gain: r(v.gain, 4), fit: r(v.fit, 2), passing: M.passing(runs), fDrop: v.fDrop, stopped: runs.filter(x => x.stopped !== null).length },
    { falls: w.falls, gain: w.gain, fit: w.fit, passing: w.passing, fDrop: w.f_drop, stopped: w.stopped });
}
for (const T of [10, 18, 19]) {
  const v = M.atT(M.battery(0, 'exact', 'exact'), T);
  same(`exact rows T=${T}`, { falls: v.falls, gain: r(v.gain, 4), fit: r(v.fit, 4), f_drop: v.fDrop }, want.rows[T]);
}
const d = M.atT(M.battery(0, 'hard', 'exact'), 10);
same('default hard exact T=10', { falls: d.falls, gain: r(d.gain, 4), fit: r(d.fit, 4), f_drop: d.fDrop }, want.default);
same('tilted equal shares', M.tilted().falls, want.tilted.falls);
for (const c of want.cases) {
  const ex = M.passing(M.battery(c.first, 'exact', 'exact')), hf = M.passing(M.battery(c.first, 'exact', 'half'));
  same(`case ${c.k} fewest rounds`, { exact: ex[0] ?? null, half: hf[0] ?? null, curve: M.atT(M.battery(c.first, 'exact', 'exact'), 40).curve.map(v => r(v, 6)) },
    { exact: c.exact, half: c.half, curve: c.curve });
}
console.log(bad ? `${bad} different` : 'all equal');
process.exit(bad ? 1 : 0);
