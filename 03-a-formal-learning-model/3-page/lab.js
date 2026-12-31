/* Fence drawing adapted from the iwrzwr visual archive, Confidence Fence (Conditional Machines). MIT License, Copyright (c) 2026 Kagan Yaldizkaya. */
(() => {
  const K = window.Kit, T = window.LAB3, SEED = 20261127, M_MAX = 1000, TRIALS = 1000;
  const NAMES = 'FLUN', R = [0.175, 0.425, 0.425, 0.5], BAYES = 0.125;
  const MSG = Array.from({ length: 16 }, (_, i) => [(i >> 3) & 1, (i >> 2) & 1, (i >> 1) & 1, i & 1]);
  const eta = i => (MSG[i][0] ? 0.9 : MSG[i][1] && MSG[i][2] ? 0.7 : 0.1);
  const TWELVE = [['1101', 1], ['0000', 0], ['0110', 1], ['1010', 1], ['0011', 0], ['0110', 0], ['1100', 0], ['0101', 0], ['1111', 1], ['0001', 0], ['0111', 1], ['1000', 1]]
    .map(([s, y]) => [parseInt(s, 2), y]);
  const CLASSES = {
    one: { name: 'one feature', size: '4', best: 0.175 },
    flu: { name: 'any rule on F, L, U', size: '256', best: 0.125 },
    all: { name: 'anything goes', size: '65,536', best: 0.125 },
  };
  const CASES = [
    { eps: 0.05, delta: 0.05, text: 'The newsletter fight and the hurried clicks stay. Your manager wants a promise in writing: with probability at least 95%, the shipped filter’s true risk is at most 0.05 above the best hypothesis in the class you choose (ε = 0.05, δ = 0.05). Choose a class and a label budget, and run 1,000 trials. Each class has a cheapest budget that keeps the promise: you win by landing within 10% of it.' },
    { eps: 0.05, delta: 0.01, text: 'Legal read the promise and wants 99%: δ = 0.01, with the same ε = 0.05. Same game: get within 10% of the cheapest budget for your class.' },
    { eps: 0.1, delta: 0.05, text: 'A new manager accepts more slack: ε = 0.10, with δ = 0.05. Same game: get within 10% of the cheapest budget for your class.' },
    { eps: 0.05, delta: 0.1, text: 'For an internal test, 90% will do: δ = 0.10, with ε = 0.05. Same game: get within 10% of the cheapest budget for your class.' },
  ];

  const num = n => n.toLocaleString('en-US');
  const r3 = v => v.toFixed(v < 1 ? 3 : 2);
  const pc = p => (p < 0.0001 ? 'under 0.01%' : p >= 0.1 ? `${(p * 100).toFixed(1)}%` : `${(p * 100).toPrecision(3)}%`);
  const dec = v => String(Number(v.toFixed(3)));
  const f2 = v => v.toFixed(2);
  const pct = v => `${Math.round(v * 100)}%`;

  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const example = r => { const x = Math.floor(r() * 16); return [x, r() < eta(x) ? 1 : 0]; };

  const LOGF = [0];
  for (let i = 1; i <= M_MAX; i++) LOGF.push(LOGF[i - 1] + Math.log(i));
  function band(n, p) {
    if (n < 1) return [0, 1];
    let cdf = 0, lo = -1;
    for (let k = 0; k <= n; k++) {
      cdf += Math.exp(LOGF[n] - LOGF[k] - LOGF[n - k] + k * Math.log(p) + (n - k) * Math.log(1 - p));
      if (lo < 0 && cdf >= 0.05) lo = k;
      if (cdf >= 0.95) return [lo / n, k / n];
    }
    return [lo / n, 1];
  }

  const wrongOne = m => (m <= 120 ? T.one.miss[m] : 0);
  const exactMiss = (cls, m, eps) => (cls === 'one' ? wrongOne(m) : T[cls][eps > 0.075 ? 'miss10' : 'miss5'][m]);
  const exactRisk = (cls, m) => (cls === 'one' ? (m <= 120 ? T.one.risk[m] : 0.175) : T[cls].risk[m]);
  function cheapest(cls, c) {
    for (let m = 5; m <= 300; m++) if (exactMiss(cls, m, c.eps) <= c.delta) return m;
    return 301;
  }

  function hText(el, text) {
    el.replaceChildren();
    text.split(/(h_[FLUN])/).forEach(part => {
      const m = part.match(/^h_([FLUN])$/);
      if (!m) { if (part) el.append(part); return; }
      const s = document.createElement('sub'); s.textContent = m[1]; el.append('h', s);
    });
    return el;
  }
  const line = text => hText(document.createElement('div'), text);

  function hLabel(s, j, x, y, color) {
    const { pen, ctx } = s;
    pen.text('h', x, y, { align: 'left', color, size: 15, font: 'ui', weight: 500 });
    const hw = ctx.measureText('h').width;
    pen.text(NAMES[j], x + hw + 1, y + 4, { align: 'left', color, size: 12, font: 'ui', weight: 500 });
  }

  function fence(s, l, r, y, color) {
    const { pen } = s, a = 12, b = 5, k = Math.min(5, Math.max(2, (r - l) / 2));
    pen.line([[l + k, y - a], [l, y - a], [l, y - b]], color, 1.5);
    pen.line([[l, y + b], [l, y + a], [l + k, y + a]], color, 1.5);
    pen.line([[r - k, y - a], [r, y - a], [r, y - b]], color, 1.5);
    pen.line([[r, y + b], [r, y + a], [r - k, y + a]], color, 1.5);
  }

  function marker(s, x, y, color) {
    const { ctx } = s;
    ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(x, y - 6); ctx.lineTo(x + 8, y); ctx.lineTo(x, y + 6); ctx.closePath(); ctx.fill();
  }

  function mount(host, mode) {
    host.replaceChildren(document.getElementById('pac-lab').content.cloneNode(true));
    const uid = `${host.id}-`, $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    const explore = mode === 'explore';
    let resets = 0;
    const code = K.code($('code'), explore ? 'h = erm(one_feature_rules, draw(m={m}))' : 'eps, delta = {eps}, {delta}\nh = erm({cls}, draw(m={m}))');

    function sequence(seed, twelve) {
      const r = rng(seed), xs = twelve ? TWELVE.slice() : [];
      while (xs.length < M_MAX) xs.push(example(r));
      const cum = [0, 1, 2, 3].map(() => new Int32Array(M_MAX + 1));
      xs.forEach(([x, y], t) => { for (let j = 0; j < 4; j++) cum[j][t + 1] = cum[j][t] + (MSG[x][j] !== y ? 1 : 0); });
      return { xs, cum };
    }

    const st = explore
      ? { seed: SEED, twelve: false, m: 5, p: 5, predicted: false, pinned: null, resamples: 0 }
      : { predicted: false, cls: 'all', labels: 20, caseIx: 0, run: null, solved: false, first: null, shown: 0, q2done: false, runs: 0 };
    if (explore) Object.assign(st, sequence(st.seed, false));

    const at = n => {
      const ls = st.cum.map(c => (n ? c[n] / n : 0));
      let k = 0;
      for (let j = 1; j < 4; j++) if (st.cum[j][n] < st.cum[k][n]) k = j;
      return { ls, k };
    };

    const loop = K.loop(host, dt => {
      if (explore) {
        st.p = Math.min(st.m, st.p + dt * st.rate);
        stage.redraw();
        if (st.p >= st.m) { loop.stop(); render(); }
      } else {
        st.shown = Math.min(TRIALS, st.shown + dt * TRIALS / 1.2);
        stage.redraw();
        if (st.shown >= TRIALS) { loop.stop(); render(); }
      }
    });
    const waits = explore
      ? { guess: ['explore-controls', 'code', 'stage', 'key1', 'readout', 'row', 'jump'], draw: ['pin', 'twelve'] }
      : { guess: ['fix-controls', 'code', 'readout', 'row'], run: ['stage', 'key2', 'meter'] };
    Object.entries(waits).forEach(([name, keys]) => keys.forEach(k => { $(k).dataset.after = name; }));
    const show = K.hold(host);
    const hide = name => waits[name].forEach(k => { $(k).hidden = true; });

    function animate() {
      if (explore) {
        st.rate = Math.max(8, st.m / 1.6);
        if (K.reduced.matches) { st.p = st.m; return; }
        st.p = 0;
      } else {
        if (K.reduced.matches) { st.shown = TRIALS; return; }
        st.shown = 0;
      }
      loop.start();
    }
    const busy = () => (explore ? st.p < st.m : st.run && st.shown < TRIALS);

    function drawExplore(s) {
      const { pen, c, w, ctx } = s, phone = w < 560, left = phone ? 44 : 64, right = w - 18;
      const X = v => left + (right - left) * Math.min(Math.max(v, 0), 1), top = 40, rowH = phone ? 46 : 48;
      const n = Math.floor(st.p), shown = st.predicted;
      pen.text(phone ? 'risk of each hypothesis' : 'true risk and empirical risk of each one-feature hypothesis', left, 16, { align: 'left', color: c.ink, size: 13, font: 'ui', weight: 600 });
      const bottom = top + 4 * rowH;
      pen.line([[X(BAYES), top - 6], [X(BAYES), bottom]], c.soft, 1.5, [2, 4]);
      if (!phone) pen.text('0.125', X(BAYES) + 4, top - 4, { align: 'left', color: c.soft, size: 12 });
      const view = shown ? at(n) : null;
      const bands = shown ? R.map(p => band(n, p)) : null;
      for (let j = 0; j < 4; j++) {
        const y = top + j * rowH + rowH / 2;
        pen.line([[X(0), y], [X(1), y]], c.rule, 1);
        hLabel(s, j, phone ? 6 : 22, y + 5, c.ink);
        if (!shown) continue;
        if (n > 0) {
          const [lo, hi] = bands[j];
          fence(s, X(lo), X(hi), y, c.soft);
        }
        pen.line([[X(R[j]), y - 14], [X(R[j]), y + 14]], c.ink, 2);
        if (st.pinned) {
          ctx.setLineDash([4, 3]); pen.ring(X(st.pinned.ls[j]), y, 8, c.input, 1.5); ctx.setLineDash([]);
        }
        if (n > 0) {
          const fresh = n < st.m && n > 0 && st.cum[j][n] !== st.cum[j][n - 1];
          pen.dot(X(view.ls[j]), y, 5, fresh ? c.accent : c.ink);
        }
        if (n > 0 && view.k === j) marker(s, phone ? 30 : 6, y, view.k === 0 ? c.ink : c.accent);
      }
      [0, 0.25, 0.5, 0.75, 1].forEach(v => {
        pen.line([[X(v), bottom + 2], [X(v), bottom + 7]], c.soft, 1);
        pen.text(String(v), X(v), bottom + 22, { align: v === 1 ? 'right' : v === 0 ? 'left' : 'center', color: c.soft, size: 12 });
      });
      if (!shown) pen.text('hidden until you predict', (X(0) + X(1)) / 2, top + 2 * rowH + 4, { color: c.soft, size: 13, font: 'ui' });
      else if (n < st.m) pen.text(`example ${num(n)} of ${num(st.m)}`, right, 16, { align: 'right', color: c.soft, size: 12 });
    }

    function drawFix(s) {
      const { pen, c, w } = s, phone = w < 560, left = 12, right = w - 12, run = st.run, cls = CLASSES[st.cls], cs = CASES[st.caseIx];
      const lo = 0.1, hi = 0.6125, X = v => left + (right - left) * (v - lo) / (hi - lo);
      const top = 66, base = s.h - 34, H = base - top;
      pen.text(phone ? 'true risk of the shipped filter' : 'true risk of the shipped filter, one bar per value, over 1,000 training sequences', left, 14, { align: 'left', color: c.ink, size: 13, font: 'ui', weight: 600 });
      const best = cls.best, ceil = best + cs.eps;
      if (run) {
        const bw = (X(0.15) - X(0.125)) * 0.82, shown = Math.floor(st.shown), counts = new Array(20).fill(0);
        for (let t = 0; t < shown; t++) counts[run.bins[t]]++;
        const peak = Math.max(...run.final);
        counts.forEach((k, b) => {
          if (!k) return;
          const v = 0.125 + 0.025 * b, x = X(v), h = Math.max(1, H * k / peak);
          pen.rect(x - bw / 2, base - h, bw, h, v > ceil + 1e-9 ? c.accent : c.ink, v > ceil + 1e-9 ? 1 : 0.85);
        });
        if (!phone) pen.text(`tallest bar: ${num(peak)} runs`, right, 14, { align: 'right', color: c.soft, size: 12 });
      } else {
        pen.text('no trials yet', (left + right) / 2, (top + base) / 2, { color: c.soft, size: 13, font: 'ui' });
      }
      pen.line([[left, base], [right, base]], c.soft, 1);
      [0.125, 0.225, 0.325, 0.425, 0.525].forEach(v => {
        pen.line([[X(v), base], [X(v), base + 5]], c.soft, 1);
        pen.text(String(v), X(v), base + 20, { color: c.soft, size: 12 });
      });
      pen.text('0.6+', X(0.6), base + 20, { color: c.soft, size: 12 });
      const marks = best === BAYES
        ? [[BAYES, `Bayes = best ${dec(best)}`, c.soft, [2, 4]], [ceil, `best + ε = ${dec(ceil)}`, c.accent, [6, 4]]]
        : [[BAYES, `Bayes ${dec(BAYES)}`, c.soft, [2, 4]], [best, `best ${dec(best)}`, c.ink, []], [ceil, `best + ε = ${dec(ceil)}`, c.accent, [6, 4]]];
      marks.forEach(([v, label, color, dash], i) => {
        const y = 32 + i * 15, x = X(v), flip = x > right - 150;
        pen.line([[x, y + 4], [x, base]], color, 1.5, dash);
        pen.text(label, flip ? x - 5 : x + 5, y + 4, { align: flip ? 'right' : 'left', color: color === c.accent ? c.accentInk : color, size: 12 });
      });
    }

    const stage = K.stage($('stage'), s => (explore ? drawExplore(s) : drawFix(s)), {
      height: w => (explore ? 40 + 4 * (w < 560 ? 46 : 48) + 34 : (w < 560 ? 250 : 240)),
    });

    function exploreWhy() {
      const m = st.m, wrong = wrongOne(m), v = at(m), b = band(m, R[0]);
      const ret = `ERM returned h_${NAMES[v.k]}${v.k === 0 ? ', the best in the class' : ', not the best in the class'}, true risk ${dec(R[v.k])}.`;
      const odds = m <= 120 ? `ERM returns a hypothesis other than h_F in ${pc(wrong)} of training sequences of this size` : 'ERM returns a hypothesis other than h_F in under 0.01% of training sequences of this size';
      if (st.twelve && m === 12) return `These are the twelve examples from the table: empirical risks 0.25, 0.42, 0.33 and 0.5. ${ret} h_F scored 0.25, 0.075 above its true risk, and that is normal at m = 12: 90% of training sequences put its empirical risk between ${dec(b[0])} and ${dec(b[1])}. ${odds}.`;
      if (m < 12) return `Few examples: the brackets are wide and overlap, so a worse hypothesis can look best. ${odds}. This run, ${ret} Press Resample a few times.`;
      if (m < 100) return `The brackets get narrower as m grows. ${odds}. This run, ${ret}`;
      if (m < M_MAX) return `At this size the bracket of h_F stands clear of the other three, and ERM almost always returns h_F. ${odds}. This run, ${ret} Even so, the empirical risk of h_F is only an estimate: at least 90% of runs put it between ${dec(b[0])} and ${dec(b[1])}.`;
      return `The far end, 1,000 examples. At least 90% of training sequences put the empirical risk of h_F between ${dec(b[0])} and ${dec(b[1])}. This run, ${ret} More examples cannot take this class below 0.175, its best: the dotted floor at 0.125 is out of its reach.`;
    }

    function exploreRender() {
      $('m').value = st.m; $('m-out').textContent = num(st.m);
      code({ m: st.m });
      ['m', 'resample', 'pin', 'twelve'].forEach(k => { $(k).disabled = !st.predicted; });
      const shown = st.predicted && !busy(), v = at(st.m);
      $('result').replaceChildren(
        line(`m = ${num(st.m)} · empirical risks ${shown ? NAMES.split('').map((ch, j) => `h_${ch} ${r3(v.ls[j])}`).join(', ') : '?'}`),
        line(`ERM returns ${shown ? `h_${NAMES[v.k]} · true risk ${dec(R[v.k])}` : '?'}`),
      );
      hText($('why'), !st.predicted ? 'Answer the question above to unlock the slider. The lab is set to 5 examples.'
        : busy() ? `Drawing ${num(st.m)} examples, one at a time.` : exploreWhy());
      $('key-pin').hidden = !st.pinned;
      $('compare').hidden = !st.pinned || busy();
      if (st.pinned) {
        const P = st.pinned, same = P.m === st.m && P.seed === st.seed && P.twelve === st.twelve;
        const now = `m = ${num(st.m)}, empirical risk of h_F ${r3(v.ls[0])}, ERM returns h_${NAMES[v.k]}`;
        hText($('compare'), same ? `Pinned this run: ${now}. Move m or press Resample to compare.`
          : `Pinned: m = ${num(P.m)}, empirical risk of h_F ${r3(P.ls[0])}, ERM returned h_${NAMES[P.k]}. Now: ${now}.`);
      }
      $('stage').setAttribute('aria-label', shown
        ? `With ${num(st.m)} examples the empirical risks are ${NAMES.split('').map((ch, j) => `h${ch} ${r3(v.ls[j])}`).join(', ')} against true risks 0.175, 0.425, 0.425 and 0.5; ERM returns h${NAMES[v.k]}.`
        : 'Four one-feature hypotheses, their risks hidden until you predict.');
    }

    function trial(r, cls, m) {
      if (cls === 'one') {
        const mis = [0, 0, 0, 0];
        for (let i = 0; i < m; i++) { const [x, y] = example(r); for (let j = 0; j < 4; j++) if (MSG[x][j] !== y) mis[j]++; }
        let k = 0;
        for (let j = 1; j < 4; j++) if (mis[j] < mis[k]) k = j;
        return R[k];
      }
      const cell = cls === 'flu' ? x => x >> 1 : x => x, votes = new Int32Array(16);
      for (let i = 0; i < m; i++) { const [x, y] = example(r); votes[cell(x)] += y ? 1 : -1; }
      let risk = 0;
      for (let x = 0; x < 16; x++) risk += (votes[cell(x)] > 0 ? 1 - eta(x) : eta(x)) / 16;
      return risk;
    }

    function runTrials() {
      const cs = CASES[st.caseIx], cls = st.cls, m = st.labels, r = rng(SEED + 104729 * ++st.runs);
      const ceil = CLASSES[cls].best + cs.eps, bins = new Int32Array(TRIALS), final = new Array(20).fill(0);
      let misses = 0;
      for (let t = 0; t < TRIALS; t++) {
        const v = trial(r, cls, m), b = Math.min(19, Math.max(0, Math.round((v - 0.125) / 0.025)));
        bins[t] = b; final[b]++;
        if (v > ceil + 1e-9) misses++;
      }
      const exact = exactMiss(cls, m, cs.eps), floor = cheapest(cls, cs);
      st.run = { cls, m, bins, final, misses, exact, floor, pass: exact <= cs.delta, risk: exactRisk(cls, m), id: st.runs };
      st.solved = st.run.pass && m <= Math.floor(floor * 1.1);
      if (!st.first) st.first = { m, cls, exact, id: st.runs };
      animate();
    }

    function fixWhy() {
      const cs = CASES[st.caseIx], run = st.run;
      if (!st.predicted) return 'Answer the question above to unlock the controls.';
      if (!run) return 'Choose a class and a label budget, then press “Run 1,000 trials”.';
      if (busy()) return 'Running 1,000 training sequences…';
      const allowed = pct(cs.delta), batch = `${num(run.misses)} of 1,000 runs`;
      if (!run.pass) {
        const lucky = run.misses <= cs.delta * TRIALS, cure = run.cls === 'one' ? 'Buy more labels.' : 'More labels, or a smaller class.';
        return lucky
          ? `Only ${batch} missed, but this batch was lucky: at ${run.m} labels the exact chance of a miss is ${pc(run.exact)}, more than the ${allowed} the promise allows. The promise is about that chance, not about one batch. ${cure}`
          : `In ${batch} the shipped filter was more than ${f2(cs.eps)} above the best in this class. The exact chance of a miss at ${run.m} labels is ${pc(run.exact)}, more than the ${allowed} the promise allows. ${cure}`;
      }
      const noise = run.misses > cs.delta * TRIALS ? ` This batch had ${num(run.misses)} misses, more than ${num(Math.round(cs.delta * TRIALS))}: a batch wobbles by chance, and the exact figure is the one that counts.` : '';
      if (!st.solved) return `Promise kept: at ${run.m} labels the exact chance of a miss is ${pc(run.exact)}.${noise} But you are more than 10% above the cheapest budget for this class. Every label costs someone a click, so cut.`;
      if (run.cls === 'one') return `Promise kept, and cheaply: ${run.m} labels, exact chance of a miss ${pc(run.exact)}.${noise} But look at the Bayes line: the best this class can do is 0.175.`;
      return `Promise kept with ${run.m} labels, within 10% of this class’s cheapest: exact chance of a miss ${pc(run.exact)}.${noise} On average this filter’s true risk is ${r3(run.risk)}; the Bayes risk is 0.125.`;
    }

    let counting = 0;
    function countDown(el, from, to, id) {
      if (el.dataset.run === String(id)) return;
      el.dataset.run = String(id);
      cancelAnimationFrame(counting);
      if (K.reduced.matches) { el.textContent = pc(to); return; }
      const t0 = performance.now(), span = 900;
      const step = now => {
        const u = Math.min(1, (now - t0) / span), e = 1 - (1 - u) ** 3;
        el.textContent = pc(from + (to - from) * e);
        if (u < 1) counting = requestAnimationFrame(step);
      };
      counting = requestAnimationFrame(step);
    }

    const unlock = () => document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' }));

    function askSecond() {
      const q = $('q2');
      if (st.caseIx !== 0 || st.q2done || !q.hidden) return;
      q.hidden = false;
      const c0 = CASES[0], b = { one: cheapest('one', c0), flu: cheapest('flu', c0), all: cheapest('all', c0) };
      const rk = { one: exactRisk('one', b.one), flu: exactRisk('flu', b.flu), all: exactRisk('all', b.all) };
      const right = Object.keys(rk).reduce((a, k) => (rk[k] < rk[a] ? k : a), 'one');
      K.ask(q, {
        question: 'One more prediction. Suppose you ran each class at its own cheapest passing budget. Which would ship the filter with the lowest true risk?',
        options: [['one', 'One feature'], ['flu', 'Any rule on F, L, U'], ['all', 'Anything goes']], right,
        hints: {
          one: 'Its promise is the cheapest, but it is a promise relative to 0.175. Can its filter ever go below that?',
          all: 'Its best is 0.125 too, but its 65,536 hypotheses need far more labels before the tally settles. Try it at its own cheapest budget and compare the bulk of the histogram.',
          flu: 'Compare the average true risk each class reaches at its own cheapest budget.',
        },
        explain: `At their cheapest passing budgets the average true risks are ${r3(rk.one)} for one feature (${b.one} labels), ${r3(rk.flu)} for any rule on F, L, U (${b.flu} labels) and ${r3(rk.all)} for anything goes (${b.all} labels). The cheapest promise is not the best filter. The class whose bias is right, the one that ignores N, gets closest to the Bayes risk. The table under the lab is now unlocked.`,
        onSolved: () => { st.q2done = true; unlock(); },
        focusAfter: () => $('another'),
      });
    }

    function fixRender() {
      const cs = CASES[st.caseIx], cls = CLASSES[st.cls], run = st.run, done = run && !busy();
      host.querySelectorAll('[data-cls]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.cls === st.cls)); b.disabled = !st.predicted; });
      host.querySelectorAll('[data-note]').forEach(el => { el.hidden = el.dataset.note !== st.cls; });
      $('labels').value = st.labels; $('labels').disabled = !st.predicted; $('train').disabled = !st.predicted;
      $('labels-out').textContent = num(st.labels);
      code({ eps: cs.eps, delta: cs.delta, cls: { one: 'one_feature_rules', flu: 'rules_on_F_L_U', all: 'all_rules' }[st.cls], m: st.labels });
      $('task-text').textContent = cs.text;
      const parts = [line(`${cls.name} (${cls.size}) · ${done ? run.m : st.labels} labels · ε = ${f2(cs.eps)}, δ = ${f2(cs.delta)}`)];
      if (done) {
        parts.push(line(`best in the class ${dec(cls.best)} · promise: true risk at most ${dec(cls.best + cs.eps)}`));
        const missLine = document.createElement('div');
        missLine.append(`${num(run.misses)} of 1,000 runs missed · exact chance of a miss `);
        const v = document.createElement('span'); v.className = st.solved ? 'ok' : run.pass ? '' : 'changed'; v.textContent = pc(run.exact);
        missLine.append(v, ` (allowed: ${pct(cs.delta)})`);
        parts.push(missLine);
      } else if (!run) parts.push(line('not run yet'));
      $('result').replaceChildren(...parts);
      hText($('why'), fixWhy());
      K.meter($('meter'), done ? run.exact : 0, { max: 0.1, known: Boolean(done), text: done ? `${pc(run.exact)}${run.exact > 0.1 ? ', past the bar' : ''}` : '?' });
      $('meter').classList.toggle('k-ok', Boolean(done && st.solved));
      $('win').hidden = !(done && st.solved);
      if (st.caseIx !== 0) $('q2').hidden = true;
      $('another').hidden = !(done && st.solved);
      if (done && st.solved) {
        hText($('win-promise'), '');
        $('win-promise').append(`With probability at least ${pct(1 - cs.delta)}, the shipped filter’s true risk is at most `);
        const b = document.createElement('b'); b.textContent = dec(cls.best + cs.eps);
        $('win-promise').append(b, ` (the best in ${cls.name}, ${dec(cls.best)}, plus ε = ${f2(cs.eps)}).`);
        $('win-m').textContent = `${run.m} labels`;
        $('win-first-wrap').hidden = st.first.id === run.id;
        $('win-first').textContent = `${pc(st.first.exact)} (${CLASSES[st.first.cls].name}, ${st.first.m} labels)`;
        countDown($('win-now'), st.first.exact, run.exact, run.id);
        const other = run.cls !== 'one';
        $('win-head').textContent = other ? 'Kept for this class' : 'Fixed: the promise is in writing';
        $('win-other').hidden = !other;
        if (st.q2done || st.caseIx !== 0) unlock();
        askSecond();
      }
      $('stage').setAttribute('aria-label', done
        ? `Histogram of the shipped filter’s true risk over 1,000 training sequences for ${cls.name} with ${run.m} labels: ${num(run.misses)} runs above the promise of ${dec(cls.best + cs.eps)}.`
        : `${cls.name}: no trials yet.`);
    }

    function render() {
      if (explore) exploreRender(); else fixRender();
      stage.resize();
    }

    if (explore) {
      ['fix-controls', 'meter', 'another', 'win', 'key2'].forEach(k => { $(k).hidden = true; });
      $('task-text').textContent = 'ERM reads a few labelled messages from the noisy mail room and picks one of four rules, one per feature.';
      $('task').hidden = false;
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      K.ask(q, {
        question: 'Predict first. ERM gets only 5 examples from the noisy mail room. How often does it return something other than the “FREE” rule, the best of the four?',
        options: [['100', 'About 1 time in 100'], ['20', 'About 1 time in 20'], ['5', 'About 1 time in 5'], ['2', 'About half the time']], right: '5',
        hints: {
          100: 'Five examples is very little to go on, and some of the clicks slip. It gets fooled far more often than that.',
          20: 'Closer, but five examples is less to go on than that. It gets fooled more often.',
          2: 'The “FREE” rule is well ahead of the other three, so even five examples pick it most of the time.',
        },
        explain: 'With 5 examples ERM returns a rule other than h_F in 21.4% of training sequences, about 1 in 5. Press Resample until you catch it, then push the slider up and watch it stop being fooled.',
        onSolved: () => { st.predicted = true; show('guess'); animate(); render(); },
        focusAfter: () => $('resample'),
      });
      q.querySelectorAll('.k-feedback').forEach(fb => new MutationObserver(() => {
        if (/h_F/.test(fb.textContent)) hText(fb, fb.textContent);
      }).observe(fb, { childList: true }));
      $('m').addEventListener('input', () => { st.m = Number($('m').value); st.p = st.m; show('draw'); render(); });
      $('resample').addEventListener('click', () => {
        st.resamples++; st.twelve = false; st.seed = SEED + 7919 * resets + 1000 * st.resamples;
        Object.assign(st, sequence(st.seed, false)); show('draw'); animate(); render();
      });
      $('twelve').addEventListener('click', () => {
        st.twelve = true; st.m = 12; Object.assign(st, sequence(st.seed, true)); animate(); render();
      });
      $('pin').addEventListener('click', () => {
        const v = at(st.m);
        st.pinned = { m: st.m, seed: st.seed, twelve: st.twelve, ls: v.ls, k: v.k };
        render();
      });
      $('reset').addEventListener('click', () => {
        resets++;
        st.seed = SEED + 7919 * resets;
        Object.assign(st, sequence(st.seed, false), { m: 5, p: 5, pinned: null, resamples: 0, twelve: false });
        hide('draw'); render(); $('reset').focus();
      });
    } else {
      ['explore-controls', 'resample', 'pin', 'twelve', 'jump', 'key1'].forEach(k => { $(k).hidden = true; });
      $('task').hidden = false;
      $('reset').classList.add('quiet');
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      K.ask(q, {
        question: 'One prediction before you start. Which class keeps the promise with the fewest labels?',
        options: [['one', 'One feature'], ['flu', 'Any rule on F, L, U'], ['all', 'Anything goes'], ['same', 'They all need the same']], right: 'one',
        hints: {
          flu: 'Its best is lower, but it has 256 hypotheses, and the promise is measured from each class’s own best. Which class can ERM pin down with the fewest examples?',
          all: 'Every message needs its own tally, and an unseen message gets keep. How many examples until all 16 have been seen often enough?',
          same: 'The promise is relative to each class’s own best. Does a class of 4 need as many examples to find its best as a class of 65,536?',
        },
        explain: 'The one-feature class has only four hypotheses, and its three wrong ones sit far above its best, so few labels are enough to tell them apart. The promise says nothing about how good that best is. Now find the budget by running trials.',
        onSolved: () => { st.predicted = true; show('guess'); render(); },
        focusAfter: () => host.querySelector('[data-cls="one"]'),
      });
      host.querySelectorAll('[data-cls]').forEach(b => b.addEventListener('click', () => { st.cls = b.dataset.cls; st.run = null; st.solved = false; render(); }));
      $('labels').addEventListener('input', () => { st.labels = Number($('labels').value); st.run = null; st.solved = false; render(); });
      $('train').addEventListener('click', () => { show('run'); runTrials(); render(); });
      $('another').addEventListener('click', () => {
        st.caseIx = (st.caseIx + 1) % CASES.length;
        Object.assign(st, { cls: 'all', labels: 20, run: null, solved: false, first: null });
        hide('run'); render(); $('train').focus();
      });
      $('reset').addEventListener('click', () => {
        Object.assign(st, { cls: 'all', labels: 20, run: null, solved: false, first: null });
        hide('run'); render(); $('reset').focus();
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
