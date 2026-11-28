/* Sieve drawing adapted from the iwrzwr visual archive, Rank Sieve (Selective Memory). MIT License, Copyright (c) 2026 Kagan Yaldizkaya. */
(() => {
  const K = window.Kit, DATA = window.LAB_DATA;
  const root = document.documentElement;
  const size = k => parseFloat(getComputedStyle(root).getPropertyValue(k));
  const f = (v, d = 3) => K.fmt(v, d);
  const num = n => n.toLocaleString('en-US');
  const pc = v => `${Math.round(v * 100)}%`;
  const tgt = v => f(v, String(v).length > 4 ? 3 : 2);
  const DELTA = DATA.delta, CAP = DATA.cap, STEPS = DATA.steps, LD = DATA.LD, CASES = DATA.cases;
  const REF = { team: DATA.ref[0], big: DATA.ref[1], one: DATA.ref[2] };
  const margin = (r, m) => Math.sqrt(Math.log(2 * r / DELTA) / (2 * m));
  const sizeFor = (e, r) => Math.ceil(Math.log(2 * r / DELTA) / (2 * e * e));
  const GRIDS = { every: Array.from({ length: 64 }, (_, i) => i + 1), doubling: [1, 2, 4, 8, 16, 32, 64], coarse: [1, 30, 60] };
  const GRID_NAME = { every: 'every-round', doubling: 'doubling', coarse: 'coarse' };
  const STREAK = 3, TEAM_MARGIN = margin(64, 200);

  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function draw(m, g) {
    const X = new Int8Array(m * 20), Y = new Int8Array(m);
    for (let i = 0; i < m; i++) {
      let rel = 0;
      for (let j = 0; j < 20; j++) { const b = g() < 0.5 ? 1 : 0; X[i * 20 + j] = 2 * b - 1; if (j < 7) rel += b; }
      Y[i] = g() < (rel >= 4 ? 0.9 : 0.1) ? 1 : -1;
    }
    return { X, Y, m };
  }

  function errs(steps, s, upto = steps.length) {
    const F = new Float64Array(s.m), out = new Float64Array(upto);
    for (let t = 0; t < upto; t++) {
      const [j, a] = steps[t]; let wrong = 0;
      for (let i = 0; i < s.m; i++) { F[i] += a * s.X[i * 20 + j]; if ((F[i] >= 0 ? 1 : -1) !== s.Y[i]) wrong++; }
      out[t] = wrong / s.m;
    }
    return out;
  }

  function boost(s, T = 64) {
    const m = s.m, w = new Float64Array(m).fill(1 / m), steps = [];
    for (let t = 0; t < T; t++) {
      let best = null;
      for (let j = 0; j < 20; j++) {
        let e1 = 0, e2 = 0;
        for (let i = 0; i < m; i++) { if (s.X[i * 20 + j] !== s.Y[i]) e1 += w[i]; else e2 += w[i]; }
        if (!best || e1 < best[0] - 1e-12) best = [e1, j, 1];
        if (e2 < best[0] - 1e-12) best = [e2, j, -1];
      }
      const [e, j, sg] = best, a = 0.5 * Math.log((1 - e) / e);
      steps.push([j, a * sg]);
      let sum = 0;
      for (let i = 0; i < m; i++) { w[i] *= Math.exp(-a * s.Y[i] * sg * s.X[i * 20 + j]); sum += w[i]; }
      for (let i = 0; i < m; i++) w[i] /= sum;
    }
    return steps;
  }

  function trueRisk(steps, T) {
    const A = new Float64Array(20);
    for (let t = 0; t < T; t++) A[steps[t][0]] += steps[t][1];
    const q = new Float64Array(8192);
    for (let k = 0; k < 8192; k++) { let s = 0; for (let j = 0; j < 13; j++) s += ((k >> j) & 1 ? 1 : -1) * A[7 + j]; q[k] = s; }
    q.sort();
    let risk = 0;
    for (let p = 0; p < 128; p++) {
      let s = 0, ones = 0;
      for (let j = 0; j < 7; j++) { const b = (p >> j) & 1; ones += b; s += (b ? 1 : -1) * A[j]; }
      let lo = 0, hi = 8192;
      while (lo < hi) { const mid = (lo + hi) >> 1; if (q[mid] + s >= 0) hi = mid; else lo = mid + 1; }
      const junk = (8192 - lo) / 8192, eta = ones >= 4 ? 0.9 : 0.1;
      risk += junk * (1 - eta) + (1 - junk) * eta;
    }
    return risk / 128;
  }

  const candidatesFor = r => (r === 1 ? [9] : Array.from({ length: r }, (_, i) => i + 1));

  function testDraw(r, m, g) {
    const s = draw(m, g), cand = candidatesFor(r), e = errs(STEPS, s, cand[cand.length - 1]);
    const te = cand.map(T => e[T - 1]);
    let k = 0; te.forEach((v, i) => { if (v < te[k]) k = i; });
    return { r, m, cand, te, k, T: cand[k], rep: te[k], tru: LD[cand[k] - 1] };
  }

  const LO = -0.1, HI = 0.15, BW = 0.005, NB = Math.round((HI - LO) / BW);
  function manyDraws(r, m, g, n = 500) {
    const hist = new Array(NB).fill(0); let sr = 0, st = 0, above = 0;
    for (let i = 0; i < n; i++) {
      const d = testDraw(r, m, g), gap = d.tru - d.rep;
      sr += d.rep; st += d.tru; if (d.tru > d.rep) above++;
      hist[Math.max(0, Math.min(NB - 1, Math.floor((gap - LO) / BW + 1e-9)))]++;
    }
    return { r, m, n, hist, rep: sr / n, tru: st / n, gap: (st - sr) / n, above: above / n };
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

  function caret(pen, x, y, color) { pen.line([[x - 5, y + 6], [x, y], [x + 5, y + 6]], color, 2); }

  function riskAxis(s, box, lo, hi, ticks, label) {
    const { pen, c } = s, fig = size('--text-fig');
    const Y = v => box.y + box.h * (1 - (v - lo) / (hi - lo));
    ticks.forEach(v => {
      pen.line([[box.x, Y(v)], [box.x + box.w, Y(v)]], c.rule, 1, v === lo ? [] : [3, 4]);
      pen.text(f(v, 1), box.x - 6, Y(v) + 4, { align: 'right', color: c.soft, size: fig });
    });
    pen.text(label, box.x - 30, box.y - 12, { align: 'left', color: c.soft, size: fig });
    return Y;
  }

  function sieve(s, box, items, opts) {
    const { pen, c } = s, fig = size('--text-fig');
    const Y = riskAxis(s, box, 0, 0.5, [0, 0.1, 0.2, 0.3, 0.4, 0.5], opts.title);
    const n = items.length, pitch = box.w / n, X = i => box.x + pitch * (i + 0.5);
    const order = items.map((_, i) => i).filter(i => i !== opts.k).sort((a, b) => items[b].v - items[a].v || b - a);
    const gone = opts.k === null ? 0 : Math.floor(order.length * Math.min(1, opts.u));
    const out = new Set(order.slice(0, gone));
    const r = Math.max(1.6, Math.min(4.5, pitch * 0.32));
    items.forEach((it, i) => {
      const x = X(i);
      if (it.truth !== undefined) {
        if (it.v !== undefined) pen.line([[x, Y(it.truth)], [x, Y(it.v)]], c.soft, 1, [], out.has(i) ? 0.25 : 0.7);
        pen.ring(x, Y(it.truth), r, c.soft, 1.2);
      }
      if (it.v === undefined) return;
      const win = i === opts.k && opts.u >= 1;
      pen.dot(x, Y(it.v), r, win ? c.accent : c.ink, out.has(i) ? 0.16 : 0.92);
      if (!out.has(i) && opts.k !== null && opts.u < 1) pen.line([[x - 3, box.y - 4], [x + 3, box.y - 4]], c.ink, 1, [], 0.5);
    });
    if (opts.k !== null && opts.u >= 1) {
      const x = X(opts.k), it = items[opts.k];
      pen.ring(x, Y(it.v), r + 4, c.accent, 2);
      caret(pen, x, box.y + box.h + 4, c.accent);
      const right = x > box.x + box.w * 0.6, al = right ? 'right' : 'left', tx = right ? x + 4 : x - 4;
      pen.line([[x, Y(it.v) - r - 5], [x, Y(0.4)]], c.accent, 1, [2, 3]);
      pen.text(opts.label(it), tx, Y(0.46), { align: al, color: c.accentInk, size: fig, weight: 600 });
      if (it.truth !== undefined && opts.showTruth) pen.text(`true risk ${f(it.truth)}`, tx, Y(0.415), { align: al, color: c.ink, size: fig });
    }
    const first = items[0].T, last = items[n - 1].T;
    if (n <= 8) items.forEach((it, i) => pen.text(String(it.T), X(i), box.y + box.h + 24, { color: c.soft, size: fig }));
    else {
      pen.text(String(first), X(0), box.y + box.h + 24, { color: c.soft, size: fig });
      pen.text(String(last), X(n - 1), box.y + box.h + 24, { color: c.soft, size: fig });
    }
    pen.text('rounds T', box.x + box.w / 2, box.y + box.h + 24, { color: c.soft, size: fig });
  }

  function histogram(s, box, d, pin) {
    const { pen, c } = s, fig = size('--text-fig');
    const X = v => box.x + box.w * (v - LO) / (HI - LO);
    pen.text('true risk minus reported, per draw', box.x, box.y - 12, { align: 'left', color: c.soft, size: fig });
    pen.line([[box.x, box.y + box.h], [box.x + box.w, box.y + box.h]], c.rule, 1);
    [-0.1, -0.05, 0, 0.05, 0.1, 0.15].forEach(v => {
      pen.line([[X(v), box.y + box.h], [X(v), box.y + box.h + 4]], c.soft, 1);
      if (box.w > 300 || [-0.1, 0, 0.1].includes(v)) pen.text(v === 0 ? '0' : f(v, 2), X(v), box.y + box.h + 17, { align: v === HI ? 'right' : v === LO ? 'left' : 'center', color: c.soft, size: fig });
    });
    pen.line([[X(0), box.y], [X(0), box.y + box.h]], c.ink, 1.5, [5, 4]);
    pen.text('honest: 0', X(0) - 5, box.y + 12, { align: 'right', color: c.ink, size: fig });
    if (!d && !pin) { pen.text('Draw 500 test sets to fill this', box.x + box.w / 2, box.y + box.h / 2, { color: c.soft, size: size('--text-micro'), font: 'ui' }); return; }
    const top = Math.max(1, ...(d ? d.hist : []), ...(pin ? pin.hist : [])) / 0.7;
    const bw = box.w / NB;
    if (d) d.hist.forEach((n, i) => { if (n) pen.rect(box.x + i * bw + 0.5, box.y + box.h - box.h * n / top, Math.max(1, bw - 1), box.h * n / top, c.soft, 0.75); });
    if (pin) {
      const pts = [];
      pin.hist.forEach((n, i) => { const y = box.y + box.h - box.h * n / top; pts.push([box.x + i * bw, y], [box.x + (i + 1) * bw, y]); });
      pen.line(pts, c.input, 1.5, [4, 3]);
      pen.line([[X(pin.gap), box.y], [X(pin.gap), box.y + box.h]], c.input, 2, [6, 4]);
    }
    if (d) {
      pen.line([[X(d.gap), box.y], [X(d.gap), box.y + box.h]], c.accent, 2.5);
      pen.text(`average gap ${f(d.gap)}`, X(d.gap) + 6, box.y + 30, { align: 'left', color: c.accentInk, size: fig, weight: 600 });
    }
  }

  function mount(host, mode) {
    host.replaceChildren(document.getElementById('ms-lab').content.cloneNode(true));
    const uid = `${host.id}-`, $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    const explore = mode === 'explore', canvas = $('stage');
    const st = explore
      ? { predicted: false, r: 60, m: 200, one: null, many: null, pinned: null, busy: false, u: 1, seed: 1 }
      : { predicted: false, seq: 0, attempt: 0, grid: 'every', val: '0', test: '200', run: null, verdict: null, failed: false, streak: 0, passes: [], solved: false, bad: false, u: 1, busy: false };

    const caseOf = () => CASES[st.seq % CASES.length];
    const weekNo = () => st.seq + 1;
    const parseN = v => { const t = String(v).trim().replace(/,/g, ''); return /^\d+$/.test(t) ? Number(t) : NaN; };

    const exLayout = w => (w >= 640
      ? { sieve: { x: 44, y: 34, w: Math.round(w * 0.55) - 60, h: 196 }, hist: { x: Math.round(w * 0.55) + 20, y: 34, w: w - Math.round(w * 0.55) - 36, h: 196 } }
      : { sieve: { x: 44, y: 34, w: w - 60, h: 180 }, hist: { x: 16, y: 304, w: w - 32, h: 140 } });
    const heightFor = w => (explore ? (w >= 640 ? 290 : 490) : (w >= 640 ? 420 : 466));

    function drawExplore(s) {
      const { pen, c, w } = s, L = exLayout(w);
      if (st.busy) { pen.text('Drawing 500 test sets…', w / 2, 140, { color: c.soft, size: size('--text-micro'), font: 'ui' }); return; }
      const cand = candidatesFor(st.r), d = st.one && st.one.r === st.r && st.one.m === st.m ? st.one : null;
      const items = cand.map((T, i) => ({ T, truth: LD[T - 1], v: d ? d.te[i] : undefined }));
      sieve(s, L.sieve, items, { k: d ? d.k : null, u: st.u, title: w >= 640 ? 'risk of each candidate on this test set' : 'risk on this test set', showTruth: true, label: it => `reported ${f(it.v)}` });
      const many = st.many && st.many.r === st.r && st.many.m === st.m ? st.many : null;
      histogram(s, L.hist, many, st.pinned);
    }

    function drawFix(s) {
      const { pen, c, w } = s, fig = size('--text-fig'), cs = caseOf(), run = st.run;
      const B = { x: 16, y: 26, w: w - 32, h: 22 };
      const mv = run ? run.mv : parseN(st.val), mt = run ? run.mt : parseN(st.test);
      pen.text(`week ${weekNo()}: ${num(cs.budget)} labels`, B.x, 14, { align: 'left', color: c.soft, size: fig });
      if (mv >= 0 && mt >= 1 && mv + mt < cs.budget) {
        const n = cs.budget - mv - mt, X = v => B.x + B.w * v / cs.budget;
        pen.rect(X(0), B.y, X(n) - X(0), B.h, c.paper2, 1);
        if (mv) pen.rect(X(n), B.y, X(n + mv) - X(n), B.h, c.inputSoft, 1);
        pen.rect(X(n + mv), B.y, X(cs.budget) - X(n + mv), B.h, c.inputSoft, 0.55);
        [n, n + mv].forEach(v => pen.line([[X(v), B.y - 3], [X(v), B.y + B.h + 3]], c.input, 2));
        pen.line([[B.x, B.y], [B.x + B.w, B.y], [B.x + B.w, B.y + B.h], [B.x, B.y + B.h], [B.x, B.y]], c.rule, 1);
        if (w >= 480) pen.text(`training ${num(n)} · validation ${num(mv)} · test ${num(mt)}`, B.x, B.y + B.h + 17, { align: 'left', color: c.ink, size: fig });
        else { pen.text(`training ${num(n)}`, B.x, B.y + B.h + 17, { align: 'left', color: c.ink, size: fig }); pen.text(`validation ${num(mv)} · test ${num(mt)}`, B.x, B.y + B.h + 33, { align: 'left', color: c.ink, size: fig }); }
      }
      const S = { x: 44, y: w >= 480 ? 112 : 126, w: w - 60, h: w >= 640 ? 140 : 150 };
      const grid = run ? run.grid : st.grid, cand = GRIDS[grid];
      const items = cand.map((T, i) => ({ T, v: run ? run.cand[i] : undefined }));
      sieve(s, S, items, { k: run ? run.k : null, u: st.u, title: run ? (w >= 560 ? `the ${GRID_NAME[grid]} grid’s ${cand.length} candidates on the ${run.mv ? 'validation' : 'test'} set` : `${cand.length} candidates on the ${run.mv ? 'validation' : 'test'} set`) : `the ${GRID_NAME[grid]} grid: ${cand.length} candidates`, label: it => `chosen: T = ${it.T}` });
      const R = { x: 44, y: S.y + S.h + 76, w: w - 72, h: 30 }, lo = 0, hi = 0.3, X = v => R.x + R.w * (Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo);
      pen.text('the report and its margin', R.x - 30, R.y - 26, { align: 'left', color: c.soft, size: fig });
      pen.line([[R.x, R.y + R.h], [R.x + R.w, R.y + R.h]], c.rule, 1);
      [0, 0.1, 0.2, 0.3].forEach(v => { pen.line([[X(v), R.y + R.h], [X(v), R.y + R.h + 4]], c.soft, 1); pen.text(f(v, 1), X(v), R.y + R.h + 17, { color: c.soft, size: fig }); });
      pen.line([[X(CAP), R.y - 2], [X(CAP), R.y + R.h]], c.ink, 1.5, [5, 4]);
      if (run && st.u >= 1) {
        const pass = st.verdict && st.verdict.kind === 'pass', y = R.y + R.h / 2;
        pen.line([[X(run.Lt - run.rep), y - 6], [X(run.Lt - run.rep), y + 6]], c.ink, 2);
        pen.line([[X(run.Lt + run.rep), y - 6], [X(run.Lt + run.rep), y + 6]], pass ? c.ok : c.ink, 2);
        pen.line([[X(run.Lt - run.rep), y + 6], [X(run.Lt + run.rep), y + 6]], c.ink, 2);
        pen.dot(X(run.Lt), y, 4.5, c.accent);
        pen.ring(X(run.LD), y, 6, pass ? c.ok : c.soft, 2);
        const right = X(run.Lt + run.rep) > R.x + R.w * 0.7;
        pen.text(`certified ${f(run.Lt + run.rep)}`, X(run.Lt + run.rep) + (right ? -8 : 8), R.y - 6, { align: right ? 'right' : 'left', color: pass ? c.ok : c.ink, size: fig, weight: 600 });
      } else pen.text('0.20 allowed', X(CAP) + 6, R.y + 10, { align: 'left', color: c.ink, size: fig });
    }

    const stage = K.stage(canvas, s => (explore ? drawExplore(s) : drawFix(s)), { height: heightFor });
    const loop = K.loop(host, dt => {
      st.u = Math.min(1, st.u + dt / 1.3);
      stage.redraw();
      if (st.u >= 1) { loop.stop(); render(); }
    });
    function animate() { if (K.reduced.matches) { st.u = 1; return; } st.u = 0; loop.start(); }

    function plateau(r) {
      const v = LD.slice(8, r);
      return [Math.min(...v), Math.max(...v)];
    }

    function exploreWhy() {
      if (!st.predicted) return 'Answer the question above to open the lab. It starts on the team’s case: sixty candidates, 200 test messages.';
      const parts = [], r = st.r, m = st.m;
      if (r === 1) parts.push('One candidate, T = 9, fixed before the test set was drawn. Nothing is chosen, so its test error is an honest measurement: over many draws it averages the true risk, 0.200, and lands below it about as often as above.');
      else if (r < 9) {
        const lo = Math.min(...LD.slice(0, r));
        parts.push(`With T = 1 to ${r} the true risks still differ a lot, from ${f(LD[0])} down to ${f(lo)}, so a test set mostly tells the poor filters from the good ones. Compare the average gap here with r = 60.`);
      } else {
        const [lo, hi] = plateau(r);
        parts.push(`From T = 9 on the true risks sit on a plateau between ${f(lo)} and ${f(hi)}, so the test set is choosing among near equals by their noise: the winner is the one whose noise happened to be most negative.`);
      }
      if (m === 50) parts.push('Fifty messages: each test error moves in steps of 0.02, and the noise is large.');
      else if (m === 200) parts.push('Two hundred messages, the team’s test set.');
      else if (m === 1000) parts.push('A thousand messages, the end of the slider: much less noise per test error.');
      const d = st.one && st.one.r === r && st.one.m === m ? st.one : null;
      const many = st.many && st.many.r === r && st.many.m === m ? st.many : null;
      if (!d && !many) parts.push('Draw a test set to watch the sieve keep the smallest test error, or draw 500 to see the average.');
      if (d && st.u >= 1) parts.push(`This draw: ${r === 1 ? 'the only candidate' : 'the winner'} is T = ${d.T}, reported ${f(d.rep)} against a true risk of ${f(d.tru)}, ${d.tru > d.rep ? `${f(d.tru - d.rep)} too optimistic` : d.tru < d.rep ? `${f(d.rep - d.tru)} too pessimistic, which happens` : 'exactly right this time'}.`);
      if (many) parts.push(`Over ${many.n} test sets the reported number averages ${f(many.rep)} and the winner’s true risk ${f(many.tru)}: ${Math.abs(many.gap) < 0.002 ? 'no gap to speak of' : `a gap of ${f(many.gap)}`}, with the truth above the report in ${pc(many.above)} of draws.`);
      return parts.join(' ');
    }

    function exploreRender() {
      const on = st.predicted;
      $('r').value = String(st.r); $('r-out').textContent = String(st.r);
      $('m').value = String(st.m); $('m-out').textContent = num(st.m);
      ['r', 'm', 'draw', 'many', 'pin', 'reset'].forEach(k => { $(k).disabled = !on || st.busy; });
      const many = st.many && st.many.r === st.r && st.many.m === st.m ? st.many : null;
      $('pin').disabled = !on || st.busy || !many;
      $('key-pin').hidden = !st.pinned;
      const lines = [];
      const d = st.one && st.one.r === st.r && st.one.m === st.m ? st.one : null;
      if (!on) lines.push(div(['locked until you predict']));
      else if (st.busy) lines.push(div(['drawing…']));
      else {
        lines.push(div([d && st.u >= 1 ? `one test set: winner T = ${d.T} · reported ${f(d.rep)} · true ${f(d.tru)}` : `r = ${st.r} · ${num(st.m)} test messages · no test set drawn yet`]));
        if (many) lines.push(div([`${many.n} test sets: average reported ${f(many.rep)} · average true ${f(many.tru)} · gap `, ['span', f(many.gap), 'changed']]));
      }
      $('result').replaceChildren(...lines);
      $('why').textContent = exploreWhy();
      $('compare').hidden = !st.pinned;
      if (st.pinned) {
        const p = st.pinned;
        $('compare').textContent = `Pinned: r = ${p.r}, ${num(p.m)} test messages, average gap ${f(p.gap)}, truth above the report in ${pc(p.above)}.${many ? ` Now: r = ${many.r}, ${num(many.m)} test messages, average gap ${f(many.gap)}, ${pc(many.above)}.` : ''}`;
      }
      canvas.setAttribute('aria-label', d ? `Sixty-four or fewer candidates sieved by test error: ${st.r} candidates on ${st.m} messages, winner T = ${d.T}, reported ${f(d.rep)}, true risk ${f(d.tru)}.${many ? ` Histogram of ${many.n} draws, average gap ${f(many.gap)}.` : ''}` : `True risks of the ${st.r} candidates; no test set drawn yet.`);
    }

    function judge(cs, grid, mv, mt) {
      const r = GRIDS[grid].length, sep = mv > 0;
      const rep = sep ? margin(1, mt) : margin(r, mt);
      const slack = 2 * (sep ? margin(r, mv) : margin(r, mt));
      const needT = sep ? sizeFor(cs.report, 1) : Math.max(sizeFor(cs.report, r), sizeFor(cs.slack / 2, r));
      const needV = sep ? sizeFor(cs.slack / 2, r) : 0;
      const base = { r, sep, rep, slack };
      if (rep > cs.report + 1e-12) return { ...base, kind: 'report' };
      if (slack > cs.slack + 1e-12) return { ...base, kind: 'slack' };
      const bigT = mt > Math.floor(needT * 1.02), bigV = mv > Math.floor(needV * 1.02);
      if (bigT || bigV) return { ...base, kind: 'waste', bigT, bigV };
      return { ...base, kind: 'margins', rate: cs.configs[`${grid}/${sep ? 'separate' : 'reuse'}`].rate };
    }

    function week(grid, mv, mt) {
      const cs = caseOf(), n = cs.budget - mv - mt, cand = GRIDS[grid];
      const g = rng(7919 * (st.seq + 1) + 104729 * (st.attempt + 1));
      const steps = boost(draw(n, g));
      const te = errs(steps, draw(mt, g)), ev = mv ? errs(steps, draw(mv, g)) : te;
      const vals = cand.map(T => ev[T - 1]);
      let k = 0; vals.forEach((v, i) => { if (v < vals[k]) k = i; });
      const T = cand[k];
      return { grid, mv, mt, n, cand: vals, k, T, Lv: ev[T - 1], Lt: te[T - 1], LD: trueRisk(steps, T) };
    }

    function ship(again = false) {
      const mv = parseN(st.val), mt = parseN(st.test), cs = caseOf();
      if (!(mv >= 0 && mt >= 1 && cs.budget - mv - mt >= 100)) { st.bad = true; render(); return; }
      if (again) st.attempt++;
      const v = judge(cs, st.grid, mv, mt);
      st.busy = true; render();
      setTimeout(() => {
        const run = week(st.grid, mv, mt);
        run.rep = v.rep; run.slack = v.slack;
        const cert = run.Lt + v.rep;
        let kind = v.kind;
        if (kind === 'margins') kind = v.rate < 0.95 ? (cert <= CAP + 1e-12 ? 'lucky' : 'weak') : (cert <= CAP + 1e-12 ? 'pass' : 'unlucky');
        st.run = run; st.verdict = { ...v, kind, cert, first: !st.failed };
        if (kind === 'pass') {
          if (!st.failed) st.streak++; else st.streak = 0;
          st.passes.push({ week: weekNo(), grid: st.grid, mv, mt, run, rep: v.rep });
          if (st.streak >= STREAK) st.solved = true;
        } else if (kind !== 'unlucky') { st.failed = true; st.streak = 0; }
        st.attempt++;
        st.busy = false;
        animate();
        render();
      }, 30);
    }

    function fixWhy() {
      const cs = caseOf(), v = st.verdict, run = st.run;
      if (!st.predicted) return 'Answer the question above to unlock the split.';
      if (st.bad) return `Type whole numbers: validation from 0, test from 1, and leave at least 100 of the ${num(cs.budget)} labels for training.`;
      if (st.busy) return '';
      if (!v) return 'Choose a grid, type the two sizes, and ship. The lab shows nothing before you ship, so work the margins out first. The first wrong ship of a week restarts the streak.';
      if (st.u < 1) return '';
      const again = ' Not shipped, so the streak starts again.';
      const judged = v.sep ? '' : ` The test set chose among ${v.r} filters, so its margin is charged for all ${v.r}.`;
      if (v.kind === 'report') return `Your reported number could be off by ${f(v.rep)}, more than the ${tgt(cs.report)} the manager allows.${judged} The test set is too small for the claim.${again}`;
      if (v.kind === 'slack') return `The chosen filter is only guaranteed within ${f(v.slack)} of the best candidate, more than the ${tgt(cs.slack)} the manager allows. The set that chooses is charged for ${v.r} candidates and is too small for that.${again}`;
      if (v.kind === 'waste') {
        const which = v.bigT && v.bigV ? 'both checking sets are' : v.bigT ? 'the test set is' : 'the validation set is';
        return `The margins hold (report within ${f(v.rep)}, selection within ${f(v.slack)}), but ${which} bigger than they need to be, and those labels could have trained the filter. The manager ships only the smallest sets that meet the margins, give or take 2%.${again}`;
      }
      const cert = f(v.cert);
      const why = run.grid === 'coarse' ? 'The coarse grid’s three candidates can all miss the rounds where this training sequence does best.' : `Trained on only ${num(run.n)} labels, the filter itself is too weak.`;
      if (v.kind === 'weak') return `The margins are honest and as small as they can be, but this week’s filter certifies ${cert}, above 0.20. ${why} At this split only ${pc(v.rate)} of weeks certify at most 0.20.${again}`;
      if (v.kind === 'lucky') return `This week certifies ${cert}, but that is this week. At this split only ${pc(v.rate)} of weeks certify at most 0.20, and the manager wants a split that does in at least 95% of weeks, the same confidence as the margins. ${why}${again}`;
      if (v.kind === 'unlucky') return `Your split is right: at this split ${pc(v.rate)} of weeks certify at most 0.20. This week was one of the rest, certifying ${cert}. An unlucky week does not count against you: run this week again.`;
      const head = `Shipped: the report is ${f(run.Lt)} ± ${f(v.rep)}, so the true risk is at most ${cert} with probability 95%, and the chosen filter is within ${f(v.slack)} of the best candidate.`;
      if (st.solved) return head;
      if (!v.first) return `${head} This week had a wrong ship first, so it does not count toward the streak; the next week starts it again.`;
      return `${head} ${st.streak} of ${STREAK} in a row.`;
    }

    let counting = 0;
    function countDown(el, from, to, id) {
      if (el.dataset.run === String(id)) return;
      el.dataset.run = String(id);
      cancelAnimationFrame(counting);
      if (K.reduced.matches) { el.textContent = f(to); return; }
      const t0 = performance.now(), span = 1100;
      const step = now => {
        const u = Math.min(1, (now - t0) / span), e = 1 - (1 - u) ** 3;
        el.textContent = f(from + (to - from) * e);
        if (u < 1) counting = requestAnimationFrame(step);
      };
      counting = requestAnimationFrame(step);
    }

    function fixRender() {
      const cs = caseOf(), on = st.predicted, v = st.verdict, done = v && v.kind === 'pass';
      $('task-text').textContent = `Week ${weekNo()}: users labelled ${num(cs.budget)} messages. The report must be within ${tgt(cs.report)} of the shipped filter’s true risk and the shipped filter within ${tgt(cs.slack)} of the best candidate, each with probability 95%, and the certified risk (report plus its margin) must be at most 0.20.`;
      $('task-rules').textContent = 'The manager ships only the smallest checking sets that meet the margins, give or take 2%, so every other label trains the filter, and only a split that certifies at most 0.20 in at least 95% of weeks. Three weeks in a row, each shipped on the first try, and the filter ships for good.';
      $('streak').textContent = st.solved ? `Shipped in a row: ${STREAK} of ${STREAK}.` : `Week ${weekNo()} · shipped in a row: ${st.streak} of ${STREAK}`;
      host.querySelectorAll('[data-grid]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.grid === st.grid)); b.disabled = !on || done || st.busy; });
      ['val', 'test'].forEach(k => { const el = $(k); if (el.value !== st[k]) el.value = st[k]; el.disabled = !on || done || st.busy; el.setAttribute('aria-invalid', String(Boolean(on && st.bad))); });
      const mv = parseN(st.val), mt = parseN(st.test);
      $('train-out').textContent = mv >= 0 && mt >= 0 && cs.budget - mv - mt >= 0 ? num(cs.budget - mv - mt) : '?';
      $('ship').disabled = !on || done || st.busy || (v && v.kind === 'unlucky');
      $('again').hidden = !(v && v.kind === 'unlucky');
      $('advance').hidden = !(done && !st.solved);
      $('another').hidden = !st.solved;
      $('reset').disabled = !on || done || st.busy;
      const lines = [], run = st.run;
      if (!on) lines.push(div(['locked until you predict']));
      else if (st.busy) lines.push(div(['training this week’s filter…']));
      else if (run && st.u >= 1) {
        lines.push(div([`trained on ${num(run.n)} · chose T = ${run.T} among ${GRIDS[run.grid].length} candidates on the ${run.mv ? 'validation' : 'test'} set (${f(run.Lv)})`]));
        lines.push(div([`report ${f(run.Lt)} ± ${f(run.rep)} · certified ${f(run.Lt + run.rep)} · selection within ${f(run.slack)}`]));
        lines.push(div([`true risk of the shipped filter: ${f(run.LD)}`]));
        const k = v.kind;
        lines.push(k === 'pass' ? div([['span', 'shipped', 'k-pass']]) : k === 'unlucky' ? div([['span', 'right split, unlucky week: run it again', 'changed']])
          : div([['span', { report: 'not shipped: report margin too wide', slack: 'not shipped: selection margin too wide', waste: 'not shipped: checking sets bigger than needed', weak: 'not shipped: certified above 0.20', lucky: 'not shipped: certified this week only by luck' }[k], 'changed']]));
      } else lines.push(div(['nothing shipped this week yet']));
      $('result').replaceChildren(...lines);
      $('why').textContent = fixWhy();
      $('win').hidden = !st.solved;
      if (st.solved) {
        const last = st.passes.slice(-STREAK);
        $('win-weeks').textContent = `Three weeks in a row, each shipped on the first try: ${last.map(p => `week ${p.week}, ${GRID_NAME[p.grid]} grid, validation ${num(p.mv)}, test ${num(p.mt)}`).join('; ')}.`;
        const lp = last[last.length - 1];
        countDown($('win-now'), TEAM_MARGIN, lp.rep, st.passes.length);
        $('win-story').textContent = `This week’s filter reported ${f(lp.run.Lt)} and certified ${f(lp.run.Lt + lp.rep)}; its true risk is ${f(lp.run.LD)}, inside the bracket. When next month’s complaints come in, they will match the report.`;
        document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' }));
      }
      canvas.setAttribute('aria-label', run && st.u >= 1 ? `Week ${weekNo()}: training ${run.n}, validation ${run.mv}, test ${run.mt}; chose T = ${run.T}; report ${f(run.Lt)} plus or minus ${f(run.rep)}, certified ${f(run.Lt + run.rep)} against 0.20; true risk ${f(run.LD)}.` : `Week ${weekNo()}: ${num(cs.budget)} labels, nothing shipped yet.`);
    }

    function render() { if (explore) exploreRender(); else fixRender(); stage.resize(); }

    if (explore) {
      $('key-fix').hidden = true;
      ['task', 'fix-controls', 'advance', 'another', 'win', 'again'].forEach(k => { $(k).hidden = true; });
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      const T = REF.team, B = REF.big;
      K.ask(q, {
        question: `Predict first. With sixty candidates and 200 test messages, the team’s procedure reports a number about ${f(T.gap, 2)} below the winner’s true risk, on average. Keep the sixty candidates and give the test set five times the messages, 1,000. What happens to that average gap?`,
        options: [['same', 'It stays about the same: the gap comes from choosing, not from the size of the set'], ['shrinks', 'It shrinks, but the reported number is still too low on average'], ['zero', 'It vanishes: 1,000 messages measure every filter accurately'], ['flips', 'It turns around: the reported number is now too high on average']],
        right: 'shrinks',
        hints: {
          same: 'Each test error is the true risk plus noise, and the noise of an average over 1,000 messages is smaller than over 200: lesson 4’s Hoeffding bound shrinks with the number of messages. The winner’s curse feeds on that noise.',
          zero: 'Smaller noise is still noise. Sixty candidates whose true risks sit within a few hundredths of each other: is the smallest test error still the one whose noise happened to be most negative?',
          flips: 'Picking the smallest of many numbers can only pull the pick down. Can choosing the minimum make the winner look worse than it is, on average?',
        },
        explain: `Over 20,000 simulated test sets the average gap falls from ${f(T.gap)} at 200 messages to ${f(B.gap)} at 1,000, about a fifth, yet the reported number is still too low on average, and the truth sits above it in ${pc(B.above)} of draws. Two things shrink at once: each test error is less noisy, and the winner is more often one of the truly good filters. Neither removes the bias while one set both chooses and grades. Draw 500 at each size and see.`,
        onSolved: () => { st.predicted = true; render(); },
        focusAfter: () => $('draw'),
      });
      const changed = () => { st.u = 1; render(); };
      $('r').addEventListener('input', () => { st.r = Number($('r').value); changed(); });
      $('m').addEventListener('input', () => { st.m = Number($('m').value); changed(); });
      $('draw').addEventListener('click', () => { st.one = testDraw(st.r, st.m, rng(st.seed++)); animate(); render(); });
      $('many').addEventListener('click', () => {
        st.busy = true; render();
        setTimeout(() => { st.many = manyDraws(st.r, st.m, rng(100000 + st.seed++)); st.busy = false; render(); }, 30);
      });
      $('pin').addEventListener('click', () => { const m = st.many; if (m) { st.pinned = { r: m.r, m: m.m, hist: m.hist.slice(), gap: m.gap, above: m.above }; render(); } });
      $('reset').addEventListener('click', () => { Object.assign(st, { r: 60, m: 200, one: null, many: null, pinned: null, u: 1 }); render(); $('reset').focus(); });
    } else {
      $('key-ex').hidden = true; $('key-fix').hidden = false;
      ['explore-controls', 'pin', 'jump'].forEach(k => { $(k).hidden = true; });
      ['task', 'fix-controls'].forEach(k => { $(k).hidden = false; });
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      K.ask(q, {
        question: 'One prediction before your first split. Take the doubling grid, seven candidates, and give the validation set nothing, so the test set both chooses the filter and reports its number. Charged honestly for that, how many of the 2,500 labels are left to train on, if the report must be within 0.05 and the chosen filter within 0.1 of the best candidate?',
        options: [['192', '192'], ['635', '635'], ['1373', '1,373'], ['1762', '1,762']],
        right: '1373',
        hints: {
          192: '192 is what all 64 candidates leave with a separate validation set and test set. Here there are seven candidates and one set.',
          635: '635 is what the doubling grid leaves with a separate validation set (1,127) and test set (738). Here one set does both jobs: what must it be charged for?',
          1762: '2,500 − 738 charges the test set for one filter. It chose among seven, so its margin has to cover all seven at once.',
        },
        explain: 'Choosing and reporting on one set is honest when the margin covers all seven candidates. A margin of 0.05 over seven needs m ≥ log(2 · 7/0.05)/(2 · 0.05²) = log 280/0.005 ≈ 1,126.9, so 1,127 labels; then the report is within 0.05 and the chosen filter within 2 × 0.05 = 0.1 of the best. That leaves 2,500 − 1,127 = 1,373 to train on, more than twice the 635 of the separate split. Every week the numbers change, and the manager wants the smallest sets that meet them.',
        onSolved: () => { st.predicted = true; render(); },
        focusAfter: () => $('val'),
      });
      const edit = () => { st.bad = false; if (st.verdict && st.verdict.kind !== 'pass') { st.verdict = null; st.run = null; } render(); };
      $('val').addEventListener('input', () => { st.val = $('val').value; edit(); });
      $('test').addEventListener('input', () => { st.test = $('test').value; edit(); });
      ['val', 'test'].forEach(k => $(k).addEventListener('keydown', e => { if (e.key === 'Enter' && !$('ship').disabled) ship(); }));
      host.querySelectorAll('[data-grid]').forEach(b => b.addEventListener('click', () => { st.grid = b.dataset.grid; edit(); }));
      $('ship').addEventListener('click', () => ship());
      $('again').addEventListener('click', () => ship(true));
      const load = () => { Object.assign(st, { attempt: 0, run: null, verdict: null, failed: false, bad: false, u: 1 }); };
      $('advance').addEventListener('click', () => { st.seq++; load(); render(); $('val').focus(); });
      $('another').addEventListener('click', () => { st.seq = STREAK * (Math.floor(st.seq / STREAK) + 1); Object.assign(st, { streak: 0, solved: false, passes: [] }); load(); render(); $('val').focus(); });
      $('reset').addEventListener('click', () => { Object.assign(st, { grid: 'every', val: '0', test: '200', run: null, verdict: null, bad: false, u: 1 }); render(); $('reset').focus(); });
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
