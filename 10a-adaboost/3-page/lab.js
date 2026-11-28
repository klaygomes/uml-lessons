/* Chain drawing adapted from the iwrzwr visual archive, Series Product (Procedural Marks). MIT License, Copyright (c) 2026 Kagan Yaldizkaya. */
(() => {
  const K = window.Kit, MINUS = K.MINUS;
  const root = document.documentElement;
  const size = k => parseFloat(getComputedStyle(root).getPropertyValue(k));
  const f = (v, d = 3) => K.fmt(v, d);
  const num = n => n.toLocaleString('en-US');

  function MT(seed) {
    const mt = new Uint32Array(624); let mti = 625;
    const mul = (a, b) => Math.imul(a, b) >>> 0;
    function init(s) { mt[0] = s >>> 0; for (mti = 1; mti < 624; mti++) mt[mti] = (mul(1812433253, (mt[mti - 1] ^ (mt[mti - 1] >>> 30)) >>> 0) + mti) >>> 0; }
    function initArray(key) {
      init(19650218); let i = 1, j = 0;
      for (let k = Math.max(624, key.length); k; k--) {
        mt[i] = ((mt[i] ^ mul(mt[i - 1] ^ (mt[i - 1] >>> 30), 1664525)) + key[j] + j) >>> 0; i++; j++;
        if (i >= 624) { mt[0] = mt[623]; i = 1; }
        if (j >= key.length) j = 0;
      }
      for (let k = 623; k; k--) {
        mt[i] = ((mt[i] ^ mul(mt[i - 1] ^ (mt[i - 1] >>> 30), 1566083941)) - i) >>> 0; i++;
        if (i >= 624) { mt[0] = mt[623]; i = 1; }
      }
      mt[0] = 0x80000000;
    }
    function next() {
      if (mti >= 624) {
        for (let kk = 0; kk < 624; kk++) {
          const y = (mt[kk] & 0x80000000) | (mt[(kk + 1) % 624] & 0x7fffffff);
          mt[kk] = (mt[(kk + 397) % 624] ^ (y >>> 1) ^ (y & 1 ? 0x9908b0df : 0)) >>> 0;
        }
        mti = 0;
      }
      let y = mt[mti++];
      y ^= y >>> 11; y = (y ^ ((y << 7) & 0x9d2c5680)) >>> 0; y = (y ^ ((y << 15) & 0xefc60000)) >>> 0; y ^= y >>> 18;
      return y >>> 0;
    }
    initArray([seed >>> 0]);
    const random = () => ((next() >>> 5) * 67108864 + (next() >>> 6)) / 9007199254740992;
    const below = n => { const k = n.toString(2).length; let r; do r = next() >>> (32 - k); while (r >= n); return r; };
    return { random, uniform: (a, b) => a + (b - a) * random(), randint: (a, b) => a + below(b - a + 1) };
  }

  function erm(cols, y, D) {
    const m = y.length; let best = Infinity, out = null, keep = 0;
    for (let i = 0; i < m; i++) if (y[i] < 0) keep += D[i];
    cols.forEach((col, j) => {
      const order = col.order; let F = keep;
      const take = th => { const v = Math.min(F, 1 - F); if (v < best) { best = v; out = { j, th, b: F <= 1 - F ? 1 : -1 }; } };
      take(col.x[order[0]] - 1);
      for (let k = 0; k < m; k++) {
        const i = order[k]; F += y[i] * D[i];
        const xi = col.x[i], nx = k + 1 < m ? col.x[order[k + 1]] : xi + 1;
        if (xi !== nx) take((xi + nx) / 2);
      }
    });
    return out;
  }

  function boost(X, y, T, { keepD = true, onRound = null } = {}) {
    const m = y.length, d = X[0].length;
    const cols = Array.from({ length: d }, (_, j) => {
      const x = X.map(r => r[j]);
      return { x, order: [...x.keys()].sort((a, b) => x[a] - x[b] || a - b) };
    });
    let D = new Array(m).fill(1 / m); const fsum = new Float64Array(m); let Z = 1; const rows = [];
    for (let t = 1; t <= T; t++) {
      const s = erm(cols, y, D);
      const h = cols[s.j].x.map(v => (v > s.th ? s.b : -s.b));
      let eps = 0; for (let i = 0; i < m; i++) if (h[i] !== y[i]) eps += D[i];
      if (eps === 0) { rows.push({ t, s, eps: 0, w: Infinity, L: 0, wrong: 0, Z: 0, stop: true }); break; }
      const w = 0.5 * Math.log(1 / eps - 1);
      let sum = 0; const u = new Array(m);
      for (let i = 0; i < m; i++) { fsum[i] += w * h[i]; u[i] = D[i] * Math.exp(-w * y[i] * h[i]); sum += u[i]; }
      D = u.map(v => v / sum);
      let wrong = 0; for (let i = 0; i < m; i++) if ((fsum[i] > 0 ? 1 : -1) !== y[i]) wrong++;
      Z *= 2 * Math.sqrt(eps * (1 - eps));
      const row = { t, s, eps, w, L: wrong / m, wrong, Z, miss: h.map((v, i) => v !== y[i]) };
      if (keepD) row.D = D;
      if (onRound) onRound(row, D);
      if (!keepD) delete row.miss;
      rows.push(row);
    }
    return rows;
  }

  const TEN = [[0, 0], [0, 1], [0, 3], [1, 1], [2, 0], [1, 4], [2, 4], [3, 4], [4, 0], [4, 1]];
  const TEN_Y = TEN.map(([a, b]) => (a + b >= 4 ? 1 : -1));
  const TEN_RUN = boost(TEN, TEN_Y, 12);
  const TWO_WORDS = ['free', 'click'];
  const WORDS = ['free', 'win', 'click', 'offer', 'cash', 'now', 'prize', 'urgent', 'meeting', 'lunch'];
  const MAIL_SEED = 607, MAIL_M = 20000, MAIL_T = 100, BINS = 20, LO = -3, HI = 2;
  let MAIL = null;
  function mail() {
    if (MAIL) return MAIL;
    const g = MT(MAIL_SEED), X = [];
    for (let i = 0; i < MAIL_M; i++) { const r = []; for (let j = 0; j < 10; j++) r.push(g.randint(0, 5)); X.push(r); }
    const y = X.map(r => (r.slice(0, 8).reduce((a, b) => a + b, 0) >= 21 ? 1 : -1));
    const rows = boost(X, y, MAIL_T, {
      keepD: false,
      onRound: (row, D) => {
        const right = new Array(BINS).fill(0), wrong = new Array(BINS).fill(0);
        D.forEach((d, i) => {
          const k = Math.max(0, Math.min(BINS - 1, Math.floor((Math.log10(d * MAIL_M) - LO) / (HI - LO) * BINS)));
          (row.miss[i] ? wrong : right)[k]++;
        });
        row.hist = { right, wrong };
      },
    });
    MAIL = { rows };
    return MAIL;
  }

  const ROWS = tab => (tab === 'ten' ? TEN_RUN : mail().rows);
  const stumpText = (s, words) => (s.b > 0 ? `${words[s.j]} > ${f(s.th, 1)}` : `${words[s.j]} ≤ ${f(s.th, 1)}`);
  const edgeAt = (rows, T) => rows.slice(0, T).reduce((g, r) => Math.min(g, 0.5 - r.eps), 0.5);

  const INBOXES = [
    { name: 'the support desk', m: 300, base: 0 }, { name: 'the sales inbox', m: 500, base: 1000 }, { name: 'the billing inbox', m: 200, base: 2000 },
    { name: 'the legal inbox', m: 750, base: 3000 }, { name: 'the press inbox', m: 150, base: 4000 }, { name: 'the hiring inbox', m: 400, base: 5000 },
    { name: 'the finance inbox', m: 600, base: 6000 }, { name: 'the research inbox', m: 250, base: 7000 },
  ];
  const STREAK = 3, TMAX = 200;
  const ceiling = T => Math.exp(-T / 18);
  const allowed = (T, m) => Math.floor(m * ceiling(T) + 1e-12);
  const smallest = m => { let T = 1; while (!(ceiling(T) < 1 / m)) T++; return T; };
  function night(seed, m) {
    const g = MT(seed), a = g.uniform(5, 10), b = g.uniform(16, 22);
    const xs = []; for (let i = 0; i < m; i++) xs.push(g.uniform(0, 24));
    const y = xs.map(x => (a <= x && x <= b ? -1 : 1));
    return { a, b, xs, y, junk: y.filter(v => v > 0).length };
  }
  function runNight(seed, m, T) {
    const n = night(seed, m), rows = boost(n.xs.map(x => [x]), n.y, T, { keepD: false });
    const L = [], Zs = [];
    for (let t = 1; t <= T; t++) { const r = rows[Math.min(t, rows.length) - 1]; const stop = t > rows.length || r.stop; L.push(stop ? 0 : r.wrong); Zs.push(stop ? 0 : r.Z); }
    let steady = T + 1; for (let t = T; t >= 1 && L[t - 1] === 0; t--) steady = t;
    const firstZero = L.indexOf(0) + 1, under = Zs.findIndex(z => z < 1 / m) + 1;
    return { ...n, m, T, seed, L, Zs, steady, firstZero, under };
  }
  const clock = h => { const H = Math.floor(h), M = Math.floor((h - H) * 60); return `${H}:${String(M).padStart(2, '0')}`; };

  function rich(el, parts) {
    el.replaceChildren();
    parts.forEach(p => {
      if (typeof p === 'string') { el.append(p); return; }
      const [tag, text, cls] = p, e = document.createElement(tag);
      e.textContent = text; if (cls) e.className = cls; el.append(e);
    });
    return el;
  }
  const div = parts => rich(document.createElement('div'), parts);

  function chain(s, box, n, Zs, L, opts = {}) {
    const { pen, c } = s, fig = size('--text-fig');
    const X = t => box.x + box.w * t / n, Y = v => box.y + box.h * (1 - v);
    pen.line([[box.x, Y(0)], [box.x + box.w, Y(0)]], c.rule, 1);
    [0, 0.5, 1].forEach(v => {
      if (v) pen.line([[box.x, Y(v)], [box.x + box.w, Y(v)]], c.rule, 1, [3, 4]);
      pen.text(v === 0.5 ? '0.5' : String(v), box.x - 6, Y(v) + 4, { align: 'right', color: c.soft, size: fig });
    });
    pen.text('0', X(0), Y(0) + 17, { color: c.soft, size: fig });
    pen.text(String(n), X(n), Y(0) + 17, { align: 'right', color: c.soft, size: fig });
    pen.text('round', X(n / 2), Y(0) + 17, { color: c.soft, size: fig });
    const bw = Math.max(1.5, Math.min(10, box.w / (n + 1) * 0.5));
    const Zall = [1, ...Zs];
    Zall.forEach((z, t) => {
      const x = X(t), newest = t === Zall.length - 1 && t > 0, col = newest ? c.accent : c.soft;
      pen.rect(x - bw / 2, Y(z), bw, Y(0) - Y(z), col, newest ? 1 : 0.55);
      if (bw >= 4) { pen.line([[x - bw / 2 - 2, Y(z)], [x + bw / 2 + 2, Y(z)]], col, 1.5); }
    });
    if (opts.gamma !== undefined && Zs.length) {
      const pts = []; for (let t = 0; t <= Zs.length; t += Math.max(1, Math.floor(Zs.length / 60)) ) pts.push([X(t), Y(Math.exp(-2 * opts.gamma ** 2 * t))]);
      pts.push([X(Zs.length), Y(Math.exp(-2 * opts.gamma ** 2 * Zs.length))]);
      pen.line(pts, c.soft, 1.5, [5, 4]);
    }
    if (opts.pin) {
      pen.line(opts.pin.Z.map((z, i) => [X(i + 1), Y(z)]), c.input, 2, [6, 4]);
      pen.line(opts.pin.L.map((v, i) => [X(i + 1), Y(v)]), c.input, 1.5, [2, 3]);
    }
    if (L.length) {
      pen.line(L.map((v, i) => [X(i + 1), Y(v)]), c.ink, 2);
      if (n <= 20) L.forEach((v, i) => pen.dot(X(i + 1), Y(v), 3.5, c.ink));
    }
  }

  function tenField(s, box, row, prev, u) {
    const { pen, c } = s, fig = size('--text-fig');
    const P = { x: box.x + 30, y: box.y + 44, w: box.w - 40, h: box.h - 72 };
    const X = v => P.x + P.w * (v + 0.5) / 5, Y = v => P.y + P.h * (1 - (v + 0.5) / 5);
    const sp = Math.min(P.w, P.h) / 5, R = Math.min(sp * 0.42, 17);
    pen.text('weights after the round (dot area)', box.x, box.y + 10, { align: 'left', color: c.soft, size: fig });
    for (let v = 0; v <= 4; v++) {
      pen.text(String(v), X(v), P.y + P.h + 16, { color: c.soft, size: fig });
      pen.text(String(v), P.x - 10, Y(v) + 4, { align: 'right', color: c.soft, size: fig });
    }
    pen.text('free across, click up', P.x + P.w, P.y + P.h + 32, { align: 'right', color: c.soft, size: fig });
    if (row) {
      const s1 = row.s, vert = s1.j === 0, at = vert ? X(s1.th) : Y(s1.th);
      if (vert) pen.rect(at, P.y, P.x + P.w - at, P.h, c.paper2, 0.9); else pen.rect(P.x, P.y, P.w, at - P.y, c.paper2, 0.9);
      pen.line(vert ? [[at, P.y], [at, P.y + P.h]] : [[P.x, at], [P.x + P.w, at]], c.ink, 1.5);
      const label = `round ${row.t}: ${stumpText(s1, TWO_WORDS)}`;
      pen.text(label, vert ? at : P.x + P.w, vert ? P.y - 8 : at - 5, { align: vert ? (at < P.x + P.w / 2 ? 'left' : 'right') : 'right', color: c.ink, size: fig, weight: 600 });
    }
    const D = row ? row.D : TEN.map(() => 0.1), D0 = prev || D;
    TEN.forEach(([a, b], i) => {
      const d = D0[i] + (D[i] - D0[i]) * u, r = Math.max(2.5, R * Math.sqrt(d / 0.25));
      const x = X(a), y = Y(b);
      if (TEN_Y[i] > 0) pen.dot(x, y, r, c.ink); else { pen.dot(x, y, r, c.paper); pen.ring(x, y, r, c.ink, 1.5); }
      if (row && row.miss[i]) pen.ring(x, y, r + 4, c.accent, 2);
      pen.text(String(i + 1), x + r + 3, y - r + 2, { align: 'left', color: c.soft, size: fig });
    });
  }

  function mailField(s, box, row) {
    const { pen, c } = s, fig = size('--text-fig');
    const P = { x: box.x + 8, y: box.y + 40, w: box.w - 16, h: box.h - 76 };
    pen.text('weights × 20,000 after the round', box.x, box.y + 10, { align: 'left', color: c.soft, size: fig });
    const X = v => P.x + P.w * (v - LO) / (HI - LO);
    pen.line([[P.x, P.y + P.h], [P.x + P.w, P.y + P.h]], c.rule, 1);
    const ticks = P.w < 240 ? [-2, 0, 2] : [-2, -1, 0, 1, 2];
    ticks.forEach(v => {
      pen.line([[X(v), P.y + P.h], [X(v), P.y + P.h + 4]], c.soft, 1);
      pen.text(v < 0 ? `0.${'0'.repeat(-v - 1)}1` : String(10 ** v), X(v), P.y + P.h + 17, { align: v === HI ? 'right' : 'center', color: c.soft, size: fig });
    });
    pen.text('1 = the starting weight', X(0), P.y + P.h + 33, { color: c.soft, size: fig });
    if (!row) return;
    const tot = row.hist.right.map((v, k) => v + row.hist.wrong[k]), max = Math.max(...tot), bw = P.w / BINS;
    tot.forEach((n, k) => {
      if (!n) return;
      const hR = P.h * row.hist.right[k] / max, hW = P.h * row.hist.wrong[k] / max, x = P.x + k * bw + 1;
      pen.rect(x, P.y + P.h - hR, bw - 2, hR, c.soft, 0.55);
      pen.rect(x, P.y + P.h - hR - hW, bw - 2, hW, c.accent, 0.9);
    });
    pen.text(`tallest bar: ${num(max)} messages`, box.x, box.y + 27, { align: 'left', color: c.soft, size: fig });
  }

  function mount(host, mode) {
    host.replaceChildren(document.getElementById('ab-lab').content.cloneNode(true));
    const uid = `${host.id}-`, $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    const explore = mode === 'explore', canvas = $('stage');
    const st = explore
      ? { predicted: false, tab: 'ten', T: 3, prevD: null, u: 1, pinned: null, busy: false }
      : { predicted: false, seq: 0, nightIx: 0, typed: '3', run: null, signed: null, failed: false, streak: 0, passes: [], solved: false, u: 1 };

    const inbox = () => INBOXES[st.seq % INBOXES.length];
    const parseT = s => { const t = String(s).trim(); return /^\d+$/.test(t) ? Number(t) : NaN; };

    const exLayout = w => (w >= 640
      ? { wide: true, field: { x: 8, y: 8, w: Math.round(w * 0.4) - 16, h: 284 }, chart: { x: Math.round(w * 0.4) + 40, y: 30, w: w - Math.round(w * 0.4) - 56, h: 236 } }
      : { wide: false, field: { x: 8, y: 8, w: w - 16, h: 250 }, chart: { x: 40, y: 290, w: w - 56, h: 190 } });
    const fixLayout = w => ({ hours: { x: 14, y: 26, w: w - 28, h: 54 }, chart: { x: 52, y: 136, w: w - 70, h: w < 560 ? 170 : 190 }, strip: { x: 52, w: w - 70 } });
    const heightFor = w => {
      if (explore) return w >= 640 ? 300 : 510;
      const L = fixLayout(w); return L.chart.y + L.chart.h + 92;
    };

    function drawExplore(s) {
      const { pen, c, w } = s, L = exLayout(w), fig = size('--text-fig');
      if (st.busy) { pen.text('Training on 20,000 messages…', w / 2, 140, { color: c.soft, size: size('--text-micro'), font: 'ui' }); return; }
      const rows = ROWS(st.tab), row = rows[st.T - 1], n = st.tab === 'ten' ? 12 : MAIL_T;
      if (st.tab === 'ten') tenField(s, L.field, row, st.prevD, st.u); else mailField(s, L.field, row);
      pen.text(L.wide ? 'the bound Zₜ after each round, and the empirical risk' : 'the bound Zₜ and the empirical risk', L.chart.x - 32, L.chart.y - 14, { align: 'left', color: c.soft, size: fig });
      const shown = rows.slice(0, st.T);
      const pin = st.pinned && st.pinned.tab === st.tab ? st.pinned : null;
      chain(s, L.chart, n, shown.map(r => r.Z), shown.map(r => r.L), { gamma: edgeAt(rows, st.T), pin });
    }

    function drawFix(s) {
      const { pen, c, w, ctx } = s, L = fixLayout(w), fig = size('--text-fig'), r = st.run, box = inbox();
      const H = L.hours, X = h => H.x + H.w * h / 24;
      pen.text(r ? (w < 560 ? `${box.name}, night ${r.seed - box.base + 1}, by hour sent` : `${box.name}, night ${r.seed - box.base + 1}: ${num(box.m)} labelled messages by the hour sent`) : `${box.name}: ${num(box.m)} labelled messages a night`, H.x, 14, { align: 'left', color: c.soft, size: fig });
      pen.line([[H.x, H.y + H.h / 2], [H.x + H.w, H.y + H.h / 2]], c.rule, 1);
      [0, 6, 12, 18, 24].forEach(h => pen.text(String(h), X(h), H.y + H.h + 14, { align: h === 0 ? 'left' : h === 24 ? 'right' : 'center', color: c.soft, size: fig }));
      if (r) {
        pen.rect(X(r.a), H.y, X(r.b) - X(r.a), H.h, c.paper2, 0.9);
        const g = MT(r.seed + 99991);
        r.xs.forEach((x, i) => {
          const jit = g.random() * (H.h / 2 - 8) + 4;
          if (r.y[i] > 0) pen.dot(X(x), H.y + jit, 2.2, c.ink);
          else pen.ring(X(x), H.y + H.h / 2 + jit, 2.2, c.ink, 1);
        });
      }
      const C = L.chart, lo = -4, n = Math.max(30, r ? r.T : Number(st.typed) || 30);
      const Xr = t => C.x + C.w * t / n, Y = v => C.y + C.h * (Math.log10(Math.max(v, 1e-4)) / lo);
      pen.text('tonight’s product bound Zₜ (log scale)', C.x - 40, C.y - 12, { align: 'left', color: c.soft, size: fig });
      [0, -1, -2, -3, -4].forEach(e => {
        pen.line([[C.x, Y(10 ** e)], [C.x + C.w, Y(10 ** e)]], c.rule, 1, e ? [3, 4] : []);
        pen.text(e === 0 ? '1' : `0.${'0'.repeat(-e - 1)}1`, C.x - 6, Y(10 ** e) + 4, { align: 'right', color: c.soft, size: fig });
      });
      pen.line([[C.x, Y(1 / box.m)], [C.x + C.w, Y(1 / box.m)]], c.ink, 1.5, [6, 4]);
      pen.text(`1/${box.m}`, C.x + C.w, Y(1 / box.m) + 15, { align: 'right', color: c.ink, size: fig, weight: 600 });
      const strip = { y: C.y + C.h + 30, h: 14 };
      pen.text('tonight’s mistakes after each round', C.x - 40, strip.y - 6, { align: 'left', color: c.soft, size: fig });
      if (r) {
        const shown = Math.max(1, Math.ceil(r.T * st.u)), bw = Math.max(1, Math.min(8, C.w / n * 0.55));
        ctx.save(); ctx.beginPath(); ctx.rect(C.x - 6, C.y - 2, C.w + 12, C.h + 4); ctx.clip();
        for (let t = 1; t <= shown; t++) {
          const z = r.Zs[t - 1], x = Xr(t), top = z > 0 ? Y(z) : C.y + C.h, newest = t === shown && st.u < 1;
          pen.rect(x - bw / 2, top, bw, C.y + C.h - top, newest ? c.accent : c.soft, newest ? 1 : 0.6);
        }
        if (st.signed) {
          const pass = st.signed.verdict === 'pass', col = pass ? c.ok : c.accent, pts = [];
          for (let t = 0; t <= n; t++) pts.push([Xr(t), Y(ceiling(t))]);
          pen.line(pts, col, 2, [7, 4]);
          const sx = Xr(st.signed.T);
          pen.line([[sx, C.y], [sx, C.y + C.h]], c.input, 2);
          pen.text(`T = ${st.signed.T}`, sx + (sx > C.x + C.w - 60 ? -4 : 4), C.y + 12, { align: sx > C.x + C.w - 60 ? 'right' : 'left', color: c.input, size: fig, weight: 600 });
        }
        ctx.restore();
        for (let t = 1; t <= shown; t++) {
          const k = r.L[t - 1], x0 = C.x + C.w * (t - 1) / n, cw = Math.max(1, C.w / n - 1);
          if (k > 0) { pen.rect(x0, strip.y, cw, strip.h, c.accentSoft, 1); pen.rect(x0, strip.y, cw, 2, c.accent, 1); }
          else pen.rect(x0, strip.y + strip.h / 2 - 1, cw, 2, c.soft, 0.6);
        }
      }
      pen.text('1', C.x, strip.y + strip.h + 16, { align: 'left', color: c.soft, size: fig });
      pen.text(`round ${n}`, C.x + C.w, strip.y + strip.h + 16, { align: 'right', color: c.soft, size: fig });
    }

    const stage = K.stage(canvas, s => (explore ? drawExplore(s) : drawFix(s)), { height: heightFor });
    const loop = K.loop(host, dt => {
      st.u = Math.min(1, st.u + dt / (explore ? 0.5 : 1.4));
      stage.redraw();
      if (st.u >= 1) { loop.stop(); render(); }
    });
    function animate() { if (K.reduced.matches) { st.u = 1; return; } st.u = 0; loop.start(); }

    function exploreWhy() {
      if (!st.predicted) return 'Answer the question above to open the lab. It starts where the hand run ended: the ten messages after round 3.';
      const rows = ROWS(st.tab), r = rows[st.T - 1], T = st.T, parts = [];
      if (st.tab === 'ten') {
        if (T === 1) parts.push('One stump alone: wrong on messages 4 and 5. The bound after one round is 2√(0.2 · 0.8) = 0.8, and the empirical risk sits under it at 0.2.');
        else if (T === 2) parts.push('The vote of two stumps says keep for messages 4 to 7, so it is still wrong on two: 6 and 7 now. The empirical risk did not fall, but the bound did, by the factor 2√(0.125 · 0.875) = 0.6614.');
        else if (T === 3) parts.push('All ten right. The bound, 0.8 · 0.6614 · 0.5151 = 0.273, sits well above the empirical risk of 0.');
        else {
          const same = rows.findIndex(q => q.s.j === r.s.j && q.s.th === r.s.th) + 1;
          parts.push(`Round ${T} returns round ${same}’s stump again: the three stumps take turns, because each update makes the last stump’s mistakes weigh exactly half. The vote stays perfect, and AdaBoost has no reason to stop: the bound keeps falling, ${f(rows[T - 2].Z, 4)} to ${f(r.Z, 4)}.`);
          if (T === 12) parts.push('This is the end of the slider.');
        }
      } else {
        const prev = rows[T - 2];
        if (T === 1) parts.push(`One stump, “${stumpText(r.s, WORDS)}”: the best single rule, right on ${(100 - r.L * 100).toFixed(1)}% of the 20,000. Every other stump is in the same range.`);
        else if (T === 40) parts.push('Forty rounds of stumps, each barely better than a coin on its own weights, and the vote is wrong on 3.3% of the 20,000.');
        else if (T === MAIL_T) parts.push(`The end of the slider: after 100 rounds the vote is wrong on ${(r.L * 100).toFixed(2)}%, a little more than at round 80 (${(rows[79].L * 100).toFixed(3)}%). Only the bound is sure to fall.`);
        else parts.push(`The stumps get weaker as the weights move: εₜ is ${f(r.eps)}, an edge of only ${f(0.5 - r.eps)} over a coin.`);
        if (prev && r.L > prev.L && T !== MAIL_T) parts.push(`The empirical risk rose this round, ${num(prev.wrong)} to ${num(r.wrong)} wrong. The bound did not: it fell from ${f(prev.Z)} to ${f(r.Z)}.`);
        if (T > 1 && T !== MAIL_T) parts.push(`The constant-edge ceiling uses the weakest round so far, γ = ${f(edgeAt(rows, T), 4)}, and is pessimistic: ${f(Math.exp(-2 * edgeAt(rows, T) ** 2 * T))} against the product’s ${f(r.Z)}.`);
      }
      return parts.join(' ');
    }

    function exploreRender() {
      const on = st.predicted, ten = st.tab === 'ten', max = ten ? 12 : MAIL_T;
      host.querySelectorAll('[data-tab]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.tab === st.tab)); b.disabled = !on || st.busy; });
      $('rounds').max = String(max); $('max').textContent = String(max);
      $('rounds').value = String(st.T); $('rounds-out').textContent = String(st.T);
      $('rounds').disabled = !on || st.busy; $('next').disabled = !on || st.busy || st.T >= max;
      ['pin', 'reset'].forEach(k => { $(k).disabled = !on || st.busy; });
      const pin = st.pinned && st.pinned.tab === st.tab ? st.pinned : null;
      $('key-pin').hidden = !pin;
      if (st.busy) { $('result').replaceChildren(div(['training…'])); $('why').textContent = ''; return; }
      const rows = ROWS(st.tab), r = rows[st.T - 1], m = ten ? 10 : MAIL_M, words = ten ? TWO_WORDS : WORDS;
      const lines = [div([`round ${st.T}: ${stumpText(r.s, words)} · ε`, ['sub', String(st.T)], ` = ${f(r.eps, ten ? 4 : 3)} · vote w`, ['sub', String(st.T)], ` = ${f(r.w)}`])];
      lines.push(div([`vote of ${st.T} stump${st.T > 1 ? 's' : ''}: ${num(r.wrong)} of ${num(m)} wrong · empirical risk ${ten ? String(r.L) : f(r.L, 4)}`]));
      const g = edgeAt(rows, st.T);
      lines.push(div([`the bound ${f(r.Z, 4)} · constant-edge ceiling ${f(Math.exp(-2 * g * g * st.T), 4)}, γ = ${f(g, 4)}`]));
      $('result').replaceChildren(...lines);
      $('why').textContent = exploreWhy();
      $('compare').hidden = !pin;
      if (pin) {
        const pr = rows[pin.T - 1];
        $('compare').textContent = `Pinned: T = ${pin.T}, empirical risk ${f(pr.L, 4)}, bound ${f(pr.Z, 4)}. Now: T = ${st.T}, empirical risk ${f(r.L, 4)}, bound ${f(r.Z, 4)}.`;
      }
      canvas.setAttribute('aria-label', `${ten ? 'The ten messages' : 'The 20,000 messages'} after round ${st.T}: stump ${stumpText(r.s, words)}, ${num(r.wrong)} of ${num(m)} wrong, bound ${f(r.Z, 4)}.`);
    }

    function doRun(animated = true) {
      const T = parseT(st.typed);
      if (!(T >= 1 && T <= TMAX)) { st.bad = true; render(); return; }
      const box = inbox();
      st.run = runNight(box.base + st.nightIx, box.m, T);
      if (st.signed && st.signed.T !== T) st.signed = null;
      if (animated) animate(); else st.u = 1;
      render();
    }

    function sign() {
      const T = parseT(st.typed), box = inbox();
      if (!(T >= 1 && T <= TMAX)) { st.bad = true; render(); return; }
      if (!st.run || st.run.T !== T) doRun(false);
      const need = smallest(box.m);
      const verdict = T === need ? 'pass' : T < need ? 'short' : 'long';
      st.signed = { T, verdict, first: !st.failed };
      if (verdict === 'pass') {
        if (!st.failed) st.streak++; else st.streak = 0;
        st.passes.push({ box, T, first: !st.failed, run: st.run });
        if (st.streak >= STREAK) st.solved = true;
      } else { st.failed = true; st.streak = 0; }
      render();
    }

    function fixWhy() {
      const box = inbox(), r = st.run, sg = st.signed, m = box.m;
      if (!st.predicted) return 'Answer the question above to unlock the schedule.';
      if (st.bad) return `Type a whole number of rounds from 1 to ${TMAX}.`;
      if (!sg) {
        if (!r) return 'Run tonight to watch one night train, as many nights and round counts as you like. When you know the number, sign the schedule. Only signing counts, and the manager reads only the schedule, never tonight’s run.';
        const z = r.under ? `Tonight’s product bound fell below 1/${m} at round ${r.under}, which proves tonight’s vote perfect, but only after tonight has run.` : `Tonight’s product bound has not reached 1/${m} within ${r.T} rounds.`;
        return `${r.L[r.T - 1] ? `Tonight’s vote of ${r.T} stumps gets ${r.L[r.T - 1]} of the ${m} labelled messages wrong.` : `Tonight’s vote is perfect after ${r.T} rounds.`} ${z}`;
      }
      const c = ceiling(sg.T), k = allowed(sg.T, m);
      if (sg.verdict === 'short') {
        const tonight = r && r.L[sg.T - 1] === 0;
        return `${tonight ? `Tonight’s vote is perfect, but that is tonight. For every night, the theorem only promises e^(−${sg.T}/18) = ${f(c, 4)}: at most ${k} of the ${m} wrong.` : `At ${sg.T} rounds the theorem’s ceiling is e^(−${sg.T}/18) = ${f(c, 4)}: on some night up to ${k} of the ${m} labelled messages may be wrong.`} Not signed, so the streak starts again.`;
      }
      if (sg.verdict === 'long') return `The promise holds: e^(−${sg.T}/18) = ${f(c, 5)} is below 1/${m} = ${f(1 / m, 5)}. But the manager asked for the smallest T that keeps it, and every extra round is one more pass over the ${m} messages, every night. Not signed, so the streak starts again.`;
      const head = `Signed: e^(−${sg.T}/18) = ${f(c, 5)} is below 1/${m} = ${f(1 / m, 5)}, so on every night the vote is right on all ${m} labelled messages.`;
      if (st.solved) return head;
      if (!sg.first) return `${head} This inbox had a wrong signature, so it does not count toward the streak; the next inbox starts it again.`;
      return `${head} ${st.streak} of ${STREAK} in a row.`;
    }

    let counting = 0;
    function countDown(el, from, to, id) {
      if (el.dataset.run === String(id)) return;
      el.dataset.run = String(id);
      cancelAnimationFrame(counting);
      if (K.reduced.matches) { el.textContent = String(to); return; }
      const t0 = performance.now(), span = 1100;
      const step = now => {
        const u = Math.min(1, (now - t0) / span), e = 1 - (1 - u) ** 3;
        el.textContent = String(Math.round(from + (to - from) * e));
        if (u < 1) counting = requestAnimationFrame(step);
      };
      counting = requestAnimationFrame(step);
    }

    function fixRender() {
      const box = inbox(), on = st.predicted, sg = st.signed, done = sg && sg.verdict === 'pass';
      $('task-text').textContent = 'Every night AdaBoost trains on the day’s labelled messages, stumps on the hour, and nobody watches it. Write the number of rounds T into the schedule once. The manager signs only a T that promises, before any night runs, that every night’s vote is right on every labelled message, and wants the smallest such T. The support desk first, then the other shared inboxes with working hours: three in a row, each signed on its first try, and the night job ships.';
      $('streak').textContent = st.solved ? `Signed in a row: ${STREAK} of ${STREAK}.` : `Inbox: ${box.name}, ${num(box.m)} labelled messages a night · signed in a row: ${st.streak} of ${STREAK}`;
      const el = $('T');
      if (el.value !== st.typed) el.value = st.typed;
      el.disabled = !on || done; el.setAttribute('aria-invalid', String(Boolean(on && st.bad)));
      ['run', 'night'].forEach(k => { $(k).disabled = !on || done; });
      $('sign').disabled = !on || done;
      $('advance').hidden = !(done && !st.solved);
      $('another').hidden = !st.solved;
      $('reset').disabled = !on || done;
      const lines = [], r = st.run;
      if (r) {
        lines.push(div([`night ${r.seed - box.base + 1}: genuine mail from ${clock(r.a)} to ${clock(r.b)}, ${r.junk} junk of ${r.m}`]));
        lines.push(div([`after ${r.T} rounds: ${r.L[r.T - 1]} wrong · Z`, ['sub', String(r.T)], ` = ${r.Zs[r.T - 1] < 1e-5 ? 'below 0.00001' : f(r.Zs[r.T - 1], 5)}`]));
      } else lines.push(div([on ? 'no night run yet' : 'locked until you predict']));
      if (sg) {
        const k = allowed(sg.T, box.m);
        lines.push(sg.verdict === 'pass'
          ? div([['span', `signed T = ${sg.T}: ceiling ${f(ceiling(sg.T), 5)}, 0 mistakes allowed on any night`, 'k-pass']])
          : sg.verdict === 'short'
            ? div([['span', `not signed: at T = ${sg.T} the ceiling allows ${k} mistakes`, 'changed']])
            : div([['span', `not signed: T = ${sg.T} keeps the promise but is not the smallest`, 'changed']]));
      }
      $('result').replaceChildren(...lines);
      $('why').textContent = fixWhy();
      $('win').hidden = !st.solved;
      if (st.solved) {
        const last = st.passes.slice(-STREAK);
        $('win-teams').textContent = `Three inboxes in a row, each signed on its first try: ${last.map(p => `${p.box.name} at T = ${p.T}`).join(', ')}.`;
        const lb = last[last.length - 1];
        $('win-first').textContent = String(allowed(3, lb.box.m));
        countDown($('win-now'), allowed(3, lb.box.m), 0, st.passes.length);
        const lr = lb.run;
        $('win-story').textContent = `Promised: every night, the vote is right on all ${lb.box.m} labelled messages of ${lb.box.name}. Tonight it needed far fewer rounds: perfect for good from round ${lr.steady}, and its product bound under 1/${lb.box.m} from round ${lr.under}. The spare rounds, up to ${lb.T}, are the price of the promise, the one number known before any night runs.`;
        document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' }));
      }
      const rr = st.run;
      canvas.setAttribute('aria-label', rr ? `${box.name}, night ${rr.seed - box.base + 1}: after ${rr.T} rounds the vote has ${rr.L[rr.T - 1]} mistakes and the product bound is ${f(rr.Zs[rr.T - 1], 5)}.${sg ? ` Signed T = ${sg.T}, ceiling ${f(ceiling(sg.T), 5)} against 1/${box.m}.` : ''}` : `${box.name}: no night run yet.`);
    }

    function render() { if (explore) exploreRender(); else fixRender(); stage.resize(); }

    if (explore) {
      $('key-fix').hidden = true;
      ['task', 'fix-controls', 'advance', 'another', 'win'].forEach(k => { $(k).hidden = true; });
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      K.ask(q, {
        question: 'Predict first. After round 3 the vote gets all ten messages right, but AdaBoost does not know it is done: it runs round 4 on the new weights, drawn as dot areas below. Which stump does the weak learner return in round 4?',
        options: [['r1', 'free > 0.5, round 1’s stump, again'], ['r2', 'free > 2.5, round 2’s stump, again'], ['r3', 'click > 3.5, round 3’s stump, again'], ['new', 'a stump no round has used yet']],
        right: 'r1',
        hints: {
          r2: 'Free > 2.5 misses 6 and 7. In round 3 they weighed 1/4 each, and round 3’s stump got them right, so the update shrinks them. Work out their new weights and compare with what free > 0.5 misses.',
          r3: 'Click > 3.5 is the stump that just voted, and its mistakes, 9 and 10, are the ones the update makes heavy. After round 3, what share of the weight do 9 and 10 hold? Round 2’s weights for messages 4 and 5 are a clue.',
          new: 'The best unused stump is free > 1.5, which misses 5 and 6. Work out their weights after round 3’s update and compare with free > 0.5, which misses only 4 and 5.',
        },
        explain: 'Round 3’s update gives its two mistakes, 9 and 10, half the weight, 1/4 each, and scales the other eight by 7/13: messages 4 and 5 drop from 1/7 to 1/13, 6 and 7 from 1/4 to 7/52, the rest from 1/28 to 1/52. Free > 0.5 misses only 4 and 5, so ε₄ = 2/13 ≈ 0.1538; free > 2.5 misses 6 and 7, 7/26 ≈ 0.269; click > 3.5 misses 9 and 10, exactly 1/2. No stump beats 2/13, so round 1’s stump returns, with vote ½ log(11/2) ≈ 0.852. Press Next round to see it.',
        onSolved: () => { st.predicted = true; render(); },
        focusAfter: () => $('next'),
      });
      const setT = (T, how) => {
        const rows = ROWS(st.tab), cur = rows[st.T - 1];
        st.prevD = st.tab === 'ten' && cur ? cur.D : null;
        st.T = T;
        if (how === 'step' && st.tab === 'ten') animate(); else st.u = 1;
        render();
      };
      $('next').addEventListener('click', () => setT(st.T + 1, 'step'));
      $('rounds').addEventListener('input', () => setT(Number($('rounds').value), 'slide'));
      host.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => {
        if (b.dataset.tab === st.tab) return;
        st.tab = b.dataset.tab; st.pinned = null; st.u = 1; st.prevD = null;
        st.T = st.tab === 'ten' ? 3 : 1;
        if (st.tab === 'mail' && !MAIL) {
          st.busy = true; render();
          setTimeout(() => { mail(); st.busy = false; render(); }, 30);
          return;
        }
        render();
      }));
      $('pin').addEventListener('click', () => {
        const rows = ROWS(st.tab).slice(0, st.T);
        st.pinned = { tab: st.tab, T: st.T, Z: rows.map(r => r.Z), L: rows.map(r => r.L) }; render();
      });
      $('reset').addEventListener('click', () => { st.pinned = null; st.prevD = null; st.u = 1; st.T = st.tab === 'ten' ? 3 : 1; render(); $('reset').focus(); });
    } else {
      $('key-ex').hidden = true; $('key-fix').hidden = false;
      ['explore-controls', 'pin', 'jump'].forEach(k => { $(k).hidden = true; });
      ['task', 'fix-controls'].forEach(k => { $(k).hidden = false; });
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      K.ask(q, {
        question: 'One prediction before your first try. Tonight the desk’s vote is perfect after three rounds, so you write T = 3 into the schedule. What does that schedule promise for every night, on the desk’s 300 labelled messages?',
        options: [['zero', 'Zero mistakes: tonight proved it'], ['one', 'At most one mistake'], ['forty', 'At most 40 wrong'], ['253', 'At most 253 wrong']],
        right: '253',
        hints: {
          zero: 'Tonight’s run is one night. The promise has to hold for every window and every mix of hours, and only one number covers them all before they run: the theorem’s ceiling. What is it at T = 3?',
          one: 'One mistake is what the ceiling allows when it sits between 1/300 and 2/300. Put T = 3 into e^(−T/18) and multiply by 300.',
          forty: '40 is what the ceiling allows at T = 36, the snippet above. Put T = 3 into e^(−T/18) instead.',
        },
        explain: 'The schedule’s promise is the ceiling, not tonight’s run. At T = 3 it is e^(−3/18) ≈ 0.8465, and 0.8465 × 300 ≈ 253.9, so on any night at most 253 of the 300 may be wrong. Tonight’s perfect vote is tonight’s: run the desk’s first night at T = 4 and see. Then find the T the manager can sign.',
        onSolved: () => { st.predicted = true; render(); },
        focusAfter: () => $('run'),
      });
      $('T').addEventListener('input', () => { st.typed = $('T').value; st.bad = false; if (st.signed && st.signed.verdict !== 'pass') st.signed = null; render(); });
      $('T').addEventListener('keydown', e => { if (e.key === 'Enter') doRun(); });
      $('run').addEventListener('click', () => doRun());
      $('night').addEventListener('click', () => { st.nightIx++; doRun(); });
      $('sign').addEventListener('click', sign);
      const load = () => { Object.assign(st, { nightIx: 0, typed: '3', run: null, signed: null, failed: false, bad: false, u: 1 }); };
      $('advance').addEventListener('click', () => { st.seq++; load(); render(); $('T').focus(); });
      $('another').addEventListener('click', () => { st.seq = STREAK * (Math.floor(st.seq / STREAK) + 1); Object.assign(st, { streak: 0, solved: false, passes: [] }); load(); render(); $('T').focus(); });
      $('reset').addEventListener('click', () => { Object.assign(st, { typed: '3', run: null, signed: null, bad: false, u: 1 }); render(); $('reset').focus(); });
    }
    render();
    return { host };
  }

  mount(document.getElementById('lab'), 'explore');
  document.getElementById('start-act2').addEventListener('click', () => {
    const m = document.getElementById('act2-mount'), host = document.createElement('div');
    host.className = 'lab'; host.id = 'lab2';
    m.replaceWith(host);
    mount(host, 'fix');
    host.querySelector('.k-ask button').focus();
  });
})();
