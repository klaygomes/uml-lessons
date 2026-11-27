/* Vector drawing adapted from the iwrzwr visual archive, Vector Closure (Conditional Machines). MIT License, Copyright (c) 2026 Kagan Yaldizkaya. */
(() => {
  const K = window.Kit, M = window.HsModel;
  const FACTOR = 1.25, RUNS = 20, STREAK = 3, CAP = 8;
  const CASES = [
    { truth: [-1, 2, -3], seed: 1 },
    { truth: [-3, 2, -1], seed: 2 },
    { truth: [-2, 3, -2], seed: 4 },
    { truth: [-4, 3, -2], seed: 2 },
    { truth: [-5, 3, -1], seed: 5 },
    { truth: [-2, 1, -1], seed: 2 },
  ];
  const root = document.documentElement;
  const size = k => parseFloat(getComputedStyle(root).getPropertyValue(k));
  const f2 = v => K.fmt(v, 2), f3 = v => K.fmt(v, 3), f4 = v => K.fmt(v, 4);
  const upd = v => (Math.abs(v - Math.round(v)) < 0.05 ? Math.round(v).toLocaleString('en-US') : v.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 }));
  const vec = w => `(${w.map(f2).join(', ')})`;
  const short = w => `(${w.map(v => (Math.abs(v - Math.round(v)) < 1e-9 ? K.fmt(v, 0) : f2(v))).join(', ')})`;
  const lab = y => (y > 0 ? 'junk' : 'keep');
  const ptName = p => p.name || `(${p.x[0]}, ${p.x[1]})`;
  const ptLong = p => (p.name ? `${p.name} (${p.x[0]}, ${p.x[1]}), ${lab(p.y)}` : `the message (${p.x[0]}, ${p.x[1]}), ${lab(p.y)}`);
  const list = a => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`);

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

  function stumps(S) {
    return [0, 1].map(j => {
      let best = null;
      for (let t = -0.5; t <= 5.5; t += 1) for (const s of [1, -1]) {
        const wrong = S.filter(p => s * (p.x[j] - t > 0 ? 1 : -1) !== p.y);
        if (!best || wrong.length < best.wrong.length) best = { j, t, s, wrong };
      }
      return best;
    });
  }

  function clipLine(w, box) {
    const [b, a1, a2] = w, n2 = a1 * a1 + a2 * a2;
    if (n2 < 1e-12) return null;
    const p0 = [-b * a1 / n2, -b * a2 / n2], d = [-a2, a1];
    let lo = -Infinity, hi = Infinity;
    for (const [k, mn, mx] of [[0, box.x0, box.x1], [1, box.y0, box.y1]]) {
      if (Math.abs(d[k]) < 1e-12) { if (p0[k] < mn || p0[k] > mx) return null; continue; }
      let t1 = (mn - p0[k]) / d[k], t2 = (mx - p0[k]) / d[k];
      if (t1 > t2) [t1, t2] = [t2, t1];
      lo = Math.max(lo, t1); hi = Math.min(hi, t2);
    }
    if (lo > hi) return null;
    return [[p0[0] + lo * d[0], p0[1] + lo * d[1]], [p0[0] + hi * d[0], p0[1] + hi * d[1]]];
  }
  function halfPlane(w, box, level = 0) {
    const f = p => w[0] + w[1] * p[0] + w[2] * p[1] - level;
    const poly = [[box.x0, box.y0], [box.x1, box.y0], [box.x1, box.y1], [box.x0, box.y1]], out = [];
    poly.forEach((p, i) => {
      const q = poly[(i + 1) % poly.length], fp = f(p), fq = f(q);
      if (fp > 0) out.push(p);
      if ((fp > 0) !== (fq > 0)) { const t = fp / (fp - fq); out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]); }
    });
    return out;
  }

  function mount(host, mode) {
    host.replaceChildren(document.getElementById('hs-lab').content.cloneNode(true));
    const uid = `${host.id}-`, $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    const explore = mode === 'explore', canvas = $('stage');
    const top = explore ? [4, 3] : [5, 5];
    const box = { x0: -0.5, x1: top[0] + 0.5, y0: -0.5, y1: top[1] + 0.5 };

    const st = explore
      ? { predicted: false, w: M.WBAR.slice(), S: M.EIGHT, order: [0, 1, 2, 3, 4, 5, 6, 7], shuffles: 0, run: null, closure: null, u: 1, stumps: false, pinned: null, handles: null }
      : { predicted: false, w: M.WBAR.slice(), round: 0, streak: 0, history: [], first: null, result: null, u: 1, solved: false, handles: null, tries: 0 };

    let info = null;
    function setRound() {
      const c = CASES[st.round % CASES.length], seed = c.seed + 1000 * Math.floor(st.round / CASES.length);
      st.S = M.batch(seed, c.truth);
      info = { ...M.study(st.S, FACTOR), runs: M.runs(st.S, RUNS, 1000 + seed) };
      st.result = null;
    }
    if (!explore) setRound();

    function layout(w) {
      const pad = 16;
      if (explore) {
        const wide = w >= 620;
        const plane = wide ? { x: pad + 30, y: 30, w: w * 0.58 - pad - 40, h: 300 } : { x: pad + 30, y: 30, w: w - 2 * pad - 36, h: Math.min(280, (w - 2 * pad - 36) * 0.8) };
        const wy = wide ? 30 : plane.y + plane.h + 70;
        const weights = wide ? { x: w * 0.58 + 26, y: wy, w: w * 0.42 - pad - 30, h: 300 } : { x: pad + 30, y: wy, w: w - 2 * pad - 36, h: Math.min(260, w - 2 * pad - 36) };
        return { plane, weights, height: weights.y + weights.h + 44 };
      }
      const pw = Math.min(w - 2 * pad - 36, 420), plane = { x: pad + 30 + (w - 2 * pad - 36 - pw) / 2, y: 30, w: pw, h: pw };
      const bar = { x: pad + 8, y: plane.y + plane.h + 56, w: w - 2 * pad - 16, h: 96 };
      return { plane, bar, height: bar.y + bar.h };
    }
    function scaler(r, bx) {
      const u = Math.min(r.w / (bx.x1 - bx.x0), r.h / (bx.y1 - bx.y0));
      const ox = r.x + (r.w - u * (bx.x1 - bx.x0)) / 2, oy = r.y + (r.h - u * (bx.y1 - bx.y0)) / 2;
      return { u, X: v => ox + (v - bx.x0) * u, Y: v => oy + (bx.y1 - v) * u, ix: px => bx.x0 + (px - ox) / u, iy: py => bx.y1 - (py - oy) / u, ox, oy };
    }

    const signedAll = () => M.signed(st.w, st.S);
    const zero = () => Math.hypot(st.w[1], st.w[2]) < 1e-9 && Math.abs(st.w[0]) < 1e-9;
    function measures() {
      const s = signedAll(), wrong = st.S.filter((p, i) => s[i] <= 1e-9), min = Math.min(...s);
      const close = wrong.length ? [] : st.S.filter((p, i) => s[i] <= min + 1e-9);
      const n = M.norm(st.w), g = n ? min / n : -Infinity;
      return { s, wrong, min, close, g, cert: g > 0 ? (M.radius(st.S) / g) ** 2 : Infinity };
    }

    function arrow(s, from, to, color, width, alpha = 1, head = 7) {
      const { pen } = s;
      pen.line([from, to], color, width, [], alpha);
      const dx = to[0] - from[0], dy = to[1] - from[1], L = Math.hypot(dx, dy);
      if (L < 2) { pen.rect(to[0] - 2, to[1] - 2, 4, 4, color, alpha); return; }
      const ux = dx / L, uy = dy / L, h = Math.min(head, L / 2);
      pen.line([[to[0] - h * ux + h * 0.55 * uy, to[1] - h * uy - h * 0.55 * ux], to, [to[0] - h * ux - h * 0.55 * uy, to[1] - h * uy + h * 0.55 * ux]], color, width, [], alpha);
    }

    function drawPlane(s, r) {
      const { pen, c, ctx } = s, fig = size('--text-fig'), sc = scaler(r, box), { X, Y } = sc;
      for (let v = 0; v <= top[0]; v++) { pen.line([[X(v), Y(box.y0)], [X(v), Y(box.y1)]], c.rule, 1); pen.text(String(v), X(v), Y(box.y0) + 16, { color: c.soft, size: fig }); }
      for (let v = 0; v <= top[1]; v++) { pen.line([[X(box.x0), Y(v)], [X(box.x1), Y(v)]], c.rule, 1); pen.text(String(v), X(box.x0) - 8, Y(v) + 4, { color: c.soft, size: fig, align: 'right' }); }
      pen.text('“free” count x₁', X(box.x1), Y(box.y0) + 32, { color: c.soft, size: fig, align: 'right', font: 'ui' });
      pen.text('“meeting” count x₂', X(box.x0) - 26, Y(box.y1) - 12, { color: c.soft, size: fig, align: 'left', font: 'ui' });
      if (!st.predicted) {
        pen.text('your line appears once you predict', (X(box.x0) + X(box.x1)) / 2, Y(box.y1) - 12, { color: c.soft, size: fig, font: 'ui' });
      }
      const on = st.predicted, m = measures();
      if (on && !zero()) {
        const poly = halfPlane(st.w, box);
        if (poly.length > 2) {
          ctx.globalAlpha = 0.55; ctx.fillStyle = c.inputSoft; ctx.beginPath();
          poly.forEach(([x, y], i) => (i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y)))); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
        }
      }
      if (explore && st.stumps && on) {
        stumps(st.S).forEach(b => {
          const pts = b.j === 0 ? [[X(b.t), Y(box.y0)], [X(b.t), Y(box.y1)]] : [[X(box.x0), Y(b.t)], [X(box.x1), Y(b.t)]];
          pen.line(pts, c.soft, 1.5, [2, 3]);
          const word = b.j === 0 ? '“free”' : '“meeting”', rel = b.s > 0 ? '>' : '<';
          const tx = b.j === 0 ? X(b.t) + 4 : X(box.x0) + 4, ty = b.j === 0 ? Y(box.y1) + 14 : Y(b.t) - 5;
          plateText(s, `${word} ${rel} ${b.t}: ${b.wrong.length} mistakes`, tx, ty, c.soft);
        });
      }
      if (on && st.pinned) {
        const seg = clipLine(st.pinned.w, box);
        if (seg) pen.line(seg.map(([x, y]) => [X(x), Y(y)]), c.input, 2, [6, 4]);
      }
      if (!explore && st.result && st.result.pass) {
        const seg = clipLine(info.wStar, box);
        if (seg) pen.line(seg.map(([x, y]) => [X(x), Y(y)]), c.ok, 2.5, [7, 4]);
      }
      if (on && !zero() && m.min > 1e-9) {
        [m.min, -m.min].forEach(level => {
          const seg = clipLine([st.w[0] - level, st.w[1], st.w[2]], box);
          if (seg) pen.line(seg.map(([x, y]) => [X(x), Y(y)]), c.soft, 1.5, [5, 4]);
        });
      }
      const seg = on && !zero() ? clipLine(st.w, box) : null;
      if (seg) pen.line(seg.map(([x, y]) => [X(x), Y(y)]), c.input, 3);
      const counts = new Map();
      st.S.forEach(p => { const k = p.x.join(','); counts.set(k, (counts.get(k) || 0) + 1); });
      const drawn = new Set();
      st.S.forEach(p => {
        const k = p.x.join(','), px = X(p.x[0]), py = Y(p.x[1]);
        if (drawn.has(k)) return;
        drawn.add(k);
        if (p.y > 0) pen.dot(px, py, 6, c.ink); else { pen.dot(px, py, 6, c.paper); pen.ring(px, py, 5.5, c.ink, 1.75); }
        if (explore) plateText(s, p.name, px + 9, py - 7, c.ink);
        else if (counts.get(k) > 1) plateText(s, `×${counts.get(k)}`, px + 8, py - 7, c.soft);
      });
      if (on) {
        m.wrong.forEach(p => pen.ring(X(p.x[0]), Y(p.x[1]), 11, c.accent, 2.5));
        m.close.forEach(p => pen.ring(X(p.x[0]), Y(p.x[1]), 11, c.soft, 1.5));
      }
      if (explore && st.closure && st.closure.i >= 0 && on) {
        const p = st.S[st.closure.i];
        pen.ring(X(p.x[0]), Y(p.x[1]), 15, c.input, 2);
      }
      if (on && !zero() && seg) {
        const hs = handles();
        hs.forEach(([x, y]) => { pen.dot(X(x), Y(y), 8, c.paper); pen.ring(X(x), Y(y), 7.5, c.input, 2.5); pen.dot(X(x), Y(y), 3, c.input); });
        const poly = halfPlane(st.w, box, Math.max(0.01, 0));
        if (poly.length > 2) {
          const cx = poly.reduce((a, q) => a + q[0], 0) / poly.length, cy = poly.reduce((a, q) => a + q[1], 0) / poly.length;
          plateText(s, 'junk side', X(cx), Y(cy), c.input, 'center');
        }
      }
      return sc;
    }

    function plateText(s, text, x, y, color, align = 'left') {
      const { ctx, pen, c } = s, fig = size('--text-fig');
      ctx.font = `400 ${fig}px ${getComputedStyle(root).getPropertyValue('--font-mono').trim()}`;
      const tw = ctx.measureText(text).width, x0 = align === 'center' ? x - tw / 2 : x;
      pen.rect(x0 - 2, y - fig + 1, tw + 4, fig + 4, c.paper, 0.85);
      pen.text(text, x, y, { color, size: fig, align });
    }

    function drawWeights(s, r) {
      const { pen, c } = s, fig = size('--text-fig'), micro = size('--text-micro');
      const bx = { x0: -3, x1: 8, y0: -8, y1: 3 }, sc = scaler(r, bx), { X, Y } = sc;
      pen.text('the weights (w₁, w₂)', r.x - 20, r.y - 12, { align: 'left', color: c.ink, size: micro, font: 'ui', weight: 600 });
      pen.line([[X(bx.x0), Y(0)], [X(bx.x1), Y(0)]], c.rule, 1);
      pen.line([[X(0), Y(bx.y0)], [X(0), Y(bx.y1)]], c.rule, 1);
      [-2, 2, 4, 6].forEach(v => { pen.line([[X(v), Y(0) - 3], [X(v), Y(0) + 3]], c.soft, 1); pen.text(K.fmt(v, 0), X(v), Y(0) + 15, { color: c.soft, size: fig }); });
      [-6, -4, -2, 2].forEach(v => { pen.line([[X(0) - 3, Y(v)], [X(0) + 3, Y(v)]], c.soft, 1); pen.text(K.fmt(v, 0), X(0) - 6, Y(v) + 4, { color: c.soft, size: fig, align: 'right' }); });
      pen.text('w₁', X(bx.x1), Y(0) - 6, { color: c.soft, size: fig, align: 'right' });
      pen.text('w₂', X(0) + 6, Y(bx.y1) + 12, { color: c.soft, size: fig, align: 'left' });
      pen.line([[X(0), Y(0)], [X(2), Y(-2)]], c.soft, 1.25, [3, 3]);
      pen.text('w̄', X(2) + 6, Y(-2) + 4, { color: c.soft, size: fig, align: 'left' });
      if (!st.predicted) return;
      const o = [X(0), Y(0)], P = w => [X(w[1]), Y(w[2])];
      pen.line([[o[0] - 4, o[1] - 4], [o[0] - 4, o[1] + 4], [o[0] + 3, o[1] + 4]], c.soft, 1);
      const cl = st.closure;
      if (cl && st.run && sameW(st.w, cl.to)) {
        const u = st.u, a = P(cl.from), b = P(cl.to);
        arrow(s, o, a, c.soft, 1.75);
        const t1 = Math.min(1, Math.max(0, (u - 0.25) / 0.35)), t2 = Math.min(1, Math.max(0, (u - 0.65) / 0.35));
        if (t1 > 0) arrow(s, a, [a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1], c.ink, 2);
        if (t2 > 0) arrow(s, o, [o[0] + (b[0] - o[0]) * t2, o[1] + (b[1] - o[1]) * t2], c.accent, 3);
        const p = st.S[cl.i], word = p.y > 0 ? `+ ${p.name}` : `− ${p.name}`;
        if (t1 >= 1) plateText(s, word, (a[0] + b[0]) / 2 + 6, (a[1] + b[1]) / 2 - 6, c.ink);
        pen.text(`update ${st.run.T}: ${short(cl.from)} ${p.y > 0 ? '+' : '−'} ${p.name}`, r.x - 20, r.y + r.h + 22, { align: 'left', color: c.ink, size: fig });
        pen.text(`= ${short(cl.to)}, b first`, r.x - 20, r.y + r.h + 38, { align: 'left', color: t2 >= 1 ? c.accentInk : c.soft, size: fig });
      } else {
        arrow(s, o, P(st.w), c.input, 3);
        pen.text(`w = ${short(st.w)}, b first`, r.x - 20, r.y + r.h + 22, { align: 'left', color: c.ink, size: fig });
        pen.text('b is not drawn here', r.x - 20, r.y + r.h + 38, { align: 'left', color: c.soft, size: fig });
      }
    }

    function drawBar(s, r) {
      const { pen, c } = s, fig = size('--text-fig'), micro = size('--text-micro');
      const max = info.budget * 2, X = v => r.x + 8 + (r.w - 16) * Math.min(v, max) / max, y = r.y + 44;
      pen.text('updates: certificate, budget, 20 runs', r.x, r.y, { align: 'left', color: c.ink, size: micro, font: 'ui', weight: 600 });
      pen.line([[X(0), y], [X(max), y]], c.soft, 1);
      [0, max].forEach((v, k) => { pen.line([[X(v), y], [X(v), y + 4]], c.soft, 1); pen.text(upd(v), X(v), y + 18, { color: c.soft, size: fig, align: k ? 'right' : 'left' }); });
      pen.line([[X(info.budget), y - 22], [X(info.budget), y + 6]], c.ink, 1.5, [4, 3]);
      plateText(s, `budget ${upd(info.budget)}`, X(info.budget), y + 20, c.ink, 'center');
      const res = st.result;
      if (!res) {
        pen.text(st.predicted ? 'certify a separator to draw its promise' : 'hidden until you predict', r.x + 8, y + 40, { align: 'left', color: c.soft, size: fig, font: 'ui' });
        return;
      }
      const e = 1 - (1 - st.u) ** 3, cx = X(res.cert * e), color = res.pass ? c.ok : c.accent;
      pen.line([[X(0), y - 10], [X(0), y - 16], [cx, y - 16], [cx, y - 10]], color, 2.5);
      if (res.cert > max && st.u >= 1) pen.text('›', X(max) + 2, y - 12, { align: 'left', color, size: micro });
      if (st.u >= 1) plateText(s, `certified ${upd(res.cert)}${res.cert > max ? ', past the end' : ''}`, Math.min(cx, X(max)) - 4, y - 22, res.pass ? c.ok : c.accentInk, res.cert > max * 0.6 ? 'right' : 'left');
      const shown = Math.floor(RUNS * Math.min(1, st.u * 1.25));
      info.runs.slice(0, shown).forEach((v, i) => pen.line([[X(v), y - 4 - (i % 4) * 2], [X(v), y + 6 + (i % 4) * 2]], c.ink, 1.5));
      if (st.u >= 1) {
        const slow = Math.max(...info.runs);
        pen.text(`slowest of 20 orders: ${slow}`, r.x + 8, y + 40, { align: 'left', color: c.ink, size: fig });
        if (res.pass) {
          pen.line([[X(info.RB2), y - 6], [X(info.RB2), y + 10]], c.ok, 2, [3, 2]);
          pen.text(`widest separator: (RB)² = ${upd(info.RB2)}`, r.x + r.w - 8, y + 40, { align: 'right', color: c.ok, size: fig });
        }
      }
    }

    let L = null;
    const stage = K.stage(canvas, s => {
      L = layout(s.w);
      drawPlane(s, L.plane);
      if (explore) drawWeights(s, L.weights); else drawBar(s, L.bar);
    }, { height: w => layout(w).height });

    const sameW = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < 1e-9);
    function handles() {
      if (st.handles) return st.handles;
      const seg = clipLine(st.w, box);
      if (!seg) return [];
      const [p, q] = seg, at = t => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
      return (st.handles = [at(0.2), at(0.8)]);
    }
    function fromHandles(P, Q, prev) {
      let w1 = P[1] - Q[1], w2 = Q[0] - P[0];
      if (Math.hypot(w1, w2) < 1e-6) return null;
      let b = -(w1 * P[0] + w2 * P[1]);
      let w = [b, w1, w2];
      const flip = Math.hypot(prev[1], prev[2]) > 1e-9 ? prev[1] * w1 + prev[2] * w2 < 0 : w[0] + w[1] * top[0] < 0;
      if (flip) w = w.map(v => -v);
      const target = M.norm(prev) > 1e-6 ? M.norm(prev) : 3;
      let k = target / M.norm(w);
      const big = Math.max(...w.map(Math.abs)) * k;
      if (big > CAP) k *= CAP / big;
      return w.map(v => v * k);
    }

    const loop = K.loop(host, dt => {
      st.u = Math.min(1, st.u + dt / (explore ? 1.1 : 1.3));
      stage.redraw();
      if (st.u >= 1) { loop.stop(); render(); }
    });
    function animate() {
      if (K.reduced.matches) { st.u = 1; return; }
      st.u = 0; loop.start();
    }

    function setW(w, keepRun = false) {
      st.w = w.map(v => (Math.abs(v) < 1e-12 ? 0 : v));
      st.handles = null;
      if (explore && !keepRun) { st.run = null; st.closure = null; }
      if (!explore && st.result && !st.result.pass) st.result = null;
    }

    let drag = null;
    canvas.addEventListener('pointerdown', e => {
      if (!st.predicted || zero() || !L || sliderLocked()) return;
      const rect = canvas.getBoundingClientRect(), x = e.clientX - rect.left, y = e.clientY - rect.top, sc = scaler(L.plane, box);
      const hs = handles();
      let best = -1, bd = 24;
      hs.forEach(([hx, hy], i) => { const d = Math.hypot(sc.X(hx) - x, sc.Y(hy) - y); if (d < bd) { bd = d; best = i; } });
      if (best < 0) return;
      drag = { i: best, sc, hs: hs.map(h => h.slice()) };
      canvas.setPointerCapture(e.pointerId); canvas.classList.add('k-dragging'); e.preventDefault();
    });
    canvas.addEventListener('pointermove', e => {
      if (!drag) return;
      const rect = canvas.getBoundingClientRect(), sc = drag.sc;
      const p = [Math.min(box.x1, Math.max(box.x0, sc.ix(e.clientX - rect.left))), Math.min(box.y1, Math.max(box.y0, sc.iy(e.clientY - rect.top)))];
      const hs = drag.hs.slice(); hs[drag.i] = p;
      const w = fromHandles(hs[0], hs[1], st.w);
      if (!w) return;
      setW(w); st.handles = hs; drag.hs = hs;
      render();
    });
    const endDrag = () => { if (drag) { drag = null; canvas.classList.remove('k-dragging'); } };
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);

    const sliderLocked = () => !explore && ((st.result && st.result.pass) || st.solved || st.u < 1);
    function syncSliders() {
      ['b', 'w1', 'w2'].forEach((k, i) => {
        $(k).value = st.w[i]; $(`${k}-out`).textContent = f2(st.w[i]);
        $(k).disabled = !st.predicted || sliderLocked();
      });
    }
    ['b', 'w1', 'w2'].forEach((k, i) => $(k).addEventListener('input', () => {
      const w = st.w.slice(); w[i] = Number($(k).value); setW(w); render();
    }));

    function exploreRender() {
      const on = st.predicted, m = measures(), run = st.run;
      $('note').textContent = 'Each dot is one of the eight messages: x₁ counts “free”, x₂ counts “meeting”; filled is junk (+1), open is keep (−1). Drag a blue handle to turn or move your line, or set the weights; the tinted side is where the score is positive, the junk side. w̄ = (−1, 2, −2) is the separator found above.';
      ['step', 'finish', 'shuffle', 'stumps', 'swap', 'pin', 'reset'].forEach(k => { $(k).disabled = !on; });
      const stopped = run && !M.step(run.w, st.S, st.order);
      $('step').disabled = !on || stopped; $('finish').disabled = !on || stopped;
      $('stumps').setAttribute('aria-pressed', String(st.stumps));
      $('key-stump').hidden = !st.stumps; $('key-pin').hidden = !st.pinned;
      $('key-room').hidden = !(on && m.min > 1e-9 && !zero());
      syncSliders();
      const names = st.order.map(i => st.S[i].name);
      rich($('order'), on ? ['Perceptron order: ', ['b', names.join(' ')], run ? ` · ${run.T} update${run.T === 1 ? '' : 's'}${run.used.length ? `, on ${run.used.join(', ')}` : ''}${stopped ? ' · stopped' : ''}` : ' · press Step to start from w = 0'] : []);
      const lines = [div([`w = ${vec(st.w)}, bias term first`])];
      if (on) {
        lines.push(div(['mistakes on the eight: ', ['span', m.wrong.length ? `${m.wrong.length}: ${list(m.wrong.map(p => p.name))}` : '0', m.wrong.length ? 'changed' : '']]));
        if (!zero()) lines.push(div([`smallest signed score ${f2(m.min)}${m.close.length ? ` (${list(m.close.map(p => p.name))})` : ''} · with w scaled to length 1: ${f3(m.g)}`]));
        if (run && run.T) {
          const ip = M.dot(M.WBAR, run.w), n2 = M.dot(run.w, run.w);
          lines.push(div([`after ${run.T} update${run.T === 1 ? '' : 's'}: ⟨w̄, w⟩ = ${K.fmt(ip, 0)} ≥ ${run.T} · ‖w‖² = ${K.fmt(n2, 0)} ≤ 21 × ${run.T} = ${21 * run.T}`]));
        }
      }
      $('result').replaceChildren(...lines);
      let why;
      if (!on) why = 'Answer the question above to open the lab. It starts on w̄ = (−1, 2, −2).';
      else if (zero()) why = 'All weights are zero: every score is 0, so every signed score is 0, and all eight count as mistakes. This is where the Perceptron starts.';
      else if (m.wrong.length) why = `Your line gets ${m.wrong.length} of the eight wrong: ${list(m.wrong.map(ptLong))}. A message on the line counts as wrong too, since its signed score is 0.`;
      else why = `Your line separates the eight. The closest call is ${list(m.close.map(p => p.name))}, at signed score ${f2(m.min)}; scaling w to length 1 turns that into ${f3(m.g)}. Doubling every weight doubles every score but not that number.`;
      if (on && run && run.T) {
        why += stopped
          ? ` The Perceptron stopped after ${run.T} updates in this order: every signed score is positive.`
          : ' The ⟨w̄, w⟩ line never falls below the update count and ‖w‖² never passes 21 per update, where 21 is the largest squared length among the eight (message C with the 1 glued on). The next section proves both always hold.';
      }
      if (on && st.stumps) why += ' Dotted: the best single-feature rule on each word; neither gets all eight right.';
      $('why').textContent = why;
      $('compare').hidden = !st.pinned || !on;
      if (st.pinned && on) $('compare').textContent = `Pinned: w = ${vec(st.pinned.w)}, ${st.pinned.wrong} mistakes, scaled closest call ${f3(st.pinned.g)}. Now: ${m.wrong.length} mistakes, scaled closest call ${f3(m.g)}.`;
      canvas.setAttribute('aria-label', `The eight messages on a grid of “free” and “meeting” counts, with your line for w = ${vec(st.w)}. ${m.wrong.length} mistakes. Right: the weight vector (w₁, w₂) drawn from the origin.`);
    }

    function closestText(m) { return list([...new Set(m.close.map(p => `(${p.x[0]}, ${p.x[1]}) ${lab(p.y)}`))]); }
    function fixRender() {
      const on = st.predicted, m = measures(), res = st.result, busy = st.u < 1;
      $('task-text').textContent = st.round === 0
        ? `A fresh batch of 30 labelled messages, counts 0 to 5, separable. Operations’ budget: at most ${upd(info.budget)} updates, guaranteed for every order before training starts. Find a separator whose certificate (R/γ)² fits under it, then certify. Three batches in a row and the nightly job ships.`
        : `A new batch of 30 messages. Budget on this batch: ${upd(info.budget)} updates, for every order. Certify a separator that fits.`;
      rich($('streak'), [`Batches certified in a row: ${st.streak} of ${STREAK}`]);
      for (let i = 0; i < STREAK; i++) { const d = document.createElement('i'); if (i < st.streak) d.className = 'k-on'; d.setAttribute('aria-hidden', 'true'); $('streak').append(d); }
      $('note').textContent = 'Each dot is a message: x₁ counts “free”, x₂ counts “meeting”; filled is junk, open is keep, ×2 marks two messages with the same counts. Drag a blue handle or set the weights. Radius and margin are measured with the constant 1 included.';
      syncSliders();
      $('swap2').disabled = !on || sliderLocked();
      $('certify').disabled = !on || busy || m.wrong.length > 0 || zero() || Boolean(res && res.pass) || st.solved;
      $('next').hidden = !(res && res.pass && !st.solved && st.u >= 1);
      $('reset').disabled = !on || sliderLocked();
      $('key-room').hidden = !(on && m.min > 1e-9 && !zero());
      $('key-best').hidden = !(res && res.pass);
      const lines = [div([`radius R = ${f3(info.R)} (with the constant 1 included) · budget ${upd(info.budget)} updates`])];
      if (on) {
        if (zero()) lines.push(div([['span', 'no line: all weights are zero', 'changed']]));
        else if (m.wrong.length) lines.push(div([['span', `not separating: ${m.wrong.length} message${m.wrong.length === 1 ? '' : 's'} on the wrong side or on the line`, 'changed']]));
        else lines.push(div([`your margin γ = ${f4(m.g)} · closest: ${closestText(m)}`]));
        if (res && st.u >= 1) lines.push(div(['certified ', ['span', upd(res.cert), res.pass ? 'k-good' : 'changed'], ` updates · budget ${upd(info.budget)} · slowest of 20 orders ${Math.max(...info.runs)}`]));
      }
      $('result').replaceChildren(...lines);
      let why;
      if (!on) why = 'Answer the question above to unlock the controls.';
      else if (busy) why = 'The Perceptron trains in 20 random orders…';
      else if (res) {
        const slow = Math.max(...info.runs);
        why = res.pass
          ? `Certified ${upd(res.cert)} ≤ ${upd(info.budget)}; the slowest of 20 orders took ${slow}. The dashed green line is the widest separator on this batch, whose promise is (RB)² = ${upd(info.RB2)}.${st.solved ? '' : ' Press “Next batch”.'}`
          : `Certified ${upd(res.cert)} updates, budget ${upd(info.budget)}. Every run finished under your number, but the promise is too loose: your margin ${f4(res.g)}, set by ${res.close}, leaves too little room for R = ${f3(info.R)}. The streak starts again; this batch stays.`;
      } else if (zero()) why = 'Set some weights to draw a line.';
      else if (m.wrong.length) why = `No certificate yet: ${ptLong(m.wrong[0])} is on the wrong side of your line or on it${m.wrong.length > 1 ? `, and ${m.wrong.length - 1} more` : ''}.`;
      else why = `Your line separates the batch with margin ${f4(m.g)}. Press “Certify and train” when you think its certificate fits the budget. A certificate over the budget breaks the streak.`;
      $('why').textContent = why;
      $('compare').hidden = true;
      $('win').hidden = !st.solved;
      $('another').hidden = !st.solved;
      if (st.solved) {
        rich($('win-cert'), ['Three batches certified in a row: ', ...st.history.flatMap((h, i) => [i ? ', ' : '', ['b', upd(h.cert)], ` ≤ ${upd(h.budget)}`]), '.']);
        $('win-now').textContent = upd(st.history[st.history.length - 1].cert);
        $('win-first-wrap').hidden = !st.first || st.first.pass;
        if (st.first) $('win-first').textContent = `${upd(st.first.cert)} (budget ${upd(st.first.budget)})`;
        const last = st.history[st.history.length - 1];
        $('win-story').textContent = `Tonight the nightly job retrains on the last batch in whatever order the labels arrived and stops after ${last.slow} updates, inside your written promise of ${upd(last.cert)}. The facilities team’s next lunch invitation lands in the inbox.`;
      }
      canvas.setAttribute('aria-label', `A batch of 30 messages on a grid of “free” and “meeting” counts from 0 to 5, with your line for w = ${vec(st.w)}. ${m.wrong.length ? `${m.wrong.length} on the wrong side.` : `Margin ${f4(m.g)}.`} Below, the budget of ${upd(info.budget)} updates${res ? `, your certificate ${upd(res.cert)} and the 20 runs, slowest ${Math.max(...info.runs)}` : ''}.`);
    }

    function render() {
      if (explore) exploreRender(); else fixRender();
      stage.resize();
    }

    const swap = () => { setW(st.w.map(v => -v)); render(); };
    if (explore) {
      ['task', 'tools2', 'win', 'another', 'key-best'].forEach(k => { $(k).hidden = true; });
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      K.ask(q, {
        question: 'Predict first. In the table’s order the Perceptron needed 3 updates. The eight messages can be listed in 40,320 orders, and the Perceptron always fixes the first mistake in its order. Across all 40,320 orders, what is the most updates any order takes?',
        options: [['same', '3: the order does not matter'], ['15', '15'], ['60', 'About 60'], ['never', 'Some orders never stop']], right: '15',
        hints: {
          same: 'The order decides which mistake is fixed first. Put D first and the first update adds (1, 1, 0), not A’s (1, 3, 0); the path differs from there on.',
          '60': 'Sixty updates would grow the weights far beyond anything these eight small messages need. Think smaller.',
          never: 'The eight are separable, and the next section proves the Perceptron always stops on separable data, whatever the order.',
        },
        explain: 'The slowest order, D, A, B, C, H, F, G, E, takes 15 updates and ends at (−1, 5, −4). The average over all orders is 7.5, and only one order in eight is as quick as the table’s 3. The lab is open: step the Perceptron, shuffle the order, and drag your own line.',
        onSolved: () => { st.predicted = true; render(); },
        focusAfter: () => $('step'),
      });
      $('step').addEventListener('click', () => {
        if (!st.run || !sameW(st.w, st.run.w)) { st.run = { w: [0, 0, 0], T: 0, used: [] }; }
        const s = M.step(st.run.w, st.S, st.order);
        if (!s) { render(); return; }
        st.closure = { from: st.run.w, to: s.w, i: s.i };
        st.run = { w: s.w, T: st.run.T + 1, used: [...st.run.used, st.S[s.i].name] };
        setW(s.w, true);
        animate(); render();
      });
      $('finish').addEventListener('click', () => {
        if (!st.run || !sameW(st.w, st.run.w)) st.run = { w: [0, 0, 0], T: 0, used: [] };
        let s;
        while ((s = M.step(st.run.w, st.S, st.order)) && st.run.T < 200) {
          st.closure = { from: st.run.w, to: s.w, i: s.i };
          st.run = { w: s.w, T: st.run.T + 1, used: [...st.run.used, st.S[s.i].name] };
        }
        setW(st.run.w, true); st.u = 1; render();
      });
      $('shuffle').addEventListener('click', () => {
        st.shuffles++;
        st.order = M.shuffle(8, M.rng(st.shuffles * 7919));
        st.run = { w: [0, 0, 0], T: 0, used: [] }; st.closure = null;
        setW([0, 0, 0], true); st.u = 1; render();
      });
      $('stumps').addEventListener('click', () => { st.stumps = !st.stumps; render(); });
      $('swap').addEventListener('click', swap);
      $('pin').addEventListener('click', () => { const m = measures(); st.pinned = { w: st.w.slice(), wrong: m.wrong.length, g: m.g }; render(); });
      $('reset').addEventListener('click', () => {
        Object.assign(st, { order: [0, 1, 2, 3, 4, 5, 6, 7], run: null, closure: null, stumps: false, pinned: null, u: 1 });
        setW(M.WBAR.slice()); render(); $('reset').focus();
      });
    } else {
      ['tools1', 'order', 'pin', 'jump', 'key-stump', 'key-pin'].forEach(k => { $(k).hidden = true; });
      $('task').hidden = false; $('tools2').hidden = false;
      $('reset').classList.add('quiet');
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      const slow0 = Math.max(...info.runs), budget0 = info.budget;
      K.ask(q, {
        question: `One prediction before your first try. Operations’ budget on this batch is ${upd(budget0)} updates. Once you certify, the lab trains the Perceptron in 20 random orders. How many updates will the slowest of the 20 take?`,
        options: [['near', `Close to ${upd(budget0)}: the budget is tight`], ['half', `About half of it, near ${upd(Math.round(budget0 / 2))}`], ['tenth', `Under a tenth of it, fewer than ${Math.floor(budget0 / 10)}`], ['over', `More than ${upd(budget0)} on an unlucky order`]], right: 'tenth',
        hints: {
          near: 'On the eight messages the theorem’s best promise was 142.3, and the table’s order took 3. A promise for every order is far from a forecast for one.',
          half: 'On the eight messages the best promise was 142.3, and the slowest of all 40,320 orders took 15. Compare those two.',
          over: 'Any certificate you can sign is at least (RB)², and the theorem says no order goes past (RB)². If your certificate fits the budget, no order can pass it.',
        },
        explain: `The slowest of this batch’s 20 orders takes ${slow0} updates, ${Math.round(100 * slow0 / budget0)}% of the budget. The budget is a promise for every order, not a forecast. Your job is to sign that promise: find a separator whose certificate (R/γ)² is at most ${upd(budget0)}.`,
        onSolved: () => { st.predicted = true; render(); },
        focusAfter: () => $('w1'),
      });
      $('swap2').addEventListener('click', swap);
      $('certify').addEventListener('click', () => {
        const m = measures();
        if (m.wrong.length || zero()) return;
        st.tries++;
        const pass = m.cert <= info.budget + 1e-9;
        st.result = { cert: m.cert, pass, g: m.g, close: closestText(m) };
        if (!st.first) st.first = { cert: m.cert, budget: info.budget, pass };
        if (pass) {
          st.streak++;
          st.history.push({ cert: m.cert, budget: info.budget, slow: Math.max(...info.runs) });
          if (st.streak >= STREAK) st.solved = true;
        } else { st.streak = 0; st.history = []; }
        animate(); render();
      });
      $('next').addEventListener('click', () => { st.round++; setRound(); render(); $('w1').focus(); });
      $('another').addEventListener('click', () => {
        Object.assign(st, { streak: 0, history: [], first: null, solved: false, tries: 0 });
        st.round++; setRound(); render(); $('w1').focus();
      });
      $('reset').addEventListener('click', () => { setW(M.WBAR.slice()); if (st.result && !st.result.pass) st.result = null; render(); $('reset').focus(); });
      const announce = new MutationObserver(() => { if (st.solved && !$('win').hidden) document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' })); });
      announce.observe($('win'), { attributes: true, attributeFilter: ['hidden'] });
    }
    render();
    return { host, st };
  }

  window.HsLab = { mount };
  mount(document.getElementById('lab'), 'explore');
  document.getElementById('start-act2').addEventListener('click', () => {
    const m = document.getElementById('act2-mount'), host = document.createElement('div');
    host.className = 'lab'; host.id = 'lab2';
    m.replaceWith(host);
    mount(host, 'fix');
    host.querySelector('.k-ask button').focus();
  });
})();
