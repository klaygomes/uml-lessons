/* Tree and scan drawing adapted from the iwrzwr visual archive, Branch Memory (Causal Instruments). MIT License, Copyright (c) 2026 Kagan Yaldizkaya. */
(() => {
  const K = window.Kit, SEED = 20261127, M_MAX = 12, WEEK = 5000000, DAY = WEEK / 7, EPS = 0.1, CARELESS = 0.05;
  const CLICK_MIN = 1000, CLICK_SPAN = 20000, STEPS = 1000, COLS = 480, SLACK = 1.1;
  const NAME = { thr: 'thresholds', int: 'intervals', uni: 'unions of intervals' };
  const VC = { thr: 1, int: 2, uni: Infinity };
  const VCT = { thr: '1', int: '2', uni: '∞' };
  const TAU = { thr: 'τ(2m) = 2m + 1', int: 'τ(2m) = 2m(2m − 1)/2 + 2m + 1', uni: 'τ(2m) = 2^{2m}' };
  const LOGTAU = { thr: m => Math.log(2 * m + 1), int: m => Math.log(m * (2 * m - 1) + 2 * m + 1), uni: m => 2 * m * Math.log(2) };
  const bound = (cls, m, delta) => (4 + 2 * Math.sqrt(LOGTAU[cls](m))) / (delta * Math.sqrt(2 * m));
  const floorU = delta => 2 * Math.sqrt(Math.log(2)) / delta;
  const CASES = [
    { delta: 0.1, text: 'The reviewer’s terms: a true risk within ε = 0.1 of the best interval, with confidence 90% (δ = 0.1). The log fills at 5,000,000 clicks a week, and the launch waits for every click you ask for, so the reviewer signs only for a log within 10% of the fewest clicks the proof stands behind. Choose a class and a number of clicks, then ask.' },
    { delta: 0.2, text: 'New round. The team tries the filter on its own inboxes first, and 80% confidence will do (δ = 0.2, still ε = 0.1). The junk your users mean has moved. Same terms: within 10% of the fewest certified clicks.' },
    { delta: 0.15, text: 'New round. Legal settles on 85% confidence (δ = 0.15, still ε = 0.1), and the junk band has moved again. Same terms: within 10% of the fewest certified clicks.' },
    { delta: 0.12, text: 'New round. The launch goes to every inbox at 88% confidence (δ = 0.12, still ε = 0.1), with a new junk band. Same terms: within 10% of the fewest certified clicks.' },
  ];

  const num = n => Math.round(n).toLocaleString('en-US');
  const f4 = v => v.toFixed(4);
  const fb = v => (v < 1 ? v.toFixed(4) : v.toFixed(2));
  const days = m => (m / DAY).toFixed(1);
  const pc1 = v => `${(v * 100).toFixed(1)}%`;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const sig3 = v => { const k = 10 ** (Math.floor(Math.log10(v)) - 2); return Math.round(v / k) * k; };
  const clicksAt = p => sig3(CLICK_MIN * CLICK_SPAN ** (p / STEPS));
  const P0 = Math.round(STEPS * Math.log(100) / Math.log(CLICK_SPAN));

  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function certified(cls, delta) {
    if (cls === 'uni') return Infinity;
    let lo = 1, hi = 2 ** 27;
    while (hi - lo > 1) { const mid = Math.floor((lo + hi) / 2); if (bound(cls, mid, delta) <= EPS / 2) hi = mid; else lo = mid; }
    return hi;
  }

  function rich(el, text) {
    el.replaceChildren();
    text.split(/(_\{[^}]*\}|\^\{[^}]*\})/).forEach(part => {
      const m = part.match(/^([_^])\{([^}]*)\}$/);
      if (!m) { if (part) el.append(part); return; }
      const s = document.createElement(m[1] === '_' ? 'sub' : 'sup'); s.textContent = m[2]; el.append(s);
    });
    return el;
  }
  const line = text => rich(document.createElement('div'), text);

  function prefix(path, progress) {
    const lengths = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i][0], p[1] - path[i][1]));
    let distance = clamp(progress) * lengths.reduce((a, b) => a + b, 0);
    const out = [path[0]];
    for (let i = 0; i < lengths.length; i++) {
      if (distance < lengths[i]) { const q = lengths[i] ? distance / lengths[i] : 0; out.push([path[i][0] + (path[i + 1][0] - path[i][0]) * q, path[i][1] + (path[i + 1][1] - path[i][1]) * q]); break; }
      out.push(path[i + 1]); distance -= lengths[i];
    }
    return out;
  }
  const tipOf = pts => pts[pts.length - 1];
  const marker = (pen, [x, y], color, size = 4) => pen.rect(x - size / 2, y - size / 2, size, size, color);

  function labellings(cls, xs) {
    const m = xs.length, out = new Set();
    const cuts = [0, ...xs.slice(1).map((x, i) => (x + xs[i]) / 2), 1];
    const bits = test => xs.reduce((v, x, k) => (test(x) ? v | (1 << k) : v), 0);
    if (cls === 'uni') for (let v = 0; v < 1 << m; v++) out.add(v);
    else if (cls === 'thr') cuts.forEach(t => out.add(bits(x => x > t)));
    else { out.add(0); cuts.forEach(a => cuts.forEach(b => { if (a < b) out.add(bits(x => a < x && x < b)); })); }
    return [...out];
  }

  function shatteredCount(set, m) {
    const stamp = new Int32Array(1 << m);
    let id = 0, n = 0;
    for (let B = 0; B < 1 << m; B++) {
      let k = 0;
      for (let t = B; t; t &= t - 1) k++;
      if (2 ** k > set.length) continue;
      id++;
      let distinct = 0;
      for (const v of set) { const p = v & B; if (stamp[p] !== id) { stamp[p] = id; distinct++; } }
      if (distinct === 2 ** k) n++;
    }
    return n;
  }

  function splitCounts(set) {
    const has = new Set(set), y0 = new Set(), y1 = new Set();
    set.forEach(v => { const t = v >> 1; y0.add(t); if (has.has(t << 1) && has.has((t << 1) | 1)) y1.add(t); });
    return { y0: y0.size, y1: y1.size, y1set: y1 };
  }

  const choose = (m, i) => { let r = 1; for (let j = 0; j < i; j++) r = r * (m - j) / (j + 1); return Math.round(r); };
  const sauer = (m, d) => (Number.isFinite(d) ? Array.from({ length: d + 1 }, (_, i) => choose(m, i)).reduce((a, b) => a + b, 0) : null);
  const poly = (m, d) => (Number.isFinite(d) && m >= d ? (Math.E * m / d) ** d : null);

  function truthFor(round) {
    if (round === 0) return [0.55, 0.8];
    const r = rng(SEED + 7919 * round);
    for (;;) {
      const a = Number((0.2 + 0.05 * Math.floor(r() * 9)).toFixed(2));
      const n = Math.round((0.85 - (a + 0.15)) / 0.05) + 1;
      const b = Number((a + 0.15 + 0.05 * Math.floor(r() * n)).toFixed(2));
      if (a !== 0.55 || b !== 0.8) return [a, b];
    }
  }
  const overlap = (a, b, c, d) => Math.max(0, Math.min(b, d) - Math.max(a, c));
  const symdiff = (a, b, c, d) => [[Math.min(a, c), Math.max(a, c)], [Math.min(b, d), Math.max(b, d)]].filter(([u, v]) => v - u > 1e-9 && overlap(a, b, c, d) > 0)
    .concat(overlap(a, b, c, d) > 0 ? [] : [[a, b], [c, d]].filter(([u, v]) => v > u));

  function train(cls, m, [a, b], seed) {
    const r = rng(seed), trace = new Float64Array(COLS + 1), sample = [];
    const stride = Math.max(1, Math.floor(m * (0.95 * (b - a) + 0.05 * (1 - b + a)) / 260));
    let x = 0, P = 0, col = 0, junk = 0, keep = 0;
    let minP = 0, tAt = 0, best = 0, run = 0, start = 0, lo = 0, hi = 0;
    for (let i = 0; i < m; i++) {
      x = 1 - (1 - x) * Math.pow(r(), 1 / (m - i));
      while (col < COLS && x > (col + 1) / COLS) trace[++col] = P;
      const w = (x >= a && x <= b) !== (r() < CARELESS) ? 1 : -1;
      if (w > 0) { junk++; if (junk % stride === 0) sample.push(x); } else keep++;
      P += w;
      if (P < minP) { minP = P; tAt = x; }
      if (run > 0) run += w; else { run = w; start = x; }
      if (run > best) { best = run; lo = start; hi = x; }
    }
    while (col < COLS) trace[++col] = P;
    let w, mistakes, rule, segs;
    if (cls === 'int') {
      w = (b - a) + (hi - lo) - 2 * overlap(a, b, lo, hi); mistakes = (junk - best) / m; rule = [lo, hi]; segs = symdiff(a, b, lo, hi);
    } else if (cls === 'thr') {
      w = (b - a) + (1 - tAt) - 2 * overlap(a, b, tAt, 1); mistakes = (keep + minP) / m; rule = [tAt, 1]; segs = symdiff(a, b, tAt, 1);
    } else {
      w = b - a; mistakes = 0; rule = null; segs = [[a, b]];
    }
    return { trace, sample, junk, w, mistakes, rule, segs, risk: 0.05 + 0.9 * w };
  }

  function mount(host, mode) {
    host.replaceChildren(document.getElementById('growth-lab').content.cloneNode(true));
    const uid = `${host.id}-`, $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    const explore = mode === 'explore';
    const show = K.hold(host);
    const even = m => Array.from({ length: m }, (_, i) => Number(((i + 0.5) / m).toFixed(2)));

    const st = explore
      ? { predicted: false, touched: false, ceil: false, cls: 'int', m: M_MAX, xs: even(M_MAX), split: false, grow: M_MAX, leaf: 0, readT: 0, hold: 0, pinned: null, drag: -1 }
      : { predicted: false, cls: 'uni', p: P0, round: 0, truth: truthFor(0), run: null, shown: 1, busy: false, solved: false, first: null, tries: [] };
    let tree = null;
    const code = K.code($('code'), explore ? 'm = {m}\nH = "{h}"' : 'm = {m}\ndelta = {delta}\nH = "{h}"');

    const sorted = () => st.xs.slice().sort((u, v) => u - v);

    function build() {
      const xs = sorted(), m = xs.length, set = labellings(st.cls, xs);
      const leaves = set.slice().sort((u, v) => { for (let k = 0; k < m; k++) { const p = (u >> k) & 1, q = (v >> k) & 1; if (p !== q) return q - p; } return 0; });
      const sc = splitCounts(set);
      tree = { m, set, leaves, sc, shattered: null, y1leaf: leaves.map(v => sc.y1set.has(v >> 1)) };
      st.leaf = Math.min(st.leaf, leaves.length - 1);
    }
    const shattered = () => { if (tree.shattered === null) tree.shattered = shatteredCount(tree.set, tree.m); return tree.shattered; };

    function geom(s) {
      const phone = s.w < 560, left = phone ? 14 : 24, right = s.w - (phone ? 14 : 24);
      const T0 = 92, TH = phone ? 230 : 200, B0 = T0 + TH + 18;
      return { phone, left, right, axL: left + 16, axR: right - 16, T0, TH, B0, rowH: 22, labW: phone ? 96 : 118 };
    }

    function layout(g) {
      const { m, leaves } = tree, n = leaves.length;
      const X = k => g.left + 6 + k * (g.right - g.left - 12) / m;
      const top = g.T0 + 26, bot = g.T0 + g.TH - 6;
      const gap = n > 1 ? Math.min(26, (bot - top) / (n - 1)) : 0;
      const y0 = (top + bot) / 2 - gap * (n - 1) / 2;
      const Y = i => y0 + gap * i;
      const levels = [[{ lo: 0, hi: n - 1, y: (Y(0) + Y(n - 1)) / 2 }]];
      for (let k = 1; k <= m; k++) {
        const mask = (1 << k) - 1, row = [];
        let i = 0;
        while (i < n) {
          let j = i;
          while (j + 1 < n && (leaves[j + 1] & mask) === (leaves[i] & mask)) j++;
          const parent = levels[k - 1].find(p => p.lo <= i && i <= p.hi);
          const x0 = X(k - 1), x1 = X(k), knee = x0 + 0.3 * (x1 - x0), y = (Y(i) + Y(j)) / 2;
          let flag = true;
          for (let t = i; t <= j && flag; t++) flag = tree.y1leaf[t];
          row.push({ lo: i, hi: j, y, path: [[x0, parent.y], [knee, parent.y], [knee, y], [x1, y]], flag });
          i = j + 1;
        }
        levels.push(row);
      }
      return { X, Y, levels, gap };
    }

    function readPath(L) {
      const pts = [];
      for (let k = 1; k <= tree.m; k++) {
        const node = L.levels[k].find(p => p.lo <= st.leaf && st.leaf <= p.hi);
        node.path.forEach((q, i) => { if (k === 1 || i > 0) pts.push(q); });
      }
      return pts;
    }

    function drawExplore(s) {
      const { pen, c } = s, g = geom(s), xs = sorted(), m = xs.length;
      const AX = v => g.axL + (g.axR - g.axL) * v;
      pen.text(g.phone ? 'scores: drag a point' : 'scores on the line: drag a point, only the order matters', g.left, 16, { align: 'left', color: c.ink, size: 13, font: 'ui', weight: 600 });
      pen.line([[AX(0), 52], [AX(1), 52]], c.soft, 1);
      pen.text('0', g.left, 56, { align: 'left', color: c.soft, size: 12 });
      pen.text('1', g.right, 56, { align: 'right', color: c.soft, size: 12 });
      const L = st.predicted ? layout(g) : null;
      const read = st.predicted && !st.split && st.grow >= m ? tree.leaves[st.leaf] : null;
      xs.forEach((x, k) => {
        pen.text(String(k + 1), AX(x), 36, { color: c.soft, size: 12 });
        pen.dot(AX(x), 52, g.phone ? 8 : 7, c.input);
        if (read !== null) {
          const on = (read >> k) & 1;
          if (on) pen.rect(AX(x) - 5, 66, 10, 10, c.accent);
          else { s.ctx.strokeStyle = c.accent; s.ctx.lineWidth = 1.5; s.ctx.strokeRect(AX(x) - 4.5, 66.5, 9, 9); }
        }
      });
      if (!st.predicted) {
        pen.text('the tree and its counts stay hidden until you predict', (g.left + g.right) / 2, g.T0 + g.TH / 2, { color: c.soft, size: 13, font: 'ui' });
        return;
      }
      for (let k = 1; k <= m; k++) pen.text(String(k), (L.X(k - 1) + L.X(k)) / 2, g.T0 + 12, { color: c.soft, size: 12 });
      const n = tree.leaves.length, dense = n > 160, alpha = dense ? 0.45 : 0.9;
      for (let k = 1; k <= m; k++) {
        const prog = clamp(st.grow - (k - 1));
        if (prog <= 0) break;
        L.levels[k].forEach(node => {
          const pts = prog < 1 ? prefix(node.path, prog) : node.path;
          pen.line(pts, st.split && k > 1 && node.flag ? c.accent : c.ink, st.split && k > 1 && node.flag ? 1.5 : 1, [], alpha);
          if (prog < 1 && L.levels[k].length <= 64) marker(pen, tipOf(pts), c.ink, 4);
        });
      }
      marker(pen, [L.X(0), L.levels[0][0].y], c.ink, 5);
      if (st.grow >= m && !dense) tree.leaves.forEach((_, i) => { s.ctx.strokeStyle = st.split && tree.y1leaf[i] ? c.accent : c.soft; s.ctx.lineWidth = 1; s.ctx.strokeRect(L.X(m) + 2, L.Y(i) - 2, 4, 4); });
      if (st.split && m >= 1) {
        const [hiNode, loNode] = [L.levels[1].find(p => (tree.leaves[p.lo] & 1) === 1), L.levels[1].find(p => (tree.leaves[p.lo] & 1) === 0)];
        if (hiNode) pen.text('c₁ junk', L.X(0) + 4, Math.min(hiNode.y, L.levels[0][0].y) - 6, { align: 'left', color: c.soft, size: 12 });
        if (loNode) pen.text('c₁ keep', L.X(0) + 4, Math.max(loNode.y, L.levels[0][0].y) + 16, { align: 'left', color: c.soft, size: 12 });
      }
      if (read !== null) {
        const pts = readPath(L);
        pen.line(pts, c.accent, 2.5);
        marker(pen, tipOf(pts), c.accent, 7);
        if (!K.reduced.matches && st.readT < 1) marker(pen, tipOf(prefix(pts, st.readT)), c.accent, 6);
      }
      drawBars(s, g);
    }

    function drawBars(s, g) {
      const { pen, c, ctx } = s, m = tree.m, d = VC[st.cls];
      const bl = g.left + g.labW, br = g.right - (g.phone ? 64 : 84), LX = v => bl + (br - bl) * Math.log10(Math.max(v, 1)) / 4;
      const rows = [
        ['labellings', tree.leaves.length, 'fill'],
        ...(st.ceil ? [['Sauer’s sum', sauer(m, d), []], [g.phone ? '(em/d)ᵈ' : 'bound (em/d)ᵈ', poly(m, d), [5, 3]]] : []),
        ['2ᵐ', 2 ** m, [1, 3]],
      ];
      rows.forEach(([label, v, style], i) => {
        const y = g.B0 + i * g.rowH;
        pen.text(label, g.left, y + 12, { align: 'left', color: c.ink, size: 12, font: 'ui', weight: i ? 400 : 600 });
        if (v === null) {
          pen.text(!Number.isFinite(d) ? 'no bound: d = ∞' : `needs m ≥ ${d}`, bl, y + 12, { align: 'left', color: c.soft, size: 12 });
          return;
        }
        const x1 = Math.max(LX(v), bl + 2);
        if (style === 'fill') pen.rect(bl, y + 2, x1 - bl, 12, c.ink);
        else { ctx.setLineDash(style); ctx.strokeStyle = c.soft; ctx.lineWidth = 1.5; ctx.strokeRect(bl + 0.75, y + 2.75, x1 - bl - 1.5, 10.5); ctx.setLineDash([]); }
        pen.text(Number.isInteger(v) ? num(v) : v.toFixed(1), x1 + 6, y + 12, { align: 'left', color: i ? c.soft : c.ink, size: 12, weight: i ? 400 : 500 });
      });
      if (st.pinned) {
        const x = LX(st.pinned.count);
        pen.line([[x, g.B0 - 2], [x, g.B0 + 18]], c.input, 2, [3, 3]);
      }
      const ay = g.B0 + rows.length * g.rowH + 2;
      pen.line([[bl, ay], [br, ay]], c.rule, 1);
      [1, 10, 100, 1000, 10000].forEach((v, i) => {
        pen.line([[LX(v), ay], [LX(v), ay + 4]], c.soft, 1);
        if (!g.phone || i % 2 === 0) pen.text(num(v), LX(v), ay + 17, { align: i === 0 ? 'left' : i === 4 ? 'right' : 'center', color: c.soft, size: 12 });
      });
    }

    function drawFix(s) {
      const { pen, c, ctx } = s, phone = s.w < 560, left = phone ? 12 : 20, right = s.w - (phone ? 12 : 20);
      const cs = CASES[st.round % CASES.length], run = st.run, done = run && !st.busy;
      const lg0 = -2, lg1 = Math.log10(30), GX = v => left + (right - left) * (clamp(Math.log10(v), lg0, lg1) - lg0) / (lg1 - lg0);
      pen.text(phone ? 'the theorem’s bound (log scale)' : 'the theorem’s bound at m clicks, log scale', left, 16, { align: 'left', color: c.ink, size: 13, font: 'ui', weight: 600 });
      pen.line([[left, 62], [right, 62]], c.soft, 1);
      [0.01, 0.1, 1, 10].forEach((v, i) => {
        pen.line([[GX(v), 62], [GX(v), 67]], c.soft, 1);
        pen.text(String(v), GX(v), 82, { align: i === 0 ? 'left' : 'center', color: c.soft, size: 12 });
      });
      pen.line([[GX(EPS / 2), 30], [GX(EPS / 2), 68]], c.soft, 1.5, [4, 3]);
      pen.text('ε/2 = 0.05', phone ? GX(EPS / 2) + 5 : GX(EPS / 2) - 5, 34, { align: phone ? 'left' : 'right', color: c.soft, size: 12 });
      st.tries.forEach(t => { if (!run || t !== run.id) pen.line([[GX(t.b), 52], [GX(t.b), 62]], c.soft, 1.5, [], 0.7); });
      if (run && !st.busy) {
        const x = GX(run.b), col = st.solved ? c.ok : run.cert ? c.ink : c.accent;
        ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - 6, 46); ctx.lineTo(x + 6, 46); ctx.lineTo(x, 58); ctx.closePath(); ctx.fill();
        const flip = x > right - 70;
        pen.text(fb(run.b), flip ? x - 9 : x + 9, 50, { align: flip ? 'right' : 'left', color: col === c.accent ? c.accentInk : col, size: 12, weight: 500 });
      }
      const X = v => left + (right - left) * v, top = 104;
      pen.text(phone ? 'clicks sorted by score' : 'the click log sorted by score, scanned left to right', left, top + 8, { align: 'left', color: c.ink, size: 13, font: 'ui', weight: 600 });
      const mid = top + 52, half = 30, axis = top + 98;
      pen.line([[X(0), axis], [X(1), axis]], c.soft, 1);
      [0, 0.25, 0.5, 0.75, 1].forEach((v, i) => {
        pen.line([[X(v), axis], [X(v), axis + 4]], c.soft, 1);
        pen.text(String(v), X(v), axis + 40, { align: i === 0 ? 'left' : i === 4 ? 'right' : 'center', color: c.soft, size: 12 });
      });
      if (!run) {
        pen.text(st.predicted ? 'no clicks collected yet' : 'hidden until you predict', (left + right) / 2, mid + 4, { color: c.soft, size: 13, font: 'ui' });
        return;
      }
      if (st.busy) { pen.text(`collecting ${num(run.m)} clicks…`, (left + right) / 2, mid + 4, { color: c.soft, size: 13, font: 'ui' }); return; }
      const tr = run.trace, peak = Math.max(1, ...Array.from(tr, Math.abs));
      pen.line([[X(0), mid], [X(1), mid]], c.rule, 1, [1, 3]);
      const pts = Array.from(tr, (v, i) => [X(i / COLS), mid - half * v / peak]);
      const drawn = st.shown < 1 ? prefix(pts, st.shown) : pts;
      pen.line(drawn, c.soft, 1.5);
      if (st.shown < 1) marker(pen, tipOf(drawn), c.accent, 6);
      if (st.shown < 1) return;
      const [a, b] = run.truth, ry = axis + 6;
      if (run.cls === 'uni') run.sample.forEach(x => pen.line([[X(x), ry], [X(x), ry + 9]], c.ink, 1));
      else pen.rect(X(run.rule[0]), ry, Math.max(2, X(run.rule[1]) - X(run.rule[0])), 9, c.ink);
      ctx.setLineDash([4, 3]); ctx.strokeStyle = st.solved ? c.ok : c.soft; ctx.lineWidth = 1.5;
      ctx.strokeRect(X(a), ry - 3.5, X(b) - X(a), 16); ctx.setLineDash([]);
      run.segs.forEach(([u, v]) => pen.rect(X(u), ry + 15, Math.max(2, X(v) - X(u)), 5, c.accent));
    }

    const stage = K.stage($('stage'), s => (explore ? drawExplore(s) : drawFix(s)), {
      height: w => (explore ? 92 + (w < 560 ? 230 : 200) + 18 + (st.ceil ? 4 : 2) * 22 + 24 : (w < 560 ? 252 : 246)),
    });

    const loop = K.loop(host, dt => {
      if (explore) {
        if (st.grow < tree.m) { st.grow = Math.min(tree.m, st.grow + dt * 6); stage.redraw(); if (st.grow >= tree.m) render(); return; }
        if (st.split) return;
        if (st.hold > 0) { st.hold -= dt; return; }
        st.readT += dt / 1.6;
        if (st.readT >= 1.6) { st.readT = 0; st.leaf = (st.leaf + 1) % tree.leaves.length; render(); return; }
        stage.redraw();
      } else {
        st.shown = Math.min(1, st.shown + dt / 1.2);
        stage.redraw();
        if (st.shown >= 1) { loop.stop(); render(); }
      }
    });

    function regrow() {
      build();
      st.leaf = 0; st.readT = 0;
      st.grow = K.reduced.matches ? tree.m : 0;
      if (st.predicted) loop.start();
    }

    function exploreWhy() {
      const m = tree.m, d = VC[st.cls], n = tree.leaves.length, full = 2 ** m, c = text => (st.ceil ? text : '');
      if (st.cls === 'uni') return `Unions of intervals shatter every set: each point can have its own band, so the tree stays full and all 2^{${m}} = ${num(full)} labellings appear.${c(' No d bounds this class, so Sauer’s lemma has nothing to say.')}`;
      if (m <= d) return `m = ${m} is at most the VC dimension d = ${d}: the class shatters these points, so the tree is full, ${num(n)} = 2^{${m}} labellings.`;
      if (st.cls === 'thr') return `Past the first split the tree stays one branch wide: only the branch that is still all keep can split, because once a point is junk every point to its right is junk too. That makes ${n} = m + 1 labellings, against 2^{${m}} = ${num(full)}.${c(' And m + 1 is exactly Sauer’s sum for d = 1.')}`;
      if (m === 3) return `Here intervals stop matching 2^{m}: 7 of the 8 labellings. The missing one is junk, keep, junk: one interval can’t skip the middle point.${c(' Sauer’s sum is 1 + 3 + 3 = 7.')}`;
      return `${n} labellings, against 2^{${m}} = ${num(full)}.${c(` Sauer’s sum is 1 + ${m} + ${choose(m, 2)} = ${n}, so intervals hit the ceiling exactly.`)} Drag the points around: only their order matters, so on distinct points the count stays put.`;
    }

    function exploreRender() {
      $('m').value = st.m; $('m-out').textContent = String(st.m);
      host.querySelectorAll('[data-cls]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.cls === st.cls)); b.disabled = !st.predicted; });
      ['m', 'split', 'pin', 'next'].forEach(k => { $(k).disabled = !st.predicted; });
      $('split').setAttribute('aria-pressed', String(st.split));
      $('next').disabled = !st.predicted || st.split;
      $('ceil').hidden = !(st.predicted && st.touched);
      $('ceil').setAttribute('aria-pressed', String(st.ceil));
      $('split').hidden = !st.ceil;
      $('pin').hidden = !st.touched;
      code({ m: tree.m, h: NAME[st.cls] });
      const m = tree.m, d = VC[st.cls], n = tree.leaves.length, sa = sauer(m, d), po = poly(m, d);
      const shown = st.predicted;
      const parts = [line(`${NAME[st.cls]} · m = ${m} · labellings ${shown ? num(n) : '?'}`)];
      if (shown) {
        parts.push(line(st.ceil ? `Sauer’s sum ${sa === null ? 'none (d = ∞)' : num(sa)} · (em/d)^{d} ${po === null ? (Number.isFinite(d) ? `needs m ≥ ${d}` : 'none') : po.toFixed(1)} · 2^{m} ${num(2 ** m)}` : `all labellings on paper: 2^{m} = ${num(2 ** m)}`));
        if (st.split) parts.push(line(`|Y_{0}| = ${num(tree.sc.y0)} · |Y_{1}| = ${num(tree.sc.y1)} · sum ${num(tree.sc.y0 + tree.sc.y1)} · shattered subsets ${num(shattered())}`));
        else if (st.grow >= m) {
          const v = tree.leaves[st.leaf];
          parts.push(line(`reading labelling ${st.leaf + 1} of ${num(n)}: (${Array.from({ length: m }, (_, k) => (v >> k) & 1).join(', ')}), 1 for junk`));
        }
      }
      $('result').replaceChildren(...parts);
      let why;
      if (!st.predicted) why = 'Answer the question above to unlock the lab.';
      else if (st.grow < m) why = `Growing the tree one point at a time: ${Math.floor(st.grow)} of ${m} levels.`;
      else if (st.split) why = `c_{1} is the leftmost point, and what follows it on a path is the tail. The highlighted tails come with both junk and keep on c_{1}: that pile is Y_{1}. All the different tails make Y_{0}. So ${num(tree.sc.y0)} + ${num(tree.sc.y1)} = ${num(n)} labellings. The class shatters ${num(shattered())} subsets of these points, so ${num(n)} ≤ ${num(shattered())}${n === shattered() ? ', with equality here' : ''}.`;
      else why = exploreWhy();
      rich($('why'), why);
      $('key-pin').hidden = !st.pinned;
      $('compare').hidden = !st.pinned || !st.predicted;
      if (st.pinned) {
        const P = st.pinned, same = P.cls === st.cls && P.m === m;
        rich($('compare'), same ? `Pinned: ${NAME[P.cls]}, ${P.m} points, ${num(P.count)} labellings. Change the class or m to compare.`
          : `Pinned: ${NAME[P.cls]}, ${P.m} points, ${num(P.count)} labellings. Now: ${NAME[st.cls]}, ${m} points, ${num(n)} labellings.`);
      }
      $('stage').setAttribute('aria-label', shown
        ? `Tree of the labellings of ${m} points by ${NAME[st.cls]}: ${num(n)} leaves. ${st.ceil ? `Sauer’s sum ${sa === null ? 'does not apply' : num(sa)}, ` : ''}2 to the ${m} is ${num(2 ** m)}.`
        : `${m} points on the score line; the tree is hidden until you predict.`);
    }

    function fixWhy() {
      const cs = CASES[st.round % CASES.length], run = st.run;
      if (!st.predicted) return 'Answer the question above to unlock the controls.';
      if (!run) return 'Choose a class and a number of clicks, then press “Ask the reviewer”.';
      if (st.busy || st.shown < 1) return 'The reviewer computes the bound, then ERM scans the clicks.';
      const risk = `${pc1(run.risk)} of fresh messages`;
      if (run.cls === 'uni') return `This ERM makes zero training mistakes and is wrong on ${risk}. Other unions could do better, but a certificate has to cover whichever one ERM hands you, and at δ = ${cs.delta} the theorem’s ceiling never drops below ${floorU(cs.delta).toFixed(2)}, however many clicks you buy.`;
      if (run.cls === 'thr') {
        const best = 0.05 + 0.9 * Math.min(1 - run.truth[1], run.truth[1] - run.truth[0]);
        const same = run.risk - best < 5e-5;
        return `${same ? `Wrong on ${risk}, and no threshold does better` : `Wrong on ${risk}. The best threshold there is would be wrong on ${pc1(best)}`}: the junk is a band, and one cut-off can’t draw it.${run.cert ? ' Certified, but only to land within 10 points of that best threshold.' : ''}`;
      }
      if (!run.cert) return `This run’s true risk is ${f4(run.risk)}. Possibly fine, but not certified: at ${num(run.m)} clicks the bound is ${fb(run.b)}, above 0.05.`;
      if (run.m > WEEK) return `Certified: the bound is ${fb(run.b)}, under 0.05. But ${num(run.m)} clicks take ${days(run.m)} days, and the log fills at 5,000,000 a week.`;
      if (!st.solved) return `Certified: the bound is ${fb(run.b)}, under 0.05. But the launch waits ${days(run.m)} days for these clicks, and the reviewer signs only within 10% of the fewest clicks the proof stands behind.`;
      return `Signed. At ${num(run.m)} clicks the bound is ${fb(run.b)}, under 0.05, so with probability at least ${Math.round((1 - cs.delta) * 100)}% every interval’s training score is within 0.05 of its true risk, and ERM lands within 0.1 of the best interval.`;
    }

    let counting = 0;
    function countDown(el, from, to, id) {
      if (el.dataset.run === String(id)) return;
      el.dataset.run = String(id);
      cancelAnimationFrame(counting);
      if (K.reduced.matches) { el.textContent = f4(to); return; }
      const t0 = performance.now(), span = 900;
      const step = now => {
        const u = Math.min(1, (now - t0) / span), e = 1 - (1 - u) ** 3;
        el.textContent = f4(from + (to - from) * e);
        if (u < 1) counting = requestAnimationFrame(step);
      };
      counting = requestAnimationFrame(step);
    }

    function fixRender() {
      const cs = CASES[st.round % CASES.length], run = st.run, done = run && !st.busy && st.shown >= 1, m = clicksAt(st.p);
      host.querySelectorAll('[data-cls]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.cls === st.cls)); b.disabled = !st.predicted || st.busy; });
      $('clicks').value = st.p; $('clicks').disabled = !st.predicted || st.busy; $('train').disabled = !st.predicted || st.busy;
      $('clicks-out').textContent = `${num(m)} · ${days(m)} days`;
      code({ m: num(m).replaceAll(',', '_'), delta: cs.delta, h: NAME[st.cls] });
      $('task-text').textContent = cs.text;
      const parts = [line(`${NAME[st.cls]} · VC dimension ${VCT[st.cls]} · ${TAU[st.cls]}`)];
      if (run && !st.busy) {
        const certLine = document.createElement('div');
        certLine.append(`m = ${num(run.m)} · δ = ${cs.delta} · bound `);
        const v = document.createElement('span'); v.className = st.solved ? 'ok' : run.cert ? '' : 'changed'; v.textContent = fb(run.b);
        certLine.append(v, ` · ${run.cert ? 'certified' : 'not certified'} (needs ≤ 0.05)`);
        parts.push(certLine);
      } else parts.push(line(st.busy && run ? `collecting ${num(run.m)} clicks…` : 'not asked yet'));
      if (done) {
        const rule = run.cls === 'int' ? `[${f4(run.rule[0])}, ${f4(run.rule[1])}]` : run.cls === 'thr' ? `junk above ${f4(run.rule[0])}` : `a band around each of ${num(run.junk)} junk clicks`;
        parts.push(line(`ERM: ${rule} · training mistakes ${pc1(run.mistakes)} · w = ${f4(run.w)} · true risk ${f4(run.risk)}`));
      }
      $('result').replaceChildren(...parts);
      rich($('why'), fixWhy());
      const won = done && st.solved;
      $('win').hidden = !won;
      $('another').hidden = !won;
      if (won) {
        $('win-promise').replaceChildren(`With probability at least ${Math.round((1 - cs.delta) * 100)}%, the filter’s true risk is at most `);
        const b = document.createElement('b'); b.textContent = '0.15';
        $('win-promise').append(b, ' (the best interval, 0.05, plus ε = 0.1).');
        const mm = document.createElement('b'); mm.textContent = num(run.m);
        $('win-clicks').replaceChildren('Signed for ', mm, ` clicks, ${days(run.m)} days of the log; the fewest the proof stands behind at δ = ${cs.delta} is ${num(run.need)}.`);
        $('win-first-wrap').hidden = st.first.id === run.id;
        $('win-first').textContent = `${f4(st.first.risk)} (${NAME[st.first.cls]}, ${num(st.first.m)} clicks)`;
        countDown($('win-now'), st.first.risk, run.risk, run.id);
        document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' }));
      }
      $('stage').setAttribute('aria-label', run && !st.busy
        ? `Bound ${fb(run.b)} against the target 0.05; ${done ? `ERM over ${NAME[run.cls]} on ${num(run.m)} clicks has true risk ${f4(run.risk)}.` : 'scanning the clicks.'}`
        : 'No clicks collected yet.');
    }

    let runs = 0;
    function ask() {
      const cs = CASES[st.round % CASES.length], m = clicksAt(st.p), cls = st.cls;
      st.busy = true; st.solved = false;
      st.run = { m, cls, id: ++runs };
      render();
      setTimeout(() => {
        const t = train(cls, m, st.truth, SEED + 104729 * runs);
        const b = bound(cls, m, cs.delta), need = certified(cls, cs.delta), cert = b <= EPS / 2;
        Object.assign(st.run, t, { b, cert, need, truth: st.truth.slice() });
        st.tries.push(st.run);
        st.solved = cls === 'int' && cert && m <= WEEK && m <= need * SLACK;
        if (!st.first) st.first = { m, cls, risk: t.risk, id: st.run.id };
        st.busy = false;
        st.shown = K.reduced.matches ? 1 : 0;
        if (!K.reduced.matches) loop.start();
        render();
        if (!st.solved) return;
        $('another').focus({ preventScroll: true });
      }, 30);
    }

    function render() {
      if (explore) exploreRender(); else fixRender();
      stage.resize();
    }

    if (explore) {
      build();
      ['task', 'fix-controls', 'another', 'win', 'key2'].forEach(k => { $(k).hidden = true; });
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      K.ask(q, {
        question: 'Predict first. Intervals on 20 scores: how many distinct labellings?',
        options: [['40', '40'], ['211', '211'], ['400', '400'], ['1048576', '1,048,576']], right: '211',
        hints: {
          40: '40 would be two labellings per point. Count by the junk block instead: chosen by its two ends, or a single point, or no junk at all.',
          400: '400 is 20 × 20, every ordered pair of ends. Swapping the two ends gives the same block, and a block can also be a single point or empty.',
          1048576: '1,048,576 is 2²⁰, every labelling of 20 points. Can one interval label three scores junk, keep, junk?',
        },
        explain: '211 = 190 + 20 + 1: a junk block chosen by its two ends, a single point, or no junk at all, against 2²⁰ = 1,048,576. The lab holds at most 12 points; watch the tree grow one point per level.',
        onSolved: () => { st.predicted = true; show('open'); regrow(); render(); },
        focusAfter: () => host.querySelector('[data-cls="int"]'),
      });
      host.querySelectorAll('[data-cls]').forEach(b => b.addEventListener('click', () => { st.cls = b.dataset.cls; st.touched = true; regrow(); render(); }));
      $('m').addEventListener('input', () => { st.m = Number($('m').value); st.xs = even(st.m); st.touched = true; regrow(); render(); });
      $('ceil').addEventListener('click', () => { st.ceil = !st.ceil; if (!st.ceil) st.split = false; render(); });
      $('split').addEventListener('click', () => { st.split = !st.split; render(); });
      $('next').addEventListener('click', () => { st.grow = tree.m; st.leaf = (st.leaf + 1) % tree.leaves.length; st.readT = 1.6; st.hold = 4; render(); });
      $('pin').addEventListener('click', () => { st.pinned = { cls: st.cls, m: tree.m, count: tree.leaves.length }; render(); });
      $('reset').addEventListener('click', () => {
        Object.assign(st, { touched: false, ceil: false, cls: 'int', m: M_MAX, xs: even(M_MAX), split: false, pinned: null });
        regrow(); render(); $('reset').focus();
      });
      const canvas = $('stage');
      const at = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
      canvas.addEventListener('pointerdown', e => {
        if (!st.predicted) return;
        const [x, y] = at(e), g = geom(stage), AX = v => g.axL + (g.axR - g.axL) * v;
        if (y < 76) {
          let best = -1, bd = 18;
          st.xs.forEach((v, i) => { const dd = Math.abs(AX(v) - x); if (dd < bd) { bd = dd; best = i; } });
          if (best < 0) return;
          st.drag = best; canvas.setPointerCapture(e.pointerId); e.preventDefault();
          return;
        }
        if (y > g.T0 + 20 && y < g.T0 + g.TH && !st.split) {
          const L = layout(g), n = tree.leaves.length;
          st.leaf = clamp(L.gap ? Math.round((y - L.Y(0)) / L.gap) : 0, 0, n - 1);
          st.grow = tree.m; st.readT = 1.6; st.hold = 4; render();
        }
      });
      canvas.addEventListener('pointermove', e => {
        if (st.drag < 0) return;
        const [x] = at(e), g = geom(stage);
        let v = clamp(Math.round(100 * (x - g.axL) / (g.axR - g.axL)) / 100, 0.02, 0.98);
        const taken = u => st.xs.some((w, i) => i !== st.drag && Math.abs(w - u) < 0.005);
        const dir = v >= st.xs[st.drag] ? -1 : 1;
        while (taken(v)) v = Number((v + 0.01 * dir).toFixed(2));
        if (v < 0.02 || v > 0.98) return;
        st.xs[st.drag] = v;
        build(); render();
      });
      const end = () => { st.drag = -1; };
      canvas.addEventListener('pointerup', end);
      canvas.addEventListener('pointercancel', end);
    } else {
      ['explore-controls', 'pin', 'next', 'key1'].forEach(k => { $(k).hidden = true; });
      ['task', 'fix-controls', 'key2'].forEach(k => { $(k).hidden = false; });
      $('reset').classList.add('quiet');
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      K.ask(q, {
        question: 'One prediction before you start. You pick intervals and the first 1,000,000 clicks, about a day and a half of the log. What does the reviewer’s certificate say?',
        options: [['cert', 'Certified: within 10 points of the best interval'], ['half', 'Not certified: the bound is about 0.10, twice the 0.05 needed'], ['inf', 'Not certified: intervals have infinite VC dimension'], ['conf', 'Certified, but only at 75% confidence']], right: 'half',
        hints: {
          cert: 'Certified means the theorem’s bound is at most ε/2 = 0.05. Its top is 4 + 2√(log τ(2m)) and its bottom δ√(2m), with δ = 0.1. Estimate both at a million clicks.',
          inf: 'Intervals shatter two points but never three, so their VC dimension is 2. Which class here has an infinite one?',
          conf: 'The confidence is not yours to trade: the reviewer fixed δ = 0.1. The certificate either holds at 90% or it does not.',
        },
        explain: 'At a million clicks the bound is 0.1035, about twice the 0.05 the reviewer needs, so it is not certified, even though the run itself may be fine. The bound shrinks slowly, like √(log m / m).',
        onSolved: () => { st.predicted = true; show('open'); render(); },
        focusAfter: () => host.querySelector('[data-cls="int"]'),
      });
      host.querySelectorAll('[data-cls]').forEach(b => b.addEventListener('click', () => { st.cls = b.dataset.cls; st.run = null; st.solved = false; render(); }));
      $('clicks').addEventListener('input', () => { st.p = Number($('clicks').value); st.run = null; st.solved = false; render(); });
      $('train').addEventListener('click', ask);
      const fresh = () => Object.assign(st, { cls: 'uni', p: P0, run: null, solved: false, first: null, tries: [] });
      $('another').addEventListener('click', () => {
        st.round++; st.truth = truthFor(st.round); fresh();
        render(); $('train').focus();
      });
      $('reset').addEventListener('click', () => { fresh(); render(); $('reset').focus(); });
    }
    render();
    if (explore) loop.start();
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
