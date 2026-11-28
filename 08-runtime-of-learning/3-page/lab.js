/* Card and reading-head drawing adapted from the iwrzwr visual archive, Perforation Logic (Signal Translations). MIT License, Copyright (c) 2026 Kagan Yaldizkaya. */
(() => {
  const K = window.Kit, SEED = 20261127, RATE = 1e9, WEEK_S = 7 * 24 * 3600, WEEK = WEEK_S * RATE, YEAR_S = 365.25 * 24 * 3600;
  const L_MIN = 100, STEPS = 900, SLACK = 1.1;
  const NAME = { dnf: '3-term DNF', cnf: '3-CNF', all: 'any rule', conj: 'one conjunction' };
  const LOGH = { dnf: n => 3 * n * Math.log(3), cnf: n => (2 * n) ** 3 * Math.log(3), all: n => 2 ** n * Math.log(2), conj: n => n * Math.log(3) };
  const WORK = { dnf: n => 3 ** (3 * n), cnf: n => 2 * (2 * n) ** 3, all: n => n, conj: n => 2 * n };
  const CASES = [
    { n: 30, eps: 0.05, delta: 0.01, budget: 5000000, text: 'This week’s challenge: the security team’s three kinds of junk, over the real system’s 30 features. Your manager wants true risk at most ε = 0.05 with probability at least 0.99 (δ = 0.01). Budgets: 5,000,000 labels, a year of clicks, and one week of compute at 10⁹ operations a second. The labellers bill every click, so ask for no more than 10% above the fewest labels the guarantee stands behind.' },
    { n: 20, eps: 0.05, delta: 0.01, budget: 5000000, text: 'New case. A smaller product line uses 20 features, with the same three kinds of junk. Same promise (ε = 0.05, δ = 0.01), same budgets: 5,000,000 labels and one week. Same billing: no more than 10% above the fewest labels the guarantee stands behind.' },
    { n: 25, eps: 0.1, delta: 0.05, budget: 2000000, text: 'New case. A trial inbox with 25 features; the manager settles for ε = 0.1 at δ = 0.05, but has only 2,000,000 labels to spend. One week of compute, and no more than 10% above the fewest labels the guarantee stands behind.' },
    { n: 22, eps: 0.1, delta: 0.01, budget: 2000000, text: 'New case. 22 features, ε = 0.1 at δ = 0.01, 2,000,000 labels and one week. No more than 10% above the fewest labels the guarantee stands behind.' },
  ];
  const EIGHT = [['1100', 1], ['0110', 0], ['1110', 1], ['1001', 0], ['0010', 0], ['1010', 1], ['0101', 0], ['1011', 0]];
  const DEMO = [34, 216, 195, 65, 126, 115, 166, 201, 24, 7, 213, 110, 195, 0, 114, 184, 58, 241, 230, 7, 6, 138, 240, 97, 55, 108, 7, 56, 112, 126, 59, 59, 56, 117, 74, 5, 214, 142, 164, 47, 254, 220, 30, 85, 184, 182, 239, 108, 212, 171, 77, 150, 225, 216, 129, 150, 8, 62, 204, 106, 44, 140, 179, 172, 95, 112, 130, 199, 133, 100, 125, 7, 11, 180, 251, 151, 100, 43, 128, 251, 197, 138, 220, 59, 131, 243, 147, 117, 68, 140, 245, 1, 200, 210, 226, 189, 207, 132, 143, 109];

  const num = n => Math.round(n).toLocaleString('en-US');
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const sup = s => String(s).split('').map(ch => SUP[ch] || ch).join('');
  function sci(v) {
    if (v < 1e6) return num(v);
    const e = Math.floor(Math.log10(v)), m = v / 10 ** e;
    const t = m.toFixed(2);
    return t === '10.00' ? `1.00 × 10${sup(e + 1)}` : `${t} × 10${sup(e)}`;
  }
  function dur(s) {
    if (s < 1e-3) return 'under a millisecond';
    if (s < 1) return `${(s * 1000).toFixed(1)} ms`;
    if (s < 120) return `${s.toFixed(1)} s`;
    if (s < 7200) return `${(s / 60).toFixed(1)} minutes`;
    if (s < 2 * 86400) return `${(s / 3600).toFixed(1)} hours`;
    if (s < 2 * YEAR_S) return `${(s / 86400).toFixed(1)} days`;
    const y = s / YEAR_S;
    return y < 100 ? `${y.toFixed(1)} years` : y < 1e6 ? `${num(y)} years` : `${sci(y)} years`;
  }
  const epsText = e => (e >= 1 ? `${e.toFixed(1)}, past 1, so no promise at all` : e.toFixed(4));
  const sig3 = v => { const k = 10 ** (Math.floor(Math.log10(v)) - 2); return Math.round(v / k) * k; };
  const labelsAt = p => sig3(L_MIN * 10 ** (p / 100));
  const posOf = m => clamp(Math.round(100 * Math.log10(m / L_MIN)), 0, STEPS);
  const need = (rep, cs) => Math.ceil((LOGH[rep](cs.n) + Math.log(1 / cs.delta)) / cs.eps);
  const epsAt = (rep, cs, m) => (LOGH[rep](cs.n) + Math.log(1 / cs.delta)) / m;

  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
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
  const line = (text, cls = '') => { const d = rich(document.createElement('div'), text); if (cls) d.className = cls; return d; };

  function pOn(alive, n) {
    let vars = 0;
    for (let i = 0; i < n; i++) {
      const a = alive(i, 0), b = alive(i, 1);
      if (a && b) return 0;
      if (a || b) vars++;
    }
    return 2 ** -vars;
  }
  function trueRisk(h, truth, n) {
    const t = new Map(truth.map(([i, v]) => [i, v]));
    const ph = pOn((i, v) => h[2 * i + v] === 1, n);
    const pf = 2 ** -truth.length;
    const pb = pOn((i, v) => h[2 * i + v] === 1 || t.get(i) === v, n);
    return ph + pf - 2 * pb;
  }
  const featName = (n, i) => (n === 4 ? 'FLUN'[i] : `x${i + 1}`);
  const litName = (n, i, v) => (v ? '' : '¬') + (n === 4 ? 'FLUN'[i] : `x_{${i + 1}}`);

  const bits8 = k => Array.from({ length: 8 }, (_, i) => (k >> (7 - i)) & 1);
  const junk8 = x => ((x[0] && x[1]) || (x[2] && x[3]) || (x[1] && x[2] && !x[0])) ? 1 : 0;
  let demoCache = null;
  function demo() {
    if (demoCache) return demoCache;
    const X = Array.from({ length: 256 }, (_, k) => bits8(k));
    const psi = x => {
      const s = []; for (let i = 0; i < 8; i++) for (let v = 0; v < 2; v++) s.push(x[i] === v);
      const z = new Uint8Array(4096);
      for (let a = 0; a < 16; a++) for (let b = 0; b < 16; b++) for (let c = 0; c < 16; c++) z[(a * 16 + b) * 16 + c] = s[a] || s[b] || s[c] ? 1 : 0;
      return z;
    };
    const cnfAt = new Int16Array(8192).fill(999);
    const conjAt = new Int16Array(16).fill(999);
    DEMO.forEach((k, e) => {
      const x = X[k];
      if (!junk8(x)) return;
      const z = psi(x);
      for (let j = 0; j < 4096; j++) for (let v = 0; v < 2; v++) if (cnfAt[2 * j + v] === 999 && z[j] !== v) cnfAt[2 * j + v] = e;
      for (let i = 0; i < 8; i++) for (let v = 0; v < 2; v++) if (conjAt[2 * i + v] === 999 && x[i] !== v) conjAt[2 * i + v] = e;
    });
    const keptCnf = []; cnfAt.forEach((e, l) => { if (e === 999) keptCnf.push(l); });
    let cnfWrong = 0;
    X.forEach(x => { const z = psi(x); const p = keptCnf.every(l => z[l >> 1] === (l & 1)) ? 1 : 0; if (p !== junk8(x)) cnfWrong++; });
    const seenAt = new Int16Array(256).fill(999);
    DEMO.forEach((k, e) => { if (seenAt[k] === 999) seenAt[k] = e; });
    let allWrong = 0, unseen = 0;
    X.forEach((x, k) => { if (seenAt[k] === 999) { unseen++; if (junk8(x)) allWrong++; } });
    const keptConj = []; conjAt.forEach((e, l) => { if (e === 999) keptConj.push(l); });
    let conjWrong = 0;
    X.forEach(x => { const p = keptConj.every(l => x[l >> 1] === (l & 1)) ? 1 : 0; if (p !== junk8(x)) conjWrong++; });
    demoCache = { cnfAt, conjAt, seenAt, X, kept: keptCnf.length, distinct: 256 - unseen, unseen,
      risk: { cnf: cnfWrong / 256, all: allWrong / 256, conj: conjWrong / 256 }, conjKept: keptConj };
    return demoCache;
  }

  function mount(host, mode) {
    host.replaceChildren(document.getElementById('runtime-lab').content.cloneNode(true));
    const uid = `${host.id}-`, $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    const explore = mode === 'explore';
    let draws = 0;

    const st = explore
      ? { predicted: false, n: 30, truth: [], h: null, seen: 0, junk: 0, A: 0, B: 0, msg: null, label: 0, fresh: new Set(), sweep: 1, queue: [], showTruth: false, flipped: 0, pinned: null, event: '' }
      : { predicted: false, round: 0, rep: 'dnf', m: 2070, run: null, shown: 1, solved: false, first: null };

    function freshWorld() {
      const r = rng(SEED + 7919 * ++draws), n = st.n, k = 2 + Math.floor(r() * 3), feats = [];
      while (feats.length < k) { const i = Math.floor(r() * n); if (!feats.includes(i)) feats.push(i); }
      st.truth = feats.sort((a, b) => a - b).map(i => [i, r() < 0.5 ? 0 : 1]);
      st.r = rng(SEED + 104729 * draws);
      clearRun();
    }
    function clearRun() {
      st.h = new Uint8Array(2 * st.n).fill(1);
      Object.assign(st, { seen: 0, junk: 0, A: 0, B: 0, msg: null, label: 0, fresh: new Set(), sweep: 1, queue: [], flipped: 0, lastFlip: false, event: '' });
    }
    const truthSays = x => (st.truth.every(([i, v]) => x[i] === v) ? 1 : 0);
    const risk = () => trueRisk(st.h, st.truth, st.n);

    function feed(x, y, batch) {
      const n = st.n;
      st.seen++; st.B += 3 ** n + 1;
      const crossed = [];
      if (y) {
        st.junk++; st.A += 2 * n;
        for (let i = 0; i < n; i++) for (let v = 0; v < 2; v++) if (st.h[2 * i + v] && x[i] !== v) { st.h[2 * i + v] = 0; crossed.push(2 * i + v); }
      }
      if (!batch) st.fresh = new Set(crossed); else crossed.forEach(l => st.fresh.add(l));
      st.msg = x; st.label = y;
      return crossed;
    }
    function draw1() {
      if (st.queue.length) { const [b, y] = st.queue.shift(); return [b.split('').map(Number), y]; }
      const x = Array.from({ length: st.n }, () => (st.r() < 0.5 ? 1 : 0));
      return [x, truthSays(x)];
    }

    function geom1(s) {
      const phone = s.w < 560, left = phone ? 10 : 20, right = s.w - left, gut = phone ? 26 : 36;
      return { phone, left, right, gut, yC: 30, yA: 172 };
    }

    function drawExplore(s) {
      const { pen, c, ctx } = s, g = geom1(s), n = st.n;
      const pitch = (g.right - g.left - g.gut) / n, cx = i => g.left + g.gut + (i + 0.5) * pitch, mw = clamp(pitch * 0.5, 3, 10);
      const yC = g.yC;
      pen.text(g.phone ? 'the conjunction' : 'the current conjunction: one column per feature, xᵢ above, ¬xᵢ below', g.left, 16, { align: 'left', color: c.ink, size: 13, font: 'ui', weight: 600 });
      if (st.msg) pen.text(`example ${st.seen}: ${st.label ? 'junk' : 'keep'}${st.lastFlip ? ', flipped' : ''}`, g.right, 16, { align: 'right', color: st.label ? c.accentInk : c.soft, size: 12, weight: 500 });
      const x0 = g.left + g.gut - 4, x1 = g.right;
      pen.line([[x0, yC + 22], [x0, yC + 16], [x1 - 6, yC + 16], [x1, yC + 22], [x1, yC + 92], [x0, yC + 92], [x0, yC + 22]], c.rule, 1);
      pen.text('msg', g.left, yC + 10, { align: 'left', color: c.soft, size: 12 });
      pen.text('x', g.left + 4, yC + 44, { align: 'left', color: c.soft, size: 12 });
      pen.text('¬x', g.left, yC + 74, { align: 'left', color: c.soft, size: 12 });
      const head = st.sweep < 1 ? Math.floor(st.sweep * n) : n;
      const tmap = new Map(st.truth.map(([i, v]) => [i, v]));
      for (let i = 0; i < n; i++) {
        const x = cx(i), b = Math.min(8, pitch - 2);
        if (st.msg) {
          if (st.msg[i]) pen.rect(x - b / 2, yC + 2, b, b, c.ink);
          else { ctx.strokeStyle = c.soft; ctx.lineWidth = 1; ctx.strokeRect(x - b / 2 + 0.5, yC + 2.5, b - 1, b - 1); }
        }
        for (let v = 1; v >= 0; v--) {
          const l = 2 * i + v, y = v ? yC + 30 : yC + 60, alive = st.h[l] || (st.fresh.has(l) && i >= head);
          if (alive) pen.rect(x - mw / 2, y, mw, 20, c.ink);
          else if (st.fresh.has(l)) { ctx.strokeStyle = c.accent; ctx.lineWidth = 1.5; ctx.strokeRect(x - mw / 2 + 0.75, y + 0.75, mw - 1.5, 18.5); }
          else { ctx.globalAlpha = 0.6; ctx.strokeStyle = c.soft; ctx.lineWidth = 1; ctx.strokeRect(x - mw / 2 + 0.5, y + 0.5, mw - 1, 19); ctx.globalAlpha = 1; }
          if (st.showTruth && tmap.get(i) === v) { ctx.setLineDash([3, 2]); ctx.strokeStyle = c.ok; ctx.lineWidth = 1.5; ctx.strokeRect(x - mw / 2 - 3, y - 3, mw + 6, 26); ctx.setLineDash([]); }
        }
      }
      if (st.sweep < 1) {
        const x = cx(Math.min(head, n - 1));
        pen.line([[x, yC + 14], [x, yC + 94]], c.accent, 1.5);
        pen.rect(x - 3, yC + 12, 6, 4, c.accent);
      }
      const every = Math.max(1, Math.ceil(24 / pitch));
      for (let i = 0; i < n; i++) if (n === 4 || every === 1 || i === 0 || ((i + 1) % every === 0 && i >= every * 0.75)) {
        pen.text(n === 4 ? 'FLUN'[i] : String(i + 1), cx(i), yC + 108, { color: c.soft, size: 12 });
      }
      const yA = g.yA, bl = g.left + (g.phone ? 80 : 100), br = g.right - 4, LX = v => bl + (br - bl) * Math.log10(Math.max(v, 1)) / 18;
      pen.text(g.phone ? 'checks so far, log scale' : 'checks so far, log scale from 1 to 10¹⁸', g.left, yA, { align: 'left', color: c.ink, size: 13, font: 'ui', weight: 600 });
      const rows = [['crossing out', st.A, c.ink, yA + 14], ['exhaustive', st.B, c.accent, yA + 38]];
      rows.forEach(([label, v, col, y], k) => {
        pen.text(label, g.left, y + 10, { align: 'left', color: c.ink, size: 12, font: 'ui' });
        if (k === 1 && !st.predicted) { pen.text('hidden until you predict', bl + 4, y + 10, { align: 'left', color: c.soft, size: 12, font: 'ui' }); return; }
        if (v > 0) pen.rect(bl, y, Math.max(2, LX(v) - bl), 12, col);
        if (st.pinned) { const px = LX(k ? st.pinned.B : st.pinned.A); pen.line([[px, y - 3], [px, y + 15]], c.input, 2, [3, 3]); }
      });
      const wx = LX(WEEK);
      pen.line([[wx, yA + 8], [wx, yA + 56]], c.soft, 1.5, [4, 3]);
      pen.text('one week', wx - 5, yA + 8, { align: 'right', color: c.soft, size: 12 });
      const ay = yA + 58;
      pen.line([[bl, ay], [br, ay]], c.rule, 1);
      [0, 6, 12, 18].concat(g.phone ? [] : [3, 9, 15]).forEach(e => {
        pen.line([[LX(10 ** e), ay], [LX(10 ** e), ay + 4]], c.soft, 1);
        pen.text(e ? `10${sup(e)}` : '1', LX(10 ** e), ay + 18, { align: e === 0 ? 'left' : e === 18 ? 'right' : 'center', color: c.soft, size: 12 });
      });
    }

    function geom2(s) { const phone = s.w < 560, left = phone ? 10 : 20; return { phone, left, right: s.w - left }; }

    function drawFix(s) {
      const { pen, c, ctx } = s, g = geom2(s), cs = CASES[st.round % CASES.length];
      const bl = g.left + (g.phone ? 64 : 80), br = g.right - 4;
      pen.text(g.phone ? 'your choice against the budgets' : 'your choice against the two budgets, log scales', g.left, 16, { align: 'left', color: c.ink, size: 13, font: 'ui', weight: 600 });
      const LL = v => bl + (br - bl) * (clamp(Math.log10(v), 2, 11) - 2) / 9;
      const LR = v => bl + (br - bl) * (clamp(Math.log10(Math.max(v, 1e-6)), -6, 40) + 6) / 46;
      const runtime = st.m * WORK[st.rep](cs.n) / RATE;
      const rows = [
        { label: 'labels', y: 40, x: LL(st.m), col: c.input, mark: LL(cs.budget), markText: g.phone ? 'budget' : `budget ${num(cs.budget)}`, ticks: [[100, '10²'], [1e5, '10⁵'], [1e8, '10⁸'], [1e11, '10¹¹']], X: LL },
        { label: 'runtime', y: 96, x: LR(runtime), col: runtime <= WEEK_S ? c.ink : c.accent, mark: LR(WEEK_S), markText: 'one week', ticks: [[1e-6, '1 µs'], [1, '1 s'], [1e10, '10¹⁰ s'], [1e20, '10²⁰ s'], [1e30, '10³⁰ s'], [1e40, '10⁴⁰ s']], X: LR },
      ];
      rows.forEach(r => {
        pen.text(r.label, g.left, r.y + 10, { align: 'left', color: c.ink, size: 12, font: 'ui' });
        if (st.predicted) pen.rect(bl, r.y, Math.max(2, r.x - bl), 12, r.col);
        pen.line([[r.mark, r.y - 8], [r.mark, r.y + 16]], c.soft, 1.5, [4, 3]);
        pen.text(r.markText, r.mark - 5, r.y - 2, { align: 'right', color: c.soft, size: 12 });
        const ay = r.y + 18;
        pen.line([[bl, ay], [br, ay]], c.rule, 1);
        r.ticks.forEach(([v, t], i) => {
          if (g.phone && r.label === 'runtime' && (i === 1 || i === 2 || i === 4)) return;
          pen.line([[r.X(v), ay], [r.X(v), ay + 4]], c.soft, 1);
          pen.text(t, r.X(v), ay + 17, { align: i === 0 ? 'left' : i === r.ticks.length - 1 ? 'right' : 'center', color: c.soft, size: 12 });
        });
      });
      const yD = 160, run = st.run;
      pen.text(g.phone ? 'scaled-down run: 8 features' : 'scaled-down run so you can watch: 8 features, 100 examples', g.left, yD, { align: 'left', color: c.ink, size: 13, font: 'ui', weight: 600 });
      const top = yD + 12, W = g.right - g.left, H = 180;
      if (!run) { pen.text(st.predicted ? 'press Train to run the learner' : 'hidden until you predict', g.left + W / 2, top + H / 2, { color: c.soft, size: 13, font: 'ui' }); return; }
      const D = demo(), k = Math.floor(st.shown * DEMO.length);
      if (run.rep === 'dnf') {
        pen.text('not run: the exhaustive search does not finish', g.left + W / 2, top + H / 2 - 8, { color: c.soft, size: 13, font: 'ui' });
        pen.text(`at ${cs.n} features it needs about ${dur(run.runtime)}`, g.left + W / 2, top + H / 2 + 12, { color: c.accentInk, size: 12 });
        return;
      }
      if (run.rep === 'cnf') {
        const cols = g.phone ? 64 : 128, rowsN = 4096 / cols, cw = W / cols, ch = H / rowsN, mh = Math.max(1, ch / 2 - 0.5);
        pen.rect(g.left, top, W, H, c.paper2);
        for (let j = 0; j < 4096; j++) {
          const x = g.left + (j % cols) * cw, y = top + Math.floor(j / cols) * ch;
          if (D.cnfAt[2 * j + 1] >= k) pen.rect(x + 0.25, y, Math.max(1, cw - 0.75), mh, c.ink);
          if (D.cnfAt[2 * j] >= k) pen.rect(x + 0.25, y + ch / 2, Math.max(1, cw - 0.75), mh, c.ink);
        }
        return;
      }
      if (run.rep === 'all') {
        const cell = Math.min(W / 16, H / 16), x0 = g.left + (W - 16 * cell) / 2;
        for (let q = 0; q < 256; q++) {
          const x = x0 + (q % 16) * cell, y = top + Math.floor(q / 16) * cell, seen = D.seenAt[q] < k, j = junk8(D.X[q]);
          if (seen) pen.rect(x + 1, y + 1, cell - 2, cell - 2, j ? c.ink : c.soft, j ? 1 : 0.5);
          else if (st.shown >= 1 && j) { ctx.strokeStyle = c.accent; ctx.lineWidth = 1.5; ctx.strokeRect(x + 1.75, y + 1.75, cell - 3.5, cell - 3.5); }
          else { ctx.strokeStyle = c.rule; ctx.lineWidth = 1; ctx.strokeRect(x + 1.5, y + 1.5, cell - 3, cell - 3); }
        }
        return;
      }
      const pitch = W / 8;
      for (let i = 0; i < 8; i++) for (let v = 1; v >= 0; v--) {
        const x = g.left + (i + 0.5) * pitch, y = v ? top + 30 : top + 80, alive = D.conjAt[2 * i + v] >= k;
        if (alive) pen.rect(x - 6, y, 12, 36, c.ink);
        else { ctx.strokeStyle = c.soft; ctx.lineWidth = 1; ctx.strokeRect(x - 5.5, y + 0.5, 11, 35); }
        if (v) pen.text(`x${i + 1}`, x, top + 16, { color: c.soft, size: 12 });
      }
    }

    if (explore) freshWorld();
    const stage = K.stage($('stage'), s => (explore ? drawExplore(s) : drawFix(s)), { height: () => (explore ? 258 : 364) });

    const loop = K.loop(host, dt => {
      if (explore) {
        st.sweep = Math.min(1, st.sweep + dt / 0.9);
        stage.redraw();
        if (st.sweep >= 1) loop.stop();
      } else {
        st.shown = Math.min(1, st.shown + dt / 2.4);
        stage.redraw();
        if (st.shown >= 1) { loop.stop(); render(); }
      }
    });
    const animate = () => { if (K.reduced.matches) { st.sweep = 1; st.shown = 1; } else loop.start(); };

    function region() {
      const n = st.n, H = 3 ** n + 1, m = Math.ceil(Math.log(H / 0.01) / 0.05), total = H * m;
      const lead = `The guarantee (ε = 0.05, δ = 0.01) asks for ${num(m)} examples. Exhaustive search over the ${num(H)} conjunctions makes ${sci(total)} evaluations on them, ${dur(total / RATE)} at 10⁹ a second; crossing out makes at most ${num(2 * n * m)} literal checks.`;
      if (n === 4) return `Four features, the worked example’s world: 82 conjunctions, so exhaustive search is no burden here. ${lead} Press “Load the eight” to replay the table.`;
      if (n <= 12) return `n = ${n}: exhaustive search costs ${num(H)} evaluations per example, under a millisecond. ${lead} Both learners finish at once; the gap is there, but nobody would notice it.`;
      if (total <= WEEK) return `n = ${n}: one example costs exhaustive search ${dur(H / RATE)}. ${lead} Slow, but still within a week; each extra feature multiplies the search by 3 and adds only about 22 examples.`;
      if (n < 30) return `n = ${n}, past the week. ${lead} The search grows like 3ⁿ while the examples grow like n.`;
      return `n = 30, the real mail system: one example costs exhaustive search ${dur(H / RATE)}. ${lead} The search outlives the job; crossing out finishes in a blink.`;
    }

    function exploreRender() {
      $('n').value = st.n; $('n-out').textContent = String(st.n);
      ['n', 'next', 'run', 'flip', 'eight', 'pin'].forEach(k => { $(k).disabled = !st.predicted; });
      $('truth').disabled = !st.predicted || st.seen === 0;
      $('truth').setAttribute('aria-pressed', String(st.showTruth));
      $('key-truth').hidden = !st.showTruth;
      const n = st.n, left = st.h.reduce((a, b) => a + b, 0), r = risk();
      const parts = [line(`n = ${n} · ${2 * n} literals, ${left} still in · examples seen ${num(st.seen)} (${num(st.junk)} junk) · true risk ${r.toFixed(4)}`)];
      parts.push(line(`crossing out: ${num(st.A)} literal checks · exhaustive search: ${st.predicted ? `${sci(st.B)} evaluations, ${st.B ? dur(st.B / RATE) : 'none yet'}` : '?'}`));
      if (st.showTruth) parts.push(line(`the truth: ${st.truth.map(([i, v]) => litName(n, i, v)).join(' ∧ ')}`));
      $('result').replaceChildren(...parts);
      rich($('why'), !st.predicted ? 'Answer the question above to unlock the lab.' : st.event || 'Press “Next example” to feed one labelled message, or “Run 100”.');
      rich($('region'), st.predicted ? region() : '');
      $('key-pin').hidden = !st.pinned;
      $('compare').hidden = !st.pinned;
      if (st.pinned) {
        const P = st.pinned;
        rich($('compare'), `Pinned: n = ${P.n}, ${num(P.seen)} examples, crossing out ${num(P.A)} checks, exhaustive ${sci(P.B)}${P.A ? `, ratio ${sci(P.B / P.A)}` : ''}. Now: n = ${n}, ${num(st.seen)} examples, ${num(st.A)} against ${sci(st.B)}${st.A ? `, ratio ${sci(st.B / st.A)}` : ''}.`);
      }
      $('stage').setAttribute('aria-label', `Card of ${2 * n} literals, ${left} still in. Crossing out has made ${num(st.A)} checks; exhaustive search ${st.predicted ? sci(st.B) : 'is hidden'}; one week is ${sci(WEEK)}.`);
    }

    function eventFor(crossed, y, x, flipped) {
      const n = st.n, r = risk(), names = crossed.map(l => litName(n, l >> 1, l & 1));
      const tset = new Set(st.truth.map(([i, v]) => 2 * i + v));
      if (flipped) {
        const lost = crossed.filter(l => tset.has(l)).map(l => litName(n, l >> 1, l & 1));
        const what = names.length ? `It crossed out ${names.join(', ')}` : 'It crossed out nothing new';
        const hit = lost.length ? `, and ${lost.join(' and ')} belong${lost.length === 1 ? 's' : ''} to the truth` : (names.length ? ', none of them in the truth' : '');
        const tail = lost.length ? ' Crossed-out literals never come back, so the true risk can no longer reach 0: without realizability, crossing out literals is no longer guaranteed to be an ERM.' : ' Without realizability, crossing out literals is no longer guaranteed to be an ERM.';
        return `You fed a keep message labelled junk. ${what}${hit}.${tail}`;
      }
      const week = st.B > WEEK && st.B - (3 ** n + 1) <= WEEK ? ` Exhaustive search just passed one week of compute, on example ${st.seen}.` : '';
      if (!y) return `Keep: crossing out reads nothing for a keep example. Exhaustive search still checked all ${num(3 ** n + 1)} conjunctions on it.${week}`;
      const what = crossed.length ? `it falsified ${crossed.length} literal${crossed.length === 1 ? '' : 's'} (${names.slice(0, 8).join(', ')}${names.length > 8 ? ', …' : ''}), now crossed out` : 'it falsified nothing new';
      const done = r === 0 && st.flipped === 0 ? ' The conjunction now says junk exactly where the truth does: true risk 0.' : '';
      return `Junk: the head checked ${2 * n} literals and ${what}.${done}${week}`;
    }

    function step() {
      const [x, y] = draw1(), crossed = feed(x, y, false);
      st.event = eventFor(crossed, y, x, false); st.lastFlip = false;
      st.sweep = y ? 0 : 1; if (y) animate();
      render();
    }
    function run100() {
      st.fresh = new Set();
      const before = st.seen, wasWeek = st.B > WEEK;
      for (let i = 0; i < 100; i++) { const [x, y] = draw1(); feed(x, y, true); }
      st.sweep = 1; st.lastFlip = false;
      const r = risk();
      st.event = `100 more examples (${num(st.seen - before)} in all this run, ${num(st.junk)} junk so far). True risk ${r.toFixed(4)}.${!wasWeek && st.B > WEEK ? ' Exhaustive search passed one week of compute along the way.' : ''}${r === 0 && !st.flipped ? ' The conjunction matches the truth.' : ''}`;
      render();
    }
    function flip() {
      let x;
      do x = Array.from({ length: st.n }, () => (st.r() < 0.5 ? 1 : 0)); while (truthSays(x));
      st.flipped++;
      const crossed = feed(x, 1, false);
      st.event = eventFor(crossed, 1, x, true); st.lastFlip = true;
      st.sweep = 0; animate();
      render();
    }

    let tries = 0;
    function verdict() {
      const cs = CASES[st.round % CASES.length], rep = st.rep, m = st.m, nd = need(rep, cs), e = epsAt(rep, cs, m);
      const runtime = m * WORK[rep](cs.n) / RATE, inTime = runtime <= WEEK_S, inBudget = m <= cs.budget, enough = m >= nd, lean = m <= Math.floor(nd * SLACK);
      const ok = rep === 'cnf' && enough && inBudget && lean && inTime;
      return { rep, m, nd, e, runtime, inTime, inBudget, enough, lean, ok, id: ++tries };
    }
    function fixWhy() {
      const cs = CASES[st.round % CASES.length], run = st.run;
      if (!st.predicted) return 'Answer the question above to unlock the controls.';
      if (!run) return 'Choose a representation and a number of labels, then press “Train this week’s filter”.';
      const at = `At your ${num(run.m)} labels`;
      const g = `the guarantee covers true risk at most ε = ${epsText(run.e)}`;
      const D = demo(), lucky = run.rep === 'cnf' && !run.enough ? ` The scaled-down run below reaches true risk ${D.risk.cnf.toFixed(3)} on its 256 messages, but one good run is luck, not a promise.` : '';
      if (run.rep === 'conj') return `Cheap, and wrong: the security team’s rule is three conjunctions joined by OR, and no single conjunction is consistent with this week’s examples, so the guarantee says nothing. On the scaled-down run, the conjunction left after crossing out is wrong on ${(D.risk.conj * 100).toFixed(1)}% of messages.`;
      if (run.rep === 'dnf') return `${at}, ${g}${run.enough ? ', so the labels fit' : ` (needs at most ${cs.eps})`}. But the search would finish in about ${dur(run.runtime)}, and no proper learner is known to do better.`;
      if (run.rep === 'all') {
        if (!run.enough) return `The search takes ${dur(run.runtime)}, and the memorizer is fast. But ${at.toLowerCase()} ${g}, not ${cs.eps}: the class of all rules is so large that its guarantee needs labels by the billion.`;
        return `Certified, but ${num(run.m)} labels is ${num(run.m / cs.budget)} times the budget, about ${num(run.m / 5000000)} years of clicks at 5,000,000 a year.`;
      }
      if (!run.enough) return `The class is right, and the search takes ${dur(run.runtime)}. But ${at.toLowerCase()} ${g}, not ${cs.eps}.${lucky}`;
      if (!run.inBudget) return `Certified: ${g}. But ${num(run.m)} labels is past the ${num(cs.budget)} you have.`;
      if (!run.lean) return `Certified, within the budget, and the search takes ${dur(run.runtime)}. But ${num(run.m)} labels is more than 10% above the fewest the guarantee stands behind, and the labellers bill every click.`;
      return `Fixed. ${at}, ${g}, at most ${cs.eps}, with probability at least ${1 - cs.delta}. Crossing out literals over the clause features takes ${dur(run.runtime)}, well inside the week.`;
    }

    function fixRender() {
      const cs = CASES[st.round % CASES.length], run = st.run, done = run && st.shown >= 1;
      host.querySelectorAll('[data-rep]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.rep === st.rep)); b.disabled = !st.predicted; });
      ['labels', 'exact', 'train'].forEach(k => { $(k).disabled = !st.predicted; });
      $('labels').value = posOf(st.m);
      $('labels-out').textContent = num(st.m);
      if (document.activeElement !== $('exact')) $('exact').value = String(st.m);
      $('task-text').textContent = cs.text;
      const runtime = st.m * WORK[st.rep](cs.n) / RATE;
      const parts = [line(`${NAME[st.rep]} · n = ${cs.n} · log|H| = ${LOGH[st.rep](cs.n) < 1e6 ? LOGH[st.rep](cs.n).toFixed(1) : sci(LOGH[st.rep](cs.n))} · m = ${num(st.m)} labels`)];
      parts.push(line(st.predicted ? `runtime at m: ${dur(runtime)} (budget one week) · labels ${st.m <= cs.budget ? 'within' : 'past'} the ${num(cs.budget)} budget` : 'runtime at m: ?'));
      if (run) {
        const d = document.createElement('div');
        if (run.rep === 'conj') d.append(`last training: ${NAME[run.rep]}, ${num(run.m)} labels · no guarantee: no conjunction is consistent with the examples`); else {
        d.append(`last training: ${NAME[run.rep]}, ${num(run.m)} labels · guarantee ε = `);
        const v = document.createElement('span'); v.className = run.ok ? 'ok' : run.enough ? '' : 'changed'; v.textContent = epsText(run.e);
        d.append(v, ` (needs at most ${cs.eps})`); }
        parts.push(d);
        if (done && run.rep !== 'dnf') {
          const D = demo();
          parts.push(line(run.rep === 'cnf' ? `scaled-down run: ${num(D.kept)} of 8,192 literals over the clause features still in, true risk ${D.risk.cnf.toFixed(3)} on all 256 messages`
            : run.rep === 'all' ? `scaled-down run: ${D.distinct} distinct messages stored, ${D.unseen} never seen and labelled keep, true risk ${D.risk.all.toFixed(3)}`
              : `scaled-down run: ${D.conjKept.length} literals left, true risk ${D.risk.conj.toFixed(3)}`));
        }
      }
      $('result').replaceChildren(...parts);
      rich($('why'), fixWhy());
      const won = done && st.solved;
      $('win').hidden = !won;
      $('another').hidden = !won;
      if (won) {
        $('win-promise').replaceChildren('With probability at least ');
        const p = document.createElement('b'); p.textContent = String(1 - cs.delta);
        const e = document.createElement('b'); e.textContent = String(cs.eps);
        $('win-promise').append(p, ', the filter’s true risk is at most ', e, '.');
        const m = document.createElement('b'); m.textContent = num(run.m);
        const t = document.createElement('b'); t.textContent = dur(run.runtime);
        $('win-cost').replaceChildren(m, ` labels (the guarantee needs ${num(run.nd)}), trained in `, t, ' by crossing out literals over the clause features.');
        const f = st.first;
        $('win-story').textContent = f.id === run.id ? 'Fixed on the first try: the filter is learned as a 3-CNF, outside the class the security team wrote down, and it predicts just as well.'
          : `Your first try was ${NAME[f.rep]} with ${num(f.m)} labels${f.rep === 'dnf' ? `, a search of ${dur(f.runtime)}` : f.rep === 'all' ? `, a guarantee of ε = ${epsText(f.e)}` : f.rep === 'conj' ? ', with no guarantee at all' : `, a guarantee of ε = ${epsText(f.e)}`}. Learning in a larger class traded labels for time.`;
        document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' }));
      }
      $('stage').setAttribute('aria-label', `${NAME[st.rep]} with ${num(st.m)} labels against a budget of ${num(cs.budget)}; runtime ${dur(runtime)} against one week.${done && run.rep !== 'dnf' ? ' The scaled-down run has finished.' : ''}`);
    }

    function train() {
      st.run = verdict(); st.solved = st.run.ok;
      if (!st.first) st.first = st.run;
      st.shown = st.run.rep === 'dnf' ? 1 : 0;
      if (st.run.rep !== 'dnf') animate();
      render();
      if (st.solved && st.shown >= 1) $('another').focus({ preventScroll: true });
    }

    function render() {
      if (explore) exploreRender(); else fixRender();
      stage.resize();
    }

    if (explore) {
      ['task', 'fix-controls', 'another', 'win', 'key2'].forEach(k => { $(k).hidden = true; });
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      K.ask(q, {
        question: 'Predict first. Exhaustive search over conjunctions of 30 features checks all 3³⁰ + 1 of them on every example. At a billion checks a second, how many examples does it get through in one week?',
        options: [['few', 'Fewer than 3'], ['752', '752, all the guarantee asks for'], ['45k', 'About 45,000'], ['600k', 'About 600,000']], right: 'few',
        hints: {
          752: '752 is how many examples the guarantee asks for. Each one costs a check per conjunction, 3³⁰ + 1 checks. Would 752 of those fit in a week, about 6 × 10¹⁴ checks?',
          '45k': '45,120 is what crossing out literals spends on all 752 examples, 60 literal checks each. Exhaustive search checks every conjunction on every example instead.',
          '600k': '600,000 is about the seconds in a week, as if each example cost one second, a billion checks. How many checks does one example cost when every conjunction is checked?',
        },
        explain: '3³⁰ + 1 ≈ 2.06 × 10¹⁴ checks per example, and a week at 10⁹ a second is 6.05 × 10¹⁴ checks: 2.94 examples. The search is most of the way through the third example when the week runs out. Watch the exhaustive bar pass the week line on example 3.',
        onSolved: () => { st.predicted = true; render(); },
        focusAfter: () => $('next'),
      });
      $('n').addEventListener('input', () => { st.n = Number($('n').value); st.showTruth = false; freshWorld(); render(); });
      $('next').addEventListener('click', step);
      $('run').addEventListener('click', run100);
      $('flip').addEventListener('click', flip);
      $('truth').addEventListener('click', () => { st.showTruth = !st.showTruth; render(); });
      $('eight').addEventListener('click', () => {
        st.n = 4; freshWorld(); st.truth = [[0, 1], [3, 0]]; st.queue = EIGHT.slice(); st.showTruth = false;
        st.event = 'Loaded the worked example: truth F ∧ ¬N, and the eight messages queued in the table’s order. Press “Next example” eight times; the true risk goes 0.25, 0.1875, 0.125, 0.';
        render();
      });
      $('pin').addEventListener('click', () => { st.pinned = { n: st.n, seen: st.seen, A: st.A, B: st.B }; render(); });
      $('reset').addEventListener('click', () => { st.n = 30; st.showTruth = false; st.pinned = null; freshWorld(); render(); $('reset').focus(); });
    } else {
      ['explore-controls', 'pin', 'jump', 'key1', 'region'].forEach(k => { $(k).hidden = true; });
      ['task', 'fix-controls', 'key2'].forEach(k => { $(k).hidden = false; });
      $('reset').classList.add('quiet');
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      K.ask(q, {
        question: 'One prediction before you start. 2,070 labels are enough for 3-term DNF at 30 features. Suppose you learn through 3-CNF instead and keep those 2,070 labels. At δ = 0.01, what true risk ε does the guarantee then promise?',
        options: [['same', 'ε = 0.05, the same promise'], ['half', 'ε about 0.5'], ['past', 'ε about 115: past 1, no promise at all'], ['tiny', 'ε about 0.0004, a stronger promise']], right: 'past',
        hints: {
          same: '0.05 is what 2,070 labels buy 3-term DNF, whose log|H| is 3n log 3, about 99. The guarantee is (log|H| + log(1/δ))/m; what is log|H| for 3-CNF?',
          half: '0.5 would need log|H| near 1,000. For 3-CNF, log|H| = (2n)³ log 3. How big is (2n)³ at n = 30?',
          tiny: 'A smaller ε is a stronger promise. A larger class gets a weaker promise from the same labels, not a stronger one.',
        },
        explain: 'log|H| = (2n)³ log 3 = 216,000 × 1.0986 ≈ 237,300, plus log 100 ≈ 4.6, over 2,070 labels: ε ≈ 114.6. A true risk is at most 1, so the guarantee promises nothing. The larger class needs its labels.',
        onSolved: () => { st.predicted = true; render(); },
        focusAfter: () => host.querySelector('[data-rep="dnf"]'),
      });
      const changed = () => { st.run = null; st.solved = false; render(); };
      host.querySelectorAll('[data-rep]').forEach(b => b.addEventListener('click', () => { st.rep = b.dataset.rep; changed(); }));
      $('labels').addEventListener('input', () => { st.m = labelsAt(Number($('labels').value)); changed(); });
      $('exact').addEventListener('change', () => {
        const v = Math.round(Number($('exact').value));
        if (Number.isFinite(v) && v > 0) st.m = clamp(v, L_MIN, 1e11);
        $('exact').value = String(st.m);
        changed();
      });
      $('train').addEventListener('click', train);
      const fresh = () => { const cs = CASES[st.round % CASES.length]; Object.assign(st, { rep: 'dnf', m: need('dnf', cs), run: null, solved: false, first: null, shown: 1 }); };
      $('another').addEventListener('click', () => { st.round++; fresh(); render(); $('train').focus(); });
      $('reset').addEventListener('click', () => { fresh(); render(); $('reset').focus(); });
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
