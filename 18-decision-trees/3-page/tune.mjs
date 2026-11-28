import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const M = createRequire(import.meta.url)(join(here, 'model.js'));
const SEEDS = Array.from({ length: 100 }, (_, k) => 1000 + k);
const TARGET = 0.25, CUSHION = 0.12, WITHIN = 1.02, BUDGET = 2000, LEAVES = 8, DELTA = 0.05;
const r4 = v => Math.round(v * 1e4) / 1e4;
const worlds = new Map(SEEDS.map(s => [s, M.draw(BUDGET, s)]));

const plan = n => Math.ceil(((n + 1) * M.B + Math.log(2 / DELTA)) / (2 * (TARGET - CUSHION) ** 2));
const top = n => Math.floor(plan(n) * WITHIN);

function stats(m, opts) {
  const rows = SEEDS.map(s => M.grow(worlds.get(s), m, opts));
  const b = rows.map(r => r.bound).sort((x, y) => x - y);
  return {
    m, ...opts, depth: opts.depth === undefined ? 'none' : opts.depth,
    pass: rows.filter(r => r.leaves <= LEAVES && r.bound <= TARGET).length,
    nodes: [...new Set(rows.map(r => r.n))].sort((x, y) => x - y),
    LS: [r4(Math.min(...rows.map(r => r.LS))), r4(Math.max(...rows.map(r => r.LS)))],
    LD: [...new Set(rows.map(r => r4(r.LD)))].sort(),
    bound: [r4(b[0]), r4(b[49]), r4(b[99])],
  };
}

function depth2Best() {
  const leaf = [0, 1];
  const trees = [];
  const feats = [0, 1, 2, 3];
  const small = [...leaf];
  feats.forEach(j => leaf.forEach(a => leaf.forEach(b => small.push([j, a, b]))));
  trees.push(...small);
  const ok = (j, T) => typeof T === 'number' || T[0] !== j;
  feats.forEach(j => small.forEach(a => small.forEach(b => { if (ok(j, a) && ok(j, b)) trees.push([j, a, b]); })));
  return Math.min(...trees.map(T => M.trueRisk(T)));
}

const act1 = [0, 1, 2].map(s => { const r = M.grow(M.draw(1000, s), 1000, { gname: 'info' }); return { seed: s, n: r.n, LD: r4(r.LD), bound: r4(r.bound), LS: r.LS }; });
const report = {
  act1,
  depth2BestTrueRisk: depth2Best(),
  sizeTerm7At2000: r4(M.sizeTerm(7, 2000)),
  plan7: plan(7), top7: top(7), plan15: plan(15),
  runs: [
    stats(2000, { gname: 'info', depth: 2 }), stats(2000, { gname: 'gini', depth: 2 }), stats(2000, { gname: 'err', depth: 2 }),
    stats(plan(7), { gname: 'info', pruned: true }), stats(top(7), { gname: 'info', pruned: true }),
    stats(plan(7), { gname: 'gini', pruned: true }), stats(plan(7), { gname: 'err', pruned: true }),
    stats(plan(7), { gname: 'info', depth: 3, pruned: true }),
    stats(1000, { gname: 'info', pruned: true }), stats(2000, { gname: 'info', pruned: true }),
    stats(plan(7), { gname: 'info', depth: 3 }), stats(2000, { gname: 'info', depth: 3 }),
    stats(2000, { gname: 'info' }), stats(300, { gname: 'info' }),
  ],
};
report.depth2MinBound = Math.min(...report.runs.slice(0, 3).map(r => r.bound[0]));
console.log(JSON.stringify(report, null, 1));

const data = {
  target: TARGET, cushion: CUSHION, within: WITHIN, budget: BUDGET, leafLimit: LEAVES, delta: DELTA, tries: 3,
  weekSeeds: SEEDS, act1Seed: 0, act1: act1[0],
  depth2BestTrueRisk: report.depth2BestTrueRisk, depth2MinBound: report.depth2MinBound, sizeTerm7At2000: report.sizeTerm7At2000,
};
writeFileSync(join(here, 'lab-data.js'), `window.LAB_DATA = ${JSON.stringify(data)};\n`);
