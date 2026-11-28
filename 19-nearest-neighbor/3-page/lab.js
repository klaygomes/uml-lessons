/* Link motion adapted from the iwrzwr visual archive, Euclidean Packing (Procedural Marks). MIT License, Copyright (c) 2026 Kagan Yaldizkaya. */
(() => {
  const K = window.Kit, NN = window.NN, D = window.LAB_DATA;
  const root = document.documentElement;
  const size = k => parseFloat(getComputedStyle(root).getPropertyValue(k));
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ease = u => 1 - (1 - u) ** 3;
  const mix = (a, b, q) => a + (b - a) * q;
  const num = v => Math.round(v).toLocaleString('en-US');
  const f3 = v => K.fmt(v, 3), f4 = v => K.fmt(v, 4);
  const INV = D.cases[0], K1 = [1, 3, 5, 15, 51], PROBES = 24, MARKS = 150, MAXD = D.maxD;
  const SUP = ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹'];
  const sup = n => String(n).split('').map(c => SUP[Number(c)]).join('');
  const short = v => { if (v < 1e6) return num(v); const e = Math.floor(Math.log10(v)); return `${(v / 10 ** e).toFixed(2)}e${e}`; };
  const words = v => (v >= 1e9 ? short(v) : v >= 1e6 ? `${(v / 1e6).toPrecision(3)} million` : num(v));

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

  function label(s, text, x, y, { color, align = 'center', size: sz, weight = 400, font = 'mono', min = 2, max, plate = false } = {}) {
    const { ctx } = s, fam = getComputedStyle(root).getPropertyValue(font === 'mono' ? '--font-mono' : '--font-ui').trim();
    ctx.font = `${weight} ${sz}px ${fam}`;
    const w = ctx.measureText(text).width, hi = (max ?? s.w - 2);
    let left = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
    left = clamp(left, min, hi - w);
    if (plate) s.pen.rect(left - 2, y - sz + 1, w + 4, sz + 3, s.c.paper, 0.88);
    s.pen.text(text, left, y, { align: 'left', color, size: sz, font, weight });
    return [left, left + w];
  }

  function mark(s, x, y, junk, color, r = 4) {
    if (junk) s.pen.rect(x - r + 0.5, y - r + 0.5, 2 * r - 1, 2 * r - 1, color);
    else s.pen.ring(x, y, r - 0.5, color, 1.5);
  }
  function cross(s, x, y, color, r = 4) {
    s.pen.line([[x - r, y - r], [x + r, y + r]], color, 1.75);
    s.pen.line([[x + r, y - r], [x - r, y + r]], color, 1.75);
  }
  function brackets(s, x0, y0, x1, y1, color) {
    s.pen.line([[x0, y0 + 6], [x0, y0], [x0 + 6, y0]], color, 1);
    s.pen.line([[x1 - 6, y1], [x1, y1], [x1, y1 - 6]], color, 1);
  }

  const etaInv = NN.etaOf(INV.s, INV.t);
  const worlds = new Map(), trains = new Map(), results = new Map(), maps = new Map();
  function worldOf(seed) {
    if (!worlds.has(seed)) {
      const W = NN.world(seed, etaInv, [1000, 1000, 4000]);
      W.Q = NN.columns(W, Array.from({ length: 1000 }, (_, i) => 1000 + i), MAXD);
      worlds.set(seed, W);
    }
    return worlds.get(seed);
  }
  function trainOf(seed, m) {
    const key = `${seed}|${m}`;
    if (!trains.has(key)) trains.set(key, NN.columns(worldOf(seed), Array.from({ length: m }, (_, i) => (i < 1000 ? i : 2000 + i - 1000)), MAXD));
    return trains.get(key);
  }

  const caseWorlds = new Map();
  function caseWorld(ci) {
    if (!caseWorlds.has(ci)) {
      const C = D.cases[ci], W = NN.world(C.seed, NN.etaOf(C.s, C.t), [D.measureM, D.fresh]);
      W.T = NN.columns(W, Array.from({ length: D.measureM }, (_, i) => i), MAXD);
      W.Q = NN.columns(W, Array.from({ length: D.fresh }, (_, i) => D.measureM + i), MAXD);
      caseWorlds.set(ci, W);
    }
    return caseWorlds.get(ci);
  }

  function chunked(gen, onProgress, done, token) {
    const step = () => {
      if (token.dead) return;
      const t0 = performance.now();
      let r = gen.next();
      while (!r.done && performance.now() - t0 < 24) r = gen.next();
      if (r.done) done(r.value); else { onProgress(r.value); setTimeout(step, 0); }
    };
    setTimeout(step, 0);
  }

  const bayesOf = (C, d) => (d === 1 ? C.bayes1 : C.bayes2);
  const cOf = (C, d) => (d === 1 ? C.c1 : C.c2);
  const cText = (C, d) => {
    const [s1, s2] = C.s;
    if (d === 1 || s2 === 0) return K.fmt(s1, Number.isInteger(s1) ? 0 : 1);
    if (s1 === s2) return `${s1 === 1 ? '' : s1}√2 ≈ ${f3(C.c2)}`;
    return f3(C.c2);
  };
  const bayesText = (C, d) => { const f = d === 1 ? C.frac1 : C.frac2, v = bayesOf(C, d); return f ? `${f} ≈ ${f4(v)}` : f4(v); };
  const certText = (v, T) => (Math.abs(v - T) < 5e-5 ? K.fmt(v, 6) : f4(v));

  function mount(host, mode) {
    host.replaceChildren(document.getElementById('nn-lab').content.cloneNode(true));
    const uid = `${host.id}-`, $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    const explore = mode === 'explore', canvas = $('stage');
    const st = explore
      ? { predicted: false, seed: 1, m: 1000, d: 30, k: 1, pinned: null, res: null, busy: false, progress: 0, anim: null, shown: null, token: null }
      : { predicted: false, ci: 0, d: 30, k: 1, tries: [], streak: 0, shipped: false, out: false, solved: false, ships: [], last: null, won: 0, busy: false, token: null };

    function exploreBox(w) {
      const wide = w >= 600, L = 14, R = w - 14, top = 46;
      if (wide) {
        const S = Math.min(330, Math.floor((R - L - 40) * 0.5));
        return { wide, L, R, sq: { x: L + 26, y: top, s: S }, ch: { x0: L + 26 + S + 64, x1: R - 6, y0: top, y1: top + S }, h: top + S + 52 };
      }
      const S = R - L - 30, cy = top + S + 74;
      return { wide, L, R, sq: { x: L + 26, y: top, s: S }, ch: { x0: L + 36, x1: R - 6, y0: cy, y1: cy + 190 }, h: cy + 190 + 52 };
    }

    function probeEnds() {
      if (!st.res) return null;
      const T = trainOf(st.res.meta.seed, st.res.meta.m), near = st.res.near[st.d - 1];
      return Array.from(near, nn => [T.cols[0][nn], T.cols[1][nn]]);
    }
    function currentEnds() {
      if (!st.anim) return st.shown;
      const u = ease(clamp(st.anim.u));
      return st.anim.to.map((p, i) => [mix(st.anim.from[i][0], p[0], u), mix(st.anim.from[i][1], p[1], u)]);
    }

    function mapOf() {
      if (st.d > 2 || !st.res) return null;
      const { seed, m, k } = st.res.meta, key = `${seed}|${m}|${k}|${st.d}`;
      if (!maps.has(key)) maps.set(key, NN.labelMap(trainOf(seed, m), k, st.d, st.d === 1 ? 160 : 80));
      return maps.get(key);
    }

    function drawSquare(s, B) {
      const { pen, c } = s, fig = size('--text-fig'), micro = size('--text-micro'), { x, y, s: S } = B.sq;
      const X = v => x + v * S, Y = v => y + S - v * S;
      label(s, B.wide ? 'Payment and sender scores' : 'Payment and sender', B.L, 18, { color: c.ink, align: 'left', size: micro, font: 'ui', weight: 600, max: B.wide ? B.ch.x0 - 30 : B.R });
      if (st.predicted && st.res) {
        const map = mapOf();
        if (map) {
          const { ctx } = s, n = st.d === 2 ? 80 : 160, cw = S / n;
          ctx.beginPath();
          if (st.d === 2) { for (let i = 0; i < n * n; i++) if (map[i]) ctx.rect(x + (i % n) * cw, y + S - (Math.floor(i / n) + 1) * cw, cw, cw); } else for (let i = 0; i < n; i++) if (map[i]) ctx.rect(x + i * cw, y, cw, S);
          ctx.globalAlpha = 0.2; ctx.fillStyle = c.soft; ctx.fill(); ctx.globalAlpha = 1;
        }
      }
      pen.line([[x, y], [x, y + S], [x + S, y + S]], c.rule, 1);
      brackets(s, x - 6, y - 6, x + S + 6, y + S + 6, c.soft);
      for (let t = 0; t <= 10; t++) {
        pen.line([[X(t / 10), y + S], [X(t / 10), y + S + (t % 5 ? 3 : 6)]], c.soft, 1);
        pen.line([[x, Y(t / 10)], [x - (t % 5 ? 3 : 6), Y(t / 10)]], c.soft, 1);
      }
      [0, 0.5, 1].forEach((v, i) => {
        label(s, String(v), X(v), y + S + 19, { color: c.soft, size: fig, align: i === 0 ? 'left' : i === 2 ? 'right' : 'center' });
        if (v > 0) label(s, String(v), x - 9, Y(v) + 4, { color: c.soft, size: fig, align: 'right', min: 0 });
      });
      label(s, 'payment score', X(0.5), y + S + 36, { color: c.soft, size: fig });
      label(s, 'sender score', x + 12, y - 12, { color: c.soft, size: fig, align: 'left' });
      pen.line([[X(0), Y(0.75)], [X(0.75), Y(0)]], c.soft, 1, [4, 4]);
      pen.line([[X(0.25), Y(1)], [X(1), Y(0.25)]], c.soft, 1, [4, 4]);
      if (!st.predicted) { label(s, 'locked until you predict', X(0.5), Y(0.5), { color: c.soft, size: fig, plate: true }); return; }
      const meta = st.res ? st.res.meta : { seed: st.seed, m: st.m }, T = trainOf(meta.seed, meta.m), n = Math.min(MARKS, meta.m);
      for (let i = 0; i < n; i++) mark(s, X(T.cols[0][i]), Y(T.cols[1][i]), T.ys[i], c.soft, 2.5);
      const W = worldOf(meta.seed), ends = currentEnds();
      if (!ends || !st.res) { label(s, 'measuring…', X(0.5), Y(0.5), { color: c.soft, size: fig, plate: true }); return; }
      const moving = st.anim && st.anim.u < 1, miss = st.res.miss[st.d - 1], near = st.res.near[st.d - 1];
      for (let q = 0; q < PROBES; q++) {
        const px = X(W.Q.cols[0][q]), py = Y(W.Q.cols[1][q]), [ex, ey] = ends[q], bad = !moving && miss[q];
        if (moving) pen.ring(X(st.anim.from[q][0]), Y(st.anim.from[q][1]), 3, c.soft, 1);
        pen.line([[px, py], [X(ex), Y(ey)]], moving ? c.soft : bad ? c.accent : c.ink, bad ? 1.75 : 1.25, bad ? [4, 3] : []);
        if (!moving) mark(s, X(ex), Y(ey), T.ys[near[q]], c.ink, 3.5);
        cross(s, px, py, bad ? c.accent : c.ink, 3.5);
      }
      if (st.d > 2) label(s, `labels depend on all ${st.d} scores: no map`, X(0.5), y + 14, { color: c.ink, size: fig, plate: true, min: x + 2, max: x + S - 2 });
    }

    function drawChart(s, B) {
      const { pen, c } = s, fig = size('--text-fig'), micro = size('--text-micro'), { x0, x1, y0, y1 } = B.ch;
      const X = d => x0 + (d - 1) / (MAXD - 1) * (x1 - x0), Y = v => y1 - clamp(v / 0.5) * (y1 - y0);
      label(s, 'Measured risk by d', B.wide ? x0 - 30 : B.L, B.wide ? 18 : y0 - 22, { color: c.ink, align: 'left', size: micro, font: 'ui', weight: 600 });
      pen.line([[x0, y0], [x0, y1], [x1, y1]], c.rule, 1);
      [0, 0.1, 0.2, 0.3, 0.4, 0.5].forEach(v => { pen.line([[x0 - 4, Y(v)], [x0, Y(v)]], c.soft, 1); label(s, v.toFixed(1), x0 - 7, Y(v) + 4, { color: c.soft, size: fig, align: 'right', min: 0 }); });
      [1, 10, 20, 30].forEach(d => { pen.line([[X(d), y1], [X(d), y1 + 4]], c.soft, 1); label(s, String(d), X(d), y1 + 17, { color: c.soft, size: fig, align: d === 30 ? 'right' : d === 1 ? 'left' : 'center', max: B.R + 4, min: x0 - 6 }); });
      label(s, 'scores in the distance, d', (x0 + x1) / 2, y1 + 34, { color: c.soft, size: fig });
      const half = (X(2) - X(1)) / 2;
      pen.line([[X(1) - 2, Y(INV.bayes1)], [X(1) + half, Y(INV.bayes1)], [X(1) + half, Y(INV.bayes2)], [x1, Y(INV.bayes2)]], c.soft, 1.5, [5, 4]);
      pen.line([[X(1) - 2, Y(INV.coin1)], [X(1) + half, Y(INV.coin1)], [X(1) + half, Y(INV.coin2)], [x1, Y(INV.coin2)]], c.soft, 1.5, [1.5, 3]);
      const refs = () => {
        label(s, `Bayes ${f3(INV.bayes2)}`, x1, Y(INV.bayes2) + 15, { color: c.soft, size: fig, align: 'right', plate: true });
        label(s, `1-NN limit ${f3(INV.coin2)}`, x1, Y(INV.coin2) - 6, { color: c.soft, size: fig, align: 'right', plate: true });
      };
      if (!st.predicted) { refs(); label(s, 'locked until you predict', (x0 + x1) / 2, (y0 + y1) / 2, { color: c.soft, size: fig, plate: true }); return; }
      if (st.pinned) pen.line(st.pinned.err.map((e, i) => [X(i + 1), Y(e)]), c.input, 1.5, [5, 3]);
      if (!st.res) { refs(); label(s, `measuring… ${Math.round(st.progress * 100)}%`, (x0 + x1) / 2, (y0 + y1) / 2, { color: c.soft, size: fig, plate: true }); return; }
      const err = st.res.err;
      pen.line(err.map((e, i) => [X(i + 1), Y(e)]), c.ink, 1.5);
      err.forEach((e, i) => pen.dot(X(i + 1), Y(e), 1.8, c.ink));
      refs();
      const cx = X(st.d), cy = Y(err[st.d - 1]);
      pen.line([[cx, y1], [cx, cy]], c.input, 1, [2, 3]);
      pen.ring(cx, cy, 5, c.input, 2);
      label(s, f3(err[st.d - 1]), cx + (st.d > 24 ? -9 : 9), cy - 9, { color: c.ink, size: fig, align: st.d > 24 ? 'right' : 'left', weight: 600, plate: true, min: x0 + 2 });
      if (st.busy) label(s, `measuring… ${Math.round(st.progress * 100)}%`, x0 + 8, y0 + 12, { color: c.soft, size: fig, align: 'left', plate: true });
    }

    function fixBox(w) {
      const wide = w >= 600, L = 16, R = w - 16, top = 46;
      if (wide) {
        const mid = L + Math.round((R - L) * 0.44);
        return { wide, L, R, cert: { x0: L + 34, x1: mid - 20, y0: top, y1: top + 240 }, lab: { x0: mid + 46, x1: R - 6, y0: top, y1: top + 240 }, h: top + 240 + 66 };
      }
      const y2 = top + 240 + 100;
      return { wide, L, R, cert: { x0: L + 34, x1: R - 6, y0: top, y1: top + 240 }, lab: { x0: L + 46, x1: R - 6, y0: y2, y1: y2 + 240 }, h: y2 + 240 + 66 };
    }

    function drawFix(s, B) {
      const { pen, c } = s, fig = size('--text-fig'), micro = size('--text-micro'), C = D.cases[st.ci], T = C.target;
      const P = B.cert, Yc = v => P.y1 - clamp(v) * (P.y1 - P.y0);
      label(s, 'Certificate of each request', B.L, 18, { color: c.ink, align: 'left', size: micro, font: 'ui', weight: 600, max: B.wide ? B.lab.x0 - 40 : B.R });
      pen.line([[P.x0, P.y0], [P.x0, P.y1], [P.x1, P.y1]], c.rule, 1);
      [0, 0.25, 0.5, 0.75, 1].forEach(v => { pen.line([[P.x0 - 4, Yc(v)], [P.x0, Yc(v)]], c.soft, 1); label(s, v.toFixed(2), P.x0 - 7, Yc(v) + 4, { color: c.soft, size: fig, align: 'right', min: 0 }); });
      pen.line([[P.x0, Yc(T)], [P.x1, Yc(T)]], c.ink, 1.5, [1.5, 3]);
      label(s, 'target', P.x1, Yc(T) - 6, { color: c.ink, size: fig, align: 'right', plate: true });
      label(s, T.toFixed(2), P.x1, Yc(T) + 15, { color: c.ink, size: fig, align: 'right', plate: true });
      const tries = st.tries, slot = (P.x1 - 50 - P.x0) / D.tries, bw = Math.min(46, slot * 0.5);
      if (!st.predicted) label(s, 'locked until you predict', (P.x0 + P.x1) / 2, (P.y0 + P.y1) / 2, { color: c.soft, size: fig, plate: true });
      else if (!tries.length) label(s, 'no request yet', (P.x0 + P.x1) / 2, (P.y0 + P.y1) / 2 + 20, { color: c.soft, size: fig, plate: true });
      tries.forEach((p, i) => {
        const cx = P.x0 + slot * (i + 0.5), xl = cx - bw / 2;
        label(s, `d ${p.d}`, cx, P.y1 + 17, { color: c.ink, size: fig, min: P.x0 - 20, max: B.wide ? B.lab.x0 - 30 : B.R });
        label(s, `k ${p.k}`, cx, P.y1 + 31, { color: c.ink, size: fig, min: P.x0 - 20, max: B.wide ? B.lab.x0 - 30 : B.R });
        label(s, p.m > 0 ? short(p.m) : '?', cx, P.y1 + 45, { color: c.soft, size: fig, min: P.x0 - 20, max: B.wide ? B.lab.x0 - 30 : B.R });
        if (p.kind === 'bad') return;
        const ya = Yc(p.a), yb = Yc(p.cert);
        pen.rect(xl, ya, bw, P.y1 - ya, c.soft, 0.55);
        if (p.cert > p.a) {
          s.ctx.strokeStyle = c.ink; s.ctx.lineWidth = 1.5; s.ctx.setLineDash([]);
          s.ctx.strokeRect(xl + 0.75, yb, bw - 1.5, ya - yb);
        }
        const over = p.cert > 1, color = p.ship ? c.ok : p.certified ? c.ink : c.accentInk;
        if (p.ship) { s.ctx.strokeStyle = c.ok; s.ctx.lineWidth = 2.5; s.ctx.strokeRect(xl - 3, Math.max(P.y0, yb) - 3, bw + 6, P.y1 - Math.max(P.y0, yb) + 3); }
        label(s, p.never ? 'never' : over ? `${p.cert.toFixed(1)}, past the bar` : certText(p.cert, T), cx, Math.max(P.y0, yb) - 7 - (over ? (i % 2) * 15 : 0), { color, size: fig, weight: 600, plate: true, min: P.x0 + 2, max: P.x1 - 52 });
      });
      const Q = B.lab, lo = 3, hi = 16, Yl = v => Q.y1 - clamp((Math.log10(v) - lo) / (hi - lo)) * (Q.y1 - Q.y0);
      const closed = st.shipped || st.out;
      label(s, closed ? `Labels ${T.toFixed(2)} needs, cheapest k per d` : 'Labels requested', B.wide ? Q.x0 - 40 : B.L, B.wide ? 18 : Q.y0 - 26, { color: c.ink, align: 'left', size: micro, font: 'ui', weight: 600, max: B.R });
      pen.line([[Q.x0, Q.y0], [Q.x0, Q.y1], [Q.x1, Q.y1]], c.rule, 1);
      for (let e = lo; e <= hi; e += 3) { pen.line([[Q.x0 - 4, Yl(10 ** e)], [Q.x0, Yl(10 ** e)]], c.soft, 1); label(s, `10${sup(e)}`, Q.x0 - 7, Yl(10 ** e) + 4, { color: c.soft, size: fig, align: 'right', min: 0 }); }
      pen.line([[Q.x0, Yl(C.budget)], [Q.x1, Yl(C.budget)]], c.soft, 1.5, [5, 4]);
      const budgetLabel = () => label(s, `budget ${num(C.budget)}`, Q.x1, Yl(C.budget) - 6, { color: c.ink, size: fig, align: 'right', plate: true });
      if (closed) {
        const n = C.explosion.length, sl = (Q.x1 - Q.x0) / n, w = Math.min(34, sl * 0.55);
        C.explosion.forEach((e, i) => {
          const cx = Q.x0 + sl * (i + 0.5), win = st.shipped && e.d === C.best.d;
          label(s, `d ${e.d}`, cx, Q.y1 + 17, { color: c.ink, size: fig });
          if (e.m === null) { label(s, 'never', cx, Q.y1 - 8, { color: c.soft, size: fig }); return; }
          label(s, `k ${e.k}`, cx, Q.y1 + 32, { color: c.soft, size: fig });
          const top = Yl(Math.max(e.m, 10 ** lo));
          pen.rect(cx - w / 2, top, w, Q.y1 - top, win ? c.ok : c.soft, win ? 0.85 : 0.5);
          label(s, e.m > 10 ** hi ? 'off the top' : short(e.m), cx, Math.max(Q.y0 + 12, top - 6 - (sl < 60 ? (i % 2) * 14 : 0)), { color: win ? c.ink : c.soft, size: fig, weight: win ? 600 : 400, plate: true, min: Q.x0 - 30 });
        });
        budgetLabel();
      } else {
        tries.forEach((p, i) => {
          if (!(p.m > 0)) return;
          const xx = Q.x0 + (Q.x1 - Q.x0) * (i + 0.5) / D.tries, yy = Yl(Math.max(p.m, 10 ** lo));
          pen.ring(xx, yy, 5, c.input, 2);
          label(s, short(p.m), xx + 9, yy + 4, { color: c.input, size: fig, align: 'left', max: B.R });
        });
        budgetLabel();
        label(s, 'needs per d appear when this mail closes', (Q.x0 + Q.x1) / 2, Q.y1 + 22, { color: c.soft, size: fig, min: B.wide ? Q.x0 - 40 : B.L, max: B.R });
      }
    }

    const stage = K.stage(canvas, s => {
      if (explore) { const B = exploreBox(s.w); drawSquare(s, B); drawChart(s, B); } else drawFix(s, fixBox(s.w));
    }, { height: w => (explore ? exploreBox(w).h : fixBox(w).h) });
    const loop = K.loop(host, dt => {
      if (!st.anim) { loop.stop(); return; }
      st.anim.u = Math.min(1, st.anim.u + dt / 0.7);
      stage.redraw();
      if (st.anim.u >= 1) { st.shown = st.anim.to; st.anim = null; loop.stop(); stage.redraw(); }
    });
    function moveTo(next) {
      const from = currentEnds();
      if (!from || K.reduced.matches || !next) { st.anim = null; st.shown = next; return; }
      st.anim = { u: 0, from, to: next }; loop.start();
    }

    function measure() {
      if (st.token) st.token.dead = true;
      const key = `${st.seed}|${st.m}|${st.k}`;
      const meta = { seed: st.seed, m: st.m, k: st.k };
      if (results.has(key)) { st.res = results.get(key); st.busy = false; moveTo(probeEnds()); render(); return; }
      const token = { dead: false }; st.token = token; st.busy = true; st.progress = 0; render();
      chunked(NN.sweep(trainOf(st.seed, st.m), worldOf(st.seed).Q, st.k, MAXD, PROBES), p => { st.progress = p; stage.redraw(); }, r => {
        r.meta = meta; results.set(key, r); st.res = r; st.busy = false; moveTo(probeEnds()); render();
      }, token);
    }

    function exploreWhy() {
      if (!st.predicted) return 'Answer the question above to open the lab. Until then nothing moves.';
      if (!st.res) return 'Measuring the filter on 1,000 fresh invoices for every d from 1 to 30.';
      const e = st.res.err[st.d - 1], d = st.d, parts = [];
      if (d === 1) parts.push(`Payment score alone: no noise enters the distance, but the sender score is missing, so invoices with very different odds look alike. Even the best filter on one score has risk ${f3(INV.bayes1)}, and copying one noisy neighbour tends to ${f3(INV.coin1)} as labels pile up.`);
      else if (d === 2) parts.push(`The two scores that decide junk, and nothing else. The Bayes risk is ${f3(INV.bayes2)}; a 1-NN rule with endless labels would pay about ${f3(INV.coin2)}, the average of 2η(1 − η).`);
      else parts.push(`${d - 2} noise score${d === 3 ? '' : 's'} in the distance. Each adds about 1/6 to the average squared distance, against 2/6 from the two that matter, so noise makes up ${d - 2} of every ${d} parts of it${d === 30 ? ': the invoice team’s setting' : ''}. The nearest neighbour is chosen more and more by scores that say nothing about junk.`);
      if (st.k === 1) parts.push('With k = 1 the filter copies one noisy label.');
      else parts.push(`With k = ${st.k} the filter takes a majority of ${st.k} labels, which steadies it where users disagree but reaches further for neighbours.`);
      if (st.m <= 200) parts.push(`With only ${num(st.m)} labels even the nearest message is far away.`);
      if (d <= 2) parts.push(st.d === 2 ? 'The shaded cells are where the filter says junk; the dashed lines bound the band where users disagree.' : 'The shaded stripes are payment scores where the filter says junk, whatever the sender.');
      parts.push(`The links join ${PROBES} fresh invoices to their nearest neighbour in ${d} score${d === 1 ? '' : 's'}; a dashed amber link marks one the filter gets wrong.`);
      return parts.join(' ');
    }

    function exploreRender() {
      const on = st.predicted;
      ['m', 'd', 'pin', 'reset', 'resample'].forEach(k => { $(k).disabled = !on; });
      $('ks1').querySelectorAll('button').forEach(b => { b.disabled = !on; b.setAttribute('aria-pressed', String(Number(b.dataset.k) === st.k)); });
      $('m').value = String(st.m); $('m-out').textContent = num(st.m);
      $('d').value = String(st.d); $('d-out').textContent = String(st.d);
      $('key-pin').hidden = !st.pinned;
      const lines = [];
      if (!on) lines.push(div(['locked until you predict']));
      else {
        lines.push(div([`m = ${num(st.m)} labelled invoices · d = ${st.d} · k = ${st.k}${st.seed === 1 ? '' : ` · draw ${st.seed}`}`]));
        if (st.res) {
          const e = st.res.err[st.d - 1];
          lines.push(div(['measured risk ', ['span', f3(e), 'changed'], ` on 1,000 fresh invoices · Bayes risk of the first ${st.d === 1 ? 'score' : `${st.d} scores`} ${f3(st.d === 1 ? INV.bayes1 : INV.bayes2)}`]));
          lines.push(div([`mean distance to the nearest neighbour ${f3(st.res.dist[st.d - 1])} (no two invoices are more than √${st.d} = ${f3(Math.sqrt(st.d))} apart)`]));
        } else lines.push(div([`measuring… ${Math.round(st.progress * 100)}%`]));
      }
      $('result').replaceChildren(...lines);
      $('why').textContent = exploreWhy();
      $('compare').hidden = !(on && st.pinned && st.res);
      if (on && st.pinned && st.res) {
        const p = st.pinned, best = arr => arr.reduce((b, e, i) => (e < arr[b] ? i : b), 0);
        const pb = best(p.err), nb = best(st.res.err);
        $('compare').textContent = `Pinned m = ${num(p.m)}, k = ${p.k}${p.seed === 1 ? '' : `, draw ${p.seed}`}: at d = ${st.d} it measured ${f3(p.err[st.d - 1])}, now ${f3(st.res.err[st.d - 1])}. Lowest point of the pinned curve: d = ${pb + 1} (${f3(p.err[pb])}); of the current one: d = ${nb + 1} (${f3(st.res.err[nb])}).`;
      }
      canvas.setAttribute('aria-label', !on ? 'Invoices on payment and sender scores, waiting for your prediction.' : st.res ? `Measured risk ${f3(st.res.err[st.d - 1])} at d = ${st.d}, m = ${num(st.m)}, k = ${st.k}. Across d it runs from ${f3(st.res.err[0])} at d = 1 to ${f3(st.res.err[MAXD - 1])} at d = 30.` : 'Measuring.');
    }

    function readM() { const t = $('m2').value.trim().replace(/[,\s_]/g, ''); return /^\d+$/.test(t) ? Number(t) : NaN; }

    function teamTable(C) {
      const t = $('team');
      t.replaceChildren();
      const cap = document.createElement('caption'); cap.textContent = `From the data team, for ${C.short}`; t.append(cap);
      const head = document.createElement('tr');
      ['Scores kept', 'Bayes risk', 'Lipschitz constant c'].forEach(h => { const th = document.createElement('th'); th.scope = 'col'; th.textContent = h; head.append(th); });
      t.append(head);
      [[1, '1 (payment)'], [2, '2 or more']].forEach(([d, name]) => {
        const tr = document.createElement('tr'), th = document.createElement('th');
        th.scope = 'row'; th.textContent = name; tr.append(th);
        [bayesText(C, d), cText(C, d)].forEach(v => { const td = document.createElement('td'); td.textContent = v; tr.append(td); });
        t.append(tr);
      });
    }

    function formulaText(C) {
      const d = st.d, k = st.k, L = bayesOf(C, d), c = cOf(C, d), [a, b] = NN.parts(L, c, d, k);
      const bayesPart = k === 1 ? `2 × ${f4(L)}` : `(1 + √(8/${k})) × ${f4(L)}`;
      const reach = k === 1 ? `4 × ${f3(c)} × √${d}` : `(6 × ${f3(c)} × √${d} + ${k})`;
      return `certificate = ${bayesPart} + ${reach} × m^(−1/${d + 1}) = ${f4(a)} + ${f3(b)} × m^(−1/${d + 1})`;
    }

    function fixWhy(p, C) {
      const T = C.target;
      if (p.kind === 'bad') return 'Type a whole number of labels, such as 250,000.';
      const dt = p.d === 1 ? 'one score' : `${p.d} scores`;
      if (p.never) return p.k === 1
        ? `Twice the Bayes risk of ${dt} is ${f4(p.a)}, already over ${T.toFixed(2)}: no number of labels certifies this setting.`
        : `The Bayes part, (1 + √(8/${p.k})) × ${f4(p.L)} = ${f4(p.a)}, is over ${T.toFixed(2)} by itself: no number of labels certifies this setting.`;
      if (p.m > C.budget) return `The budget is ${num(C.budget)} labels, and this request asks for ${num(p.m)}.`;
      if (!p.certified) return `At ${num(p.m)} labels the certificate is ${f4(p.a)} + ${f4(p.cert - p.a)} = ${certText(p.cert, T)}, above ${T.toFixed(2)}.`;
      if (p.m > Math.floor(p.need * D.within)) return `Certified ${certText(p.cert, T)} ≤ ${T.toFixed(2)}, but operations pays only for the fewest labels that certify, and ${num(p.m)} is more than 2% above the fewest for d = ${p.d}, k = ${p.k}.`;
      if (!p.ship) return `Certified ${certText(p.cert, T)} ≤ ${T.toFixed(2)} with ${num(p.m)} labels, within 2% of the fewest for d = ${p.d}, k = ${p.k}. But another choice of d and k certifies ${T.toFixed(2)} with fewer labels, and operations pays for the cheapest.`;
      return `Certified ${certText(p.cert, T)} ≤ ${T.toFixed(2)} with ${num(p.m)} labels: no choice of d and k needs fewer than ${num(C.best.m)}.`;
    }

    function submit() {
      if (!st.predicted || st.shipped || st.out || st.busy) return;
      const C = D.cases[st.ci], m = readM(), d = st.d, k = st.k;
      if (!(m >= 1)) { st.last = { kind: 'bad' }; render(); return; }
      const L = bayesOf(C, d), c = cOf(C, d), [a] = NN.parts(L, c, d, k), need = NN.needed(L, c, d, k, C.target);
      const cert = NN.certificate(L, c, d, k, m), never = need === null;
      const certified = !never && m <= C.budget && cert <= C.target;
      const inWindow = certified && m <= Math.floor(need * D.within);
      const ship = inWindow && d === C.best.d && k === C.best.k;
      const p = { kind: 'try', d, k, m, L, a, cert, need, never, certified, ship, measured: null };
      st.tries.push(p); st.last = p;
      if (ship) {
        st.shipped = true; st.streak += 1;
        st.ships.push({ name: C.name, d, k, m, cert });
        if (st.streak >= 3) { st.solved = true; st.won += 1; }
      } else if (st.tries.length >= D.tries) { st.out = true; st.streak = 0; st.ships = []; }
      const W = caseWorld(st.ci), token = { dead: false };
      if (st.token) st.token.dead = true;
      st.token = token; st.busy = true;
      chunked(NN.sweep(W.T, W.Q, k, d), () => {}, r => {
        p.measured = r.err[d - 1]; st.busy = false;
        if (st.ships.length && ship) st.ships[st.ships.length - 1].measured = p.measured;
        render();
      }, token);
      render();
      if (st.solved) document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' }));
      (st.shipped ? (st.solved ? $('another') : $('advance')) : st.out ? $('another') : $('submit')).focus();
    }

    let counting = 0;
    function countDown(el, from, to, id) {
      if (el.dataset.run === String(id)) return;
      el.dataset.run = String(id);
      cancelAnimationFrame(counting);
      if (K.reduced.matches) { el.textContent = String(to); return; }
      const t0 = performance.now(), span = 1000;
      const step = t => { const u = Math.min(1, (t - t0) / span); el.textContent = String(Math.round(from + (to - from) * ease(u))); if (u < 1) counting = requestAnimationFrame(step); };
      counting = requestAnimationFrame(step);
    }

    function fixRender() {
      const on = st.predicted, C = D.cases[st.ci], T = C.target, done = st.shipped || st.out, nextC = D.cases[(st.ci + 1) % D.cases.length];
      $('task-text').textContent = `${C.name}: ${C.what}. Budget: ${num(C.budget)} labels. Your manager wants a certificate that the expected true risk is at most ${T.toFixed(2)}: the 1-NN guarantee for k = 1, the k-NN guarantee for k ≥ 10. You keep the first d ranked scores (payment, sender, then the other twenty-eight). Operations pays for the fewest labels that any choice of d and k needs to certify ${T.toFixed(2)}, and refuses a request more than 2% above that. Three requests per kind of mail; ship three kinds of mail in a row.`;
      $('streak').textContent = `${C.name} · target ${T.toFixed(2)} · budget ${num(C.budget)} · request ${Math.min(st.tries.length + (done ? 0 : 1), D.tries)} of ${D.tries} · shipped in a row: ${st.streak} of 3`;
      ['d2', 'm2', 'submit'].forEach(k => { $(k).disabled = !on || done || st.busy; });
      $('ks2').querySelectorAll('button').forEach(b => { b.disabled = !on || done || st.busy; b.setAttribute('aria-pressed', String(Number(b.dataset.k) === st.k)); });
      $('d2').value = String(st.d); $('d2-out').textContent = String(st.d);
      $('formula').textContent = on ? formulaText(C) : '';
      $('submit').textContent = st.busy ? 'Measuring…' : 'Request the labels and certify';
      $('advance').hidden = !(st.shipped && !st.solved);
      $('advance').textContent = `Next kind of mail: ${nextC.name}`;
      $('another').hidden = !(st.out || st.solved);
      const p = st.last, lines = [];
      if (!on) lines.push(div(['locked until you predict']));
      else if (!p || p.kind !== 'try') lines.push(div([`d = ${st.d} · k = ${st.k} · m = ${readM() > 0 ? num(readM()) : '?'}: not requested yet`]));
      else {
        lines.push(div([`d = ${p.d} · k = ${p.k} · m = ${num(p.m)} labels`]));
        lines.push(div(p.never ? [`Bayes part ${f4(p.a)}: `, ['span', 'never certifies', 'changed'], ` ${T.toFixed(2)}`] : [`Bayes part ${f4(p.a)} + distance part ${f4(p.cert - p.a)} = certificate `, ['span', certText(p.cert, T), p.ship ? 'k-pass' : 'changed'], ` · target ${T.toFixed(2)}`]));
        lines.push(div([p.measured === null ? `measuring at ${num(D.measureM)} labels…` : `measured at ${num(D.measureM)} labels on ${num(D.fresh)} fresh messages: ${f3(p.measured)} (a measurement, not a certificate)`]));
      }
      $('result').replaceChildren(...lines);
      let why;
      if (!on) why = 'Answer the question above to open the controls.';
      else if (!p) why = `Choose d and k, work out how many labels the certificate needs, and request them. The certificate is shown only once you request; each request uses one of ${D.tries}.`;
      else {
        why = fixWhy(p, C);
        if (p.kind === 'try') {
          if (st.solved) why += ' Three kinds of mail shipped in a row.';
          else if (st.shipped) why += ` Shipped in a row: ${st.streak} of 3.`;
          else if (st.out) why += ` That was request ${D.tries} of ${D.tries}: the ${C.short} stay on a filter with no certificate, and the streak starts again. The chart now shows what each number of scores would have needed.`;
          else why += ` Request ${st.tries.length} of ${D.tries}.`;
        }
      }
      $('why').textContent = why;
      $('win').hidden = !st.solved;
      if (st.solved) {
        countDown($('win-now'), 3, 0, String(st.won));
        rich($('win-rounds'), st.ships.slice(-3).flatMap((q, i) => [`${i ? ' ' : ''}${q.name}: d = ${q.d}, k = ${q.k}, `, ['b', num(q.m)], ' labels, certified ', ['b', certText(q.cert, D.cases.find(x => x.name === q.name).target)], q.measured != null ? `, measured ${f3(q.measured)}.` : '.']));
        $('win-story').textContent = 'Each kind of mail now runs on a filter with a proven ceiling on its expected true risk, bought at the price the proof asks and not a label more. The measured risks sit well below the certificates: that gap is the price of a promise that holds for every world with the same Bayes risk and Lipschitz constant.';
      }
      canvas.setAttribute('aria-label', `${C.name}: target ${T.toFixed(2)}, budget ${num(C.budget)}.${p && p.kind === 'try' ? ` Last request: d = ${p.d}, k = ${p.k}, ${num(p.m)} labels, certificate ${p.never ? 'never' : certText(p.cert, T)}.` : ''}${done ? ` Labels needed, cheapest k per d: ${C.explosion.map(e => `d ${e.d} ${e.m === null ? 'never' : short(e.m)}`).join(', ')}.` : ''}`);
    }

    function render() { if (explore) exploreRender(); else fixRender(); stage.resize(); }

    function kButtons(group, ks, onPick) {
      ks.forEach(k => {
        const b = document.createElement('button');
        b.type = 'button'; b.textContent = String(k); b.dataset.k = String(k);
        b.setAttribute('aria-label', `k = ${k}`);
        b.addEventListener('click', () => onPick(k));
        group.append(b);
      });
    }

    if (explore) {
      $('key-fix').hidden = true;
      ['task', 'fix-controls', 'advance', 'another', 'win'].forEach(k => { $(k).hidden = true; });
      $('fix-controls').remove();
      kButtons($('ks1'), K1, k => { if (st.k === k) return; st.k = k; st.res = null; measure(); });
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      const e = (() => { const r = NN.run(NN.sweep(trainOf(1, 1000), worldOf(1).Q, 1, MAXD, PROBES)); r.meta = { seed: 1, m: 1000, k: 1 }; results.set('1|1000|1', r); return r.err; })();
      K.ask(q, {
        question: `Predict first. On the same 1,000 labelled and 1,000 fresh invoices, the filter is wrong on ${Math.round(e[1] * 100)}% when it compares the first two scores and on ${Math.round(e[MAXD - 1] * 100)}% with all thirty. Now it compares the payment score alone, d = 1: no noise in the distance at all. How often is it wrong?`,
        options: [['lower', `Under ${Math.round(e[1] * 100)}%: no noise at all`], ['same', `About ${Math.round(e[1] * 100)}%, as with two scores`], ['mid', 'About 24%, between the two'], ['worse', 'About 35%, worse than all thirty']],
        right: 'worse',
        hints: {
          lower: 'Junk depends on the payment score and the sender score. What does a comparison on payment alone fail to see?',
          same: 'Two invoices with the same payment score can sit at opposite ends of the sender axis: one always keep, one always junk.',
          mid: 'Even a filter that knew, for every payment score, the exact share of junk would be wrong on about a quarter of invoices, and copying one noisy neighbour costs more than knowing the share.',
        },
        explain: `On payment alone the filter is wrong on ${(e[0] * 100).toFixed(1)}% of the fresh invoices, worse than the ${(e[MAXD - 1] * 100).toFixed(1)}% with all thirty scores. Noise is not the only way to break the distance: without the sender score, which helps decide junk, invoices with very different odds look identical. Even the best possible filter on one score errs on ${(INV.bayes1 * 100).toFixed(1)}% of invoices. Now slide d, m and k yourself, and pin a curve to compare.`,
        onSolved: () => { st.predicted = true; measure(); },
        focusAfter: () => $('d'),
      });
      $('m').addEventListener('input', () => { st.m = Number($('m').value); $('m-out').textContent = num(st.m); });
      $('m').addEventListener('change', () => { st.res = null; measure(); });
      $('d').addEventListener('input', () => { st.d = Number($('d').value); if (st.res) moveTo(probeEnds()); render(); });
      $('pin').addEventListener('click', () => { if (!st.res) return; st.pinned = { err: st.res.err.slice(), m: st.m, k: st.k, seed: st.seed }; render(); });
      $('resample').addEventListener('click', () => { st.seed += 1; st.res = null; measure(); $('resample').focus(); });
      $('reset').addEventListener('click', () => {
        Object.assign(st, { seed: 1, m: 1000, d: 30, k: 1, pinned: null, res: null });
        measure(); $('reset').focus();
      });
    } else {
      $('key-ex').hidden = true; $('key-fix').hidden = false;
      ['explore-controls', 'pin', 'resample', 'jump', 'reset', 'compare'].forEach(k => { $(k).hidden = true; });
      ['task', 'fix-controls'].forEach(k => { $(k).hidden = false; });
      kButtons($('ks2'), D.ks, k => { st.k = k; render(); });
      teamTable(D.cases[0]);
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      const P2 = D.predict2, b3 = 4 * INV.c2 * Math.sqrt(3), room = INV.target - 2 * INV.bayes2;
      K.ask(q, {
        question: `One prediction before the first kind of mail. On invoices you keep three scores and one neighbour: d = 3, k = 1. How many labels does the certificate need to reach ${INV.target.toFixed(2)}?`,
        options: [['1m', 'About 1.2 million'], ['17m', 'About 17 million'], ['170m', 'About 170 million'], ['370m', 'About 370 million']],
        right: '170m',
        hints: {
          '1m': 'The third score carries nothing, yet it changes the guarantee twice: 4c√d grows by √(3/2), and the root becomes a fourth root. Which change matters more?',
          '17m': `Write the certificate as 2 × 11/96 + 4 × 2√2 × √3 × m^(−1/4) and solve for m: the bracket ends up raised to the fourth power.`,
          '370m': `The curse-of-dimensionality table asks for about ${words(P2.curse3)} at d = 3, but for c = 2 and an accuracy of 0.1. Here c = 2√2, and the distance part has to fit under ${INV.target.toFixed(2)} minus twice the Bayes risk.`,
        },
        explain: `4c√d = 4 × 2.828 × 1.732 = ${b3.toFixed(2)}, and the distance part must fit under ${INV.target.toFixed(2)} − 2 × 11/96 = ${room.toFixed(4)}, so m ≥ (${b3.toFixed(2)} / ${room.toFixed(4)})⁴, about ${words(P2.m)} labels (${num(P2.m)}): ${Math.round(P2.m / INV.budget)} years of clicks. A score that carries nothing still raises the exponent. Now the year’s filters.`,
        onSolved: () => { st.predicted = true; render(); },
        focusAfter: () => $('d2'),
      });
      $('d2').addEventListener('input', () => { st.d = Number($('d2').value); render(); });
      $('m2').addEventListener('input', render);
      $('m2').addEventListener('keydown', ev => { if (ev.key === 'Enter') submit(); });
      $('submit').addEventListener('click', submit);
      const next = () => {
        if (st.token) st.token.dead = true;
        Object.assign(st, { ci: (st.ci + 1) % D.cases.length, tries: [], shipped: false, out: false, last: null, busy: false, d: 30, k: 1 });
        if (st.solved) { st.solved = false; st.streak = 0; st.ships = []; }
        $('m2').value = num(D.cases[st.ci].budget);
        teamTable(D.cases[st.ci]);
        render(); $('d2').focus();
      };
      $('advance').addEventListener('click', next);
      $('another').addEventListener('click', next);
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
