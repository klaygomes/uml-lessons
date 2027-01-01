import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const M = createRequire(import.meta.url)(path.join(here, 'model.js'));
const data = JSON.parse(readFileSync(path.join(here, '..', 'data', 'lab_data.json'), 'utf8'));
const S = M.fromData(data), want = data.check;
const r4 = v => Math.round(v * 1e4) / 1e4, r3 = v => Math.round(v * 1e3) / 1e3;
let bad = 0;
const same = (name, got, exp) => {
  const ok = JSON.stringify(got) === JSON.stringify(exp);
  if (!ok) bad += 1;
  console.log(`${ok ? 'equal' : 'DIFFERENT'} ${name}${ok ? '' : `: ${JSON.stringify(got)} want ${JSON.stringify(exp)}`}`);
};
const expect = (name, ok, detail) => { if (!ok) bad += 1; console.log(`${ok ? 'pass' : 'FAIL'} ${name}: ${detail}`); };

const committee = M.place(0.62, 0.04), halved = M.place(0.62, 0.02);
same('committee', { P: r4(M.trust(M.TEAM, ...committee)), D: r4(M.price(M.TEAM, ...committee)), L: r4(M.windowRisk(S, ...committee)), flat_D: r4(M.price(M.FLAT, ...committee)) }, want.committee);
same('act 1 answer, halved window', { P: r4(M.trust(M.TEAM, ...halved)), D: r4(M.price(M.TEAM, ...halved)), L: r4(M.windowRisk(S, ...halved)), double: r4(2 * M.price(M.TEAM, ...committee)), plus_log2: r4(M.price(M.TEAM, ...committee) + Math.log(2)) }, want.halved);
for (const [w, row] of Object.entries(want.rows)) {
  const [a, b] = [row.a, row.b], L = M.windowRisk(S, a, b), D = M.price(M.TEAM, a, b);
  same(`act 1 width ${w}`, { a, b, L: r4(L), D: r4(D), cert: r4(L + M.margin(D)) }, row);
}
const one = M.place(0.62, M.GRID);
same('one threshold', { D: Math.round(M.price(M.TEAM, ...one) * 100) / 100, L: r4(M.windowRisk(S, ...one)) }, { D: want.single.D, L: want.single.L });
same('spill [0.50, 0.70]', r4(M.price(M.TEAM, 0.5, 0.7)), want.spill.D);

const flat02 = M.longRun(0, 0.62, M.FLAT, 0.02);
expect('act 2 prediction (team world, flat prior, window 0.02)', Math.abs(flat02.rate * 20 - 15) <= 1.5, `${r3(flat02.rate)} per week, ${(flat02.rate * 20).toFixed(1)} of 20, chance of 19 of 20 ${r3(M.chance19(flat02.rate))}`);
M.STREAMS.forEach((s, i) => {
  const no = i + 1, right = M.bandOf(s.last, 2 * s.drift, 0.99);
  const f = M.longRun(no, s.cut, M.FLAT, 0.02);
  expect(`${s.name}: prediction holds`, Math.abs(f.rate * 20 - 15) <= 1.5, `flat 0.02 ${r3(f.rate)}`);
  const goods = [0.01, 0.005].map(w => M.longRun(no, s.cut, right, w).rate), w02 = M.longRun(no, s.cut, right, 0.02).rate;
  expect(`${s.name}: band last ± drift, 99%, windows 0.01 and 0.005 pass`, goods.every(r => r >= 0.95), `${goods.map(r3).join(' ')} (window 0.02: ${r3(w02)})`);
  const fails = {
    'flat 0.01': M.longRun(no, s.cut, M.FLAT, 0.01).rate,
    'team band': M.longRun(no, s.cut, M.TEAM, 0.01).rate,
    'band last ± drift/2': M.longRun(no, s.cut, M.bandOf(s.last, s.drift, 0.99), 0.01).rate,
    'band 0.5 wide': M.longRun(no, s.cut, M.bandOf(s.last, 0.5, 0.99), 0.01).rate,
    'one threshold': M.longRun(no, s.cut, right, M.GRID).rate,
    'whole band window': M.longRun(no, s.cut, right, 2 * s.drift).rate,
    'default (flat, one threshold)': M.longRun(no, s.cut, M.FLAT, M.GRID).rate,
  };
  expect(`${s.name}: wrong recipes fail`, Object.values(fails).every(r => r < 0.95), Object.entries(fails).map(([k, r]) => `${k} ${r3(r)}`).join(', '));
  expect(`${s.name}: cut within drift`, Math.abs(s.cut - s.last) <= s.drift, `${s.cut} vs ${s.last} ± ${s.drift}`);
});
console.log(bad ? `${bad} problem(s)` : 'all checks pass');
process.exit(bad ? 1 : 0);
