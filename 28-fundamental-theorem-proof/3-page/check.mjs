import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const M = createRequire(import.meta.url)(path.join(here, 'model.js'));
const want = JSON.parse(readFileSync(path.join(here, '..', 'data', 'lab.json'), 'utf8'));
let bad = 0;
const r4 = v => Math.round(v * 1e4) / 1e4;
const same = (name, got, exp) => {
  const ok = JSON.stringify(got) === JSON.stringify(exp);
  if (!ok) bad += 1;
  console.log(`${ok ? 'equal' : 'DIFFERENT'} ${name}${ok ? '' : `: ${JSON.stringify(got)} want ${JSON.stringify(exp)}`}`);
};

const one = M.curveOne(0.1), ten = M.curveTen(10, 0.2);
same('act 1, one message', Object.fromEntries(Object.keys(want.act1.one).map(m => [m, r4(one[m])])), want.act1.one);
same('act 1, one message floor', Object.fromEntries(Object.keys(want.act1.one_floor).map(m => [m, r4(M.floorOne(+m, 0.1))])), want.act1.one_floor);
same('act 1, ten messages', Object.fromEntries(Object.keys(want.act1.ten).map(m => [m, r4(ten[m])])), want.act1.ten);
same('act 1, ten messages floor', Object.fromEntries(Object.keys(want.act1.ten_floor).map(m => [m, r4(M.floorTen(+m, 10, 0.2))])), want.act1.ten_floor);
same('first m at most 0.05', one.findIndex(v => v <= 0.05), want.first_safe);
M.FILES.forEach((f, i) => {
  same(`file ${i} fences`, Object.fromEntries(Object.entries(M.fences(f)).map(([k, v]) => [k, r4(v)])), want.files[i].fences);
  same(`file ${i} stamps`, f.cards.map(c => M.judge(f, c)), want.files[i].stamps);
  const x = M.fences(f);
  f.cards.forEach(([line, n, delta]) => {
    const inner = line === 'clean' ? x.netProved : x.gapProved, asked = line === 'clean' ? x.clean : x.noisy;
    if (delta === undefined && n >= inner && n < asked) { bad += 1; console.log(`DIFFERENT file ${i}: ${line} ${n} is proved by an inner inequality only`); }
  });
});
const sim = M.play(7, 10, 0.2, 30, false, 20000), simPeek = M.play(7, 10, 0.2, 30, true, 20000);
console.log(`simulated wrong fraction at m = 30: ${sim.toFixed(4)}, peeking ${simPeek.toFixed(4)}, exact ${ten[30].toFixed(4)}`);
if (Math.abs(sim - ten[30]) > 0.01 || Math.abs(simPeek - ten[30]) > 0.01) { bad += 1; console.log('DIFFERENT simulation'); }
console.log(bad ? `${bad} check(s) differ` : 'all checks pass');
process.exit(bad ? 1 : 0);
