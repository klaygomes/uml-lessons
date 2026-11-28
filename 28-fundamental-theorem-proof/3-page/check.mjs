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

M.cases().forEach((c, i) => same(`case ${i}`, c, want.cases[i]));
const one = M.curveOne(0.1), ten = M.curveTen(10, 0.2);
same('act 1, one message', Object.fromEntries(Object.keys(want.act1.one).map(m => [m, r4(one[m])])), want.act1.one);
same('act 1, one message floor', Object.fromEntries(Object.keys(want.act1.one_floor).map(m => [m, r4(M.floorOne(+m, 0.1))])), want.act1.one_floor);
same('act 1, ten messages', Object.fromEntries(Object.keys(want.act1.ten).map(m => [m, r4(ten[m])])), want.act1.ten);
same('act 1, ten messages floor', Object.fromEntries(Object.keys(want.act1.ten_floor).map(m => [m, r4(M.floorTen(+m, 10, 0.2))])), want.act1.ten_floor);
same('first m at most 0.05', one.findIndex(v => v <= 0.05), want.first_safe);
same('act 2 prediction', { m: 60, floor: r4(M.floorOne(60, 0.1)), vote: r4(M.voteFail(60, 0.1)) }, want.predict2);

const c0 = M.cases()[0];
const verdicts = [[500, 76], [60, 2240], [119191, 2240], [547743, 2240], [547743, 1200], [547743, 547743], [600000, 2240], [558697, 2284], [558698, 2285]]
  .map(([n, c]) => { const j = M.judge(c0, n, c); return `${n}/${c}: ${j.noisy} ${j.clean}${j.over ? ' over' : ''}${j.ok ? ' OK' : ''}`; });
console.log(verdicts.join('\n'));
const okCount = verdicts.filter(v => v.endsWith('OK')).length;
same('only in-window filings pass', okCount, 2);
const sim = M.play(7, 10, 0.2, 30, false, 20000), simPeek = M.play(7, 10, 0.2, 30, true, 20000);
console.log(`simulated wrong fraction at m = 30: ${sim.toFixed(4)}, peeking ${simPeek.toFixed(4)}, exact ${ten[30].toFixed(4)}`);
if (Math.abs(sim - ten[30]) > 0.01 || Math.abs(simPeek - ten[30]) > 0.01) { bad += 1; console.log('DIFFERENT simulation'); }
console.log(bad ? `${bad} check(s) differ` : 'all checks pass');
process.exit(bad ? 1 : 0);
