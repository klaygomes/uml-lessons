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
  const INV = D.cases[1], K1 = [1, 3, 5, 15, 51], PROBES = 24, MARKS = 150, MAXD = D.maxD;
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

  function mountExplore(host) {
    host.replaceChildren(document.getElementById('nn-lab').content.cloneNode(true));
    const uid = `${host.id}-`, $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    const canvas = $('stage'), show = K.hold(host);
    const st = { predicted: false, seed: 1, m: 1000, d: 30, k: 1, pinned: null, res: null, busy: false, progress: 0, anim: null, shown: null, token: null };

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
      if (st.res) {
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
      if (st.d > 2) label(s, `${st.d} scores in use: no flat map`, X(0.5), y + 14, { color: c.ink, size: fig, plate: true, min: x + 2, max: x + S - 2 });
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

    const stage = K.stage(canvas, s => { const B = exploreBox(s.w); drawSquare(s, B); drawChart(s, B); }, { height: w => exploreBox(w).h });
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
      if (!st.res) return 'Measuring the filter on 1,000 fresh invoices for every d from 1 to 30.';
      const d = st.d, e = st.res.err[d - 1], parts = [];
      if (d === 1) parts.push(`Payment score alone: the neighbour is very close, and still wrong. Close on the wrong thing: the sender is missing, so invoices with very different odds look alike. Even the best filter on this one score has risk ${f3(INV.bayes1)}.`);
      else if (d === 2) parts.push(`Just the two scores that decide junk. From ${f3(st.res.err[MAXD - 1])} with all thirty to ${f3(e)} here: that’s the bug fixed, as far as a measurement can tell.`);
      else parts.push(`${d - 2} noise score${d === 3 ? '' : 's'} in the ruler. On average, noise makes up ${d - 2} of every ${d} parts of a squared distance${d === 30 ? ': the invoice team’s setting' : ''}, so the neighbour is picked ${d - 2 > d / 2 ? 'mostly' : 'partly'} by scores that say nothing about junk.`);
      parts.push(st.k === 1 ? 'With k = 1 the filter copies one noisy label.' : `With k = ${st.k} it takes a majority of ${st.k} labels: steadier where users disagree, but it reaches further.`);
      if (st.m <= 200) parts.push(`With only ${num(st.m)} labels the neighbours are further away.`);
      if (d === 2) parts.push('Shaded cells are where the filter says junk. Between the dashed lines, users disagree.');
      else if (d === 1) parts.push('Shaded stripes are payment scores where the filter says junk, whatever the sender.');
      return parts.join(' ');
    }

    function exploreRender() {
      $('ks1').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.k) === st.k)));
      $('m').value = String(st.m); $('m-out').textContent = num(st.m);
      $('d').value = String(st.d); $('d-out').textContent = String(st.d);
      $('setting').textContent = `near = nearest(train[:${st.m}], x[:${st.d}], k=${st.k})`;
      $('key-pin').hidden = !st.pinned;
      const lines = [];
      if (st.res) lines.push(div(['measured risk ', ['span', f3(st.res.err[st.d - 1]), 'changed'], ` on 1,000 fresh invoices${st.seed === 1 ? '' : ` · draw ${st.seed}`} · mean distance to the nearest neighbour ${f3(st.res.dist[st.d - 1])}`]));
      else lines.push(div([`measuring… ${Math.round(st.progress * 100)}%`]));
      $('result').replaceChildren(...lines);
      $('why').textContent = exploreWhy();
      $('compare').hidden = !(st.pinned && st.res);
      if (st.pinned && st.res) {
        const p = st.pinned;
        $('compare').textContent = `Pinned curve (m = ${num(p.m)}, k = ${p.k}${p.seed === 1 ? '' : `, draw ${p.seed}`}): at d = ${st.d} it measured ${f3(p.err[st.d - 1])}, now ${f3(st.res.err[st.d - 1])}.`;
      }
      canvas.setAttribute('aria-label', st.res ? `Measured risk ${f3(st.res.err[st.d - 1])} at d = ${st.d}, m = ${num(st.m)}, k = ${st.k}. Across d it runs from ${f3(st.res.err[0])} at d = 1 to ${f3(st.res.err[MAXD - 1])} at d = 30.` : 'Measuring.');
    }

    function render() { exploreRender(); stage.resize(); }

    K1.forEach(k => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = String(k); b.dataset.k = String(k);
      b.setAttribute('aria-label', `k = ${k}`);
      b.addEventListener('click', () => { if (st.k === k) return; st.k = k; st.res = null; measure(); });
      $('ks1').append(b);
    });
    const e = (() => { const r = NN.run(NN.sweep(trainOf(1, 1000), worldOf(1).Q, 1, MAXD, PROBES)); r.meta = { seed: 1, m: 1000, k: 1 }; results.set('1|1000|1', r); return r.err; })();
    K.ask($('ask'), {
      question: `On the same 1,000 labelled and 1,000 fresh invoices, the filter is wrong on ${Math.round(e[1] * 100)}% when it compares the first two scores and on ${Math.round(e[MAXD - 1] * 100)}% with all thirty. Now it compares the payment score alone, d = 1: no noise in the ruler at all. How often is it wrong?`,
      options: [['lower', `Under ${Math.round(e[1] * 100)}%: no noise at all`], ['same', `About ${Math.round(e[1] * 100)}%, as with two scores`], ['mid', 'About 24%, between the two'], ['worse', 'About 35%, worse than all thirty']],
      right: 'worse',
      hints: {
        lower: 'Junk depends on the payment score and the sender score. What can’t a ruler on payment alone see?',
        same: 'Two invoices with the same payment score can have very different senders: one always keep, one always junk.',
        mid: 'Even a filter that knew the exact share of junk at every payment score would be wrong on about a quarter of invoices. Copying one noisy neighbour costs more than knowing the share.',
      },
      explain: `On payment alone the filter is wrong on ${(e[0] * 100).toFixed(1)}% of the fresh invoices, worse than the ${(e[MAXD - 1] * 100).toFixed(1)}% with all thirty scores. Noise isn’t the only way to break the ruler: leave out a score that matters, and invoices with very different odds look identical. Now slide d yourself.`,
      onSolved: () => { st.predicted = true; show('go'); measure(); },
      focusAfter: () => $('d'),
    });
    $('m').addEventListener('input', () => { st.m = Number($('m').value); $('m-out').textContent = num(st.m); });
    $('m').addEventListener('change', () => { st.res = null; measure(); });
    $('d').addEventListener('input', () => { st.d = Number($('d').value); show('more'); if (st.res) moveTo(probeEnds()); render(); });
    $('pin').addEventListener('click', () => { if (!st.res) return; st.pinned = { err: st.res.err.slice(), m: st.m, k: st.k, seed: st.seed }; render(); });
    $('resample').addEventListener('click', () => { st.seed += 1; st.res = null; measure(); $('resample').focus(); });
    $('reset').addEventListener('click', () => {
      Object.assign(st, { seed: 1, m: 1000, d: 30, k: 1, pinned: null, res: null });
      measure(); $('reset').focus();
    });
    render();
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

  function mountFix(host) {
    host.replaceChildren(document.getElementById('nn-fix').content.cloneNode(true));
    const uid = `${host.id}-`, $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    const show = K.hold(host);
    const st = { ci: 0, d: 30, k: 1, shipped: new Set(), won: false };

    function teamTable(C) {
      const t = $('team');
      t.replaceChildren();
      const cap = document.createElement('caption'); cap.textContent = `From the data team, for ${C.short}`; t.append(cap);
      const head = document.createElement('tr');
      ['Scores kept', 'Bayes risk', 'c'].forEach(h => { const th = document.createElement('th'); th.scope = 'col'; th.textContent = h; head.append(th); });
      t.append(head);
      [[1, '1 (payment)'], [2, '2 or more']].forEach(([d, name]) => {
        const tr = document.createElement('tr'), th = document.createElement('th');
        th.scope = 'row'; th.textContent = name; tr.append(th);
        [bayesText(C, d), cText(C, d)].forEach(v => { const td = document.createElement('td'); td.textContent = v; tr.append(td); });
        t.append(tr);
      });
    }

    const voting = () => st.ci >= 2;
    const words = v => (v < 1e6 ? num(v) : v < 1e9 ? `${(v / 1e6).toPrecision(3)} million` : v < 1e12 ? `${(v / 1e9).toPrecision(3)} billion` : v < 1e15 ? `${(v / 1e12).toPrecision(3)} trillion` : `about 10^${Math.round(Math.log10(v))}`);

    function why(C, p) {
      const T = C.target, dt = st.d === 1 ? 'one score' : `${st.d} scores`;
      if (p.cert <= T) return `Certified: at most ${certText(p.cert, T)}, and you needed ${T.toFixed(2)}. The guarantee asks for ${num(p.need)} of your ${num(C.budget)} labels. The ${C.short} ship.${st.ci === 0 && st.d === 1 ? ' Surprised? Lab 1 measured one score as far worse than two. But a certificate covers the worst world it allows, and with this few labels the second score’s deeper root costs the promise more than its information buys.' : ''}`;
      if (p.need === null) return st.k === 1
        ? `No number of labels gets this guarantee there: twice the Bayes risk of ${dt} is ${f4(p.a)}, already over ${T.toFixed(2)}.`
        : `No number of labels gets this guarantee there: the Bayes part, (1 + √(8/${st.k})) × ${f4(bayesOf(C, st.d))} = ${f4(p.a)}, is over ${T.toFixed(2)} by itself.`;
      const tips = [];
      if (st.d >= 3) tips.push('Every score past the second leaves the Bayes part alone and makes the distance part bigger.');
      else {
        if (st.d === 1 && C.bayes1 > C.bayes2 + 1e-9) tips.push('With one score the Bayes risk is higher, so there’s less room left for the distance part.');
        if (st.d === 2 && C.bayes2 < C.bayes1 - 1e-9) tips.push('Two scores have the lower floor, but their distance part shrinks more slowly, and with these labels it’s still too big.');
        if (st.d === 2 && C.bayes2 >= C.bayes1 - 1e-9) tips.push('The sender score doesn’t lower the Bayes risk for this mail, and it makes the distance part bigger.');
      }
      if (voting()) {
        const i = D.ks.indexOf(st.k), at = k => NN.certificate(bayesOf(C, st.d), cOf(C, st.d), st.d, k, C.budget);
        if (st.k > 1) tips.push(`With voting, the distance part has 6c√d + ${st.k} in front of m^(−1/(d+1)).`);
        if (i + 1 < D.ks.length && at(D.ks[i + 1]) < p.cert) tips.push('More neighbours would lower the ceiling here.');
        else if (i > 0 && at(D.ks[i - 1]) < p.cert) tips.push('Fewer neighbours would lower the ceiling here.');
      }
      return `Not yet: ${certText(p.cert, T)} is above ${T.toFixed(2)}. At this setting the guarantee asks for ${words(p.need)} labels, and you have ${num(C.budget)}. ${tips.join(' ')}`.trim();
    }

    function table(C) {
      const t = $('table');
      const cap = document.createElement('caption'); cap.textContent = `Labels the guarantee asks for at ${C.target.toFixed(2)}${voting() ? ', best k offered' : ', one neighbour'}`;
      const rows = [['Scores', voting() ? 'Labels (k)' : 'Labels']];
      C.explosion.forEach(e => {
        const m = voting() ? e.m : NN.needed(bayesOf(C, e.d), cOf(C, e.d), e.d, 1, C.target);
        rows.push([String(e.d), m === null ? 'no number will do' : `${words(m)}${voting() ? ` (${e.k})` : ''}`]);
      });
      t.replaceChildren(cap, ...rows.map((r, i) => {
        const tr = document.createElement('tr');
        tr.append(...r.map(v => { const c = document.createElement(i ? 'td' : 'th'); c.textContent = v; return c; }));
        return tr;
      }));
    }

    function render() {
      const C = D.cases[st.ci], T = C.target, d = st.d, k = st.k;
      const L = bayesOf(C, d), c = cOf(C, d), [a] = NN.parts(L, c, d, k);
      const p = { a, cert: NN.certificate(L, c, d, k, C.budget), need: NN.needed(L, c, d, k, T) };
      const win = p.cert <= T;
      if (win) st.shipped.add(st.ci);
      $('task-text').textContent = `${C.name}: ${C.what}. Budget: ${num(C.budget)} labels. Certify an expected true risk of at most ${T.toFixed(2)}.`;
      $('vote').hidden = !voting();
      $('d2').value = String(d); $('d2-out').textContent = String(d);
      $('ks2').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(Number(x.dataset.k) === k)));
      $('code').textContent = `m, d, k = ${String(C.budget).replace(/\B(?=(\d{3})+(?!\d))/g, '_')}, ${d}, ${k}\n`
        + (k === 1 ? 'cert = (2*bayes\n  + 4*c*sqrt(d)\n  * m**(-1/(d+1)))' : 'cert = ((1 + sqrt(8/k))*bayes\n  + (6*c*sqrt(d) + k)\n  * m**(-1/(d+1)))');
      const pct = v => `${Math.min(v, 1) * 100}%`;
      $('bar-a').style.width = pct(a);
      $('bar-b').style.width = `${Math.max(0, Math.min(p.cert, 1) - Math.min(a, 1)) * 100}%`;
      $('bar-t').style.left = pct(T);
      $('bar').setAttribute('aria-label', `Certificate ${f4(p.cert)}: Bayes part ${f4(a)} plus distance part ${f4(p.cert - a)}. Target ${T.toFixed(2)}.`);
      $('bar').classList.toggle('k-won', win);
      $('result').replaceChildren(
        div([`Bayes part ${f4(a)} + distance part ${p.cert - a > 9 ? (p.cert - a).toFixed(1) : f4(p.cert - a)}`]),
        div(['certificate ', ['span', p.cert > 9 ? p.cert.toFixed(1) : certText(p.cert, T), win ? 'k-pass' : 'changed'], ` · target ${T.toFixed(2)}${p.cert > 1 ? ' · a ceiling above 1 promises nothing' : ''}`]));
      $('why').textContent = why(C, p);
      $('advance').hidden = !win;
      $('advance').textContent = `Next: ${D.cases[(st.ci + 1) % D.cases.length].name.toLowerCase()}`;
      $('score').textContent = st.shipped.size ? `Rounds shipped with a certificate: ${st.shipped.size} of ${D.cases.length}` : '';
      $('table').hidden = !win;
      if (win) table(C);
      if (win && st.ci === 1 && !st.won) { st.won = true; document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' })); }
    }

    D.ks.forEach(k => {
      const x = document.createElement('button');
      x.type = 'button'; x.textContent = String(k); x.dataset.k = String(k);
      x.setAttribute('aria-label', `k = ${k}`);
      x.addEventListener('click', () => { st.k = k; render(); });
      $('ks2').append(x);
    });
    const P2 = D.predict2, b3 = 4 * INV.c2 * Math.sqrt(3), room = INV.target - 2 * INV.bayes2;
    K.ask($('ask'), {
      question: `First, a bet. You keep three invoice scores, one of them pure noise, and one neighbour: d = 3, k = 1. How many labels does the guarantee ask for to certify ${INV.target.toFixed(2)}?`,
      options: [['1m', 'About 1.2 million'], ['17m', 'About 17 million'], ['170m', 'About 170 million'], ['370m', 'About 370 million']],
      right: '170m',
      hints: {
        '1m': 'The third score carries nothing, yet it changes the guarantee twice: 4c√d grows, and the root becomes a fourth root. The second change matters far more.',
        '17m': 'Set 2 × 11/96 + 4 × 2√2 × √3 × m^(−1/4) to 0.40 and solve for m: you end up raising a ratio to the fourth power.',
        '370m': `The table above gives about ${words(P2.curse3)} at d = 3, but for c = 2 and an excess of 0.1. Here c = 2√2, and the excess has to fit under ${INV.target.toFixed(2)} minus twice the Bayes risk.`,
      },
      explain: `The distance part must fit under ${INV.target.toFixed(2)} − 2 × 11/96 = ${room.toFixed(4)}, so m is at least (4c√d = ${b3.toFixed(2)}, over ${room.toFixed(4)})⁴: ${words(P2.m)}, or ${Math.round(P2.m / INV.budget)} years of clicks. Now try it with real budgets. Trying settings is free: it’s arithmetic.`,
      onSolved: () => { show('go'); render(); },
      focusAfter: () => $('d2'),
    });
    $('d2').addEventListener('input', () => { st.d = Number($('d2').value); render(); });
    $('advance').addEventListener('click', () => {
      st.ci = (st.ci + 1) % D.cases.length; st.d = 30; st.k = 1;
      teamTable(D.cases[st.ci]); render(); $('d2').focus();
    });
    $('reset').addEventListener('click', () => { st.d = 30; st.k = 1; render(); $('reset').focus(); });
    teamTable(D.cases[0]);
    render();
  }

  mountExplore(document.getElementById('lab'));
  mountFix(document.getElementById('lab2'));
})();
