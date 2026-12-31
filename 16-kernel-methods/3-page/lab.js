/* Lift animation adapted from the iwrzwr visual archive, Folding Topology (Calibration Desk). MIT License, Copyright (c) 2026 Kagan Yaldizkaya. */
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
  const len = v => (v < 1000 ? v.toFixed(3) : sci(v));
  const list = names => (names.length < 2 ? names[0] || '' : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`);
  const XS = Array.from({ length: 24 }, (_, i) => i - 12);
  const YX = x => (Math.abs(x) > 6 ? 1 : -1);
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
    { id: 'g05', label: 'Gaussian σ = 0.5' }, { id: 'g15', label: 'Gaussian σ = 1.5' }, { id: 'g4', label: 'Gaussian σ = 4' }, { id: 'g32', label: 'Gaussian σ = 32' },
  ].map(k => ({ ...k, ...DATA.act2[k.id] }));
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

  const parts = root => {
    const host = document.getElementById(root);
    const $ = k => host.querySelector(`[data-k="${k}"]`);
    return { host, $ };
  };
  const kernelButtons = (box, list, pick) => {
    const buttons = list.map(k => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = k.label; b.dataset.id = k.id; b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', () => pick(k.id));
      return b;
    });
    box.append(...buttons);
    return buttons;
  };
  const signed = x => (x < 0 ? `${MINUS}${-x}` : String(x));

  function mountLine() {
    const { host, $ } = parts('lab-line');
    let told = false;
    const START = { lifted: false, side: 1, t: 0, b: 20, anim: null };
    const st = { ...START };
    const codeT = K.code($('code'), 'label = +1 if x {op} {t} else -1');
    const codeB = () => K.code($('code'), ['height = x * x', 'label = +1 if height - {b} > 0 else -1']);
    const wrongOf = (lifted, side, t, b) => XS.filter(x => (lifted ? (x * x - b > 0 ? 1 : -1) : (side > 0 ? (x > t ? 1 : -1) : (x < t ? 1 : -1))) !== YX(x));
    const hMap = (P, h) => (h <= 60 ? P.bottom - (h / 60) * 0.7 * P.span : P.bottom - 0.76 * P.span - ((h - 60) / 84) * 0.24 * P.span);

    function draw(s) {
      const { pen, c, w, h } = s, fig = size('--text-fig');
      const P = { left: 44, right: w - 18, top: 22, bottom: h - 40 };
      P.span = P.bottom - P.top;
      const X = x => P.left + (x + 12.8) / 24.6 * (P.right - P.left);
      const lift = st.anim ? st.anim.u : (st.lifted ? 1 : 0);
      const progress = x => ease(clamp(lift * 1.6 - Math.abs(x) / 12 * 0.6));
      const moving = st.anim && st.anim.u < 1;
      const baseY = P.bottom - 14;
      pen.line([[P.left, P.bottom], [P.right, P.bottom]], c.rule, 1);
      [-12, -6, 0, 6, 11].forEach(v => { pen.line([[X(v), P.bottom], [X(v), P.bottom + 4]], c.soft, 1); label(s, signed(v), X(v), P.bottom + 18, { color: c.soft, size: fig }); });
      label(s, 'hours from noon →', P.right, P.bottom + 34, { color: c.soft, size: fig, align: 'right' });
      if (lift > 0) {
        pen.line([[P.left, P.top], [P.left, P.bottom]], c.rule, 1);
        [[0, '0'], [36, '36'], [49, '49'], [144, '144']].forEach(([v, t]) => label(s, t, P.left - 6, hMap(P, v) + 4, { color: c.soft, size: fig, align: 'right', min: 2 }));
        const yb = (hMap(P, 60) + hMap(P, 61)) / 2;
        pen.line([[P.left - 5, yb + 3], [P.left + 5, yb - 1]], c.soft, 1.5);
        pen.line([[P.left - 5, yb + 7], [P.left + 5, yb + 3]], c.soft, 1.5);
        label(s, 'height x²', P.left + 8, P.top - 6, { color: c.soft, size: fig, align: 'left' });
      }
      const wrong = new Set(moving ? [] : wrongOf(st.lifted, st.side, st.t, st.b));
      if (!moving) {
        if (st.lifted) {
          const y = hMap(P, st.b);
          pen.line([[P.left, y], [P.right, y]], c.input, 2.5);
          label(s, `b = ${st.b}`, P.right, y - 8, { color: c.input, size: fig, align: 'right', weight: 600 });
        } else {
          const x = X(st.t), tip = x + st.side * 30, top = baseY - 54;
          pen.line([[x, top], [x, baseY + 16]], c.input, 2.5);
          pen.line([[x, top + 8], [tip, top + 8]], c.input, 2);
          pen.line([[tip - st.side * 6, top + 3], [tip, top + 8], [tip - st.side * 6, top + 13]], c.input, 2);
          label(s, '+1 side', tip + st.side * 6, top + 12, { color: c.input, size: fig, align: st.side > 0 ? 'left' : 'right', weight: 600 });
        }
      }
      XS.forEach(x => {
        const px = X(x), py = baseY + (hMap(P, x * x) - baseY) * progress(x);
        point(s, px, py, YX(x) > 0, c.ink, 4.5);
        if (wrong.has(x)) pen.ring(px, py, 8, c.accent, 2);
      });
    }

    const canvas = $('line');
    const stage = K.stage(canvas, draw, { height: w => (st.lifted ? (w < 560 ? 300 : 270) : 130) });
    const loop = K.loop(host, dt => {
      if (!st.anim) { loop.stop(); return; }
      st.anim.u = clamp(st.anim.u + dt / 1.4);
      stage.redraw();
      if (st.anim.u >= 1) { st.anim = null; loop.stop(); render(); }
    });

    function why() {
      const wrong = wrongOf(st.lifted, st.side, st.t, st.b), n = wrong.length;
      if (!st.lifted) {
        const all = st.side > 0 ? st.t < -12 : st.t > 11, none = st.side > 0 ? st.t >= 11 : st.t <= -12;
        if (all) return 'Every message is called junk, so all 13 daytime ones are wrong.';
        if (none) return 'Every message is called keep, so all 11 night ones slip through.';
        return `${n} mistakes. A cut has only one +1 side. To catch all the night mail at both ends, it has to call the whole day junk too. No single cut does better than 5 mistakes.`;
      }
      const b = st.b, hours = list(wrong.map(signed));
      if (b < 36) return `The line is below height 36, so daytime messages at x = ${hours} sit above it and are called junk.`;
      if (b === 36) return `Exactly at height 36: x = ${MINUS}6 and 6 sit on the line. Their score is 0, which counts as ${MINUS}1 and happens to be right, but they have no room at all.`;
      if (b < 49) return `0 mistakes. One straight line in the plane does what no single cut on the number line could. The closest point is ${Math.min(...XS.map(x => Math.abs(x * x - b))).toFixed(0)} from the line.`;
      if (b === 49) return `Exactly at height 49: x = ${MINUS}7 and 7 sit on the line. Their score is 0, which counts as ${MINUS}1, so both are wrong.`;
      return `The line is above height 49, so night messages at x = ${hours} fall below it and are called keep.`;
    }
    function render() {
      const n = wrongOf(st.lifted, st.side, st.t, st.b).length;
      $('t-box').hidden = st.lifted; $('b-box').hidden = !st.lifted; $('side').hidden = st.lifted;
      $('lift').setAttribute('aria-pressed', String(st.lifted));
      $('lift').disabled = st.lifted;
      $('side').textContent = `Call +1: ${st.side > 0 ? 'right' : 'left'} of t`;
      $('t-out').textContent = K.fmt(st.t, 1); $('b-out').textContent = String(st.b);
      if (st.lifted) codeB()({ b: st.b });
      else codeT({ op: st.side > 0 ? '>' : '<', t: st.t.toFixed(1) });
      $('result').replaceChildren(div(['mistakes: ', ['span', `${n} of 24`, n ? 'changed' : 'k-pass']]));
      $('why').textContent = why();
      canvas.setAttribute('aria-label', `The 24 messages ${st.lifted ? `on the parabola, with the level line at height ${st.b}` : `on the line, with the cut at ${K.fmt(st.t, 1)}`}: ${n} mistakes.`);
      stage.resize();
      if (st.lifted && !n && !told) { told = true; document.dispatchEvent(new CustomEvent('k:solved', { detail: 'line' })); }
    }
    $('lift').addEventListener('click', () => {
      st.lifted = true;
      if (!K.reduced.matches) { st.anim = { u: 0 }; loop.start(); }
      render(); $('b').focus();
    });
    $('side').addEventListener('click', () => { st.side = -st.side; render(); });
    $('t').addEventListener('input', () => { st.t = Number($('t').value) / 2; render(); });
    $('b').addEventListener('input', () => { st.b = Number($('b').value); render(); });
    $('reset').addEventListener('click', () => {
      Object.assign(st, START); $('t').value = '0'; $('b').value = '20';
      render(); $('t').focus();
    });
    render();
  }

  function mountKernels() {
    const { host, $ } = parts('lab-kernels');
    const show = K.hold(host);
    const st = { kernel: 'linear' };
    const kNow = () => KERNELS1.find(k => k.id === st.kernel);
    const buttons = kernelButtons($('kernels'), KERNELS1, id => { st.kernel = id; render(); });
    $('lines-ol').append(...LINES.map(l => { const li = document.createElement('li'); li.textContent = `${l.name} ${text(l.ws)} (${l.y > 0 ? 'junk' : 'keep'})`; return li; }));
    const code = K.code($('code'), '# a, b: sets of words\ndef K(a, b):\n    return {body}');

    function gramOf(k) { const L = levelsOf(k); return LINES.map(a => LINES.map(b => L[shared(a.set, b.set)])); }

    function draw(s) {
      const { pen, c, w } = s, fig = size('--text-fig'), micro = size('--text-micro');
      const k = kNow(), G = gramOf(k), top = Math.max(...G.map(r => Math.max(...r))), res = DATA.act1[k.id];
      const { wide, cs } = mailLayout(w);
      const gx = wide ? 40 : Math.round((w - 12 * cs) / 2 + 10), gy = 46;
      label(s, 'Gram matrix G, 12 × 12', wide ? 8 : gx - 26, 18, { color: c.ink, size: micro, font: 'ui', weight: 600, align: 'left' });
      LINES.forEach((l, i) => {
        label(s, l.name, gx - 8, gy + i * cs + cs / 2 + 4, { color: c.soft, size: fig, align: 'right', min: 2 });
        label(s, l.name, gx + i * cs + cs / 2, gy - 6, { color: c.soft, size: fig });
        G[i].forEach((v, j) => pen.rect(gx + j * cs + 0.5, gy + i * cs + 0.5, cs - 1, cs - 1, c.ink, 0.06 + 0.88 * v / top));
      });
      if (k.id === 'linear') {
        s.ctx.strokeStyle = c.accent; s.ctx.lineWidth = 2; s.ctx.strokeRect(gx - 1, gy - 1, 4 * cs + 2, 4 * cs + 2);
        label(s, 'A, B, C, D: equal sums', gx, gy + 12 * cs + 18, { color: c.accentInk, size: fig, align: 'left', weight: 600 });
      }
      const ox = wide ? gx + 12 * cs + 48 : 8, oy = wide ? 46 : gy + 12 * cs + 50, avail = w - ox - 12;
      const junkCols = wide ? 12 : 6, keepCols = wide ? 22 : 11, sp = Math.min(wide ? 19 : 28, avail / keepCols), r = 5;
      const wrong = new Set(res.wrong);
      const groups = [{ title: '12 junk lines', items: ALL.map((a, i) => i).filter(i => ALL[i].y > 0), cols: junkCols }, { title: '44 keep lines', items: ALL.map((a, i) => i).filter(i => ALL[i].y < 0), cols: keepCols }];
      let y = oy;
      groups.forEach(g => {
        label(s, g.title, ox, y - 10, { color: c.ink, size: micro, font: 'ui', weight: 600, align: 'left' });
        g.items.forEach((idx, n) => {
          const px = ox + sp / 2 + (n % g.cols) * sp, py = y + 8 + Math.floor(n / g.cols) * 26;
          point(s, px, py, ALL[idx].y > 0, c.ink, r);
          if (TRAINED.has(idx)) pen.line([[px - 5, py + 10], [px + 5, py + 10]], c.soft, 2);
          if (wrong.has(idx)) pen.ring(px, py, 8, c.accent, 2);
        });
        y += 8 + Math.ceil(g.items.length / g.cols) * 26 + 30;
      });
    }
    const canvas = $('mail');
    const stage = K.stage(canvas, draw, { height: w => (mailLayout(w).wide ? 300 : mailLayout(w).cs * 12 + 334) });

    function why() {
      const k = kNow(), res = DATA.act1[k.id], wr = res.wrong.map(i => ALL[i]);
      const missed = wr.filter(a => a.y > 0).length, flagged = wr.length - missed;
      const named = wr.length <= 4 ? `: ${list(wr.map(a => `${text(a.ws)} (a ${a.y > 0 ? 'junk' : 'keep'} line)`))}` : '';
      const tail = `On all 56 lines it gets ${wr.length} wrong${named}: ${missed} junk missed and ${flagged} keep flagged.`;
      if (k.id === 'linear') return `The linear kernel, 1 + shared words, is a halfspace on single words. A, B, C and D have equal sums, so at least one of them must be wrong. This run ends with ${res.train}, ${list(LINES.filter(l => res.wrong.includes(DATA.all.findIndex(a => a.join() === l.ws.join()))).map(l => l.name))}. ${tail} Weights on single words see winner with verify the way they see winner with claim.`;
      if (k.kind === 'poly') return `Degree ${k.par}: a feature space of ${dimOf(k)} coordinates, where a pair such as winner and claim has its own. Training ends with 0 mistakes on the twelve. ${tail} With twelve training lines, several kernels can tie or nearly tie here. What separates them is the number of labels each can certify.`;
      const L = levelsOf(k);
      return `Gaussian, σ = ${k.par}: a line one word away scores ${fmtK(L[2])}, a line with nothing in common ${fmtK(L[0])}. ${k.par < 1 ? 'Every other line looks far, so the Gram matrix is nearly the identity.' : k.par > 1 ? 'Every line looks fairly close to every other, so the pair that matters counts for little.' : 'Lines that share two words look close, lines that share none look far.'} Training ends with 0 mistakes on the twelve. ${tail}${k.par > 1 ? '' : ' With twelve training lines, a tie in this count says little. What separates kernels is the number of labels each can certify.'}`;
    }
    function render() {
      const k = kNow(), res = DATA.act1[k.id];
      buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.id === st.kernel)));
      code({ body: k.kind === 'poly' ? `(1 + len(a & b)) ** ${k.par}` : `math.exp(-len(a ^ b) / (2 * ${k.par}))` });
      $('result').replaceChildren(
        div([`${k.label} · numbers the learner keeps: 12 coefficients, ${res.nonzero} of them nonzero, plus the 12 lines`]),
        div(['wrong on the 56 lines: ', ['span', String(res.wrong.length), res.wrong.length > 3 ? 'changed' : '']]));
      $('why').textContent = why();
      canvas.setAttribute('aria-label', `Gram matrix of the twelve training lines for ${k.label}, and the 56 possible lines, ${res.wrong.length} of them mislabelled.`);
      stage.resize();
    }
    $('reset').addEventListener('click', () => { st.kernel = 'linear'; render(); buttons[0].focus(); });
    const q = document.createElement('div');
    $('ask').replaceChildren(q);
    K.ask(q, {
      question: 'Predict first. A filter with weights on single words is trained on twelve subject lines, A, B, C and D among them, so it must get at least one of those wrong. On all 56 possible three-word lines (12 junk, 44 keep), how many does it mislabel? Calling every line keep would mislabel exactly 12.',
      options: [['fewer', 'fewer than 12: it beats calling everything keep'], ['twelve', 'exactly 12'], ['more', 'more than 12: worse than calling everything keep'], ['forced', 'only 1 or 2, the ones A to D force']],
      right: 'more',
      hints: {
        fewer: 'That needs it to catch junk by its single words. A line with winner and verify looks the same kind of thing to it as one with winner and claim.',
        twelve: 'Think about the unseen lines that carry two trigger words that are not a pair.',
        forced: 'That means it is right on all 44 lines it never saw. Lines like claim verify meeting carry two trigger words and no pair.',
      },
      explain: 'Worse: 16 of 56. It misses 5 of the 12 junk lines and flags 11 of the 44 keep lines. Now switch kernels and watch the count.',
      onSolved: () => { show('go'); render(); },
      focusAfter: () => buttons[0],
    });
  }

  function mountFix() {
    const { host, $ } = parts('lab-fix');
    const show = K.hold(host);
    const st = { kernel: 'linear', m: 1000, ci: 0, tries: 0, checks: [], last: null, streak: 0, done: false, out: false, passes: [] };
    const kNow = () => KERNELS2.find(k => k.id === st.kernel);
    const caseNow = () => DATA.cases[st.ci % DATA.cases.length];
    const E = () => Math.round(caseNow() * 100);
    const cheapest = () => Math.min(...KERNELS2.map(k => needed(k, E())));
    let before = null;
    const buttons = kernelButtons($('kernels'), KERNELS2, id => { st.kernel = id; render(); });
    const code = K.code($('code'), ['kernel = "{kernel}"', 'm = {m}    # labels', 'T = m        # training steps', '{lam}']);
    function draw(s) {
      const { pen, c, w, h } = s, fig = size('--text-fig');
      const P = { left: 52, right: w - 20, top: 72, bottom: h - 44 };
      const X = m => P.left + (P.right - P.left) * m / DATA.budget, Y = v => P.bottom - (P.bottom - P.top) * clamp(v, 0, 1);
      pen.line([[P.left, P.bottom], [P.right, P.bottom]], c.rule, 1);
      pen.line([[P.left, P.top], [P.left, P.bottom]], c.rule, 1);
      [0, 5000, 10000, 15000, 20000].forEach(v => { pen.line([[X(v), P.bottom], [X(v), P.bottom + 4]], c.soft, 1); label(s, num(v), X(v), P.bottom + 18, { color: c.soft, size: fig, max: s.w - 2 }); });
      label(s, 'labels m →', P.right, P.bottom + 34, { color: c.soft, size: fig, align: 'right' });
      [0, 0.5, 1].forEach(v => label(s, v ? String(v) : '0', P.left - 6, Y(v) + 4, { color: c.soft, size: fig, align: 'right', min: 2 }));
      label(s, 'bound or error', 8, 14, { color: c.soft, size: fig, align: 'left' });
      label(s, 'past 1', P.right, P.top + 2, { color: c.soft, size: fig, align: 'right' });
      pen.line([[P.left, P.top - 12], [P.right, P.top - 12]], c.rule, 1, [2, 4]);
      const eps = caseNow();
      pen.line([[P.left, Y(eps)], [P.right, Y(eps)]], c.soft, 2, [7, 5]);
      label(s, `target ε = ${eps}`, P.right, Y(eps) + 16, { color: c.soft, size: fig, align: 'right' });
      const won = st.done && st.last && st.last.pass;
      if (won) {
        const k = KERNELS2.find(q => q.id === st.last.kernel), pts = [];
        for (let m = 600; m <= DATA.budget; m += 100) pts.push([X(m), Y(boundOf(k, m))]);
        pen.line(pts, c.ok, 1.5, [5, 4]);
        const n = needed(k, E());
        pen.line([[X(n), Y(eps)], [X(n), P.bottom]], c.ok, 1.5, [2, 3]);
        label(s, `fewest: ${num(n)}`, X(n) + 6, P.bottom - 8, { color: c.ok, size: fig, weight: 600, align: 'left' });
      }
      st.checks.forEach((q, i) => {
        const x = X(q.m), latest = i === st.checks.length - 1, color = q.pass ? c.ok : c.accent;
        pen.dot(x, Y(q.err), 4.5, c.ink);
        if (q.bound === null) { if (latest) label(s, 'no certificate', x, 40, { color: c.accentInk, size: fig, weight: 600 }); }
        else if (q.bound > 1) { diamond(s, x, 34, color); if (latest) label(s, `${sci(q.need)} needed`, x, 54, { color: c.accentInk, size: fig, weight: 600 }); }
        else diamond(s, x, Y(q.bound), color, q.pass);
        pen.line([[x, P.bottom - 3], [x, P.bottom + 3]], c.ink, 1.5);
      });
    }

    function why() {
      const q = st.last, eps = caseNow();
      if (!q) return `Pick a kernel and a label count, then press Train and check. ${CHECKS} checks this month.`;
      const k = KERNELS2.find(z => z.id === q.kernel);
      const also = 'Either way, the measured error is not a promise for next month.';
      const tooDear = q.need > SLACK * cheapest();
      let why;
      if (q.pass) why = `Certified: with ρ = ${k.rho} and B = ${k.B.toFixed(3)}, the bound at ${num(q.m)} labels is ${q.bound.toFixed(3)} ≤ ${eps}, you paid at most 5% over the cheapest certificate here, and the measured error is ${pct(q.err)}.`;
      else if (k.B === null) why = `No halfspace on single words separates winner with claim and verify with password from the look-alikes. Worse, every comparison vector pays an average hinge loss of at least ${DATA.linearFloor} on this mail, and even the best one gives a bound of about 0.49 at ${num(DATA.budget)} labels, far above ε = ${eps}. ${also}`;
      else if (q.need > DATA.budget) why = `This kernel’s certificate needs ${sci(q.need)} labels at ε = ${eps} (8ρ²B²/ε² with ρ = ${k.rho}, B = ${len(k.B)}), and your budget is ${num(DATA.budget)}. ${also}`;
      else if (!q.cert) why = `The bound certifies ${q.bound.toFixed(4)} at ${num(q.m)} labels, above ε = ${eps}. You need m ≥ 8ρ²B²/ε² with ρ = ${k.rho}, B = ${k.B.toFixed(3)}.${tooDear ? ' And before you buy more: another kernel here is more than 5% cheaper.' : ''}`;
      else if (tooDear) why = `Certified at ${q.bound.toFixed(3)} ≤ ${eps}, but this kernel’s certificate starts at ${num(q.need)} labels, and another kernel’s here is more than 5% cheaper. Operations pays for every label.`;
      else if (q.m > SLACK * cheapest()) why = `Certified at ${q.bound.toFixed(3)} ≤ ${eps}, and this kernel is cheap enough, but ${num(q.m)} labels is more than you need to pay. Its certificate starts at ${num(q.need)}.`;
      else why = `The certificate holds, but the measured error ${pct(q.err)} is above ε = ${eps}, so nothing ships.`;
      if (q.pass && st.streak === 1) why += ` 1 of ${STREAK} months in a row. Press Next month.`;
      else if (q.pass) why += ` ${st.streak} months in a row. Press Try another month for more.`;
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
    function render() {
      const k = kNow(), eps = caseNow();
      $('task').textContent = `This month’s target: an expected error certified at most ε = ${eps}. The archive holds ${num(DATA.budget)} labelled subject lines. Pick a kernel and a label count m. The lab sets λ from the bound, trains kernel SGD with T = m, and measures the error on ${num(DATA.test)} fresh lines. A month ships when the margin bound certifies ε, you pay at most 5% more labels than the cheapest certificate any kernel here gets, and the measured error is below ε too. Every certificate comes from one rule, your 2x₁x₂ + 2x₃x₄ − 1, written in that kernel’s space (linear has none). A shorter separator may exist, and nobody has to find the best one. ${CHECKS} checks a month. Two months in a row ship the filter.`;
      $('streak').textContent = `Month ${st.ci + 1}, ε = ${eps} · checks left: ${CHECKS - st.tries} of ${CHECKS} · months in a row: ${st.streak}, you need ${STREAK}`;
      buttons.forEach(b => { b.disabled = st.done; b.setAttribute('aria-pressed', String(b.dataset.id === st.kernel)); });
      $('m').disabled = st.done; $('train').disabled = st.done;
      $('m-out').textContent = num(st.m);
      $('another').hidden = !st.done;
      $('another').textContent = st.out ? 'Start again with the next month' : st.streak >= STREAK ? 'Try another month' : 'Next month';
      const cert = k.B === null ? `no separator exists. ρ = ${k.rho}` : `ρ = ${k.rho}, B = ${len(k.B)}`;
      $('note').textContent = `The mail: three-word subject lines from ${num(DATA.d)} words. Certificate for ${k.label}: ${cert}.`;
      const kname = k.kind === 'poly' ? `polynomial, degree ${k.par}` : `gaussian, sigma ${k.par}`;
      const Btext = k.B === null ? '' : len(k.B);
      code({ kernel: kname, m: num(st.m).replace(',', '_'), lam: k.B === null ? '# no certificate, so no best lam from the bound' : `lam = sqrt(2 * ${k.rho}**2 / (${Btext}**2 * m))` });
      const lines = [];
      if (!st.last) lines.push(div([`${k.label}, m = ${num(st.m)} · not checked yet`]));
      else {
        const q = st.last;
        lines.push(div([`last check: ${q.label}, m = ${num(q.m)}, λ = ${small(q.lam / 2)} · bound: `, ['span', q.bound === null ? 'none' : q.bound > 1 ? `${sci(q.need)} labels needed` : q.bound.toFixed(3), q.pass ? 'k-pass' : 'changed']]));
        lines.push(div([`measured error on ${num(DATA.test)} fresh lines: ${pct(q.err)} (${num(q.wrong)} wrong) · junk let into the inbox: ${num(q.through)}`]));
      }
      $('result').replaceChildren(...lines);
      $('why').textContent = why();
      const won = st.streak >= STREAK && st.done && !st.out;
      $('win').hidden = !won;
      if (won) {
        if (before === null) before = measure(KERNELS2[0], 1000).through;
        $('win-rounds').textContent = st.passes.slice(-STREAK).map(z => `Month ${z.month}, ε = ${z.eps}: ${z.label} with ${num(z.m)} labels, bound ${z.bound.toFixed(3)}, measured error ${pct(z.err)}`).join('. ') + '.';
        countDown($('win-now'), before, st.passes[st.passes.length - 1].through, st.passes.length);
        $('win-story').textContent = `For comparison, the linear filter on 1,000 labels lets ${num(before)} of these phishing lines into the inbox. The new filter keeps one coefficient per training line and never builds a single pair coordinate, and its certificate could be computed before anyone trained. It is a promise about the exact soft-SVM answer, on average over training sequences. Your training run approximates that answer.`;
      }
      canvas.setAttribute('aria-label', `Month ${st.ci + 1}: bound and measured error for each check against the target ε = ${eps}.`);
      stage.resize();
    }
    const canvas = $('mail');
    const stage = K.stage(canvas, draw, { height: w => (w < 560 ? 330 : 300) });
    $('m').addEventListener('input', () => { st.m = Number($('m').value) * 100; render(); });
    $('train').addEventListener('click', () => {
      if (st.done) return;
      const k = kNow(), m = st.m, eps = caseNow(), r = measure(k, m), need = needed(k, E()), cert = certifies(k, m, E());
      const pass = cert && m <= SLACK * cheapest() && r.err < eps;
      const q = { kernel: k.id, label: k.label, m, bound: boundOf(k, m), need, cert, pass, ...r };
      st.last = q; st.checks.push(q); st.tries += 1;
      if (pass) {
        st.done = true; st.streak += 1; st.passes.push({ label: k.label, month: st.ci + 1, eps, m, bound: q.bound, err: q.err, through: q.through });
      } else if (st.tries >= CHECKS) { st.done = true; st.out = true; st.streak = 0; st.passes = []; }
      render();
      if (pass && st.streak === STREAK) document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' }));
      if (st.done) $('another').focus();
    });
    $('another').addEventListener('click', () => {
      if (!st.done) return;
      Object.assign(st, { ci: st.ci + 1, tries: 0, checks: [], last: null, done: false, out: false });
      render(); buttons.find(b => b.dataset.id === st.kernel).focus();
    });
    const q = document.createElement('div');
    $('ask').replaceChildren(q);
    K.ask(q, {
      question: `Predict first. Your hand rule 2x₁x₂ + 2x₃x₄ − 1 certifies degree 2 at ε = 0.2 with 16,000 labels (ρ² = 16, B² = 5). The same rule can be written in a Gaussian kernel’s space too, at a price that depends on the width σ. Of the four widths here (0.5, 1.5, 4 and 32), what does the cheapest one cost?`,
      options: [['none', 'more than 20,000 labels: no Gaussian fits the budget'], ['dearer', 'between 16,000 and 20,000: it fits, but costs more than degree 2'], ['cheaper', 'less than 16,000: cheaper than degree 2']],
      right: 'cheaper',
      hints: {
        none: 'A Gaussian only sees how near two lines are. On three-word lines, though, nearness is a count of shared words, which is all your rule needs.',
        dearer: 'Degree 2 was built for pairs, true. But the price is 8ρ²B²/ε², and a Gaussian has ρ = 1 where degree 2 has ρ = 4.',
      },
      explain: 'Yes: one width beats degree 2. Another costs more than a hundred times as much. The lab shows ρ and B for whichever kernel you pick, so compare prices before you buy. You start on the linear kernel at 1,000 labels.',
      onSolved: () => { show('go'); render(); },
      focusAfter: () => buttons[0],
    });
  }

  mountLine();
  mountKernels();
  mountFix();
})();
