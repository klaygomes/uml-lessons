/* Strip and ruler drawing adapted from the iwrzwr visual archive, Range Reduction (Inference Engines) and Delay Vernier (Calibration Desk). MIT License, Copyright (c) 2026 Kagan Yaldizkaya. */
(() => {
  const K = window.Kit, G = window.SGD, D = window.LAB_DATA, MINUS = K.MINUS;
  const root = document.documentElement;
  const size = k => parseFloat(getComputedStyle(root).getPropertyValue(k));
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ease = u => 1 - (1 - u) ** 3;
  const num = v => v.toLocaleString('en-US');
  const g4 = v => (v < 0.00005 ? 'under 0.0001' : v.toFixed(4));
  const LAM = 0.1, FSTAR = D.stars['0.1'].f, WSTAR = D.stars['0.1'].w, RUNS = D.runs, NIGHTS = D.nights;
  const ETAS = [0.01, 0.015, 0.02, 0.03, 0.05, 0.07, 0.1, 0.15, 0.2, 0.3, 0.5, 0.7, 1, 1.5, 2, 3, 5];
  const TS = [100, 120, 150, 200, 250, 300, 400, 500, 600, 800, 1000, 1200, 1500, 2000, 2500, 3000, 4000, 5000, 6000, 8000, 10000];
  const ETAS2 = [0.001, 0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1];
  const SHRINK = 'ηₜ = 1/(λt)';
  const schedName = (sched, eta) => (sched === 'shrink' ? SHRINK : `constant η = ${eta}`);
  const OFFS = Array.from({ length: 100 }, (_, k) => ((k * 37) % 19) - 9);
  const certText = (c, eps) => (Math.abs(c - eps) < 0.0001 ? c.toFixed(7) : c.toFixed(4));
  const sig3 = v => { const p = 10 ** Math.max(0, Math.floor(Math.log10(v)) - 2); return Math.round(v / p) * p; };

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

  function label(s, text, x, y, { color, align = 'center', size: sz, weight = 400, font = 'mono', min = 4, max } = {}) {
    const { ctx } = s, fam = getComputedStyle(root).getPropertyValue(font === 'mono' ? '--font-mono' : '--font-ui').trim();
    ctx.font = `${weight} ${sz}px ${fam}`;
    const w = ctx.measureText(text).width, hi = (max ?? s.w - 4);
    let left = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
    left = clamp(left, min, hi - w);
    s.pen.text(text, left, y, { align: 'left', color, size: sz, font, weight });
    return [left, left + w];
  }

  const gapX = (L, R) => g => L + (R - L) * (clamp(Math.log10(Math.max(g, 1e-9)), -4, 0) + 4) / 4;
  function gapAxis(s, L, R, y) {
    const { pen, c } = s, fig = size('--text-fig'), X = gapX(L, R);
    pen.line([[L, y], [R, y]], c.rule, 1);
    [[1e-4, '10⁻⁴'], [1e-3, '0.001'], [0.01, '0.01'], [0.1, '0.1'], [1, '1']].forEach(([v, t], k) => {
      pen.line([[X(v), y], [X(v), y + 4]], c.soft, 1);
      label(s, t, X(v), y + 17, { color: c.soft, size: fig, align: k === 0 ? 'left' : k === 4 ? 'right' : 'center' });
    });
  }

  function strip(s, gaps, X, y, collapse, { faint = false, dashed = false, color } = {}) {
    const { pen, c } = s, ink = color || c.ink, sorted = [...gaps].sort((a, b) => a - b);
    const lo = sorted[0], hi = sorted[sorted.length - 1], med = (sorted[49] + sorted[50]) / 2;
    gaps.forEach((g, k) => pen.rect(X(g) - 1.5, y + OFFS[k] * (1 - collapse) - 1.5, 3, 3, dashed ? c.input : c.soft, faint ? 0.25 : 0.85 - 0.55 * collapse));
    if (collapse <= 0) return { lo, hi, med };
    const a = faint ? 0.6 : collapse, d = dashed ? [4, 3] : [];
    pen.line([[X(lo), y - 7], [X(lo), y + 7]], ink, 1.5, d, a);
    pen.line([[X(hi), y - 7], [X(hi), y + 7]], ink, 1.5, d, a);
    pen.line([[X(lo), y], [X(hi), y]], ink, 1, d, a * 0.8);
    pen.line([[X(med), y - 10], [X(med), y + 10]], dashed ? c.input : c.accent, 2.5, d, a);
    return { lo, hi, med };
  }

  const mapCache = new Map();
  function isolines(view, levels) {
    const key = `${view.join(',')}|${levels.join(',')}`;
    if (mapCache.has(key)) return mapCache.get(key);
    const N = 72, [x0, x1, y0, y1] = view, F = new Float64Array((N + 1) * (N + 1));
    const wx = i => x0 + (x1 - x0) * i / N, wy = j => y0 + (y1 - y0) * j / N;
    for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) F[j * (N + 1) + i] = G.objective(wx(i), wy(j), LAM) - FSTAR;
    const out = levels.map(L => {
      const segs = [];
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const corner = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], v = corner.map(([a, b]) => F[b * (N + 1) + a] - L), hits = [];
        for (let e = 0; e < 4; e++) {
          const p = corner[e], q = corner[(e + 1) % 4], a = v[e], b = v[(e + 1) % 4];
          if ((a < 0) !== (b < 0)) { const u = a / (a - b); hits.push([wx(p[0] + (q[0] - p[0]) * u), wy(p[1] + (q[1] - p[1]) * u)]); }
        }
        for (let h = 0; h + 1 < hits.length; h += 2) segs.push([hits[h], hits[h + 1]]);
      }
      return segs;
    });
    mapCache.set(key, out);
    return out;
  }

  function mount(host, mode) {
    host.replaceChildren(document.getElementById('sgd-lab').content.cloneNode(true));
    const uid = `${host.id}-`, $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    const explore = mode === 'explore', canvas = $('stage');
    const st = explore
      ? { predicted: false, sched: 'shrink', ei: ETAS.indexOf(0.2), ti: TS.indexOf(4000), zoom: false, offset: 0, pinned: null, anim: null, res: null, cache: new Map() }
      : { predicted: false, ri: 0, nights: 0, tries: [], streak: 0, shipped: false, out: false, solved: false, sched: 'const', ei: ETAS2.indexOf(0.1), T: 1000, last: null, busy: false, ships: [], anim: null, won: 0 };

    const etaNow = () => ETAS[st.ei], tNow = () => TS[st.ti];

    function rowsFor(eta, T) {
      const key = `${eta}|${T}|${st.offset}`;
      if (!st.cache.has(key)) st.cache.set(key, G.batch(LAM, [Math.max(1, Math.floor(T / 2)), T], eta, FSTAR, RUNS, st.offset));
      return st.cache.get(key);
    }
    function compute() {
      const T = tNow(), half = Math.max(1, Math.floor(T / 2)), eta = etaNow();
      const cr = rowsFor(eta, T), sr = rowsFor(null, T), path = [];
      const one = G.run(LAM, [T], st.sched === 'const' ? eta : null, st.offset, path)[T];
      const key = `${eta}|${T}|${st.offset}|${st.sched}`, changed = !st.res || st.res.key !== key;
      st.res = { key, T, half, eta, sched: st.sched, c: cr[T], ch: cr[half], s: sr[T], sh: sr[half], path, wbar: one.avg };
      if (changed && !K.reduced.matches) { st.anim = { u: 0 }; loop.start(); } else if (changed) st.anim = null;
    }
    let pending = 0;
    function recompute() {
      if (pending) return;
      pending = requestAnimationFrame(() => { pending = 0; compute(); render(); });
    }

    function mapBox(s) {
      const wide = s.w >= 600, side = wide ? Math.min(300, Math.round(s.w * 0.42)) : s.w - 32;
      return { x: 16, y: 34, side, wide };
    }
    function drawMap(s) {
      const { pen, c, ctx } = s, fig = size('--text-fig'), micro = size('--text-micro'), B = mapBox(s);
      const view = st.zoom ? [WSTAR[0] - 1.5, WSTAR[0] + 1.5, WSTAR[1] - 1.5, WSTAR[1] + 1.5] : [-10, 10, -10, 10];
      const levels = st.zoom ? [0.003, 0.01, 0.03, 0.1, 0.3] : [0.03, 0.1, 0.3, 1, 3, 10];
      const px = x => B.x + (x - view[0]) / (view[1] - view[0]) * B.side, py = y => B.y + B.side - (y - view[2]) / (view[3] - view[2]) * B.side;
      label(s, B.wide ? 'The landscape of f, with one walk' : 'The landscape of f, one walk', B.x, 18, { color: c.ink, align: 'left', size: micro, font: 'ui', weight: 600 });
      ctx.save(); ctx.beginPath(); ctx.rect(B.x, B.y, B.side, B.side); ctx.clip();
      isolines(view, levels).forEach(segs => segs.forEach(([a, b]) => pen.line([[px(a[0]), py(a[1])], [px(b[0]), py(b[1])]], c.soft, 1, [], 0.45)));
      if (view[0] < 0 && view[1] > 0) pen.line([[px(0), B.y], [px(0), B.y + B.side]], c.rule, 1, [2, 3]);
      if (view[2] < 0 && view[3] > 0) pen.line([[B.x, py(0)], [B.x + B.side, py(0)]], c.rule, 1, [2, 3]);
      const r = st.res;
      if (st.pinned) {
        pen.line(st.pinned.path.slice(-300).map(([a, b]) => [px(a), py(b)]), c.input, 1, [4, 3], 0.7);
        pen.ring(px(st.pinned.wbar[0]), py(st.pinned.wbar[1]), 6, c.input, 2);
      }
      if (st.predicted && r) {
        const shown = st.anim ? Math.max(2, Math.round(r.path.length * ease(Math.min(1, st.anim.u / 0.8)))) : r.path.length;
        pen.line(r.path.slice(0, shown).map(([a, b]) => [px(a), py(b)]), c.soft, 1, [], 0.6);
      }
      ctx.restore();
      pen.line([[B.x, B.y], [B.x + B.side, B.y], [B.x + B.side, B.y + B.side], [B.x, B.y + B.side], [B.x, B.y]], c.rule, 1);
      const sx = px(WSTAR[0]), sy = py(WSTAR[1]);
      pen.line([[sx - 6, sy], [sx + 6, sy]], c.ink, 2); pen.line([[sx, sy - 6], [sx, sy + 6]], c.ink, 2);
      label(s, 'lowest point', sx + 9, sy + 16, { color: c.ink, size: fig, align: 'left', max: B.x + B.side - 2 });
      if (st.predicted && r && (!st.anim || st.anim.u >= 0.8)) {
        const ax = px(r.wbar[0]), ay = py(r.wbar[1]);
        if (ax >= B.x && ax <= B.x + B.side && ay >= B.y && ay <= B.y + B.side) {
          pen.rect(ax - 4, ay - 4, 8, 8, c.accent);
          label(s, 'w̄', ax - 8, ay - 8, { color: c.accentInk, size: fig, align: 'right', weight: 600, min: B.x + 2 });
        }
      }
      const f = v => (v < 0 ? MINUS : '') + Math.abs(v).toFixed(st.zoom ? 1 : 0);
      label(s, f(view[0]), B.x, B.y + B.side + 16, { color: c.soft, size: fig, align: 'left' });
      label(s, `w₁ → ${f(view[1])}`, B.x + B.side, B.y + B.side + 16, { color: c.soft, size: fig, align: 'right' });
      label(s, `w₂ ${f(view[3])}`, B.x + 4, B.y + 14, { color: c.soft, size: fig, align: 'left' });
      label(s, `contours: gap ${levels.join(', ')}`, B.x, B.y + B.side + 34, { color: c.soft, size: fig, align: 'left', max: B.x + B.side + (B.wide ? 0 : 12) });
      if (!st.predicted) label(s, 'locked until you predict', B.x + B.side / 2, B.y + B.side / 2 - 20, { color: c.soft, size: fig });
    }

    function drawStrips(s) {
      const { c } = s, fig = size('--text-fig'), micro = size('--text-micro'), B = mapBox(s);
      const L = B.wide ? B.x + B.side + 40 : 20, R = s.w - 20, top = B.wide ? 18 : B.y + B.side + 62, X = gapX(L, R);
      label(s, B.wide ? 'How far each run’s w̄ lands above the bottom' : 'Gap of each run’s w̄ above the bottom', L, top, { color: c.ink, align: 'left', size: micro, font: 'ui', weight: 600 });
      label(s, 'f(w̄) − f*, 100 runs, log scale', L, top + 18, { color: c.soft, align: 'left', size: fig });
      const r = st.res, collapse = st.anim ? ease(clamp((st.anim.u - 0.3) / 0.6)) : 1;
      const rows = [];
      if (st.predicted && r) {
        rows.push({ name: schedName('const', r.eta), row: r.c, on: r.sched === 'const' });
        rows.push({ name: SHRINK, row: r.s, on: r.sched === 'shrink' });
      }
      if (st.pinned) rows.push({ name: B.wide ? `pinned: ${schedName(st.pinned.sched, st.pinned.eta)}, T = ${num(st.pinned.T)}` : `pinned, T = ${num(st.pinned.T)}`, row: { gaps: st.pinned.gaps, mean: st.pinned.mean }, pin: true });
      const gap = B.wide ? 62 : 58;
      rows.forEach((o, k) => {
        const y = top + 44 + k * gap;
        label(s, `${o.name} · mean ${g4(o.row.mean)}`, L, y, { color: o.pin ? c.input : o.on ? c.ink : c.soft, align: 'left', size: fig, weight: o.on ? 600 : 400 });
        strip(s, o.row.gaps, X, y + 24, o.pin ? 1 : collapse, { dashed: o.pin, faint: !o.on && !o.pin });
      });
      if (!rows.length) label(s, 'locked until you predict', (L + R) / 2, top + 90, { color: c.soft, size: fig });
      gapAxis(s, L, R, top + 44 + 3 * gap - 6);
    }

    function stripsHeight(wide) { return 18 + 44 + 3 * (wide ? 62 : 58) + 20; }
    const heightFor = w => {
      if (!explore) return 298;
      const wide = w >= 600, side = wide ? Math.min(300, Math.round(w * 0.42)) : w - 32;
      return wide ? Math.max(34 + side + 44, stripsHeight(true)) : 34 + side + 62 + stripsHeight(false) - 18;
    };

    const roundNow = () => D.rounds[st.ri];
    const starOf = lam => D.stars[String(lam)].f;
    const eta2 = () => ETAS2[st.ei];
    const tRange = R => [100, Math.round(1.5 * R.budget)];
    const slideToT = (R, i) => { const [lo, hi] = tRange(R); return Math.round(sig3(lo * (hi / lo) ** (i / 1000))); };
    const tToSlide = (R, T) => { const [lo, hi] = tRange(R); return Math.round(clamp(Math.log(T / lo) / Math.log(hi / lo)) * 1000); };

    function drawFix(s) {
      const { pen, c } = s, fig = size('--text-fig'), micro = size('--text-micro'), R = roundNow(), wide = s.w >= 600;
      const L = 20, Rt = s.w - 20, [lo, hi] = tRange(R), X = T => L + (Rt - L) * Math.log(T / lo) / Math.log(hi / lo);
      label(s, wide ? 'Steps T, log scale: the slot and your nights' : 'Steps T, log scale', L, 18, { color: c.ink, align: 'left', size: micro, font: 'ui', weight: 600 });
      const upY = 50, lowY = 124, sx = X(R.budget);
      for (let k = 0; sx + k * 7 < Rt; k++) pen.line([[sx + k * 7, lowY - 4], [Math.min(Rt, sx + k * 7 + 10), lowY - 14]], c.soft, 1, [], 0.5);
      pen.line([[L, lowY], [Rt, lowY]], c.ink, 1);
      for (let d = 100; d <= hi; d *= 10) for (let m = 1; m <= 9; m++) {
        const T = d * m; if (T < lo || T > hi) continue;
        const major = m === 1, x = X(T);
        pen.line([[x, lowY], [x, lowY + (major ? 10 : 5)]], c.soft, 1);
        if (major || ((m === 2 || m === 5) && wide)) label(s, num(T), x, lowY + 22, { color: c.soft, size: fig });
      }
      pen.line([[sx, lowY - 30], [sx, lowY + 8]], c.ink, 3);
      s.ctx.font = `600 ${fig}px ${getComputedStyle(root).getPropertyValue('--font-mono').trim()}`;
      const slotText = `slot ${num(R.budget)}`, roomRight = sx + 6 + s.ctx.measureText(slotText).width <= s.w - 2;
      label(s, slotText, roomRight ? sx + 6 : sx - 6, lowY - 36, { color: c.ink, size: fig, weight: 600, align: roomRight ? 'left' : 'right', max: s.w - 2 });
      const open = st.shipped || st.solved;
      if (open) {
        const u = st.anim && st.anim.kind === 'ship' ? ease(clamp(st.anim.u / 0.85)) : 1, shift = (1 - u) * -140;
        const ex = X(R.tmin) + shift, glow = u >= 1;
        s.ctx.font = `600 ${fig}px ${getComputedStyle(root).getPropertyValue('--font-mono').trim()}`;
        const etext = `ε = ${R.eps} at T = ${num(R.tmin)}`, ew = s.ctx.measureText(etext).width;
        const eLeft = clamp(ex - ew / 2, 4, s.w - 2 - ew), busy = [eLeft - 8, eLeft + ew + 8];
        [1, 0.5, 0.2, 0.1, 0.05, 0.02, 0.01, 0.005, 0.002].forEach(v => {
          const T = G.tMin(R.lam, v); if (T < lo || T > hi || v === R.eps) return;
          const x = X(T) + shift; if (x < L || x > Rt) return;
          pen.line([[x, upY], [x, upY + 12]], c.soft, 1, [], u);
          if ((wide || v >= 0.01) && (!glow || x < busy[0] - 16 || x > busy[1] + 16)) label(s, String(v), x, upY - 6, { color: c.soft, size: fig });
        });
        pen.line([[L, upY + 12], [Rt, upY + 12]], c.soft, 1, [], 0.5 * u);
        pen.line([[ex, upY - 2], [ex, upY + 12]], glow ? c.ok : c.ink, 2.5, [], u);
        if (glow) {
          pen.line([[ex, upY + 12], [ex, lowY]], c.ok, 1.5, [3, 3]);
          pen.dot(ex, lowY, 4, c.ok);
          label(s, etext, ex, upY - 6, { color: c.ok, size: fig, weight: 600, max: s.w - 2 });
        }
        label(s, 'certificate', L, upY + 28, { color: c.soft, size: fig, align: 'left' });
      } else label(s, 'the certificate’s own scale opens once the job ships', (L + Rt) / 2, upY + 8, { color: c.soft, size: fig });
      st.tries.forEach((p, k) => {
        const x = X(p.T), y = lowY - 12, latest = k === st.tries.length - 1;
        if (p.outcome === 'ship') { pen.dot(x, y, 5, c.ok); pen.tick(x + 12, y - 8, c.ok); }
        else pen.rect(x - 4, y - 4, 8, 8, c.accent, latest ? 1 : 0.6);
        if (latest && p.outcome !== 'ship') label(s, p.cert === null ? 'no certificate' : certText(p.cert, R.eps), x, y - 12, { color: c.accentInk, size: fig });
      });
      if (st.predicted) {
        const T = Number($('t2').value);
        if (Number.isFinite(T) && T >= lo && T <= hi) {
          const x = X(T);
          pen.line([[x, lowY - 26], [x, lowY + 12]], c.input, 2);
          if (!open) label(s, `T = ${num(T)}`, x, lowY + 38, { color: c.input, size: fig, weight: 600, max: sx - 4 });
        }
      } else label(s, 'locked until you predict', (L + Rt) / 2, lowY - 40, { color: c.soft, size: fig });

      const top = 184, Xg = gapX(L, Rt), p = st.last && st.last.gaps ? st.last : null;
      label(s, wide ? 'Measured gap f(w̄) − f* on the six-message stand-in, 100 runs, log scale' : 'Measured gap, 100 runs, log scale', L, top, { color: c.ink, align: 'left', size: micro, font: 'ui', weight: 600 });
      const y = top + 42;
      const tx = Xg(R.eps);
      pen.line([[tx, top + 18], [tx, y + 18]], c.ink, 1.5, [5, 3]);
      if (p) {
        const collapse = st.anim ? ease(clamp((st.anim.u - 0.3) / 0.6)) : 1;
        strip(s, p.gaps, Xg, y, collapse);
        if (p.cert !== null) {
          const cx = Xg(p.cert), left = p.cert < R.eps;
          pen.line([[cx, top + 18], [cx, y + 18]], c.ink, 1.5);
          label(s, `certificate ${certText(p.cert, R.eps)}`, cx + (left ? -5 : 5), top + 28, { color: c.ink, size: fig, align: left ? 'right' : 'left' });
          label(s, `ε ${R.eps}`, tx + (left ? 5 : -5), top + 28, { color: c.ink, size: fig, align: left ? 'left' : 'right' });
        } else label(s, `ε ${R.eps}`, tx + 5, top + 28, { color: c.ink, size: fig, align: 'left' });
      } else {
        label(s, `ε ${R.eps}`, tx + 5, top + 28, { color: c.ink, size: fig, align: 'left' });
        label(s, 'press Train and submit to measure', Xg(0.001), y + 4, { color: c.soft, size: fig });
      }
      gapAxis(s, L, Rt, y + 26);
    }

    const stage = K.stage(canvas, s => (explore ? (drawMap(s), drawStrips(s)) : drawFix(s)), { height: heightFor });
    const loop = K.loop(host, dt => {
      if (!st.anim) { loop.stop(); return; }
      st.anim.u = Math.min(1, st.anim.u + dt / 1.6);
      stage.redraw();
      if (st.anim.u >= 1) { st.anim = null; loop.stop(); stage.redraw(); }
    });

    function exploreWhy() {
      if (!st.predicted) return 'Answer the question above to open the lab. Until then nothing runs.';
      const r = st.res;
      if (!r) return '';
      const parts = [], ratio = (a, b) => (a / b).toFixed(1);
      if (r.sched === 'const') {
        if (r.ch.mean / r.c.mean > 1.15) parts.push(`From ${num(r.half)} to ${num(r.T)} steps the constant step’s mean gap fell from ${g4(r.ch.mean)} to ${g4(r.c.mean)}: it is still sliding toward the bottom.${r.eta <= 0.05 ? ' A small η is slow.' : ''}`);
        else parts.push(`From ${num(r.half)} to ${num(r.T)} steps the constant step’s mean gap went from ${g4(r.ch.mean)} to ${g4(r.c.mean)}: it has stalled. A constant step keeps bouncing around the bottom by about η times a step vector, so its average stops improving at a floor that grows with η.`);
        if (st.ei === ETAS.length - 1) parts.push('This is the largest step on the slider: each step jumps across the bowl.');
        if (st.ei === 0) parts.push('This is the smallest step on the slider: the walk creeps, and the early iterates near 0 weigh on the average for a long time.');
      } else {
        parts.push(`The shrinking schedule’s mean gap fell from ${g4(r.sh.mean)} at ${num(r.half)} steps to ${g4(r.s.mean)} at ${num(r.T)}, ${ratio(r.sh.mean, r.s.mean)} times smaller for twice the steps. Its steps shrink like 1/(λt), so the bounce shrinks with them.`);
      }
      if (r.s.mean < r.c.mean) parts.push(`At ${num(r.T)} steps the 1/(λt) average lands ${ratio(r.c.mean, r.s.mean)} times closer than constant η = ${r.eta}.`);
      else parts.push(`At ${num(r.T)} steps constant η = ${r.eta} is ahead, ${ratio(r.s.mean, r.c.mean)} times closer than 1/(λt): its first steps are long, and the walk has not paid them off yet. Push T up.`);
      if (st.ti === 0) parts.push('100 steps is the start of the slider: both walks are still young.');
      if (st.ti === TS.length - 1) parts.push('10,000 steps is the end of the slider.');
      return parts.join(' ');
    }

    function exploreRender() {
      const on = st.predicted, r = st.res;
      host.querySelectorAll('[data-sched]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.sched === st.sched)); b.disabled = !on; });
      $('eta').disabled = !on; $('eta').value = String(st.ei); $('eta-out').textContent = String(etaNow());
      $('steps').disabled = !on; $('steps').value = String(st.ti); $('steps-out').textContent = num(tNow());
      ['pin', 'reset', 'zoom'].forEach(k => { $(k).disabled = !on; });
      $('zoom').setAttribute('aria-pressed', String(st.zoom));
      $('key-pin').hidden = !st.pinned;
      const lines = [];
      if (on && r) {
        const line = (name, q) => div([`${name}: mean gap ${g4(q.mean)} · worst ${g4(q.worst)} · last iterate ${g4(q.lastMean)} · longest step ${q.longest.toFixed(3)}`]);
        lines.push(div([`T = ${num(r.T)} steps · λ = 0.1 · ${RUNS} runs${st.offset ? ` (fresh batch ${st.offset / RUNS + 1})` : ''}`]));
        lines.push(line(SHRINK, r.s));
        lines.push(line(schedName('const', r.eta), r.c));
      } else lines.push(div(['locked until you predict']));
      $('result').replaceChildren(...lines);
      $('why').textContent = exploreWhy();
      $('compare').hidden = !st.pinned;
      if (st.pinned && r) {
        const p = st.pinned, now = r.sched === 'const' ? r.c : r.s, same = p.sched === r.sched && p.T === r.T && (p.sched === 'shrink' || p.eta === r.eta);
        const q = p.mean / now.mean;
        $('compare').textContent = `Pinned: ${schedName(p.sched, p.eta)}, T = ${num(p.T)}, mean gap ${g4(p.mean)}. Now: ${schedName(r.sched, r.eta)}, T = ${num(r.T)}, mean gap ${g4(now.mean)}.${same ? ' Same setting as the pin.' : q >= 1 ? ` The pinned mean is ${q.toFixed(1)} times this one.` : ` This mean is ${(1 / q).toFixed(1)} times the pinned one.`}`;
      }
      canvas.setAttribute('aria-label', on && r ? `T = ${r.T}. Shrinking schedule: mean gap ${g4(r.s.mean)}. Constant η = ${r.eta}: mean gap ${g4(r.c.mean)}. The map shows one ${r.sched === 'const' ? 'constant-step' : 'shrinking-step'} walk on the landscape of f.` : 'The schedule lab, waiting for your prediction.');
    }

    function outcomeText(p, R) {
      if (p.kind === 'bad') return 'Type a whole number of steps, at least 100.';
      if (p.kind === 'over') return `${num(p.T)} steps do not fit the slot: it holds ${num(R.budget)}. No night was spent.`;
      if (p.outcome === 'const') return `No certificate: this lesson’s fast rate needs ${SHRINK}, the schedule matched to the objective’s curvature, and that schedule is also what bounds the step vectors by 2ρ. The measured mean gap, ${g4(p.mean)}, is not a certificate: it is one stand-in world and 100 runs.`;
      if (p.outcome === 'short') return `At ${num(p.T)} steps the certificate is ${certText(p.cert, R.eps)}, above the tolerance ${R.eps}.`;
      if (p.outcome === 'slack') return `At ${num(p.T)} steps the certificate is ${certText(p.cert, R.eps)}, under the tolerance ${R.eps} with room to spare, and the scheduler refuses a claim more than 5% above the fewest steps that certify.`;
      return `Certified ${certText(p.cert, R.eps)} ≤ ${R.eps} with ${num(p.T)} of the slot’s ${num(R.budget)} steps; measured mean gap ${g4(p.mean)}. The fewest steps that certify: ${num(R.tmin)}.`;
    }

    function train() {
      if (!st.predicted || st.shipped || st.out || st.busy) return;
      const R = roundNow(), raw = $('t2').value.trim(), T = Number(raw);
      if (!/^\d+$/.test(raw) || T < 100) { st.last = { kind: 'bad' }; render(); return; }
      if (T > R.budget) { st.last = { kind: 'over', T }; render(); return; }
      st.busy = true; render();
      setTimeout(() => {
        const eta = st.sched === 'const' ? eta2() : null, row = G.batch(R.lam, [T], eta, starOf(R.lam), RUNS)[T];
        const cert = eta ? null : G.certificate(R.lam, T);
        const outcome = eta ? 'const' : cert > R.eps ? 'short' : T > R.top ? 'slack' : 'ship';
        const p = { T, eta, cert, outcome, mean: row.mean, worst: row.worst, gaps: row.gaps };
        st.nights += 1; st.tries.push(p); st.last = p; st.busy = false;
        if (outcome === 'ship') {
          st.shipped = true; st.streak += 1; st.ships.push({ name: R.name, T, budget: R.budget, cert, eps: R.eps });
          if (st.streak >= 3) { st.solved = true; st.won += 1; }
        } else if (st.nights >= NIGHTS) { st.out = true; st.streak = 0; st.ships = []; }
        if (!K.reduced.matches) { st.anim = { u: 0, kind: outcome === 'ship' ? 'ship' : 'try' }; loop.start(); }
        render();
        if (st.solved) document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' }));
        (st.shipped ? (st.solved ? $('another') : $('advance')) : st.out ? $('another') : $('train')).focus();
      }, 30);
    }

    let counting = 0;
    function countDown(el, from, to, id) {
      if (el.dataset.run === String(id)) return;
      el.dataset.run = String(id);
      cancelAnimationFrame(counting);
      if (K.reduced.matches) { el.textContent = num(to); return; }
      const t0 = performance.now(), span = 1400;
      const step = now => {
        const u = Math.min(1, (now - t0) / span);
        el.textContent = num(Math.round(from + (to - from) * ease(u)));
        if (u < 1) counting = requestAnimationFrame(step);
      };
      counting = requestAnimationFrame(step);
    }

    function fixRender() {
      const on = st.predicted, R = roundNow(), done = st.shipped || st.out, nextR = D.rounds[(st.ri + 1) % D.rounds.length];
      $('task-text').textContent = `The auditor signs a filter only if this lesson certifies it: a schedule the strongly convex theorem covers, T within the nightly slot, and a certified gap at most the tolerance. Other jobs share the slot, so the scheduler refuses a claim more than 5% above the fewest steps that certify. Each job gets ${NIGHTS} nights. Ship three jobs in a row.`;
      $('streak').textContent = `${R.name}’s job · λ = ${R.lam} · ρ = 1 · tolerance ε = ${R.eps} · slot ${num(R.budget)} steps · night ${Math.min(st.nights + (done ? 0 : 1), NIGHTS)} of ${NIGHTS} · shipped in a row: ${st.streak} of 3`;
      host.querySelectorAll('[data-sched]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.sched === st.sched)); b.disabled = !on || done || st.busy; });
      $('eta2-box').hidden = st.sched !== 'const';
      $('eta2').disabled = !on || done || st.busy; $('eta2').value = String(st.ei); $('eta2-out').textContent = String(eta2());
      $('t2').disabled = !on || done || st.busy; $('t2-slide').disabled = !on || done || st.busy;
      $('t2').max = String(tRange(R)[1]);
      $('train').disabled = !on || done || st.busy;
      $('train').textContent = st.busy ? 'Training 100 runs…' : 'Train and submit';
      $('advance').hidden = !(st.shipped && !st.solved);
      $('advance').textContent = `Next night: ${nextR.name}’s job`;
      $('another').hidden = !(st.out || st.solved);
      const lines = [], p = st.last;
      if (!on) lines.push(div(['locked until you predict']));
      else if (!p || !p.gaps) { const t = Number($('t2').value); lines.push(div([`${schedName(st.sched, eta2())} · T = ${t > 0 ? num(t) : '?'}: not trained yet`])); }
      else {
        lines.push(div([`${schedName(p.eta ? 'const' : 'shrink', p.eta)} · T = ${num(p.T)} · λ = ${R.lam}`]));
        if (p.cert === null) lines.push(div([['span', 'certificate: none for a constant step', 'changed']]));
        else lines.push(div(['certificate 2ρ²(1 + log T)/(λT) = ', ['span', certText(p.cert, R.eps), p.outcome === 'ship' ? 'k-pass' : p.outcome === 'short' ? 'changed' : ''], ` · tolerance ${R.eps}`]));
        lines.push(div([`measured on the stand-in: mean gap ${g4(p.mean)} · worst ${g4(p.worst)}`]));
      }
      $('result').replaceChildren(...lines);
      let why;
      if (!on) why = 'Answer the question above to open the controls.';
      else if (!p) why = `Pick a schedule and the number of steps T to claim, then press Train and submit. Each press that fits the slot uses one night; this job has ${NIGHTS}.`;
      else {
        why = outcomeText(p, R);
        if (p.gaps) {
          if (st.solved) why += ' Three jobs shipped in a row.';
          else if (st.shipped) why += ` Shipped in a row: ${st.streak} of 3.`;
          else if (st.out) why += ` That was night ${NIGHTS} of ${NIGHTS}: the job goes back to the six-hour solver, and the streak starts again.`;
          else why += ` Night ${st.nights} of ${NIGHTS}.`;
        }
      }
      $('why').textContent = why;
      $('win').hidden = !st.solved;
      if (st.solved) {
        rich($('win-rounds'), st.ships.slice(-3).flatMap((q, k) => [`${k ? ' ' : ''}${q.name}: `, ['b', num(q.T)], ` of ${num(q.budget)} steps, certificate `, ['b', certText(q.cert, q.eps)], ` ≤ ${q.eps}.`]));
        countDown($('win-now'), 18, 0, String(st.won));
        $('win-story').textContent = 'Each retrain reads one audited message per step, and no step count above mentions the two million messages on file. The auditor reads λ, T, the tolerance and the certificate, and signs the filter before the night is out.';
      }
      canvas.setAttribute('aria-label', `${R.name}’s job, slot ${R.budget} steps. ${st.tries.length} nights used.${p && p.gaps ? ` Last: T = ${p.T}, ${p.cert === null ? 'no certificate' : `certificate ${certText(p.cert, R.eps)}`}, measured mean gap ${g4(p.mean)}.` : ''}${st.shipped ? ` The certificate reaches ε = ${R.eps} at T = ${R.tmin}.` : ''}`);
    }

    function render() { if (explore) exploreRender(); else fixRender(); stage.resize(); }

    host.querySelectorAll('[data-sched]').forEach(b => b.addEventListener('click', () => {
      if (st.sched === b.dataset.sched) return;
      st.sched = b.dataset.sched;
      if (explore) { compute(); render(); } else { st.last = st.last && st.last.gaps ? st.last : null; render(); }
    }));

    if (explore) {
      $('key-fix').hidden = true;
      ['task', 'fix-controls', 'advance', 'another', 'win'].forEach(k => { $(k).hidden = true; });
      $('eta').max = String(ETAS.length - 1); $('steps').max = String(TS.length - 1);
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      const ref = D.act1, slow = ref.const['0.2']['4000'].mean, fast = ref.shrink['4000'].mean;
      K.ask(q, {
        question: `Predict first. With λ = 0.1 and T = 4,000 steps for both, which average ends closer to the bottom over 100 runs: a constant η = 0.2, or the shrinking ${SHRINK}?`,
        options: [['const', 'The constant η = 0.2, clearly'], ['same', 'About the same'], ['shrink', `${SHRINK}, several times closer`], ['neither', 'Neither gets within 0.1 of the bottom']],
        right: 'shrink',
        hints: {
          const: 'A constant step never shrinks. Near the bottom each step still moves 0.2 times a step vector about 1 long, so the walk keeps bouncing across the bottom. What does that do to its average?',
          same: 'By step 4,000 the shrinking schedule steps 1/(0.1 · 4,000) = 0.0025 times the step vector, eighty times shorter than η = 0.2. Do the two walks bounce by the same amount?',
          neither: 'Even the guess (1, −1) sits only 0.7833 − 0.7466 ≈ 0.037 above the bottom, and both walks spend thousands of steps near the bottom.',
        },
        explain: `Over 100 runs the ${SHRINK} average lands ${g4(fast)} above the bottom on average, against ${g4(slow)} for η = 0.2: about ${Math.round(slow / fast)} times closer. The constant step keeps bouncing at a floor set by η; the shrinking schedule shrinks the bounce as it goes. Now move T and η, and watch which strip keeps sliding left.`,
        onSolved: () => { st.predicted = true; compute(); render(); },
        focusAfter: () => $('steps'),
      });
      $('eta').addEventListener('input', () => { st.ei = Number($('eta').value); $('eta-out').textContent = String(etaNow()); recompute(); });
      $('steps').addEventListener('input', () => { st.ti = Number($('steps').value); $('steps-out').textContent = num(tNow()); recompute(); });
      $('zoom').addEventListener('click', () => { st.zoom = !st.zoom; render(); });
      $('pin').addEventListener('click', () => {
        const r = st.res; if (!r) return;
        const row = r.sched === 'const' ? r.c : r.s;
        st.pinned = { sched: r.sched, eta: r.eta, T: r.T, path: r.path, wbar: r.wbar, gaps: row.gaps, mean: row.mean }; render();
      });
      $('reset').addEventListener('click', () => {
        Object.assign(st, { offset: st.offset + RUNS, sched: 'shrink', ei: ETAS.indexOf(0.2), ti: TS.indexOf(4000), zoom: false, pinned: null, res: null, anim: null });
        st.cache.clear(); loop.stop(); compute(); render(); $('reset').focus();
      });
    } else {
      $('key-ex').hidden = true; $('key-fix').hidden = false;
      ['explore-controls', 'pin', 'jump', 'reset', 'zoom'].forEach(k => { $(k).hidden = true; });
      ['task', 'fix-controls'].forEach(k => { $(k).hidden = false; });
      $('eta2').max = String(ETAS2.length - 1);
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      const P = D.predict, c = P.certs;
      K.ask(q, {
        question: `One prediction before the first job. With λ = ${P.lam}, ρ = 1 and a tolerance of ${P.eps}, at least how many steps does the certificate 2ρ²(1 + log T)/(λT) need?`,
        options: [['2000', 'about 2,000'], ['3700', 'about 3,700'], ['6000', 'about 6,000'], ['10000', 'about 10,000']],
        right: '3700',
        hints: {
          2000: `At 2,000 steps the certificate is 2(1 + log 2,000)/(0.1 · 2,000) = ${c['2000'].toFixed(4)}, still above ${P.eps}.`,
          6000: `6,000 steps certify ${c['6000'].toFixed(4)}, comfortably under ${P.eps}. The question asks for the fewest.`,
          10000: `10,000 is lesson 14a’s count B²ρ²/ε² with B = 5, a different guarantee. The strongly convex certificate at 10,000 steps is ${c['10000'].toFixed(4)}, far under ${P.eps}.`,
        },
        explain: `The certificate first reaches ${P.eps} at ${num(P.tmin)} steps (${c[String(P.tmin)].toFixed(7)} there). Lesson 14a’s count for the same tolerance, with B = 5, is 10,000, and it grows four times when the tolerance halves; this one grows about twice. Now the week’s jobs: each has its own λ, tolerance and slot.`,
        onSolved: () => { st.predicted = true; render(); },
        focusAfter: () => host.querySelector('[data-sched="const"]'),
      });
      $('eta2').addEventListener('input', () => { st.ei = Number($('eta2').value); render(); });
      $('t2').addEventListener('input', () => { const T = Number($('t2').value); if (T > 0) $('t2-slide').value = String(tToSlide(roundNow(), T)); render(); });
      $('t2-slide').addEventListener('input', () => { $('t2').value = String(slideToT(roundNow(), Number($('t2-slide').value))); render(); });
      $('t2').addEventListener('keydown', e => { if (e.key === 'Enter') train(); });
      $('t2-slide').value = String(tToSlide(roundNow(), st.T));
      $('train').addEventListener('click', train);
      const next = () => {
        Object.assign(st, { ri: (st.ri + 1) % D.rounds.length, nights: 0, tries: [], shipped: false, out: false, last: null, anim: null });
        if (st.solved) { st.solved = false; st.streak = 0; st.ships = []; }
        $('t2-slide').value = String(tToSlide(roundNow(), Number($('t2').value) || 100));
        render(); $('t2').focus();
      };
      $('advance').addEventListener('click', next);
      $('another').addEventListener('click', next);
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
