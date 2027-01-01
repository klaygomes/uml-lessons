(() => {
  const K = window.Kit;
  const S = [[0.8, 0.2, 1], [0.6, 0.6, 1], [0.9, 0.4, 1], [0.1, 0.9, -1], [0.4, 0.8, -1], [0.7, 0.3, -1]];
  const BOTTOM = { 0.1: [11 / 7, -9 / 7], 0.05: [11 / 7, -9 / 7], 0.2: [11 / 12, -2 / 3], 0.01: [15 / 7, -65 / 28] };
  const RUNS = 100;
  const num = v => v.toLocaleString('en-US');
  const gapText = v => (v < 0.00005 ? 'under 0.0001' : v.toFixed(4));
  const size = k => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(k));

  const objective = (a, b, lam) => lam / 2 * (a * a + b * b) + S.reduce((s, [x, y, l]) => s + Math.max(0, 1 - l * (a * x + b * y)), 0) / 6;
  const fast = (lam, T) => 2 * (1 + Math.log(T)) / (lam * T);
  const slow = (lam, T) => 2 * Math.sqrt(2 / (lam * T));
  function fewest(lam, eps) {
    let lo = 1, hi = 2;
    while (fast(lam, hi) > eps) { lo = hi; hi *= 2; }
    while (hi - lo > 1) { const mid = Math.floor((lo + hi) / 2); if (fast(lam, mid) > eps) lo = mid; else hi = mid; }
    return hi;
  }

  function rng32(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function gaps(lam, marks, eta) {
    const f = objective(...BOTTOM[lam], lam), at = new Map(marks.map((T, i) => [T, i])), out = marks.map(() => 0);
    const last = Math.max(...marks);
    for (let k = 0; k < RUNS; k++) {
      const r = rng32(k * 977 + 11);
      let a = 0, b = 0, sa = 0, sb = 0;
      for (let t = 1; t <= last; t++) {
        sa += a; sb += b;
        const [x, y, l] = S[Math.floor(r() * 6)];
        let ga = lam * a, gb = lam * b;
        if (l * (a * x + b * y) < 1) { ga -= l * x; gb -= l * y; }
        const step = eta || 1 / (lam * t);
        a -= step * ga; b -= step * gb;
        const i = at.get(t);
        if (i !== undefined) out[i] += (objective(sa / t, sb / t, lam) - f) / RUNS;
      }
    }
    return out;
  }

  function logAxis(s, box, xs, ys, xTicks, yTicks) {
    const { pen, c } = s, fig = size('--text-fig');
    const X = v => box.x0 + (box.x1 - box.x0) * Math.log(v / xs[0]) / Math.log(xs[1] / xs[0]);
    const Y = v => box.y1 - (box.y1 - box.y0) * Math.log(Math.min(ys[1], Math.max(ys[0], v)) / ys[0]) / Math.log(ys[1] / ys[0]);
    const say = (t, x, y, o = {}) => pen.text(t, x, y, { size: fig, color: c.soft, ...o });
    yTicks.forEach(v => { pen.line([[box.x0, Y(v)], [box.x1, Y(v)]], c.rule, 1); say(String(v), box.x0 - 6, Y(v) + 4, { align: 'right' }); });
    xTicks.forEach(v => { pen.line([[X(v), box.y1], [X(v), box.y1 + 4]], c.soft, 1); say(num(v), X(v), box.y1 + 17, { align: 'center' }); });
    return { X, Y, say };
  }

  function walkLab() {
    const host = document.getElementById('lab1'), $ = k => host.querySelector(`[data-k="${k}"]`), show = K.hold(host);
    const TS = Array.from({ length: 41 }, (_, i) => Math.round(10 ** (i / 10)));
    for (let i = 1; i < TS.length; i++) if (TS[i] <= TS[i - 1]) TS[i] = TS[i - 1] + 1;
    const st = { i: 10, eta: 0.2, on: false, shrink: null, fixed: {} };
    const code = K.code($('code'), 'fixed  = {eta}\nshrink = 1 / (0.1 * t)');
    let stage = null;

    function draw(s) {
      const { pen, c } = s;
      const box = { x0: 46, x1: s.w - 28, y0: 24, y1: s.h - 40 };
      const A = logAxis(s, box, [1, 10000], [0.001, 3], s.w < 560 ? [1, 100, 10000] : [1, 10, 100, 1000, 10000], [0.001, 0.01, 0.1, 1]);
      A.say('gap above the bottom (log)', 8, 14, { align: 'left' });
      A.say('steps T (log)', box.x1, s.h - 6, { align: 'right' });
      const curve = (ys, color, dash) => {
        pen.line(ys.slice(0, st.i + 1).map((v, i) => [A.X(TS[i]), A.Y(v)]), color, 2.5, dash);
        pen.dot(A.X(TS[st.i]), A.Y(ys[st.i]), 5, color);
      };
      curve(st.fixed[st.eta], c.soft, [6, 4]);
      curve(st.shrink, c.accent, []);
    }

    function render() {
      $('t').value = String(st.i);
      const T = TS[st.i], a = st.shrink[st.i], b = st.fixed[st.eta][st.i];
      $('t-out').textContent = num(T);
      host.querySelectorAll('[data-eta]').forEach(x => x.setAttribute('aria-pressed', String(Number(x.dataset.eta) === st.eta)));
      code({ eta: st.eta });
      $('gaps').textContent = `At T = ${num(T)}: shrinking ${gapText(a)}; fixed η = ${st.eta}: ${gapText(b)}.`;
      let why;
      if (T === 1) why = 'After one step the average is still the starting point, so both walks sit at the same height.';
      else if (Math.max(a / b, b / a) < 1.05) why = 'The two are about level.';
      else if (a > b) why = `The shrinking walk is behind, ${(a / b).toFixed(1)} times higher: its wild first steps are still in its average. Keep dragging.`;
      else {
        why = `The shrinking walk is ahead: ${(b / a).toFixed(1)} times closer to the bottom.`;
        const half = st.fixed[st.eta][Math.max(0, st.i - 3)];
        if (st.i >= 20) why += half / b < 1.2 ? ' The fixed step is flattening out: the last doubling of T bought it little.' : ' The fixed step is still coming down.';
      }
      $('why').textContent = why;
      stage.cv.setAttribute('aria-label', `Gap against steps up to T = ${T}. Shrinking: ${gapText(a)}. Fixed step ${st.eta}: ${gapText(b)}.`);
      stage.redraw();
    }

    function open() {
      st.shrink = gaps(0.1, TS, 0);
      [0.05, 0.2, 1].forEach(e => { st.fixed[e] = gaps(0.1, TS, e); });
      st.on = true;
      show('body');
      stage = K.stage($('stage'), draw);
      stage.cv = $('stage');
      render();
    }

    K.ask($('ask'), {
      question: 'Place your bet. After 4,000 steps, whose average ends closer to the bottom: a fixed step η = 0.2 all the way, or the shrinking 1/(λt)?',
      options: [['fixed', 'The fixed 0.2, it never does anything wild'], ['same', 'About a tie'], ['shrink', 'The shrinking one, several times closer']],
      right: 'shrink',
      hints: {
        fixed: 'Near the bottom a fixed step keeps the same size for ever, so the walk keeps bouncing across it. What does that do to its average?',
        same: 'By step 4,000 the shrinking walk’s step is 1/(0.1 · 4,000) = 0.0025, eighty times shorter than 0.2.',
      },
      explain: 'The shrinking one. Don’t take my word for it: drag T to the right, past 4,000, and watch who leads when.',
      onSolved: open,
      focusAfter: () => $('t'),
    });
    $('t').addEventListener('input', () => { st.i = Number($('t').value); show('etas'); render(); });
    host.querySelectorAll('[data-eta]').forEach(x => x.addEventListener('click', () => { st.eta = Number(x.dataset.eta); render(); }));
  }

  function signLab() {
    const host = document.getElementById('lab2'), $ = k => host.querySelector(`[data-k="${k}"]`), show = K.hold(host);
    const JOBS = [
      { name: 'Tuesday', lam: 0.05, eps: 0.05, slot: 10000 },
      { name: 'Her own job', lam: 0.01, eps: 0.05, slot: 48000 },
    ];
    const st = { j: 0, T: 1000, signed: false, measured: null, note: '', done: [] };
    const code = K.code($('code'), 'lam, eps, T = {lam}, {eps}, {T}\nnew = 2*(1 + log(T)) / (lam*T)\nold = 2 * sqrt(2 / (lam*T))');
    let stage = null;
    const job = () => JOBS[st.j];
    const range = () => [100, Math.round(1.5 * job().slot)];
    const sig3 = v => { const p = 10 ** Math.max(0, Math.floor(Math.log10(v)) - 2); return Math.round(v / p) * p; };
    const slideToT = i => { const [lo, hi] = range(); return Math.round(sig3(lo * (hi / lo) ** (i / 1000))); };
    const toSlide = T => { const [lo, hi] = range(); return Math.round(1000 * Math.min(1, Math.max(0, Math.log(T / lo) / Math.log(hi / lo)))); };
    const valid = () => Number.isInteger(st.T) && st.T >= 100;
    const certText = (v, eps) => (Math.abs(v - eps) < 0.0001 ? v.toFixed(7) : v.toFixed(4));

    function draw(s) {
      const { pen, c, ctx } = s, fig = size('--text-fig');
      const R = job(), x0 = 12, x1 = s.w - 12, lo = 0.0001, hi = 100;
      const X = v => x0 + (x1 - x0) * Math.log(Math.min(hi, Math.max(lo, v)) / lo) / Math.log(hi / lo);
      const say = (t, x, y, o = {}) => pen.text(t, x, y, { size: fig, color: c.ink, ...o });
      const bar = (name, v, y) => {
        say(valid() ? `${name}: ${certText(v, R.eps)}` : name, x0, y - 8, { align: 'left' });
        ctx.fillStyle = v <= R.eps ? c.ok : c.accent;
        if (valid()) ctx.fillRect(x0, y, X(v) - x0, 18);
      };
      bar('new ceiling, ηₜ = 1/(λt)', fast(R.lam, st.T), 34);
      bar('last lesson’s ceiling, fixed step', slow(R.lam, st.T), 92);
      if (st.measured !== null) {
        say(`measured gap, 100 runs: ${gapText(st.measured)}`, x0, 142, { align: 'left' });
        pen.dot(X(st.measured), 158, 6, c.ink);
      }
      [[34, 52], [92, 110], [146, 172]].forEach(([a, b]) => pen.line([[X(R.eps), a], [X(R.eps), b]], c.ink, 2, [6, 4]));
      say(`ε = ${R.eps}`, X(R.eps), 208, { align: 'center' });
      pen.line([[x0, 176], [x1, 176]], c.soft, 1);
      (s.w < 500 ? [0.0001, 0.01, 1, 100] : [0.0001, 0.001, 0.01, 0.1, 1, 10, 100]).forEach((v, i, all) => {
        pen.line([[X(v), 176], [X(v), 180]], c.soft, 1);
        say(String(v), X(v), 194, { color: c.soft, align: i === 0 ? 'left' : i === all.length - 1 ? 'right' : 'center' });
      });
      say('log scale', x1, 224, { color: c.soft, align: 'right' });
    }

    function render() {
      const R = job();
      $('task').textContent = `${R.name} (${st.j + 1} of 2): λ = ${R.lam}, tolerance ε = ${R.eps}, slot of ${num(R.slot)} steps.`;
      $('slide').value = String(toSlide(st.T || 100));
      $('num').disabled = st.signed; $('slide').disabled = st.signed; $('sign').disabled = st.signed;
      $('next').hidden = !(st.signed && st.j < 1);
      code({ lam: R.lam, eps: R.eps, T: valid() ? st.T : '?' });
      let why = st.note;
      if (!why) why = valid() ? 'Move T and watch the two ceilings. Sign when you’re happy.' : 'Type a whole number of steps, at least 100.';
      $('why').textContent = why;
      $('win').hidden = st.done.length < 2;
      if (st.done.length === 2) $('win-text').textContent = `${st.done.join(' ')} Both with the shrinking schedule, and no step count mentions the two million messages on file. The six-hour solver can take the night off.`;
      $('stage').setAttribute('aria-label', valid() ? `New ceiling ${certText(fast(R.lam, st.T), R.eps)}, last lesson’s ceiling ${certText(slow(R.lam, st.T), R.eps)}, tolerance ${R.eps}.` : 'No number of steps typed.');
      stage.redraw();
    }

    function setT(T) { st.T = T; st.note = ''; st.measured = null; render(); }

    function sign() {
      if (st.signed) return;
      const R = job(), T = st.T, min = fewest(R.lam, R.eps);
      if (!valid()) { st.note = ''; render(); return; }
      const a = fast(R.lam, T), b = slow(R.lam, T);
      if (T > R.slot) st.note = `${num(T)} steps don’t fit the slot, which holds ${num(R.slot)}.`;
      else if (Math.min(a, b) > R.eps) st.note = `Neither ceiling is down to ε = ${R.eps} at ${num(T)} steps, so there is nothing to sign. The lower one is ${certText(Math.min(a, b), R.eps)}. Try more steps.`;
      else if (T > 1.05 * min) st.note = `A ceiling of ${certText(a, R.eps)} is true, but the other jobs want that time: ${num(T)} is more than 5% above the fewest you could sign. Try fewer steps.`;
      else {
        st.signed = true;
        st.measured = gaps(R.lam, [T], 0)[0];
        st.done.push(`${R.name}: ${num(T)} of ${num(R.slot)} steps.`);
        st.note = `Signed: ${certText(a, R.eps)} ≤ ${R.eps}. The 100 runs on the six-message stand-in landed at ${gapText(st.measured)} on average, far below the ceiling. Her signature goes on the ceiling, not on the measurement. Last lesson’s ceiling at this T is ${b.toFixed(4)}: not enough.`;
      }
      render();
      if (st.signed) {
        if (st.done.length === 2) document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' }));
        (st.j < 1 ? $('next') : $('reset')).focus();
      }
    }

    function load(j) {
      st.j = j; st.signed = false; st.measured = null; st.note = ''; st.T = 1000;
      $('num').value = '1000'; render();
    }

    K.ask($('ask'), {
      question: 'Before the jobs, a guess. With λ = 0.1 and ε = 0.05, last lesson’s ceiling, at its best fixed step, gets down to ε at 32,000 steps. About where does the new one get there?',
      options: [['24000', 'About 24,000'], ['16000', 'About 16,000'], ['3700', 'About 3,700']],
      right: '3700',
      hints: {
        24000: 'Put T = 16,000 into the new ceiling: 2(1 + log T)/(λT). You’ll find room to spare.',
        16000: 'Put T = 4,000 into it: 2 · (1 + 8.3)/400. Is that under 0.05?',
      },
      explain: 'About 3,700, almost nine times fewer. And the smaller ε gets, the wider that gap grows. Now her jobs.',
      onSolved: () => {
        show('body');
        stage = K.stage($('stage'), draw, { height: () => 232 });
        load(0);
      },
      focusAfter: () => $('num'),
    });
    $('num').addEventListener('input', () => setT(Number($('num').value.trim().replace(/[.,\s](?=\d{3}(?!\d))/g, ''))));
    $('num').addEventListener('keydown', e => { if (e.key === 'Enter') sign(); });
    $('slide').addEventListener('input', () => { const T = slideToT(Number($('slide').value)); $('num').value = String(T); setT(T); });
    $('sign').addEventListener('click', sign);
    $('next').addEventListener('click', () => { load(st.j + 1); $('num').focus(); });
    $('reset').addEventListener('click', () => { st.done = []; load(0); $('num').focus(); });
  }

  walkLab();
  signLab();
})();
