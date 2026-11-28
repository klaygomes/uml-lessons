/* Margin jaws adapted from the iwrzwr visual archive, Stepped Throat (Quiet Telemetry). MIT License, Copyright (c) 2026 Kagan Yaldizkaya. */
(() => {
  const K = window.Kit, MINUS = K.MINUS, DATA = window.LAB_DATA;
  const root = document.documentElement;
  const size = k => parseFloat(getComputedStyle(root).getPropertyValue(k));
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ease = u => 1 - (1 - u) ** 3;
  const f3 = v => K.fmt(v, 3);
  const num = v => v.toLocaleString('en-US');
  const CHECKS = 3, STREAK = 3, EPS = 1e-9;
  const EDITS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const SVM_W = [-3, 2, -1];
  const TABLE = { w: [-3, 4, -1], order: 'ABCDEFGH', updates: 'AEEFG' };
  const EIGHT = DATA.messages.map(([name, a, b, y]) => ({ name, x: [a, b], y }));

  const weekMessages = wk => {
    const named = wk.name === DATA.weeks[0].name;
    const tag = (x, i, y) => (named ? EIGHT[i + (y > 0 ? 0 : 4)].name : `(${x[0]}, ${x[1]})`);
    return [...wk.junk.map((x, i) => ({ name: tag(x, i, 1), x, y: 1 })), ...wk.keep.map((x, i) => ({ name: tag(x, i, -1), x, y: -1 }))];
  };

  const score = (w, x) => w[0] + w[1] * x[0] + w[2] * x[1];
  const norm = w => Math.hypot(w[1], w[2]);
  function marginOf(w, msgs) {
    const n = norm(w), s = msgs.map(m => m.y * score(w, m.x) / n), lo = Math.min(...s);
    return { m: lo, setters: msgs.filter((_, i) => s[i] <= lo + 1e-9).map(m => m.name) };
  }
  const list = names => (names.length < 2 ? names[0] || '' : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`);
  function poly(w) {
    const term = (c, v, first) => {
      if (c === 0) return '';
      const mag = Math.abs(c), body = v ? `${mag === 1 ? '' : mag}${v}` : String(mag);
      return first ? `${c < 0 ? MINUS : ''}${body}` : ` ${c < 0 ? MINUS : '+'} ${body}`;
    };
    let s = term(w[1], 'x₁', true);
    s += term(w[2], 'x₂', !s);
    s += term(w[0], '', !s);
    return s || '0';
  }

  function perceptron(order) {
    const w = [0, 0, 0];
    let updates = '';
    for (;;) {
      const bad = order.find(m => m.y * score(w, m.x) <= 0);
      if (!bad) return { w, updates };
      w[0] += bad.y; w[1] += bad.y * bad.x[0]; w[2] += bad.y * bad.x[1];
      updates += bad.name;
    }
  }
  function shuffled() {
    const a = EIGHT.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  const ORDERS = DATA.orders;
  const BARS = (() => {
    const map = new Map();
    DATA.lines.forEach(l => {
      const key = marginOf(l.w, EIGHT).m.toFixed(3);
      map.set(key, (map.get(key) || 0) + l.count);
    });
    return [...map].map(([k, c]) => ({ m: Number(k), count: c })).sort((a, b) => a.m - b.m);
  })();
  const WIDEST = BARS[BARS.length - 1].m;
  const shareAtLeast = m => BARS.filter(b => b.m >= m - 5e-4).reduce((s, b) => s + b.count, 0) / ORDERS;
  const shareBelow = m => BARS.filter(b => b.m < m - 5e-4).reduce((s, b) => s + b.count, 0) / ORDERS;
  const SVM_M = marginOf(SVM_W, EIGHT);

  function nudge(w, msgs) {
    return msgs.map(m => {
      const e = [-m.y, 0], to = [m.x[0] + e[0], m.x[1] + e[1]], s = m.y * score(w, to);
      return { m, to, state: s < 0 ? 'cross' : s === 0 ? 'on' : 'stay' };
    });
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
  function label(s, text, x, y, { color, align = 'center', size: sz, weight = 400, font = 'mono', min = 4, max } = {}) {
    const { ctx } = s, fam = getComputedStyle(root).getPropertyValue(font === 'mono' ? '--font-mono' : '--font-ui').trim();
    ctx.font = `${weight} ${sz}px ${fam}`;
    const w = ctx.measureText(text).width, hi = (max ?? s.w - 4);
    let left = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
    left = clamp(left, min, hi - w);
    s.pen.text(text, left, y, { align: 'left', color, size: sz, font, weight });
    return { left, w };
  }

  function plane(box, V) {
    const k = Math.min(box.w / (V.x1 - V.x0), box.h / (V.y1 - V.y0));
    const ox = box.x + (box.w - (V.x1 - V.x0) * k) / 2, oy = box.y + (box.h + (V.y1 - V.y0) * k) / 2;
    return { k, X: a => ox + (a - V.x0) * k, Y: b => oy - (b - V.y0) * k, left: ox, right: ox + (V.x1 - V.x0) * k, top: oy - (V.y1 - V.y0) * k, bottom: oy, V };
  }
  function clipLine(u, c, V) {
    const p0 = [-c * u[0], -c * u[1]], t = [-u[1], u[0]];
    let lo = -1e9, hi = 1e9;
    for (const [d, a, b] of [[t[0], V.x0 - p0[0], V.x1 - p0[0]], [t[1], V.y0 - p0[1], V.y1 - p0[1]]]) {
      if (Math.abs(d) < 1e-12) { if (a > 0 || b < 0) return null; continue; }
      const s1 = a / d, s2 = b / d;
      lo = Math.max(lo, Math.min(s1, s2)); hi = Math.min(hi, Math.max(s1, s2));
    }
    if (hi - lo < 1e-9) return null;
    return [[p0[0] + lo * t[0], p0[1] + lo * t[1]], [p0[0] + hi * t[0], p0[1] + hi * t[1]]];
  }
  function drawLine(s, P, u, c, color, width, dash = [], alpha = 1) {
    const seg = clipLine(u, c, P.V);
    if (seg) s.pen.line(seg.map(([a, b]) => [P.X(a), P.Y(b)]), color, width, dash, alpha);
    return seg;
  }
  function jaws(s, P, u, c, m, color, alpha = 1, dash = []) {
    if (!(m > 0)) return;
    [1, -1].forEach(side => {
      const seg = clipLine(u, c - side * m, P.V);
      if (!seg) return;
      const A = [P.X(seg[0][0]), P.Y(seg[0][1])], B = [P.X(seg[1][0]), P.Y(seg[1][1])];
      const len = Math.hypot(B[0] - A[0], B[1] - A[1]);
      if (len < 40) { s.pen.line([A, B], color, 2, dash, alpha); return; }
      const al = [(B[0] - A[0]) / len, (B[1] - A[1]) / len], out = [side * u[0], -side * u[1]];
      const at = (p, da, dout) => [p[0] + al[0] * da + out[0] * dout, p[1] + al[1] * da + out[1] * dout];
      const inset = 14;
      const a0 = at(A, inset, 0), b0 = at(B, -inset, 0);
      s.pen.line([at(a0, -7, 11), at(a0, -7, 4), at(a0, 0, 4), a0, b0, at(b0, 0, 4), at(b0, 7, 4), at(b0, 7, 11)], color, dash.length ? 1.5 : 2, dash, alpha);
    });
  }
  function axes(s, P, { xt, yt }) {
    const { pen, c } = s, fig = size('--text-fig');
    if (P.V.x0 < 0) pen.line([[P.X(0), P.top], [P.X(0), P.bottom]], c.rule, 1);
    if (P.V.y0 < 0) pen.line([[P.left, P.Y(0)], [P.right, P.Y(0)]], c.rule, 1);
    for (let a = 0; a <= xt; a++) label(s, String(a), P.X(a), P.Y(0) + 16, { color: c.soft, size: fig });
    for (let b = 1; b <= yt; b++) label(s, String(b), P.X(0) - 8, P.Y(b) + 4, { color: c.soft, size: fig, align: 'right', min: 2 });
    label(s, '“free” x₁ →', P.right, P.Y(0) + 32, { color: c.soft, size: fig, align: 'right' });
    label(s, '“meeting” x₂ ↑', 8, P.top - 8, { color: c.soft, size: fig, align: 'left' });
  }
  function dots(s, P, msgs, named = true) {
    const { pen, c } = s, fig = size('--text-fig');
    msgs.forEach(m => {
      const x = P.X(m.x[0]), y = P.Y(m.x[1]);
      if (m.y > 0) pen.dot(x, y, 5.5, c.ink); else { pen.dot(x, y, 5.5, c.paper); pen.ring(x, y, 5, c.ink, 2); }
      if (named && m.name.length === 1) label(s, m.name, x + 9, y - 7, { color: c.ink, size: fig, align: 'left', weight: 600 });
    });
  }
  function arrowTo(s, a, b, color, width = 1.5) {
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (d < 2) return;
    const ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d;
    s.pen.line([a, b], color, width);
    s.pen.line([[b[0] - 6 * ux + 4 * uy, b[1] - 6 * uy - 4 * ux], b, [b[0] - 6 * ux - 4 * uy, b[1] - 6 * uy + 4 * ux]], color, width);
  }
  const unitOf = w => { const n = norm(w); return { u: [w[1] / n, w[2] / n], c: w[0] / n }; };

  function mount(host, mode) {
    host.replaceChildren(document.getElementById('svm-lab').content.cloneNode(true));
    const uid = `${host.id}-`, $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    const explore = mode === 'explore', canvas = $('stage');
    const st = explore
      ? { predicted: false, run: { ...TABLE }, svm: false, word: false, pinned: null, anim: null, runs: 0 }
      : { predicted: false, wi: 0, phi: 0, b: 0, checks: 0, last: null, streak: 0, solved: false, weekDone: false, out: false, edits: false, passes: [], anim: null };

    const weekNow = () => DATA.weeks[st.wi];
    const msgsNow = () => weekMessages(weekNow());

    function drawExplore(s) {
      const { pen, c, w, h } = s, fig = size('--text-fig'), micro = size('--text-micro');
      const stripH = 96, box = { x: 40, y: 34, w: w - 56, h: h - 34 - stripH - 42 };
      const P = plane(box, { x0: -0.8, x1: 6.4, y0: -0.6, y1: 3.8 });
      axes(s, P, { xt: 6, yt: 3 });
      const a = st.anim, open = a && a.kind !== 'slide' ? ease(a.u) : 1, slide = a && a.kind === 'slide' ? ease(a.u) : 1;
      const r = st.run, pm = marginOf(r.w, EIGHT), pu = unitOf(r.w);
      if (st.svm) {
        const su = unitOf(SVM_W), grow = a && a.kind === 'svm' ? open : 1;
        jaws(s, P, su.u, su.c, SVM_M.m * grow, c.soft, 0.9, [5, 4]);
        drawLine(s, P, su.u, su.c, c.soft, 2, [9, 5]);
        SVM_M.setters.forEach(n => { const m = EIGHT.find(q => q.name === n); pen.ring(P.X(m.x[0]), P.Y(m.x[1]), 10, c.soft, 1.5); });
      }
      if (st.pinned) { const q = unitOf(st.pinned.w); drawLine(s, P, q.u, q.c, c.input, 2, [6, 4], 0.95); }
      jaws(s, P, pu.u, pu.c, pm.m * (a && a.kind === 'svm' ? 1 : open), c.accent);
      drawLine(s, P, pu.u, pu.c, c.ink, 2);
      dots(s, P, EIGHT);
      if (st.word && st.predicted) {
        nudge(r.w, EIGHT).forEach(({ m, to, state }) => {
          const from = [P.X(m.x[0]), P.Y(m.x[1])], end = [m.x[0] + (to[0] - m.x[0]) * slide, to[1]];
          const tip = [P.X(end[0]), P.Y(end[1])];
          const bad = slide >= 1 && state !== 'stay';
          arrowTo(s, [from[0] + (to[0] > m.x[0] ? 7 : -7), from[1]], tip, bad ? c.accent : c.soft, bad ? 2 : 1.5);
          if (slide >= 1 && m.y < 0) label(s, `${m.name}′`, tip[0] - 2, tip[1] - 9, { color: bad ? c.accentInk : c.soft, size: fig, align: 'right', weight: bad ? 600 : 400 });
          if (bad) pen.cross(tip[0] + 12, tip[1], c.accent);
        });
      }
      label(s, `Perceptron’s margin ${f3(pm.m)}`, box.x + box.w, 16, { color: c.accentInk, size: micro, font: 'ui', weight: 600, align: 'right' });
      if (st.svm) label(s, `hard-SVM’s margin ${f3(SVM_M.m)}`, box.x + box.w, 32, { color: c.soft, size: micro, font: 'ui', align: 'right' });

      const top = h - stripH, L = 40, R = w - 24, X = v => L + (R - L) * v / 1.5, base = top + 58;
      label(s, w < 560 ? `margin over all ${num(ORDERS)} orders` : `margin of the Perceptron’s line over all ${num(ORDERS)} scan orders`, 8, top + 4, { color: c.ink, size: micro, font: 'ui', weight: 600, align: 'left' });
      pen.line([[L, base], [R, base]], c.rule, 1);
      [0, 0.5, 1, 1.5].forEach(v => { pen.line([[X(v), base], [X(v), base + 4]], c.soft, 1); label(s, String(v), X(v), base + 18, { color: c.soft, size: fig }); });
      if (!st.predicted) { label(s, 'locked until you predict', (L + R) / 2, base - 14, { color: c.soft, size: fig }); return; }
      const maxC = Math.max(...BARS.map(b => b.count));
      BARS.forEach(bar => {
        const now = Math.abs(bar.m - pm.m) < 5e-4, hgt = 4 + 34 * bar.count / maxC;
        pen.rect(X(bar.m) - 3, base - hgt, 6, hgt, now ? c.ink : c.soft, now ? 1 : 0.45);
        if (now) pen.line([[X(bar.m), base - hgt - 10], [X(bar.m) - 5, base - hgt - 4], [X(bar.m) + 5, base - hgt - 4], [X(bar.m), base - hgt - 10]], c.ink, 1.5);
      });
      if (st.pinned) { const pm2 = marginOf(st.pinned.w, EIGHT).m; pen.line([[X(pm2), base - 44], [X(pm2), base]], c.input, 2, [4, 3]); }
      if (st.svm) {
        pen.line([[X(SVM_M.m), base - 40], [X(SVM_M.m), base]], c.soft, 2, [9, 5]);
        label(s, 'hard-SVM', X(SVM_M.m), base - 44, { color: c.soft, size: fig });
      }
    }

    function evaluate(phi, b, msgs) {
      const t = phi * Math.PI / 180, u = [Math.cos(t), Math.sin(t)];
      const sc = x => u[0] * x[0] + u[1] * x[1] + b;
      const s = msgs.map(m => m.y * sc(m.x)), lo = Math.min(...s);
      const wrong = msgs.filter((_, i) => s[i] <= EPS).map(m => m.name);
      const setters = msgs.filter((_, i) => s[i] <= lo + 1e-6).map(m => m.name);
      const crossing = msgs.some(m => EDITS.some(e => m.y * sc([m.x[0] + e[0], m.x[1] + e[1]]) <= EPS));
      const pass = !wrong.length && lo > 1 + EPS;
      return { phi, b, u, m: lo, wrong, setters, pass, dodge: !wrong.length && !pass && !crossing };
    }
    function svmOf(wk, msgs) {
      const n = Math.hypot(...wk.svm), u = [wk.svm[0] / n, wk.svm[1] / n];
      const pj = msgs.map(m => u[0] * m.x[0] + u[1] * m.x[1]);
      const lo = Math.min(...pj.filter((_, i) => msgs[i].y > 0)), hi = Math.max(...pj.filter((_, i) => msgs[i].y < 0));
      return { u, c: -(lo + hi) / 2, m: (lo - hi) / 2 };
    }

    function drawFix(s) {
      const { pen, c, w, h } = s, fig = size('--text-fig'), micro = size('--text-micro');
      const box = { x: 40, y: 30, w: w - 56, h: h - 30 - 42 };
      const P = plane(box, { x0: -1.4, x1: 7.4, y0: -1.3, y1: 5.3 });
      const msgs = msgsNow(), t = st.phi * Math.PI / 180, u = [Math.cos(t), Math.sin(t)];
      const corners = [[P.V.x0, P.V.y0], [P.V.x1, P.V.y0], [P.V.x1, P.V.y1], [P.V.x0, P.V.y1]];
      const side = p => u[0] * p[0] + u[1] * p[1] + st.b, poly = [];
      corners.forEach((p, i) => {
        const q = corners[(i + 1) % 4], sp = side(p), sq = side(q);
        if (sp > 0) poly.push(p);
        if ((sp > 0) !== (sq > 0)) { const r = sp / (sp - sq); poly.push([p[0] + (q[0] - p[0]) * r, p[1] + (q[1] - p[1]) * r]); }
      });
      if (poly.length > 2) {
        s.ctx.globalAlpha = 0.75; s.ctx.fillStyle = c.paper2; s.ctx.beginPath();
        poly.forEach(([a, b], i) => (i ? s.ctx.lineTo(P.X(a), P.Y(b)) : s.ctx.moveTo(P.X(a), P.Y(b))));
        s.ctx.closePath(); s.ctx.fill(); s.ctx.globalAlpha = 1;
      }
      axes(s, P, { xt: 7, yt: 5 });
      s.ctx.setLineDash([3, 4]);
      msgs.forEach(m => pen.ring(P.X(m.x[0]), P.Y(m.x[1]), P.k, c.soft, 1));
      s.ctx.setLineDash([]);
      const done = st.weekDone && st.last && st.last.pass;
      if (done) { const g = svmOf(weekNow(), msgs); drawLine(s, P, g.u, g.c, c.soft, 2, [9, 5]); }
      const L = st.last, open = st.anim ? ease(st.anim.u) : 1;
      if (L && st.predicted) {
        const moved = Math.abs(L.phi - st.phi) > 1e-9 || Math.abs(L.b - st.b) > 1e-9;
        if (moved) drawLine(s, P, L.u, L.b, c.soft, 1.5, [4, 4], 0.8);
        jaws(s, P, L.u, L.b, L.m * open, L.pass ? c.ok : c.accent);
        L.setters.forEach(n => { const m = msgs.find(q => q.name === n); pen.ring(P.X(m.x[0]), P.Y(m.x[1]), 10, L.pass ? c.ok : c.accent, 2); });
      }
      if (st.edits && st.predicted) {
        msgs.forEach(m => EDITS.forEach(e => {
          const to = [m.x[0] + e[0], m.x[1] + e[1]], bad = m.y * side(to) <= EPS;
          const a = [P.X(m.x[0]) + e[0] * 7, P.Y(m.x[1]) - e[1] * 7], b = [P.X(to[0]), P.Y(to[1])];
          arrowTo(s, a, b, bad ? c.accent : c.soft, bad ? 2 : 1);
          if (bad) pen.cross(b[0] + e[1] * 8 + e[0] * 8, b[1] - e[0] * 8 + e[1] * 8, c.accent);
        }));
      }
      const seg = drawLine(s, P, u, st.b, done ? c.ok : c.input, 2.5);
      if (seg) {
        const mid = [(seg[0][0] + seg[1][0]) / 2, (seg[0][1] + seg[1][1]) / 2], a = [P.X(mid[0]), P.Y(mid[1])];
        const b = [a[0] + u[0] * 36, a[1] - u[1] * 36];
        arrowTo(s, a, b, done ? c.ok : c.input, 2);
        label(s, 'w', b[0] + u[0] * 10 + 2, b[1] - u[1] * 10 + 4, { color: done ? c.ok : c.input, size: fig, weight: 600, align: 'left' });
      }
      dots(s, P, msgs);
      if (L && st.predicted) label(s, `last check: margin ${f3(L.m)}${L.pass ? ' > 1' : ''}`, box.x + box.w, 16, { color: L.pass ? c.ok : c.accentInk, size: micro, font: 'ui', weight: 600, align: 'right' });
      if (!st.predicted) label(s, 'locked until you predict', (P.left + P.right) / 2, P.top + 30, { color: c.soft, size: fig });
    }

    const heightFor = w => Math.round(explore ? 172 + 4.4 * Math.min((w - 56) / 7.2, 68) : 72 + 6.6 * Math.min((w - 56) / 8.8, 60));
    const stage = K.stage(canvas, s => (explore ? drawExplore(s) : drawFix(s)), { height: heightFor });
    const loop = K.loop(host, dt => {
      if (!st.anim) { loop.stop(); return; }
      st.anim.u = Math.min(1, st.anim.u + dt / 0.9);
      stage.redraw();
      if (st.anim.u >= 1) { st.anim = null; loop.stop(); stage.redraw(); }
    });
    const animate = kind => { if (K.reduced.matches) { st.anim = null; return; } st.anim = { u: 0, kind }; loop.start(); };

    function exploreWhy() {
      if (!st.predicted) return 'Answer the question above to open the lab. Until then the line is the one from the table’s scan order.';
      const r = st.run, pm = marginOf(r.w, EIGHT), parts = [];
      if (pm.m < 0.5 - 5e-4) parts.push(`This order leaves ${f3(pm.m)}, under 0.5, like ${K.pct(shareBelow(0.5))} of all ${num(ORDERS)} orders: the Perceptron stops at the first line with no training mistakes, and that line is usually a grazing one.`);
      else if (pm.m < WIDEST - 5e-4) parts.push(`This order leaves ${f3(pm.m)}, more than most orders do: only ${K.pct(shareAtLeast(pm.m))} of the orders leave this much or more.`);
      else parts.push(`This order leaves ${f3(pm.m)}, the widest margin any of the ${num(ORDERS)} orders gives. Still short of hard-SVM’s ${f3(SVM_M.m)}, which no separator beats.`);
      if (st.word) {
        const moved = nudge(r.w, EIGHT), crossed = moved.filter(z => z.state === 'cross').map(z => `${z.m.name}′`), on = moved.filter(z => z.state === 'on').map(z => `${z.m.name}′`);
        if (crossed.length || on.length) parts.push(`One word is a step of length 1, more than this line’s room of ${f3(pm.m)}: ${crossed.length ? `${list(crossed)} cross${crossed.length === 1 ? 'es' : ''} to the other side` : ''}${crossed.length && on.length ? ', and ' : ''}${on.length ? `${list(on)} land${on.length === 1 ? 's' : ''} exactly on the line` : ''}.`);
        else parts.push(`No edited message crosses this time, but the margin is ${f3(pm.m)}, less than one word: these steps along “free” just happen not to point straight at the line.`);
        if (st.svm) parts.push(`Under hard-SVM’s line every edited message stays on its side.`);
      } else if (!st.svm) parts.push('Switch on hard-SVM to compare, or add one word to every message.');
      return parts.join(' ');
    }

    function exploreRender() {
      const on = st.predicted, r = st.run, pm = marginOf(r.w, EIGHT);
      ['shuffle', 'svm', 'word', 'pin', 'reset'].forEach(k => { $(k).disabled = !on; });
      $('svm').setAttribute('aria-pressed', String(st.svm));
      $('word').setAttribute('aria-pressed', String(st.word));
      $('key-svm').hidden = !st.svm; $('key-pin').hidden = !st.pinned; $('key-word').hidden = !st.word;
      const lines = [];
      if (on) {
        lines.push(div([`scan order ${r.order.split('').join(' ')} · updates on ${r.updates.split('').join(' ')} (${r.updates.length})`]));
        lines.push(div([`score ${poly(r.w)} · plane margin `, ['span', f3(pm.m), 'changed'], `, set by ${list(pm.setters)}`]));
        if (st.svm) lines.push(div([`hard-SVM: score (2x₁ ${MINUS} x₂)/3 ${MINUS} 1 · margin ${f3(SVM_M.m)}, set by ${list(SVM_M.setters)}`]));
      } else lines.push(div(['locked until you predict']));
      $('result').replaceChildren(...lines);
      $('why').textContent = exploreWhy();
      $('compare').hidden = !st.pinned;
      if (st.pinned) {
        const p = marginOf(st.pinned.w, EIGHT).m, a = unitOf(st.pinned.w), b = unitOf(r.w);
        const same = Math.abs(a.u[0] - b.u[0]) + Math.abs(a.u[1] - b.u[1]) + Math.abs(a.c - b.c) < 1e-9;
        const tail = same ? ' Same line as the pin.' : p > pm.m + 5e-4 ? ' The pinned line leaves more room.' : p < pm.m - 5e-4 ? ' This line leaves more room than the pinned one.' : ' Different lines, the same margin.';
        $('compare').textContent = `Pinned: score ${poly(st.pinned.w)}, margin ${f3(p)}. Now: score ${poly(r.w)}, margin ${f3(pm.m)}.${tail}`;
      }
      canvas.setAttribute('aria-label', `The eight messages and the Perceptron’s line ${poly(r.w)} = 0, margin ${f3(pm.m)}.${st.svm ? ` Hard-SVM’s line, margin ${f3(SVM_M.m)}.` : ''}`);
    }

    function fixWhy() {
      const L = st.last;
      if (!st.predicted) return 'Answer the question above to open the controls.';
      if (!L) return `The line starts where the Perceptron left it. Steer it with the two sliders until you think every message sits more than one word from it, then press Check the promise. You have ${CHECKS} checks this week.`;
      let why;
      if (L.wrong.length) why = `${L.wrong.length} message${L.wrong.length === 1 ? ' is' : 's are'} on the wrong side of the line or on it: ${list(L.wrong)}. The promise starts with a line that gets every labelled message right.`;
      else if (L.pass) why = `Margin ${f3(L.m)} > 1: no edit of one word or less can carry any of these messages across. Hard-SVM’s line for this week, drawn faint, leaves ${f3(svmOf(weekNow(), msgsNow()).m)}.`;
      else if (L.dodge) why = `None of the four one-word edits of any message crosses this line, but ${list(L.setters)} ${L.setters.length === 1 ? 'sits' : 'sit'} only ${f3(L.m)} from it. The promise is about distance, not about the edits you happen to draw.`;
      else why = `Margin ${f3(L.m)}, set by ${list(L.setters)}: an edit of length ${f3(L.m)} aimed straight at the line carries ${L.setters.length === 1 ? 'it' : 'each of them'} across, and a one-word edit has length 1.`;
      if (L.pass && st.solved && st.streak === STREAK) why += ` That is ${STREAK} weeks in a row.`;
      else if (L.pass && st.solved) why += ` ${st.streak} weeks in a row. Press Try another week for more.`;
      else if (L.pass) why += ` ${st.streak} of ${STREAK} in a row. Press Next week.`;
      else if (st.out) why += ` That was check ${CHECKS} of ${CHECKS}: this week ships nothing, and the streak starts again. Press Start again with the next week.`;
      else why += ` Check ${st.checks} of ${CHECKS}.`;
      return why;
    }

    let counting = 0;
    function countDown(el, from, to, id) {
      if (el.dataset.run === String(id)) return;
      el.dataset.run = String(id);
      cancelAnimationFrame(counting);
      if (K.reduced.matches) { el.textContent = String(to); return; }
      const t0 = performance.now(), span = 1400;
      const step = now => {
        const u = Math.min(1, (now - t0) / span);
        el.textContent = String(Math.round(from + (to - from) * ease(u)));
        if (u < 1) counting = requestAnimationFrame(step);
      };
      counting = requestAnimationFrame(step);
    }

    const phiText = v => `${K.fmt(v, 1)}°`;
    const bText = v => K.fmt(v, 3);
    function fixRender() {
      const on = st.predicted, wk = weekNow(), L = st.last;
      $('task-text').textContent = `Each week brings eight labelled messages on the two words. You steer the separator: φ turns the unit weight vector w = (cos φ, sin φ) away from the “free” axis, and b slides the line. A week passes when the line you check gets every message right and its margin is more than 1, one word. You get ${CHECKS} checks a week, and the edits you draw never count. Three weeks in a row and the filter ships.`;
      $('streak').textContent = `${wk.name} · checks left: ${CHECKS - st.checks} of ${CHECKS} · weeks in a row: ${st.solved ? st.streak : `${st.streak} of ${STREAK}`}`;
      ['phi', 'b', 'check'].forEach(k => { $(k).disabled = !on || st.weekDone; });
      $('edits').disabled = !on;
      $('edits').setAttribute('aria-pressed', String(st.edits));
      $('key-edit').hidden = !st.edits;
      $('phi-out').textContent = phiText(st.phi); $('b-out').textContent = bText(st.b);
      $('another').hidden = !st.weekDone;
      $('another').textContent = st.solved ? 'Try another week' : st.out ? 'Start again with the next week' : 'Next week';
      const lines = [];
      if (!on) lines.push(div(['locked until you predict']));
      else {
        lines.push(div([`your line: φ = ${phiText(st.phi)}, b = ${bText(st.b)}`]));
        if (!L) lines.push(div([`not checked yet: ${CHECKS - st.checks} checks left this week`]));
        else {
          const moved = Math.abs(L.phi - st.phi) > 1e-9 || Math.abs(L.b - st.b) > 1e-9;
          lines.push(div([`last check${moved ? ` (φ = ${phiText(L.phi)}, b = ${bText(L.b)})` : ''}: margin `, ['span', f3(L.m), L.pass ? 'k-pass' : 'changed'], `, set by ${list(L.setters)} · wrong side or on the line: ${L.wrong.length}`]));
        }
      }
      $('result').replaceChildren(...lines);
      $('why').textContent = fixWhy();
      $('win').hidden = !st.solved;
      if (st.solved) {
        $('win-rounds').textContent = st.passes.slice(-STREAK).map(z => `${z.name}: margin ${f3(z.m)} at φ = ${phiText(z.phi)}, b = ${bText(z.b)}`).join('. ') + '.';
        countDown($('win-now'), 3, 0, st.passes.length);
        $('win-story').textContent = 'The nightly job now ships a separator that keeps every labelled message more than one word from the boundary. Tuesday’s lunch invitation, with its extra “free”, stays in the inbox, and so would any edit of one word or less, in any direction.';
      }
      canvas.setAttribute('aria-label', `${wk.name}: your line at φ = ${phiText(st.phi)}, b = ${bText(st.b)}.${L ? ` Last check: margin ${f3(L.m)}, ${L.pass ? 'promise kept' : 'promise broken'}.` : ''}`);
    }

    function render() { if (explore) exploreRender(); else fixRender(); stage.resize(); }

    function startWeek() {
      const w = weekNow().perceptron, n = norm(w);
      st.phi = Math.atan2(w[2], w[1]) * 180 / Math.PI; st.b = w[0] / n;
      $('phi').value = String(Math.round(st.phi * 10)); $('b').value = String(Math.round(st.b / 0.005));
    }

    if (explore) {
      $('key-fix').hidden = true;
      ['task', 'fix-controls', 'another', 'win'].forEach(k => { $(k).hidden = true; });
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      K.ask(q, {
        question: `Predict first. The Perceptron can scan the eight messages in ${num(ORDERS)} different orders, and each order may end on a different line. Over all of them, what is the widest margin it ever leaves?`,
        options: [['0.2', 'about 0.2'], ['0.8', 'about 0.8'], ['1.34', 'about 1.34, hard-SVM’s margin'], ['more', 'more than 1.34']],
        right: '0.8',
        hints: {
          '0.2': 'About 0.2 is close to the 0.243 the table’s order leaves. Is the table’s order the best one? A different order makes different updates and can stop on a different line.',
          '1.34': 'For 1.34 some order would have to stop exactly on hard-SVM’s line. The Perceptron stops at the first line with no training mistakes: does anything push it on toward the widest one?',
          more: 'No separating line has a wider margin than hard-SVM’s 1.342: that is the lemma above.',
        },
        explain: `About 0.8: the widest is ${f3(WIDEST)}, the narrowest ${f3(BARS[0].m)}, the average ${f3(BARS.reduce((s, b) => s + b.m * b.count, 0) / ORDERS)}, and ${K.pct(shareBelow(0.5))} of orders leave less than 0.5. The Perceptron stops at the first line with no training mistakes, and no order makes that line hard-SVM’s. Shuffle to see where each order lands on the strip.`,
        onSolved: () => { st.predicted = true; render(); },
        focusAfter: () => $('shuffle'),
      });
      $('shuffle').addEventListener('click', () => {
        const order = shuffled(), r = perceptron(order);
        st.run = { w: r.w, updates: r.updates, order: order.map(m => m.name).join('') };
        st.runs += 1; animate('open'); render();
      });
      $('svm').addEventListener('click', () => { st.svm = !st.svm; if (st.svm) animate('svm'); render(); });
      $('word').addEventListener('click', () => { st.word = !st.word; if (st.word) animate('slide'); render(); });
      $('pin').addEventListener('click', () => { st.pinned = { w: st.run.w.slice() }; render(); });
      $('reset').addEventListener('click', () => {
        Object.assign(st, { run: { ...TABLE }, svm: false, word: false, pinned: null, anim: null });
        render(); $('reset').focus();
      });
    } else {
      $('key-ex').hidden = true; $('key-fix').hidden = false;
      ['explore-controls', 'pin', 'jump', 'reset'].forEach(k => { $(k).hidden = true; });
      ['task', 'fix-controls'].forEach(k => { $(k).hidden = false; });
      startWeek();
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      K.ask(q, {
        question: 'One prediction before the first week. Take the vertical line x₁ = 2, exactly halfway between the keep messages (at most 1 “free”) and the junk messages (at least 3). Does it keep the promise?',
        options: [['yes', 'yes, every one-word edit stays on its side'], ['on', 'no, some one-word edits land exactly on the line'], ['sep', 'no, it does not even separate']],
        right: 'on',
        hints: {
          yes: 'Yes would need every message more than one word from the line. Count how many “free” separate B, G and H from x₁ = 2.',
          sep: 'Every junk message has at least 3 “free” and every keep message at most 1. Which side of x₁ = 2 is each one on?',
        },
        explain: 'No: its margin is exactly 1. B, G and H each sit one “free” from x₁ = 2, so B with one “free” removed, (2, 0), and G and H with one added, (2, 2) and (2, 3), land exactly on the line, which counts as a mistake. The promise needs more than 1. Now the weeks: each starts from the Perceptron’s line for that week.',
        onSolved: () => { st.predicted = true; render(); },
        focusAfter: () => $('phi'),
      });
      $('phi').addEventListener('input', () => { st.phi = Number($('phi').value) / 10; render(); });
      $('b').addEventListener('input', () => { st.b = Number($('b').value) * 0.005; render(); });
      $('edits').addEventListener('click', () => { st.edits = !st.edits; render(); });
      $('check').addEventListener('click', () => {
        if (!st.predicted || st.weekDone) return;
        const L = evaluate(st.phi, st.b, msgsNow());
        st.last = L; st.checks += 1;
        if (L.pass) {
          st.weekDone = true; st.streak += 1; st.passes.push({ name: weekNow().name, m: L.m, phi: L.phi, b: L.b });
          if (st.streak >= STREAK) st.solved = true;
        } else if (st.checks >= CHECKS) { st.weekDone = true; st.out = true; st.streak = 0; st.passes = []; }
        animate('check'); render();
        if (st.solved && st.streak === STREAK && L.pass) document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' }));
        if (st.weekDone) $('another').focus();
      });
      $('another').addEventListener('click', () => {
        if (!st.weekDone) return;
        Object.assign(st, { wi: (st.wi + 1) % DATA.weeks.length, checks: 0, last: null, weekDone: false, out: false, anim: null });
        startWeek(); render(); $('phi').focus();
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
