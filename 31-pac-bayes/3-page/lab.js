/* Aperture drawing adapted from the iwrzwr visual archive, Phase Aperture (Calibration Desk). MIT License, Copyright (c) 2026 Kagan Yaldizkaya. */
(() => {
  const K = window.Kit, M = window.M31, DATA = window.W31;
  const css = k => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(k));
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ease = u => 1 - (1 - clamp(u)) ** 3;
  const f2 = v => K.fmt(v, 2), f3 = v => K.fmt(v, 3), f4 = v => K.fmt(v, 4);
  const pct1 = v => `${(v * 100).toFixed(1)}%`;
  const int = v => Math.round(v).toLocaleString('en-US');
  const WLABEL = ['0.2', '0.16', '0.12', '0.1', '0.08', '0.06', '0.04', '0.03', '0.02', '0.015', '0.01', '0.005', '0.002', '0.001', '0.0001', '0.00001', '0.000001', '0.0000001', '0.00000001', 'one threshold'];
  const MASSES = [0.5, 0.6, 0.7, 0.8, 0.9, 0.95, 0.99, 0.999];
  const MLABEL = ['50%', '60%', '70%', '80%', '90%', '95%', '99%', '99.9%'];
  const IN_ROW = 3, RUNS = 3, RATE = 0.95, SLIT = 132, LEFT = 46;
  const ONE = M.WIDTHS.length - 1;
  const widthPhrase = i => i === ONE ? 'window of one threshold' : `window ${WLABEL[i]} wide`;
  const PROSE = M.fromData(DATA);

  const t9 = t => t.toFixed(9);
  const winText = (a, b) => { if (b - a <= M.GRID * 1.5) return `threshold ${t9((a + b) / 2)}`; const d = Math.min(9, Math.max(3, Math.ceil(-Math.log10(b - a) - 1e-9) + 1)); return `[${a.toFixed(d)}, ${b.toFixed(d)}]`; };
  const sci = v => { let e = Math.floor(Math.log10(v)), m = v / 10 ** e; if (m >= 9.95) { m = 1; e += 1; } return `${m.toFixed(1)} × 10${String(e).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])}`; };
  const trustText = v => (v >= 0.001 ? f4(v) : sci(v));
  const quiet = (S, a, b) => { for (let i = 0; i < S.m; i++) if (S.s[i] > a && S.s[i] < b) return false; return true; };

  function mount(host, mode) {
    host.replaceChildren(document.getElementById('pb-lab').content.cloneNode(true));
    const uid = `${host.id}-`, $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('label[data-for]').forEach(l => { l.htmlFor = uid + l.dataset.for; });
    const explore = mode === 'explore', canvas = $('stage');
    const st = {
      predicted: false, paused: false,
      prior: 'team', wi: 6, centre: 0.62, S: PROSE, weekNo: 0, pin: null, open: null, hist: [], seams: [], clock: 0, nextDraw: 0, msg: null,
      start: 0, ci: 0, counter: 0, streak: 0, runs: 0, phase: 'predict', kind: 'flat', bc: 0.5, bw: 0.2, bmi: 4, P: null, fwi: ONE,
      batch: null, batchNo: Math.floor(Math.random() * 1e6), shown: 0, cache: new Map(), done: [], solved: false, revealed: false,
    };
    let stage = null, loop = null;
    const line = (el, html, cls) => { const d = document.createElement('div'); d.innerHTML = html; if (cls) d.className = cls; el.append(d); return d; };
    const para = (el, text, cls) => { const p = document.createElement('p'); p.textContent = text; if (cls) p.className = cls; el.append(p); return p; };
    const still = () => st.paused || K.reduced.matches;

    const priorOf = () => (st.prior === 'team' ? M.TEAM : M.FLAT);
    const exploreWindow = () => M.place(st.centre, M.WIDTHS[st.wi]);
    const stream = () => M.STREAMS[(st.start + st.ci) % M.STREAMS.length];
    const streamNo = () => ((st.start + st.ci) % M.STREAMS.length) + 1;
    const draftPrior = () => (st.kind === 'flat' ? M.FLAT : M.bandOf(st.bc, st.bw, MASSES[st.bmi]));
    const fixPrior = () => st.P || draftPrior();
    const fixWindow = () => (st.S && st.P ? M.place(M.erm(st.S).t, M.WIDTHS[st.fwi]) : null);

    function viewFor() {
      if (explore) return { lo: 0.45, hi: 0.75 };
      const s = stream(), P = fixPrior();
      let lo = s.last - 0.15, hi = s.last + 0.15;
      if (P.kind === 'band') { lo = Math.min(lo, P.lo - 0.02); hi = Math.max(hi, P.hi + 0.02); }
      return { lo: Math.max(0, lo), hi: Math.min(1, hi) };
    }

    function drawDial(s, o) {
      const { pen, c, ctx } = s, W = s.w, fs = css('--text-fig');
      const left = LEFT, right = W - 16, span = o.hi - o.lo;
      const X = v => left + (v - o.lo) / span * (right - left);
      const axisY = o.top + SLIT, k = SLIT / 12.2, H = d => Math.max(1.5, k * (Math.log10(d) + 2.5));
      const inView = v => v >= o.lo && v <= o.hi;
      ctx.save(); ctx.beginPath(); ctx.rect(left - 1, 0, right - left + 2, s.h); ctx.clip();
      const P = o.prior, cuts = [o.lo, o.hi];
      if (P.kind === 'band') [P.lo, P.hi].forEach(v => { if (v > o.lo && v < o.hi) cuts.push(v); });
      cuts.sort((x, z) => x - z);
      const prof = [];
      for (let i = 0; i + 1 < cuts.length; i++) { const y = axisY - H(M.density(P, (cuts[i] + cuts[i + 1]) / 2)); prof.push([X(cuts[i]), y], [X(cuts[i + 1]), y]); }
      ctx.globalAlpha = 1; ctx.fillStyle = c.paper2; ctx.beginPath(); ctx.moveTo(X(o.lo), axisY); prof.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.lineTo(X(o.hi), axisY); ctx.closePath(); ctx.fill();
      if (o.win) {
        const [a, b] = o.win, h = o.open == null ? H(1 / (b - a)) : o.open, top = axisY - h;
        o.hist.forEach((g, i) => {
          const xa = X(g.a), xb = X(g.b), y = axisY - H(1 / (g.b - g.a)), al = 0.12 + 0.07 * i;
          if (xb - xa < 3) pen.line([[(xa + xb) / 2, axisY], [(xa + xb) / 2, y]], c.input, 1, [], al);
          else pen.line([[xa, axisY], [xa, y], [xb, y], [xb, axisY]], c.input, 1, [], al);
        });
        const xa = X(a), xb = X(b);
        if (xb - xa >= 3) {
          pen.rect(xa, top, xb - xa, h, c.inputSoft, 0.9);
          pen.line([[xa, axisY], [xa, top], [xb, top], [xb, axisY]], c.input, 2);
        } else {
          const xm = (xa + xb) / 2;
          pen.line([[xm, axisY], [xm, top]], c.input, 2);
          pen.rect(xm - 2, top - 2, 4, 4, c.input);
        }
        o.seams.forEach(q => {
          if (!inView(q.t)) return;
          const x = X(q.t), al = clamp(1 - q.age / 1.6);
          pen.line([[x, axisY], [x, top + 3]], c.ink, 1.5, [], al);
          pen.rect(x - 1.5, axisY - 1.5, 3, 3, c.ink, al);
        });
      }
      pen.line(prof, o.priorColor === 'input' ? c.input : c.soft, 1.5, o.priorColor === 'input' ? [] : [5, 3]);
      if (o.pin) {
        const [a, b] = o.pin.win, y = axisY - H(1 / (b - a)), xa = X(a), xb = X(b);
        if (xb - xa < 3) pen.line([[(xa + xb) / 2, axisY], [(xa + xb) / 2, y]], c.input, 1.5, [3, 3]);
        else pen.line([[xa, axisY], [xa, y], [xb, y], [xb, axisY]], c.input, 1.5, [3, 3]);
      }
      if (o.last != null && inView(o.last)) {
        pen.line([[X(o.last), axisY], [X(o.last), o.top + 14]], c.soft, 1, [2, 3]);
        pen.text(`last year ${f2(o.last)}`, X(o.last) + 4, o.top + 12, { align: X(o.last) > W - 150 ? 'right' : 'left', color: c.soft, size: fs, font: 'ui' });
      }
      if (o.truth != null && inView(o.truth)) {
        pen.line([[X(o.truth), axisY + 52], [X(o.truth), o.top + 30]], c.ok, 2, [5, 3]);
        pen.text(`true cut ${f3(o.truth)}`, X(o.truth) + 4, o.top + 28, { align: X(o.truth) > W - 150 ? 'right' : 'left', color: c.ok, size: fs, font: 'ui' });
      }
      pen.line([[left, axisY], [right, axisY]], c.soft, 1);
      const step = (right - left) * 0.05 / span >= 48 ? 0.05 : 0.1, ticks = [];
      for (let n = Math.ceil(o.lo / step - 1e-9); n * step <= o.hi + 1e-9; n++) ticks.push(n * step);
      ticks.forEach(v => pen.line([[X(v), axisY], [X(v), axisY + 4]], c.soft, 1));
      if (o.best != null && inView(o.best)) {
        const x = X(o.best);
        pen.line([[x - 5, axisY + 26], [x, axisY + 20], [x + 5, axisY + 26], [x - 5, axisY + 26]], c.ink, 1.5);
      }
      if (o.S) {
        const [a, b] = o.win || [0, 0], w = b - a;
        for (let i = 0; i < o.S.m; i++) {
          const v = o.S.s[i];
          if (!inView(v)) continue;
          const y1 = o.S.y[i] === 1, y = axisY + (y1 ? 36 : 50), x = X(v);
          const share = !o.win ? 0 : y1 ? clamp((b - Math.max(a, v)) / w) : clamp((Math.min(b, v) - a) / w);
          if (share > 0) pen.dot(x, y, 3, c.accent, 0.3 + 0.7 * share);
          else pen.ring(x, y, 2.4, c.soft, 1);
        }
      }
      ctx.restore();
      ticks.forEach(v => pen.text(f2(v), X(v), axisY + 16, { color: c.soft, size: fs }));
      if (o.S) {
        pen.text('junk', 4, axisY + 40, { align: 'left', color: c.soft, size: fs, font: 'ui' });
        pen.text('keep', 4, axisY + 54, { align: 'left', color: c.soft, size: fs, font: 'ui' });
      }
      if (W >= 560) pen.text('belief (log scale)', 4, o.top + 12, { align: 'left', color: c.soft, size: fs, font: 'ui' });
      return axisY;
    }

    function drawExplore(s) {
      const v = viewFor(), win = exploreWindow();
      drawDial(s, { ...v, top: 20, prior: priorOf(), priorColor: 'soft', win, S: st.S, pin: st.pin && { win: st.pin.win }, hist: still() ? [] : st.hist, seams: still() ? [] : st.seams, open: still() ? null : st.open });
      if (st.msg && !still()) {
        const { pen, c } = s, fs = css('--text-fig');
        pen.text(`message ${f2(st.msg.s)}: threshold ${f4(st.msg.t)} says ${st.msg.s >= st.msg.t ? 'junk' : 'keep'}`, s.w - 16, 12, { align: 'right', color: c.ink, size: fs, font: 'ui' });
      }
    }

    function drawWeeks(s, y0) {
      const { pen, c } = s, W = s.w, fs = css('--text-fig'), left = LEFT, right = W - 16, h = 96, top = y0 + 22;
      const Y = v => top + h - clamp(v / 0.2) * h;
      pen.text('20 fresh weeks: each week’s certificate', 4, y0 + 8, { align: 'left', color: c.soft, size: fs, font: 'ui' });
      pen.line([[left, top + h], [right, top + h]], c.soft, 1);
      pen.text('0', left - 6, top + h + 4, { align: 'right', color: c.soft, size: fs });
      pen.text('0.20', left - 6, top + 4, { align: 'right', color: c.soft, size: fs });
      if (!st.batch) {
        pen.text('Run 20 fresh weeks to test the recipe.', (left + right) / 2, top + h / 2, { color: c.soft, size: fs, font: 'ui' });
      } else {
        const n = st.batch.length, slot = (right - left) / n, bw = Math.max(4, Math.min(18, slot * 0.6));
        st.batch.slice(0, st.shown).forEach((r, i) => {
          const x = left + slot * (i + 0.5), col = r.pass ? c.ink : c.accent, soft = r.pass ? c.soft : c.accent;
          pen.rect(x - bw / 2, Y(r.L), bw, top + h - Y(r.L), col);
          pen.rect(x - bw / 2, Y(r.cert), bw, Y(r.L) - Y(r.cert), soft, r.pass ? 0.35 : 0.4);
          if (r.cert > 0.2) pen.text('↑', x, top - 4, { color: c.accentInk, size: fs });
          if (r.pass) pen.tick(x, top + h + 12, c.ink); else pen.cross(x, top + h + 12, c.accent);
        });
      }
      pen.line([[left, Y(M.TARGET)], [right, Y(M.TARGET)]], c.ink, 1.5, [6, 4]);
      pen.text('0.13', left - 6, Y(M.TARGET) + 4, { align: 'right', color: c.ink, size: fs });
    }

    function drawFix(s) {
      const v = viewFor(), s0 = stream(), locked = Boolean(st.P), win = locked ? fixWindow() : null;
      const axisY = drawDial(s, { ...v, top: 20, prior: fixPrior(), priorColor: locked ? 'soft' : 'input', win, S: locked ? st.S : null,
        pin: null, hist: [], seams: [], open: null, last: s0.last, truth: st.revealed ? s0.cut : null, best: locked ? M.erm(st.S).t : null });
      drawWeeks(s, axisY + 74);
    }

    function regionText() {
      const [a, b] = exploreWindow(), P = priorOf(), w = b - a, L = M.windowRisk(st.S, a, b), D = M.price(P, a, b), T = M.trust(P, a, b);
      const out = [];
      if (st.wi === ONE) out.push(`One threshold, ${t9((a + b) / 2)}: its trust is ${trustText(T)}, so its price is log(1/P(h)) = ${f2(D)}${P.kind === 'band' && Math.abs(D - 18.43) < 0.01 ? ', the number that sank lesson 7b’s certificate' : ''}. Its empirical risk is ${f4(L)}.`);
      else if (P.kind === 'flat') out.push(`Flat prior: every threshold has the same trust, so the window’s trust is just its width, ${WLABEL[st.wi]}, and its price is log(1/${WLABEL[st.wi]}) = ${f4(D)}.${Math.abs(a - 0.6) < 1e-9 && Math.abs(b - 0.64) < 1e-9 ? ' The team’s band made the same window cost 0.9253.' : ''}`);
      else if (Math.abs(a - P.lo) < 1e-9 && Math.abs(b - P.hi) < 1e-9) out.push(`The whole band: the posterior is the prior restricted to the band, which holds ${f4(T)} of the trust, so the price is only log(1/${f4(T)}) = ${f4(D)}. But it averages in thresholds far from the labels’ best, so the empirical risk is ${f4(L)}.`);
      else if (a < P.lo - 1e-9 || b > P.hi + 1e-9) {
        const outside = 1 - Math.max(0, Math.min(b, P.hi) - Math.max(a, P.lo)) / w;
        out.push(`Past the band: ${pct1(outside)} of the window lies outside it, on the thin 1% spread, where the prior’s density is 991 times thinner than inside the band. Belief moved there is expensive: price ${f4(D)}${D > 0.009 ? ', more than the whole band’s 0.0090' : ''}. Empirical risk ${f4(L)}.`);
      } else out.push(`Inside the band the prior is flat, so the window’s trust is proportional to its width: P = ${trustText(T)}, price log(1/P) = ${f4(D)}. Every halving of the width adds log 2 = 0.693 to the price. Empirical risk ${f4(L)}.`);
      if (st.wi !== ONE && w < 0.01 && quiet(st.S, a, b)) out.push('The empirical risk has stopped changing: no labelled score lies inside the window, so every threshold in it makes the same mistakes, while the price keeps climbing.');
      if (L > 0.06) out.push(`This window reaches far from where the labels are fitted best: its thresholds get ${pct1(L)} of the labelled examples wrong.`);
      return out;
    }

    function renderExplore() {
      const out = $('result'), why = $('why'), [a, b] = exploreWindow(), P = priorOf();
      out.replaceChildren(); why.replaceChildren();
      const L = M.windowRisk(st.S, a, b), D = M.price(P, a, b), T = M.trust(P, a, b);
      line(out, `${st.weekNo ? `Week ${st.weekNo + 1}, fresh labels` : 'This week’s 650 labels'} · ${st.prior === 'team' ? 'the team’s band prior' : 'the flat prior'} · window ${winText(a, b)}`);
      line(out, `Empirical risk L<sub>S</sub>(Q) = <b>${f4(L)}</b> · trust P(window) = <b>${trustText(T)}</b> · price D(Q‖P) = <b class="changed">${f4(D)}</b>`);
      if (st.predicted) regionText().forEach(t => para(why, t));
      if (st.pin) {
        const p = st.pin;
        para(why, `Pinned, dashed: window ${winText(...p.win)} under ${p.prior === 'team' ? 'the band' : 'the flat'} prior, empirical risk ${f4(p.L)}, price ${f4(p.D)}. Now: ${f4(L)} and ${f4(D)}, so the price ${D > p.D + 1e-9 ? `rose by ${f4(D - p.D)}` : D < p.D - 1e-9 ? `fell by ${f4(p.D - D)}` : 'is the same'} and the empirical risk ${L > p.L + 1e-9 ? 'rose' : L < p.L - 1e-9 ? 'fell' : 'is the same'}.`);
      }
      canvas.setAttribute('aria-label', `The dial from ${f2(viewFor().lo)} to ${f2(viewFor().hi)}, ${st.prior === 'team' ? 'the team’s band prior' : 'the flat prior'}, and the window ${winText(a, b)}: empirical risk ${f4(L)}, price ${f4(D)}.`);
    }

    function gate(shut, keys) {
      keys.forEach(k => { const el = k === 'readout' ? host.querySelector('.readout') : $(k); if (el) el.hidden = shut; });
    }

    function syncExplore() {
      const lock = !st.predicted;
      gate(lock, ['world-note', 'explore-controls', 'stage', 'key', 'readout', 'actions', 'jump']);
      host.querySelectorAll('[data-k="explore-controls"] button, [data-k="explore-controls"] input').forEach(el => { el.disabled = lock; });
      ['week', 'pin'].forEach(k => { $(k).disabled = lock; });
      $('priors').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === st.prior)));
      $('in-w').value = String(st.wi); $('out-w').textContent = WLABEL[st.wi]; $('in-w').setAttribute('aria-valuetext', WLABEL[st.wi]);
      $('in-c').value = String(st.centre); $('out-c').textContent = f3(st.centre);
      if (!lock) { $('w-wide').disabled = st.wi === 0; $('w-narrow').disabled = st.wi === ONE; }
      $('pause').setAttribute('aria-pressed', String(st.paused));
      $('key-pin').hidden = !st.pin;
    }

    function changed(before) {
      const after = exploreWindow();
      if (before && (before[0] !== after[0] || before[1] !== after[1]) && !still()) {
        st.hist = [...st.hist, { a: before[0], b: before[1] }].slice(-4);
        st.openFrom = st.open == null ? null : st.open; st.openT = 0;
      }
      st.seams = [];
      syncExplore(); renderExplore();
      if (!still()) loop.start();
      stage.redraw();
    }

    function setupExplore() {
      ['lock', 'run', 'next', 'newprior', 'another', 'prior-controls', 'window-controls', 'win', 'task'].forEach(k => $(k).remove());
      $('world-note').textContent = 'Heights are belief, on a log scale: grey is the prior, blue is your window. Each dot is a labelled message, amber if the window gets it wrong (paler if only some of its thresholds do). The strokes are thresholds being drawn for incoming mail.';
      $('key').innerHTML = '<span><i class="k-prior"></i>prior</span><span><i class="k-window"></i>posterior window</span><span><i class="k-draw"></i>a drawn threshold</span><span><i class="k-wrong"></i>label the window gets wrong</span><span><i class="k-right"></i>label it gets right</span><span data-k="key-pin" hidden><i class="k-pinned"></i>pinned</span>';
      const pr = $('priors');
      [['team', 'The team’s band'], ['flat', 'Flat']].forEach(([v, label]) => {
        const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.dataset.v = v;
        b.addEventListener('click', () => { const was = exploreWindow(); st.prior = v; changed(was); });
        pr.append(b);
      });
      const setW = i => { const was = exploreWindow(); st.wi = clamp(i, 0, ONE); changed(was); };
      $('in-w').addEventListener('input', () => setW(Number($('in-w').value)));
      $('w-wide').addEventListener('click', () => setW(st.wi - 1));
      $('w-narrow').addEventListener('click', () => setW(st.wi + 1));
      $('in-c').addEventListener('input', () => { const was = exploreWindow(); st.centre = Number($('in-c').value); changed(was); });
      $('week').addEventListener('click', () => { st.weekNo += 1; st.S = M.makeWeek(M.weekSeed(0, 5000 + st.weekNo), 0.62); changed(null); });
      $('pin').addEventListener('click', () => {
        const win = exploreWindow(), P = priorOf();
        st.pin = { win, prior: st.prior, L: M.windowRisk(st.S, ...win), D: M.price(P, ...win) };
        syncExplore(); renderExplore(); stage.redraw();
      });
      K.ask($('ask'), {
        question: 'The committee’s window [0.60, 0.64] costs 0.9253 under the team’s prior. Halve it to [0.61, 0.63], keeping it centred on 0.62. What is the halved window’s price D(Q‖P)?',
        options: [['0.9253', '0.9253, unchanged'], ['1.6185', '1.6185'], ['1.8507', '1.8507, twice as much'], ['2.3116', '2.3116']],
        right: '1.6185',
        hints: {
          0.9253: 'You kept 0.9253. The halved window still follows the prior’s proportions, but the lemma charges log(1/P(window)), and P(window) is not what it was. How much trust does the narrower window hold?',
          1.8507: 'You doubled 0.9253, as if the price grew in step with the window’s narrowness. The price is log(1/P(window)): what happens to P(window) when the window halves, and what does a logarithm do to a factor of 2?',
          2.3116: 'You added about log 4 to 0.9253, as if the trust fell to a quarter. Inside the band the prior is flat: how does a window’s trust scale with its width?',
        },
        explain: 'Inside the band the prior is flat, so a window’s trust is proportional to its width: [0.61, 0.63] holds 0.1982 of the trust, half of 0.3964, and its price is log(1/0.1982) = 1.6185, the old 0.9253 plus log 2 = 0.693. Every halving adds the same 0.693. Now shrink the window yourself, all the way to one threshold, and watch what the empirical risk does while the price climbs.',
        onSolved: () => { st.predicted = true; document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act1' })); syncExplore(); renderExplore(); stage.resize(); if (!still()) loop.start(); },
        focusAfter: () => $('in-w'),
      });
      syncExplore(); renderExplore();
    }

    function longRun(P, wi) {
      const key = `${streamNo()}|${JSON.stringify(P)}|${wi}`;
      if (!st.cache.has(key)) st.cache.set(key, M.longRun(streamNo(), stream().cut, P, M.WIDTHS[wi]));
      return st.cache.get(key);
    }

    function setupFix() {
      ['week', 'pin', 'jump', 'explore-controls'].forEach(k => $(k).remove());
      $('task').hidden = false;
      $('world-note').textContent = 'Write your prior while the labels are sealed, and lock it. Then pick a window width; each week the window is centred on that week’s best threshold. Pass: 19 of 20 fresh weeks at 0.13 or less, and 95% of 1,000 hidden ones.';
      const rules = document.createElement('details'); rules.innerHTML = '<summary>The rules in full</summary><p>Each stream has a record: last year’s threshold, and the largest drift the threshold has ever made in a year. The true cut is hidden until the stream is done. A prior and a width pass when they certify at most 0.13 on at least 19 of 20 fresh weeks of 650 labels, and on at least 95% of 1,000 more weeks run out of sight, so a lucky batch doesn’t count. You get three runs a stream. Three streams in a row fix the bug.</p>';
      rules.className = 'note'; $('world-note').after(rules); rules.dataset.k = 'rules';
      $('key').innerHTML = '<span><i class="k-prior"></i>your prior, once locked</span><span><i class="k-window"></i>this week’s window</span><span><i class="k-wrong"></i>label the window gets wrong</span><span><i class="k-truth"></i>true cut, shown when the stream is done</span><span><i class="k-pass"></i>a week that certifies</span><span><i class="k-fail"></i>a week that does not</span>';
      const kinds = $('kinds');
      [['flat', 'Flat'], ['band', 'A band']].forEach(([v, label]) => {
        const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.dataset.v = v;
        b.addEventListener('click', () => { st.kind = v; syncFix(); renderFix(); stage.resize(); });
        kinds.append(b);
      });
      $('in-bc').addEventListener('input', () => { st.bc = Number($('in-bc').value); syncFix(); renderFix(); stage.redraw(); });
      $('in-bw').addEventListener('input', () => { st.bw = Number($('in-bw').value); syncFix(); renderFix(); stage.redraw(); });
      $('in-bm').addEventListener('input', () => { st.bmi = Number($('in-bm').value); syncFix(); renderFix(); stage.redraw(); });
      const setFw = i => { st.fwi = clamp(i, 0, ONE); st.batch = null; syncFix(); renderFix(); stage.redraw(); };
      $('in-fw').addEventListener('input', () => setFw(Number($('in-fw').value)));
      $('fw-wide').addEventListener('click', () => setFw(st.fwi - 1));
      $('fw-narrow').addEventListener('click', () => setFw(st.fwi + 1));
      $('lock').addEventListener('click', lockPrior);
      $('run').addEventListener('click', runWeeks);
      $('next').addEventListener('click', () => { st.ci += 1; newStream(); $('kinds').querySelector('button').focus(); });
      $('newprior').addEventListener('click', retire);
      $('another').addEventListener('click', () => {
        st.start = (st.start + st.ci + 1) % M.STREAMS.length; st.ci = 0; st.streak = 0; st.done = []; st.solved = false;
        $('win').hidden = true; $('another').hidden = true; newStream(); $('kinds').querySelector('button').focus();
      });
      K.ask($('ask'), {
        question: 'Before the first stream: suppose you lock the flat prior and use a window 0.02 wide, centred each week on that week’s best threshold, with all 650 labels. Out of 20 fresh weeks, about how many certify at 0.13 or less?',
        options: [['20', 'All 20'], ['15', 'About 15'], ['5', 'About 5'], ['0', 'None']],
        right: '15',
        hints: {
          20: 'Under the flat prior a window 0.02 wide pays log(1/0.02) = 3.91 every week, so its margin is about 0.101 before any error is counted. How much empirical risk does that leave, and does every week stay under it?',
          5: 'Under the flat prior a window 0.02 wide pays log(1/0.02) = 3.91, so its margin is about 0.101 and the window may err on up to about 2.85% of the labels. With 2% of labels flipped, how often does a week go past that?',
          0: 'The flat prior is expensive, but not hopeless: a window 0.02 wide pays log(1/0.02) = 3.91, a margin of about 0.101, and on a typical week the window errs on about 2.5% of the labels. Add them up.',
        },
        explain: 'A window 0.02 wide under the flat prior pays log 50 = 3.91, a margin of 0.1015, so a week certifies only when its window errs on at most about 2.85% of the labels. With 2% of labels flipped at random that holds on about three weeks in four, 15 of 20, so 19 of 20 almost never comes up. Now write a better prior for each stream.',
        onSolved: () => { st.phase = 'prior'; $('ask').hidden = false; syncFix(); renderFix(); stage.resize(); },
        focusAfter: () => $('kinds').querySelector('button'),
      });
      newStream(true);
    }

    function newStream(first = false) {
      st.counter += 1; st.runs = 0; st.P = null; st.S = null; st.batch = null; st.shown = 0; st.revealed = false;
      st.kind = 'flat'; st.bc = 0.5; st.bw = 0.2; st.bmi = 4; st.fwi = ONE;
      if (!first) { st.phase = 'prior'; $('ask').hidden = true; }
      $('next').hidden = true;
      $('result').replaceChildren(); $('why').replaceChildren();
      syncFix(); renderFix(); stage.resize();
    }

    function lockPrior() {
      st.P = draftPrior();
      st.S = M.makeWeek(M.weekSeed(1000 + st.counter, 0), stream().cut);
      st.phase = 'window';
      syncFix(); renderFix(); stage.resize();
      $('in-fw').focus();
    }

    function retire() {
      st.streak = 0; st.phase = 'over'; st.revealed = true;
      const why = $('why'); why.replaceChildren();
      para(why, 'A prior rewritten after the labels arrived is not a prior: move 2 of the proof needs it fixed before the data. So this stream is retired, and the streak starts again with the next one.', 'k-bad');
      $('next').hidden = false; syncFix(); stage.redraw(); $('next').focus();
    }

    function syncFix() {
      const s = stream(), P = st.P, editing = st.phase === 'prior', trying = st.phase === 'window';
      $('task-text').textContent = `Stream ${st.counter}: ${s.name}. Last year’s threshold was ${f2(s.last)}; in all the years of records it has never drifted more than ${f2(s.drift)} in a year.${st.phase === 'window' ? ` Runs left: ${RUNS - st.runs}.` : ''}`;
      $('streak').textContent = `Streams certified in a row: ${Math.min(st.streak, IN_ROW)} of ${IN_ROW}`;
      gate(st.phase === 'predict', ['task', 'world-note', 'rules', 'stage', 'key', 'readout', 'actions']);
      $('prior-controls').hidden = st.phase === 'predict';
      $('kinds').querySelectorAll('button').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.v === (P ? P.kind : st.kind))); b.disabled = !editing; });
      const band = (P ? P.kind : st.kind) === 'band';
      host.querySelector('.k-sliders').hidden = !band;
      ['in-bc', 'in-bw', 'in-bm'].forEach(k => { $(k).disabled = !editing; });
      $('in-bc').value = String(st.bc); $('out-bc').textContent = f3(st.bc);
      $('in-bw').value = String(st.bw); $('out-bw').textContent = f2(st.bw);
      $('in-bm').value = String(st.bmi); $('out-bm').textContent = MLABEL[st.bmi]; $('in-bm').setAttribute('aria-valuetext', MLABEL[st.bmi]);
      $('locked-note').hidden = !P;
      if (P) $('locked-note').textContent = P.kind === 'flat' ? 'Locked: the flat prior.' : `Locked: ${MLABEL[st.bmi]} of the trust spread evenly on ${f3(P.lo)} to ${f3(P.hi)}, the rest evenly over the whole dial.`;
      $('lock').hidden = !editing; $('lock').disabled = !editing;
      $('window-controls').hidden = !P;
      ['in-fw', 'fw-wide', 'fw-narrow'].forEach(k => { $(k).disabled = !trying; });
      if (trying) { $('fw-wide').disabled = st.fwi === 0; $('fw-narrow').disabled = st.fwi === ONE; }
      $('in-fw').value = String(st.fwi); $('out-fw').textContent = WLABEL[st.fwi]; $('in-fw').setAttribute('aria-valuetext', WLABEL[st.fwi]);
      $('run').hidden = !trying; $('run').disabled = !trying;
      $('newprior').hidden = !trying;
      $('pause').setAttribute('aria-pressed', String(st.paused));
    }

    function renderFix() {
      if (st.phase === 'predict' || st.batch) return;
      const out = $('result'); out.replaceChildren(); $('why').replaceChildren();
      const P = fixPrior(), s = stream();
      if (!st.P) {
        line(out, P.kind === 'flat' ? 'Draft prior: flat, the same trust on every threshold.' : `Draft prior: ${MLABEL[st.bmi]} of the trust on the band ${f3(P.lo)} to ${f3(P.hi)}, the rest spread over the dial.`);
        line(out, 'No labels yet: they arrive once the prior is locked.');
        canvas.setAttribute('aria-label', `Stream ${s.name}: last year’s threshold ${f2(s.last)}. Draft prior ${P.kind === 'flat' ? 'flat' : `band ${f3(P.lo)} to ${f3(P.hi)}`}.`);
        return;
      }
      const r = M.judgeWeek(st.S, st.P, M.WIDTHS[st.fwi]);
      line(out, `This week: best threshold ${f4(r.best)}; window ${winText(r.a, r.b)}`);
      line(out, `Empirical risk <b>${f4(r.L)}</b> · price <b>${f4(r.D)}</b> · margin <b>${f4(r.gap)}</b> · certificate <b class="${r.pass ? '' : 'changed'}">${f4(r.cert)}</b> ${r.pass ? '≤' : '>'} 0.13`);
      canvas.setAttribute('aria-label', `This week’s labels on the dial. Window ${winText(r.a, r.b)}, certificate ${f4(r.cert)}.`);
    }

    function feedback(lr, batch) {
      const P = st.P, w = M.WIDTHS[st.fwi], notes = [];
      const med = v => v.slice().sort((x, z) => x - z)[Math.floor(v.length / 2)];
      const mD = med(batch.map(r => r.D)), mL = med(batch.map(r => r.L));
      const off = batch.filter(r => !r.inBand).length;
      if (P.kind === 'flat') notes.push(`Your prior is flat, so every window pays log(1/width) however well it is placed: ${st.fwi === ONE ? 'a single threshold' : `a window ${WLABEL[st.fwi]} wide`} costs ${f2(mD)} every week. Your prior puts no extra trust where this stream’s threshold is likely to be.`);
      else if (off >= 2) notes.push(`On ${off} of these 20 weeks the best threshold fell outside your band, ${f3(P.lo)} to ${f3(P.hi)}, where your prior keeps only ${pct1(1 - P.inside)} of its trust. There the window cost up to ${f2(Math.max(...batch.map(r => r.D)))}.`);
      else {
        if (P.hi - P.lo > 0.15) notes.push(`Your band is ${f2(P.hi - P.lo)} wide, so a ${widthPhrase(st.fwi)} holds only ${trustText(M.trust(P, ...M.place((P.lo + P.hi) / 2, w)))} of your trust: price ${f2(mD)} on a typical week.`);
        if (P.inside < 0.9) { const bw = P.hi - P.lo, extra = Math.log((1 / bw) / (P.inside / bw + 1 - P.inside)); notes.push(`Only ${pct1(P.inside)} of your trust sits inside the band, which adds ${f2(extra)} to the price of every window inside it, compared with all of it there.`); }
      }
      const hang = P.kind === 'band' ? med(batch.map(r => 1 - Math.max(0, Math.min(r.b, P.hi) - Math.max(r.a, P.lo)) / (r.b - r.a))) : 0;
      if (P.kind === 'band' && off < 2 && hang > 0.1) notes.push(`On a typical week ${pct1(hang)} of your window hangs past the edge of your band, onto the thin spread where your prior keeps only ${pct1(1 - P.inside)} of its trust, and that part of the window is what makes the price ${f2(mD)}.`);
      if (st.fwi === ONE || w < 0.002) notes.push(`${st.fwi === ONE ? 'Your window is one threshold' : `Your window is ${WLABEL[st.fwi]} wide`}: accurate but expensive. Its typical price is ${f2(mD)}, against ${f2(Math.log(M.M / M.DELTA))} for the confidence, ${mD > Math.log(M.M / M.DELTA) ? 'so most of the margin pays for belief' : 'so belief is a big share of the margin'}. Try a wider one.`);
      else if (w >= 0.04) notes.push(`Your window is ${WLABEL[st.fwi]} wide: cheap but inaccurate. Its typical empirical risk is ${f4(mL)}, which leaves the margin little room under 0.13. Try a narrower one.`);
      if (!notes.length) notes.push(`On a typical week: empirical risk ${f4(mL)}, price ${f2(mD)}, certificate ${f4(med(batch.map(r => r.cert)))}, and the reviewer’s line is 0.13.`);
      return notes;
    }

    function runWeeks() {
      const s = stream(), w = M.WIDTHS[st.fwi];
      st.batchNo += 1;
      const batch = M.runBatch(st.counter, s.cut, st.P, w, st.batchNo);
      const lr = longRun(st.P, st.fwi), passes = batch.filter(r => r.pass).length;
      st.batch = batch;
      const out = $('result'), why = $('why');
      out.replaceChildren(); why.replaceChildren();
      const good = passes >= M.NEED, steady = lr.rate >= RATE;
      line(out, `${good || !steady ? `Run ${st.runs + 1} of ${RUNS}` : 'Extra batch'}: ${widthPhrase(st.fwi)}, centred each week on its best threshold.`);
      line(out, `Weeks certified: <b class="${good ? '' : 'changed'}">${passes} of 20</b> (19 needed) · over 1,000 more weeks: <b class="${steady ? '' : 'changed'}">${pct1(lr.rate)}</b> (95% needed)`);
      if (good && steady) {
        st.streak += 1; st.runs += 1; st.phase = 'passed'; st.revealed = true;
        st.done.push({ name: s.name, P: st.P, wi: st.fwi, passes, rate: lr.rate });
        para(why, `Certified: ${passes} of 20 weeks at 0.13 or less, and ${pct1(lr.rate)} of 1,000 more. The true cut was ${f3(s.cut)}, ${f3(Math.abs(s.cut - s.last))} from last year’s threshold, inside the record’s drift. The reviewer signs this stream.`);
      } else if (!good && steady) {
        para(why, `Only ${passes} of these 20 weeks certified, but over 1,000 more weeks this recipe certifies ${pct1(lr.rate)}, so a batch reaches 19 of 20 about ${pct1(M.chance19(lr.rate))} of the time. This batch was unlucky and does not use up a run: run a fresh batch.`);
      } else {
        st.runs += 1;
        const notes = good ? [`This batch certified ${passes} of 20, but over 1,000 more weeks this recipe certifies only ${pct1(lr.rate)}, so a batch reaches 19 of 20 about ${pct1(M.chance19(lr.rate))} of the time. That was luck, and the reviewer wants a recipe that does it reliably.`] : [];
        notes.push(...feedback(lr, batch));
        const ul = document.createElement('ul');
        notes.forEach(t => { const li = document.createElement('li'); li.textContent = t; li.className = 'k-bad'; ul.append(li); });
        why.append(ul);
        if (st.runs >= RUNS) {
          st.phase = 'over'; st.streak = 0; st.revealed = true;
          para(why, `That was this stream’s last run, so the streak starts again with the next stream. Its true cut was ${f3(s.cut)}, shown dashed.`);
        } else para(why, 'The prior stays locked for this stream. You can change the window and run again, or write a new prior, which retires the stream.');
      }
      canvas.setAttribute('aria-label', `${passes} of 20 fresh weeks certified at 0.13 or less; over 1,000 more weeks ${pct1(lr.rate)}.`);
      if (st.phase === 'passed' && st.streak >= IN_ROW) win();
      else if (st.phase === 'passed' || st.phase === 'over') { $('next').hidden = false; }
      syncFix();
      if (st.phase === 'passed' || st.phase === 'over') { $('run').hidden = true; if (!$('next').hidden) $('next').focus(); }
      if (still()) { st.shown = batch.length; stage.redraw(); } else { st.shown = 0; st.reveal = 0; loop.start(); }
    }

    function win() {
      st.solved = true; st.phase = 'won';
      document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' }));
      const box = $('win'); box.hidden = false;
      const list = $('win-list'); list.replaceChildren();
      st.done.slice(-IN_ROW).forEach(d => {
        const li = document.createElement('li');
        li.textContent = `${d.name}: ${d.P.kind === 'flat' ? 'flat prior' : `${pct1(d.P.inside)} of the trust on ${f3(d.P.lo)} to ${f3(d.P.hi)}`}, ${widthPhrase(d.wi)}: ${d.passes} of 20 weeks, ${pct1(d.rate)} of 1,000 more.`;
        list.append(li);
      });
      $('win-story').textContent = 'The committee ships on every stream. Each message gets a threshold drawn from its stream’s window, so every answer can be read back to the one threshold that made it, and next week the posterior moves while the priors stay exactly as they were written.';
      const el = $('win-now');
      if (still()) el.textContent = '3 of 3';
      else {
        let t0 = null;
        const step = now => { t0 = t0 || now; const u = clamp((now - t0) / 1400); el.textContent = `${Math.min(3, Math.floor(ease(u) * 3 + 1e-9))} of 3`; if (u < 1) requestAnimationFrame(step); else el.textContent = '3 of 3'; };
        requestAnimationFrame(step);
      }
      $('another').hidden = false; $('next').hidden = true; $('run').hidden = true; $('newprior').hidden = true;
      box.setAttribute('tabindex', '-1'); box.focus();
    }

    const fixHeight = () => 20 + SLIT + 74 + 22 + 96 + 30;
    stage = K.stage(canvas, s => (explore ? drawExplore(s) : drawFix(s)), { height: () => (explore ? 20 + SLIT + 62 : fixHeight()) });
    loop = K.loop(host, dt => {
      let busy = false;
      if (explore) {
        st.clock += dt;
        const [a, b] = exploreWindow(), target = (SLIT / 12.2) * (Math.log10(1 / (b - a)) + 2.5);
        if (st.openT != null && st.openT < 1) {
          st.openT = Math.min(1, st.openT + dt / 0.35);
          const from = st.openFrom == null ? target : st.openFrom;
          st.open = from + (target - from) * ease(st.openT);
          busy = true;
        } else { st.open = target; if (st.hist.length && st.clock > (st.histAt || 0)) { st.hist = st.hist.slice(1); st.histAt = st.clock + 0.6; } }
        st.seams.forEach(q => { q.age += dt; });
        st.seams = st.seams.filter(q => q.age < 1.6);
        if (st.predicted && st.clock >= st.nextDraw) {
          const R = Math.random(), t = a + R * (b - a), sc = st.S.s[Math.floor(Math.random() * st.S.m)];
          st.seams.push({ t, age: 0 }); st.msg = { t, s: sc }; st.nextDraw = st.clock + 0.7;
        }
        busy = busy || st.predicted || st.hist.length > 0;
      } else if (st.batch && st.shown < st.batch.length) {
        st.reveal = (st.reveal || 0) + dt;
        st.shown = Math.min(st.batch.length, Math.floor(st.reveal / 0.09));
        busy = st.shown < st.batch.length;
      }
      if (!busy) loop.stop();
      stage.redraw();
    });
    $('pause').addEventListener('click', () => {
      st.paused = !st.paused;
      if (st.paused) { loop.stop(); st.hist = []; st.seams = []; st.open = null; if (st.batch) st.shown = st.batch.length; }
      else if (explore) loop.start();
      if (explore) syncExplore(); else syncFix();
      stage.redraw();
    });
    if (explore) setupExplore(); else setupFix();
    if (explore && !still()) loop.start();
    return { host };
  }

  function mountChips() {
    const host = document.getElementById('lab-chips');
    if (!host) return;
    const $ = k => host.querySelector(`[data-k="${k}"]`);
    const T = ['0.50', '0.55', '0.60', '0.65', '0.70'], GOAL = 0.05, N = 10;
    const RISK = T.map(t => M.risk(PROSE, Number(t)));
    const code = K.code($('code'), 'before = {b}\nafter  = {a}');
    const show = Kit.hold(host);
    let before = [0, 0, 0, 0, 0], after = null, restarted = false, solved = false;
    const sum = v => v.reduce((a, b) => a + b, 0);
    const err = q => q.reduce((t, n, i) => t + n * RISK[i], 0) / N;
    const price = q => q.reduce((t, n, i) => t + (n ? (n / N) * Math.log(n / before[i]) : 0), 0);
    const pc = v => `${(v * 100).toFixed(2)}%`;
    const cost = v => (Number.isFinite(v) ? K.fmt(v, 3) : 'infinite');
    function cheapest() {
      let best = Infinity;
      for (let a = 0; a <= N; a++) for (let b = 0; a + b <= N; b++) for (let c = 0; a + b + c <= N; c++) for (let d = 0; a + b + c + d <= N; d++) {
        const q = [a, b, c, d, N - a - b - c - d];
        if (err(q) <= GOAL + 1e-12) best = Math.min(best, price(q));
      }
      return best;
    }
    const cols = T.map((t, i) => {
      const col = document.createElement('div'); col.className = 'chip-col'; col.setAttribute('role', 'group'); col.setAttribute('aria-label', `Filter ${t}`);
      col.innerHTML = `<b class="chip-t">${t}</b><span class="chip-risk"></span><span class="chip-stack" aria-hidden="true"></span><span class="chip-n"></span><button type="button" data-d="1" aria-label="One more chip on ${t}">+</button><button type="button" data-d="-1" aria-label="One chip off ${t}">−</button><span class="chip-was"></span>`;
      col.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
        const v = after || before, d = Number(b.dataset.d);
        if ((d > 0 && sum(v) >= N) || v[i] + d < 0) return;
        v[i] += d; render();
      }));
      $('cols').append(col);
      return col;
    });
    function say(text, cls) { const p = document.createElement('p'); p.textContent = text; if (cls) p.className = cls; $('say').append(p); }
    function render() {
      const v = after || before, hand = N - sum(v);
      cols.forEach((col, i) => {
        const q = s => col.querySelector(s);
        q('.chip-n').textContent = `${v[i]} ${v[i] === 1 ? 'chip' : 'chips'}`;
        q('.chip-stack').replaceChildren(...Array.from({ length: v[i] }, () => document.createElement('i')));
        q('.chip-risk').textContent = after ? `wrong on ${pc(RISK[i])}` : '';
        q('.chip-was').textContent = after ? `began: ${before[i]}` : '';
        q('[data-d="1"]').disabled = hand === 0;
        q('[data-d="-1"]').disabled = v[i] === 0;
      });
      $('step').textContent = after ? 'Step 2: the mail is in. Move chips: − picks one up, + puts it down. Goal: a mix wrong on at most 5% of the mail, at the lowest price you can find.' : 'Step 1: no mail yet. Put your ten chips on the thresholds you’d trust. Last year’s was 0.60.';
      $('hand').textContent = `Chips in hand: ${hand}`;
      $('lock').hidden = Boolean(after); $('lock').disabled = hand !== 0;
      $('flat').hidden = Boolean(after); $('team').hidden = Boolean(after);
      $('again').hidden = !after;
      if (after) show('after');
      $('say').replaceChildren(); $('tolls').replaceChildren(); $('tolls').hidden = true;
      code({ b: `[${before.join(', ')}]`, a: after ? `[${after.join(', ')}]` : 'not yet' });
      if (!after) {
        if (restarted) say('A new start. As a game that’s fine. For real it wouldn’t be: you’ve seen the mail now, so these chips are no longer innocent of it.', 'k-bad');
        if (!hand) say('All ten are down. Lock them in and the mail opens.');
        return;
      }
      if (hand) { say(`${hand} ${hand === 1 ? 'chip is' : 'chips are'} still in your hand. Put all ten down to see the price.`); return; }
      const E = err(after), P = price(after), best = cheapest();
      const t = $('tolls'); t.hidden = false;
      t.innerHTML = '<tr><th>pile</th><th>grew</th><th>each chip pays</th></tr>';
      after.forEach((n, i) => {
        if (!n) return;
        const r = t.insertRow(), ratio = n / before[i];
        r.insertCell().textContent = T[i];
        r.insertCell().textContent = before[i] ? `${before[i]} to ${n}: ×${Number(ratio.toFixed(2))}` : `0 to ${n}`;
        r.insertCell().textContent = before[i] ? K.fmt(Math.log(ratio), 3) : 'no finite toll';
      });
      say(`Your mix is wrong on ${pc(E)} of the 650 messages. Price of the move: ${cost(P)}.`, 'chip-sum');
      if (!Number.isFinite(best)) say('From these starting chips no move reaches 5% at a finite price: your trust left out the thresholds that could do it. Start over.', 'k-bad');
      else if (!Number.isFinite(P)) say('You put chips on a pile that began with none. You can’t grow something from nothing at any price.', 'k-bad');
      else if (E > GOAL + 1e-12) say(P < 1e-12 ? 'Nothing moved, so nothing to pay. But the mix is over 5%.' : 'Still over 5%. Which thresholds were wrong least this week?', 'k-bad');
      else {
        if (restarted) say(`Under 5%, and the bill says ${P < 1e-12 ? 'zero' : cost(P)}. The bill is wrong: you chose your starting chips after seeing the answers, so they’re no prior.`, 'k-bad');
        else say(P < 1e-12 ? 'Passed, and free: you put the chips well before you saw any mail.' : P <= best + 1e-9 ? 'Passed, and no move of ten chips from your start is cheaper.' : 'Passed. A cheaper move exists from your start, if you care to hunt.', 'chip-ok');
        const one = before[2] ? Math.log(N / before[2]) : Infinity, two = before[2] && before[3] ? Math.log(N / (before[2] + before[3])) : null;
        say(`For comparison: all ten on 0.60, the threshold with the fewest mistakes, ${Number.isFinite(one) ? `would cost ${cost(one)}` : 'has no finite price from your start'}.${two === null ? '' : ` Keeping only 0.60 and 0.65, in the proportions you began with, would cost ${cost(two)}.`}`);
        if (!solved) { solved = true; document.dispatchEvent(new CustomEvent('k:solved', { detail: 'chips' })); }
      }
    }
    const preset = v => () => { before = v.slice(); render(); };
    $('flat').addEventListener('click', preset([2, 2, 2, 2, 2]));
    $('team').addEventListener('click', preset([1, 2, 4, 2, 1]));
    $('lock').addEventListener('click', () => { after = before.slice(); render(); host.querySelector('.chip-col button:not(:disabled)').focus(); });
    $('again').addEventListener('click', () => { after = null; before = [0, 0, 0, 0, 0]; restarted = true; render(); $('flat').focus(); });
    render();
  }

  mountChips();
  mount(document.getElementById('lab'), 'explore');
  document.getElementById('start-act2').addEventListener('click', () => {
    const m = document.getElementById('act2-mount'), host = document.createElement('div');
    host.className = 'lab'; host.id = 'lab2';
    m.replaceWith(host);
    mount(host, 'fix');
    host.querySelector('.k-ask button').focus();
  });
})();
