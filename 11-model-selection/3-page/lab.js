/* Sieve drawing adapted from the iwrzwr visual archive, Rank Sieve (Selective Memory). MIT License, Copyright (c) 2026 Kagan Yaldizkaya. */
(() => {
  const K = window.Kit, DATA = window.LAB_DATA;
  const root = document.documentElement;
  const size = k => parseFloat(getComputedStyle(root).getPropertyValue(k));
  const f = (v, d = 3) => K.fmt(v, d);
  const num = n => n.toLocaleString('en-US');
  const pc = v => `${Math.round(v * 100)}%`;
  const DELTA = DATA.delta, STEPS = DATA.steps, LD = DATA.LD;
  const REF = { team: DATA.ref[0], big: DATA.ref[1], one: DATA.ref[2] };
  const margin = (r, m) => Math.sqrt(Math.log(2 * r / DELTA) / (2 * m));
  const GRID = [1, 2, 4, 8, 16, 32, 64], FEWEST = 50;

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
    pen.text('rounds T', box.x + box.w / 2, box.y + box.h + (n <= 8 ? 40 : 24), { color: c.soft, size: fig });
  }

  function histogram(s, box, d) {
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
    const top = Math.max(1, ...d.hist) / 0.7, bw = box.w / NB;
    d.hist.forEach((n, i) => { if (n) pen.rect(box.x + i * bw + 0.5, box.y + box.h - box.h * n / top, Math.max(1, bw - 1), box.h * n / top, c.soft, 0.75); });
    pen.line([[X(d.gap), box.y], [X(d.gap), box.y + box.h]], c.accent, 2.5);
    pen.text(`average ${f(d.gap)}`, X(d.gap) + 6, box.y + 30, { align: 'left', color: c.accentInk, size: fig, weight: 600 });
  }

  function mount(host) {
    host.replaceChildren(document.getElementById('ms-lab').content.cloneNode(true));
    const uid = `${host.id}-`, $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    const canvas = $('stage');
    const st = { predicted: false, r: 60, m: 200, one: null, many: null, runs: [], busy: false, u: 1, seed: 1 };

    const nowOne = () => (st.one && st.one.r === st.r && st.one.m === st.m ? st.one : null);
    const nowMany = () => (st.many && st.many.r === st.r && st.many.m === st.m ? st.many : null);
    const exLayout = w => {
      if (!nowMany()) return { sieve: { x: 44, y: 34, w: w - 60, h: w >= 640 ? 196 : 180 } };
      return w >= 640
        ? { sieve: { x: 44, y: 34, w: Math.round(w * 0.55) - 60, h: 196 }, hist: { x: Math.round(w * 0.55) + 20, y: 34, w: w - Math.round(w * 0.55) - 36, h: 196 } }
        : { sieve: { x: 44, y: 34, w: w - 60, h: 180 }, hist: { x: 16, y: 304, w: w - 32, h: 140 } };
    };
    const heightFor = w => (w >= 640 ? 290 : nowMany() ? 490 : 260);

    function drawExplore(s) {
      const { pen, c, w } = s, L = exLayout(w);
      if (st.busy) { pen.text('Drawing 500 test sets…', w / 2, 140, { color: c.soft, size: size('--text-micro'), font: 'ui' }); return; }
      const cand = candidatesFor(st.r), d = nowOne();
      const items = cand.map((T, i) => ({ T, truth: LD[T - 1], v: d ? d.te[i] : undefined }));
      sieve(s, L.sieve, items, { k: d ? d.k : null, u: st.u, title: w >= 640 ? (d ? 'risk of each candidate on this test set' : 'true risk of each candidate') : (d ? 'risk on this test set' : 'true risk'), showTruth: true, label: it => `reported ${f(it.v)}` });
      if (nowMany()) histogram(s, L.hist, nowMany());
    }

    const stage = K.stage(canvas, drawExplore, { height: heightFor });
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
      const parts = [], r = st.r, d = nowOne(), many = nowMany();
      if (r === 1) parts.push('One filter, T = 9, fixed before the test set was drawn. Nothing is chosen, so its test error is an honest measurement.');
      else if (r === 2) parts.push('The first two filters have the same true risk, 0.375.');
      else if (r < 9) parts.push(`With T = 1 to ${r}, the true risks run from ${f(LD[0])} down to ${f(Math.min(...LD.slice(0, r)))}: the test set has some clearly worse filters to throw out.`);
      else if (r === 9) parts.push('With T = 1 to 9, one filter, T = 9, has the lowest true risk, 0.200.');
      else {
        const [lo, hi] = plateau(r);
        parts.push(`From T = 9 to ${r} the true risks lie between ${f(lo)} and ${f(hi)}. Among near equals, luck does much of the choosing.`);
      }
      if (d && st.u >= 1) parts.push(`This draw: ${r === 1 ? 'it' : `the winner, T = ${d.T},`} reported ${f(d.rep)} and its true risk is ${f(d.tru)}, so the report was ${d.tru > d.rep ? `${f(d.tru - d.rep)} too optimistic` : d.tru < d.rep ? `${f(d.rep - d.tru)} too pessimistic, which happens` : 'exactly right'}.`);
      if (many && r === 1) parts.push(`Over ${many.n} test sets the report averages ${f(many.rep)} against a truth of ${f(many.tru)}: what difference is left is chance.`);
      else if (many) parts.push(`Over ${many.n} test sets the winner reports ${f(many.rep)} on average and its true risk averages ${f(many.tru)}. The truth is above the report in ${pc(many.above)} of draws.`);
      if (!many) parts.push('One draw can go either way. Draw 500 to see the habit.');
      else if (st.runs.length < 2) parts.push('Now change one thing and draw 500 again.');
      return parts.join(' ');
    }

    function exploreRender() {
      if (st.predicted) show('go');
      $('r').value = String(st.r); $('r-out').textContent = String(st.r);
      $('m').value = String(st.m); $('m-out').textContent = num(st.m);
      ['r', 'm', 'draw', 'many', 'reset'].forEach(k => { $(k).disabled = st.busy; });
      const d = nowOne(), many = nowMany(), touched = Boolean(st.one || st.many || st.busy);
      $('r-control').hidden = !st.runs.length;
      canvas.hidden = !touched;
      $('key-ex').hidden = !touched;
      $('key-dot').hidden = !d; $('key-win').hidden = !d;
      $('key-bar').hidden = !many; $('key-line').hidden = !many;
      const lines = [];
      if (st.busy) lines.push(div(['drawing…']));
      else if (d && st.u >= 1) lines.push(div([`one test set: winner T = ${d.T} · reported ${f(d.rep)} · true ${f(d.tru)}`]));
      $('result').replaceChildren(...lines);
      $('why').textContent = touched && !st.busy ? exploreWhy() : st.busy ? '' : 'You start on the team’s case: sixty filters, 200 test messages. Draw a test set and watch the worst scores drop out until one winner is left.';
      $('log').hidden = !st.runs.length;
      $('log-rows').replaceChildren(...st.runs.map(p => {
        const tr = document.createElement('tr');
        [String(p.r), num(p.m), f(p.rep), f(p.tru), f(p.gap)].forEach(v => { const td = document.createElement('td'); td.textContent = v; tr.append(td); });
        return tr;
      }));
      canvas.setAttribute('aria-label', d ? `${st.r} candidates on ${st.m} messages, winner T = ${d.T}, reported ${f(d.rep)}, true risk ${f(d.tru)}.${many ? ` Histogram of ${many.n} draws, average gap ${f(many.gap)}.` : ''}` : `True risks of the ${st.r} candidates.${many ? ` Histogram of ${many.n} draws, average gap ${f(many.gap)}.` : ''}`);
    }

    function render() { exploreRender(); stage.resize(); }

    const show = K.hold(host);
    const q = document.createElement('div');
    $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      const T = REF.team, B = REF.big;
      K.ask(q, {
        question: `Predict first. With sixty filters and 200 test messages, the winner’s report is about ${f(T.gap, 2)} below its true risk, on average. Give the test set five times the messages, 1,000. What happens to that gap?`,
        options: [['same', 'Stays about the same'], ['shrinks', 'Shrinks, but the report is still too low'], ['zero', 'Vanishes'], ['flips', 'Turns around: the report becomes too high']],
        right: 'shrinks',
        hints: {
          same: 'Each test error is the true risk plus noise, and the noise of an average over 1,000 messages is smaller than over 200: lesson 4’s Hoeffding bound shrinks with the number of messages. The winner’s curse feeds on that noise.',
          zero: 'Smaller noise is still noise. Many of the sixty sit within a few hundredths of each other, so the smallest test error still tends to belong to a filter that got lucky.',
          flips: 'Picking the smallest of many numbers can only pull the pick down. Can choosing the minimum make the winner look worse than it is, on average?',
        },
        explain: `Over 20,000 simulated test sets the average gap falls from ${f(T.gap)} at 200 messages to ${f(B.gap)} at 1,000, about a fifth, yet the reported number is still too low on average, and the truth sits above it in ${pc(B.above)} of draws. Two things shrink at once: each test error is less noisy, and the winner is more often one of the truly good filters. Neither removes the bias while one set both chooses and grades. Try it at both sizes.`,
        onSolved: () => { st.predicted = true; render(); },
        focusAfter: () => $('draw'),
      });
      const changed = () => { st.u = 1; render(); };
      $('r').addEventListener('input', () => { st.r = Number($('r').value); changed(); });
      $('m').addEventListener('input', () => { st.m = Number($('m').value); changed(); });
      $('draw').addEventListener('click', () => { st.one = testDraw(st.r, st.m, rng(st.seed++)); animate(); render(); });
      $('many').addEventListener('click', () => {
        st.busy = true; render();
        setTimeout(() => { st.many = manyDraws(st.r, st.m, rng(100000 + st.seed++)); st.runs = [...st.runs.filter(p => p.r !== st.r || p.m !== st.m), st.many].slice(-4); st.busy = false; render(); }, 30);
      });
      $('reset').addEventListener('click', () => { Object.assign(st, { r: 60, m: 200, one: null, many: null, runs: [], u: 1 }); render(); $('draw').focus(); });
    render();
  }

  function riskOf(A) {
    const q = new Float64Array(8192);
    for (let k = 0; k < 8192; k++) { let x = 0; for (let j = 0; j < 13; j++) x += ((k >> j) & 1 ? 1 : -1) * A[7 + j]; q[k] = x; }
    q.sort();
    let risk = 0;
    for (let p = 0; p < 128; p++) {
      let x = 0, ones = 0;
      for (let j = 0; j < 7; j++) { const b = (p >> j) & 1; ones += b; x += (b ? 1 : -1) * A[j]; }
      let lo = 0, hi = 8192;
      while (lo < hi) { const mid = (lo + hi) >> 1; if (q[mid] + x >= 0) hi = mid; else lo = mid + 1; }
      const junk = (8192 - lo) / 8192, eta = ones >= 4 ? 0.9 : 0.1;
      risk += junk * (1 - eta) + (1 - junk) * eta;
    }
    return risk / 128;
  }

  function fit(data, idx, drop, rounds) {
    const m = idx.length, w = new Float64Array(m).fill(1 / m), A = new Float64Array(20);
    for (let t = 0; t < rounds; t++) {
      let best = null;
      for (let j = 0; j < 20; j++) {
        if (j === drop) continue;
        let wrong = 0;
        for (let i = 0; i < m; i++) if (data.X[idx[i] * 20 + j] !== data.Y[idx[i]]) wrong += w[i];
        if (!best || wrong < best[0]) best = [wrong, j, 1];
        if (1 - wrong < best[0]) best = [1 - wrong, j, -1];
      }
      const [e, j, sg] = best, err = Math.max(e, 1e-12), a = 0.5 * Math.log((1 - err) / err);
      A[j] += a * sg;
      let sum = 0;
      for (let i = 0; i < m; i++) { w[i] *= Math.exp(-a * data.Y[idx[i]] * sg * data.X[idx[i] * 20 + j]); sum += w[i]; }
      for (let i = 0; i < m; i++) w[i] /= sum;
    }
    return A;
  }

  function wrongShare(A, data) {
    let wrong = 0;
    for (let i = 0; i < data.m; i++) { let x = 0; for (let j = 0; j < 20; j++) x += A[j] * data.X[i * 20 + j]; if ((x >= 0 ? 1 : -1) !== data.Y[i]) wrong++; }
    return wrong / data.m;
  }

  function mountPlan(host) {
    host.replaceChildren(document.getElementById('ms-plan').content.cloneNode(true));
    const $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = `${host.id}-${el.dataset.k}`; });
    host.querySelector('[data-for="sealed"]').htmlFor = `${host.id}-sealed`;
    const P = window.LAB2_DATA, canvas = $('stage');
    const code = K.code($('code'), ['training, sealed = {n}, {s}', 'margin = sqrt(log(2 / 0.05) / (2 * sealed))  # {e}']);
    const st = { week: 1, sealed: 0, seed: 0, data: null, tries: [], best: null, look: null, spoiled: false, done: null, won: false, busy: false };
    const pct = x => `${Math.round(x * 100)}%`;
    const share = x => `${Math.floor(x * 100 + 1e-9)}%`;
    const train = () => P.pool - st.sealed;
    const seen = () => Math.min(train(), P.sample);
    const rateOf = s => P.rates[s / P.step];
    const up = x => Math.ceil(x * 1000 - 1e-9) / 1000;
    const ceiling = () => up(st.look.score + margin(1, st.sealed));
    const statOf = (s, presses) => {
      let b = 0;
      P.buckets.forEach((x, i) => { if (x <= presses - 1) b = i; });
      const [score, truth, beaten] = P.stats[s / P.step][b];
      return { score, truth, beaten };
    };

    function start(sameWeek) {
      if (!sameWeek) st.week++;
      Object.assign(st, { data: null, tries: [], best: null, look: null, spoiled: false, done: null });
    }

    function subset(n, g) {
      const all = Array.from({ length: n }, (_, i) => i);
      for (let i = 0; i < Math.min(P.sample, n); i++) { const k = i + Math.floor(g() * (n - i)); [all[i], all[k]] = [all[k], all[i]]; }
      return all.slice(0, Math.min(P.sample, n));
    }

    function tryOne() {
      if (!st.data) {
        const g = rng(104729 * ++st.seed + 31);
        st.data = { g, train: draw(train(), g), quick: draw(P.score, g), seal: st.sealed ? draw(st.sealed, g) : null };
      }
      const g = st.data.g, idea = st.best ? { drop: st.best.drop, rounds: st.best.rounds } : { drop: -1, rounds: P.first };
      let what = 'the starting filter, all 20 features';
      if (st.best) {
        const pick = Math.floor(g() * 3);
        if (pick === 0) { idea.drop = Math.floor(g() * 20); what = `leave out feature ${idea.drop + 1}`; }
        else if (pick === 1) { idea.rounds = P.rounds[Math.floor(g() * P.rounds.length)]; what = `${idea.rounds} rounds`; }
        else what = train() > P.sample ? `just another random ${P.sample}` : 'the same again';
      }
      const A = fit(st.data.train, subset(train(), g), idea.drop, idea.rounds);
      const t = { ...idea, A, what, score: wrongShare(A, st.data.quick) };
      if (!st.best || t.score < st.best.score) st.best = { ...t, truth: riskOf(A), at: st.tries.length + 1 };
      st.tries.push({ score: t.score, what, best: st.best.score, truth: st.best.truth });
    }

    function tweak(n) {
      if (st.done || st.busy) return;
      for (let i = 0; i < n; i++) tryOne();
      render();
    }

    function open() {
      if (st.done || st.spoiled || !st.best || !st.data.seal || (st.look && st.look.at === st.best.at)) return;
      const score = wrongShare(st.best.A, st.data.seal);
      if (st.look) st.spoiled = true;
      st.look = { score, at: st.best.at, tries: st.tries.length };
      render();
    }

    function sign(withSeal) {
      if (st.done || !st.best || (withSeal && (!st.look || st.spoiled || st.look.at !== st.best.at))) return;
      const truth = st.best.truth, done = { truth, withSeal, tries: st.tries.length, best: st.best.score };
      if (withSeal) {
        done.signed = ceiling(); done.score = st.look.score; done.rate = rateOf(st.sealed);
        done.kind = done.signed <= P.bar + 1e-12 ? 'pass' : 'over';
      } else {
        done.signed = st.best.score; done.score = st.best.score; done.kind = 'bare';
      }
      st.done = done;
      if (done.kind === 'pass') st.won = true;
      render();
    }

    function why() {
      const d = st.done, b = st.best;
      if (!d) {
        if (!b) return '';
        if (st.look && st.spoiled) return `You looked, tweaked on, changed filters and looked again: ${f(st.look.score)}. That pile isn’t sealed any more. It has become a second scoring pile, with no margin for one filter.`;
        if (st.look && b.at === st.look.at) return `The sealed pile says ${f(st.look.score)}. With its margin of ${f(margin(1, st.sealed))}, the ceiling is ${f(ceiling())}. Sign it, or keep tinkering.`;
        if (st.look) return `The best filter has changed since you looked. The sealed number (${f(st.look.score)}) belongs to the old one.`;
        return '';
      }
      const month = `The month passes. The filter is wrong on ${pct(d.truth)} of the mail.`;
      if (d.kind === 'bare') {
        const s = statOf(st.sealed, d.tries);
        const wanted = st.week === 1 ? '' : st.spoiled ? ' The seal was broken, and a score has no margin, so your manager doesn’t take it.' : ' Your manager takes only a number from a sealed pile, so she doesn’t take this one.';
        const unused = st.spoiled || !st.sealed ? '' : st.look ? ' You looked at the sealed pile and signed the other number.' : ` Your ${num(st.sealed)} sealed messages stayed shut.`;
        const record = `In ${num(P.weeks)} simulated weeks with about this much tinkering, the month came out worse than the signed score ${share(s.beaten)} of the time.`;
        if (d.tries === 1) return `You signed ${pct(d.signed)}. ${month} That was a single try, so you picked nothing: 30 messages are just a rough measure. Tinkering is what does the damage.${unused}${wanted}`;
        if (d.truth > d.signed + 1e-12) return `You signed ${pct(d.signed)}. ${month} Your 30 messages adored it, which is exactly why you picked it. ${record}${unused}${wanted}`;
        return `You signed ${pct(d.signed)}. ${month} A kind month: the truth is not above your number. ${record}${unused}${wanted}`;
      }
      const head = `You signed “at most ${f(d.signed)}”. ${month} ${d.truth <= d.signed ? 'That is under your ceiling.' : 'That is over your ceiling: the rare unlucky sealed pile.'}`;
      const often = ` With about ${P.planTries} tries, a sealed pile of ${num(st.sealed)} comes in at 0.30 or lower in ${share(d.rate)} of weeks.`;
      if (d.kind === 'pass') return `${head} Your number is 0.30 or lower, so your manager takes it.${often}`;
      return `${head} Your number is above 0.30, so your manager doesn’t take it.${often}`;
    }

    function render() {
      const d = st.done, b = st.best, n = st.tries.length;
      $('story').textContent = st.week === 1
        ? 'Week 1. You have 1,200 labelled messages to train on and the team’s quick pile of 30 to score with. Each tweak trains a real filter on a random 200 of them: it may also leave out a feature or change the number of rounds. The best score is kept, and the next idea starts from it. When you like it, sign it.'
        : `Week ${st.week}: new messages, same job. New this time: before you start, you may lock some of the 1,200 away. Open that pile once, and sign its score plus the margin. Your manager takes “at most 0.30” or lower.`;
      $('seal').hidden = st.week === 1;
      $('sealed').value = String(st.sealed); $('sealed').disabled = n > 0;
      $('sealed-out').textContent = num(st.sealed);
      $('sealed-bar').style.width = `${100 * st.sealed / P.pool}%`;
      code({ n: train(), s: st.sealed, e: st.sealed ? f(margin(1, st.sealed)) : 'nothing sealed' });
      $('tweak').hidden = Boolean(d); $('ten').hidden = Boolean(d);
      $('tweak').textContent = st.week > 1 && !st.sealed && !n ? 'Tweak with nothing sealed' : 'Tweak it and score it';
      $('locked').hidden = st.week === 1 || !n || Boolean(d);
      $('locked-text').textContent = st.look ? 'Locked, and you have looked inside.' : 'Locked at your first tweak.';
      const last = st.tries[n - 1];
      $('tally').replaceChildren(...(n ? [
        div([`try ${n}: ${last.what} → ${f(last.score)} (${Math.round(last.score * P.score)} of ${P.score} wrong)`]),
        div([`best so far: ${f(b.score)}, found on try ${b.at}`]),
      ] : []));
      $('sign-row').hidden = !n || Boolean(d);
      const stale = st.look && b && b.at !== st.look.at;
      $('open').hidden = !st.sealed || st.spoiled || Boolean(st.look && !stale);
      $('open').textContent = st.look ? 'Open the sealed pile again' : 'Open the sealed pile';
      $('sign-seal').hidden = !st.look || st.spoiled || stale;
      $('why').textContent = why();
      const won = Boolean(d && d.kind === 'pass');
      $('win').hidden = !won;
      if (won) {
        const s0 = statOf(st.sealed, d.tries);
        const quick = d.best < d.truth
          ? `Signing the quick score, as the team did, would have been a broken promise this month.`
          : `This week the quick score happens to be safe: the truth is no worse than it. You couldn’t have known that beforehand. With about this much tinkering, the truth comes out worse than the quick score in ${share(s0.beaten)} of weeks.`;
        const sealed = d.truth <= d.signed ? 'Your ceiling held.' : 'Your ceiling did not hold: a sealed pile misses like this at most 5 weeks in 100.';
        $('win-text').textContent = `Three numbers. Best score on the quick pile: ${f(d.best)}. Your sealed number with its margin: at most ${f(d.signed)}. The truth this month: ${f(d.truth)}. ${quick} ${sealed} Had your whole list of filters been fixed before anyone saw a score, one pile could have chosen and reported, with a margin for all of it. It wasn’t, so you needed the third pile.${st.week > 2 ? ' And if you waited for a week that passed: the 5 in 100 counts every week you signed, the refused ones too.' : ''}`;
        document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' }));
      }
      $('keen').hidden = !d || d.kept;
      $('next').hidden = !d;
      $('reset').hidden = Boolean(st.look);
      canvas.hidden = !n; $('key').hidden = !n;
      $('key-truth').hidden = !d; $('key-bar').hidden = !(d && d.withSeal); $('key-seal').hidden = !(d && d.withSeal);
      canvas.setAttribute('aria-label', n ? `${n} tries. Best score so far ${f(b.score)}.${d ? ` True risk of that filter ${f(b.truth)}.` : ''}` : '');
      stage.resize();
    }

    function drawPlan(s) {
      const { pen, c, w } = s, fig = size('--text-fig'), n = st.tries.length, d = st.done;
      if (!n) return;
      const box = { x: 44, y: 30, w: w - 60, h: 200 };
      const cap = 0.5, Y = riskAxis(s, box, 0, cap, [0, 0.1, 0.2, 0.3, 0.4, 0.5], 'share of mail wrong');
      const span = Math.max(20, n), X = i => box.x + box.w * (i - 0.5) / span;
      const clip = v => Y(Math.min(cap, v));
      const step = (key, color) => {
        const pts = [];
        st.tries.forEach((t, i) => { pts.push([X(i + 0.6), clip(t[key])], [X(i + 1.4), clip(t[key])]); });
        pen.line(pts, color, 2);
      };
      if (d) st.tries.forEach((t, i) => pen.line([[X(i + 1), clip(t.best)], [X(i + 1), clip(t.truth)]], c.soft, 1, [], 0.45));
      st.tries.forEach((t, i) => pen.dot(X(i + 1), clip(t.score), Math.max(1.6, Math.min(3.5, box.w / span * 0.3)), c.ink, 0.55));
      step('best', c.accent);
      if (d) step('truth', c.ink);
      if (d && d.withSeal) {
        pen.line([[box.x, Y(P.bar)], [box.x + box.w, Y(P.bar)]], c.ink, 1.5, [5, 4]);
        const x = X(d.tries) - 1;
        pen.line([[x, clip(d.score)], [x, clip(d.signed)]], c.ok, 3);
        pen.dot(x, clip(d.score), 4.5, c.ok);
        pen.line([[x - 6, clip(d.signed)], [x + 6, clip(d.signed)]], c.ok, 3);
      }
      pen.text('1', X(1), box.y + box.h + 16, { color: c.soft, size: fig });
      pen.text(String(n), X(n), box.y + box.h + 16, { color: c.soft, size: fig });
      pen.text('tries', box.x + box.w / 2, box.y + box.h + 32, { color: c.soft, size: fig });
    }

    const stage = K.stage(canvas, drawPlan, { height: () => 278 });
    $('tweak').addEventListener('click', () => tweak(1));
    $('ten').addEventListener('click', () => tweak(10));
    $('sealed').addEventListener('input', () => { if (!st.tries.length) { st.sealed = Number($('sealed').value); render(); } });
    $('open').addEventListener('click', open);
    $('sign-score').addEventListener('click', () => { sign(false); $('why').focus({ preventScroll: true }); });
    $('sign-seal').addEventListener('click', () => { sign(true); $('why').focus({ preventScroll: true }); });
    $('keen').addEventListener('click', () => {
      if (!st.done || st.done.kept) return;
      for (let i = 0; i < 30; i++) tryOne();
      st.done.kept = true;
      render();
      $('why').textContent = `Your teammate kept going on your week, ${num(st.tries.length)} tries in all. ${st.best.score < st.done.best ? `The best score went from ${f(st.done.best)} to ${f(st.best.score)}, and that filter is wrong on ${pct(st.best.truth)} of the mail.` : `Your teammate found no better score than your ${f(st.done.best)}.`}`;
    });
    $('next').addEventListener('click', () => { start(false); render(); (st.sealed ? $('tweak') : $('sealed')).focus(); });
    $('reset').addEventListener('click', () => { start(true); render(); $('sealed').focus(); });
    render();
  }

  mount(document.getElementById('lab'));
  mountPlan(document.getElementById('lab2'));
})();
