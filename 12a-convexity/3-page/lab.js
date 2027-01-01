/* Walker trails adapted from the iwrzwr visual archive, Ricochet Register (Inference Engines). MIT License, Copyright (c) 2026 Kagan Yaldizkaya. */
(() => {
  const K = window.Kit, MINUS = K.MINUS;
  const root = document.documentElement;
  const size = k => parseFloat(getComputedStyle(root).getPropertyValue(k));
  const f = (v, d = 2) => K.fmt(v, d);
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const mix = (a, b, q) => a + (b - a) * q;
  const dot = (u, v) => u.reduce((s, a, i) => s + a * v[i], 0);
  const norm = u => Math.sqrt(dot(u, u));
  const sig = a => (a >= 0 ? 1 / (1 + Math.exp(-a)) : Math.exp(a) / (1 + Math.exp(a)));
  const softplus = a => (a > 0 ? a + Math.log1p(Math.exp(-a)) : Math.log1p(Math.exp(a)));
  const pt = (a, b) => `(${f(a)}, ${f(b)})`;

  const S10 = window.LAB_JOBS[0];
  const X10 = S10.m.map(([a, b]) => [1, a, b]), Y10 = S10.y;
  const risk01 = (X, Y, w) => X.reduce((s, x, i) => s + (Y[i] * dot(w, x) <= 0), 0) / X.length;
  const hingeRisk = (X, Y, w) => X.reduce((s, x, i) => s + Math.max(0, 1 - Y[i] * dot(w, x)), 0) / X.length;
  const BIAS = -1, LIM = 3, START1 = [-2, 2], CHECK = [0, 1, 2, 3, 5, 10, 20, 50, 100, 200, 500, 1000, 2000], TMAX = 2000;
  const slice = p => [BIAS, p[0], p[1]];
  const z1 = p => risk01(X10, Y10, slice(p)), h1 = p => hingeRisk(X10, Y10, slice(p));

  function hingeWalk2(start) {
    const P = [start.slice()]; let w = start.slice();
    for (let t = 1; t <= TMAX; t++) {
      const g = [0, 0], full = slice(w);
      X10.forEach((x, i) => { if (Y10[i] * dot(full, x) < 1) { g[0] -= Y10[i] * x[1] / 10; g[1] -= Y10[i] * x[2] / 10; } });
      const n = 0.5 / Math.sqrt(t);
      w = [w[0] - n * g[0], w[1] - n * g[1]];
      P.push(w);
    }
    return P;
  }

  function partial(path, progress) {
    const lengths = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i][0], p[1] - path[i][1]));
    let distance = clamp(progress) * lengths.reduce((a, b) => a + b, 0); const out = [path[0]];
    for (let i = 0; i < lengths.length; i++) {
      if (distance < lengths[i]) { const q = lengths[i] ? distance / lengths[i] : 0; out.push([mix(path[i][0], path[i + 1][0], q), mix(path[i][1], path[i + 1][1], q)]); break; }
      out.push(path[i + 1]); distance -= lengths[i];
    }
    return out;
  }

  function rgb(s) {
    s = s.trim();
    if (s.startsWith('#')) { const h = s.length === 4 ? [...s.slice(1)].map(c => c + c).join('') : s.slice(1); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); }
    const m = s.match(/[\d.]+/g); return m ? m.slice(0, 3).map(Number) : [128, 128, 128];
  }

  const N = 96, EDGES = [...new Map(X10.filter(x => x[1] || x[2]).map(x => [`${x[1]},${x[2]}`, x])).values()];
  const grid01 = [], gridH = [];
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
    const p = [-LIM + 2 * LIM * i / N, LIM - 2 * LIM * j / N];
    grid01.push(z1(p)); gridH.push(h1(p));
  }
  const HMAX = Math.max(...gridH);
  const LEVELS = [0.75, 1, 1.5, 2, 3, 4, 5];
  const contours = LEVELS.map(lv => {
    const segs = [], at = (i, j) => gridH[j * (N + 1) + i];
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], v = c.map(([a, b]) => at(a, b)), pts = [];
      for (let e = 0; e < 4; e++) {
        const a = v[e], b = v[(e + 1) % 4];
        if ((a < lv) !== (b < lv)) { const q = (lv - a) / (b - a), p0 = c[e], p1 = c[(e + 1) % 4]; pts.push([mix(p0[0], p1[0], q), mix(p0[1], p1[1], q)]); }
      }
      if (pts.length >= 2) segs.push([pts[0], pts[1]]);
      if (pts.length === 4) segs.push([pts[2], pts[3]]);
    }
    return segs.map(s => s.map(([a, b]) => [-LIM + 2 * LIM * a / N, LIM - 2 * LIM * b / N]));
  });
  let shadeCache = null;
  function shades(c) {
    const key = c.paper + c.ink;
    if (shadeCache && shadeCache.key === key) return shadeCache;
    const P = rgb(c.paper), I = rgb(c.ink);
    const make = (vals, alpha) => {
      const cv = document.createElement('canvas'); cv.width = N; cv.height = N;
      const ctx = cv.getContext('2d'), img = ctx.createImageData(N, N);
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const v = (vals[j * (N + 1) + i] + vals[j * (N + 1) + i + 1] + vals[(j + 1) * (N + 1) + i] + vals[(j + 1) * (N + 1) + i + 1]) / 4;
        const a = alpha(v), o = 4 * (j * N + i);
        for (let k = 0; k < 3; k++) img.data[o + k] = Math.round(P[k] * (1 - a) + I[k] * a);
        img.data[o + 3] = 255;
      }
      ctx.putImageData(img, 0, 0); return cv;
    };
    shadeCache = { key, zo: make(grid01, v => 0.04 + 0.5 * v), hinge: make(gridH, v => 0.04 + 0.5 * clamp((v - 0.5) / (HMAX - 0.5))) };
    return shadeCache;
  }

  function sigmoidOf(X, Y) {
    const m = X.length;
    return {
      f: w => X.reduce((s, x, i) => s + sig(-Y[i] * dot(w, x)), 0) / m,
      g: w => [0, 1, 2].map(j => X.reduce((s, x, i) => { const z = Y[i] * dot(w, x); return s - Y[i] * x[j] * sig(z) * sig(-z); }, 0) / m),
    };
  }
  function logisticOf(X, Y) {
    const m = X.length;
    return {
      f: w => X.reduce((s, x, i) => s + softplus(-Y[i] * dot(w, x)), 0) / m,
      g: w => [0, 1, 2].map(j => X.reduce((s, x, i) => s - Y[i] * x[j] * sig(-Y[i] * dot(w, x)), 0) / m),
    };
  }
  const START2 = [-1, -2, 2], BALL = 3, TOL = 0.01, BUDGET = 300;
  function walk3(job, loss, beta, mult) {
    const X = job.m.map(([a, b]) => [1, a, b]), Y = job.y, zo = w => risk01(X, Y, w);
    const out = { loss, beta, mult, path: [START2.slice()], certs: [], reached: null, dropFail: null, rows: [] };
    if (loss === 'zo') {
      const w = START2.slice();
      out.certs.push(0); out.reached = 0;
      out.final = { w, risk: zo(w), grad: 0, cert: 0, zo: zo(w), t: 0 };
      return out;
    }
    if (loss === 'hinge') {
      const sub = w => [0, 1, 2].map(j => X.reduce((s, x, i) => s - (Y[i] * dot(w, x) < 1 ? Y[i] * x[j] : 0), 0) / X.length);
      let w = START2.slice(), best = Infinity, bestAt = 0;
      out.certs.push(norm(sub(w)) * (norm(w) + BALL));
      for (let t = 1; t <= BUDGET; t++) {
        const g = sub(w); w = w.map((a, j) => a - 0.5 / Math.sqrt(t) * g[j]);
        const c = norm(sub(w)) * (norm(w) + BALL);
        out.path.push(w); out.certs.push(c);
        if (c < best) { best = c; bestAt = t; }
      }
      out.best = best; out.bestAt = bestAt;
      out.final = { w, risk: hingeRisk(X, Y, w), grad: norm(sub(w)), cert: out.certs[BUDGET], zo: zo(w), t: BUDGET };
      return out;
    }
    const L = loss === 'logistic' ? logisticOf(X, Y) : sigmoidOf(X, Y), step = mult / beta;
    let w = START2.slice(), g = L.g(w), fw = L.f(w);
    out.certs.push(norm(g) * (norm(w) + BALL));
    for (let t = 1; t <= BUDGET; t++) {
      const v = w.map((a, j) => a - step * g[j]), fv = L.f(v);
      if (mult === 1 && out.dropFail === null && fw - fv < dot(g, g) / (2 * beta) - 1e-12) out.dropFail = t;
      w = v; fw = fv; g = L.g(w);
      const c = norm(g) * (norm(w) + BALL);
      out.path.push(w); out.certs.push(c);
      if (!Number.isFinite(c)) break;
      if (c <= TOL) { out.reached = t; break; }
    }
    const t = out.certs.length - 1;
    out.final = { w, risk: fw, grad: norm(g), cert: out.certs[t], zo: zo(w), t };
    return out;
  }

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

  function trail(s, pts, map, { color, width = 1.5, dash = [], alpha = 1, ticks = null }) {
    const { pen } = s;
    pen.line(pts.map(map), color, width, dash, alpha);
    if (ticks) ticks.forEach(p => { const [x, y] = map(p); pen.line([[x - 3, y], [x + 3, y]], color, 1.5, [], 0.8); });
  }

  function mount(host, mode) {
    host.replaceChildren(document.getElementById('cv-lab').content.cloneNode(true));
    const uid = `${host.id}-`, $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    const explore = mode === 'explore', canvas = $('stage');
    const st = explore
      ? { predicted: false, start: START1.slice(), path: hingeWalk2(START1), ix: 0, t: 0, chord: false, A: null, B: null, pinned: null, anim: null }
      : { predicted: false, seq: 0, loss: 'zo', mult: 1, typed: '', bad: false, run: null, verdict: null, failed: false, streak: 0, passes: [], solved: false, u: 1 };

    const L1 = w => {
      const wide = w >= 600, s = wide ? Math.min(320, Math.floor((w - 92) / 2)) : Math.min(320, w - 48);
      const m1 = { x: 36, y: 30, s }, m2 = wide ? { x: 36 + s + 48, y: 30, s } : { x: 36, y: 30 + s + 66, s };
      const below = (wide ? m1.y + s : m2.y + s) + 44;
      const c1 = wide ? { x: m1.x, y: below + 20, w: s, h: 110 } : { x: m1.x, y: below + 20, w: s, h: 110 };
      const c2 = wide ? { x: m2.x, y: below + 20, w: s, h: 110 } : { x: m1.x, y: below + 20 + 165, w: s, h: 110 };
      return { wide, m1, m2, c1, c2, below };
    };
    const L2 = w => {
      const wide = w >= 600;
      if (wide) { const s = Math.min(300, Math.floor(w * 0.42)); return { wide, plane: { x: 36, y: 30, s }, chart: { x: 36 + s + 70, y: 30, w: w - s - 36 - 70 - 16, h: s } }; }
      const s = Math.min(320, w - 48); return { wide, plane: { x: 36, y: 30, s }, chart: { x: 50, y: 30 + s + 70, w: w - 66, h: 190 } };
    };
    const heightFor = w => {
      if (explore) { const L = L1(w); return L.below + (st.chord && st.B ? (L.wide ? 175 : 340) : 0); }
      const L = L2(w); return L.wide ? L.plane.y + L.plane.s + 46 : L.chart.y + L.chart.h + 46;
    };

    function mapper(m) {
      return p => [m.x + (p[0] + LIM) / (2 * LIM) * m.s, m.y + (LIM - p[1]) / (2 * LIM) * m.s];
    }
    function unmap(m, x, y) { return [(x - m.x) / m.s * 2 * LIM - LIM, LIM - (y - m.y) / m.s * 2 * LIM]; }

    function drawMap(s, m, which) {
      const { pen, c, ctx } = s, fig = size('--text-fig'), sh = shades(c), M = mapper(m);
      ctx.imageSmoothingEnabled = which === 'hinge';
      ctx.drawImage(which === 'zo' ? sh.zo : sh.hinge, m.x, m.y, m.s, m.s);
      ctx.save(); ctx.beginPath(); ctx.rect(m.x, m.y, m.s, m.s); ctx.clip();
      if (which === 'zo') {
        EDGES.forEach(x => {
          const pts = [];
          if (x[2]) [-LIM, LIM].forEach(a => pts.push([a, (-BIAS * 1 - x[1] * a) / x[2]]));
          else [-LIM, LIM].forEach(b => pts.push([-BIAS / x[1], b]));
          pen.line(pts.map(M), c.soft, 1, [], 0.7);
        });
      } else {
        contours.forEach(segs => segs.forEach(sg => pen.line(sg.map(M), c.soft, 1, [1.5, 3], 0.9)));
      }
      ctx.restore();
      pen.line([[m.x, m.y], [m.x + m.s, m.y], [m.x + m.s, m.y + m.s], [m.x, m.y + m.s], [m.x, m.y]], c.rule, 1);
      pen.text(which === 'zo' ? '0-1 risk' : 'hinge risk', m.x, m.y - 10, { align: 'left', color: c.ink, size: size('--text-micro'), font: 'ui', weight: 600 });
      [-3, 0, 3].forEach(v => {
        const [x] = M([v, 0]), [, y] = M([0, v]);
        pen.text(v < 0 ? `${MINUS}3` : String(v), x, m.y + m.s + 15, { align: v < 0 ? 'left' : v > 0 ? 'right' : 'center', color: c.soft, size: fig });
        pen.text(v < 0 ? `${MINUS}3` : String(v), m.x - 5, y + (v > 0 ? 10 : v < 0 ? -2 : 4), { align: 'right', color: c.soft, size: fig });
      });
      pen.text('free weight', m.x + m.s / 2, m.y + m.s + 31, { color: c.soft, size: fig });
      pen.text('meeting weight', m.x + m.s, m.y - 10, { align: 'right', color: c.soft, size: fig });
    }

    function drawExplore(s) {
      const { pen, c, w } = s, Ly = L1(w), fig = size('--text-fig');
      drawMap(s, Ly.m1, 'zo'); drawMap(s, Ly.m2, 'hinge');
      const M1 = mapper(Ly.m1), M2 = mapper(Ly.m2);
      const ticks = path => [1, 10, 100, 1000].filter(t => t < path.length - 1).map(t => path[t]);
      if (st.pinned) {
        const pp = st.pinned.path;
        trail(s, pp, M2, { color: c.input, width: 2, dash: [6, 4] });
        trail(s, pp, M1, { color: c.input, width: 1.5, dash: [6, 4], alpha: 0.8 });
        [M1, M2].forEach(M => { const [x, y] = M(pp[0]); pen.ring(x, y, 5, c.input, 1.5); });
      }
      const [s1x, s1y] = M1(st.start), [s2x, s2y] = M2(st.start);
      pen.ring(s1x, s1y, 6, c.input, 2); pen.ring(s2x, s2y, 6, c.input, 2);
      if (st.predicted) {
        const t = st.t;
        let shown = st.path.slice(0, t + 1);
        if (st.anim && t < TMAX) shown = shown.concat([partial(st.path.slice(t, t + 2), st.tc - t).pop()]);
        const lastCheck = CHECK.filter(k => k < t).pop() || 0;
        if (shown.length > 1) {
          trail(s, shown, M1, { color: c.ink, width: 1.25, dash: [4, 3], alpha: 0.55 });
          trail(s, shown.slice(0, lastCheck + 1), M2, { color: c.ink, width: 1.5, ticks: ticks(shown) });
          trail(s, shown.slice(lastCheck), M2, { color: c.accent, width: 2 });
        }
        const head = shown[shown.length - 1], [hx, hy] = M2(head);
        pen.rect(hx - 4, hy - 4, 8, 8, c.accent);
        pen.rect(s1x - 4, s1y - 4, 8, 8, c.accent);
        const label = 'slope 0: no step', right = s1x < Ly.m1.x + Ly.m1.s / 2;
        pen.rect(right ? s1x + 10 : s1x - 10 - label.length * fig * 0.62, s1y - 18, label.length * fig * 0.62 + 4, fig + 6, c.paper, 0.85);
        pen.text(label, right ? s1x + 12 : s1x - 8, s1y - 7, { align: right ? 'left' : 'right', color: c.ink, size: fig });
      }
      if (st.A) {
        [M1, M2].forEach(M => {
          const a = M(st.A); pen.dot(a[0], a[1], 3.5, c.input);
          pen.text('A', a[0] + 6, a[1] - 6, { align: 'left', color: c.input, size: fig, weight: 600 });
          if (st.B) { const b = M(st.B); pen.line([a, b], c.input, 1.75); pen.dot(b[0], b[1], 3.5, c.input); pen.text('B', b[0] + 6, b[1] - 6, { align: 'left', color: c.input, size: fig, weight: 600 }); }
        });
      }
      if (st.chord && st.B) { chordChart(s, Ly.c1, z1, '0-1 risk along the segment'); chordChart(s, Ly.c2, h1, 'hinge risk along the segment'); }
    }

    function chordStats(fn) {
      const n = 400, vals = [];
      for (let k = 0; k <= n; k++) { const a = k / n; vals.push(fn([mix(st.A[0], st.B[0], a), mix(st.A[1], st.B[1], a)])); }
      let worst = 0, at = 0;
      vals.forEach((v, k) => { const ch = mix(vals[0], vals[n], k / n), gap = v - ch; if (gap > worst + 1e-12) { worst = gap; at = k / n; } });
      return { vals, worst, at };
    }

    function chordChart(s, box, fn, title) {
      const { pen, c } = s, fig = size('--text-fig'), cs = chordStats(fn), n = cs.vals.length - 1;
      const top = Math.max(...cs.vals) * 1.1 || 1;
      const X = a => box.x + box.w * a, Y = v => box.y + box.h * (1 - v / top);
      pen.text(title, box.x, box.y - 8, { align: 'left', color: c.soft, size: fig });
      pen.line([[box.x, box.y + box.h], [box.x + box.w, box.y + box.h]], c.rule, 1);
      pen.text(f(top, 2), box.x - 5, box.y + 9, { align: 'right', color: c.soft, size: fig });
      pen.text('0', box.x - 5, box.y + box.h, { align: 'right', color: c.soft, size: fig });
      pen.text('A', box.x, box.y + box.h + 14, { align: 'left', color: c.soft, size: fig });
      pen.text('B', box.x + box.w, box.y + box.h + 14, { align: 'right', color: c.soft, size: fig });
      pen.line([[X(0), Y(cs.vals[0])], [X(1), Y(cs.vals[n])]], c.soft, 1.5, [6, 4]);
      pen.line(cs.vals.map((v, k) => [X(k / n), Y(v)]), c.ink, 1.75);
      if (cs.worst > 1e-9) {
        const v = cs.vals[Math.round(cs.at * n)], ch = mix(cs.vals[0], cs.vals[n], cs.at);
        pen.line([[X(cs.at), Y(v)], [X(cs.at), Y(ch)]], c.accent, 2.5);
        pen.text(`above the chord by ${f(cs.worst)}`, box.x + box.w / 2, box.y + box.h + 30, { color: c.accentInk, size: fig, weight: 600 });
      } else pen.text('on or below the chord', box.x + box.w / 2, box.y + box.h + 30, { color: c.ink, size: fig });
    }

    function drawFix(s) {
      const { pen, c, w, ctx } = s, Ly = L2(w), fig = size('--text-fig'), r = st.run, P = Ly.plane, C = Ly.chart;
      let lim = 4;
      if (r) r.path.forEach(p => { lim = Math.max(lim, Math.abs(p[1]) + 0.5, Math.abs(p[2]) + 0.5); });
      lim = Math.min(8, Math.ceil(lim));
      const M = p => [P.x + (p[1] + lim) / (2 * lim) * P.s, P.y + (lim - p[2]) / (2 * lim) * P.s];
      pen.rect(P.x, P.y, P.s, P.s, c.paper2, 0.6);
      pen.line([[P.x, P.y], [P.x + P.s, P.y], [P.x + P.s, P.y + P.s], [P.x, P.y + P.s], [P.x, P.y]], c.rule, 1);
      pen.line([M([0, -lim, 0]), M([0, lim, 0])], c.rule, 1); pen.line([M([0, 0, -lim]), M([0, 0, lim])], c.rule, 1);
      pen.text('weights the walker visits', P.x, P.y - 10, { align: 'left', color: c.ink, size: size('--text-micro'), font: 'ui', weight: 600 });
      pen.text(`${MINUS}${lim}`, P.x, P.y + P.s + 15, { align: 'left', color: c.soft, size: fig });
      pen.text(String(lim), P.x + P.s, P.y + P.s + 15, { align: 'right', color: c.soft, size: fig });
      pen.text('free weight', P.x + P.s / 2, P.y + P.s + 15, { color: c.soft, size: fig });
      pen.text(String(lim), P.x - 5, P.y + 10, { align: 'right', color: c.soft, size: fig });
      pen.text(`${MINUS}${lim}`, P.x - 5, P.y + P.s, { align: 'right', color: c.soft, size: fig });
      pen.text('meeting weight', P.x + P.s, P.y - 10, { align: 'right', color: c.soft, size: fig });
      const [sx, sy] = M(START2); pen.ring(sx, sy, 6, c.input, 2);
      const lo = -3, hi = 1, Yc = v => C.y + C.h * (hi - Math.log10(clamp(v, 1e-3, 10))) / (hi - lo), Xc = t => C.x + C.w * t / BUDGET;
      pen.text('certificate at each step (log scale)', C.x - 40, C.y - 10, { align: 'left', color: c.ink, size: size('--text-micro'), font: 'ui', weight: 600 });
      [10, 1, 0.1, 0.01, 0.001].forEach(v => {
        pen.line([[C.x, Yc(v)], [C.x + C.w, Yc(v)]], c.rule, 1, v === 0.001 ? [] : [3, 4]);
        pen.text(v >= 1 ? String(v) : String(v), C.x - 6, Yc(v) + 4, { align: 'right', color: c.soft, size: fig });
      });
      pen.line([[C.x, Yc(TOL)], [C.x + C.w, Yc(TOL)]], c.ink, 1.5, [7, 4]);
      [0, 100, 200, 300].forEach(t => pen.text(String(t), Xc(t), C.y + C.h + 15, { align: t === 0 ? 'left' : t === 300 ? 'right' : 'center', color: c.soft, size: fig }));
      pen.text('step', C.x + C.w / 2 + 40, C.y + C.h + 31, { color: c.soft, size: fig });
      if (!r) { pen.text(st.predicted ? 'no report yet' : 'locked until you predict', C.x + C.w / 2, C.y + C.h / 2, { color: c.soft, size: fig }); return; }
      const total = r.path.length - 1, shownN = Math.max(0, Math.round(total * st.u));
      const pass = st.verdict && st.verdict.pass && st.u >= 1;
      const planePts = partial(r.path.map(M), st.u), live = Math.max(0, planePts.length - 12);
      const tickAt = [1, 10, 100].filter(t => t < shownN).map(t => M(r.path[t]));
      if (planePts.length > 1) {
        pen.line(planePts.slice(0, live + 1), pass ? c.ok : c.ink, 1.5);
        pen.line(planePts.slice(live), pass ? c.ok : c.accent, 2);
        tickAt.forEach(([x, y]) => pen.line([[x - 3, y], [x + 3, y]], c.ink, 1.5, [], 0.8));
      }
      const [hx, hy] = planePts[planePts.length - 1];
      pen.rect(hx - 4, hy - 4, 8, 8, pass ? c.ok : c.accent);
      ctx.save(); ctx.beginPath(); ctx.rect(C.x - 2, C.y - 2, C.w + 4, C.h + 4); ctx.clip();
      const cpts = r.certs.slice(0, shownN + 1).map((v, t) => [Xc(t), Yc(v)]);
      pen.line(cpts, pass ? c.ok : c.ink, 2);
      ctx.restore();
      if (st.u >= 1) {
        const t = r.final.t, v = r.final.cert, [x, y] = [Xc(t), Yc(v)];
        pen.rect(x - 4, y - 4, 8, 8, pass ? c.ok : c.accent);
        const lbl = v === 0 ? 'reads 0' : `${f(v, v < 0.1 ? 4 : 3)} at step ${t}`, right = x < C.x + C.w * 0.6;
        pen.text(lbl, x + (right ? 8 : -8), clamp(y - 8, C.y + 12, C.y + C.h - 4), { align: right ? 'left' : 'right', color: pass ? c.ink : c.accentInk, size: fig, weight: 600 });
      }
    }

    const stage = K.stage(canvas, s => { if (s.w > 100) (explore ? drawExplore(s) : drawFix(s)); }, { height: heightFor });
    const reveal = (names, on) => names.forEach(n => { host.querySelector(n).hidden = !on; });
    const loop = K.loop(host, dt => {
      if (explore) {
        const a = st.anim; a.u = Math.min(1, a.u + dt / 2.6);
        st.tc = Math.max(st.tc || 0, Math.min(TMAX, Math.exp(Math.log(TMAX + 1) * mix(a.from, 1, a.u)) - 1));
        st.t = Math.floor(st.tc);
        stage.redraw();
        if (a.u >= 1) { loop.stop(); st.anim = null; st.t = TMAX; st.ix = CHECK.length - 1; render(); }
        else renderSteps();
      } else {
        st.u = Math.min(1, st.u + dt / 1.6); stage.redraw();
        if (st.u >= 1) { loop.stop(); render(); }
      }
    });

    function renderSteps() { $('steps-out').textContent = st.t.toLocaleString('en-US'); }

    function exploreWhy() {
      if (!st.predicted) return 'Answer the question above to open the lab. Until then the walkers stay at the start.';
      const t = st.t, p = st.path[t], h = h1(p), z = z1(p), z0 = z1(st.start), parts = [];
      const onEdge = X10.some(x => Math.abs(dot(slice(st.start), x)) < 1e-9);
      const zoLine = onEdge
        ? `The 0-1 walker has not moved: it started exactly on the edge of a cliff, where there is no slope to follow. It stays at 0-1 risk ${z0}.`
        : `The 0-1 walker has not moved: on a terrace the slope is zero, so every step it takes has length zero, and it stays at 0-1 risk ${z0}.`;
      const h0 = h1(st.start);
      if (t === 0) parts.push(`Both walkers stand at the start, hinge risk ${f(h, 3)} and 0-1 risk ${z0}. Move the slider or press Walk.`);
      else if (h0 < 0.502) parts.push(`This start is already at the bottom of the bowl, hinge risk ${f(h0, 3)}. The hinge walker can only jiggle around it: hinge risk ${f(h, 3)} after ${t.toLocaleString('en-US')} step${t > 1 ? 's' : ''}, 0-1 risk ${z}.`);
      else if (h > h0) parts.push(`The hinge walker has stepped across the valley: hinge risk ${f(h, 3)}, higher than the ${f(h0, 3)} it started from. Its steps shrink as it goes, so give it more of them.`);
      else if (t < 10) parts.push(`The hinge walker heads downhill at once, because some messages have signed scores below 1 and each of them pulls on the weights. Hinge risk ${f(h, 3)} after ${t} step${t > 1 ? 's' : ''}.`);
      else if (t < 100) parts.push(`The hinge risk is down to ${f(h, 3)}. Its path is drawn dashed on the 0-1 map too, and the halfspace it stands at now has 0-1 risk ${z}.`);
      else if (t < TMAX && h >= 0.56) parts.push(`Still on the way down: hinge risk ${f(h, 3)} after ${t.toLocaleString('en-US')} steps, 0-1 risk ${z}.`);
      else if (t < TMAX) parts.push(`Near the bottom now, where the steps are short (the factor 0.5/√${t} is ${f(0.5 / Math.sqrt(t), 3)}) and the slope jumps each time a signed score crosses 1, so the walker zigzags across those kinks. Hinge risk ${f(h, 4)}, 0-1 risk ${z}.`);
      else parts.push(`The end of the slider, 2,000 steps: the hinge walker sits at ${pt(p[0], p[1])}, hinge risk ${f(h, 4)}, and its halfspace has 0-1 risk ${z}${Math.abs(z - 0.2) < 1e-9 ? ': only the two forced mistakes' : ''}.`);
      if (t > 0) parts.push(zoLine);
      return parts.join(' ');
    }

    function chordText() {
      if (!st.chord) return '';
      if (!st.A) return 'Chord test: click a point on either map for A.';
      if (!st.B) return 'Now click a second point for B.';
      const a = chordStats(z1), b = chordStats(h1);
      return `Chord from A ${pt(...st.A)} to B ${pt(...st.B)}: ${a.worst > 1e-9 ? `the 0-1 risk rises above its chord by up to ${f(a.worst)}, so this segment proves it is not convex` : 'the 0-1 risk stays on or below its chord along this segment, which proves nothing either way'}; the hinge risk ${b.worst > 1e-9 ? `rises above its chord by ${f(b.worst, 4)}` : 'stays on or below its chord'}.`;
    }

    function exploreRender() {
      const on = st.predicted;
      reveal(['[data-k="explore-controls"]', '[data-k="stage"]', '[data-k="key-ex"]', '.readout', ':scope > .row', '[data-k="jump"]'], on);
      if (st.t > 0) st.walked = true;
      reveal(['[data-k="chord"]', '[data-k="pin"]'], Boolean(st.walked));
      $('walk').disabled = !on || Boolean(st.anim);
      $('steps').disabled = !on; $('steps').value = String(st.ix);
      renderSteps();
      ['pin', 'reset', 'chord'].forEach(k => { $(k).disabled = !on; });
      $('chord').setAttribute('aria-pressed', String(st.chord));
      $('key-chord').hidden = !(st.chord && st.A);
      $('key-pin').hidden = !st.pinned;
      canvas.classList.toggle('k-pick', on);
      const p = st.path[st.t], lines = [];
      lines.push(div([`start ${pt(...st.start)} · 0-1 risk ${z1(st.start)} · hinge risk ${f(h1(st.start), 3)}`]));
      if (on) {
        lines.push(div([`0-1 walker: slope 0, still at ${pt(...st.start)}`]));
        lines.push(div([`hinge walker after ${st.t.toLocaleString('en-US')} steps: ${pt(...p)} · hinge risk ${f(h1(p), 4)} · 0-1 risk ${z1(p)}`]));
      }
      $('result').replaceChildren(...lines);
      $('why').textContent = [exploreWhy(), chordText()].filter(Boolean).join(' ');
      $('compare').hidden = !st.pinned;
      if (st.pinned) {
        const q = st.pinned.path[st.pinned.t];
        $('compare').textContent = `Pinned: from ${pt(...st.pinned.start)}, after ${st.pinned.t.toLocaleString('en-US')} steps, hinge risk ${f(h1(q), 4)} and 0-1 risk ${z1(q)}. Now: from ${pt(...st.start)}, after ${st.t.toLocaleString('en-US')} steps, hinge risk ${f(h1(p), 4)} and 0-1 risk ${z1(p)}.`;
      }
      canvas.setAttribute('aria-label', `Two maps of the slice with bias weight −1. Start ${pt(...st.start)}. ${on ? `The 0-1 walker stays at the start. The hinge walker after ${st.t} steps is at ${pt(...p)}, hinge risk ${f(h1(p), 4)}, 0-1 risk ${z1(p)}.` : ''}`);
    }

    const LOSS = { zo: '0-1 loss', hinge: 'hinge loss', logistic: 'logistic loss', sigmoid: 'sigmoid loss' };
    const RISK = { zo: '0-1 risk', hinge: 'hinge risk', logistic: 'logistic risk', sigmoid: 'sigmoid risk' };
    const job = () => window.LAB_JOBS[st.seq % window.LAB_JOBS.length];
    const parseBeta = s => {
      const t = String(s).trim().replace(',', '.');
      let v = NaN;
      if (/^\d*\.?\d+$/.test(t)) v = Number(t);
      else if (/^\d*\.?\d+\s*\/\s*\d*\.?\d+$/.test(t)) { const [a, b] = t.split('/').map(Number); v = a / b; }
      return v > 0 && v <= 100 ? v : NaN;
    };
    const needsBeta = () => st.loss === 'logistic' || st.loss === 'sigmoid';

    function judge(r) {
      const jb = job(), F = r.final;
      const up = t => t[0].toUpperCase() + t.slice(1);
      if (r.loss === 'zo') return { pass: false, head: 'the 0-1 loss is not convex', why: `The formula reads 0 at the start, where the 0-1 risk is ${F.zo}, because the slope of a terrace is zero. But the certificate’s proof starts from the tangent inequality, which needs a convex loss, and the 0-1 risk is not convex. This zero proves nothing.` };
      if (r.loss === 'hinge') return { pass: false, head: 'no certificate of 0.01: the slope stays long', why: `The hinge risk has a gradient wherever the walker stands off its kinks, so the certificate there is true, only weak: the best in 300 steps was ${f(r.best, 4)}, at step ${r.bestAt}. Near the bottom the slope jumps instead of shrinking. And there is no β, so no step was promised either.` };
      const low = f(Math.min(...r.certs.filter(Number.isFinite)), 4);
      if (r.loss === 'sigmoid') {
        const got = r.reached ? `the formula reads ${f(F.cert, 4)} at step ${r.reached}` : `in 300 steps the formula’s lowest reading was ${low}`;
        return { pass: false, head: 'the sigmoid loss is not convex', why: `${up(got)}, but this loss fails the chord test, so the tangent inequality does not hold and the number is not a certificate.` };
      }
      const got = r.reached ? `The certificate reads ${f(F.cert, 4)} at step ${r.reached}` : `In 300 steps the certificate only got down to ${low}, a true bound but above 0.01`;
      const stepOnly = r.reached ? 'The certificate is a good proof about where you stopped: it doesn’t care how you got there.' : `${got}.`;
      if (r.mult === 3) {
        if (r.beta <= 1.5 * jb.beta + 1e-9) return { pass: false, head: r.reached ? 'certified, but nothing promised this walk would arrive' : 'nothing promised this step', why: `${stepOnly} But for a step of 3/β with β = ${st.betaText}, the lesson’s rules don’t promise that the risk goes down${r.reached ? ', so nobody could have promised you’d arrive' : ''}.` };
        return { pass: false, head: 'operations asked for 1/β', why: `${got}. This step, 3/β with β = ${st.betaText}, happens to be one the rules promise goes downhill, but operations asked for 1/β with the β of these messages.` };
      }
      if (r.beta < jb.beta - 1e-9) {
        const none = r.beta <= jb.beta / 2 + 1e-9 ? ' They don’t even promise that the step goes down.' : '';
        const seen = r.dropFail ? ` At step ${r.dropFail} the risk fell less than that.` : ' Every step did drop that much, but you only know that afterwards.';
        return { pass: false, head: `β = ${st.betaText} is not proved`, why: `β = ${st.betaText} is smaller than what the lesson’s rules prove for these messages, so the lesson can’t promise the drop of ‖∇f‖²/(2β) with it.${none}${seen} ${got}.${r.reached ? ' The final certificate still holds; the promise about the steps doesn’t.' : ''}` };
      }
      if (!r.reached) return { pass: false, head: 'no certificate of 0.01 within 300 steps', why: `With β = ${st.betaText} every step is promised to go down, but the steps are short. ${got}.` };
      if (r.beta > jb.beta + 0.01 + 1e-9) return { pass: false, head: 'certified, but a shorter step than needed', why: `${got}, and every step was promised. But the lesson’s rules give these messages a smaller β than ${st.betaText}, so a longer step has a bigger guaranteed drop, and operations pays per step.` };
      return { pass: true, head: `certified in ${r.reached} steps`, why: `Certified: no weight vector in the ball of radius 3 has a logistic risk more than 0.01 below ${f(F.risk, 4)}, and every step met its guaranteed drop. ${r.reached} steps of the 300 allowed.` };
    }

    function report() {
      if (!st.predicted || (st.verdict && st.verdict.pass)) return;
      let beta = NaN;
      if (needsBeta()) { beta = parseBeta(st.typed); if (!(beta > 0)) { st.bad = true; render(); return; } }
      st.bad = false; st.betaText = String(st.typed).trim();
      st.run = walk3(job(), st.loss, beta, st.mult);
      st.verdict = judge(st.run);
      if (st.verdict.pass) {
        if (!st.failed) st.streak++; else st.streak = 0;
        st.passes.push({ job: job(), steps: st.run.reached, first: !st.failed });
        if (st.streak >= STREAK) st.solved = true;
      } else { st.failed = true; st.streak = 0; }
      if (K.reduced.matches || st.run.path.length < 2) st.u = 1; else { st.u = 0; loop.start(); }
      render();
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

    function messages() {
      const jb = job(), t = document.createElement('table'), cap = document.createElement('p');
      cap.className = 'note'; cap.textContent = `${jb.name[0].toUpperCase()}${jb.name.slice(1)}: ten messages, x = (1, free, meeting), label +1 junk and −1 keep.`;
      [['free', jb.m.map(r => r[0])], ['meeting', jb.m.map(r => r[1])], ['label', jb.y.map(y => (y > 0 ? '+1' : `${MINUS}1`))], ['‖x‖²', jb.m.map(([a, b]) => 1 + a * a + b * b)]].forEach(([name, vals]) => {
        const tr = document.createElement('tr'), th = document.createElement('th'); th.scope = 'row'; th.textContent = name; tr.append(th);
        vals.forEach(v => { const td = document.createElement('td'); td.textContent = String(v); tr.append(td); });
        t.append(tr);
      });
      $('msgs').replaceChildren(cap, t);
    }

    const STREAK = 3;
    function fixRender() {
      const jb = job(), on = st.predicted, done = Boolean(st.verdict && st.verdict.pass);
      reveal(['[data-k="task"]', '[data-k="fix-controls"]', '[data-k="stage"]', '[data-k="key-fix"]', '.readout', ':scope > .row'], on);
      $('task-text').textContent = 'Operations signs a training job that starts at act 1’s point (−1, −2, 2) only if two things hold. Before it sets off, its step is the one the lesson’s rules give the biggest guaranteed drop for the job’s messages (it pays per step). When it stops, within 300 steps, its certificate ‖∇f(w)‖(‖w‖ + 3) is a real one and reads 0.01 or less. Every “Walk and report” is sent to operations. Each job counts only if its first report is accepted; three jobs in a row, and the training job ships.';
      $('streak').textContent = st.solved ? `Accepted in a row: ${STREAK} of ${STREAK}.` : `Job: ${jb.name} · accepted in a row: ${st.streak} of ${STREAK}`;
      host.querySelectorAll('[data-loss]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.loss === st.loss)); b.disabled = !on || done; });
      const smooth = needsBeta();
      host.querySelectorAll('[data-mult]').forEach(b => { b.setAttribute('aria-pressed', String(Number(b.dataset.mult) === st.mult)); b.disabled = !on || done || !smooth; });
      const el = $('beta');
      if (el.value !== st.typed) el.value = st.typed;
      el.disabled = !on || done || !smooth; el.setAttribute('aria-invalid', String(Boolean(on && st.bad)));
      $('run').disabled = !on || done;
      $('advance').hidden = !(done && !st.solved);
      $('another').hidden = !st.solved;
      $('reset').disabled = !on || done;
      const lines = [], r = st.run;
      if (r) {
        const F = r.final;
        lines.push(div([r.loss === 'zo' ? '0-1 loss: no slope, the walker cannot move' : r.loss === 'hinge' ? 'hinge loss: step 0.5/√t, as in act 1' : `${LOSS[r.loss]} · step ${r.mult === 1 ? '1/β' : '3/β'} with β = ${st.betaText}`]));
        lines.push(div([`step ${F.t}: ${RISK[r.loss]} ${f(F.risk, r.loss === 'zo' ? 1 : 4)} · gradient length ${f(F.grad, 4)} · ‖w‖ = ${f(norm(F.w), 3)}`]));
        lines.push(div([`certificate ${f(F.cert, 4)} · 0-1 risk ${f(F.zo, 1)}`]));
        if (st.u >= 1) lines.push(div([['span', st.verdict.pass ? `signed: ${st.verdict.head}` : `not signed: ${st.verdict.head}`, st.verdict.pass ? 'k-pass' : 'changed']]));
      } else lines.push(div([on ? 'no report yet for this job' : 'locked until you predict']));
      $('result').replaceChildren(...lines);
      let why;
      if (!on) why = 'Answer the question above to open the controls.';
      else if (st.bad) why = 'Type β as a positive number, such as 2.5 or 5/2.';
      else if (!r) why = smooth ? 'Choose the step and type β for this loss on these messages, then walk and report.' : st.loss === 'hinge' ? 'The hinge walker steps 0.5/√t, as in act 1, so it needs no β.' : 'The 0-1 walker follows the slope of the 0-1 risk, so it needs no β.';
      else if (st.u < 1) why = 'Walking…';
      else {
        why = st.verdict.why;
        if (st.verdict.pass && !st.solved) why += st.passes[st.passes.length - 1].first ? ` ${st.streak} of ${STREAK} in a row.` : ' This job had a rejected report first, so it does not count toward the streak; the next job starts it again.';
        else if (!st.verdict.pass) why += ' Rejected, so the streak starts again. Change a setting and report again.';
      }
      $('why').textContent = why;
      $('win').hidden = !st.solved;
      if (st.solved) {
        const last = st.passes.slice(-STREAK);
        $('win-jobs').textContent = `Three jobs in a row, each accepted on its first report: ${last.map(p => `${p.job.name} in ${p.steps} steps`).join(', ')}.`;
        countDown($('win-now'), BUDGET, last[last.length - 1].steps, st.passes.length);
        $('win-story').textContent = 'The search for the fewest mistakes on 300 messages could have run for 5 × 10²⁹ years. Each of these walks went down a bowl on ten messages instead, stopped by itself, and came with a proof about the bowl, not about mistakes.';
        document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' }));
      }
      canvas.setAttribute('aria-label', r ? `${jb.name}: the walker on the ${LOSS[r.loss]} stopped at step ${r.final.t} with certificate ${f(r.final.cert, 4)}.` : `${jb.name}: no report yet.`);
    }

    function render() { if (explore) exploreRender(); else fixRender(); stage.resize(); }

    if (explore) {
      $('key-fix').hidden = true;
      ['task', 'fix-controls', 'advance', 'another', 'win'].forEach(k => { $(k).hidden = true; });
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      K.ask(q, {
        question: 'Predict first. Hold the bias weight at −1 and move only the “free” and “meeting” weights: that is our slice. At (−2, 2) the average hinge loss is 2.8. B and B′ are the same message with opposite labels, and so are E and E′. A walker goes down the bowl until it can’t. How low does the average of all ten get?',
        options: [['0.6', '0.6'], ['0.5', '0.5'], ['0.4', '0.4'], ['0.2', '0.2']],
        right: '0.5',
        hints: {
          '0.6': '0.6 is the hinge risk of lesson 9a’s w°: it pays 2 on B′ and 4 on E′. The bottom is the lowest hinge risk over all weights, and w° is only one of them.',
          '0.4': '0.4 is what the two contradictory pairs force on their own: whatever the score s of B, the pair B, B′ pays max{0, 1 − s} + max{0, 1 + s}, at least 2, and so do E and E′. Reaching exactly 0.4 needs every other message to keep a signed score of at least 1 at the same time.',
          '0.2': '0.2 counts mistakes, the 0-1 floor. The hinge charges a confident mistake more than 1. What does a contradictory pair such as B and B′ pay at the least, whatever the weights?',
        },
        explain: 'The two contradictory pairs force at least 0.4, but the other six messages cannot all keep a signed score of at least 1 while B and E both stay between −1 and 1, so the bottom is above 0.4. Working it out gives 0.50: at (1.5, −1.0) on this slice, and no choice of all three weights goes lower. Its halfspace makes only the two forced mistakes. Press Walk to watch both walkers.',
        onSolved: () => { st.predicted = true; render(); document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act1' })); },
        focusAfter: () => $('walk'),
      });
      const setStart = p => { st.start = p; st.path = hingeWalk2(p); st.t = 0; st.ix = 0; st.anim = null; loop.stop(); render(); };
      $('walk').addEventListener('click', () => {
        if (st.t >= TMAX) { st.t = 0; st.ix = 0; }
        if (K.reduced.matches) { st.t = TMAX; st.ix = CHECK.length - 1; render(); return; }
        st.tc = st.t; st.anim = { from: Math.log(st.t + 1) / Math.log(TMAX + 1), u: 0 }; render(); loop.start();
      });
      $('steps').addEventListener('input', () => { st.anim = null; loop.stop(); st.ix = Number($('steps').value); st.t = CHECK[st.ix]; render(); });
      $('chord').addEventListener('click', () => { st.chord = !st.chord; st.A = null; st.B = null; render(); });
      $('pin').addEventListener('click', () => { st.pinned = { start: st.start.slice(), t: st.t, path: st.path.slice(0, st.t + 1) }; render(); });
      $('reset').addEventListener('click', () => { st.pinned = null; st.chord = false; st.A = null; st.B = null; setStart(START1.slice()); $('reset').focus(); });
      canvas.addEventListener('click', e => {
        if (!st.predicted) return;
        const rect = canvas.getBoundingClientRect(), x = e.clientX - rect.left, y = e.clientY - rect.top, Ly = L1(rect.width);
        const m = [Ly.m1, Ly.m2].find(q => x >= q.x && x <= q.x + q.s && y >= q.y && y <= q.y + q.s);
        if (!m) return;
        const p = unmap(m, x, y).map(v => Math.round(clamp(v, -LIM, LIM) * 100) / 100);
        if (st.chord) { if (!st.A || st.B) { st.A = p; st.B = null; } else st.B = p; render(); return; }
        setStart(p);
      });
    } else {
      $('key-ex').hidden = true; $('key-fix').hidden = false;
      ['explore-controls', 'pin', 'chord', 'jump'].forEach(k => { $(k).hidden = true; });
      ['task', 'fix-controls'].forEach(k => { $(k).hidden = false; });
      messages();
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      K.ask(q, {
        question: 'One prediction before your first report. Suppose your loss is β-smooth and you take the step 3/β, three times as long as 1/β. Put v − w = −(3/β)∇f(w) into the quadratic upper bound. What does it promise about the risk after the step?',
        options: [
          ['x3', 'f(v) ≤ f(w) − (3/(2β))‖∇f(w)‖²: three times the drop of step 1/β'],
          ['same', 'f(v) ≤ f(w) − (1/(2β))‖∇f(w)‖²: the same drop as step 1/β'],
          ['rise', 'f(v) ≤ f(w) + (3/(2β))‖∇f(w)‖²: it allows the risk to rise'],
          ['none', 'Nothing: the bound holds only for the step 1/β'],
        ],
        right: 'rise',
        hints: {
          x3: 'The first-order term does triple, to −(3/β)‖∇f(w)‖², but the bowl term (β/2)‖v − w‖² grows with the square of the step. Work it out and add the two.',
          same: '−(1/(2β))‖∇f(w)‖² is what the step 1/β gives. With 3/β the first-order term is three times as large and the bowl term nine times. Add them.',
          none: 'The quadratic upper bound holds for every pair v and w, so it promises something for any step. Substitute v − w = −(3/β)∇f(w) and add the terms.',
        },
        explain: 'The first-order term is −(3/β)‖∇f(w)‖² and the bowl is (β/2)(3/β)²‖∇f(w)‖² = (4.5/β)‖∇f(w)‖², so the ceiling sits (1.5/β)‖∇f(w)‖² above f(w). It permits a rise, so nothing promises that a walk with step 3/β gets down. If it does, you find that out afterwards. Now choose the loss, the step and β.',
        onSolved: () => { st.predicted = true; render(); },
        focusAfter: () => host.querySelector('[data-loss="zo"]'),
      });
      const clear = () => { st.run = null; st.verdict = null; st.u = 1; loop.stop(); };
      host.querySelectorAll('[data-loss]').forEach(b => b.addEventListener('click', () => { st.loss = b.dataset.loss; st.bad = false; clear(); render(); }));
      host.querySelectorAll('[data-mult]').forEach(b => b.addEventListener('click', () => { st.mult = Number(b.dataset.mult); clear(); render(); }));
      $('beta').addEventListener('input', () => { st.typed = $('beta').value; st.bad = false; clear(); render(); });
      $('beta').addEventListener('keydown', e => { if (e.key === 'Enter') report(); });
      $('run').addEventListener('click', report);
      const load = () => { Object.assign(st, { typed: '', bad: false, failed: false }); clear(); messages(); };
      $('advance').addEventListener('click', () => { st.seq++; load(); render(); host.querySelector('[data-loss="zo"]').focus(); });
      $('another').addEventListener('click', () => { st.seq = STREAK * (Math.floor(st.seq / STREAK) + 1); Object.assign(st, { streak: 0, solved: false, passes: [] }); load(); render(); host.querySelector('[data-loss="zo"]').focus(); });
      $('reset').addEventListener('click', () => { Object.assign(st, { loss: 'zo', mult: 1, typed: '', bad: false }); clear(); render(); $('reset').focus(); });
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
