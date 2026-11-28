/* Register drawing adapted from the iwrzwr visual archive, Gate Register (Raster Protocol). MIT License, Copyright (c) 2026 Kagan Yaldizkaya. */
(() => {
  const K = window.Kit, SEED = 20261127, EPS = 0.05, DELTA = 0.05, BUDGET = 160, GAP = 0.03;
  const LOG2D = Math.log(2 / DELTA);
  const CERT = { thr: Math.ceil(LOG2D / EPS), itv: Math.ceil(2 * LOG2D / EPS) };
  const NAME = { thr: 'thresholds', itv: 'intervals', uni: 'unions of intervals', rec: 'rectangles' };
  const TITLE = { thr: 'Thresholds', itv: 'Intervals', uni: 'Unions of intervals', rec: 'Rectangles' };
  const VC = { thr: '1', itv: '2', uni: '∞' };
  const FIRST_TRUTH = { a: 0.55, b: 0.9 };

  const root = document.documentElement;
  const size = k => parseFloat(getComputedStyle(root).getPropertyValue(k));
  const num = n => n.toLocaleString('en-US');
  const pc = v => `${(v * 100).toFixed(1)}%`;
  const f2 = v => v.toFixed(2);
  const vec = ys => `(${ys.join(', ')})`;

  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function rich(el, parts) {
    el.replaceChildren();
    parts.forEach(p => {
      if (typeof p === 'string') { el.append(p); return; }
      const [tag, text, cls] = p, e = document.createElement(tag);
      e.textContent = text;
      if (cls) e.className = cls;
      el.append(e);
    });
    return el;
  }
  const div = parts => rich(document.createElement('div'), parts);

  const linePts = n => Array.from({ length: n }, (_, i) => Math.round((n === 1 ? 0.5 : 0.2 + 0.6 * i / (n - 1)) * 100) / 100);
  const PLANE = {
    1: [[0.5, 0.5]],
    2: [[0.3, 0.4], [0.7, 0.6]],
    3: [[0.25, 0.3], [0.75, 0.3], [0.5, 0.78]],
    4: [[0.2, 0.2], [0.8, 0.3], [0.45, 0.85], [0.5, 0.45]],
    5: [[0.5, 0.85], [0.85, 0.5], [0.5, 0.15], [0.15, 0.5], [0.58, 0.44]],
    6: [[0.5, 0.88], [0.82, 0.68], [0.82, 0.32], [0.5, 0.12], [0.18, 0.32], [0.18, 0.68]],
  };
  const planePts = n => PLANE[n].map(p => p.slice());

  const bitsOf = (v, n) => Array.from({ length: n }, (_, i) => (v >> (n - 1 - i)) & 1);
  const codeOf = ys => ys.reduce((v, y) => v * 2 + y, 0);

  function makes(cls, pts, ys) {
    const n = ys.length;
    if (cls === 'uni') return true;
    if (cls === 'thr') { for (let i = 1; i < n; i++) if (ys[i - 1] > ys[i]) return false; return true; }
    if (cls === 'itv') {
      const first = ys.indexOf(1), last = ys.lastIndexOf(1);
      if (first < 0) return true;
      for (let i = first; i <= last; i++) if (!ys[i]) return false;
      return true;
    }
    const junk = pts.filter((_, i) => ys[i]);
    if (!junk.length) return true;
    const box = boxOf(junk);
    return pts.every(([x, y], i) => ys[i] || !(x >= box[0] && x <= box[1] && y >= box[2] && y <= box[3]));
  }
  const boxOf = ps => [Math.min(...ps.map(p => p[0])), Math.max(...ps.map(p => p[0])), Math.min(...ps.map(p => p[1])), Math.max(...ps.map(p => p[1]))];

  function hypothesis(cls, pts, ys) {
    if (!makes(cls, pts, ys)) return null;
    const n = ys.length, first = ys.indexOf(1), last = ys.lastIndexOf(1);
    if (cls === 'rec') return first < 0 ? { kind: 'none' } : { kind: 'box', box: boxOf(pts.filter((_, i) => ys[i])) };
    if (first < 0) return { kind: 'none' };
    const lo = first ? (pts[first - 1] + pts[first]) / 2 : Math.max(0, pts[first] - 0.06);
    if (cls === 'thr') return { kind: 'thr', t: lo };
    if (cls === 'itv') return { kind: 'bands', bands: [[lo, last < n - 1 ? (pts[last] + pts[last + 1]) / 2 : Math.min(1, pts[last] + 0.06)]] };
    return { kind: 'bands', bands: pts.filter((_, i) => ys[i]).map(x => [Math.max(0, x - 0.012), Math.min(1, x + 0.012)]) };
  }
  function hypText(cls, h) {
    if (h.kind === 'none') return cls === 'thr' ? 'a cut-off above every dot' : cls === 'rec' ? 'a tiny rectangle away from every dot' : 'an empty interval';
    if (h.kind === 'thr') return `the threshold t = ${f2(h.t)}`;
    if (h.kind === 'box') return `the rectangle [${f2(h.box[0])}, ${f2(h.box[1])}] × [${f2(h.box[2])}, ${f2(h.box[3])}]`;
    if (cls === 'itv') return `the interval [${f2(h.bands[0][0])}, ${f2(h.bands[0][1])}]`;
    return `${h.bands.length === 1 ? 'one tiny band' : `${h.bands.length} tiny bands`} around the junk ${h.bands.length === 1 ? 'dot' : 'dots'}`;
  }

  function truthRisk(junkSet, tr) {
    let wrong = 0;
    const cuts = [...new Set([0, 1, tr.a, tr.b, ...junkSet.flat()])].filter(v => v >= 0 && v <= 1).sort((p, q) => p - q);
    for (let i = 0; i + 1 < cuts.length; i++) {
      const mid = (cuts[i] + cuts[i + 1]) / 2, said = junkSet.some(([p, q]) => mid > p && mid <= q), truth = mid >= tr.a && mid <= tr.b;
      if (said !== truth) wrong += cuts[i + 1] - cuts[i];
    }
    return wrong;
  }
  const thrRisk = (t, tr) => truthRisk([[t, 1]], tr);

  function ermThreshold(S, tr) {
    const sorted = S.slice().sort((p, q) => p[0] - q[0]), m = sorted.length, bounds = [0, ...sorted.map(e => e[0]), 1];
    let junkBelow = 0, keepAbove = sorted.filter(e => !e[1]).length, best = Infinity, pick = 0, pickRisk = -1;
    for (let i = 0; i <= m; i++) {
      if (i > 0) { if (sorted[i - 1][1]) junkBelow++; else keepAbove--; }
      const t = bounds[i], next = bounds[i + 1];
      if (i > 0 && next <= t) continue;
      const mis = junkBelow + keepAbove, hiEnd = Math.max(t, next - 1e-9), rLo = thrRisk(t, tr), rHi = thrRisk(hiEnd, tr);
      const [v, r] = rHi > rLo ? [hiEnd, rHi] : [t, rLo];
      if (mis < best || (mis === best && r > pickRisk)) { best = mis; pick = v; pickRisk = r; }
    }
    return { kind: 'thr', t: pick, mistakes: best, risk: pickRisk };
  }
  function train(cls, S, tr) {
    const junk = S.filter(e => e[1]).map(e => e[0]);
    if (cls === 'thr') return ermThreshold(S, tr);
    if (cls === 'itv') {
      if (!junk.length) return { kind: 'bands', bands: [], mistakes: 0, risk: tr.b - tr.a };
      const lo = Math.min(...junk), hi = Math.max(...junk);
      return { kind: 'bands', bands: [[lo, hi]], mistakes: 0, risk: (lo - tr.a) + (tr.b - hi) };
    }
    return { kind: 'bands', bands: junk.map(x => [x, x]), mistakes: 0, risk: tr.b - tr.a };
  }
  const draw = (r, tr, m) => Array.from({ length: m }, () => { const x = r(); return [x, x >= tr.a && x <= tr.b ? 1 : 0]; });

  function predictionRange() {
    const r = rng(SEED + 17), risks = [];
    for (let k = 0; k < 1000; k++) risks.push(ermThreshold(draw(r, FIRST_TRUTH, 100), FIRST_TRUTH).risk);
    risks.sort((p, q) => p - q);
    return [risks[50], risks[949]];
  }

  function band(s, x0, x1, y0, y1, c) {
    const { pen, ctx } = s;
    pen.rect(x0, y0, Math.max(2, x1 - x0), y1 - y0, c.paper2);
    ctx.strokeStyle = c.ink; ctx.lineWidth = 1.5; ctx.setLineDash([]);
    ctx.strokeRect(Math.round(x0) + 0.5, Math.round(y0) + 0.5, Math.max(2, Math.round(x1 - x0)), Math.round(y1 - y0));
  }
  function keepDot(s, x, y, r, c) { s.pen.dot(x, y, r, c.paper); s.pen.ring(x, y, r, c.ink, 2); }

  function register(s, top, n, made, opts) {
    const { pen, ctx, c, w } = s, phone = w < 560, cols = 2 ** n, per = Math.min(cols, phone ? 16 : 32);
    const pad = 12, pitch = (w - 2 * pad) / per, cell = Math.max(3, Math.min(28, pitch - 4)), bh = 6, rowH = n * (bh + 3) + 18;
    const geo = [];
    for (let v = 0; v < cols; v++) {
      const col = v % per, row = Math.floor(v / per), x = pad + col * pitch + (pitch - cell) / 2, y = top + row * rowH;
      geo.push([x, y, cell, n * (bh + 3) + 6]);
      const known = v < opts.sweep, ok = known && made.has(v), bits = bitsOf(v, n);
      bits.forEach((on, i) => pen.rect(x, y + i * (bh + 3), cell, bh, c.ink, !known ? (on ? 0.14 : 0.05) : ok ? (on ? 0.9 : 0.12) : (on ? 0.22 : 0.05)));
      const under = y + n * (bh + 3) + 1;
      if (known && !ok) pen.rect(x, under, cell, 2, c.accent, 1);
      else pen.rect(x, under, cell, 1, c.soft, Math.floor(opts.sweep) === v ? 1 : 0.25);
      if (opts.pinned && opts.pinned.has(v)) {
        ctx.setLineDash([3, 2]); ctx.strokeStyle = c.input; ctx.lineWidth = 1.5;
        ctx.strokeRect(x - 3.5, y - 3.5, cell + 7, n * (bh + 3) + 8); ctx.setLineDash([]);
      }
      if (opts.ask === v) { ctx.strokeStyle = c.input; ctx.lineWidth = 2; ctx.strokeRect(x - 1.5, y - 1.5, cell + 3, n * (bh + 3) + 4); }
    }
    return { geo, height: Math.ceil(cols / per) * rowH };
  }
  const registerHeight = (w, n) => { const cols = 2 ** n, per = Math.min(cols, w < 560 ? 16 : 32); return Math.ceil(cols / per) * (n * 9 + 18); };

  function mount(host, mode) {
    host.replaceChildren(document.getElementById('vc-lab').content.cloneNode(true));
    const uid = `${host.id}-`, $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    const explore = mode === 'explore', canvas = $('stage');

    const st = explore
      ? { predicted: false, cls: 'itv', n: 4, line: linePts(4), plane: planePts(4), ys: [0, 0, 0, 0], sel: 0, sweep: 16, pinned: null, best: { thr: 0, itv: 0, uni: 0, rec: 0 }, goals: [false, false, false, false], drag: null }
      : { predicted: false, cls: 'uni', labels: 30, caseN: 0, truth: { ...FIRST_TRUTH }, run: null, solved: false, first: null, runs: 0, shown: 0 };

    const plane = () => st.cls === 'rec';
    const pts = () => (plane() ? st.plane : st.line);
    const made = () => {
      const set = new Set();
      for (let v = 0; v < 2 ** st.n; v++) if (makes(st.cls, pts(), bitsOf(v, st.n))) set.add(v);
      return set;
    };
    let cache = null;
    const restriction = () => (cache || (cache = made()));
    const busy = () => (explore ? st.sweep < 2 ** st.n : st.run && st.shown < st.run.m);

    const loop = K.loop(host, dt => {
      if (explore) {
        st.sweep = Math.min(2 ** st.n, st.sweep + dt * Math.max(6, 2 ** st.n / 1.5));
        stage.redraw();
        if (!busy()) { loop.stop(); render(); }
      } else {
        st.shown = Math.min(st.run.m, st.shown + dt * st.run.m / 1.4);
        stage.redraw();
        if (!busy()) { loop.stop(); render(); }
      }
    });
    function animate(instant) {
      if (explore) {
        cache = null;
        if (instant || K.reduced.matches || !st.predicted) { st.sweep = 2 ** st.n; return; }
        st.sweep = 0;
      } else {
        if (K.reduced.matches) { st.shown = st.run.m; return; }
        st.shown = 0;
      }
      loop.start();
    }

    let geo = [], lineGeo = null;
    function lineArea(w) { const pad = 24; return { L: pad, R: w - pad, X: v => pad + (w - 2 * pad) * v }; }
    function planeArea(w) {
      const S = Math.min(w - 64, 250), L = Math.round((w - S) / 2) + 8, T = 40;
      return { L, T, S, X: v => L + S * v, Y: v => T + S * (1 - v) };
    }

    function drawExplore(s) {
      const { pen, c, w } = s, fig = size('--text-fig'), micro = size('--text-micro'), n = st.n, P = pts();
      const h = st.predicted ? hypothesis(st.cls, P, st.ys) : null;
      pen.text(plane() ? 'spam score across, sender reputation up' : 'spam score', 12, 18, { align: 'left', color: c.ink, size: micro, font: 'ui', weight: 600 });
      let gridTop;
      if (!plane()) {
        const A = lineArea(w), y = 66;
        lineGeo = { A, y };
        if (h && h.kind === 'thr') band(s, A.X(h.t), A.X(1), y - 22, y + 12, c);
        if (h && h.kind === 'bands') h.bands.forEach(([p, q]) => band(s, A.X(p), A.X(q), y - 22, y + 12, c));
        pen.line([[A.L, y], [A.R, y]], c.soft, 1);
        [0, 0.5, 1].forEach(v => {
          pen.line([[A.X(v), y + 14], [A.X(v), y + 19]], c.soft, 1);
          pen.text(String(v), A.X(v), y + 33, { color: c.soft, size: fig });
        });
        if (h && h.kind === 'thr') pen.text(`t = ${f2(h.t)}`, Math.min(A.X(h.t) + 4, A.R - 40), y + 50, { align: 'left', color: c.ink, size: fig });
        P.forEach((x, i) => {
          const X = A.X(x);
          if (st.predicted && st.ys[i]) pen.dot(X, y, 7, c.ink); else keepDot(s, X, y, 7, c);
          if (st.sel === i && st.predicted) pen.ring(X, y, 11, c.input, 2);
          pen.text(String(i + 1), X, y - 30, { color: c.soft, size: fig });
        });
        gridTop = y + 74;
      } else {
        const A = planeArea(w);
        lineGeo = { A };
        pen.line([[A.L, A.T], [A.L + A.S, A.T], [A.L + A.S, A.T + A.S], [A.L, A.T + A.S], [A.L, A.T]], c.rule, 1);
        if (h && h.kind === 'box') {
          const [x0, x1, y0, y1] = h.box;
          band(s, A.X(x0) - 9, A.X(x1) + 9, A.Y(y1) - 9, A.Y(y0) + 9, c);
        }
        pen.text('0', A.L - 6, A.T + A.S + 4, { align: 'right', color: c.soft, size: fig });
        pen.text('1', A.L + A.S, A.T + A.S + 18, { align: 'right', color: c.soft, size: fig });
        pen.text('1', A.L - 6, A.T + 4, { align: 'right', color: c.soft, size: fig });
        P.forEach(([x, yv], i) => {
          const X = A.X(x), Y = A.Y(yv);
          if (st.predicted && st.ys[i]) pen.dot(X, Y, 7, c.ink); else keepDot(s, X, Y, 7, c);
          if (st.sel === i && st.predicted) pen.ring(X, Y, 11, c.input, 2);
          pen.text(String(i + 1), X + 12, Y - 8, { align: 'left', color: c.soft, size: fig });
        });
        gridTop = A.T + A.S + 40;
      }
      if (!st.predicted) {
        pen.text('the grid of labellings is hidden until you predict', w / 2, gridTop + 24, { color: c.soft, size: micro, font: 'ui' });
        geo = [];
        return;
      }
      const known = Math.floor(st.sweep), set = restriction();
      pen.text(`all ${num(2 ** n)} labellings of ${n === 1 ? 'one dot' : `${n} dots`}`, 12, gridTop - 12, { align: 'left', color: c.ink, size: fig, font: 'ui', weight: 600 });
      pen.text(busy() ? `searching… ${num(known)} of ${num(2 ** n)}` : `${num(set.size)} of ${num(2 ** n)} made`, w - 12, gridTop - 12, { align: 'right', color: busy() ? c.soft : c.ink, size: fig });
      const pin = st.pinned && st.pinned.n === n && st.pinned.plane === plane() ? st.pinned.set : null;
      geo = register(s, gridTop, n, set, { sweep: st.sweep, ask: codeOf(st.ys), pinned: pin }).geo;
    }

    function exploreHeight(w) {
      const top = plane() ? 40 + planeArea(w).S + 40 : 66 + 74;
      return top + (st.predicted ? registerHeight(w, st.n) : 40) + 6;
    }

    function drawFix(s) {
      const { pen, c, w } = s, fig = size('--text-fig'), micro = size('--text-micro'), phone = w < 560;
      const A = lineArea(w), y = 74, run = st.run;
      pen.text('this week’s labelled scores', 12, 18, { align: 'left', color: c.ink, size: micro, font: 'ui', weight: 600 });
      if (!st.predicted || !run) {
        pen.line([[A.L, y], [A.R, y]], c.soft, 1);
        pen.text(st.predicted ? 'no labels yet' : 'hidden until you predict', w / 2, y - 24, { color: c.soft, size: micro, font: 'ui' });
      } else {
        const shown = Math.floor(st.shown), done = !busy();
        if (done) {
          if (run.h.kind === 'thr') band(s, A.X(run.h.t), A.X(1), y - 26, y + 26, c);
          else run.h.bands.forEach(([p, q]) => band(s, A.X(p), A.X(q), y - 26, y + 26, c));
        }
        pen.line([[A.L, y], [A.R, y]], c.soft, 1);
        for (let i = 0; i < shown; i++) {
          const [x, lab] = run.S[i], X = A.X(x);
          if (lab) pen.rect(X - 1.5, y - 18, 3, 12, c.ink, 0.9);
          else { s.ctx.strokeStyle = c.ink; s.ctx.lineWidth = 1; s.ctx.strokeRect(Math.round(X - 1.5) + 0.5, y + 6.5, 3, 11); }
        }
        if (!done) pen.text(`label ${num(shown)} of ${num(run.m)}`, w - 12, 18, { align: 'right', color: c.soft, size: fig });
        if (done) {
          const ey = y + 36, tr = run.truth;
          const errs = errorStrips(run, tr);
          errs.forEach(([p, q]) => { pen.rect(A.X(p), ey - 6, Math.max(2, A.X(q) - A.X(p)), 8, c.accentSoft, 1); pen.rect(A.X(p), ey + 1, Math.max(2, A.X(q) - A.X(p)), 2, c.accent, 1); });
          const ty = y + 52;
          pen.line([[A.X(tr.a), ty], [A.X(tr.b), ty]], c.ok, 2, [6, 4]);
          pen.line([[A.X(tr.a), ty - 5], [A.X(tr.a), ty + 5]], c.ok, 2);
          pen.line([[A.X(tr.b), ty - 5], [A.X(tr.b), ty + 5]], c.ok, 2);
          const label = `truth: junk on [${f2(tr.a)}, ${f2(tr.b)}]`, lx = A.X(tr.a) > w / 2 ? A.X(tr.b) : A.X(tr.a);
          pen.text(label, lx, ty + 18, { align: A.X(tr.a) > w / 2 ? 'right' : 'left', color: c.ink, size: fig });
          if (!phone) pen.text(`wrong on ${pc(run.h.risk)} of fresh mail`, w - 12, 18, { align: 'right', color: c.accentInk, size: fig });
        }
      }
      [0, 0.25, 0.5, 0.75, 1].forEach(v => {
        pen.line([[A.X(v), y + 76], [A.X(v), y + 81]], c.soft, 1);
        pen.text(String(v), A.X(v), y + 95, { color: c.soft, size: fig });
      });
    }
    function errorStrips(run, tr) {
      const said = run.h.kind === 'thr' ? [[run.h.t, 1]] : run.h.bands, cuts = [...new Set([0, 1, tr.a, tr.b, ...said.flat()])].sort((p, q) => p - q), out = [];
      for (let i = 0; i + 1 < cuts.length; i++) {
        const mid = (cuts[i] + cuts[i + 1]) / 2, a = said.some(([p, q]) => mid > p && mid <= q), b = mid >= tr.a && mid <= tr.b;
        if (a !== b && cuts[i + 1] - cuts[i] > 1e-6) out.push([cuts[i], cuts[i + 1]]);
      }
      return out;
    }

    const stage = K.stage(canvas, s => (explore ? drawExplore(s) : drawFix(s)), { height: w => (explore ? exploreHeight(w) : 182) });

    function regionText() {
      const n = st.n, set = restriction(), all = 2 ** n, count = `${num(set.size)} of ${num(all)}`, shattered = set.size === all;
      if (st.cls === 'uni') return `Unions of intervals never fail: a tiny band around each junk dot makes any labelling, so every set of every size is shattered, here ${count}. Their VC dimension is infinite.`;
      if (st.cls === 'thr') {
        if (n === 1) return 'One dot: a cut-off below it says junk, one above it says keep. Both labellings, so thresholds shatter every single point.';
        if (n === 2) return `Two dots: ${count}. Ask for junk on dot 1 and keep on dot 2: a threshold that calls a score junk calls every higher score junk too. Drag the dots anywhere; that labelling stays missing, so the VC dimension of thresholds is 1.`;
        if (n < 5) return `Above the VC dimension: ${count}, one labelling per gap between the dots. Moving the dots changes nothing.`;
        return `The far end: ${count}. Thresholds gain one labelling per dot, while the labellings of the set double with every dot.`;
      }
      if (st.cls === 'itv') {
        if (n === 1) return 'One dot: an interval around it says junk, one away from it says keep. Shattered.';
        if (n === 2) return `Two dots: ${count}, shattered. An interval can cover neither dot, either one, or both.`;
        if (n === 3) return `Three dots: ${count}. Hunt for the missing labelling: an interval that holds two dots holds everything between them. The VC dimension of intervals is 2.`;
        if (n === 4) return `Above the VC dimension: ${count}. The made labellings are the ones whose junk dots sit next to each other, plus all keep.`;
        return `The far end: ${count}. Each new dot adds as many labellings as there are places for the interval to end at it, while the total doubles.`;
      }
      if (n <= 3) return shattered ? `${count}: shattered. Fewer dots than the VC dimension, so a spread-out placement works; three dots in one straight row would not.` : `${count}: this placement is not shattered. Spread the dots out: a dot inside the box of the others cannot be left out when they are all junk.`;
      if (n === 4) return shattered ? `${count}: shattered. Each dot sticks out in its own direction, so pulling in one edge of the rectangle leaves just that dot out. The VC dimension of rectangles is at least 4.` : `${count}: this placement of four is not shattered. One shattered set of four is enough to prove the VC dimension is at least 4: try top, right, bottom, left.`;
      if (n === 5) return `Above the VC dimension: ${count}, wherever you drag the dots. Find the labelling that proves it: which dot can no rectangle leave out?`;
      return `The far end: ${count}. Six dots, and no placement lets rectangles make all 64 labellings: their VC dimension is 4.`;
    }

    function exploreRender() {
      const n = st.n, P = pts(), all = 2 ** n;
      host.querySelectorAll('[data-cls]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.cls === st.cls)); b.disabled = !st.predicted; });
      const nIn = $('n'), max = plane() ? 6 : 5;
      nIn.max = max; nIn.value = n; nIn.disabled = !st.predicted; $('n-out').textContent = n; $('n-max').textContent = max;
      const box = $('points');
      if (box.children.length !== n + 1) {
        box.replaceChildren(rich(document.createElement('span'), ['Ask for: ']));
        box.firstChild.className = 'k-points-label';
        for (let i = 0; i < n; i++) {
          const b = document.createElement('button');
          b.type = 'button'; b.dataset.i = i;
          b.addEventListener('click', () => { st.sel = i; st.ys[i] = 1 - st.ys[i]; render(); });
          b.addEventListener('focus', () => { st.sel = i; stage.redraw(); });
          box.append(b);
        }
      }
      [...box.querySelectorAll('button')].forEach((b, i) => {
        b.textContent = `${i + 1}: ${st.ys[i] ? 'junk' : 'keep'}`; b.dataset.y = st.ys[i]; b.disabled = !st.predicted;
        b.setAttribute('aria-label', `Dot ${i + 1}, now ${st.ys[i] ? 'junk' : 'keep'}; press to switch`);
      });
      ['pin', 'reset'].forEach(k => { $(k).disabled = !st.predicted; });
      $('key-pin').hidden = !st.pinned;
      const set = restriction(), done = st.predicted && !busy(), ok = makes(st.cls, P, st.ys), h = hypothesis(st.cls, P, st.ys);
      if (done) {
        if (set.size === all) st.best[st.cls] = Math.max(st.best[st.cls], n);
        const goal = [st.cls === 'thr' && n === 2 && !ok, st.cls === 'itv' && n === 3 && !ok, st.cls === 'rec' && n === 4 && set.size === all, st.cls === 'rec' && n === 5 && !ok];
        goal.forEach((g, i) => { if (g) st.goals[i] = true; });
      }
      const head = div([`${TITLE[st.cls]} on ${n === 1 ? 'one dot' : `${n} dots`}: ${done ? `${num(set.size)} of ${num(all)} labellings` : `? of ${num(all)} labellings`}`]);
      if (done) { const b = document.createElement('span'); b.className = 'k-badge'; b.textContent = set.size === all ? 'shattered ✓' : 'not shattered'; head.append(b); }
      const ask = done
        ? div([`You ask for ${vec(st.ys)}: `, ok ? `made by ${hypText(st.cls, h)}.` : ['span', 'no hypothesis in this class produces this labelling.', 'changed']])
        : div([`You ask for ${st.predicted ? vec(st.ys) : '?'}`]);
      $('result').replaceChildren(head, ask);
      $('why').textContent = !st.predicted ? 'Answer the question above to open the lab. The dots are set up for it: intervals on four scores.'
        : busy() ? 'Searching the class: one hypothesis per gap between the dots…' : regionText();
      $('compare').hidden = !st.pinned || !done;
      if (st.pinned && done) {
        const p = st.pinned, same = p.cls === st.cls && p.n === n && p.key === JSON.stringify(P);
        const now = `${NAME[st.cls]} on ${n} dots, ${num(set.size)} of ${num(all)}`;
        if (same) $('compare').textContent = `Pinned this set: ${now}. Change the class, the number of dots or their places to compare.`;
        else {
          let extra = '';
          if (p.n === n && p.plane === plane()) {
            const lost = [...p.set].filter(v => !set.has(v)).length, gained = [...set].filter(v => !p.set.has(v)).length;
            extra = ` Dashed boxes mark the pinned labellings: ${lost} of them are not made now, and ${gained} new ones are.`;
          }
          $('compare').textContent = `Pinned: ${NAME[p.cls]} on ${p.n} dots, ${num(p.set.size)} of ${num(2 ** p.n)}. Now: ${now}.${extra}`;
        }
      }
      $('tally').replaceChildren(...['thr', 'itv', 'uni', 'rec'].map(k => {
        const tr = document.createElement('tr'), a = document.createElement('td'), b = document.createElement('td');
        a.textContent = TITLE[k]; b.className = 'num';
        b.textContent = st.best[k] ? `${st.best[k]} ${st.best[k] === 1 ? 'point' : 'points'}${k === 'uni' ? ', and it never fails' : ''}` : 'none yet';
        tr.append(a, b); return tr;
      }));
      const goals = ['Thresholds on 2 dots: ask for a labelling no threshold makes.', 'Intervals on 3 dots: ask for a labelling no interval makes.', 'Rectangles on 4 dots: place a set that rectangles shatter.', 'Rectangles on 5 dots: ask for a labelling no rectangle makes.'];
      $('goals').replaceChildren(...goals.map((g, i) => { const li = document.createElement('li'); li.textContent = g; if (st.goals[i]) li.className = 'done'; return li; }));
      canvas.setAttribute('aria-label', !st.predicted ? 'Four dots on the score line; the labellings are hidden until you predict.'
        : `${TITLE[st.cls]} on ${n} dots at ${plane() ? P.map(([x, y]) => `(${f2(x)}, ${f2(y)})`).join(', ') : P.map(f2).join(', ')}. ${done ? `${set.size} of ${all} labellings made. You ask for ${vec(st.ys)}, which ${ok ? 'is' : 'is not'} made.` : 'Searching.'} Arrow keys move the selected dot, space switches its label.`);
    }

    function certNodes(m) {
      const para = (parts, cls) => { const e = rich(document.createElement('p'), parts); if (cls) e.className = cls; return e; };
      if (st.cls === 'uni') return [para(['Unions of intervals · VC dimension ∞'], 'k-cert-head'), para(['Certificate: none. Infinite VC dimension: no number of labels suffices, because the class shatters every set.'])];
      const k = st.cls, bound = k === 'thr' ? 2 * Math.exp(-EPS * m) : 2 * Math.exp(-EPS * m / 2);
      return [para([`${TITLE[k]} · VC dimension ${VC[k]}`], 'k-cert-head'),
        para([`Certificate: ${CERT[k]} labels for ε = δ = 0.05, ${k === 'thr' ? 'if this week’s truth is a threshold (any consistent threshold).' : 'if this week’s truth is an interval (tightest-interval learner).'}`]),
        para([`At your ${num(m)} labels the bound 2e`, ['sup', k === 'thr' ? '−εm' : '−εm/2'], ' is ', ['b', pc(bound)], bound <= DELTA ? ', within δ = 5%: certified.' : ', above δ = 5%: not certified.'])];
    }

    function fixWhy() {
      const run = st.run;
      if (!st.predicted) return 'Answer the question above to unlock the controls.';
      if (!run) return 'Choose a class and a number of labels, then press “Label and train”. Each press labels a fresh batch of mail.';
      if (busy()) return `Your users label ${num(run.m)} messages, one at a time…`;
      const r = pc(run.h.risk), m = num(run.m), bound = 2 * Math.exp(-EPS * run.m / 2);
      if (run.cls === 'uni') return `Consistent with all ${m} labels, and wrong on ${r} of fresh messages: a tiny band around each junk example, keep everywhere else. And no certificate exists: this class shatters every set, so no number of labels pins it down.`;
      if (run.cls === 'thr') {
        if (run.truth.b < 1) return `No threshold agrees with all your labels: the junk is an interval this class cannot express. The best threshold makes ${run.h.mistakes} ${run.h.mistakes === 1 ? 'mistake' : 'mistakes'} on your ${m} labels and is wrong on ${r} of fresh messages.`;
        return `Consistent with all ${m} labels, wrong on ${r} of fresh messages: this week the truth happened to be a threshold. But the thresholds’ certificate holds only if the truth is a threshold, and you could not know that before training. Next week the newsletters can come back.`;
      }
      if (run.m < CERT.itv) return `Consistent with all ${m} labels, wrong on ${r} of fresh messages this run${run.h.risk > EPS ? ', more than ε = 5%' : ''}. ${run.h.risk > EPS ? 'And it is' : 'Possibly fine, but'} not certified: at ${m} labels the certificate’s bound is ${pc(bound)}, above δ = 5%, so one good run proves nothing.`;
      if (run.h.risk > EPS) return `Certified, and yet this run is wrong on ${r}: one of the rare unlucky training sequences the certificate allows, at most 5% of them. Press “Label and train” again.`;
      return `Certified with ${m} labels, and this run is wrong on only ${r} of fresh messages: the tightest interval errs only at its two ends.`;
    }

    let counting = 0;
    function countDown(el, from, to, id) {
      if (el.dataset.run === String(id)) return;
      el.dataset.run = String(id);
      cancelAnimationFrame(counting);
      const fmt = v => num(Math.round(v * 1000));
      if (K.reduced.matches) { el.textContent = fmt(to); return; }
      const t0 = performance.now(), span = 900;
      const step = now => {
        const u = Math.min(1, (now - t0) / span), e = 1 - (1 - u) ** 3;
        el.textContent = fmt(from + (to - from) * e);
        if (u < 1) counting = requestAnimationFrame(step);
      };
      counting = requestAnimationFrame(step);
    }

    function fixRender() {
      const run = st.run, done = run && !busy();
      host.querySelectorAll('[data-cls]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.cls === st.cls)); b.disabled = !st.predicted; });
      $('labels').value = st.labels; $('labels').disabled = !st.predicted; $('train').disabled = !st.predicted;
      $('labels-out').textContent = num(st.labels);
      $('task-text').textContent = st.caseN === 0
        ? 'This week the newsletters take the top scores and your users keep them. Ship a filter whose true risk is at most ε = 5%, certified with confidence 1 − δ = 95%, using at most 160 labels. The truth is hidden until you train.'
        : `A new week: the newsletters moved, and so did the junk. Same promise: true risk at most 5%, certified at 95%, at most 160 labels. The truth is hidden until you train.`;
      $('cert').replaceChildren(...certNodes(st.labels));
      const parts = [div([`${TITLE[st.cls]} · ${num(done ? run.m : st.labels)} labels`])];
      if (done) {
        parts.push(div([`training mistakes ${run.h.mistakes} · true risk `, ['span', pc(run.h.risk), st.solved ? 'ok' : run.h.risk > EPS ? 'changed' : ''], ` (target: at most 5%, certified)`]));
      } else parts.push(div([st.predicted && run ? 'labelling…' : 'not trained yet']));
      $('result').replaceChildren(...parts);
      $('why').textContent = fixWhy();
      K.meter($('meter'), done ? run.h.risk : 0, { max: 0.4, known: Boolean(done), text: done ? `${pc(run.h.risk)}${run.h.risk > 0.4 ? ', past the bar' : ''}` : '?' });
      $('meter').classList.toggle('k-ok', Boolean(done && st.solved));
      $('key-truth').hidden = !done; $('key-err').hidden = !done;
      $('win').hidden = !(done && st.solved);
      $('another').hidden = !(done && st.solved);
      if (done && st.solved) {
        rich($('win-cert'), ['Certified: intervals with ', ['b', `${num(run.m)} labels`], '. With probability at least 95%, the tightest interval’s true risk is at most 5%. This run: ', ['b', pc(run.h.risk)], '.']);
        $('win-first-wrap').hidden = st.first.id === run.id;
        $('win-first').textContent = `${num(Math.round(st.first.risk * 1000))} (${NAME[st.first.cls]}, ${num(st.first.m)} labels)`;
        countDown($('win-now'), st.first.risk, run.h.risk, run.id);
        document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' }));
      }
      canvas.setAttribute('aria-label', done
        ? `${num(run.m)} labelled scores. ${TITLE[run.cls]} learned ${run.h.kind === 'thr' ? `the threshold ${f2(run.h.t)}` : run.cls === 'itv' ? (run.h.bands.length ? `the interval [${f2(run.h.bands[0][0])}, ${f2(run.h.bands[0][1])}]` : 'the empty interval') : `${run.h.bands.length} tiny bands`}. The truth is junk on [${f2(run.truth.a)}, ${f2(run.truth.b)}]; true risk ${pc(run.h.risk)}.`
        : 'The score line; no labels yet.');
    }

    function render() {
      if (explore) exploreRender(); else fixRender();
      stage.resize();
    }

    function hit(e) {
      const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, P = pts();
      if (plane()) {
        const A = planeArea(r.width);
        const i = P.findIndex(([px, py]) => Math.hypot(A.X(px) - x, A.Y(py) - y) < 16);
        if (i >= 0) return { kind: 'dot', i, x, y };
      } else {
        const A = lineArea(r.width), Y = 66;
        let best = -1, d = 18;
        P.forEach((px, i) => { const dd = Math.hypot(A.X(px) - x, Y - y); if (dd < d) { d = dd; best = i; } });
        if (best >= 0) return { kind: 'dot', i: best, x, y };
      }
      const g = geo.findIndex(([gx, gy, gw, gh]) => x >= gx - 2 && x <= gx + gw + 2 && y >= gy - 2 && y <= gy + gh + 2);
      if (g >= 0) return { kind: 'col', v: g };
      return null;
    }
    function moveDot(i, nx, ny) {
      if (plane()) { st.plane[i] = [Math.min(0.97, Math.max(0.03, nx)), Math.min(0.97, Math.max(0.03, ny))]; }
      else {
        const lo = i ? st.line[i - 1] + GAP : 0.02, hi = i < st.n - 1 ? st.line[i + 1] - GAP : 0.98;
        st.line[i] = Math.round(Math.min(hi, Math.max(lo, nx)) * 100) / 100;
      }
      animate(true);
    }

    function setN(n) {
      const old = st.ys;
      st.n = n; st.line = linePts(n); st.plane = planePts(n);
      st.ys = Array.from({ length: n }, (_, i) => old[i] || 0);
      st.sel = Math.min(st.sel, n - 1);
      animate();
    }

    if (explore) {
      ['task', 'fix-controls', 'meter', 'another', 'win', 'key2'].forEach(k => { $(k).hidden = true; });
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      K.ask(q, {
        question: 'Predict first. Put four scores on the line. Of the 2⁴ = 16 ways to label them, how many can intervals produce?',
        options: [['5', '5'], ['8', '8'], ['11', '11'], ['16', '16']], right: '11',
        hints: {
          5: '5 is what thresholds make on four scores, one labelling per gap. An interval has two ends, so it can start in one gap and stop in a later one.',
          8: '8 is half of 16. Count instead: the junk dots of an interval always sit next to each other. How many runs of neighbouring dots do four dots have, and what about all keep?',
          16: '16 would mean four scores are shattered. Can an interval make junk on the first and third score and keep on the second?',
        },
        explain: 'The junk dots of an interval are a run of neighbours: four runs of one dot, three of two, two of three and one of four, plus all keep: 4 + 3 + 2 + 1 + 1 = 11. The grid below now shows them. Click the dots to ask for a labelling no interval can make, then try the other classes.',
        onSolved: () => { st.predicted = true; animate(); render(); },
        focusAfter: () => host.querySelector('[data-cls="itv"]'),
      });
      host.querySelectorAll('[data-cls]').forEach(b => b.addEventListener('click', () => {
        const was = plane();
        st.cls = b.dataset.cls;
        if (was !== plane()) setN(Math.min(st.n, plane() ? 6 : 5)); else animate();
        render();
      }));
      $('n').addEventListener('input', () => { setN(Number($('n').value)); render(); });
      $('pin').addEventListener('click', () => {
        st.pinned = { cls: st.cls, n: st.n, plane: plane(), set: new Set(restriction()), key: JSON.stringify(pts()) };
        render();
      });
      $('reset').addEventListener('click', () => {
        Object.assign(st, { cls: 'itv', sel: 0, pinned: null });
        st.ys = [0, 0, 0, 0]; st.n = 4; st.line = linePts(4); st.plane = planePts(4);
        animate(); render(); $('reset').focus();
      });
      canvas.addEventListener('pointerdown', e => {
        if (!st.predicted) return;
        const t = hit(e);
        if (!t) return;
        if (t.kind === 'col') { st.ys = bitsOf(t.v, st.n); render(); return; }
        st.sel = t.i; st.drag = { i: t.i, x: t.x, y: t.y, moved: false };
        canvas.setPointerCapture(e.pointerId);
        e.preventDefault();
      });
      canvas.addEventListener('pointermove', e => {
        if (!st.drag) return;
        const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
        if (!st.drag.moved && Math.hypot(x - st.drag.x, y - st.drag.y) < 5) return;
        st.drag.moved = true;
        if (plane()) { const A = planeArea(r.width); moveDot(st.drag.i, (x - A.L) / A.S, 1 - (y - A.T) / A.S); }
        else { const A = lineArea(r.width); moveDot(st.drag.i, (x - A.L) / (A.R - A.L)); }
        render();
      });
      const end = () => {
        if (!st.drag) return;
        if (!st.drag.moved) st.ys[st.drag.i] = 1 - st.ys[st.drag.i];
        st.drag = null; render();
      };
      canvas.addEventListener('pointerup', end);
      canvas.addEventListener('pointercancel', () => { st.drag = null; });
      canvas.addEventListener('keydown', e => {
        if (!st.predicted) return;
        const i = st.sel, step = e.shiftKey ? 0.05 : 0.01, P = pts();
        const nx = plane() ? P[i][0] : P[i], ny = plane() ? P[i][1] : 0;
        const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
        if (moves[e.key]) { moveDot(i, nx + moves[e.key][0], ny + moves[e.key][1]); render(); e.preventDefault(); }
        else if (e.key === ' ' || e.key === 'Enter') { st.ys[i] = 1 - st.ys[i]; render(); e.preventDefault(); }
        else if (/^[1-6]$/.test(e.key) && Number(e.key) <= st.n) { st.sel = Number(e.key) - 1; render(); }
      });
    } else {
      ['explore-controls', 'pin', 'jump', 'key1', 'tally-wrap'].forEach(k => { $(k).hidden = true; });
      ['task', 'fix-controls', 'meter', 'key2'].forEach(k => { $(k).hidden = false; });
      canvas.removeAttribute('tabindex');
      $('reset').classList.add('quiet');
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      const [lo, hi] = predictionRange();
      K.ask(q, {
        question: 'One prediction before you start. You pick thresholds, and this week the truth is junk on [0.55, 0.9]. With 100 labels, what does ERM return?',
        options: [['under', 'A threshold with true risk under 5%'], ['ten', 'A threshold with true risk around 10%'], ['cons', 'A threshold consistent with all 100 labels'], ['none', 'Nothing: no threshold fits']], right: 'ten',
        hints: {
          under: 'Under 5% would mean getting the kept newsletters above 0.9 right as well as the junk below them. A threshold that calls 0.6 junk calls every higher score junk too.',
          cons: 'Consistent means no mistakes on the 100 labels, so no label may land above 0.9, where the newsletters are kept. With 100 uniform scores the chance of that is 0.9¹⁰⁰, about 3 in 100,000.',
          none: 'ERM never returns nothing: it returns the threshold with the fewest training mistakes, even when that number is not zero.',
        },
        explain: `About 10 of the 100 labels land among the kept newsletters above 0.9. The best threshold sits near 0.55 and calls them junk, so it is wrong on (0.9, 1], which carries probability 0.1. In 1,000 simulated training sequences, ERM’s threshold had true risk between ${pc(lo)} and ${pc(hi)} in 90% of them. Now choose a class and a number of labels.`,
        onSolved: () => { st.predicted = true; render(); },
        focusAfter: () => host.querySelector('[data-cls="uni"]'),
      });
      host.querySelectorAll('[data-cls]').forEach(b => b.addEventListener('click', () => { st.cls = b.dataset.cls; st.run = null; st.solved = false; render(); }));
      $('labels').addEventListener('input', () => { st.labels = Number($('labels').value); st.run = null; st.solved = false; render(); });
      $('train').addEventListener('click', () => {
        st.runs++;
        const r = rng(SEED + 7919 * st.runs + 104729 * st.caseN), S = draw(r, st.truth, st.labels), h = train(st.cls, S, st.truth);
        st.run = { cls: st.cls, m: st.labels, S, h, truth: { ...st.truth }, id: st.runs };
        st.solved = st.cls === 'itv' && st.labels >= CERT.itv && st.labels <= BUDGET && h.risk <= EPS;
        if (!st.first) st.first = { risk: h.risk, cls: st.cls, m: st.labels, id: st.runs };
        animate(); render();
      });
      const newWeek = () => {
        st.caseN++;
        const r = rng(SEED + 31 * st.caseN), a = Math.round((0.3 + 0.4 * r()) * 20) / 20;
        const b = r() < 1 / 3 ? 1 : Math.min(0.95, Math.round((a + 0.2 + 0.2 * r()) * 20) / 20);
        Object.assign(st, { truth: { a, b }, cls: 'uni', labels: 30, run: null, solved: false, first: null });
      };
      $('another').addEventListener('click', () => { newWeek(); render(); $('train').focus(); });
      $('reset').addEventListener('click', () => { newWeek(); render(); $('reset').focus(); });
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
