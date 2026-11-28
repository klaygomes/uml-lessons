/* Pursuit and escrow drawing adapted from the iwrzwr visual archive, Pursuit Orbit (Calibration Desk) and Error Escrow (Procedural Marks). MIT License, Copyright (c) 2026 Kagan Yaldizkaya. */
(() => {
  const K = window.Kit, MINUS = K.MINUS, DATA = window.LAB_DATA;
  const root = document.documentElement;
  const size = k => parseFloat(getComputedStyle(root).getPropertyValue(k));
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ease = u => 1 - (1 - u) ** 3;
  const num = v => v.toLocaleString('en-US');
  const f4 = v => K.fmt(v, 4);
  const S = [[0.8, 0.2, 1], [0.6, 0.6, 1], [0.9, 0.4, 1], [0.1, 0.9, -1], [0.4, 0.8, -1], [0.7, 0.3, -1]];
  const ETAS = [0.01, 0.02, 0.05, 0.1, 0.25, 0.5, 1, 2, 5, 10, 20, 50, 100, 200];
  const STEPS = [10, 25, 50, 100, 250, 400, 1000, 2500];
  const START_ETA = 0.5, START_T = 100, TRIES = 3, STREAK = 3;
  const LOG2 = Math.log(2), F_STAR = DATA.fStar, W_STAR = DATA.wStar, NORM_STAR = Math.hypot(...W_STAR);

  const softplus = m => Math.log(1 + Math.exp(m));
  const f = (a, b) => S.reduce((s, [x0, x1, y]) => s + softplus(-y * (a * x0 + b * x1)), 0) / 6;
  const grad = (a, b) => {
    let g0 = 0, g1 = 0;
    S.forEach(([x0, x1, y]) => { const q = -y / (1 + Math.exp(y * (a * x0 + b * x1))); g0 += q * x0; g1 += q * x1; });
    return [g0 / 6, g1 / 6];
  };
  function walkOf(eta, T) {
    const stored = DATA.walks[String(eta)], walk = stored ? stored.slice(0, T + 1) : [[0, 0]];
    let s0 = 0, s1 = 0;
    for (let t = 0; t < T; t++) {
      const [a, b] = walk[t];
      s0 += a; s1 += b;
      if (!stored) { const [g0, g1] = grad(a, b); walk.push([a - eta * g0, b - eta * g1]); }
    }
    const avg = [s0 / T, s1 / T], end = walk[T];
    let turns = 0;
    for (let t = 1; t < T; t++) {
      const d0 = [walk[t][0] - walk[t - 1][0], walk[t][1] - walk[t - 1][1]], d1 = [walk[t + 1][0] - walk[t][0], walk[t + 1][1] - walk[t][1]];
      if (d0[0] * d1[0] + d0[1] * d1[1] < 0) turns += 1;
    }
    return { eta, T, walk, avg, end, fAvg: f(...avg), fEnd: f(...end), gap: f(...avg) - F_STAR, gapEnd: f(...end) - F_STAR, turns, travelled: Math.hypot(...end) };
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
  const hinge = (a, b) => S.reduce((s, [x0, x1, y]) => s + Math.max(0, 1 - y * (a * x0 + b * x1)), 0) / 6;
  function sgdRun(T, eta, seed) {
    const r = rng32(seed);
    let w0 = 0, w1 = 0, s0 = 0, s1 = 0;
    for (let t = 0; t < T; t++) {
      s0 += w0; s1 += w1;
      const [x0, x1, y] = S[Math.min(5, Math.floor(r() * 6))];
      if (y * (w0 * x0 + w1 * x1) < 1) { w0 += eta * y * x0; w1 += eta * y * x1; }
    }
    return hinge(s0 / T, s1 / T) - DATA.lStar;
  }
  function measure(T, eta, ci) {
    const ex = Array.from({ length: DATA.runs }, (_, k) => sgdRun(T, eta, (ci + 1) * 7919 + k));
    return { mean: ex.reduce((a, b) => a + b, 0) / ex.length, worst: Math.max(...ex) };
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
  function label(s, text, x, y, { color, align = 'center', size: sz, weight = 400, font = 'mono', min = 4, max } = {}) {
    const { ctx } = s, fam = getComputedStyle(root).getPropertyValue(font === 'mono' ? '--font-mono' : '--font-ui').trim();
    ctx.font = `${weight} ${sz}px ${fam}`;
    const w = ctx.measureText(text).width, hi = (max ?? s.w - 4);
    let left = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
    left = clamp(left, min, hi - w);
    s.pen.text(text, left, y, { align: 'left', color, size: sz, font, weight });
    return { left, w };
  }
  const etaText = v => String(v);
  const pt = p => `(${K.fmt(p[0], 2)}, ${K.fmt(p[1], 2)})`;

  function niceStep(span) {
    const raw = span / 5, e = 10 ** Math.floor(Math.log10(raw)), m = raw / e;
    return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * e;
  }
  const LEVELS = [0.005, 0.02, 0.05, 0.1, 0.2, 0.4, 0.8, 1.6, 3.2, 6.4, 12.8, 25.6, 51.2, 102.4];
  function contours(view, nx, ny) {
    const { x0, x1, y0, y1 } = view, vals = [];
    for (let j = 0; j <= ny; j++) { const row = []; for (let i = 0; i <= nx; i++) row.push(f(x0 + (x1 - x0) * i / nx, y0 + (y1 - y0) * j / ny) - F_STAR); vals.push(row); }
    const segs = [];
    LEVELS.forEach(L => {
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const c = [vals[j][i], vals[j][i + 1], vals[j + 1][i + 1], vals[j + 1][i]];
        const P = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], cut = [];
        for (let e = 0; e < 4; e++) {
          const a = c[e], b = c[(e + 1) % 4];
          if ((a < L) !== (b < L)) { const u = (L - a) / (b - a), p = P[e], q = P[(e + 1) % 4]; cut.push([p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]); }
        }
        const toW = ([gi, gj]) => [x0 + (x1 - x0) * gi / nx, y0 + (y1 - y0) * gj / ny];
        if (cut.length === 2) segs.push([toW(cut[0]), toW(cut[1])]);
        else if (cut.length === 4) { segs.push([toW(cut[0]), toW(cut[1])]); segs.push([toW(cut[2]), toW(cut[3])]); }
      }
    });
    return segs;
  }

  function mount(host, mode) {
    host.replaceChildren(document.getElementById('gd-lab').content.cloneNode(true));
    const uid = `${host.id}-`, $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    const explore = mode === 'explore', canvas = $('stage');
    const st = explore
      ? { predicted: false, ei: ETAS.indexOf(START_ETA), ti: STEPS.indexOf(START_T), run: null, pinned: null, anim: null, cache: null }
      : { predicted: false, ci: 0, tries: 0, attempts: [], streak: 0, shipped: [], last: null, out: false, solved: false, waveDone: false, anim: null };

    function rerun(animate) {
      st.run = walkOf(ETAS[st.ei], STEPS[st.ti]);
      if (animate && !K.reduced.matches && st.predicted) { st.anim = { u: 0 }; loop.start(); } else st.anim = null;
    }

    function viewFor(s, box) {
      let x0 = -1, x1 = 5, y0 = -5, y1 = 1;
      const grow = p => { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); };
      if (st.predicted && st.run) { st.run.walk.forEach(grow); grow(st.run.avg); }
      if (st.pinned) { st.pinned.walk.forEach(grow); grow(st.pinned.avg); }
      const padX = (x1 - x0) * 0.06, padY = (y1 - y0) * 0.06;
      x0 -= padX; x1 += padX; y0 -= padY; y1 += padY;
      const k = Math.min(box.w / (x1 - x0), box.h / (y1 - y0)), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
      const hx = box.w / k / 2, hy = box.h / k / 2;
      return { x0: cx - hx, x1: cx + hx, y0: cy - hy, y1: cy + hy, k, zoom: Math.max((x1 - x0) / 6.72, (y1 - y0) / 6.72) };
    }

    function star(ctx, x, y, r, color) {
      ctx.fillStyle = color; ctx.beginPath();
      for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; ctx[i ? 'lineTo' : 'moveTo'](x + rr * Math.cos(a), y + rr * Math.sin(a)); }
      ctx.closePath(); ctx.fill();
    }

    function drawPlane(s) {
      const { pen, c, ctx, w, h } = s, fig = size('--text-fig'), micro = size('--text-micro');
      const box = { x: 52, y: 26, w: w - 52 - 14, h: h - 26 - 40 };
      const V = viewFor(s, box);
      const X = a => box.x + (a - V.x0) * V.k, Y = b => box.y + box.h - (b - V.y0) * V.k;
      const key = `${w}|${h}|${V.x0.toFixed(4)}|${V.y0.toFixed(4)}|${V.k.toFixed(4)}`;
      if (!st.cache || st.cache.key !== key) st.cache = { key, segs: contours(V, Math.max(24, Math.round(box.w / 9)), Math.max(16, Math.round(box.h / 9))) };
      ctx.save(); ctx.beginPath(); ctx.rect(box.x, box.y, box.w, box.h); ctx.clip();
      st.cache.segs.forEach(([p, q]) => pen.line([[X(p[0]), Y(p[1])], [X(q[0]), Y(q[1])]], c.soft, 1, [], 0.32));
      if (V.x0 < 0 && V.x1 > 0) pen.line([[X(0), box.y], [X(0), box.y + box.h]], c.rule, 1);
      if (V.y0 < 0 && V.y1 > 0) pen.line([[box.x, Y(0)], [box.x + box.w, Y(0)]], c.rule, 1);
      ctx.restore();
      pen.line([[box.x, box.y], [box.x, box.y + box.h], [box.x + box.w, box.y + box.h]], c.rule, 1);
      const sx = niceStep(V.x1 - V.x0), sy = niceStep(V.y1 - V.y0);
      for (let a = Math.ceil(V.x0 / sx) * sx; a <= V.x1 + 1e-9; a += sx) {
        const x = X(a); if (x < box.x + 8 || x > box.x + box.w - 8) continue;
        pen.line([[x, box.y + box.h], [x, box.y + box.h + 4]], c.soft, 1);
        label(s, K.fmt(Math.abs(a) < 1e-9 ? 0 : a, sx < 1 ? 1 : 0), x, box.y + box.h + 18, { color: c.soft, size: fig });
      }
      for (let b = Math.ceil(V.y0 / sy) * sy; b <= V.y1 + 1e-9; b += sy) {
        const y = Y(b); if (y < box.y + 8 || y > box.y + box.h - 4) continue;
        pen.line([[box.x - 4, y], [box.x, y]], c.soft, 1);
        label(s, K.fmt(Math.abs(b) < 1e-9 ? 0 : b, sy < 1 ? 1 : 0), box.x - 8, y + 4, { color: c.soft, size: fig, align: 'right', min: 2 });
      }
      label(s, 'w₁', box.x + box.w, box.y + box.h + 34, { color: c.soft, size: fig, align: 'right' });
      label(s, 'w₂', 6, box.y - 8, { color: c.soft, size: fig, align: 'left' });
      label(s, V.zoom > 1.05 ? `zoomed out ${Math.round(V.zoom)}× to hold the walk` : 'weight plane, contour lines of f', box.x + box.w, 16, { color: c.soft, size: micro, font: 'ui', align: 'right' });

      star(ctx, X(W_STAR[0]), Y(W_STAR[1]), 8, c.ink);
      label(s, 'w*', X(W_STAR[0]) + 12, Y(W_STAR[1]) + 4, { color: c.ink, size: fig, align: 'left' });

      if (st.pinned) {
        const p = st.pinned;
        pen.line(p.walk.map(q => [X(q[0]), Y(q[1])]), c.input, 1.5, [5, 4], 0.9);
        ctx.setLineDash([3, 3]); pen.ring(X(p.avg[0]), Y(p.avg[1]), 7, c.input, 2); ctx.setLineDash([]);
      }
      if (!st.predicted || !st.run) {
        label(s, 'locked until you predict', box.x + box.w / 2, box.y + 22, { color: c.soft, size: fig });
        return;
      }
      const r = st.run, u = st.anim ? ease(st.anim.u) : 1, n = Math.max(1, Math.round(r.T * u));
      const pts = r.walk.slice(0, n + 1).map(q => [X(q[0]), Y(q[1])]);
      const trail = Math.max(1, Math.min(12, Math.round(r.T / 10)));
      const cut = Math.max(0, pts.length - 1 - trail);
      pen.line(pts.slice(0, cut + 1), c.soft, 1, [], 0.55);
      pen.line(pts.slice(cut), c.ink, 1.5, [], 0.95);
      if (r.T <= 100) pts.forEach(([x, y], i) => pen.rect(x - 1.5, y - 1.5, 3, 3, i >= cut ? c.ink : c.soft, i >= cut ? 1 : 0.6));
      const head = pts[pts.length - 1];
      pen.rect(head[0] - 3.5, head[1] - 3.5, 7, 7, c.ink);
      if (u >= 1) {
        const ax = X(r.avg[0]), ay = Y(r.avg[1]);
        pen.ring(ax, ay, 7, c.accent, 2.5);
        const left = ax > box.x + box.w * 0.7;
        label(s, `w̄, gap ${f4(r.gap)}`, ax + (left ? -12 : 12), ay - 10, { color: c.accentInk, size: fig, weight: 600, align: left ? 'right' : 'left' });
      }
    }

    const caseNow = () => DATA.cases[st.ci];
    const cert = (B, eta, T) => ({ timid: B * B / (2 * eta * T), noise: eta / 2, get sum() { return this.timid + this.noise; } });
    const topT = C => Math.floor(DATA.margin * C.tmin);

    function drawEscrow(s) {
      const { pen, c, w, h } = s, fig = size('--text-fig'), micro = size('--text-micro'), C = caseNow();
      const wide = w >= 600, L = wide ? 64 : 52, R = w - 16, top = 30, base = h - 132;
      const ymax = 2 * C.eps, Y = v => base - (base - top) * Math.min(v, ymax) / ymax;
      label(s, wide ? `${C.name}: certified gap of each proposal` : 'certified gap of each proposal', 8, 16, { color: c.ink, size: micro, font: 'ui', weight: 600, align: 'left' });
      pen.line([[L, top], [L, base], [R, base]], c.rule, 1);
      [0, C.eps, ymax].forEach(v => { pen.line([[L - 4, Y(v)], [L, Y(v)]], c.soft, 1); label(s, String(+v.toFixed(3)), L - 8, Y(v) + 4, { color: c.soft, size: fig, align: 'right', min: 2 }); });
      pen.line([[L, Y(C.eps)], [R, Y(C.eps)]], c.ink, 1.5, [7, 4]);
      label(s, `ε = ${C.eps}`, R, Y(C.eps) - 8, { color: c.ink, size: fig, align: 'right' });
      if (!st.predicted) { label(s, 'locked until you predict', (L + R) / 2, (top + base) / 2 + 16, { color: c.soft, size: fig }); }
      const slot = (R - L) / TRIES, u = st.anim ? ease(st.anim.u) : 1;
      for (let i = 0; i < TRIES; i++) {
        const cx = L + slot * (i + 0.5), a = st.attempts[i];
        label(s, wide ? `proposal ${i + 1}` : `#${i + 1}`, cx, base + 18, { color: c.soft, size: fig });
        pen.line([[cx - 10, Y(C.eps)], [cx + 10, Y(C.eps)]], c.soft, 1, [], 0.35);
        if (!a) continue;
        const grow = i === st.attempts.length - 1 ? u : 1, bw = Math.min(28, slot * 0.28);
        const bodyTop = Y(a.timid * grow), sumTop = Y((a.timid + a.noise) * grow);
        const col = a.pass ? c.ok : a.certified ? c.ink : c.accent;
        pen.rect(cx - bw / 2, bodyTop, bw, base - bodyTop, col, a.pass ? 0.9 : 0.55);
        pen.rect(cx + bw / 2 - 3, sumTop, 6, Math.max(1, bodyTop - sumTop), col, 1);
        if (a.timid + a.noise > ymax) { label(s, `↑ ${f4(a.timid + a.noise)}`, cx + bw / 2 + 6, top + 12, { color: c.accentInk, size: fig, align: 'left' }); label(s, 'past the bar', cx + bw / 2 + 6, top + 28, { color: c.accentInk, size: fig, align: 'left' }); }
        else if (grow >= 1) label(s, f4(a.timid + a.noise), cx, sumTop - 8, { color: a.pass ? c.ok : c.ink, size: fig, weight: 600 });
        if (grow >= 1) {
          [a.mean, a.worst].forEach((v, k) => pen.line([[cx - bw / 2 - 14, Y(v)], [cx - bw / 2 - 2, Y(v)]], c.soft, 1.5, [2, 2], k ? 0.6 : 1));
          if (wide) label(s, `T ${num(a.T)} · η ${a.eta}`, cx, base + 34, { color: c.ink, size: fig });
          else { label(s, `T ${num(a.T)}`, cx, base + 34, { color: c.ink, size: fig }); label(s, `η ${a.eta}`, cx, base + 50, { color: c.ink, size: fig }); }
        }
      }
      const ly = h - 40, lL = L, lR = R, Tmax = 1.5 * C.budget, TX = T => lL + (lR - lL) * Math.min(T, Tmax) / Tmax;
      label(s, wide ? `fresh labels: ${num(C.rate)} an hour, window ${C.hours} hours` : `labels: ${num(C.rate)}/h for ${C.hours} h`, 8, ly - 18, { color: c.ink, size: micro, font: 'ui', weight: 600, align: 'left' });
      pen.line([[lL, ly], [lR, ly]], c.rule, 1);
      pen.rect(lL, ly - 3, TX(C.budget) - lL, 6, c.soft, 0.25);
      pen.line([[TX(C.budget), ly - 8], [TX(C.budget), ly + 8]], c.ink, 1.5);
      label(s, `window ends: ${num(C.budget)}`, TX(C.budget), ly + 22, { color: c.ink, size: fig });
      label(s, '0', lL, ly + 22, { color: c.soft, size: fig, align: 'left' });
      st.attempts.forEach(a => pen.line([[TX(a.T), ly - 6], [TX(a.T), ly + 6]], a.pass ? c.ok : c.soft, 2));
      const tin = Number($('t-in').value);
      if (st.predicted && Number.isFinite(tin) && tin > 0) pen.line([[TX(tin), ly - 12], [TX(tin), ly + 12]], c.input, 2);
    }

    const heightFor = w => (explore ? (w < 560 ? 360 : 380) : (w < 560 ? 380 : 350));
    const stage = K.stage(canvas, s => (explore ? drawPlane(s) : drawEscrow(s)), { height: heightFor });
    const loop = K.loop(host, dt => {
      if (!st.anim) { loop.stop(); return; }
      st.anim.u = Math.min(1, st.anim.u + dt / (explore ? 1.8 : 0.8));
      stage.redraw();
      if (st.anim.u >= 1) { st.anim = null; loop.stop(); render(); }
    });

    function exploreWhy() {
      if (!st.predicted) return 'Answer the question above to open the lab. Until then the walk does not run.';
      const r = st.run, theory = 5 / Math.sqrt(r.T), parts = [];
      if (r.fAvg > LOG2) parts.push(`The steps are so long that the walk flies far past the valley. The average lands at ${pt(r.avg)}, higher on the landscape than the start, where f(0) = 0.6931: its gap is ${f4(r.gap)}.`);
      else if (r.turns > 0.3 * (r.T - 1)) parts.push(`Each step overshoots the valley floor, so the walk zigzags across it: ${num(r.turns)} of the ${num(r.T)} steps turn back against the one before. The end of the walk sits ${f4(r.gapEnd)} above the bottom, but the average still carries the zigzags: gap ${f4(r.gap)}.`);
      else if (r.travelled < 0.5 * NORM_STAR) parts.push(`The walk crawls: after ${num(r.T)} steps of size ${etaText(r.eta)} it has covered only ${K.fmt(r.travelled, 2)} of the ${K.fmt(NORM_STAR, 2)} from the start to the star, so the average, at ${pt(r.avg)}, sits ${f4(r.gap)} above the bottom.`);
      else parts.push(`The walk reaches the valley. Its end sits ${f4(r.gapEnd)} above the bottom, and the average trails behind at ${f4(r.gap)}, because it still counts the early iterates near the start.`);
      if (Math.abs(r.eta - theory) < 1e-9) parts.push(`This is the step size the longer run above uses for T = ${num(r.T)}, 5/√T = ${etaText(r.eta)}.`);
      else parts.push(`The longer run above uses 5/√T = ${+theory.toFixed(3)} for T = ${num(r.T)}; here η is ${r.eta > theory ? `${+(r.eta / theory).toFixed(1)} times larger` : `${+(theory / r.eta).toFixed(1)} times smaller`}.`);
      if (st.ei === ETAS.length - 1) parts.push('This is the largest step on the slider.');
      if (st.ei === 0) parts.push('This is the smallest step on the slider.');
      return parts.join(' ');
    }

    function exploreRender() {
      const on = st.predicted, r = st.run;
      $('eta').disabled = !on; $('steps').disabled = !on;
      $('eta').value = String(st.ei); $('eta-out').textContent = etaText(ETAS[st.ei]);
      $('steps').value = String(st.ti); $('steps-out').textContent = num(STEPS[st.ti]);
      ['pin', 'reset'].forEach(k => { $(k).disabled = !on; });
      $('key-pin').hidden = !st.pinned;
      const lines = [];
      if (on && r) {
        lines.push(div([`η = ${etaText(r.eta)} · T = ${num(r.T)} · average w̄ = ${pt(r.avg)}`]));
        lines.push(div([`f(end of walk) = ${f4(r.fEnd)} · f(w̄) = ${f4(r.fAvg)} · bottom f(w*) = ${f4(F_STAR)}`]));
        lines.push(div(['gap of the average f(w̄) − f(w*) = ', ['span', f4(r.gap), 'changed']]));
      } else lines.push(div(['locked until you predict']));
      $('result').replaceChildren(...lines);
      $('why').textContent = exploreWhy();
      $('compare').hidden = !st.pinned;
      if (st.pinned && r) {
        const p = st.pinned, same = p.eta === r.eta && p.T === r.T;
        const tail = same ? ' Same setting as the pin.' : p.gap < r.gap ? ' The pinned average sits closer to the bottom.' : p.gap > r.gap ? ' This average sits closer to the bottom than the pinned one.' : '';
        $('compare').textContent = `Pinned: η = ${etaText(p.eta)}, T = ${num(p.T)}, gap ${f4(p.gap)}. Now: η = ${etaText(r.eta)}, T = ${num(r.T)}, gap ${f4(r.gap)}.${tail}`;
      }
      canvas.setAttribute('aria-label', on && r ? `Gradient descent with step size ${etaText(r.eta)} for ${r.T} steps. The average lands at ${pt(r.avg)}, ${f4(r.gap)} above the bottom; the end of the walk is ${f4(r.gapEnd)} above it.` : 'The gradient descent lab, waiting.');
    }

    function judge(a, C) {
      const best = C.B / Math.sqrt(a.T);
      const meas = ` Measured over ${DATA.runs} runs: mean excess ${f4(a.mean)}, worst ${f4(a.worst)}; the measurement never ships a filter.`;
      if (a.pass) return `Shipped: certified ${f4(a.sum)} ≤ ε = ${C.eps} with ${num(a.T)} of the window’s ${num(C.budget)} labels, ${(a.T / C.rate).toFixed(1)} hours after the wave began.${meas}`;
      if (a.certified) return `Certified ${f4(a.sum)} ≤ ε, but this filter waits for ${num(a.T)} fresh labels, ${(a.T / C.rate).toFixed(1)} hours. The guarantee can certify ε with fewer labels than that, and the manager ships the earliest certified filter, within 2%.${meas}`;
      if (best > C.eps + 1e-12) return `Not certified: ${f4(a.sum)} is above ε = ${C.eps}. At T = ${num(a.T)} even the best step size certifies only Bρ/√T = ${f4(best)}, so no η ships at this T.${meas}`;
      return `Not certified: timid term B²/(2ηT) = ${f4(a.timid)}, noise term ηρ²/2 = ${f4(a.noise)}, certified gap ${f4(a.sum)} above ε = ${C.eps}. Which term is too big?${meas}`;
    }

    function propose() {
      if (!st.predicted || st.waveDone) return;
      const C = caseNow(), T = Number($('t-in').value), eta = Number($('eta-in').value);
      if (!Number.isInteger(T) || T < 1 || !(eta > 0) || !Number.isFinite(eta)) { st.last = { bad: true }; render(); return; }
      if (T > C.budget) { st.last = { over: true, T }; render(); return; }
      const g = cert(C.B, eta, T), m = measure(T, eta, st.ci);
      const a = { T, eta, timid: g.timid, noise: g.noise, sum: g.sum, mean: m.mean, worst: m.worst };
      a.certified = a.sum <= C.eps + 1e-12;
      a.pass = a.certified && T <= topT(C);
      st.tries += 1; st.attempts.push(a); st.last = a;
      if (a.pass) {
        st.waveDone = true; st.streak += 1; st.shipped.push({ name: C.name, T, eta, hours: T / C.rate });
        if (st.streak >= STREAK && !st.solved) st.solved = true;
      } else if (st.tries >= TRIES) { st.waveDone = true; st.out = true; st.streak = 0; st.shipped = []; }
      if (!K.reduced.matches) { st.anim = { u: 0 }; loop.start(); }
      render();
      if (st.solved && st.streak === STREAK) document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' }));
    }

    let counting = 0;
    function countDown(el, from, to, id) {
      if (el.dataset.run === String(id)) return;
      el.dataset.run = String(id);
      cancelAnimationFrame(counting);
      if (K.reduced.matches) { el.textContent = to.toFixed(1); return; }
      const t0 = performance.now(), span = 1400;
      const step = now => {
        const u = Math.min(1, (now - t0) / span);
        el.textContent = (from + (to - from) * ease(u)).toFixed(1);
        if (u < 1) counting = requestAnimationFrame(step);
      };
      counting = requestAnimationFrame(step);
    }

    function fixRender() {
      const on = st.predicted, C = caseNow();
      $('task-text').textContent = `Each wave of junk, the manager gives you the norm bound B, the target ε and the fresh-label rate and window; messages have length at most 1, so ρ = 1. You propose T and η. The filter ships only if T fits in the window and the certified gap B²/(2ηT) + ηρ²/2 is at most ε. It ships the moment its T labels have arrived, so the manager takes the earliest certified filter: T within 2% of the fewest fresh labels the guarantee can certify ε with. You get ${TRIES} proposals per wave, and the measured excess never counts. Ship ${STREAK} waves in a row.`;
      $('streak').textContent = `${C.name} · B = ${C.B} · ε = ${C.eps} · ${num(C.rate)} labels an hour for ${C.hours} hours: ${num(C.budget)} · proposals left: ${TRIES - st.tries} of ${TRIES} · shipped in a row: ${st.solved ? st.streak : `${st.streak} of ${STREAK}`}`;
      $('t-in').disabled = !on || st.waveDone; $('eta-in').disabled = !on || st.waveDone; $('propose').disabled = !on || st.waveDone;
      $('another').hidden = !st.waveDone;
      $('another').textContent = st.solved ? 'Try another wave' : st.out ? 'Start again with the next wave' : 'Next wave';
      const lines = [], a = st.last;
      if (!on) lines.push(div(['locked until you predict']));
      else if (!a) lines.push(div([`no proposal yet: ${TRIES} left for this wave`]));
      else if (a.bad) lines.push(div([['span', 'T must be a whole number of steps and η a positive number', 'changed']]));
      else if (a.over) lines.push(div([['span', `T = ${num(a.T)} needs more than the window`, 'changed']]));
      else {
        lines.push(div([`T = ${num(a.T)} · η = ${a.eta} · timid ${f4(a.timid)} + noise ${f4(a.noise)}`]));
        lines.push(div(['certified gap ', ['span', f4(a.sum), a.pass ? 'k-pass' : a.certified ? '' : 'changed'], ` · target ε = ${C.eps} · its labels take ${(a.T / C.rate).toFixed(1)} h`]));
        lines.push(div([`measured excess: mean ${f4(a.mean)}, worst ${f4(a.worst)} over ${DATA.runs} runs`]));
      }
      $('result').replaceChildren(...lines);
      let why;
      if (!on) why = 'Answer the question above to open the controls.';
      else if (!a) why = 'Work out T and η, type them in, and press Train and propose. The lab runs SGD on the hinge loss over fresh messages and shows the certificate beside what it measures.';
      else if (a.bad) why = 'No proposal was spent. Type a whole number of steps for T and a positive step size η.';
      else if (a.over) why = `No proposal was spent: this needs ${num(a.T)} fresh labels, and the window gives ${num(C.rate)} × ${C.hours} = ${num(C.budget)}.`;
      else {
        why = judge(a, C);
        if (a.pass && st.solved && st.streak === STREAK) why += ` That is ${STREAK} waves in a row.`;
        else if (a.pass && st.solved) why += ` ${st.streak} waves in a row. Press Try another wave for more.`;
        else if (a.pass) why += ` ${st.streak} of ${STREAK} in a row. Press Next wave.`;
        else if (st.out) why += ` That was proposal ${TRIES} of ${TRIES}: this wave ships nothing, and the streak starts again. Press Start again with the next wave.`;
        else why += ` Proposal ${st.tries} of ${TRIES}.`;
      }
      $('why').textContent = why;
      $('win').hidden = !st.solved;
      if (st.solved) {
        $('win-rounds').textContent = st.shipped.slice(-STREAK).map(z => `${z.name}: T = ${num(z.T)}, η = ${z.eta}, shipped after ${z.hours.toFixed(1)} h`).join('. ') + '.';
        const last = st.shipped[st.shipped.length - 1];
        countDown($('win-now'), 24, last.hours, st.shipped.length);
        $('win-story').textContent = 'Each filter trained on labels that arrived after the spammers changed, one message per step, and shipped the moment the guarantee could certify the target: a promise about the true risk on the next message, with no archive and no six-hour solve.';
      }
      canvas.setAttribute('aria-label', `${C.name}: ${st.attempts.length} proposals. ${a && !a.bad && !a.over ? `Last: T = ${a.T}, η = ${a.eta}, certified gap ${f4(a.sum)} against ε = ${C.eps}.` : ''}`);
    }

    function render() { if (explore) exploreRender(); else fixRender(); stage.resize(); }

    if (explore) {
      $('key-fix').hidden = true;
      ['task', 'fix-controls', 'another', 'win'].forEach(k => { $(k).hidden = true; });
      $('eta').max = String(ETAS.length - 1); $('steps').max = String(STEPS.length - 1);
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      K.ask(q, {
        question: 'Predict first. Gradient descent runs with η = 0.5 for T = 100 steps. How far above the bottom f(w*) will the average w̄ land, measured as the gap f(w̄) − f(w*)?',
        options: [['0.005', 'about 0.005'], ['0.07', 'about 0.07'], ['0.5', 'about 0.5'], ['div', 'it diverges']],
        right: '0.07',
        hints: {
          '0.005': 'A gap of 0.005 puts the average almost on the star. The table shows the first steps only about 0.06 long, and the average counts every iterate, including the early ones near the start.',
          '0.5': 'The start itself, f(0) = 0.693, sits only 0.219 above the bottom, f(w*) = 0.474. With steps this short every step goes downhill, so a gap of 0.5 would put the average higher than where the walk began.',
          div: 'A walk diverges when its steps overshoot the valley by more each time. Here each step is η‖∇f‖ ≤ 0.5 long, and the table shows the first ones only about 0.06 long, on a valley several units wide.',
        },
        explain: 'About 0.07: the average lands at (1.27, −1.23), 0.0704 above the bottom, while the end of the walk is only 0.0222 above it. The longer run above is open now. Move η and T and see where the walk crawls, zigzags or flies off.',
        onSolved: () => { st.predicted = true; rerun(true); render(); document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act1' })); },
        focusAfter: () => $('eta'),
      });
      $('eta').addEventListener('input', () => { st.ei = Number($('eta').value); rerun(true); render(); });
      $('steps').addEventListener('input', () => { st.ti = Number($('steps').value); rerun(true); render(); });
      $('pin').addEventListener('click', () => { if (st.run) { st.pinned = { ...st.run }; render(); } });
      $('reset').addEventListener('click', () => {
        st.ei = ETAS.indexOf(START_ETA); st.ti = STEPS.indexOf(START_T); st.pinned = null; st.cache = null;
        rerun(true); render(); $('reset').focus();
      });
      st.run = walkOf(START_ETA, START_T);
    } else {
      $('key-ex').hidden = true; $('key-fix').hidden = false;
      ['explore-controls', 'pin', 'jump', 'reset'].forEach(k => { $(k).hidden = true; });
      ['task', 'fix-controls'].forEach(k => { $(k).hidden = false; });
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      K.ask(q, {
        question: 'One prediction before the first wave. With B = 5, ρ = 1 and ε = 0.05 the guarantee needs 10,000 fresh messages. The team now allows weight vectors twice as long, B = 10, and keeps ε = 0.05. How many fresh messages does the guarantee need now?',
        options: [['10000', '10,000'], ['20000', '20,000'], ['40000', '40,000'], ['100000', '100,000']],
        right: '40000',
        hints: {
          10000: 'At T = 10,000 the best step size certifies Bρ/√T = 10/100 = 0.1 when B = 10, twice the target.',
          20000: 'At T = 20,000 the best step size certifies Bρ/√T = 10/√20,000 ≈ 0.0707, still above 0.05: doubling T shrinks the certificate only by √2.',
          100000: 'At T = 100,000 the best step size certifies Bρ/√T = 10/√100,000 ≈ 0.0316, well under 0.05: the guarantee is met with fewer.',
        },
        explain: '40,000 = B²ρ²/ε² = 100/0.0025. B enters squared, so doubling B quadruples the fresh messages. Now the waves: each one has its own B, ε and window.',
        onSolved: () => { st.predicted = true; render(); },
        focusAfter: () => $('t-in'),
      });
      $('propose').addEventListener('click', propose);
      ['t-in', 'eta-in'].forEach(k => $(k).addEventListener('keydown', e => { if (e.key === 'Enter') propose(); }));
      $('t-in').addEventListener('input', () => stage.redraw());
      $('another').addEventListener('click', () => {
        if (st.out) st.out = false;
        Object.assign(st, { ci: (st.ci + 1) % DATA.cases.length, tries: 0, attempts: [], last: null, waveDone: false, anim: null });
        $('t-in').value = '1000'; $('eta-in').value = '1';
        render(); $('t-in').focus();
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
