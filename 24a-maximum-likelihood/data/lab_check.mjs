import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const here = p => fileURLToPath(new URL(p, import.meta.url));
const ctx = { window: {}, Math, Array, Int32Array, Uint8Array, Infinity };
vm.runInNewContext(readFileSync(here('../3-page/model.js'), 'utf8'), ctx);
const M = ctx.window.MleModel, ref = JSON.parse(readFileSync(here('lab_data.json'), 'utf8'));
let bad = 0;
const same = (label, a, b, tol = 0) => {
  const ok = a === b || (a !== null && b !== null && Math.abs(a - b) <= tol);
  if (!ok) { bad++; console.log(`differs: ${label} js ${a} py ${b}`); }
};
for (const [seed, rows] of Object.entries(ref.act1)) {
  const w = M.world(Number(seed));
  for (const [m, r] of Object.entries(rows)) for (const [key, alpha] of [['mle', 0], ['add1', 1]]) {
    const j = M.run(w, Number(m), alpha), p = r[key];
    same(`${seed} ${m} ${key} crash`, j.crash, p.crash);
    same(`${seed} ${m} ${key} certain`, j.certain, p.certain);
    same(`${seed} ${m} ${key} error`, j.error, p.error, 1e-12);
    same(`${seed} ${m} ${key} logloss`, j.logloss, p.logloss, 1e-9);
    same(`${seed} ${m} ${key} unseen`, j.unseen.join(), p.unseen.join());
  }
}
for (const wk of ref.weeks) for (const a of M.MENU) same(`week ${JSON.stringify(wk)} alpha ${a}`, M.fewest(a, wk), wk.fewest[a === 1e-9 ? "1e-09" : String(a)]);
for (const [m, a, acc, exc] of ref.rows) {
  same(`row ${m} ${a} accuracy`, Math.round(M.accuracy(m, a, 200, 0.05) * 1e4) / 1e4, acc);
  same(`row ${m} ${a} excess`, exc === null ? null : Math.round(M.excess(m, a) * 1e4) / 1e4, exc);
}
console.log(bad ? `${bad} differences` : 'all checks pass: model.js matches lab_data.py');
process.exit(bad ? 1 : 0);
