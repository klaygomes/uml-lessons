import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const M_ONE = 120, M_MAX = 300;
const X = Array.from({ length: 16 }, (_, i) => [(i >> 3) & 1, (i >> 2) & 1, (i >> 1) & 1, i & 1]);
const eta = x => (x[0] ? 0.9 : x[1] && x[2] ? 0.7 : 0.1);
const R_ONE = [0, 1, 2, 3].map(j => X.reduce((t, x) => t + (x[j] ? 1 - eta(x) : eta(x)), 0) / 16);

function oneFeature() {
  const steps = new Map();
  for (const x of X) for (const y of [0, 1]) {
    const p = (y ? eta(x) : 1 - eta(x)) / 16, v = x.map(b => (b !== y ? 1 : 0));
    const key = [1, 2, 3].map(j => v[j] - v[0]).join(',');
    steps.set(key, (steps.get(key) || 0) + p);
  }
  const moves = [...steps].map(([k, p]) => [...k.split(',').map(Number), p]);
  const W = 2 * M_ONE + 1, idx = (a, b, c) => ((a + M_ONE) * W + (b + M_ONE)) * W + (c + M_ONE);
  let cur = new Float64Array(W * W * W), next = new Float64Array(W * W * W);
  cur[idx(0, 0, 0)] = 1;
  const miss = [1], risk = [R_ONE[0]];
  for (let t = 1; t <= M_ONE; t++) {
    next.fill(0);
    const s = t - 1;
    for (let a = -s; a <= s; a++) for (let b = -s; b <= s; b++) {
      const base = idx(a, b, 0);
      for (let c = -s; c <= s; c++) {
        const p = cur[base + c];
        if (p < 1e-300) continue;
        for (const [da, db, dc, q] of moves) next[idx(a + da, b + db, c + dc)] += p * q;
      }
    }
    [cur, next] = [next, cur];
    let ms = 0, er = 0;
    for (let a = -t; a <= t; a++) for (let b = -t; b <= t; b++) for (let c = -t; c <= t; c++) {
      const p = cur[idx(a, b, c)];
      if (!p) continue;
      const d = [0, a, b, c];
      let k = 0;
      for (let j = 1; j < 4; j++) if (d[j] < d[k]) k = j;
      if (k) ms += p;
      er += p * R_ONE[k];
    }
    miss.push(ms); risk.push(er);
  }
  return { miss, risk };
}

const LOGF = [0];
for (let i = 1; i <= M_MAX + 1; i++) LOGF.push(LOGF[i - 1] + Math.log(i));
const binom = (n, k, p) => (p <= 0 ? (k === 0 ? 1 : 0) : p >= 1 ? (k === n ? 1 : 0) : Math.exp(LOGF[n] - LOGF[k] - LOGF[n - k] + k * Math.log(p) + (n - k) * Math.log(1 - p)));

function wrongGiven(n, e) {
  let w = 0;
  for (let k = 0; k <= n; k++) {
    const junkWins = k > n - k;
    if ((e > 0.5) !== junkWins) w += binom(n, k, e);
  }
  return w;
}

function cellsOf(groups) {
  return groups.map(g => {
    const p = g.length / 16, e = eta(g[0]), cost = p * Math.abs(2 * e - 1);
    return { p, e, cost };
  });
}

function tally(cells, unit, m, cap) {
  const units = cells.map(c => Math.round(c.cost / unit));
  const W = cells.map(c => Array.from({ length: m + 1 }, (_, n) => wrongGiven(n, c.e)));
  let f = Array.from({ length: m + 1 }, () => new Float64Array(cap + 1));
  f[m][0] = 1;
  let rest = 1;
  cells.forEach((c, i) => {
    const q = i === cells.length - 1 ? 1 : Math.min(1, c.p / rest);
    const g = Array.from({ length: m + 1 }, () => new Float64Array(cap + 1));
    for (let r = 0; r <= m; r++) for (let u = 0; u <= cap; u++) {
      const p = f[r][u];
      if (p < 1e-300) continue;
      for (let n = 0; n <= r; n++) {
        const b = binom(r, n, q);
        if (b < 1e-300) continue;
        const w = W[i][n], up = Math.min(cap, u + units[i]);
        g[r - n][u] += p * b * (1 - w);
        g[r - n][up] += p * b * w;
      }
    }
    f = g; rest -= c.p;
  });
  const miss = f[0][cap];
  let exp = 0.125;
  cells.forEach((c, i) => { for (let n = 0; n <= m; n++) exp += binom(m, n, c.p) * W[i][n] * c.cost; });
  return { miss, risk: exp };
}

const FLU = cellsOf(Array.from({ length: 8 }, (_, k) => X.filter(x => ((x[0] << 2) | (x[1] << 1) | x[2]) === k)));
const ALL = cellsOf(X.map(x => [x]));

export function build() {
  const one = oneFeature();
  const out = { one: { best: R_ONE[0], miss: one.miss, risk: one.risk }, flu: { best: 0.125 }, all: { best: 0.125 } };
  for (const [key, cells, unit] of [['flu', FLU, 0.05], ['all', ALL, 0.025]]) {
    for (const eps of [0.05, 0.1]) {
      const cap = Math.floor(eps / unit + 1e-9) + 1, miss = [1], risk = [0];
      for (let m = 1; m <= M_MAX; m++) { const r = tally(cells, unit, m, cap); miss.push(r.miss); if (eps === 0.05) risk.push(r.risk); }
      out[key][`miss${Math.round(eps * 100)}`] = miss;
      if (eps === 0.05) out[key].risk = risk;
    }
  }
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const t = build(), r6 = a => a.map(v => Number(v.toPrecision(6)));
  const data = { one: { best: t.one.best, miss: r6(t.one.miss), risk: r6(t.one.risk) },
    flu: { best: 0.125, miss5: r6(t.flu.miss5), miss10: r6(t.flu.miss10), risk: r6(t.flu.risk) },
    all: { best: 0.125, miss5: r6(t.all.miss5), miss10: r6(t.all.miss10), risk: r6(t.all.risk) } };
  writeFileSync(new URL('./tables.js', import.meta.url), `window.LAB3 = ${JSON.stringify(data)};\n`);
  const first = (a, d) => a.findIndex((v, m) => m >= 5 && v <= d);
  for (const d of [0.1, 0.05, 0.01]) console.log('delta', d, 'one', first(t.one.miss, d), 'flu', first(t.flu.miss5, d), 'all', first(t.all.miss5, d), '| eps .10 flu', first(t.flu.miss10, d), 'all', first(t.all.miss10, d));
  for (const m of [5, 12, 20, 22, 24, 30, 50, 100]) console.log('one', m, t.one.miss[m].toFixed(5), t.one.risk[m].toFixed(4));
  for (const m of [20, 50, 60, 64, 100, 110, 120, 200]) console.log(m, 'flu', t.flu.miss5[m].toFixed(4), t.flu.risk[m].toFixed(4), 'all', t.all.miss5[m].toFixed(4), t.all.risk[m].toFixed(4));
}
