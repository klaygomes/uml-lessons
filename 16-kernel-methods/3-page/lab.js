/* Folded strip adapted from the iwrzwr visual archive, Folding Topology (Calibration Desk). MIT License, Copyright (c) 2026 Kagan Yaldizkaya. */
(() => {
  const K = window.Kit, MINUS = K.MINUS, DATA = window.LAB_DATA;
  const root = document.documentElement;
  const size = k => parseFloat(getComputedStyle(root).getPropertyValue(k));
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ease = u => 1 - (1 - u) ** 3;
  const num = v => Math.round(v).toLocaleString('en-US');
  const SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
  const sci = v => {
    if (v < 1e6) return num(v);
    const e = Math.floor(Math.log10(v)), m = v / 10 ** e;
    return `${m.toFixed(2)} × 10${String(e).split('').map(d => SUP[d]).join('')}`;
  };
  const list = names => (names.length < 2 ? names[0] || '' : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`);
  const XS = Array.from({ length: 21 }, (_, i) => i - 10);
  const YX = x => (Math.abs(x) > 2 ? 1 : -1);
  const LETTERS = 'ABCDEFGHIJKL';
  const WORDS = DATA.words;
  const LINES = DATA.lines.map(([ws, y, sIndex], i) => ({ name: LETTERS[i], ws, set: new Set(ws), y, sIndex }));
  const ALL = DATA.all.map((ws, i) => ({ ws, set: new Set(ws), y: DATA.allY[i] }));
  const TRAINED = new Set(LINES.map(l => DATA.all.findIndex(a => a.join() === l.ws.join())));
  const text = ws => ws.map(w => WORDS[w]).join(' ');
  const shared = (a, b) => { let c = 0; a.forEach(w => { if (b.has(w)) c++; }); return c; };

  const KERNELS1 = [
    { id: 'linear', label: 'linear', kind: 'poly', par: 1 },
    { id: 'poly2', label: 'degree 2', kind: 'poly', par: 2 },
    { id: 'poly3', label: 'degree 3', kind: 'poly', par: 3 },
    { id: 'poly4', label: 'degree 4', kind: 'poly', par: 4 },
    { id: 'g025', label: 'Gaussian σ = 0.25', kind: 'gauss', par: 0.25 },
    { id: 'g1', label: 'Gaussian σ = 1', kind: 'gauss', par: 1 },
    { id: 'g4', label: 'Gaussian σ = 4', kind: 'gauss', par: 4 },
  ];
  const KERNELS2 = [
    { id: 'linear', label: 'linear' }, { id: 'poly2', label: 'degree 2' }, { id: 'poly3', label: 'degree 3' }, { id: 'poly4', label: 'degree 4' },
    { id: 'g2', label: 'Gaussian σ = 2' }, { id: 'g8', label: 'Gaussian σ = 8' }, { id: 'g32', label: 'Gaussian σ = 32' }, { id: 'g128', label: 'Gaussian σ = 128' },
  ].map(k => ({ ...k, ...DATA.act2[k.id] }));
  const kernelName = k => (k.kind === 'poly' ? (k.par === 1 ? 'the linear kernel' : `the degree-${k.par} kernel`) : `the Gaussian kernel with σ = ${k.par}`);
  const levelsOf = k => [0, 1, 2, 3].map(c => (k.kind === 'poly' ? (1 + c) ** k.par : Math.exp(-(6 - 2 * c) / (2 * k.par))));
  const sup = n => String(n).split('').map(d => SUP[d]).join('');
  const fmtK = v => {
    if (Number.isInteger(v)) return num(v);
    if (v >= 0.0005) return v.toFixed(3);
    const e = Math.floor(Math.log10(v));
    return `${(v / 10 ** e).toFixed(1)} × 10⁻${sup(-e)}`;
  };
  const dimOf = k => (k.kind === 'poly' ? num(9 ** k.par) : 'infinitely many');

  function mulberry32(seed) {
    let a = seed;
    return () => {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function world(seed, n) {
    const r = mulberry32(seed), out = [];
    for (let i = 0; i < n; i++) {
      const T = [0, 1, 2, 3].filter(() => r() < 0.5);
      if (T.length === 4) T.splice(Math.floor(r() * 4), 1);
      const F = [];
      while (T.length + F.length < 3) { const f = 4 + Math.floor(r() * (DATA.d - 4)); if (!F.includes(f)) F.push(f); }
      const P = T.reduce((s, w) => s | (1 << w), 0);
      out.push({ P, F, y: (P & 3) === 3 || (P & 12) === 12 ? 1 : -1 });
    }
    return out;
  }
  const POP = Array.from({ length: 16 }, (_, p) => (p & 1) + (p >> 1 & 1) + (p >> 2 & 1) + (p >> 3 & 1));
  let ARCH = null, TESTSET = null;
  const runs = new Map();
  const tryLam = (k, m) => 2 * Math.sqrt(2 * k.rho ** 2 / ((k.B === null ? k.u2 : k.B ** 2) * m));
  function measure(k, m) {
    const key = `${k.id}:${m}`;
    if (runs.has(key)) return runs.get(key);
    if (!ARCH) { ARCH = world(DATA.seeds.archive, DATA.budget); TESTSET = world(DATA.seeds.test, DATA.test); }
    const L = levelsOf(k), lam = tryLam(k, m), r = mulberry32(DATA.seeds.draw), inv = new Map();
    for (let j = 0; j < m; j++) ARCH[j].F.forEach(f => { if (!inv.has(f)) inv.set(f, []); inv.get(f).push(j); });
    const score = (P, F, coef, sums) => {
      let s = 0;
      for (let p = 0; p < 16; p++) if (sums[p]) s += sums[p] * L[POP[p & P]];
      const touched = new Map();
      F.forEach(f => (inv.get(f) || []).forEach(j => { if (coef[j]) touched.set(j, (touched.get(j) || 0) + 1); }));
      touched.forEach((n, j) => { const c = POP[ARCH[j].P & P]; s += coef[j] * (L[c + n] - L[c]); });
      return s;
    };
    const beta = new Array(m).fill(0), since = new Array(m).fill(1), acc = new Array(m).fill(0), sums = new Array(16).fill(0), H = [0];
    for (let t = 1; t <= m; t++) H.push(H[t - 1] + 1 / t);
    for (let t = 1; t <= m; t++) {
      const i = Math.floor(r() * m), { P, F, y } = ARCH[i];
      if (y * score(P, F, beta, sums) < lam * t) {
        acc[i] += beta[i] * (H[t] - H[since[i] - 1]); since[i] = t + 1;
        beta[i] += y; sums[P] += y;
      }
    }
    const abar = acc.map((a, j) => (a + beta[j] * (H[m] - H[since[j] - 1])) / (lam * m)), bsums = new Array(16).fill(0);
    for (let j = 0; j < m; j++) bsums[ARCH[j].P] += abar[j];
    let wrong = 0, through = 0;
    TESTSET.forEach(({ P, F, y }) => { const g = score(P, F, abar, bsums) > 0 ? 1 : -1; if (g !== y) wrong++; if (g < 0 && y > 0) through++; });
    const out = { wrong, through, err: wrong / DATA.test, lam };
    runs.set(key, out);
    return out;
  }
  function needed(k, E) {
    if (k.B === null) return Infinity;
    if (k.kind === 'poly') { const n = 8 * k.rho ** 2 * (k.c + 8) * 10000, d = E * E * k.c; return Math.floor((n + d - 1) / d); }
    return Math.ceil(8 * k.rho ** 2 * k.B ** 2 / (E / 100) ** 2);
  }
  const certifies = (k, m, E) => k.B !== null && (k.kind === 'poly' ? 8 * k.rho ** 2 * (k.c + 8) * 10000 <= E * E * k.c * m : 8 * k.rho ** 2 * k.B ** 2 / m <= (E / 100) ** 2);
  const boundOf = (k, m) => (k.B === null ? null : Math.sqrt(8 * k.rho ** 2 * k.B ** 2 / m));
  const mailLayout = w => (w >= 680 ? { wide: true, cs: 17 } : { wide: false, cs: Math.min(19, Math.floor((w - 56) / 12)) });
  const small = v => { if (v >= 0.001) return v.toPrecision(3); const e = Math.floor(Math.log10(v)); return `${(v / 10 ** e).toFixed(2)} × 10⁻${sup(-e)}`; };
  const pct = v => `${(v * 100).toFixed(2)}%`;
  const CHECKS = 3, STREAK = 2, SLACK = 1.05;

  function rich(el, parts) {
    el.replaceChildren();
    parts.forEach(p => {
      if (typeof p === 'string') { el.append(p); return; }
      const [tag, t, cls] = p, e = document.createElement(tag);
      e.textContent = t; if (cls) e.className = cls; el.append(e);
    });
    return el;
  }
  const div = parts => rich(document.createElement('div'), parts);
  function label(s, t, x, y, { color, align = 'center', size: sz, weight = 400, font = 'mono', min = 4, max } = {}) {
    const { ctx } = s, fam = getComputedStyle(root).getPropertyValue(font === 'mono' ? '--font-mono' : '--font-ui').trim();
    ctx.font = `${weight} ${sz}px ${fam}`;
    const w = ctx.measureText(t).width, hi = (max ?? s.w - 4);
    let left = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
    left = clamp(left, min, hi - w);
    s.pen.text(t, left, y, { align: 'left', color, size: sz, font, weight });
    return { left, w };
  }
  function point(s, x, y, plus, color, r = 5) {
    if (plus) s.pen.dot(x, y, r, color);
    else { s.pen.dot(x, y, r, s.c.paper); s.pen.ring(x, y, r - 0.5, color, 2); }
  }
  function diamond(s, x, y, color, filled = false) {
    const p = [[x, y - 7], [x + 7, y], [x, y + 7], [x - 7, y], [x, y - 7]];
    if (filled) { s.ctx.fillStyle = color; s.ctx.beginPath(); p.forEach(([a, b], i) => (i ? s.ctx.lineTo(a, b) : s.ctx.moveTo(a, b))); s.ctx.fill(); }
    s.pen.line(p, color, 2);
  }

  function mount(host, mode) {
    host.replaceChildren(document.getElementById('kernel-lab').content.cloneNode(true));
    const uid = `${host.id}-`, $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    const explore = mode === 'explore';
    const KS = explore ? KERNELS1 : KERNELS2;
    const st = explore
      ? { predicted: false, lifted: false, side: 1, t: 0, b: 2, kernel: 'linear', pinned: null, anim: null }
      : { predicted: false, kernel: 'linear', m: 1000, ci: 0, tries: 0, checks: [], last: null, streak: 0, solved: false, done: false, out: false, passes: [] };
    const kNow = () => KS.find(k => k.id === st.kernel);
    const caseNow = () => DATA.cases[st.ci % DATA.cases.length];
    const E = () => Math.round(caseNow() * 100);

    const buttons = KS.map(k => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = k.label; b.dataset.id = k.id; b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', () => { st.kernel = k.id; render(); });
      return b;
    });
    $('kernels').append(...buttons);
    $('lines-ol').append(...LINES.map(l => { const li = document.createElement('li'); li.textContent = `${l.name} ${text(l.ws)} (${l.y > 0 ? 'junk' : 'keep'})`; return li; }));

    function lineMistakes(lifted, side, t, b) {
      const wrong = XS.filter(x => (lifted ? (x * x - b > 0 ? 1 : -1) : (side > 0 ? (x > t ? 1 : -1) : (x < t ? 1 : -1))) !== YX(x));
      const gap = lifted ? Math.min(...XS.map(x => Math.abs(x * x - b))) : null;
      return { wrong, gap };
    }
    const hMap = (P, h) => (h <= 12 ? P.bottom - (h / 12) * 0.6 * P.span : P.bottom - 0.68 * P.span - ((h - 12) / 88) * 0.32 * P.span);

    function drawLine(s) {
      const { pen, c, w, h } = s, fig = size('--text-fig');
      const P = { left: 44, right: w - 18, top: 22, bottom: h - 40 };
      P.span = P.bottom - P.top;
      const X = x => P.left + (x + 10.8) / 21.6 * (P.right - P.left);
      const lift = st.anim ? st.anim.u : (st.lifted ? 1 : 0);
      const progress = x => ease(clamp(lift * 1.6 - Math.abs(x) / 10 * 0.6));
      pen.line([[P.left, P.bottom], [P.right, P.bottom]], c.rule, 1);
      [-10, -5, 0, 5, 10].forEach(v => { pen.line([[X(v), P.bottom], [X(v), P.bottom + 4]], c.soft, 1); label(s, v < 0 ? `${MINUS}${-v}` : String(v), X(v), P.bottom + 18, { color: c.soft, size: fig }); });
      label(s, 'x →', P.right, P.bottom + 34, { color: c.soft, size: fig, align: 'right' });
      if (lift > 0) {
        pen.line([[P.left, P.top], [P.left, P.bottom]], c.rule, 1);
        [[0, '0'], [4, '4'], [9, '9'], [12, '12'], [100, '100']].forEach(([v, t]) => label(s, t, P.left - 6, hMap(P, v) + 4, { color: c.soft, size: fig, align: 'right', min: 2 }));
        const yb = (hMap(P, 12) + hMap(P, 13)) / 2;
        pen.line([[P.left - 5, yb + 3], [P.left + 5, yb - 1]], c.soft, 1.5);
        pen.line([[P.left - 5, yb + 7], [P.left + 5, yb + 3]], c.soft, 1.5);
        label(s, 'height x²', P.left + 8, P.top - 6, { color: c.soft, size: fig, align: 'left' });
      }
      const pts = XS.map(x => [X(x), hMap(P, x * x * progress(x))]);
      const moving = st.anim && st.anim.u < 1;
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], up = [[a[0], a[1] - 4], [b[0], b[1] - 4]], lo = [[b[0], b[1] + 4], [a[0], a[1] + 4]];
        const face = [...up, ...lo, up[0]], alpha = i % 2 ? 0.45 : 0.85;
        s.ctx.globalAlpha = 0.5; s.ctx.fillStyle = c.paper2; s.ctx.beginPath(); face.forEach(([p, q], j) => (j ? s.ctx.lineTo(p, q) : s.ctx.moveTo(p, q))); s.ctx.fill(); s.ctx.globalAlpha = 1;
        pen.line(face, c.soft, 1, [], alpha);
        if (i % 2 === 0) pen.line([up[0], lo[0]], c.soft, 1, [], alpha * 0.3);
        const xa = XS[i], xb = XS[i + 1], pa = progress(xa), pb = progress(xb);
        if (moving && ((pa > 0.02 && pa < 0.98) || (pb > 0.02 && pb < 0.98))) pen.line([[b[0], b[1] - 4], [b[0], b[1] + 4]], c.accent, 2);
      }
      const R = lineMistakes(st.lifted && !moving, st.side, st.t, st.b), bad = new Set(R.wrong);
      if (st.pinned && st.pinned.line) {
        const q = st.pinned.line;
        if (q.lifted && lift >= 1) pen.line([[P.left, hMap(P, q.b)], [P.right, hMap(P, q.b)]], c.input, 2, [6, 4], 0.9);
        if (!q.lifted && lift <= 0) pen.line([[X(q.t), P.top + 6], [X(q.t), P.bottom]], c.input, 2, [6, 4], 0.9);
      }
      if (st.predicted && !moving) {
        if (st.lifted) {
          const y = hMap(P, st.b);
          pen.line([[P.left, y], [P.right, y]], c.input, 2.5);
          label(s, `b = ${st.b.toFixed(2)}`, P.right, y - 8, { color: c.input, size: fig, align: 'right', weight: 600 });
        } else {
          const x = X(st.t);
          pen.line([[x, P.top + 6], [x, P.bottom]], c.input, 2.5);
          const tip = x + st.side * 30;
          pen.line([[x, P.top + 16], [tip, P.top + 16]], c.input, 2);
          pen.line([[tip - st.side * 6, P.top + 11], [tip, P.top + 16], [tip - st.side * 6, P.top + 21]], c.input, 2);
          label(s, '+1 side', tip + st.side * 6, P.top + 20, { color: c.input, size: fig, align: st.side > 0 ? 'left' : 'right', weight: 600 });
        }
      }
      XS.forEach((x, i) => {
        const [px, py] = pts[i];
        point(s, px, py, YX(x) > 0, c.ink, 4.5);
        if (st.predicted && !moving && bad.has(x)) pen.ring(px, py, 9, c.accent, 2);
      });
      if (!st.predicted) label(s, 'locked until you predict', (P.left + P.right) / 2, P.top + 30, { color: c.soft, size: fig });
    }

    function gramOf(k) { const L = levelsOf(k); return LINES.map(a => LINES.map(b => L[shared(a.set, b.set)])); }

    function drawMail(s) {
      const { pen, c, w } = s, fig = size('--text-fig'), micro = size('--text-micro');
      const k = kNow(), G = gramOf(k), top = Math.max(...G.map(r => Math.max(...r))), res = DATA.act1[k.id];
      const { wide, cs } = mailLayout(w);
      const gx = wide ? 40 : Math.round((w - 12 * cs) / 2 + 10), gy = 46;
      label(s, `Gram matrix G, 12 × 12`, wide ? 8 : gx - 26, 18, { color: c.ink, size: micro, font: 'ui', weight: 600, align: 'left' });
      LINES.forEach((l, i) => {
        label(s, l.name, gx - 8, gy + i * cs + cs / 2 + 4, { color: c.soft, size: fig, align: 'right', min: 2 });
        label(s, l.name, gx + i * cs + cs / 2, gy - 6, { color: c.soft, size: fig });
        G[i].forEach((v, j) => pen.rect(gx + j * cs + 0.5, gy + i * cs + 0.5, cs - 1, cs - 1, c.ink, 0.06 + 0.88 * v / top));
      });
      if (k.id === 'linear' && st.predicted) {
        s.ctx.strokeStyle = c.accent; s.ctx.lineWidth = 2; s.ctx.strokeRect(gx - 1, gy - 1, 4 * cs + 2, 4 * cs + 2);
        label(s, 'A, B, C, D: equal sums', gx, gy + 12 * cs + 18, { color: c.accentInk, size: fig, align: 'left', weight: 600 });
      }
      const ox = wide ? gx + 12 * cs + 48 : 8, oy = wide ? 46 : gy + 12 * cs + 50, avail = w - ox - 12;
      const junkCols = wide ? 12 : 6, keepCols = wide ? 22 : 11, sp = Math.min(wide ? 19 : 28, avail / keepCols), r = 5;
      const wrong = new Set(st.predicted ? res.wrong : []), pinned = st.pinned && st.pinned.kernel ? new Set(DATA.act1[st.pinned.kernel].wrong) : null;
      const groups = [{ title: '12 junk lines', items: ALL.map((a, i) => i).filter(i => ALL[i].y > 0), cols: junkCols }, { title: '44 keep lines', items: ALL.map((a, i) => i).filter(i => ALL[i].y < 0), cols: keepCols }];
      let y = oy;
      groups.forEach(g => {
        label(s, g.title, ox, y - 10, { color: c.ink, size: micro, font: 'ui', weight: 600, align: 'left' });
        g.items.forEach((idx, n) => {
          const px = ox + sp / 2 + (n % g.cols) * sp, py = y + 8 + Math.floor(n / g.cols) * 26;
          point(s, px, py, ALL[idx].y > 0, c.ink, r);
          if (TRAINED.has(idx)) pen.line([[px - 5, py + 10], [px + 5, py + 10]], c.soft, 2);
          if (pinned && pinned.has(idx)) pen.line(Array.from({ length: 25 }, (_, q) => [px + 11 * Math.cos(q / 24 * Math.PI * 2), py + 11 * Math.sin(q / 24 * Math.PI * 2)]), c.input, 1.5, [3, 3]);
          if (wrong.has(idx)) pen.ring(px, py, 8, c.accent, 2);
        });
        y += 8 + Math.ceil(g.items.length / g.cols) * 26 + 30;
      });
      if (!st.predicted) label(s, 'mistakes locked until you predict', ox, y - 16, { color: c.soft, size: fig, align: 'left' });
    }

    function drawFix(s) {
      const { pen, c, w, h } = s, fig = size('--text-fig');
      const P = { left: 52, right: w - 20, top: 72, bottom: h - 44 };
      const X = m => P.left + (P.right - P.left) * m / DATA.budget, Y = v => P.bottom - (P.bottom - P.top) * clamp(v, 0, 1);
      pen.line([[P.left, P.bottom], [P.right, P.bottom]], c.rule, 1);
      pen.line([[P.left, P.top], [P.left, P.bottom]], c.rule, 1);
      [0, 5000, 10000, 15000, 20000].forEach(v => { pen.line([[X(v), P.bottom], [X(v), P.bottom + 4]], c.soft, 1); label(s, num(v), X(v), P.bottom + 18, { color: c.soft, size: fig, max: s.w - 2 }); });
      label(s, 'labels m →', P.right, P.bottom + 34, { color: c.soft, size: fig, align: 'right' });
      [0, 0.5, 1].forEach(v => label(s, v ? String(v) : '0', P.left - 6, Y(v) + 4, { color: c.soft, size: fig, align: 'right', min: 2 }));
      label(s, 'bound or error', 8, 14, { color: c.soft, size: fig, align: 'left' });
      label(s, 'past 1', 8, P.top - 17, { color: c.soft, size: fig, align: 'left' });
      pen.line([[P.left, P.top - 12], [P.right, P.top - 12]], c.rule, 1, [2, 4]);
      const eps = caseNow();
      pen.line([[P.left, Y(eps)], [P.right, Y(eps)]], c.soft, 2, [7, 5]);
      label(s, `target ε = ${eps}`, P.right, Y(eps) + 16, { color: c.soft, size: fig, align: 'right' });
      if (!st.predicted) { label(s, 'locked until you predict', (P.left + P.right) / 2, P.top + 30, { color: c.soft, size: fig }); return; }
      const won = st.done && st.last && st.last.pass;
      if (won) {
        const k = KS.find(q => q.id === st.last.kernel), pts = [];
        for (let m = 600; m <= DATA.budget; m += 100) pts.push([X(m), Y(boundOf(k, m))]);
        pen.line(pts, c.ok, 1.5, [5, 4]);
        const n = needed(k, E());
        pen.line([[X(n), Y(eps)], [X(n), P.bottom]], c.ok, 1.5, [2, 3]);
        label(s, `fewest: ${num(n)}`, X(n) + 6, P.bottom - 8, { color: c.ok, size: fig, weight: 600, align: 'left' });
      }
      st.checks.forEach((q, i) => {
        const x = X(q.m), latest = i === st.checks.length - 1, color = q.pass ? c.ok : c.accent;
        pen.dot(x, Y(q.err), 4.5, c.ink);
        if (q.bound === null) label(s, 'no certificate', x, 40, { color: c.accentInk, size: fig, weight: latest ? 600 : 400 });
        else if (q.bound > 1) { diamond(s, x, 34, color); label(s, `${sci(q.need)} needed`, x, 58, { color: q.pass ? c.ok : c.accentInk, size: fig, weight: latest ? 600 : 400 }); }
        else diamond(s, x, Y(q.bound), color, q.pass);
        pen.line([[x, P.bottom - 3], [x, P.bottom + 3]], c.ink, 1.5);
      });
    }

    const lineCanvas = $('line'), mailCanvas = $('mail');
    const lineStage = explore ? K.stage(lineCanvas, drawLine, { height: w => (w < 560 ? 300 : 270) }) : null;
    const mailStage = K.stage(mailCanvas, s => (explore ? drawMail(s) : drawFix(s)), {
      height: w => (explore ? (mailLayout(w).wide ? 300 : mailLayout(w).cs * 12 + 334) : (w < 560 ? 330 : 300)),
    });
    const loop = explore ? K.loop(host, dt => {
      if (!st.anim) { loop.stop(); return; }
      st.anim.u = clamp(st.anim.u + st.anim.dir * dt / 1.4);
      lineStage.redraw();
      if ((st.anim.dir > 0 && st.anim.u >= 1) || (st.anim.dir < 0 && st.anim.u <= 0)) { st.anim = null; loop.stop(); render(); }
    }) : null;
    function animateLift(dir) {
      if (K.reduced.matches) { st.anim = null; return; }
      st.anim = { u: dir > 0 ? 0 : 1, dir }; loop.start();
    }

    function lineWhy() {
      if (!st.predicted) return 'Answer the question above to open the lab.';
      const R = lineMistakes(st.lifted, st.side, st.t, st.b), n = R.wrong.length;
      if (!st.lifted) {
        const all = st.side > 0 ? st.t < -10 : st.t > 10, none = st.side > 0 ? st.t >= 10 : st.t <= -10;
        if (all) return `Every point is on the +1 side, so the 5 middle points are wrong. That is the best any threshold does: the +1 points sit on both sides of the middle, and a threshold has only one +1 side. Now lift the line.`;
        if (none) return `Every point is on the −1 side, so all 16 outer points are wrong.`;
        return `${n} mistakes: whichever way the threshold faces, it calls one whole end of the line −1, and both ends hold +1 points. No threshold beats 5 mistakes. Lift the line to give the rule a second coordinate.`;
      }
      const b = st.b;
      if (b < 4) return `Below height 4: ${list(R.wrong.map(x => (x < 0 ? `${MINUS}${-x}` : String(x))))} sit above the line, so they are called +1 and are wrong.`;
      if (b === 4) return `Exactly at height 4: x = ${MINUS}2 and 2 sit on the line. Their score is 0, which counts as ${MINUS}1 and happens to be right, but they have no room at all.`;
      if (b < 9) return `Between heights 4 and 9 every point is on its own side: 0 mistakes, and the closest point sits ${R.gap.toFixed(2)} from the line. The rule is linear in the plane and quite nonlinear on the line.`;
      if (b === 9) return `Exactly at height 9: x = ${MINUS}3 and 3 sit on the line. Their score is 0, which counts as ${MINUS}1, so both are wrong.`;
      return `Above height 9: x = ${MINUS}3 and 3, at height 9, fall below the line and are called ${MINUS}1.`;
    }
    function lineRender() {
      const on = st.predicted, R = lineMistakes(st.lifted, st.side, st.t, st.b);
      ['lift', 'side', 't', 'b'].forEach(k => { $(k).disabled = !on; });
      $('side').disabled = !on || st.lifted;
      $('lift').setAttribute('aria-pressed', String(st.lifted));
      $('t-box').hidden = st.lifted; $('b-box').hidden = !st.lifted;
      $('side').textContent = `Positive side: ${st.side > 0 ? 'right' : 'left'} of t`;
      $('t-out').textContent = K.fmt(st.t, 1); $('b-out').textContent = st.b.toFixed(2);
      $('key-strip').hidden = !st.lifted; $('key-linepin').hidden = !(st.pinned && st.pinned.line);
      const rule = st.lifted ? `+1 when x² ${MINUS} ${st.b.toFixed(2)} > 0, w = (0, 1)` : `+1 when x ${st.side > 0 ? '>' : '<'} ${K.fmt(st.t, 1)}`;
      $('line-result').replaceChildren(on ? div([`${rule} · mistakes: `, ['span', `${R.wrong.length} of 21`, R.wrong.length ? 'changed' : 'k-pass'], st.lifted && !R.wrong.length ? ` · closest point ${R.gap.toFixed(2)} from the line` : '']) : div(['locked until you predict']));
      $('line-why').textContent = lineWhy();
      lineCanvas.setAttribute('aria-label', `The 21 points ${st.lifted ? `on the parabola, with the line at height ${st.b.toFixed(2)}` : `on the line, with the threshold at ${K.fmt(st.t, 1)}`}: ${R.wrong.length} mistakes.`);
    }

    function mailWhy() {
      if (!st.predicted) return '';
      const k = kNow(), res = DATA.act1[k.id], wr = res.wrong.map(i => ALL[i]);
      const missed = wr.filter(a => a.y > 0).length, flagged = wr.length - missed;
      const named = wr.length <= 4 ? `: ${list(wr.map(a => `${text(a.ws)} (a ${a.y > 0 ? 'junk' : 'keep'} line)`))}` : '';
      const tail = `${wr.length} of 56 wrong${named}, ${missed} junk missed and ${flagged} keep flagged.`;
      if (k.id === 'linear') return `The linear kernel, 1 + shared words, is a halfspace on single words. A, B, C and D have equal sums, so training ends with ${res.train} of them wrong, ${list(LINES.filter(l => res.wrong.includes(DATA.all.findIndex(a => a.join() === l.ws.join()))).map(l => l.name))}, and on all 56 lines it gets ${tail} Weights on single words see winner with verify the way they see winner with claim.`;
      if (k.kind === 'poly') return `Degree ${k.par}: each line has ${dimOf(k)} coordinates, one per list of ${k.par} picks from the 8 words and the constant, and a pair such as winner and claim gets its own. Training ends with 0 mistakes; ${tail} The learner still keeps only 12 coefficients, ${res.nonzero} of them nonzero.`;
      const L = levelsOf(k);
      return `Gaussian, σ = ${k.par}: a line one word away scores ${fmtK(L[2])}, a line with nothing in common ${fmtK(L[0])}. ${k.par < 1 ? 'Every other line looks far, so the Gram matrix is nearly the identity and each training line labels only itself and its close neighbours.' : k.par > 1 ? 'Every line looks fairly close to every other, so nearness in words drowns the pair that matters.' : 'Lines that share two words look close, lines that share none look far.'} Training ends with 0 mistakes; ${tail}`;
    }
    function mailRender() {
      const on = st.predicted, k = kNow(), res = DATA.act1[k.id], L = levelsOf(k);
      buttons.forEach(b => { b.disabled = !on; b.setAttribute('aria-pressed', String(b.dataset.id === st.kernel)); });
      $('kernel-note').textContent = 'Twelve training lines over eight words (winner, claim, verify, password, lunch, meeting, invoice, report), A to L, five junk and seven keep; A, B, C and D are the four messages from the opening. Pick a kernel: the lab trains KernelSGD-SoftSVM on the twelve with λ = 0.0137, T = 2,000 and seed 0, then labels all 56 possible three-word lines.';
      $('key-mailpin').hidden = !(st.pinned && st.pinned.kernel);
      const lines = [];
      if (!on) lines.push(div(['locked until you predict']));
      else {
        lines.push(div([`${KS.find(q => q.id === st.kernel).label} · coordinates per line: ${dimOf(k)} · numbers the learner keeps: 12 coefficients, ${res.nonzero} nonzero, plus the 12 lines`]));
        lines.push(div([`Gram entries for 3, 2, 1, 0 shared words: ${[3, 2, 1, 0].map(c => fmtK(L[c])).join(', ')} · training mistakes: ${res.train} · wrong on the 56 lines: `, ['span', String(res.wrong.length), res.wrong.length > 3 ? 'changed' : ''], '']));
      }
      $('result').replaceChildren(...lines);
      $('why').textContent = mailWhy();
      $('compare').hidden = !st.pinned;
      if (st.pinned) {
        const p = st.pinned, pk = KS.find(q => q.id === p.kernel), pr = DATA.act1[p.kernel], pl = lineMistakes(p.line.lifted, p.line.side, p.line.t, p.line.b);
        const nowl = lineMistakes(st.lifted, st.side, st.t, st.b);
        const ruleOf = q => (q.lifted ? `height b = ${q.b.toFixed(2)}` : `threshold ${K.fmt(q.t, 1)}, +1 ${q.side > 0 ? 'right' : 'left'}`);
        const same = p.kernel === st.kernel ? ' Same kernel as the pin.' : pr.wrong.length < res.wrong.length ? ' The pinned kernel mislabels fewer lines.' : pr.wrong.length > res.wrong.length ? ' This kernel mislabels fewer lines than the pinned one.' : ' Same count, different lines.';
        $('compare').textContent = `Pinned: ${ruleOf(p.line)} (${pl.wrong.length} mistakes) and ${pk.label} (${pr.wrong.length} of 56 wrong). Now: ${ruleOf(st)} (${nowl.wrong.length}) and ${k.label} (${res.wrong.length} of 56).${same}`;
      }
      mailCanvas.setAttribute('aria-label', `Gram matrix of the twelve training lines for ${k.label}, and the 56 possible lines${on ? `, ${res.wrong.length} of them mislabelled` : ''}.`);
    }

    function fixWhy() {
      const q = st.last, eps = caseNow();
      if (!st.predicted) return 'Answer the question above to open the controls.';
      if (!q) return `Pick a kernel and a label count, then press Train and check. ${CHECKS} checks this month.`;
      const k = KS.find(z => z.id === q.kernel);
      let why;
      if (q.pass) why = `Certified: with ρ = ${k.rho} and B = ${k.B.toFixed(3)}, the bound at ${num(q.m)} labels is ${q.bound.toFixed(3)} ≤ ${eps}, within 5% of the fewest labels it needs, and the measured error is ${pct(q.err)}.`;
      else if (k.B === null) why = `No halfspace on single words separates A, B, C and D: their sums are equal. Worse, every comparison vector pays an average hinge loss of at least ${DATA.linearFloor} on this mail, so the bound stays above ${DATA.linearFloor} at any number of labels. The measured error, ${pct(q.err)}, comes with no promise for next month.`;
      else if (k.kind === 'gauss') why = `Measured error ${pct(q.err)}, but the best certificate the lab knows for this kernel, B = ${sci(k.B)} with ρ = 1, needs ${sci(q.need)} labels at ε = ${eps}, more than the ${num(DATA.possible)} possible lines. Nearness in words does not line up with pairs, so no small separator is known, and a low error without a certificate is luck.`;
      else if (q.need > DATA.budget) why = `Smaller B, larger ρ: ρB = ${(k.rho * k.B).toFixed(3)} for degree ${k.par}, which needs more labels than the budget of ${num(DATA.budget)} at ε = ${eps}.`;
      else if (!q.cert) why = `The bound certifies ${q.bound.toFixed(3)} at ${num(q.m)} labels, above ε = ${eps}. The certificate is ρ = ${k.rho}, B = ${k.B.toFixed(3)}: you need m ≥ 8ρ²B²/ε².`;
      else if (k.par !== 2) why = `Certified at ${q.bound.toFixed(3)} with ${num(q.m)} labels, but ρB = ${(k.rho * k.B).toFixed(3)} for degree ${k.par}. Operations pays for every label, and a kernel with a smaller ρB certifies the same ε with fewer.`;
      else if (q.m > SLACK * q.need) why = `Certified at ${q.bound.toFixed(3)} ≤ ${eps}, but ${num(q.m)} labels is more than the certificate asks for. Operations pays for every label: ship with the fewest that certify, within 5%.`;
      else why = `The certificate holds, but the measured error ${pct(q.err)} is above ε = ${eps}. Try again.`;
      if (q.pass && st.solved && st.streak === STREAK) why += ` That is ${STREAK} months in a row.`;
      else if (q.pass && st.solved) why += ` ${st.streak} months in a row. Press Try another month for more.`;
      else if (q.pass) why += ` ${st.streak} of ${STREAK} months in a row. Press Next month.`;
      else if (st.out) why += ` That was check ${CHECKS} of ${CHECKS}: this month ships nothing, and the streak starts again. Press Start again with the next month.`;
      else why += ` Check ${st.tries} of ${CHECKS}.`;
      return why;
    }

    let counting = 0;
    function countDown(el, from, to, id) {
      if (el.dataset.run === String(id)) return;
      el.dataset.run = String(id);
      cancelAnimationFrame(counting);
      if (K.reduced.matches) { el.textContent = num(to); return; }
      const t0 = performance.now(), span = 1600;
      const step = now => {
        const u = Math.min(1, (now - t0) / span);
        el.textContent = num(from + (to - from) * ease(u));
        if (u < 1) counting = requestAnimationFrame(step);
      };
      counting = requestAnimationFrame(step);
    }
    const BEFORE = { through: null };
    function fixRender() {
      const on = st.predicted, k = kNow(), eps = caseNow();
      $('task-text').textContent = `This month’s target: an expected true risk certified at most ε = ${eps}. The archive holds ${num(DATA.budget)} labelled subject lines, your budget. Pick a kernel and a label count m; the lab sets λ from the bound, trains KernelSGD-SoftSVM with T = m, and measures the error on ${num(DATA.test)} fresh lines. A month ships when the margin bound certifies ε with no more than 5% over the fewest labels its certificate needs, and the measured error agrees. ${CHECKS} checks a month; two months in a row and the filter ships.`;
      $('streak').textContent = `Month ${st.ci + 1}, ε = ${eps} · checks left: ${CHECKS - st.tries} of ${CHECKS} · months in a row: ${st.solved ? st.streak : `${st.streak} of ${STREAK}`}`;
      buttons.forEach(b => { b.disabled = !on || st.done; b.setAttribute('aria-pressed', String(b.dataset.id === st.kernel)); });
      $('m').disabled = !on || st.done; $('train').disabled = !on || st.done;
      $('m-out').textContent = num(st.m);
      $('another').hidden = !st.done;
      $('another').textContent = st.solved ? 'Try another month' : st.out ? 'Start again with the next month' : 'Next month';
      const cert = k.B === null ? `no separator exists; ρ = ${k.rho}` : `ρ = ${k.rho}, B = ${k.kind === 'gauss' ? sci(k.B) : k.B.toFixed(3)}${k.kind === 'gauss' ? ' (the separator 2x₁x₂ + 2x₃x₄ − 1 in this kernel’s space)' : ''}`;
      $('kernel-note').textContent = `The world: three-word subject lines from ${num(DATA.d)} words; junk when winner and claim both appear, or verify and password. ${on ? `Certificate for ${k.label}: ${cert}.` : ''}`;
      const lines = [];
      if (!on) lines.push(div(['locked until you predict']));
      else if (!st.last) lines.push(div([`${k.label}, m = ${num(st.m)} · not checked yet: ${CHECKS - st.tries} checks left this month`]));
      else {
        const q = st.last;
        lines.push(div([`last check: ${q.label}, m = ${num(q.m)}, λ = ${small(q.lam / 2)} (SGD runs with 2λ) · bound: `, ['span', q.bound === null ? 'none' : q.bound > 1 ? `${sci(q.need)} labels needed` : q.bound.toFixed(3), q.pass ? 'k-pass' : 'changed']]));
        lines.push(div([`measured error on ${num(DATA.test)} fresh lines: ${pct(q.err)} (${num(q.wrong)} wrong) · junk let into the inbox: ${num(q.through)}`]));
      }
      $('result').replaceChildren(...lines);
      $('why').textContent = fixWhy();
      $('win').hidden = !st.solved;
      if (st.solved) {
        $('win-rounds').textContent = st.passes.slice(-STREAK).map(z => `Month ${z.month}, ε = ${z.eps}: degree 2 with ${num(z.m)} labels, bound ${z.bound.toFixed(3)}, measured error ${pct(z.err)}`).join('. ') + '.';
        countDown($('win-now'), BEFORE.through, st.passes[st.passes.length - 1].through, st.passes.length);
        $('win-story').textContent = `Before, the linear filter on 1,000 labels let ${num(BEFORE.through)} of these phishing lines into the inbox. The new filter stores one coefficient per training line and never builds a single pair coordinate, and the certificate pinned above the desk says, before anyone trains, that it will hold.`;
      }
      mailCanvas.setAttribute('aria-label', `Month ${st.ci + 1}: bound and measured error for each check against the target ε = ${eps}.`);
    }

    function render() {
      if (explore) { lineRender(); mailRender(); lineStage.resize(); } else fixRender();
      mailStage.resize();
    }

    if (explore) {
      ['task', 'm-box', 'train-row', 'key-fix', 'another'].forEach(k => { $(k).hidden = true; });
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      K.ask(q, {
        question: 'Predict first. The twelve training lines include A, B, C and D from the opening, so the linear kernel must get at least one of them wrong. Trained on the twelve, how many of all 56 possible three-word lines does the linear filter mislabel? A filter that calls every line keep mislabels exactly the 12 junk lines.',
        options: [['fewer', 'fewer than 12: it beats calling everything keep'], ['twelve', 'exactly 12'], ['more', 'more than 12: worse than calling everything keep'], ['forced', 'only 1 or 2, the mistakes A to D force']],
        right: 'more',
        hints: {
          fewer: 'Fewer than 12 means it catches junk by its words. A line with winner and verify has the same kind of single words as one with winner and claim: which way do weights on single words push each?',
          twelve: 'Exactly 12 would tie with calling everything keep. Think about the unseen lines that carry two trigger words that are not a pair.',
          forced: 'Only 1 or 2 means it is right on all 44 lines it never saw. Lines like claim verify meeting carry two trigger words but no pair.',
        },
        explain: 'Worse: 16 of 56. It misses 5 of the 12 junk lines and flags 11 of the 44 keep lines as junk. Weights on single words see winner with verify the way they see winner with claim. Switch kernels to watch the count fall, and lift the line above.',
        onSolved: () => { st.predicted = true; render(); },
        focusAfter: () => $('lift'),
      });
      $('lift').addEventListener('click', () => { st.lifted = !st.lifted; animateLift(st.lifted ? 1 : -1); render(); });
      $('side').addEventListener('click', () => { st.side = -st.side; render(); });
      $('t').addEventListener('input', () => { st.t = Number($('t').value) / 2; render(); });
      $('b').addEventListener('input', () => { st.b = Number($('b').value) / 4; render(); });
      $('pin').addEventListener('click', () => { st.pinned = { kernel: st.kernel, line: { lifted: st.lifted, side: st.side, t: st.t, b: st.b } }; render(); });
      $('reset').addEventListener('click', () => {
        Object.assign(st, { lifted: false, side: 1, t: 0, b: 2, kernel: 'linear', pinned: null, anim: null });
        $('t').value = '0'; $('b').value = '8';
        render(); $('reset').focus();
      });
    } else {
      ['line-part', 'key-mail', 'lines-list', 'pin', 'jump', 'reset'].forEach(k => { $(k).hidden = true; });
      ['task', 'm-box', 'train-row', 'key-fix'].forEach(k => { $(k).hidden = false; });
      $('kernel-head').textContent = 'Kernels on 1,000 words';
      BEFORE.through = measure(KS[0], 1000).through;
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      const g = KS.find(z => z.id === 'g128');
      K.ask(q, {
        question: `One prediction before you train. The Gaussian kernel can separate this junk: the separator 2x₁x₂ + 2x₃x₄ − 1 lives in its feature space too, with ρ = 1, but with a large norm B. Of σ = 2, 8, 32 and 128, the largest σ gives the smallest B. At ε = 0.2, how many labels does that best Gaussian certificate need?`,
        options: [['under', 'fewer than 20,000: inside the budget'], ['mid', 'between 20,000 and a million'], ['big', `between a million and ${num(DATA.possible)}, the number of possible subject lines`], ['more', `more than ${num(DATA.possible)}: more labels than there are subject lines`]],
        right: 'more',
        hints: {
          under: 'With ρ = 1 the labels needed are 8B²/0.04 = 200B². Fewer than 20,000 would need B below 10.',
          mid: 'The labels needed are 200B², so this range means B between 10 and about 71.',
          big: 'The labels needed are 200B², so this range means B between about 71 and 912.',
        },
        explain: `More: σ = 128 gives B = ${g.B.toFixed(1)}, so 200B² = ${num(needed(g, 20))} labels, more than the ${num(DATA.possible)} possible lines. Smaller σ is far worse: σ = 2 needs ${sci(needed(KS.find(z => z.id === 'g2'), 20))}. Now the month: start from the linear kernel at 1,000 labels, the filter that lets the phishing through.`,
        onSolved: () => { st.predicted = true; render(); },
        focusAfter: () => buttons[0],
      });
      $('m').value = String(st.m / 100);
      $('m').addEventListener('input', () => { st.m = Number($('m').value) * 100; render(); });
      $('train').addEventListener('click', () => {
        if (!st.predicted || st.done) return;
        const k = kNow(), m = st.m, eps = caseNow(), r = measure(k, m), need = needed(k, E()), cert = certifies(k, m, E());
        const pass = k.id === 'poly2' && cert && m <= SLACK * need && r.err < eps;
        const q = { kernel: k.id, label: k.label, m, bound: boundOf(k, m), need, cert, pass, ...r };
        st.last = q; st.checks.push(q); st.tries += 1;
        if (pass) {
          st.done = true; st.streak += 1; st.passes.push({ month: st.ci + 1, eps, m, bound: q.bound, err: q.err, through: q.through });
          if (st.streak >= STREAK) st.solved = true;
        } else if (st.tries >= CHECKS) { st.done = true; st.out = true; st.streak = 0; st.passes = []; }
        render();
        if (st.solved && st.streak === STREAK && pass) document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' }));
        if (st.done) $('another').focus();
      });
      $('another').addEventListener('click', () => {
        if (!st.done) return;
        Object.assign(st, { ci: st.ci + 1, tries: 0, checks: [], last: null, done: false, out: false });
        render(); buttons.find(b => b.dataset.id === st.kernel).focus();
      });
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
