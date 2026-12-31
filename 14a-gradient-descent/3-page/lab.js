/* Walk drawing adapted from the iwrzwr visual archive, Pursuit Orbit (Calibration Desk). MIT License, Copyright (c) 2026 Kagan Yaldizkaya. */
(() => {
  const K = window.Kit;
  const S = [[0.8, 0.2, 1, 'A'], [0.6, 0.6, 1, 'B'], [0.9, 0.4, 1, 'C'], [0.1, 0.9, -1, 'D'], [0.4, 0.8, -1, 'E'], [0.7, 0.3, -1, 'F']];
  const W_STAR = [15 / 7, -65 / 28], L_STAR = 163 / 336, NORM_STAR = Math.hypot(...W_STAR);
  const FIRST = 'BEACADDD';
  const root = document.documentElement;
  const size = k => parseFloat(getComputedStyle(root).getPropertyValue(k));
  const n2 = v => K.fmt(v, 2), n3 = v => K.fmt(v, 3);
  const pt = p => `(${n2(p[0])}, ${n2(p[1])})`;
  const num = v => v.toLocaleString('en-US');
  const risk = (a, b) => S.reduce((s, [x0, x1, y]) => s + Math.max(0, 1 - y * (a * x0 + b * x1)), 0) / 6;
  const SHORT = 1 - 1e-9;
  const move = (w, [x0, x1, y], eta) => (y * (w[0] * x0 + w[1] * x1) < SHORT ? [eta * y * x0, eta * y * x1] : [0, 0]);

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
  function drawsOf(seed) {
    const r = rng32(seed * 101 + 5);
    return Array.from({ length: 100 }, (_, t) => (seed === 0 && t < FIRST.length ? S['ABCDEF'.indexOf(FIRST[t])] : S[Math.floor(r() * 6)]));
  }

  const LEVELS = [0.5, 0.55, 0.65, 0.8, 1, 1.3, 1.8, 2.6, 4, 6, 9, 13];
  function contours(V, nx, ny) {
    const { x0, x1, y0, y1 } = V, vals = [];
    for (let j = 0; j <= ny; j++) { const row = []; for (let i = 0; i <= nx; i++) row.push(risk(x0 + (x1 - x0) * i / nx, y0 + (y1 - y0) * j / ny)); vals.push(row); }
    const segs = [];
    LEVELS.forEach(L => {
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const c = [vals[j][i], vals[j][i + 1], vals[j + 1][i + 1], vals[j + 1][i]];
        const P = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], cut = [];
        for (let e = 0; e < 4; e++) {
          const a = c[e], b = c[(e + 1) % 4];
          if ((a < L) !== (b < L)) { const u = (L - a) / (b - a), p = P[e], q = P[(e + 1) % 4]; cut.push([x0 + (x1 - x0) * (p[0] + (q[0] - p[0]) * u) / nx, y0 + (y1 - y0) * (p[1] + (q[1] - p[1]) * u) / ny]); }
        }
        for (let q = 0; q + 1 < cut.length; q += 2) segs.push([cut[q], cut[q + 1]]);
      }
    });
    return segs;
  }

  function walk() {
    const host = document.getElementById('lab1'), $ = k => host.querySelector(`[data-k="${k}"]`);
    const canvas = $('stage');
    const st = { seed: 0, eta: 0.5, n: 0, long: false, draws: drawsOf(0), cache: null, tally: null };
    let stage = null;

    function path() {
      const ws = [[0, 0]], sum = [0, 0];
      for (let t = 0; t < st.n; t++) {
        const w = ws[t], d = move(w, st.draws[t], st.eta);
        sum[0] += w[0]; sum[1] += w[1];
        ws.push([w[0] + d[0], w[1] + d[1]]);
      }
      return { ws, avg: st.n ? [sum[0] / st.n, sum[1] / st.n] : [0, 0] };
    }

    function draw(s) {
      const { pen, c, ctx, w, h } = s, fig = size('--text-fig');
      const { ws, avg } = path(), now = ws[st.n];
      const box = { x: 40, y: 18, w: w - 54, h: h - 50 };
      let x0 = -0.6, x1 = 3.1, y0 = -3.1, y1 = 0.7;
      const reach = st.n >= 2 ? S.map(m => { const d = move(now, m, st.eta); return [now[0] + d[0], now[1] + d[1]]; }) : [];
      ws.concat(reach).forEach(p => { x0 = Math.min(x0, p[0] - 0.15); x1 = Math.max(x1, p[0] + 0.15); y0 = Math.min(y0, p[1] - 0.15); y1 = Math.max(y1, p[1] + 0.15); });
      const k = Math.min(box.w / (x1 - x0), box.h / (y1 - y0)), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
      const V = { x0: cx - box.w / k / 2, x1: cx + box.w / k / 2, y0: cy - box.h / k / 2, y1: cy + box.h / k / 2 };
      const X = a => box.x + (a - V.x0) * k, Y = b => box.y + box.h - (b - V.y0) * k;
      const P = p => [X(p[0]), Y(p[1])];
      const key = `${w}|${V.x0.toFixed(3)}|${V.y0.toFixed(3)}|${k.toFixed(3)}`;
      if (!st.cache || st.cache.key !== key) st.cache = { key, segs: contours(V, Math.max(30, Math.round(box.w / 8)), Math.max(24, Math.round(box.h / 8))) };
      const arrow = (a, b, color, width) => {
        const [ax, ay] = P(a), [bx, by] = P(b), len = Math.hypot(bx - ax, by - ay);
        if (len < 2) return;
        const ux = (bx - ax) / len, uy = (by - ay) / len;
        pen.line([[ax, ay], [bx, by]], color, width);
        pen.line([[bx - 7 * ux + 4 * uy, by - 7 * uy - 4 * ux], [bx, by], [bx - 7 * ux - 4 * uy, by - 7 * uy + 4 * ux]], color, width);
      };
      ctx.save(); ctx.beginPath(); ctx.rect(box.x, box.y, box.w, box.h); ctx.clip();
      st.cache.segs.forEach(([p, q]) => pen.line([P(p), P(q)], c.soft, 1, [], 0.3));
      pen.line([[X(0), box.y], [X(0), box.y + box.h]], c.rule, 1);
      pen.line([[box.x, Y(0)], [box.x + box.w, Y(0)]], c.rule, 1);
      const [sx, sy] = P(W_STAR);
      ctx.fillStyle = c.ink; ctx.beginPath();
      for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 3.6 : 8; ctx[i ? 'lineTo' : 'moveTo'](sx + rr * Math.cos(a), sy + rr * Math.sin(a)); }
      ctx.closePath(); ctx.fill();
      pen.line(ws.map(P), c.soft, 1, [], 0.7);
      let avgArrow = null;
      if (st.n >= 2) {
        const mean = [0, 0];
        reach.forEach((q, i) => {
          arrow(now, q, c.soft, 1.5);
          mean[0] += (q[0] - now[0]) / 6; mean[1] += (q[1] - now[1]) / 6;
        });
        const tips = [];
        reach.forEach((q, i) => {
          const [tx, ty] = P(q);
          if (Math.hypot(q[0] - now[0], q[1] - now[1]) * k < 6) return;
          const names = tips.find(t => Math.hypot(t.x - tx, t.y - ty) < 10);
          if (names) names.n += S[i][3]; else tips.push({ x: tx, y: ty, n: S[i][3], right: q[0] >= now[0], up: q[1] >= now[1] });
        });
        tips.forEach(t => pen.text(t.n, t.x + (t.right ? 9 : -9), t.y + (t.up ? -4 : 12), { color: c.ink, size: fig }));
        avgArrow = () => arrow(now, [now[0] + 3 * mean[0], now[1] + 3 * mean[1]], c.accent, 3.5);
      }
      if (st.n) arrow(ws[st.n - 1], now, c.input, 2.5);
      pen.rect(X(now[0]) - 3.5, Y(now[1]) - 3.5, 7, 7, c.ink);
      if (avgArrow) avgArrow();
      if (st.n === 100) { const [ax, ay] = P(avg); pen.ring(ax, ay, 8, c.accent, 3); }
      ctx.restore();
      pen.line([[box.x, box.y], [box.x, box.y + box.h], [box.x + box.w, box.y + box.h]], c.rule, 1);
      const step = Math.max(1, Math.ceil((V.x1 - V.x0) / 6));
      for (let a = Math.ceil(V.x0 / step) * step; a <= V.x1; a += step) pen.text(K.fmt(a, 0), X(a), box.y + box.h + 16, { color: c.soft, size: fig });
      for (let b = Math.ceil(V.y0 / step) * step; b <= V.y1; b += step) pen.text(K.fmt(b, 0), box.x - 6, Y(b) + 4, { color: c.soft, size: fig, align: 'right' });
      pen.text('w₁', box.x + box.w, box.y + box.h + 30, { color: c.soft, size: fig, align: 'right' });
      pen.text('w₂', 4, 12, { color: c.soft, size: fig, align: 'left' });
    }

    function story() {
      const { ws, avg } = path(), now = ws[st.n];
      if (!st.n) return 'Nothing drawn yet. Press Draw one message.';
      if (st.n === 100) {
        const end = risk(...now), mid = risk(...avg);
        const who = Math.abs(end - mid) < 5e-4 ? 'On these draws the two are tied to three decimals.' : end < mid ? 'On these draws the last point is lower than the average.' : 'On these draws the average is lower than the last point.';
        const head = `100 messages with η = ${st.eta}. The last point, ${pt(now)}, has true risk ${n3(end)}. The average of all the places you stood, ${pt(avg)}, has ${n3(mid)}. The lowest possible is ${n3(L_STAR)}, and at the start the risk was 1. ${who}`;
        if (st.eta < 0.1) return `${head} Short moves: the walk has got only ${n2(Math.hypot(...now))} away from the start, the star is ${n2(NORM_STAR)} away, and the average still remembers all the early places.`;
        if (st.eta > 1) return `${head} Long moves: one message can throw the weights across the plane.`;
        return `${head} One walk doesn’t settle who wins: run a thousand.`;
      }
      const m = st.draws[st.n - 1], prev = ws[st.n - 1], signed = m[2] * (prev[0] * m[0] + prev[1] * m[1]);
      const head = `Draw ${st.n}: message ${m[3]}, ${m[2] > 0 ? 'junk' : 'keep'}. Signed score ${n3(signed)}`;
      if (signed >= SHORT) return `${head}, at least 1: already handled, so the weights stay at ${pt(now)}.`;
      return `${head}, short of 1, so the weights move by η·y·x = (${n2(now[0] - prev[0])}, ${n2(now[1] - prev[1])}). The weight on “meeting” goes ${now[1] > prev[1] ? 'up' : 'down'}. Now w = ${pt(now)}.`;
    }

    function render() {
      $('draw').disabled = st.n >= 100;
      if (st.n >= 3) $('many').hidden = false;
      $('many').disabled = st.n >= 100;
      $('etas').hidden = !st.long;
      $('many-runs').hidden = !st.long || st.n !== 100;
      $('tally').textContent = st.tally && st.tally.eta === st.eta ? st.tally.text : '';
      host.querySelectorAll('[data-eta]').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.eta) === st.eta)));
      $('key-six').hidden = $('key-six2').hidden = st.n < 2;
      $('key-avg').hidden = st.n !== 100;
      $('why').textContent = story();
      $('six').hidden = st.n < 2;
      $('six').textContent = 'Grey arrows: the move each of the six messages would make from where you are (a message already handled makes none). Amber: the average of the six, drawn three times as long so you can see it. It points where the exact walk, reading all six, would step from this spot.';
      canvas.setAttribute('aria-label', `Weight plane after ${st.n} messages with step size ${st.eta}. Weights at ${pt(path().ws[st.n])}.`);
      stage.resize();
    }

    function tally(steps) {
      const runs = 1000, r = rng32(20260 + steps);
      let avgWins = 0, endWins = 0, sumEnd = 0, sumAvg = 0, worstEnd = 0, worstAvg = 0;
      for (let run = 0; run < runs; run++) {
        let w = [0, 0], s0 = 0, s1 = 0;
        for (let t = 0; t < steps; t++) {
          s0 += w[0]; s1 += w[1];
          const d = move(w, S[Math.floor(r() * 6)], st.eta);
          w = [w[0] + d[0], w[1] + d[1]];
        }
        const end = risk(...w) - L_STAR, avg = risk(s0 / steps, s1 / steps) - L_STAR;
        if (avg < end - 1e-9) avgWins += 1; else if (end < avg - 1e-9) endWins += 1;
        sumEnd += end / runs; sumAvg += avg / runs; worstEnd = Math.max(worstEnd, end); worstAvg = Math.max(worstAvg, avg);
      }
      const ties = runs - avgWins - endWins;
      st.tally = { eta: st.eta, text: `1,000 walks of ${num(steps)} draws, η = ${st.eta}. The average ended lower than the last point in ${num(avgWins)}, the last point in ${num(endWins)}${ties ? `, and ${num(ties)} were ties` : ''}. Above the lowest possible risk, on average over the walks: the average ${n3(sumAvg)}, the last point ${n3(sumEnd)}. The unluckiest walk: the average ${n3(worstAvg)}, the last point ${n3(worstEnd)}.` };
      render();
    }

    function restart(seed) {
      st.seed = seed; st.draws = drawsOf(seed); st.n = 0; st.cache = null;
      render();
    }

    $('draw').addEventListener('click', () => { if (st.n < 100) { st.n += 1; render(); if (st.n === 100) $('again').focus(); } });
    $('many').addEventListener('click', () => { st.n = 100; st.long = true; render(); host.querySelector(`[data-eta="${st.eta}"]`).focus(); });
    host.querySelectorAll('[data-eta]').forEach(b => b.addEventListener('click', () => { st.eta = Number(b.dataset.eta); st.n = 100; st.cache = null; render(); }));
    $('again').addEventListener('click', () => { st.eta = 0.5; restart(st.seed + 1); $('draw').focus(); });
    host.querySelectorAll('[data-runs]').forEach(b => b.addEventListener('click', () => tally(Number(b.dataset.runs))));
    $('reset').addEventListener('click', () => { st.tally = null; st.eta = 0.5; st.long = false; $('many').hidden = true; restart(0); $('draw').focus(); });

    K.ask($('ask'), {
      question: 'Predict first. From w = (0, 0), every one of the six messages would move the weights. How many of the six would push the weight on “meeting” up, the wrong way?',
      options: [['0', 'none'], ['1', 'one'], ['3', 'three'], ['6', 'all six']],
      right: '3',
      hints: {
        0: 'Look at B, junk, with 0.6 of “meeting”. A junk message pulls the weights towards itself.',
        1: 'B is one. Look at the other junk messages: do they mention meetings at all?',
        6: 'The move is towards junk and away from keep. D is keep: which way does it push?',
      },
      explain: 'Every junk message has a little “meeting” in it, so A, B and C push that weight up. D, E and F push it down, harder. Now watch what that does.',
      onSolved: () => {
        $('body').hidden = false;
        stage = stage || K.stage(canvas, draw, { height: w => (w < 560 ? 380 : 460) });
        render();
      },
      focusAfter: () => $('draw'),
    });
  }

  function ship() {
    const host = document.getElementById('lab2'), $ = k => host.querySelector(`[data-k="${k}"]`);
    const ROUNDS = [
      { name: 'Monday', filters: [
        { name: 'crypto', B: 5, eps: 0.08, rate: 1000, hours: 5 },
        { name: 'invoices', B: 3, eps: 0.05, rate: 800, hours: 5 },
        { name: 'gift cards', B: 6, eps: 0.11, rate: 500, hours: 8 }] },
      { name: 'Tuesday', extra: 4, filters: [
        { name: 'parcels', B: 4, eps: 0.06, rate: 1000, hours: 6 },
        { name: 'tax refunds', B: 6, eps: 0.07, rate: 800, hours: 8 },
        { name: 'lottery', B: 5, eps: 0.05, rate: 2000, hours: 6 }] },
      { name: 'Wednesday', filters: [
        { name: 'payroll', B: 3, eps: 0.045, rate: 1000, hours: 5 },
        { name: 'romance', B: 8, eps: 0.12, rate: 625, hours: 8 },
        { name: 'surveys', B: 5, eps: 0.08, rate: 750, hours: 8 }] },
    ];
    const RUNS = 100;
    const st = { i: 0, more: null, seen: [false, false, false], done: false, log: [] };
    const code = K.code($('code'), 'eta = {eta}\nfor B, T, eps in filters:\n    gap = (B*B / (2*eta*T)\n           + eta/2)\n    print(gap <= eps)');
    const round = () => ROUNDS[st.i];
    const eta = () => Number($('eta').value);
    const c4 = v => K.fmt(v, 4);
    const hoursOf = (f, j, more = st.more) => f.hours + (more === j ? round().extra : 0);
    const stepsOf = (f, j, more = st.more) => f.rate * hoursOf(f, j, more);
    const parts = (f, j, e, more = st.more) => { const timid = f.B ** 2 / (2 * e * stepsOf(f, j, more)), noise = e / 2; return { timid, noise, gap: timid + noise, ok: timid + noise <= f.eps + 1e-12 }; };

    function measure(f, j, e) {
      const steps = stepsOf(f, j);
      let mean = 0;
      for (let run = 0; run < RUNS; run++) {
        const r = rng32((st.i * 3 + j + 1) * 7919 + run);
        let w = [0, 0], s0 = 0, s1 = 0;
        for (let t = 0; t < steps; t++) {
          s0 += w[0]; s1 += w[1];
          const d = move(w, S[Math.floor(r() * 6)], e);
          w = [w[0] + d[0], w[1] + d[1]];
        }
        mean += (risk(s0 / steps, s1 / steps) - L_STAR) / RUNS;
      }
      return mean;
    }

    function meters() {
      const e = eta();
      let n = 0;
      $('eta-out').textContent = String(e);
      code({ eta: e });
      round().filters.forEach((f, j) => {
        const p = parts(f, j, e), card = $(`f${j}`), full = 2 * f.eps, pc = v => Math.min(v, full) / full * 100;
        if (p.ok) { n += 1; st.seen[j] = true; }
        card.querySelector('[data-part="head"]').textContent = `${j + 1}. ${f.name}: B = ${f.B}, target ε = ${f.eps}, T = ${num(stepsOf(f, j))} labels (${hoursOf(f, j)} h at ${num(f.rate)} an hour)`;
        card.querySelector('.l14a-timid').style.width = `${pc(p.timid)}%`;
        const noise = card.querySelector('.l14a-noise');
        noise.style.left = `${pc(p.timid)}%`; noise.style.width = `${pc(p.gap) - pc(p.timid)}%`;
        const verdict = card.querySelector('[data-part="verdict"]');
        verdict.textContent = `${c4(p.timid)} + ${c4(p.noise)} = ${c4(p.gap)}: ${p.ok ? '✓ certified' : `✗ above ε, the ${p.timid > p.noise ? 'timid' : 'noise'} part is bigger`}${st.seen[j] && !p.ok ? ' (you have had it certified)' : ''}`;
        verdict.className = p.ok ? 'l14a-ok' : 'l14a-no';
      });
      $('count').textContent = `With η = ${e}: ${n} of 3 certified.`;
      return n;
    }

    function setUp() {
      st.more = null; st.seen = [false, false, false]; st.done = false;
      $('eta').value = '0.2';
      $('eta').disabled = $('ship').disabled = $('never').disabled = false;
      $('next').hidden = true; $('pairs').hidden = true;
      $('extra').hidden = !round().extra;
      host.querySelectorAll('[data-more]').forEach(b => { b.disabled = false; b.setAttribute('aria-pressed', 'false'); b.textContent = `filter ${Number(b.dataset.more) + 1}`; });
      $('task').textContent = `${round().name}, round ${st.i + 1} of 3. Three filters ship from one config file, so they share one η, promised before the first label.${round().extra ? ` The manager can hold one of them back ${round().extra} extra hours.` : ''} If you think no η can do it, you can say so once each filter has been certified on its own.`;
      $('why').textContent = 'Move η. A certificate needs no labels, so looking costs nothing.';
      meters();
    }

    function finish(entry, text) {
      st.done = true; st.log.push(entry);
      $('eta').disabled = $('ship').disabled = $('never').disabled = true;
      $('pairs').hidden = true;
      host.querySelectorAll('[data-more]').forEach(b => { b.disabled = true; });
      $('why').textContent = text;
      if (st.i === ROUNDS.length - 1) {
        $('win').hidden = false;
        $('win-text').textContent = `${st.log.join(' ')} Each signature was a promise about the next message, with no archive and no six-hour solve.`;
      } else { $('next').hidden = false; $('next').focus(); }
    }

    $('ship').addEventListener('click', () => {
      const e = eta(), C = round(), all = C.filters.map((f, j) => parts(f, j, e));
      const bad = C.filters.map((f, j) => ({ f, j, p: all[j] })).filter(x => !x.p.ok);
      if (bad.length) {
        $('why').textContent = `Not signed. ${bad.map(x => `Filter ${x.j + 1} certifies ${c4(x.p.gap)}, above ${x.f.eps}: its ${x.p.timid > x.p.noise ? 'timid' : 'noise'} part is the bigger one.`).join(' ')}`;
        return;
      }
      const means = C.filters.map((f, j) => measure(f, j, e));
      finish(`${C.name}: all three shipped with η = ${e}.`, `Signed: η = ${e} certifies all three. Then the lab ran each filter ${RUNS} times on the six messages. Mean excess risk: ${means.map(c4).join(', ')}. Well under the ceilings, and it was the ceilings that let you sign.`);
    });

    $('never').addEventListener('click', () => {
      if (!st.seen.every(Boolean)) {
        $('why').textContent = 'To say that no single η works, first show that the trouble isn’t one filter alone: move η (and on Tuesday the extra hours) until each filter has been certified at least once.';
        return;
      }
      $('pairs').hidden = false;
      $('why').textContent = 'You say no step size signs all three. Then two of them can’t agree. Which two?';
      host.querySelector('[data-pair="01"]').focus();
    });

    host.querySelectorAll('[data-pair]').forEach(b => b.addEventListener('click', () => {
      const [a, c] = [...b.dataset.pair].map(Number), C = round();
      const any = js => {
        for (const more of C.extra ? [null, 0, 1, 2] : [null]) {
          for (let k = 1; k <= 50; k++) {
            const e = k / 200;
            if (js.every(j => parts(C.filters[j], j, e, more).ok)) return { e, more };
          }
        }
        return null;
      };
      const whole = any([0, 1, 2]), shared = whole || any([a, c]);
      if (!shared) {
        const e = 0.07, means = C.filters.map((f, j) => measure(f, j, e));
        const fine = means.every((m, j) => m <= C.filters[j].eps);
        finish(`${C.name}: you refused to sign what no ceiling covered, and you were right.`, `Right. No step size gets both ceilings under their targets: filter ${a + 1}’s ceiling needs ${a < c ? 'small' : 'big'} steps, filter ${c + 1}’s ${a < c ? 'big' : 'small'} ones. Two config entries would certify it.${fine ? ` That is the promise talking: at η = ${e} the lab ran each filter ${RUNS} times, and the mean excess risk was ${means.map(c4).join(', ')}, far under the targets. The promise ran out before the learner did.` : ''}`);
        return;
      }
      st.seen = [false, false, false];
      $('pairs').hidden = true;
      $('eta').value = '0.2';
      meters();
            $('why').textContent = `${whole ? 'There is a way to sign all three. Keep looking.' : 'Those two can agree: some setting certifies both.'} The call is withdrawn, and the filters have to be certified again before you can make another.`;
    }));

    host.querySelectorAll('[data-more]').forEach(b => b.addEventListener('click', () => {
      const j = Number(b.dataset.more);
      st.more = st.more === j ? null : j;
      host.querySelectorAll('[data-more]').forEach(x => x.setAttribute('aria-pressed', String(Number(x.dataset.more) === st.more)));
      meters();
    }));
    $('eta').addEventListener('input', () => { $('pairs').hidden = true; meters(); });
    $('next').addEventListener('click', () => { st.i += 1; setUp(); $('eta').focus(); });
    $('reset').addEventListener('click', () => { st.i = 0; st.log = []; $('win').hidden = true; setUp(); $('eta').focus(); });

    K.ask($('ask'), {
      question: 'Predict first. With B = 5 and ρ = 1, you promise η = 0.1 and you are ready to wait for a billion fresh messages. About what does the guarantee certify?',
      options: [['0', 'almost 0'], ['0.05', 'about 0.05'], ['0.1', 'about 0.1']],
      right: '0.05',
      hints: {
        '0': 'The timid term does almost vanish. Look at the other term: is there a T in it?',
        '0.1': '0.1 is η itself. The noise term is ηρ²/2.',
      },
      explain: 'The timid term dies away and the noise term ηρ²/2 = 0.05 stays. A step size is promised before you set off, and waiting longer doesn’t take it back. Now the real mail.',
      onSolved: () => { $('body').hidden = false; setUp(); },
      focusAfter: () => $('eta'),
    });
  }

  walk();
  ship();
})();
