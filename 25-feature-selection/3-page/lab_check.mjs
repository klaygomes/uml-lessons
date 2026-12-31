import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const F = require(join(here, 'model.js'));
globalThis.window = {};
new Function('window', readFileSync(join(here, 'lab-data.js'), 'utf8'))(globalThis.window);
const DATA = globalThis.window.LAB_DATA;
const erm = JSON.parse(readFileSync(join(here, '../data/erm.json'), 'utf8'));
const lab = JSON.parse(readFileSync(join(here, '../data/lab.json'), 'utf8'));
const TR = F.TRANSFORMS;

let fails = 0;
const check = (ok, what) => { if (!ok) { fails++; console.log(`FAIL ${what}`); } };

for (const [k, g] of Object.entries(lab.gaps)) check(F.gap(Number(k), DATA.d, DATA.m, DATA.delta).toFixed(4) === g.toFixed(4), `gap ${k}`);

const pop = { old: [1], bangs: [2], link: [0], 'old+bangs': [1, 2], 'link+bangs': [0, 2], 'link+old': [0, 1], 'link+old+bangs': [0, 1, 2] };
for (const [name, idx] of Object.entries(pop)) check(Math.abs(F.bestRisk(idx) - lab.act1.risks[name]) < 1e-6, `population risk ${name}`);

let kept = 0;
const T = 4000;
for (let s = 1; s <= T; s++) { const S = F.draw(500, 1000 + s); if (F.filterTop(F.scores(S), 4, s * 7 + 1).kept.includes(0)) kept++; }
console.log(`act 1: link kept at k = 4, m = 500 in ${kept} of ${T} JS samples (${(kept / T).toFixed(4)}; 2/31 = ${(2 / 31).toFixed(4)})`);
check(Math.abs(kept / T - 2 / 31) < 4 * Math.sqrt((2 / 31) * (29 / 31) / T), 'link kept rate near 2/31');

const parse = key => key.split(',').map(p => (p[0] === 'w' ? { kind: 'word', arg: Number(p.slice(1)) } : { kind: p[0] === 'L' ? 'length' : 'volume', arg: TR[Number(p.slice(1))] }));
let n = 0;
DATA.weeks.forEach((wk, wi) => {
  const table = erm[String(wk.seed)];
  for (const [key, [err, s, t]] of Object.entries(table)) {
    const r = F.erm(wk, parse(key));
    n++;
    check(r.err === err && r.s === s && r.t === t, `week ${wi + 1} ${key}: JS ${r.err},${r.s},${r.t} vs Python ${err},${s},${t}`);
    check(F.key(parse(key)) === key, `key ${key}`);
  }
  const passing = Object.entries(table).filter(([key, [err]]) => err / DATA.m + F.gap(parse(key).length, DATA.d, DATA.m, DATA.delta) <= DATA.target + 1e-12).map(([key]) => key.split(','));
  check(passing.length > 0, `week ${wi + 1} something certifies`);
  check(passing.every(p => p.includes('w5')), `week ${wi + 1} every certified filter reads unsubscribe`);
  check(passing.every(p => p.includes('L2')), `week ${wi + 1} every certified filter takes the logarithm of the length`);
  const raw = F.erm(wk, parse('w0,w1,w2,L0'));
  check(raw.err === wk.junk, `week ${wi + 1} raw length calls every message keep`);
  const top = F.erm(wk, parse('w0,w1,w2,L2')).err / DATA.m + F.gap(4, DATA.d, DATA.m, DATA.delta);
  console.log(`week ${wi + 1} (seed ${wk.seed}): ${passing.length} filters certify, three best scores + log ${top.toFixed(4)}, raw ${(raw.err / DATA.m).toFixed(4)} = ${wk.junk}/2000`);
});
console.log(`${n} fits compared, ${fails} failures`);
process.exit(fails ? 1 : 0);
