/* Charge marks adapted from the iwrzwr visual archive, Routed Emphasis (Shared Resources). MIT License, Copyright (c) 2026 Kagan Yaldizkaya. */
(() => {
  const K = window.Kit, M = window.RegretModel, D = window.LAB_DATA;
  const root = document.documentElement;
  const size = k => parseFloat(getComputedStyle(root).getPropertyValue(k));
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ease = u => 1 - (1 - u) ** 3;
  const num = v => Math.round(v).toLocaleString('en-US');
  const f1 = v => (Math.round(v * 10) / 10).toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const etaText = v => (v >= 0.1 ? v.toFixed(3) : v.toFixed(4));
  const [E_LO, E_HI, E_N] = D.eta2;
  const eta2 = k => E_LO * (E_HI / E_LO) ** (k / E_N);
  const K_DEFAULT = Math.round(E_N * Math.log(0.5 / E_LO) / Math.log(E_HI / E_LO));
  const ADVS = [['punisher', 'Punisher'], ['steady', 'Steady'], ['you', 'You']];
  const ADV_NAME = { punisher: 'the punisher', steady: 'the steady adversary', you: 'you' };
  const L1 = [['ftl', 'Follow-the-leader'], ['coin', 'Plain coin (η = 0)'], ['wm', 'Weighted-Majority']];
  const L2X = [['ftl', 'Follow-the-leader'], ['halving', 'Halving'], ['soa', 'SOA'], ['wm', 'Weighted-Majority']];
  const L2H = [['wm', 'Weighted-Majority'], ['perceptron', 'Perceptron']];
  const L_NAME = { ftl: 'follow-the-leader', coin: 'the plain coin', wm: 'Weighted-Majority', halving: 'Halving', soa: 'SOA', perceptron: 'the Perceptron' };
  const DETERMINISTIC = new Set(['ftl', 'halving', 'soa']);
  const upper = t => t[0].toUpperCase() + t.slice(1);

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

  function label(s, text, x, y, { color, align = 'left', weight = 400, font = 'mono', plate = false } = {}) {
    const sz = size('--text-fig'), fam = getComputedStyle(root).getPropertyValue(font === 'mono' ? '--font-mono' : '--font-ui').trim();
    s.ctx.font = `${weight} ${sz}px ${fam}`;
    const w = s.ctx.measureText(text).width;
    let left = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
    left = clamp(left, 2, s.w - w - 2);
    if (plate) s.pen.rect(left - 2, y - sz + 1, w + 4, sz + 3, s.c.paper, 0.9);
    s.pen.text(text, left, y, { align: 'left', color, size: sz, font, weight });
    return [left, left + w];
  }

  function nice(v) {
    if (v <= 0) return 10;
    const e = 10 ** Math.floor(Math.log10(v)), m = v / e;
    return [1, 2, 2.5, 5, 10].find(x => x >= m - 1e-9) * e;
  }

  function drawCells(s, x0, x1, y, d, v, prev, firing) {
    const ink = s.c.ink, acc = s.c.accent;
    s.pen.line([[x0, y - 7], [x0, y + 7], [x0 + 7, y + 7]], firing ? acc : s.c.soft, 1.5, [], firing ? 1 : 0.4);
    const a = x0 + 18, pitch = (x1 - a) / d;
    if (d <= 40) {
      const hw = Math.min(9, pitch * 0.32);
      for (let i = 0; i < d; i++) {
        const x = a + (i + 0.5) * pitch, on = v && v[i];
        s.pen.line([[x - hw, y - 7], [x + hw, y - 7]], ink, 1.5, [], on ? 1 : 0.35);
        s.pen.line([[x - hw, y + 7], [x + hw, y + 7]], ink, 1.5, [], on ? 1 : 0.35);
        if (on) s.pen.line([[x, y - 7], [x, y + 7]], acc, 2.5);
        if (on && prev && !prev[i]) s.pen.line([[x + hw + 3, y - 3], [x + hw + 3, y + 3]], acc, 1.5);
        label(s, String(i + 1), x, y + 24, { color: s.c.soft, align: 'center' });
      }
    } else {
      s.pen.line([[a, y - 7], [x1, y - 7]], ink, 1, [], 0.35);
      s.pen.line([[a, y + 7], [x1, y + 7]], ink, 1, [], 0.35);
      if (v) for (let i = 0; i < d; i++) if (v[i]) s.pen.rect(a + i * pitch, y - 6, Math.max(pitch, 0.6), 12, acc, 0.85);
      label(s, '1', a, y + 24, { color: s.c.soft });
      label(s, num(d), x1, y + 24, { color: s.c.soft, align: 'right' });
    }
  }

  function drawShares(s, x0, x1, y, h, w, v) {
    const a = x0 + 18, span = x1 - a, d = w.length;
    let x = a;
    for (let i = 0; i < d; i++) {
      const ww = w[i] * span;
      if (v && v[i]) s.pen.rect(x, y, ww, h, s.c.accent, 0.35);
      else if (i % 2 === 0) s.pen.rect(x, y, ww, h, s.c.paper2);
      if (d <= 40 && ww >= 2 && i) s.pen.line([[x, y], [x, y + h]], s.c.soft, 1);
      if (d <= 40 && ww >= 22) label(s, String(i + 1), x + ww / 2, y + h - 4, { color: s.c.ink, align: 'center' });
      x += ww;
    }
    s.ctx.strokeStyle = s.c.soft; s.ctx.lineWidth = 1; s.ctx.strokeRect(a + 0.5, y + 0.5, span - 1, h - 1);
  }

  function drawChart(s, B, ch) {
    const { T, t, curve, bound, budget, pinned, cap } = ch;
    let top = Math.max(curve ? Math.max(...curve.slice(0, T + 1)) : 0, pinned ? pinned.max : 0, budget || 0, 1);
    const bT = bound ? bound(T) : null;
    if (bT !== null && bT <= Math.max(3 * top, 60)) top = Math.max(top, bT);
    const ymax = nice(top * 1.08);
    const X = r => B.x + (r / T) * B.w, Y = v => B.y + B.h - clamp(v / ymax, 0, 1.02) * B.h;
    s.pen.line([[B.x, B.y], [B.x, B.y + B.h], [B.x + B.w, B.y + B.h]], s.c.soft, 1);
    label(s, '0', B.x - 6, B.y + B.h + 4, { color: s.c.soft, align: 'right' });
    label(s, num(ymax), B.x - 6, B.y + 10, { color: s.c.soft, align: 'right' });
    label(s, `round ${num(T)}`, B.x + B.w, B.y + B.h + 18, { color: s.c.soft, align: 'right' });
    label(s, 'round 0', B.x, B.y + B.h + 18, { color: s.c.soft });
    const n = Math.min(T, 400), pts = r => r.map(([a, b]) => [X(a), Y(b)]);
    if (budget) {
      s.pen.line([[B.x, Y(budget)], [B.x + B.w, Y(budget)]], s.c.ink, 1.5, [1.5, 3]);
      label(s, `budget ${num(budget)}`, B.x + 4, Y(budget) - 5, { color: s.c.ink, plate: true });
    }
    if (bound) {
      const line = Array.from({ length: n + 1 }, (_, k) => { const r = (k / n) * T; return [r, bound(r)]; });
      s.ctx.save(); s.ctx.beginPath(); s.ctx.rect(B.x, B.y - 1, B.w + 1, B.h + 2); s.ctx.clip();
      s.pen.line(line.map(([a, b]) => [X(a), B.y + B.h - (b / ymax) * B.h]), s.c.soft, 1.5, [6, 4]);
      s.ctx.restore();
      const end = bound(T);
      if (end > ymax) label(s, `bound ${f1(end)}, off the chart`, B.x + B.w, B.y + 10, { color: s.c.soft, align: 'right', plate: true });
      else label(s, `${cap || 'bound'} ${f1(end)}`, B.x + B.w, Y(end) - 6, { color: s.c.soft, align: 'right', plate: true });
    }
    if (pinned) {
      const line = Array.from({ length: n + 1 }, (_, k) => { const r = Math.round((k / n) * pinned.T); return [r * T / pinned.T, pinned.curve[r]]; });
      s.pen.line(pts(line), s.c.input, 2, [5, 3]);
    }
    if (curve && t > 0) {
      const m = Math.max(1, Math.round(n * t / T));
      const line = Array.from({ length: m + 1 }, (_, k) => { const r = Math.round((k / m) * t); return [r, curve[r]]; });
      s.pen.line(pts(line), s.c.ink, 2);
      s.pen.dot(X(t), Y(curve[t]), 3, s.c.ink);
      const txt = `regret ${f1(curve[t])}`, right = X(t) > B.x + B.w * 0.6, low = Y(curve[t]) > B.y + B.h - 24;
      label(s, txt, X(t) + (right ? -8 : 8), Y(curve[t]) + (low ? -8 : 16), { color: s.c.ink, align: right ? 'right' : 'left', plate: true });
    }
  }

  function expertsHeight(w) { return w < 560 ? 340 : 320; }

  function drawExperts(s, view) {
    const x0 = 12, x1 = s.w - 12;
    label(s, view.title1, x0, 16, { color: s.c.soft, font: 'ui' });
    drawCells(s, x0, x1, 38, view.d, view.v, view.prev, Boolean(view.v && view.v.some(Boolean)));
    label(s, 'trust shares: the weights, which always add up to 1', x0, 88, { color: s.c.soft, font: 'ui' });
    drawShares(s, x0, x1, 96, 20, view.w, view.v);
    label(s, view.title3, x0, 142, { color: s.c.soft, font: 'ui' });
    const left = s.w < 560 ? 40 : 48;
    drawChart(s, { x: x0 + left, y: 152, w: x1 - x0 - left, h: s.h - 152 - 30 }, view.chart);
  }

  function halfHeight(w) { return w < 560 ? Math.round(w - 24 + 220) : 360; }

  function drawHalf(s, view) {
    const wide = s.w >= 560, side = wide ? s.h - 24 : s.w - 24;
    const P = { x: 12, y: 12, s: side }, H = view.week, u = H.u;
    const sc = side / 2.3, cx = P.x + side / 2, cy = P.y + side / 2;
    const at = (a, b) => [cx + a * sc, cy - b * sc];
    s.ctx.save(); s.ctx.beginPath(); s.ctx.rect(P.x, P.y, side, side); s.ctx.clip();
    s.pen.rect(P.x, P.y, side, side, s.c.paper);
    const perp = [-u[1], u[0]], g = 1 / view.norm, far = 2;
    const band = [at(...[g * u[0] + far * perp[0], g * u[1] + far * perp[1]]), at(g * u[0] - far * perp[0], g * u[1] - far * perp[1]),
      at(-g * u[0] - far * perp[0], -g * u[1] - far * perp[1]), at(-g * u[0] + far * perp[0], -g * u[1] + far * perp[1])];
    s.ctx.fillStyle = s.c.paper2; s.ctx.beginPath(); band.forEach(([x, y], i) => (i ? s.ctx.lineTo(x, y) : s.ctx.moveTo(x, y))); s.ctx.closePath(); s.ctx.fill();
    s.pen.line([band[0], band[1]], s.c.soft, 1, [4, 3]);
    s.pen.line([band[2], band[3]], s.c.soft, 1, [4, 3]);
    s.pen.line([at(far * perp[0], far * perp[1]), at(-far * perp[0], -far * perp[1])], s.c.soft, 1, [8, 4]);
    H.pool.forEach(([a, b, y], i) => {
      const [x, yy] = at(a, b), short = y * view.norm * (u[0] * a + u[1] * b) < 1 - 1e-9;
      const col = short ? s.c.accent : s.c.ink;
      if (y > 0) s.pen.rect(x - 3, yy - 3, 6, 6, col); else s.pen.ring(x, yy, 3, col, 1.5);
      if (view.pick === i) { s.pen.ring(x, yy, 9, s.c.accent, 2); s.pen.line([[x + 13, yy - 4], [x + 13, yy + 4]], s.c.accent, 1.5); }
    });
    if (view.wv && (view.wv[0] || view.wv[1])) {
      const n = Math.hypot(...view.wv), q = [-view.wv[1] / n, view.wv[0] / n];
      s.pen.line([at(far * q[0], far * q[1]), at(-far * q[0], -far * q[1])], s.c.ink, 2);
    }
    s.ctx.restore();
    s.ctx.strokeStyle = s.c.soft; s.ctx.lineWidth = 1; s.ctx.strokeRect(P.x + 0.5, P.y + 0.5, side - 1, side - 1);
    const R = wide ? { x: P.x + side + 24, y: 40, w: s.w - (P.x + side + 24) - 12 } : { x: 12, y: P.y + side + 30, w: s.w - 24 };
    drawMeters(s, R, view);
  }

  function drawMeters(s, R, view) {
    const H = view.week, top = 150, X = v => R.x + clamp(v / top, 0, 1) * R.w, rh = 44;
    const rows = [['certificate', view.cert], ['Perceptron mistakes', view.mistakes]];
    rows.forEach(([name, val], k) => {
      const y = R.y + k * rh;
      label(s, name, R.x, y, { color: s.c.ink, font: 'ui' });
      s.pen.rect(R.x, y + 8, R.w, 14, s.c.paper2);
      if (val === null || val === undefined) { label(s, k ? 'runs once certified' : 'checked when you certify', R.x + R.w, y, { color: s.c.soft, align: 'right' }); return; }
      if (k === 0) {
        const parts = view.terms, cols = [s.c.accent, s.c.soft, s.c.ink];
        let x = R.x;
        parts.forEach((p, i) => { const ww = Math.min(R.x + R.w - x, (p / top) * R.w); s.pen.rect(x, y + 8, ww, 14, cols[i], i === 1 ? 0.6 : 0.85); x += ww; });
      } else s.pen.rect(R.x, y + 8, X(val) - R.x, 14, view.ok ? s.c.ok : s.c.ink, 0.9);
      label(s, `${k ? num(val) : f1(val)}${val > top ? ', past the bar' : ''}`, R.x + R.w, y, { color: s.c.ink, align: 'right' });
    });
    const yb = R.y + 2 * rh;
    s.pen.line([[X(H.budget), R.y + 2], [X(H.budget), yb - 12]], s.c.ink, 1.5, [1.5, 3]);
    label(s, `budget ${H.budget}`, X(H.budget), yb + 4, { color: s.c.ink, align: 'center' });
    label(s, '0', R.x, yb + 4, { color: s.c.soft });
    label(s, String(top), R.x + R.w, yb + 4, { color: s.c.soft, align: 'right' });
    if (view.terms) [[s.c.accent, 0.85, 'shortfall C'], [s.c.soft, 0.6, 'correction R‖w*‖√C'], [s.c.ink, 0.85, '(R‖w*‖)²']].forEach(([c, a, t], i) => {
      const y = yb + 26 + i * 18;
      s.pen.rect(R.x, y - 10, 12, 12, c, a);
      label(s, `${t} ${f1(view.terms[i])}`, R.x + 18, y, { color: s.c.soft });
    });
  }

  function mount(host, mode) {
    host.replaceChildren(document.getElementById('regret-lab').content.cloneNode(true));
    const uid = `${host.id}-`, $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    const explore = mode === 'explore', canvas = $('stage');
    const ETAS = D.etas1, EI_DEFAULT = ETAS.indexOf(0.5);
    const fresh1 = () => ({ adv: 'punisher', learner: 'wm', ei: EI_DEFAULT, mine: [], sel: new Set(), t: 2000 });
    const st = explore
      ? { predicted: false, pinned: null, ...fresh1() }
      : { predicted: false, wi: 0, week: D.weeks[0], learner: 'wm', k: K_DEFAULT, nk: 100, tries: [], shipped: false, out: false, solved: false, last: null, ledger: [], extra: false };
    let run = null, other = null, anim = null, wrun = null, prun = null;

    const eta1 = () => ETAS[st.ei];
    function compute1() {
      const eta = eta1();
      if (st.adv === 'you') { run = M.run({ T: st.mine.length, eta, learner: st.learner, adversary: 'you', mine: st.mine }); other = null; }
      else {
        run = M.run({ T: 2000, eta, learner: st.learner, adversary: st.adv });
        other = st.learner === 'wm' ? M.run({ T: 2000, eta, learner: 'wm', adversary: st.adv === 'punisher' ? 'steady' : 'punisher' }) : null;
      }
    }

    function frameAt(r, t) {
      if (!r) return null;
      const keep = r.keep || 1, idx = t >= r.T ? r.frames.length - 1 : Math.min(r.frames.length - 1, Math.floor(t / keep));
      return { w: r.frames[idx].w, played: t > 0 ? r.frames[Math.min(r.frames.length - 2, Math.floor((t - 1) / keep))] : null, prevPlayed: t > 1 ? r.frames[Math.max(0, Math.floor((t - 1) / keep) - 1)] : null };
    }

    function view1() {
      const f = frameAt(run, st.t), wm = st.learner === 'wm' && eta1() > 0;
      return {
        d: 10, w: f.w, v: f.played ? f.played.v : null, prev: f.prevPlayed ? f.prevPlayed.v : null,
        title1: st.adv === 'you' ? 'your charges this round' : `${ADV_NAME[st.adv]} charges this round`,
        title3: 'regret over the rounds',
        chart: { T: 2000, t: st.t, curve: run.regret, bound: wm ? r => Math.log(10) / eta1() + eta1() * r / 2 : null, pinned: st.pinned, budget: null },
      };
    }

    function viewWeek() {
      const H = st.week;
      if (H.kind === 'halfspace') {
        const p = st.last && st.last.kind === 'ship' ? st.last : null, i = anim ? anim.t : p ? prun.steps.length : 0;
        const tried = st.last && (st.last.kind === 'ship' || st.last.kind === 'over') ? st.last : null;
        return {
          week: H, norm: st.nk / 10, cert: tried ? tried.c : null, terms: tried ? tried.terms : null, ok: Boolean(p),
          mistakes: p ? Math.round(i) : null, pick: p && i > 0 && i <= prun.steps.length ? prun.steps[Math.ceil(i) - 1].pick : null,
          wv: p && i > 0 ? prun.steps[Math.min(prun.steps.length, Math.ceil(i)) - 1].w : null,
        };
      }
      const tried = st.last && (st.last.kind === 'ship' || st.last.kind === 'over') ? st.last : null;
      const shipped = st.last && st.last.kind === 'ship';
      const t = shipped ? (anim ? Math.round(anim.t) : H.T) : 0;
      const f = shipped ? frameAt(wrun, t) : null;
      return {
        d: H.d, w: f ? f.w : new Float64Array(H.d).fill(1 / H.d), v: f && f.played ? f.played.v : null, prev: f && f.prevPlayed ? f.prevPlayed.v : null,
        title1: 'the adversary charges the most trusted half', title3: shipped ? 'regret over the week' : 'regret over the week (runs only once certified)',
        chart: { T: H.T, t, curve: shipped ? wrun.regret : null, bound: tried ? r => Math.log(H.d) / tried.eta + tried.eta * r / 2 : null, cap: 'certificate', budget: H.budget, pinned: null },
      };
    }

    const stage = K.stage(canvas, s => {
      if (explore) { if (run) drawExperts(s, view1()); return; }
      if (st.week.kind === 'halfspace') drawHalf(s, viewWeek()); else drawExperts(s, viewWeek());
    }, { height: w => (!explore && st.week.kind === 'halfspace' ? halfHeight(w) : expertsHeight(w)) });

    const loop = K.loop(host, dt => {
      if (!anim) { loop.stop(); return; }
      anim.t = Math.min(anim.to, anim.t + dt * anim.rate);
      if (explore) st.t = Math.round(anim.t);
      if (anim.t >= anim.to) { anim = null; render(); loop.stop(); return; }
      stage.redraw();
    });
    function animate(from, to, seconds) {
      if (K.reduced.matches) { anim = null; if (explore) st.t = to; return; }
      anim = { t: from, to, rate: (to - from) / seconds };
      if (explore) st.t = from;
      loop.start();
    }
    const halt = () => { anim = null; loop.stop(); };

    function exploreWhy() {
      if (!st.predicted) return 'Answer the question above to open the lab. Until then nothing moves.';
      const eta = eta1(), T = run.T, r = run.regret[T];
      if (st.adv === 'you') {
        if (!T) return 'You are the adversary now. Choose experts to charge, then press Step one round. Try to make the regret large.';
        const extra = st.learner === 'wm' && eta > 0 ? ` At η = ${eta}, the bound says no sequence of charges can push the regret after ${num(T)} rounds above ${f1(Math.log(10) / eta + eta * T / 2)}.` : st.learner === 'ftl' ? ' Follow-the-leader has no such bound: charge the expert it follows, every round.' : ' The plain coin has no bound: charge the same five experts every round.';
        return `${num(T)} rounds played, regret ${f1(r)}.${extra}`;
      }
      if (st.learner === 'ftl') return st.adv === 'punisher'
        ? 'Follow-the-leader trusts one expert fully, so the punisher charges just that one. The learner pays every round, 2,000 in all, while the punishment is spread over all ten experts and the best pays 200: regret 1,800. The deterministic learner is the one the adversary eats first.'
        : 'Its first pick is expert 1, which never pays: regret 0. Against this adversary following the leader is perfect, but the punisher shows it has no guarantee at all.';
      if (st.learner === 'coin') return st.adv === 'punisher'
        ? 'The plain coin never moves its weights, so the punisher charges experts 1 to 5 every round. The learner pays 0.5 a round, 1,000 in all, while experts 6 to 10 pay nothing: regret 1,000.'
        : 'The plain coin never moves its weights: it pays 0.9 a round, 1,800 in all, while expert 1 pays nothing. Without learning, the steady adversary bills every round.';
      const [a, b] = M.certTerms(10, 2000, eta), parts = [];
      if (eta <= 0.0015) parts.push('This is the left end of the slider.');
      if (eta >= 0.9) parts.push('This is the right end of the slider.');
      if (eta < 0.03) parts.push(`A timid step: the learning-slowly term of the bound, log d/η = ${f1(a)}, dwarfs the overreacting term ηT/2 = ${f1(b)}. The punisher can barely move the weights, but the steady adversary bills you for the hundreds of rounds it takes to notice that expert 1 never pays.`);
      else if (eta <= 0.06) parts.push(`Balanced: the learning-slowly term ${f1(a)} and the overreacting term ${f1(b)} are close. Near 0.048, the η of the pseudocode, their sum, the bound, is smallest: 96.0.`);
      else if (eta <= 0.15) parts.push(`Here the larger of the two measured regrets is about as small as it gets (at 0.1 they are 25.0 and 23.5), yet the bound, which covers every adversary, is already ${f1(a + b)}. The two adversaries in this lab are not the worst there is.`);
      else parts.push(`A bold step: the overreacting term ηT/2 = ${f1(b)} dwarfs the learning-slowly term ${f1(a)}. Expert 1 is found almost at once, but after every charge the trust lurches onto the five experts the punisher charges next.`);
      return parts.join(' ');
    }

    function exploreRender() {
      const on = st.predicted, wm = st.learner === 'wm';
      host.querySelectorAll('[data-adv]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.adv === st.adv)); b.disabled = !on; });
      host.querySelectorAll('[data-learner]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.learner === st.learner)); b.disabled = !on; });
      host.querySelectorAll('[data-charge]').forEach(b => { b.setAttribute('aria-pressed', String(st.sel.has(Number(b.dataset.charge)))); b.disabled = !on; });
      $('eta1-box').hidden = !wm; $('eta1').disabled = !on; $('eta1').value = String(st.ei); $('eta1-out').textContent = String(eta1());
      $('charges').hidden = st.adv !== 'you';
      $('play').textContent = st.adv === 'you' ? 'Run to round 2,000 with these charges' : 'Run 2,000 rounds';
      ['step', 'play', 'pin', 'reset'].forEach(k => { $(k).disabled = !on; });
      if (st.adv === 'you' && st.mine.length >= 2000) { $('step').disabled = true; $('play').disabled = true; }
      $('key-pin').hidden = !st.pinned;
      const lines = [];
      if (!on || !run) lines.push(div(['locked until you predict']));
      else {
        const t = st.t, T = st.adv === 'you' ? run.T : 2000, eta = eta1();
        lines.push(div([`${upper(L_NAME[st.learner])}${wm ? `, η = ${eta}` : ''}, against ${ADV_NAME[st.adv]} · round ${num(t)} of ${num(st.adv === 'you' ? 2000 : T)}`]));
        lines.push(div([`learner paid ${f1(run.paidAt[t])} · best expert ${f1(run.bestAt[t])} · regret `, ['span', f1(run.regret[t]), 'changed']]));
        if (wm && eta > 0) lines.push(div([`bound log d/η + ηt/2 at round ${num(t)}, against any adversary: ${f1(Math.log(10) / eta + eta * t / 2)}`]));
        if (other) {
          const p = st.adv === 'punisher' ? run.regret[2000] : other.regret[2000], q = st.adv === 'steady' ? run.regret[2000] : other.regret[2000];
          lines.push(div([`after 2,000 rounds at this η: punisher ${f1(p)} · steady ${f1(q)} · the larger ${f1(Math.max(p, q))}`]));
        }
      }
      $('result').replaceChildren(...lines);
      $('why').textContent = exploreWhy();
      $('compare').hidden = !st.pinned || !run;
      if (st.pinned && run) {
        const q = st.pinned, now = run.regret[st.t];
        $('compare').textContent = `Pinned: ${q.text}, regret ${f1(q.final)} after ${num(q.T)} rounds. Now: regret ${f1(now)} after ${num(st.t)} rounds.${Math.abs(q.final - now) < 0.05 ? ' The same regret as the pin.' : now < q.final ? ' Less regret than the pin.' : ' More regret than the pin.'}`;
      }
      canvas.setAttribute('aria-label', !on || !run ? 'The experts lab, waiting for your prediction.' : `Ten experts’ trust shares after round ${st.t}; regret ${f1(run.regret[st.t])}.`);
    }

    function weekLabel(H) {
      return H.kind === 'halfspace' ? 'halfspace filter' : `${num(H.d)} experts, ${num(H.T)} rounds`;
    }

    function fixRender() {
      const on = st.predicted, H = st.week, done = st.shipped || st.out, half = H.kind === 'halfspace';
      const wkNo = st.extra ? 'Extra week' : `Week ${st.wi + 1} of 4`;
      $('task-text').textContent = half
        ? `${wkNo}. The filter is now a halfspace over two word counts, junk +1 and keep −1, with every message of norm at most R = 1. Each round the spammers send the message your current filter gets most wrong, until none is left. They promise only that the dashed boundary separates every message with some margin. Ship only with a certified count of at most ${H.budget} mistakes: choose a comparison vector w* perpendicular to that boundary by its norm. The shaded band is its margin, 1/‖w*‖ on each side, and every message inside the band adds to its shortfall. Three certificates a week.`
        : `${wkNo}. No hypothesis labels this week’s mail perfectly: ${num(H.d)} experts over ${num(H.T)} rounds, and an adversary that sees your weights before every round and charges the most trusted half. Operations ships the filter only with a proved regret of at most ${num(H.budget)} over the week. Choose a learner and its step size; the lab checks your learner’s bound first, and only a certified filter runs. Three certificates a week.`;
      $('streak').textContent = `${wkNo.toLowerCase()} · certificate ${Math.min(st.tries.length + (done ? 0 : 1), D.tries)} of ${D.tries} · budget ${num(H.budget)}${half ? ' mistakes' : ' regret'}`;
      const learners = half ? L2H : L2X;
      const group = $('learners2');
      if (group.dataset.kind !== H.kind) {
        group.dataset.kind = H.kind;
        group.querySelectorAll('button').forEach(b => b.remove());
        learners.forEach(([v, t]) => {
          const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.dataset.learner = v;
          b.addEventListener('click', () => { st.learner = v; if (!st.shipped && !st.out) st.last = null; render(); });
          group.append(b);
        });
      }
      group.querySelectorAll('[data-learner]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.learner === st.learner)); b.disabled = !on || done; });
      const eta = eta2(st.k), norm = st.nk / 10;
      $('eta2-box').hidden = !(st.learner === 'wm' || st.learner === 'perceptron');
      host.querySelector(`label[for="${uid}eta2"]`).firstChild.textContent = st.learner === 'perceptron' ? 'Perceptron step size η: ' : 'Step size η: ';
      $('eta2').value = String(st.k); $('eta2-out').textContent = etaText(eta);
      $('norm-box').hidden = !half; $('norm').value = String(st.nk); $('norm-out').textContent = norm.toFixed(1);
      ['eta2', 'norm', 'submit'].forEach(k => { $(k).disabled = !on || done; });
      const C = half ? M.shortfall(H.pool, H.u, norm) : 0;
      $('formula').textContent = half
        ? (st.learner === 'perceptron' ? `certificate = C + R‖w*‖√C + (R‖w*‖)², with R = 1, ‖w*‖ = ${norm.toFixed(1)} and the shortfall of this w* over the stream C = ${f1(C)}` : 'Weighted-Majority needs a finite list of experts.')
        : st.learner === 'wm' ? `certificate = log d/η + ηT/2, with d = ${num(H.d)}, T = ${num(H.T)}, η = ${etaText(eta)}` : `${upper(L_NAME[st.learner])} is deterministic: it has no regret certificate when no hypothesis is perfect.`;
      $('key-exp').hidden = half; $('key-half').hidden = !half; $('key-budget').hidden = half;
      $('advance').hidden = !(st.shipped && !st.solved && !st.extra);
      $('retry').hidden = !(st.out && !st.shipped);
      $('another').hidden = !st.solved || !(st.shipped || st.out);
      const p = st.last, lines = [];
      if (!on) lines.push(div(['locked until you predict']));
      else if (!p) lines.push(div([`${upper(weekLabel(H))} · ${L_NAME[st.learner]} · not certified yet`]));
      else if (p.kind === 'cover') lines.push(div([`${upper(L_NAME[p.learner])}: no certificate · the adversary can force regret `, ['span', `at least ${num(H.T / 2)}`, 'changed']]));
      else if (p.kind === 'nolist') lines.push(div(['Weighted-Majority: no finite list of experts for halfspaces · ', ['span', 'no certificate', 'changed']]));
      else {
        lines.push(div([half ? `‖w*‖ = ${p.norm.toFixed(1)} · shortfall ${f1(p.C)} · certificate ` : `η = ${etaText(p.eta)} · certificate `, ['span', f1(p.c), p.kind === 'ship' ? 'k-pass' : 'changed'], ` · budget ${num(H.budget)}`]));
        if (p.kind === 'ship' && !anim) lines.push(div([half ? 'Perceptron mistakes on the stream: ' : 'realized regret against this adversary: ', ['span', half ? num(prun.mistakes) : f1(wrun.regret[H.T]), 'k-pass']]));
      }
      $('result').replaceChildren(...lines);
      let why;
      if (!on) why = 'Answer the question above to open the controls.';
      else if (!p) why = half ? 'Move the norm and watch which messages fall inside the band. Work out the certificate from the theorem before you submit it: each certificate is one of three this week.' : 'Choose a learner and a step size, then press Certify. Work out the certificate before you submit it: each one is one of three this week.';
      else {
        if (p.kind === 'cover') why = `The adversary sees your prediction before it picks the label: against a deterministic learner it declares the opposite every round, and Cover’s argument forces a regret of at least T/2 = ${num(H.T / 2)}, far over the budget of ${num(H.budget)}.${p.learner === 'ftl' ? '' : ` And with no perfect hypothesis, ${L_NAME[p.learner]}’s version space empties within a few rounds, as the newsletter emptied it.`}`;
        else if (p.kind === 'nolist') why = 'There are infinitely many halfspaces, and their Littlestone dimension is infinite, so neither a finite class nor the Littlestone experts give Weighted-Majority a finite list to run on.';
        else if (p.kind === 'over' && !half) why = `Your learner’s proved bound is ${f1(p.c)}; the budget is ${num(H.budget)}. Learning-slowly term log d/η = ${f1(p.terms[0])}, overreacting term ηT/2 = ${f1(p.terms[1])}: which one is too big?`;
        else if (p.kind === 'over') why = `The certificate for ‖w*‖ = ${p.norm.toFixed(1)} is ${f1(p.c)}, over the budget of ${H.budget}: the shortfall term C = ${f1(p.terms[0])}, the correction R‖w*‖√C = ${f1(p.terms[1])}, and (R‖w*‖)² = ${f1(p.terms[2])}.${p.moved ? ` The step size η = ${etaText(p.eta)} is not in it: every η > 0 updates on the same rounds.` : ''}`;
        else if (half) why = anim ? 'Certified. The spammers now send, each round, the message the Perceptron gets most wrong (ringed).' : `Certified: at most ${f1(p.c)} mistakes, whatever order the spammers choose. They forced ${num(prun.mistakes)} before no message was left misclassified, under the certificate as the theorem promised.${p.moved ? ` The step size ${etaText(p.eta)} changed nothing: every η > 0 updates on the same rounds.` : ''}`;
        else why = anim ? 'Certified. The week runs: every round the adversary charges the half of the experts you trust most.' : `Certified: regret at most ${f1(p.c)} against any adversary. Against this one the realized regret is ${f1(wrun.regret[H.T])}, the exact expected value from the weights, under the certificate as it must be.`;
        if (p.kind !== 'ship') why += st.out ? ` That was certificate ${D.tries} of ${D.tries}: this week ships without a promise. Press Try this week again.` : ` Certificate ${st.tries.length} of ${D.tries}.`;
      }
      $('why').textContent = why;
      $('win').hidden = !st.solved;
      if (st.solved) {
        const ol = $('win-list'); ol.replaceChildren();
        st.ledger.forEach(e => { const li = document.createElement('li'); rich(li, [`${e.name}: certified `, ['b', f1(e.c)], ` (budget ${num(e.budget)}), realized `, ['b', e.real]]); ol.append(li); });
        countDown($('win-now'), 4, 0);
        $('win-story').textContent = 'The newsletter can be reported on Monday and kept on Tuesday now. No version space empties: the weights shift, and every week ships with a promise written down before it starts, which holds whatever the spammers send.';
      }
      canvas.setAttribute('aria-label', half ? `Halfspace week: ${H.pool.length} messages, comparison norm ${norm.toFixed(1)}, shortfall ${f1(C)}.` : `${weekLabel(H)}: ${st.last && st.last.kind === 'ship' ? `regret ${f1(wrun.regret[H.T])}` : 'not running yet'}.`);
    }

    let counted = false;
    function countDown(el, from, to) {
      if (counted) return;
      counted = true;
      if (K.reduced.matches) { el.textContent = String(to); return; }
      const t0 = performance.now(), span = 1400;
      const step = t => { const u = Math.min(1, (t - t0) / span); el.textContent = String(Math.round(from + (to - from) * ease(u))); if (u < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }

    function submit() {
      if (!st.predicted || st.shipped || st.out) return;
      const H = st.week, eta = eta2(st.k);
      let r;
      if (H.kind === 'halfspace') {
        if (st.learner === 'wm') r = { kind: 'nolist' };
        else {
          const norm = st.nk / 10, C = M.shortfall(H.pool, H.u, norm), c = M.pcert(C, norm, H.R);
          r = { kind: c <= H.budget ? 'ship' : 'over', c, C, norm, eta, moved: st.k !== K_DEFAULT, terms: M.pterms(C, norm, H.R) };
        }
      } else if (DETERMINISTIC.has(st.learner)) r = { kind: 'cover', learner: st.learner };
      else {
        const c = M.cert(H.d, H.T, eta);
        r = { kind: c <= H.budget ? 'ship' : 'over', c, eta, terms: M.certTerms(H.d, H.T, eta) };
      }
      st.tries.push(r); st.last = r;
      if (r.kind === 'ship') {
        st.shipped = true;
        if (H.kind === 'halfspace') { prun = M.perceptron(H.pool, eta); animate(0, prun.steps.length, Math.max(1.5, prun.steps.length / 15)); }
        else {
          const keep = Math.max(1, Math.round(H.T / 200));
          wrun = { ...M.run({ d: H.d, T: H.T, eta, learner: 'wm', adversary: 'punisher', keep }), keep };
          animate(0, H.T, 3);
        }
        st.ledger.push({ name: st.extra ? `Extra week, ${weekLabel(H)}` : `Week ${st.wi + 1}, ${weekLabel(H)}`, c: r.c, budget: H.budget, real: H.kind === 'halfspace' ? `${prun.mistakes} mistakes` : `regret ${f1(wrun.regret[H.T])}` });
        if (!st.extra && st.wi === 3 && !st.solved) { st.solved = true; document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' })); }
      } else if (st.tries.length >= D.tries) st.out = true;
      render();
      (st.solved ? $('another') : st.shipped ? $('advance') : st.out ? $('retry') : $('submit')).focus();
    }

    function randomWeek() {
      const pick = a => a[Math.floor(Math.random() * a.length)];
      for (;;) {
        const d = pick([20, 50, 200, 500]), T = pick([3000, 4000, 6000, 8000, 12000]);
        const best = Math.sqrt(2 * Math.log(d) * T), budget = Math.ceil(best * (1.025 + Math.random() * 0.025) / 5) * 5;
        const pass = M.passing(d, T, budget);
        if (pass && pass[0] > E_LO * 2 && pass[1] < 0.3 && budget / best < 1.07) return { kind: 'experts', d, T, budget };
      }
    }

    function goWeek(week, extra) {
      halt();
      Object.assign(st, { week, extra, tries: [], shipped: false, out: false, last: null, learner: week.kind === 'halfspace' ? 'perceptron' : 'wm', k: K_DEFAULT, nk: 100 });
      wrun = null; prun = null;
      render();
      host.querySelector('[data-learner]').focus();
    }

    function render() { if (explore) exploreRender(); else fixRender(); stage.resize(); }

    function buttons(group, items, attr, onPick) {
      items.forEach(([v, t]) => {
        const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.dataset[attr] = v;
        b.addEventListener('click', () => onPick(v));
        $(group).append(b);
      });
    }

    if (explore) {
      ['task', 'fix-controls', 'advance', 'another', 'retry', 'win'].forEach(k => { $(k).hidden = true; });
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      const settle = () => { halt(); compute1(); st.t = run.T; render(); };
      K.ask(q, {
        question: 'Predict first. Against the punisher, Weighted-Majority with η = 0.048 had regret 12 over 2,000 rounds. You raise η to 0.5. What happens to the regret?',
        options: [['1', 'It drops to about 1'], ['12', 'It stays about 12'], ['120', 'It grows to about 120'], ['1000', 'It grows to about 1,000']],
        right: '120',
        hints: {
          1: 'A bigger η does react faster. But the punisher always charges the experts you trust most: what happens when trust moves faster toward the five it is about to charge?',
          12: 'After one charge, the charged half’s trust is multiplied by e^(−η): 0.953 at η = 0.048, but 0.61 at η = 0.5. Does the trust swing back and forth by the same amount?',
          1000: 'Weighted-Majority still spreads its bets: every round some of its trust sits on the five experts the punisher leaves alone. How far above 0.5 a round can its cost climb?',
        },
        explain: 'At η = 0.5 the punisher’s regret is 122.5, ten times the 12.0 at 0.048. Each charge now cuts the trusted half’s weight by e^(−0.5) ≈ 0.61, so trust lurches to the other half, and every other round the learner has piled onto exactly the experts about to be charged. The lab now shows that run: move the slider and switch adversaries.',
        onSolved: () => {
          st.predicted = true; compute1(); animate(0, 2000, 3); render();
          document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act1' }));
        },
        focusAfter: () => $('eta1'),
      });
      buttons('advs', ADVS, 'adv', v => { st.adv = v; st.mine = []; st.sel = new Set(); settle(); });
      buttons('learners1', L1, 'learner', v => { st.learner = v; settle(); });
      buttons('charges', Array.from({ length: 10 }, (_, i) => [i, String(i + 1)]), 'charge', v => { const i = Number(v); if (st.sel.has(i)) st.sel.delete(i); else st.sel.add(i); render(); });
      $('eta1').addEventListener('input', () => { st.ei = Number($('eta1').value); settle(); });
      $('step').addEventListener('click', () => {
        halt();
        if (st.adv === 'you') { st.mine.push([...st.sel]); compute1(); st.t = run.T; }
        else { if (st.t >= 2000) st.t = 0; st.t += 1; }
        render();
      });
      $('play').addEventListener('click', () => {
        halt();
        if (st.adv === 'you') {
          const from = st.mine.length;
          while (st.mine.length < 2000) st.mine.push([...st.sel]);
          compute1(); animate(from, 2000, 3);
        } else animate(0, 2000, 3);
        render();
      });
      $('pin').addEventListener('click', () => {
        st.pinned = { text: `${L_NAME[st.learner]}${st.learner === 'wm' ? ` at η = ${eta1()}` : ''} against ${ADV_NAME[st.adv]}`, curve: Float64Array.from(run.regret), T: run.T, final: run.regret[run.T], max: Math.max(...run.regret) };
        render();
      });
      $('reset').addEventListener('click', () => { Object.assign(st, fresh1(), { pinned: null }); settle(); $('reset').focus(); });
    } else {
      ['explore-controls', 'pin', 'jump', 'reset'].forEach(k => { $(k).hidden = true; });
      ['task', 'fix-controls'].forEach(k => { $(k).hidden = false; });
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      const w1 = D.weeks[0], w3 = D.weeks[2];
      K.ask(q, {
        question: `One prediction before the first week. Week 1 has ${w1.d} experts over ${num(w1.T)} rounds; week 3 has ${num(w3.d)} experts over ${num(w3.T)} rounds, 100 times the experts and 5 times the rounds. With the best η for each week, how many times larger is week 3’s certificate than week 1’s?`,
        options: [['4', 'About 4 times'], ['5', 'About 5 times'], ['22', 'About 22 times'], ['500', 'About 500 times']],
        right: '4',
        hints: {
          5: 'Your 5 is the growth of T alone, as if the certificate grew in proportion to T. How does T enter √(2 log(d) T), and how does d?',
          22: 'Your 22 is about √500, the growth if the certificate were proportional to √(dT). Where does d enter √(2 log(d) T)?',
          500: 'Your 500 is 100 × 5, the growth if the certificate were proportional to d·T. Is the certificate linear in T?',
        },
        explain: `At its best η the certificate is √(2 log(d) T). Five times the rounds multiply it by √5, and the experts enter only through log d: log 1,000 = 3 log 10, so they multiply it by √3. Together √15 ≈ ${D.ratio.toFixed(2)}: week 1’s ${f1(w1.best)} becomes ${f1(w3.best)} in week 3, with 100 times the experts. That logarithm is why Weighted-Majority can afford long lists of experts. Now week 1.`,
        onSolved: () => { st.predicted = true; render(); },
        focusAfter: () => host.querySelector('[data-learner]'),
      });
      $('eta2').addEventListener('input', () => { st.k = Number($('eta2').value); if (!st.shipped && !st.out) st.last = null; render(); });
      $('norm').addEventListener('input', () => { st.nk = Number($('norm').value); if (!st.shipped && !st.out) st.last = null; render(); });
      $('submit').addEventListener('click', submit);
      $('advance').addEventListener('click', () => goWeek(D.weeks[st.wi += 1], false));
      $('retry').addEventListener('click', () => goWeek(st.week, st.extra));
      $('another').addEventListener('click', () => goWeek(randomWeek(), true));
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
