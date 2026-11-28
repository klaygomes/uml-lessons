/* Network drawing adapted from the iwrzwr visual archive, Coupled Nodes (Causal Instruments). MIT License, Copyright (c) 2026 Kagan Yaldizkaya. */
(() => {
  const K = window.Kit, M = window.NetModel, D = window.LAB_DATA;
  const root = document.documentElement;
  const px = k => parseFloat(getComputedStyle(root).getPropertyValue(k));
  const num = v => v.toLocaleString('en-US');
  const f4 = v => v.toFixed(4);
  const fract = n => n - Math.floor(n);
  const ease = u => 1 - (1 - u) ** 3;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

  const corner = (w1, w2) => {
    const det = w1[0] * w2[1] - w2[0] * w1[1];
    return [(-w1[2] * w2[1] + w2[2] * w1[1]) / det, (-w1[0] * w2[2] + w2[0] * w1[2]) / det];
  };
  const tri = L => [corner(L[2], L[0]), corner(L[0], L[1]), corner(L[1], L[2])];
  const TRI1 = tri(M.EDGES), TRI2 = tri(M.MIRROR), CORNERS = [...TRI1, ...TRI2];

  function clip(w) {
    const [a, b, c] = w, pts = [];
    if (Math.abs(b) > 1e-9) [-1, 1].forEach(x => { const y = -(a * x + c) / b; if (y >= -1 - 1e-9 && y <= 1 + 1e-9) pts.push([x, y]); });
    if (Math.abs(a) > 1e-9) [-1, 1].forEach(y => { const x = -(b * y + c) / a; if (x >= -1 - 1e-9 && x <= 1 + 1e-9) pts.push([x, y]); });
    const out = [];
    pts.forEach(p => { if (!out.some(q => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-6)) out.push(p); });
    return out.length >= 2 ? out.slice(0, 2) : null;
  }
  const weights = l => { const a = (l.q[1] - l.p[1]) * l.s, b = (l.p[0] - l.q[0]) * l.s; return [a, b, -(a * l.p[0] + b * l.p[1])]; };
  function fromEdge(w) {
    const [e0, e1] = clip(w), p = lerp(e0, e1, 0.25), q = lerp(e0, e1, 0.75);
    const l = { p, q, s: 1 }, v = weights(l);
    if (v[0] * w[0] + v[1] * w[1] < 0) l.s = -1;
    return l;
  }
  function facing(p, q) { const l = { p, q, s: 1 }; if (M.score(weights(l), [0, 0]) <= 0) l.s = -1; return l; }
  const presets = () => [...M.EDGES.map(fromEdge), facing([0.75, -0.5], [0.75, 0.5]), facing([-0.5, 0.78], [0.5, 0.78]), facing([0.3, -0.85], [0.85, -0.3])];
  const copyLine = l => ({ p: l.p.slice(), q: l.q.slice(), s: l.s });

  function geo(w) {
    if (w >= 560) {
      const S = Math.min(300, Math.floor(w * 0.44));
      const gx = 34 + S + 40;
      return { wide: true, sq: { x: 34, y: 20, S }, gr: { x: gx, y: 20, w: w - gx - 8, h: S }, H: 20 + S + 44 };
    }
    const S = w - 46;
    return { wide: false, sq: { x: 34, y: 20, S }, gr: { x: 8, y: 20 + S + 52, w: w - 16, h: 230 }, H: 20 + S + 52 + 230 + 8 };
  }

  const pointOn = (path, t) => lerp(path[0], path[1], clamp(t, 0, 1));

  function graphNodes(G, cols) {
    const out = [], n = cols.length, top = G.y + 30, bottom = G.y + G.h - 34;
    cols.forEach((col, ci) => {
      const x = G.x + G.w * (n === 4 ? [0.08, 0.37, 0.66, 0.92][ci] : [0.1, 0.5, 0.9][ci]);
      const span = bottom - top, step = col.nodes.length > 1 ? Math.min(span / (col.nodes.length - 1), 44) : 0;
      const y0 = (top + bottom) / 2 - step * (col.nodes.length - 1) / 2;
      col.nodes.forEach((nd, i) => out.push({ ...nd, col: ci, x, y: y0 + i * step, step }));
    });
    const minStep = Math.min(...out.filter(nd => nd.step > 0).map(nd => nd.step), 44);
    const r = clamp(minStep * 0.36, 7, 12);
    out.forEach(nd => { nd.r = nd.big ? Math.max(r + 5, 15) : r; });
    return out;
  }

  function drawGraph(s, G, cols, edges, { clock, run, emphasis, captions }) {
    const fs = px('--text-fig'), nodes = graphNodes(G, cols), id = new Map(nodes.map(nd => [nd.id, nd]));
    if (captions) captions.forEach((t, ci) => {
      const nd = nodes.find(n => n.col === ci);
      if (nd) s.pen.text(t, nd.x, G.y + 12, { color: s.c.soft, size: fs, font: 'ui', align: ci === 0 ? 'left' : ci === captions.length - 1 ? 'right' : 'center' });
    });
    edges.forEach((e, i) => {
      const a = id.get(e.from), b = id.get(e.to), dir = Math.atan2(b.y - a.y, b.x - a.x);
      const path = [[a.x + Math.cos(dir) * (a.r + 3), a.y + Math.sin(dir) * (a.r + 3)], [b.x - Math.cos(dir) * (b.r + 3), b.y - Math.sin(dir) * (b.r + 3)]];
      const alpha = e.w === undefined ? 0.55 : clamp(Math.abs(e.w) / 8, 0.12, 0.9);
      s.pen.line(path, s.c.soft, e.w === undefined ? 1 : 1 + clamp(Math.abs(e.w) / 8, 0, 1.2), [2, 3], alpha);
      if (run) {
        const back = run === 'back', ph = fract(clock * (run === 'fast' || back ? 1.6 : 0.55) * (back ? -1 : 1) - a.col * 0.33 - i * 0.045);
        const dot = pointOn(path, ph);
        s.pen.rect(dot[0] - 1.5, dot[1] - 1.5, 3, 3, s.c.ink, 0.85);
      }
    });
    nodes.forEach(nd => {
      const color = nd.tone === 'input' ? s.c.input : s.c.ink;
      s.pen.dot(nd.x, nd.y, nd.r, s.c.paper);
      s.pen.ring(nd.x, nd.y, nd.r, color, nd.id === emphasis ? 2.5 : 1.5);
      if (nd.label) s.pen.text(nd.label, nd.x, nd.y + fs / 2 - 1.5, { color, size: fs, font: 'mono', weight: 500 });
      if (nd.note) s.pen.text(nd.note, G.x + G.w - 2, nd.y + nd.r + fs + 6, { color: s.c.soft, size: fs, font: 'mono', align: 'right' });
    });
  }

  function drawSquare(s, Q, { says, cell = 5, okFill = false, two }) {
    const fs = px('--text-fig'), S = Q.S;
    s.pen.rect(Q.x, Q.y, S, S, s.c.paper);
    const n = Math.ceil(S / cell), sz = S / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const u = [-1 + (2 * (i + 0.5)) / n, 1 - (2 * (j + 0.5)) / n];
      if (says(u)) s.pen.rect(Q.x + i * sz, Q.y + j * sz, sz + 0.5, sz + 0.5, okFill ? s.c.ok : s.c.ink, okFill ? 0.2 : 0.11);
    }
    for (let a = 0; a <= 8; a++) for (let b = 0; b <= 8; b++) s.pen.rect(Q.x + (a * S) / 8 - 0.5, Q.y + (b * S) / 8 - 0.5, 1, 1, s.c.ink, 0.3);
    s.ctx.strokeStyle = s.c.rule; s.ctx.lineWidth = 1; s.ctx.strokeRect(Q.x + 0.5, Q.y + 0.5, S - 1, S - 1);
    const X = u => Q.x + ((u[0] + 1) / 2) * S, Y = u => Q.y + ((1 - u[1]) / 2) * S;
    [TRI1, ...(two ? [TRI2] : [])].forEach(T => s.pen.line([...T, T[0]].map(p => [X(p), Y(p)]), s.c.soft, 1.5, [5, 4]));
    s.pen.text('send time u₁', Q.x + S / 2, Q.y + S + fs + 16, { color: s.c.soft, size: fs, font: 'ui' });
    s.pen.text('−1', Q.x, Q.y + S + fs + 3, { color: s.c.soft, size: fs, font: 'mono', align: 'left' });
    s.pen.text('1', Q.x + S, Q.y + S + fs + 3, { color: s.c.soft, size: fs, font: 'mono', align: 'right' });
    s.pen.text('1', Q.x - 5, Q.y + fs, { color: s.c.soft, size: fs, font: 'mono', align: 'right' });
    s.pen.text('−1', Q.x - 5, Q.y + S, { color: s.c.soft, size: fs, font: 'mono', align: 'right' });
    s.ctx.save(); s.ctx.translate(Q.x - 10, Q.y + S / 2); s.ctx.rotate(-Math.PI / 2);
    s.pen.text('length u₂', 0, 0, { color: s.c.soft, size: fs, font: 'ui' });
    s.ctx.restore();
    return { X, Y };
  }

  function msgs(s, P, list) {
    list.forEach(([u, bad, junkLabel, alpha]) => {
      const x = P.X(u), y = P.Y(u);
      if (bad) { s.ctx.save(); s.ctx.translate(x, y); s.ctx.rotate(Math.PI / 4); s.pen.rect(-2.5, -2.5, 5, 5, s.c.accent, 0.95); s.ctx.restore(); }
      else s.pen.rect(x - 1, y - 1, 2, 2, s.c.ink, junkLabel ? 0.7 : alpha);
    });
  }

  const sample = new Map();
  const act1Sample = seed => { if (!sample.has(seed)) sample.set(seed, M.draw(D.act1N, seed, 0)); return sample.get(seed); };
  const worlds = new Map();
  const world = mo => { if (!worlds.has(mo.seed)) worlds.set(mo.seed, M.draw(mo.budget, mo.seed)); return worlds.get(mo.seed); };
  let TEST = null;
  const test = () => (TEST = TEST || M.draw(D.testN, D.testSeed));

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

  function mount(host, mode) {
    host.replaceChildren(document.getElementById('net-lab').content.cloneNode(true));
    const uid = `${host.id}-`, $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    const explore = mode === 'explore', canvas = $('stage');
    let clock = 0;

    const fresh1 = () => ({ k: 3, out: 'and', two: false, layer: false, lines: presets(), sel: 0, seed: D.act1Seed });
    const st = explore
      ? { predicted: false, pinned: null, paused: false, ...fresh1() }
      : { predicted: false, k: 8, m: D.months[0].budget, mi: 0, bought: false, runs: [], best: null, done: false, passed: false, streak: 0, solved: false, won: 0, anim: null, paused: false };

    const active = () => st.lines.slice(0, st.layer ? 6 : st.k);
    const edgesCount = () => (st.layer ? 29 : 4 * st.k + 1);
    function says1(u, lines = active()) {
      const o = lines.map(l => (M.score(weights(l), u) > 0 ? 1 : -1));
      if (st.layer) {
        const A = o[0] + o[1] + o[2] - 2 > 0 ? 1 : -1, B = o[3] + o[4] + o[5] - 2 > 0 ? 1 : -1;
        return A + B + 1 > 0;
      }
      const S = o.reduce((a, b) => a + b, 0), k = lines.length;
      return st.out === 'and' ? S - (k - 1) > 0 : S + (k - 1) > 0;
    }
    function score1() {
      const W = act1Sample(st.seed), truth = st.two ? M.truth2 : M.truth;
      let fn = 0, fp = 0, junk = 0;
      const marks = [];
      for (let j = 0; j < W.n; j++) {
        const u = [W.X[2 * j], W.X[2 * j + 1]], t = truth(u), h = says1(u);
        if (h) junk++;
        if (t && !h) fn++;
        if (!t && h) fp++;
        marks.push([u, t !== h, t, 0.28]);
      }
      return { bad: fn + fp, fn, fp, junk, marks, E: edgesCount() };
    }

    const month = () => D.months[st.mi % D.months.length];

    function cols1() {
      const feats = active().map((_, i) => ({ id: `f${i}`, label: String(i + 1), tone: 'input' }));
      const inputs = { nodes: [{ id: 'u1', label: 'u₁' }, { id: 'u2', label: 'u₂' }, { id: 'c0', label: '1' }] };
      if (st.layer) {
        return [inputs, { nodes: [...feats, { id: 'c1', label: '1' }] }, { nodes: [{ id: 'A', label: 'A' }, { id: 'B', label: 'B' }, { id: 'c2', label: '1' }] }, { nodes: [{ id: 'out', label: 'OR', big: true, note: 'Σ + 1' }] }];
      }
      const k = active().length;
      return [inputs, { nodes: [...feats, { id: 'c1', label: '1' }] }, { nodes: [{ id: 'out', label: st.out === 'and' ? 'AND' : 'OR', big: true, note: st.out === 'and' ? `Σ − ${k - 1}` : `Σ + ${k - 1}` }] }];
    }
    function edges1() {
      const k = active().length, out = [];
      for (let i = 0; i < k; i++) ['u1', 'u2', 'c0'].forEach(f => out.push({ from: f, to: `f${i}` }));
      if (st.layer) {
        [0, 1, 2].forEach(i => out.push({ from: `f${i}`, to: 'A' })); [3, 4, 5].forEach(i => out.push({ from: `f${i}`, to: 'B' }));
        out.push({ from: 'c1', to: 'A' }, { from: 'c1', to: 'B' }, { from: 'A', to: 'out' }, { from: 'B', to: 'out' }, { from: 'c2', to: 'out' });
      } else {
        for (let i = 0; i < k; i++) out.push({ from: `f${i}`, to: 'out' });
        out.push({ from: 'c1', to: 'out' });
      }
      return out;
    }
    function cols2(k) {
      const feats = Array.from({ length: k }, (_, i) => ({ id: `f${i}`, label: 'σ' }));
      return [{ nodes: [{ id: 'u1', label: 'u₁' }, { id: 'u2', label: 'u₂' }, { id: 'c0', label: '1' }] }, { nodes: [...feats, { id: 'c1', label: '1' }] }, { nodes: [{ id: 'out', label: 'σ', big: true, note: 'junk if > 1/2' }] }];
    }
    function edges2(k, net) {
      const out = [];
      for (let i = 0; i < k; i++) ['u1', 'u2', 'c0'].forEach((f, j) => out.push({ from: f, to: `f${i}`, w: net ? net.W0[i][j] : undefined }));
      for (let i = 0; i < k; i++) out.push({ from: `f${i}`, to: 'out', w: net ? net.W1[i] : undefined });
      out.push({ from: 'c1', to: 'out', w: net ? net.W1[k] : undefined });
      return out;
    }

    let r1 = null;
    function drawLines(s, P, lines, { pinned = false } = {}) {
      const fs = px('--text-fig');
      lines.forEach((l, i) => {
        const w = weights(l), seg = clip(w);
        if (!seg) return;
        const a = [P.X(seg[0]), P.Y(seg[0])], b = [P.X(seg[1]), P.Y(seg[1])];
        const sel = !pinned && i === st.sel;
        s.pen.line([a, b], s.c.input, pinned ? 1.5 : sel ? 3 : 2, pinned ? [5, 4] : [], pinned ? 0.6 : 1);
        if (pinned) return;
        const len = Math.hypot(w[0], w[1]) || 1, nx = w[0] / len, ny = -w[1] / len, sgn = 1;
        [0.2, 0.4, 0.6, 0.8].forEach(t => {
          const m = lerp(a, b, t);
          s.pen.line([m, [m[0] + nx * 7 * sgn, m[1] + ny * 7 * sgn]], s.c.input, 1.5);
        });
        const lab = lerp(a, b, 0.92);
        s.pen.text(String(i + 1), lab[0] + nx * 13 * sgn, lab[1] + ny * 13 * sgn + fs / 2 - 1, { color: s.c.input, size: fs + 1, font: 'mono', weight: 500 });
        [l.p, l.q].forEach(h => {
          s.pen.dot(P.X(h), P.Y(h), 5, sel ? s.c.input : s.c.paper);
          s.pen.ring(P.X(h), P.Y(h), 5, s.c.input, 1.5);
        });
      });
    }

    function draw(s) {
      const g = geo(s.w), Q = g.sq, G = g.gr, fs = px('--text-fig');
      if (explore) {
        if (!st.predicted) {
          const P = drawSquare(s, Q, { says: () => false, two: false });
          s.pen.text('The lab opens', P.X([0, 0]), P.Y([0, 0.08]), { color: s.c.soft, size: fs + 1, font: 'ui' });
          s.pen.text('once you have predicted.', P.X([0, 0]), P.Y([0, -0.08]), { color: s.c.soft, size: fs + 1, font: 'ui' });
          drawGraph(s, G, cols1(), edges1(), { clock: 0, run: null, captions: ['raw signals', 'feature neurons', 'output'] });
          return;
        }
        const P = drawSquare(s, Q, { says: u => says1(u), two: st.two });
        msgs(s, P, r1.marks);
        if (st.pinned) drawLines(s, P, st.pinned.lines, { pinned: true });
        drawLines(s, P, active());
        const caps = st.layer ? ['raw signals', 'lines', 'ANDs', 'output'] : ['raw signals', 'feature neurons', 'output'];
        drawGraph(s, G, cols1(), edges1(), { clock, run: st.paused || K.reduced.matches ? null : 'slow', emphasis: `f${st.sel}`, captions: caps });
        return;
      }
      const b = st.best, mo = month();
      let net = b ? b.net : null, okFill = st.passed;
      if (st.anim && st.anim.u < 1) net = st.anim.snaps[Math.min(st.anim.snaps.length - 1, Math.floor(st.anim.u * st.anim.snaps.length))];
      const P = drawSquare(s, Q, { says: u => (net ? M.junk(net, u[0], u[1]) : false), okFill: okFill && !(st.anim && st.anim.u < 1), two: false });
      if (st.bought) {
        const W = world(mo), n = Math.min(st.m, 1200), list = [];
        for (let j = 0; j < n; j++) {
          const u = [W.X[2 * j], W.X[2 * j + 1]], y = W.Y[j];
          const h = net ? (M.junk(net, u[0], u[1]) ? 1 : 0) : null;
          if (st.passed && !st.anim && h === 1 && y === 1) continue;
          list.push([u, h !== null && h !== y, y === 1, 0.26]);
        }
        msgs(s, P, list);
      } else s.pen.text(st.predicted ? 'Buy the labels to see them here.' : 'The lab opens once you have predicted.', P.X([0, 0]), P.Y([0, 0]), { color: s.c.soft, size: fs + 1, font: 'ui' });
      const k = st.bought ? b ? b.k : st.k : st.k;
      const running = st.anim && st.anim.u < 1 ? (st.anim.u < 0.5 ? 'fast' : 'back') : st.paused || K.reduced.matches ? null : 'slow';
      drawGraph(s, G, cols2(k), edges2(k, st.anim && st.anim.u < 1 ? null : net), { clock, run: running, captions: ['raw signals', `${k} feature neuron${k > 1 ? 's' : ''}`, 'output'] });
    }

    const stage = K.stage(canvas, draw, { height: w => geo(w).H });
    const loop = K.loop(host, dt => {
      clock += dt;
      if (!explore && st.anim) {
        st.anim.u += dt / 1.6;
        if (st.anim.u >= 1) { st.anim = null; render(); }
      }
      if (st.paused && !st.anim) { loop.stop(); stage.redraw(); return; }
      stage.redraw();
    });
    const animate = () => { if (st.predicted && (!st.paused || st.anim) && !K.reduced.matches) loop.start(); else stage.redraw(); };

    function canvasPoint(e) {
      const r = canvas.getBoundingClientRect(), g = geo(stage.w), Q = g.sq;
      const x = e.clientX - r.left, y = e.clientY - r.top;
      return { x, y, u: [((x - Q.x) / Q.S) * 2 - 1, 1 - ((y - Q.y) / Q.S) * 2], Q };
    }
    const toPx = (u, Q) => [Q.x + ((u[0] + 1) / 2) * Q.S, Q.y + ((1 - u[1]) / 2) * Q.S];
    const snap = (u, Q) => {
      const hit = CORNERS.find(c => { const a = toPx(c, Q), b = toPx(u, Q); return Math.hypot(a[0] - b[0], a[1] - b[1]) < 10; });
      return hit ? hit.slice() : [clamp(u[0], -1, 1), clamp(u[1], -1, 1)];
    };
    function segDist(pt, l, Q) {
      const seg = clip(weights(l)); if (!seg) return Infinity;
      const a = toPx(seg[0], Q), b = toPx(seg[1], Q), dx = b[0] - a[0], dy = b[1] - a[1];
      const t = clamp(((pt[0] - a[0]) * dx + (pt[1] - a[1]) * dy) / (dx * dx + dy * dy), 0, 1);
      return Math.hypot(pt[0] - a[0] - t * dx, pt[1] - a[1] - t * dy);
    }
    let drag = null;
    if (explore) {
      canvas.addEventListener('pointerdown', e => {
        if (!st.predicted) return;
        const P = canvasPoint(e), pt = [P.x, P.y], lines = active();
        const order = [st.sel, ...lines.map((_, i) => i).filter(i => i !== st.sel)].filter(i => i < lines.length);
        let hit = null;
        for (const i of order) for (const end of ['p', 'q']) { const h = toPx(lines[i][end], P.Q); if (!hit && Math.hypot(h[0] - pt[0], h[1] - pt[1]) < 14) hit = { i, end }; }
        if (!hit) for (const i of order) if (!hit && segDist(pt, lines[i], P.Q) < 10) hit = { i, end: null };
        if (!hit) return;
        e.preventDefault();
        canvas.setPointerCapture(e.pointerId);
        st.sel = hit.i;
        drag = { ...hit, start: P.u, x0: P.x, y0: P.y, moved: false, p0: lines[hit.i].p.slice(), q0: lines[hit.i].q.slice() };
        render();
      });
      canvas.addEventListener('pointermove', e => {
        if (!drag) return;
        const P = canvasPoint(e), l = active()[drag.i];
        if (Math.hypot(P.x - drag.x0, P.y - drag.y0) > 4) drag.moved = true;
        if (!drag.moved) return;
        if (drag.end) {
          const v = snap(P.u, P.Q), other = drag.end === 'p' ? l.q : l.p;
          if (Math.hypot(v[0] - other[0], v[1] - other[1]) > 0.05) l[drag.end] = v;
        } else {
          let dx = P.u[0] - drag.start[0], dy = P.u[1] - drag.start[1];
          dx = clamp(dx, -1 - Math.min(drag.p0[0], drag.q0[0]), 1 - Math.max(drag.p0[0], drag.q0[0]));
          dy = clamp(dy, -1 - Math.min(drag.p0[1], drag.q0[1]), 1 - Math.max(drag.p0[1], drag.q0[1]));
          l.p = [drag.p0[0] + dx, drag.p0[1] + dy]; l.q = [drag.q0[0] + dx, drag.q0[1] + dy];
        }
        update();
      });
      const end = () => {
        if (!drag) return;
        if (!drag.moved && !drag.end) active()[drag.i].s *= -1;
        drag = null; update();
      };
      canvas.addEventListener('pointerup', end);
      canvas.addEventListener('pointercancel', () => { drag = null; });
      canvas.addEventListener('keydown', e => {
        if (!st.predicted) return;
        const l = active()[st.sel]; if (!l) return;
        const keys = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
        if (e.key === 'f' || e.key === 'F') { l.s *= -1; e.preventDefault(); update(); return; }
        if (!keys[e.key]) return;
        e.preventDefault();
        if (e.shiftKey) {
          const c = lerp(l.p, l.q, 0.5), ang = (keys[e.key][0] || keys[e.key][1]) * (Math.PI / 60);
          const rot = v => { const dx = v[0] - c[0], dy = v[1] - c[1]; return [c[0] + dx * Math.cos(ang) - dy * Math.sin(ang), c[1] + dx * Math.sin(ang) + dy * Math.cos(ang)]; };
          const p = rot(l.p), q = rot(l.q);
          if ([p, q].every(v => Math.abs(v[0]) <= 1 && Math.abs(v[1]) <= 1)) { l.p = p; l.q = q; }
        } else {
          const [dx, dy] = keys[e.key].map(v => v * 0.02);
          const p = [l.p[0] + dx, l.p[1] + dy], q = [l.q[0] + dx, l.q[1] + dy];
          if ([p, q].every(v => Math.abs(v[0]) <= 1 && Math.abs(v[1]) <= 1)) { l.p = p; l.q = q; }
        }
        update();
      });
    }

    function exploreWhy(r) {
      if (!st.predicted) return 'Answer the question above to open the lab. Until then nothing moves.';
      const k = active().length, parts = [];
      if (!st.two) {
        if (st.out === 'and') {
          if (k < 3) parts.push(`An AND of ${k === 1 ? 'one line says junk on one side of it, half of the plane' : 'two lines says junk on the region inside both, a wedge or a strip'}. A triangle has three edges, so no placement fits it: ${num(r.bad)} of 2,000 mislabelled.`);
          else if (r.bad === 0) parts.push(k === 3 ? 'Zero mistakes: each feature neuron is one edge of the triangle, and the AND keeps exactly the region inside all three.' : `Zero mistakes with ${k} lines: the extra line${k > 4 ? 's cut' : ' cuts'} nothing inside the triangle, so ${k > 4 ? 'they only add' : 'it only adds'} edges: |E| = ${r.E} instead of 13.`);
          else parts.push(`${num(r.bad)} of 2,000 mislabelled: ${num(r.fn)} junk messages called keep and ${num(r.fp)} keep messages called junk. Lay a line along each edge of the dashed triangle, ticks pointing inward.`);
        } else {
          parts.push(`OR says junk wherever at least one line’s +1 side reaches. Here it calls ${num(r.junk)} of 2,000 messages junk, and ${num(r.bad)} of them${r.fp === r.bad ? ', every one a keep message,' : ''} are mislabelled.`);
          if (r.junk === 2000) parts.push('Every message sits on the inner side of at least one line, so OR covers the whole square.');
        }
      } else if (!st.layer) {
        parts.push(`Two separate triangles. An AND says junk on one convex region, the inside of all its lines, and an OR says keep on one convex region, the outside of all of them, so neither output fits both triangles: ${num(r.bad)} of 2,000 mislabelled. Press Add a layer.`);
      } else if (r.bad === 0) {
        parts.push('Zero mistakes: lines 1 to 3 feed AND A, lines 4 to 6 feed AND B, and the OR on top says junk inside either triangle. |E| = 29: 18 edges into the lines, 4 into each AND, 3 into the OR.');
      } else {
        parts.push(`Layer 1 holds six lines; AND A reads lines 1 to 3, AND B reads lines 4 to 6, and the output is their OR. ${num(r.bad)} of 2,000 mislabelled: lay lines 4 to 6 along the second triangle’s edges, ticks pointing inward.`);
      }
      if (!st.layer && st.k === 1) parts.push('This is the left end of the slider: one feature neuron.');
      if (!st.layer && st.k === 6) parts.push('This is the right end of the slider: six feature neurons.');
      return parts.join(' ');
    }

    const describe1 = () => (st.layer ? 'six lines, two ANDs, then OR' : `k = ${active().length}, ${st.out === 'and' ? 'AND' : 'OR'}`);
    function exploreRender() {
      const on = st.predicted;
      r1 = on ? score1() : null;
      $('k').disabled = !on || st.layer; $('k').value = String(st.k); $('k-out').textContent = st.layer ? '6 (fixed with the extra layer)' : String(st.k);
      host.querySelectorAll('[data-out]').forEach(b => { b.setAttribute('aria-pressed', String(!st.layer && b.dataset.out === st.out)); b.disabled = !on || st.layer; });
      host.querySelectorAll('[data-world]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.world === (st.two ? 'two' : 'one'))); b.disabled = !on; });
      $('layer').setAttribute('aria-pressed', String(st.layer)); $('layer').disabled = !on || !st.two;
      const pick = $('pick');
      [...pick.querySelectorAll('button')].forEach(b => b.remove());
      active().forEach((_, i) => {
        const b = document.createElement('button'); b.type = 'button'; b.textContent = String(i + 1); b.disabled = !on;
        b.setAttribute('aria-pressed', String(i === st.sel)); b.setAttribute('aria-label', `Select line ${i + 1}`);
        b.addEventListener('click', () => { st.sel = i; render(); canvas.focus(); });
        pick.append(b);
      });
      const flip = document.createElement('button'); flip.type = 'button'; flip.textContent = 'Flip its side'; flip.className = 'quiet'; flip.disabled = !on;
      flip.addEventListener('click', () => { const l = active()[st.sel]; if (l) { l.s *= -1; update(); } });
      pick.append(flip);
      ['pin', 'reset', 'resample', 'pause'].forEach(k => { $(k).disabled = !on; });
      $('pause').setAttribute('aria-pressed', String(st.paused));
      $('key-pin').hidden = !st.pinned;
      const lines = [];
      if (!on) lines.push(div(['locked until you predict']));
      else {
        lines.push(div([`${describe1()} · |E| = ${r1.E} · messages ${st.seed - D.act1Seed + 1}`]));
        lines.push(div(['mislabelled ', ['span', `${num(r1.bad)} of 2,000`, r1.bad ? 'changed' : ''], ` · junk called keep ${num(r1.fn)} · keep called junk ${num(r1.fp)}`]));
      }
      $('result').replaceChildren(...lines);
      $('why').textContent = exploreWhy(r1);
      $('compare').hidden = !st.pinned;
      if (st.pinned && r1) {
        const q = st.pinned;
        $('compare').textContent = `Pinned: ${q.text}: ${num(q.bad)} mislabelled, |E| = ${q.E}. Now: ${num(r1.bad)} mislabelled, |E| = ${r1.E}.${q.bad === r1.bad ? ' The same count as the pin.' : r1.bad < q.bad ? ' Fewer mistakes than the pin.' : ' More mistakes than the pin.'}${q.E === r1.E ? '' : r1.E < q.E ? ' Fewer edges.' : ' More edges.'}`;
      }
      canvas.setAttribute('aria-label', !on ? 'The network lab, waiting for your prediction.' : `Square of raw signals with ${describe1()}: ${r1.bad} of 2,000 messages mislabelled, ${r1.E} edges.${st.two ? ' Junk fills two triangles.' : ''}`);
    }

    function verdict(c) {
      const room = D.target - c.gap, mo = month();
      const bought = st.m < mo.budget ? ` You bought ${num(st.m)} of this month’s ${num(mo.budget)} labels.` : '';
      if (c.cert <= D.target) return `Certified: training error ${f4(c.LS)} + margin ${f4(c.gap)} = ${f4(c.cert)}, at most 0.10. With probability 0.95 this filter’s true risk is at most ${f4(c.cert)}.`;
      if (c.k <= 2) return `Training error ${f4(c.LS)}: with ${c.k === 1 ? 'one feature neuron the network has one line' : 'two feature neurons the network has two lines'} to bend, and the triangle has three edges. That is near the ${D.keepAll} of a filter that says keep to everything.`;
      if (c.LS > 0.05) return `This run stopped at a poor local minimum: training error ${f4(c.LS)}, far above what ${c.k} feature neurons can reach on this mail. Train again from a new random start.`;
      if (room <= 0) return `Margin ${f4(c.gap)} alone is past 0.10.${bought}`;
      return `Training error ${f4(c.LS)} + margin ${f4(c.gap)} = certificate ${f4(c.cert)}, above 0.10. At ${num(st.m)} labels a network with ${c.k} feature neurons would need training error below ${f4(room)}, ${room < 0.02 ? 'under the 0.02 of labels that are simply wrong' : `and ${f4(c.LS)} already sits close to the 0.02 of labels that are simply wrong`}.${bought}`;
    }

    function train() {
      if (!st.predicted || st.done || st.anim) return;
      const mo = month(), W = world(mo);
      if (!st.bought) st.bought = true;
      const r = st.runs.length, seed = mo.seed * 1000 + st.k * 100 + r, snaps = [];
      const raw = M.train(W, st.m, seed, st.k, M.STEPS, M.ETA0, net => snaps.push(M.round8(net)), 8);
      const net = M.round8(raw), LS = M.risk(net, W, st.m), gap = M.margin(st.k, st.m, D.delta);
      const T = test();
      let through = 0, junkAll = 0;
      for (let j = 0; j < T.n; j++) if (T.T[j]) { junkAll++; if (!M.junk(net, T.X[2 * j], T.X[2 * j + 1])) through++; }
      const c = { k: st.k, m: st.m, net, LS, gap, cert: LS + gap, measured: M.risk(net, T, T.n), before: Math.round((1000 * junkAll) / T.n), after: Math.round((1000 * through) / T.n) };
      c.text = verdict(c);
      st.runs.push(c);
      if (!st.best || c.LS < st.best.LS) st.best = c;
      if (st.best.cert <= D.target) {
        st.done = true; st.passed = true; st.streak += 1;
        if (st.streak >= D.streak && !st.solved) { st.solved = true; st.won += 1; document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' })); }
      } else if (st.runs.length >= D.runs) { st.done = true; st.streak = 0; }
      st.anim = K.reduced.matches || st.paused ? null : { u: 0, snaps };
      const a = st.anim;
      if (a) setTimeout(() => { if (st.anim === a) { st.anim = null; render(); } }, 1800);
      render(); animate();
      (st.solved && st.passed ? $('another') : st.done ? $('advance') : $('train')).focus();
    }

    let counting = 0;
    function countDown(el, from, to, id) {
      if (el.dataset.run === String(id)) return;
      el.dataset.run = String(id);
      cancelAnimationFrame(counting);
      if (K.reduced.matches) { el.textContent = String(to); return; }
      const t0 = performance.now(), span = 1400;
      const step = t => { const u = Math.min(1, (t - t0) / span); el.textContent = String(Math.round(from + (to - from) * ease(u))); if (u < 1) counting = requestAnimationFrame(step); };
      counting = requestAnimationFrame(step);
    }

    function fixRender() {
      const on = st.predicted, mo = month(), n = st.mi + 1, last = st.runs[st.runs.length - 1], b = st.best;
      $('task-text').textContent = `Month ${n}. Your users can label ${num(mo.budget)} messages this month, and your manager wants a certificate of at most 0.10 at δ = 0.05, three months in a row. You choose the number of feature neurons k and buy the labels once: the certificate covers one network size fixed before the labels arrive, so a different size waits for next month’s labels. Each run trains from a new random start; you get ${D.runs} runs, and the lab keeps the one with the lowest training error.`;
      $('streak').textContent = `month ${n} · run ${Math.min(st.runs.length + (st.done ? 0 : 1), D.runs)} of ${D.runs} · certified months in a row: ${Math.min(st.streak, D.streak)} of ${D.streak} · budget ${num(mo.budget)} labels`;
      host.querySelectorAll('[data-size]').forEach(x => { x.setAttribute('aria-pressed', String(Number(x.dataset.size) === st.k)); x.disabled = !on || st.bought; });
      $('m').max = String(mo.budget); $('m-max').textContent = num(mo.budget);
      $('m').value = String(st.m); $('m-out').textContent = num(st.m); $('m').disabled = !on || st.bought;
      $('train').disabled = !on || st.done || Boolean(st.anim);
      $('train').textContent = !st.bought ? 'Buy the labels and train' : `Train again from a new random start (run ${Math.min(st.runs.length + 1, D.runs)} of ${D.runs})`;
      $('train').hidden = st.done;
      $('pause').setAttribute('aria-pressed', String(st.paused)); $('pause').disabled = !on;
      $('advance').hidden = !(st.bought && !st.anim && !(st.solved && st.passed));
      $('advance').textContent = st.done ? 'Next month' : 'Give up this month';
      $('another').hidden = !(st.solved && st.passed && !st.anim);
      const lines = [];
      if (!on) lines.push(div(['locked until you predict']));
      else if (!b) lines.push(div([`k = ${st.k} · |E| = ${4 * st.k + 1} · ${num(st.m)} labels · margin ${f4(M.margin(st.k, st.m, D.delta))} before any training`]));
      else {
        lines.push(div([`k = ${b.k} · |E| = ${4 * b.k + 1} · ${num(b.m)} labels · best of ${st.runs.length} run${st.runs.length > 1 ? 's' : ''}`]));
        lines.push(div([`training error ${f4(b.LS)} + margin ${f4(b.gap)} = certificate `, ['span', f4(b.cert), b.cert <= D.target ? 'k-pass' : 'changed'], ' · target 0.10']));
        lines.push(div([['span', `measured on ${num(D.testN)} fresh messages: ${f4(b.measured)} (measured, not certified)`, 'k-measured']]));
      }
      $('result').replaceChildren(...lines);
      let why;
      if (!on) why = 'Answer the question above to open the controls.';
      else if (!last) why = `Choose k and how many labels to buy, then press Buy the labels and train. You buy once this month, so read the margin before you buy.`;
      else {
        why = last.text;
        if (last !== b) why += ` The lab keeps your earlier run, at training error ${f4(b.LS)}.`;
        if (!st.passed && last.measured < 0.05 && last.cert > D.target && last.LS <= 0.05) why += ' The measured error looks fine, but one measurement is not the certificate your manager asked for.';
        if (st.passed && !st.solved) why += ` That is ${st.streak} of ${D.streak} months in a row. Press Next month.`;
        else if (st.passed && st.solved) why += ' Three months in a row: the new filter ships.';
        else if (st.done) why += ` That was run ${D.runs} of ${D.runs}: no certificate this month, and the run of certified months starts again. Press Next month.`;
        else why += ` Run ${st.runs.length} of ${D.runs}.`;
      }
      $('why').textContent = why;
      $('win').hidden = !(st.solved && st.passed);
      if (st.solved && st.passed) {
        rich($('win-cert'), ['Certified three months running. This month: true risk at most ', ['b', f4(b.cert)], ' with probability 0.95, from ', ['b', `${b.k}`], ` feature neurons and `, ['b', num(b.m)], ' labels.']);
        countDown($('win-now'), b.before, b.after, `${st.won}-${st.mi}`);
        $('win-story').textContent = `Measured on ${num(D.testN)} fresh messages, the filter errs on ${f4(b.measured)} of them, under its certified ceiling. The triangle in the square is green: the new wave is caught.`;
      }
      canvas.setAttribute('aria-label', !b ? `Month ${n}: no network trained yet.` : `Month ${n}: a network with ${b.k} feature neurons, training error ${f4(b.LS)}, certificate ${f4(b.cert)}.`);
    }

    function render() { if (explore) exploreRender(); else fixRender(); stage.resize(); }
    function update() { render(); }

    function buttons(group, items, attr, onPick) {
      items.forEach(([v, t]) => {
        const x = document.createElement('button'); x.type = 'button'; x.textContent = t; x.dataset[attr] = v;
        x.addEventListener('click', () => onPick(v));
        $(group).append(x);
      });
    }
    $('pause').addEventListener('click', () => { st.paused = !st.paused; render(); animate(); });

    if (explore) {
      ['task', 'fix-controls', 'advance', 'another', 'win'].forEach(k => { $(k).hidden = true; });
      buttons('outs', [['and', 'AND'], ['or', 'OR']], 'out', v => { st.out = v; render(); });
      buttons('worlds', [['one', 'One triangle'], ['two', 'Two triangles']], 'world', v => { st.two = v === 'two'; if (!st.two) st.layer = false; render(); });
      const layer = document.createElement('button'); layer.type = 'button'; layer.className = 'k-toggle'; layer.dataset.k = 'layer'; layer.id = `${uid}layer`; layer.textContent = 'Add a layer';
      layer.setAttribute('aria-pressed', 'false');
      layer.addEventListener('click', () => { st.layer = !st.layer; if (st.layer && st.sel > 5) st.sel = 0; render(); });
      $('worlds').append(layer);
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      K.ask(q, {
        question: 'Predict first. The three lines lie exactly on the triangle’s edges, ticks pointing inward, and the output neuron is the AND. Now switch the output to OR, which says junk when at least one feature is +1 (add the three features, add 2, take the sign). How much of the square does the network call junk now?',
        options: [['tri', 'Still the triangle, 16%'], ['out', 'Everything outside it, 84%'], ['half', 'About half'], ['all', 'All of it']],
        right: 'all',
        hints: {
          tri: 'Try the corner (1, 1), far from the triangle: 3 · 1 − 1 + 1.2 = 3.2, so feature 1 says +1 there. What does OR answer?',
          out: 'Inside the triangle all three features say +1. What does OR answer there?',
          half: 'A message outside the triangle is past at least one edge. Can it be past all three edges at once?',
        },
        explain: 'Every message is on the inner side of at least one edge: add the three scores with weights 1, 1 and 2 and every u₁ and u₂ cancels, leaving 3.2, so some score is always positive. OR calls the whole square junk, and on this sample it mislabels all 1,684 keep messages. The output neuron decides what the features mean. Switch back to AND, drag the lines, change k, and try two triangles.',
        onSolved: () => { st.predicted = true; st.out = 'or'; render(); animate(); },
        focusAfter: () => host.querySelector('[data-out="and"]'),
      });
      $('k').addEventListener('input', () => { st.k = Number($('k').value); if (st.sel >= st.k) st.sel = st.k - 1; render(); });
      $('resample').addEventListener('click', () => { st.seed += 1; render(); });
      $('pin').addEventListener('click', () => { st.pinned = { text: describe1(), lines: active().map(copyLine), bad: r1.bad, E: r1.E }; render(); });
      $('reset').addEventListener('click', () => { Object.assign(st, fresh1(), { pinned: null }); render(); animate(); $('reset').focus(); });
    } else {
      ['explore-controls', 'pin', 'jump', 'reset', 'resample', 'world-note', 'key-line', 'key-pin'].forEach(k => { $(k).hidden = true; });
      ['task', 'fix-controls', 'key-msg'].forEach(k => { $(k).hidden = false; });
      $('key-miss-text').textContent = 'training label the network gets wrong';
      buttons('sizes', [1, 2, 3, 4, 5, 6, 7, 8].map(v => [v, String(v)]), 'size', v => { st.k = Number(v); render(); });
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      const B0 = D.months[0].budget, mg = m => f4(M.margin(8, m, D.delta)), ct = m => f4(0.03 + M.margin(8, m, D.delta));
      K.ask(q, {
        question: `One prediction before the first month. The default network has k = 8 feature neurons. Suppose training brings it to 3% training error. How many labels would its certificate need to reach 0.10?`,
        options: [['lt', `Fewer than ${num(B0)}`], ['mid', `${num(B0)} to 15,000`], ['hi', '15,000 to 25,000'], ['top', 'More than 25,000']],
        right: 'hi',
        hints: {
          lt: `At ${num(B0)} labels the margin for k = 8 is ${mg(B0)}, so 3% training error gives a certificate of ${ct(B0)}.`,
          mid: `At 15,000 labels the margin for k = 8 is still ${mg(15000)}: 3% training error gives a certificate of ${ct(15000)}.`,
          top: `At 25,000 labels the margin for k = 8 is already ${mg(25000)}: 3% training error would certify at ${ct(25000)}, with room to spare.`,
        },
        explain: `The margin has to shrink to 0.10 − 0.03 = 0.07. Solve the certificate for m: (8 · 33 · ln 2 + ln 40) / (2 · 0.07²) = ${num(D.labelsK8At3)} labels, far more than the first month’s ${num(B0)}. A bigger network pays in labels before it carves anything. Now choose your size: one purchase a month.`,
        onSolved: () => { st.predicted = true; render(); animate(); },
        focusAfter: () => host.querySelector('[data-size]'),
      });
      $('m').addEventListener('input', () => { st.m = Number($('m').value); render(); });
      $('train').addEventListener('click', train);
      const next = () => {
        if (!st.passed) st.streak = 0;
        Object.assign(st, { mi: st.mi + 1, bought: false, runs: [], best: null, done: false, passed: false, anim: null });
        st.m = month().budget;
        render(); animate(); host.querySelector('[data-size]').focus();
      };
      $('advance').addEventListener('click', next);
      $('another').addEventListener('click', next);
    }
    render();
    animate();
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
