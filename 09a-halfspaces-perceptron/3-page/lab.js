/* Vector drawing adapted from the iwrzwr visual archive, Vector Closure (Conditional Machines). MIT License, Copyright (c) 2026 Kagan Yaldizkaya. */
(() => {
  const K = window.Kit, M = window.HsModel;
  const RUNS = 20, STREAK = 3, FACTOR = 2;
  const SLOWEST = [3, 0, 1, 2, 7, 5, 6, 4];
  const CASES = [
    { truth: [-1, 2, -3], seed: 1 },
    { truth: [-3, 2, -1], seed: 2 },
    { truth: [-2, 3, -2], seed: 4 },
    { truth: [-4, 3, -2], seed: 2 },
    { truth: [-5, 3, -1], seed: 5 },
    { truth: [-2, 1, -1], seed: 2 },
  ];
  const num = v => (Math.abs(v - Math.round(v)) < 1e-9 ? K.fmt(v, 0) : K.fmt(v, 2));
  const lab = y => (y > 0 ? 'junk' : 'keep');
  const count = v => Math.floor(v + 1e-9).toLocaleString('en-US');

  function plane(s, w, xs, ys) {
    const pad = 32, u = Math.min((s.w - 2 * pad) / (xs[1] - xs[0]), (s.h - 2 * pad) / (ys[1] - ys[0]));
    const x0 = (s.w - u * (xs[1] - xs[0])) / 2, y0 = (s.h - u * (ys[1] - ys[0])) / 2;
    const X = v => x0 + (v - xs[0]) * u, Y = v => y0 + (ys[1] - v) * u;
    const c = s.ctx, p = s.pen;
    const f = ([a, b]) => w[0] + w[1] * a + w[2] * b;
    const corners = [[xs[0], ys[0]], [xs[1], ys[0]], [xs[1], ys[1]], [xs[0], ys[1]]];
    const side = [], cut = [];
    corners.forEach((a, i) => {
      const b = corners[(i + 1) % 4], fa = f(a), fb = f(b);
      if (fa > 0) side.push(a);
      if (fa === 0) cut.push(a);
      if (fa * fb < 0) { const t = fa / (fa - fb), q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; side.push(q); cut.push(q); }
      else if (fa === 0) side.push(a);
    });
    if (side.length > 2 && corners.some(q => f(q) > 0)) {
      c.fillStyle = s.c.inputSoft; c.beginPath();
      side.forEach(([a, b], i) => (i ? c.lineTo(X(a), Y(b)) : c.moveTo(X(a), Y(b))));
      c.closePath(); c.fill();
    }
    for (let v = Math.ceil(xs[0]); v <= xs[1]; v++) { p.line([[X(v), Y(ys[0])], [X(v), Y(ys[1])]], s.c.rule, 1); if (v >= 0) p.text(String(v), X(v), Y(ys[0]) + 14, { color: s.c.soft }); }
    for (let v = Math.ceil(ys[0]); v <= ys[1]; v++) { p.line([[X(xs[0]), Y(v)], [X(xs[1]), Y(v)]], s.c.rule, 1); if (v >= 0) p.text(String(v), X(xs[0]) - 9, Y(v) + 4, { color: s.c.soft }); }
    p.text('“free” count →', X(xs[1]), Y(ys[0]) + 29, { align: 'right', color: s.c.soft });
    p.text('↑ “meeting” count', X(xs[0]), Y(ys[1]) - 8, { align: 'left', color: s.c.soft });
    if ((w[1] || w[2]) && cut.length > 1) p.line([[X(cut[0][0]), Y(cut[0][1])], [X(cut[1][0]), Y(cut[1][1])]], s.c.input, 2.5);
    return { X, Y };
  }
  function dot(s, x, y, label) {
    if (label > 0) s.pen.dot(x, y, 5, s.c.ink);
    else { s.pen.dot(x, y, 5, s.c.paper); s.pen.ring(x, y, 5, s.c.ink, 2); }
  }
  const parts = root => Object.fromEntries([...root.querySelectorAll('[data-k]')].map(e => [e.dataset.k, e]));

  function actOne(root) {
    const el = parts(root), show = K.hold(root), S = M.EIGHT;
    const code = K.code(el.code, 'w = ({b}, {f}, {m})   # bias term, “free”, “meeting”\nupdates = {t}');
    const table = S.map((_, i) => i);
    let order = table, w = [0, 0, 0], t = 0, last = null, done = false, seed = 1, seen = [], stage = null;
    const names = a => a.map(i => S[i].name).join(' ');
    function paint() {
      const wrong = M.mistakes(w, S);
      done = !wrong.length;
      code({ b: num(w[0]), f: num(w[1]), m: num(w[2]), t });
      el.step.disabled = done;
      let text;
      if (done) text = `All eight right after ${t} updates.${t === 15 ? ' No order of these messages takes more.' : ''} Order used: ${names(order)}.`;
      else if (!last) text = `All weights zero, so all eight count as wrong. The learner takes the first wrong one in this order: ${names(order)}.`;
      else text = `Update ${t}: ${last.name} (${lab(last.y)}) was wrong, so its vector was ${last.y > 0 ? 'added' : 'subtracted'}. Still wrong: ${wrong.map(p => p.name).join(', ')}.`;
      el.say.textContent = text;
      el.say.className = `hs-say${done ? ' hs-good' : ''}`;
      el.tally.textContent = seen.length ? `Finished runs: ${seen.length}. Fewest updates: ${Math.min(...seen)}. Most: ${Math.max(...seen)}.` : 'Finished runs: none yet.';
      el.stage.setAttribute('aria-label', `The eight messages and the line of weights ${w.join(', ')}. ${wrong.length} wrong.`);
      if (stage) stage.redraw();
    }
    function start(o) { order = o; w = [0, 0, 0]; t = 0; last = null; paint(); }
    el.step.addEventListener('click', () => {
      const n = M.step(w, S, order);
      if (!n) return;
      w = n.w; t++; last = S[n.i];
      if (!M.mistakes(w, S).length) seen.push(t);
      paint();
      if (done) el.shuffle.focus();
    });
    el.shuffle.addEventListener('click', () => start(M.shuffle(S.length, M.rng(seed++))));
    el.slow.addEventListener('click', () => start(SLOWEST));
    el.reset.addEventListener('click', () => { seen = []; seed = 1; start(table); });
    K.ask(el.ask, {
      question: 'You fixed these eight messages in table order. There are 40,320 orders. What is the most updates any of them takes?',
      options: [['three', 'the same as in table order'], ['fifteen', '15'], ['all', '40,320'], ['never', 'some order never stops']],
      right: 'fifteen',
      hints: { three: 'A different first message gives different first weights.', all: 'That counts the orders, not the updates.', never: 'These messages are separable, and that turns out to matter a lot.' },
      explain: '15, for example with the order D A B C H F G E. Now drive it yourself.',
      onSolved: () => {
        show('guess');
        stage = K.stage(el.stage, s => {
          const P = plane(s, w, [-1, 5], [-1, 4]);
          const wrong = M.mistakes(w, S);
          S.forEach(p => {
            const x = P.X(p.x[0]), y = P.Y(p.x[1]);
            if (wrong.includes(p)) s.pen.ring(x, y, 11, s.c.accent, 2);
            dot(s, x, y, p.y);
            s.pen.text(p.name, x + 13, y - 9, { color: s.c.ink, size: 12 });
          });
        }, { height: width => Math.min(Math.round(width * 0.85), 380) });
        paint();
      },
      focusAfter: () => el.step,
    });
  }

  function actTwo(root) {
    const el = parts(root), show = K.hold(root);
    const code = K.code(el.code, 'R      = {R}    # radius\nmargin = {g}\nbound  = (R / margin) ** 2\n# {cert}\nbudget = {budget}');
    let round = 0, streak = 0, signed = false, S, info, stage = null;
    const weights = () => {
      const a = Number(el.turn.value) * Math.PI / 180, s = Number(el.slide.value), c = Math.cos(a), n = Math.sin(a);
      return [-s - 2.5 * (c + n), c, n];
    };
    const state = () => {
      const w = weights(), g = M.margin(w, S), cert = M.certificate(w, S);
      return { w, g, cert, ok: g > 0, fits: g > 0 && Math.floor(cert + 1e-9) <= info.budget, wrong: M.mistakes(w, S) };
    };
    function load() {
      const c = CASES[round % CASES.length];
      S = M.batch(c.seed, c.truth);
      info = M.study(S, FACTOR);
      el.turn.value = 0; el.slide.value = 0; signed = false;
      paint();
    }
    function paint(message, tone) {
      const st = state();
      el.task.textContent = `Batch ${round + 1}: 30 messages. Certify at most ${info.budget.toLocaleString('en-US')} updates. ${STREAK} signed batches in a row ship the job.`;
      el.streak.textContent = `Signed in a row: ${streak} of ${STREAK}`;
      el.rings.textContent = st.ok ? 'ringed: closest to your line' : 'ringed: wrong side, or on the line';
      el['turn-out'].textContent = `${el.turn.value}°`;
      el['slide-out'].textContent = K.fmt(Number(el.slide.value), 2);
      code({ R: K.fmt(info.R, 3), g: st.ok ? K.fmt(st.g, 3) : 'none', cert: st.ok ? `at most ${count(st.cert)} updates` : 'no certificate', budget: info.budget.toLocaleString('en-US') });
      el.certify.disabled = signed || !st.ok;
      el.turn.disabled = el.slide.disabled = signed;
      el.next.hidden = !signed || streak >= STREAK;
      let text = message;
      if (!text) {
        if (!st.ok) {
          const p = st.wrong[0];
          text = `No certificate: ${st.wrong.length === 1 ? 'one message is' : `${st.wrong.length} messages are`} on the wrong side or on the line, for example (${p.x[0]}, ${p.x[1]}), which is ${lab(p.y)}.`;
        } else if (!st.fits) text = 'Your line separates, but the certificate is over budget. Turn or slide it until the closest messages, on both sides, have more room.';
        else text = 'This certificate is within budget.';
      }
      el.say.textContent = text;
      el.say.className = `hs-say${tone ? ` hs-${tone}` : ''}`;
      el.stage.setAttribute('aria-label', `30 messages and your line. ${st.ok ? `It separates them; certificate ${count(st.cert)} updates.` : `${st.wrong.length} on the wrong side.`}`);
      if (stage) stage.redraw();
    }
    el.turn.addEventListener('input', () => paint());
    el.slide.addEventListener('input', () => paint());
    el.certify.addEventListener('click', () => {
      const st = state();
      if (!st.ok || signed) return;
      if (!st.fits) {
        streak = 0;
        paint(`Operations says no: ${count(st.cert)} is over the budget of ${info.budget.toLocaleString('en-US')}. The count of signed batches starts again. The same batch is still yours to fix.`, 'bad');
        return;
      }
      const slowest = Math.max(...M.runs(S, RUNS, 11 + round));
      signed = true; streak++;
      paint(streak >= STREAK
        ? `Shipped. Three signed batches in a row. This one: certificate ${count(st.cert)}, slowest of ${RUNS} random orders ${slowest}. The lunch invitation can stop worrying.`
        : `Signed: certificate ${count(st.cert)}, within ${info.budget.toLocaleString('en-US')}. The slowest of ${RUNS} random orders took ${slowest} updates.`, 'good');
      (streak < STREAK ? el.next : el.reset).focus();
    });
    el.next.addEventListener('click', () => { round++; load(); el.turn.focus(); });
    el.reset.addEventListener('click', () => { round = 0; streak = 0; load(); });
    K.ask(el.ask, {
      question: 'Say your line certifies several hundred updates. Run the same batch in 20 random orders: how many updates does the slowest one actually take?',
      options: [['close', 'close to the certificate'], ['half', 'around half of it'], ['small', 'under a fifth of it']],
      right: 'small',
      hints: { close: 'The certificate has to cover the worst order there could be.', half: 'Remember the eight messages: what was promised, and what happened?' },
      explain: 'On the batches here, under a fifth. The certificate has to cover every order, and random ones are usually far kinder.',
      onSolved: () => {
        show('guess');
        load();
        stage = K.stage(el.stage, s => {
          const st = state();
          const P = plane(s, st.w, [-0.5, 5.5], [-0.5, 5.5]);
          const sig = M.signed(st.w, S), min = Math.min(...sig);
          if (st.ok) [1, -1].forEach(k => {
            const c = s.ctx, [b, a1, a2] = st.w;
            c.save(); c.beginPath(); c.rect(P.X(-0.5), P.Y(5.5), P.X(5.5) - P.X(-0.5), P.Y(-0.5) - P.Y(5.5)); c.clip();
            const off = k * min - b, q = [a1 * off, a2 * off];
            s.pen.line([[P.X(q[0] - 12 * a2), P.Y(q[1] + 12 * a1)], [P.X(q[0] + 12 * a2), P.Y(q[1] - 12 * a1)]], s.c.soft, 1.5, [6, 4]);
            c.restore();
          });
          S.forEach((p, i) => {
            const x = P.X(p.x[0]), y = P.Y(p.x[1]);
            if (st.ok ? sig[i] <= min + 0.12 : sig[i] <= 0) s.pen.ring(x, y, 10, s.c.accent, 2);
            dot(s, x, y, p.y);
            const same = S.filter(q => q.x[0] === p.x[0] && q.x[1] === p.x[1]).length;
            if (same > 1) s.pen.text(`×${same}`, x + 9, y - 8, { align: 'left', color: s.c.soft, size: 11 });
          });
        }, { height: width => Math.min(Math.round(width * 0.95), 420) });
      },
      focusAfter: () => el.turn,
    });
  }

  actOne(document.getElementById('lab'));
  actTwo(document.getElementById('lab2'));
})();
