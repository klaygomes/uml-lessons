/* Direction dials adapted from the iwrzwr visual archive, Bearing Fan (Causal Instruments). MIT License, Copyright (c) 2026 Kagan Yaldizkaya. */
(() => {
  const K = window.Kit, M = window.PcaModel;
  const root = document.documentElement;
  const size = k => parseFloat(getComputedStyle(root).getPropertyValue(k));
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ease = u => 1 - (1 - u) ** 3;
  const num = v => Math.round(v).toLocaleString('en-US');
  const f2 = v => v.toFixed(2);
  const f3 = v => { const t = (Math.abs(v) < 0.0005 ? 0 : v).toFixed(3); return t.startsWith('-') ? `−${t.slice(1)}` : t; };
  const pct = v => (v < 0.0001 ? 'under 0.01%' : `${(v * 100).toFixed(2)}%`);
  const deg = Math.PI / 180;
  const deg1 = v => `${v < 0 ? '−' : ''}${Math.abs(v).toFixed(1)}°`;
  const BEST = { line: M.TOTAL - 49.86850871945790, plane: 1.1924896950227393 };
  const MARGIN = 0.02, TRIES = 3, D = 50000, WORDS = 60;
  const WEEKS = [
    { m: 200, seed: 101, eps: 0.3, delta: 0.05, budget: 1000 },
    { m: 100, seed: 201, eps: 0.25, delta: 0.05, budget: 1500 },
    { m: 300, seed: 301, eps: 0.4, delta: 0.01, budget: 800 },
  ];
  const pairsOf = m => m * (m - 1) / 2;
  const need = w => M.jlDimension(pairsOf(w.m), w.eps, w.delta);
  const upTo = w => Math.floor(need(w) * (1 + MARGIN));
  const TILT = (() => {
    const a = -15 * deg, e = 30 * deg;
    const d = [Math.cos(e) * Math.cos(a), Math.cos(e) * Math.sin(a), Math.sin(e)];
    const r = [-Math.sin(a), Math.cos(a), 0];
    const u = [d[1] * r[2] - d[2] * r[1], d[2] * r[0] - d[0] * r[2], d[0] * r[1] - d[1] * r[0]];
    return { r, u };
  })();
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const scale = (u, t) => u.map(v => v * t);
  const sub = (a, b) => a.map((v, i) => v - b[i]);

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

  function dial(s, cx, cy, radius, value, history, name, text) {
    const a0 = Math.PI * 1.02, a1 = Math.PI * 1.98, span = a1 - a0, ctx = s.ctx;
    for (let layer = 0; layer < 3; layer++) for (let seg = 0; seg < 15; seg++) {
      const start = a0 + seg * span / 15, finish = start + span / 15 * 0.52, close = Math.abs(seg / 14 - value) < 0.12;
      ctx.globalAlpha = close ? 0.9 : 0.25; ctx.strokeStyle = close && layer === 0 ? s.c.input : s.c.soft; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(cx, cy, radius - layer * 5, start, finish); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    const at = v => a0 + clamp(v) * span;
    history.forEach((h, i) => {
      const a = at(h);
      s.pen.rect(cx + Math.cos(a) * (radius - 3) - 2, cy + Math.sin(a) * (radius - 3) - 2, 4, 4, s.c.soft, 0.25 + i * 0.2);
    });
    const a = at(value);
    s.pen.line([[cx, cy], [cx + Math.cos(a) * (radius - 4), cy + Math.sin(a) * (radius - 4)]], s.c.input, 2.5);
    s.pen.rect(cx - 2, cy - 2, 4, 4, s.c.ink);
    label(s, name, cx, cy + 20, { color: s.c.soft, align: 'center', font: 'ui' });
    label(s, text, cx, cy + 38, { color: s.c.input, align: 'center' });
  }

  function pcaHeight(w) { return w < 560 ? Math.round(w * 0.82) + 196 : 430; }

  function drawPca(s, v) {
    const wide = s.w >= 560;
    const box = wide ? { x: 8, y: 8, w: Math.round(s.w * 0.6), h: s.h - 76 } : { x: 8, y: 8, w: s.w - 16, h: Math.round(s.w * 0.82) };
    const keys = [[0, 0, 0], [5, 0, 0], [0, 4.2, 0], [0, 0, 4.6], [5, 4.2, 4.6], [-1.6, 0, 0], [0, -1.6, 0]];
    const raw = p => [dot(p, TILT.r), -dot(p, TILT.u)];
    const xs = keys.map(p => raw(p)[0]), ys = keys.map(p => raw(p)[1]);
    const sc = Math.min(box.w / (Math.max(...xs) - Math.min(...xs)), box.h / (Math.max(...ys) - Math.min(...ys))) * 0.92;
    const ox = box.x + box.w / 2 - sc * (Math.max(...xs) + Math.min(...xs)) / 2, oy = box.y + box.h / 2 - sc * (Math.max(...ys) + Math.min(...ys)) / 2;
    const P = p => { const [a, b] = raw(p); return [ox + sc * a, oy + sc * b]; };
    const ctx = s.ctx;
    ctx.save(); ctx.beginPath(); ctx.rect(box.x, box.y, box.w, box.h); ctx.clip();
    [[[5, 0, 0], 'free'], [[0, 4.2, 0], 'prize'], [[0, 0, 4.6], 'meeting']].forEach(([e, name]) => {
      s.pen.line([P([0, 0, 0]), P(e)], s.c.soft, 1);
      const [x, y] = P(e);
      label(s, name, x + 4, y - 4, { color: s.c.soft, font: 'ui' });
    });
    const plane = (nrm, color, fill, dash, width) => {
      const helper = Math.abs(nrm[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
      let e1 = sub(helper, scale(nrm, dot(helper, nrm))); e1 = scale(e1, 1 / Math.hypot(...e1));
      const e2 = [nrm[1] * e1[2] - nrm[2] * e1[1], nrm[2] * e1[0] - nrm[0] * e1[2], nrm[0] * e1[1] - nrm[1] * e1[0]];
      const cs = M.SIX.map(x => [dot(x, e1), dot(x, e2)]).concat([[0, 0]]);
      const lo = [Math.min(...cs.map(c => c[0])) - 0.6, Math.min(...cs.map(c => c[1])) - 0.6];
      const hi = [Math.max(...cs.map(c => c[0])) + 0.6, Math.max(...cs.map(c => c[1])) + 0.6];
      const corner = (a, b) => P([0, 1, 2].map(i => a * e1[i] + b * e2[i]));
      const pts = [corner(lo[0], lo[1]), corner(hi[0], lo[1]), corner(hi[0], hi[1]), corner(lo[0], hi[1])];
      if (fill) { ctx.fillStyle = s.c.paper2; ctx.globalAlpha = 0.85; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; }
      s.pen.line([...pts, pts[0]], color, width, dash);
    };
    const line = (u, color, dash, width) => s.pen.line([P(scale(u, -8)), P(scale(u, 8))], color, width, dash);
    if (v.mode === 'plane') plane(v.u, s.c.soft, true, [], 1);
    if (v.pin) { if (v.pin.mode === 'plane') plane(v.pin.u, s.c.input, false, [5, 3], 2); else line(v.pin.u, s.c.input, [5, 3], 2); }
    if (v.mode === 'line') line(v.u, s.c.ink, [], 2);
    M.SIX.forEach((x, i) => {
      const foot = v.mode === 'line' ? scale(v.u, dot(v.u, x)) : sub(x, scale(v.u, dot(v.u, x)));
      s.pen.line([P(x), P(foot)], s.c.accent, 2.5);
      s.pen.dot(...P(foot), 2, s.c.ink, 0.6);
    });
    M.SIX.forEach((x, i) => {
      const [px, py] = P(x);
      s.pen.dot(px, py, 4.5, s.c.ink);
      label(s, `x${'₁₂₃₄₅₆'[i]}`, px + 7, py + (i === 1 ? 14 : -6), { color: s.c.ink });
    });
    ctx.restore();
    const R = wide ? { x: box.x + box.w + 16, w: s.w - box.x - box.w - 24 } : { x: 8, w: s.w - 16 };
    const radius = Math.min(wide ? 62 : 46, (R.w - 24) / 4), dialY = wide ? Math.round(box.y + box.h / 2 + radius / 2) : box.y + box.h + 62;
    const names = v.mode === 'line' ? ['around the floor', 'tilt to meeting'] : ['left out: around', 'left out: tilt'];
    const c1 = wide ? [R.x + R.w * 0.27, dialY] : [R.x + R.w * 0.25, dialY], c2 = wide ? [R.x + R.w * 0.73, dialY] : [R.x + R.w * 0.75, dialY];
    dial(s, c1[0], c1[1], radius, v.phi / 180, v.hist.map(h => h[0] / 180), names[0], deg1(v.phi));
    dial(s, c2[0], c2[1], radius, (v.theta + 90) / 180, v.hist.map(h => (h[1] + 90) / 180), names[1], deg1(v.theta));
    const bar = wide ? { x: 16, y: s.h - 40, w: s.w - 32 } : { x: 8, y: s.h - 40, w: s.w - 16 };
    const lost = v.err, kept = M.TOTAL - lost, X = t => bar.x + (t / M.TOTAL) * bar.w;
    label(s, `squared length of the six messages, ${M.TOTAL} in all`, bar.x, bar.y - 12, { color: s.c.soft, font: 'ui' });
    s.pen.rect(bar.x, bar.y, X(kept) - bar.x, 14, s.c.ink, 0.7);
    s.pen.rect(X(kept), bar.y, bar.x + bar.w - X(kept), 14, s.c.accent, 0.9);
    if (v.pin) { const xp = X(M.TOTAL - v.pin.err); s.pen.line([[xp, bar.y - 4], [xp, bar.y + 18]], s.c.input, 2, [3, 2]); }
    label(s, `kept ${f2(kept)}`, bar.x, bar.y + 30, { color: s.c.ink });
    label(s, `lost ${f2(lost)}`, bar.x + bar.w, bar.y + 30, { color: s.c.accentInk, align: 'right' });
  }

  function fixHeight(w) { return w < 560 ? 350 : 320; }

  function drawFix(s, v) {
    const L = 12, Rr = s.w - 12, H = { x: L + 4, y: 26, w: Rr - L - 8, h: s.h - 168 };
    const lo = 1 - 2.2 * v.eps, hi = 1 + 2.2 * v.eps, bins = 44, bw = (hi - lo) / bins;
    const X = r => H.x + ((r - lo) / (hi - lo)) * H.w;
    const wide = s.w >= 560;
    label(s, v.ratios ? (wide ? `squared distance after ÷ before, all ${num(v.ratios.length)} pairs, measured on this draw` : `after ÷ before, ${num(v.ratios.length)} pairs, this draw`) : 'measured after you certify', L, 14, { color: s.c.soft, font: 'ui' });
    s.pen.rect(X(1 - v.eps), H.y, X(1 + v.eps) - X(1 - v.eps), H.h, s.c.paper2);
    s.pen.line([[X(1 - v.eps), H.y], [X(1 - v.eps), H.y + H.h]], s.c.soft, 1, [4, 3]);
    s.pen.line([[X(1 + v.eps), H.y], [X(1 + v.eps), H.y + H.h]], s.c.soft, 1, [4, 3]);
    s.pen.line([[H.x, H.y + H.h], [H.x + H.w, H.y + H.h]], s.c.soft, 1);
    label(s, f2(1 - v.eps), X(1 - v.eps), H.y + H.h + 16, { color: s.c.soft, align: 'center' });
    label(s, '1', X(1), H.y + H.h + 16, { color: s.c.soft, align: 'center' });
    label(s, f2(1 + v.eps), X(1 + v.eps), H.y + H.h + 16, { color: s.c.soft, align: 'center' });
    if (v.ratios) {
      const counts = new Array(bins).fill(0);
      let past = 0;
      for (const r of v.ratios) { const b = Math.floor((r - lo) / bw); if (b < 0 || b >= bins) past++; counts[clamp(b, 0, bins - 1)]++; }
      const top = Math.max(...counts);
      counts.forEach((c, b) => {
        if (!c) return;
        const mid = lo + (b + 0.5) * bw, out = Math.abs(mid - 1) > v.eps, h = Math.max(1, (c / top) * (H.h - 6) * v.grow);
        s.pen.rect(X(lo + b * bw) + 0.5, H.y + H.h - h, Math.max(1, X(lo + (b + 1) * bw) - X(lo + b * bw) - 1), h, out ? s.c.accent : s.c.ink, out ? 0.9 : 0.7);
      });
      const wr = v.worstRatio, xw = X(clamp(wr, lo, hi));
      s.pen.line([[xw, H.y], [xw, H.y + H.h]], s.c.accent, 1.5);
      label(s, `worst ${f3(Math.abs(wr - 1))}${wr < lo || wr > hi ? ', off the chart' : ''}`, xw + (wr > 1 ? -6 : 6), H.y + 12, { color: s.c.accentInk, align: wr > 1 ? 'right' : 'left', plate: true });
      if (past) label(s, `${num(past)} past the edges`, H.x + H.w, H.y + H.h - 6, { color: s.c.soft, align: 'right', plate: true });
    }
    const S = { x: H.x, y: s.h - 56, w: H.w }, N0 = 50, N1 = 2000, Xn = n => S.x + ((n - N0) / (N1 - N0)) * S.w;
    label(s, 'numbers per message', S.x, S.y - 36, { color: s.c.soft, font: 'ui' });
    s.pen.line([[S.x, S.y], [S.x + S.w, S.y]], s.c.soft, 1);
    for (let n = 250; n < N1; n += 250) s.pen.line([[Xn(n), S.y - 3], [Xn(n), S.y + 3]], s.c.soft, 1);
    s.pen.line([[Xn(v.budget), S.y - 14], [Xn(v.budget), S.y + 10]], s.c.ink, 1.5, [1.5, 3]);
    label(s, `budget ${num(v.budget)}`, Xn(v.budget), S.y + 26, { color: s.c.ink, align: 'center' });
    v.tries.forEach((n, i) => s.pen.rect(Xn(n) - 3, S.y - 3, 6, 6, s.c.soft, 0.35 + 0.25 * i));
    s.pen.line([[Xn(v.n), S.y - 16], [Xn(v.n), S.y + 4]], s.c.input, 2.5);
    label(s, num(v.n), Xn(v.n), S.y - 20, { color: s.c.input, align: 'center', plate: true });
    label(s, '50', S.x, S.y + 26, { color: s.c.soft });
    label(s, '2,000', S.x + S.w, S.y + 26, { color: s.c.soft, align: 'right' });
  }

  const worlds = new Map();
  function world(w) {
    const key = `${w.m}:${w.seed}`;
    if (!worlds.has(key)) {
      const msgs = M.draw(w.m, D, WORDS, w.seed), last = M.draw(200, D, WORDS, w.seed - 1);
      worlds.set(key, { msgs, sq: M.pairs(msgs), lost: M.lostShare(last, msgs), P: null, nMax: 0, draw: 0 });
    }
    return worlds.get(key);
  }
  function measure(w, n, drawNo) {
    const W = world(w);
    if (!W.P || W.nMax < n || W.draw !== drawNo) {
      const nMax = Math.max(n, W.draw === drawNo ? W.nMax : 0);
      W.P = M.project(W.msgs, nMax, drawNo ? j => j + 100000 * drawNo : j => j);
      W.nMax = nMax; W.draw = drawNo;
    }
    const r = M.ratiosAt(W.P, W.sq, n);
    let wr = 1;
    for (const x of r) if (Math.abs(x - 1) > Math.abs(wr - 1)) wr = x;
    return { ratios: r, worstRatio: wr, worst: Math.abs(wr - 1) };
  }

  function mount(host, mode) {
    host.replaceChildren(document.getElementById('squeeze-lab').content.cloneNode(true));
    const uid = `${host.id}-`, $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    const explore = mode === 'explore', canvas = $('stage');
    const fresh1 = () => ({ mode: 'line', phi: 45, theta: 0, hist: [] });
    const st = explore
      ? { predicted: false, pin: null, ...fresh1() }
      : { predicted: false, wi: 0, week: WEEKS[0], method: 'rp', n: 300, tries: [], last: null, done: false, out: false, solved: false, extra: false, ledger: [], drawNo: 0 };
    let anim = null;

    const dirOf = () => M.dir(st.phi * deg, st.theta * deg);
    const errOf = (m, u) => (m === 'line' ? M.lineError(u) : M.planeError(u));

    const stage = K.stage(canvas, s => {
      if (explore) {
        let { phi, theta } = st;
        if (anim) { const u = ease(anim.t); phi = anim.from[0] + (phi - anim.from[0]) * u; theta = anim.from[1] + (theta - anim.from[1]) * u; }
        const u = M.dir(phi * deg, theta * deg);
        drawPca(s, { mode: st.mode, u, phi, theta, err: errOf(st.mode, u), pin: st.pin, hist: st.hist });
        return;
      }
      const p = st.last && st.last.measured ? st.last : null;
      drawFix(s, { eps: st.week.eps, budget: st.week.budget, n: st.n, tries: st.tries.map(t => t.n), ratios: p ? p.measured.ratios : null, worstRatio: p ? p.measured.worstRatio : 1, grow: anim ? ease(anim.t) : 1 });
    }, { height: w => (explore ? pcaHeight(w) : fixHeight(w)) });

    const loop = K.loop(host, dt => {
      if (!anim) { loop.stop(); return; }
      anim.t = Math.min(1, anim.t + dt / anim.seconds);
      if (anim.t >= 1) { anim = null; loop.stop(); render(); return; }
      stage.redraw();
    });
    function animate(seconds, from) {
      if (K.reduced.matches) { anim = null; return; }
      anim = { t: 0, seconds, from };
      loop.start();
    }

    function regionOf(err) {
      const best = BEST[st.mode], gap = err - best, parts = [];
      if (st.mode === 'line') {
        const u = dirOf();
        if (Math.abs(u[0]) > 0.9999) parts.push('The line is the “free” axis: only the free count is stored, and every prize and meeting count is lost, 48 in all.');
        else if (Math.abs(u[2]) > 0.9999) parts.push('The line is the “meeting” axis: only the meeting count is stored. The three junk messages lose almost everything, 48 in all, by the same coincidence as the free axis.');
        else if (Math.abs(u[1]) > 0.9999) parts.push('The line is the “prize” axis, the worst of the three axes here: the free and meeting counts are both lost.');
        else if (Math.abs(st.phi - 45) < 0.01 && Math.abs(st.theta) < 0.01) parts.push('The junk direction from the text: free plus prize, 32 in all. The three junk messages sit close to it, but the meeting notes are far away.');
        if (u[0] < -0.05 || u[1] < -0.05 || u[2] < -0.05) parts.push('A direction with a negative part points away from where the counts live, so its line runs far from the cloud; spin back.');
        if (gap < 0.005) parts.push(`This is the best any single line can do: ${f2(best)}. It tilts toward “meeting” to serve the meeting notes too, yet one line cannot run close to both groups. Now switch to two numbers.`);
        else if (gap < 0.5) parts.push(`Close: within ${f2(gap)} of the best line. Nudge one dial at a time.`);
        else if (!parts.length) parts.push('Spin the two dials and watch the amber segments: the total squared error is the sum of their squared lengths.');
      } else {
        const u = dirOf();
        if (Math.abs(st.phi - 135) < 0.01 && Math.abs(st.theta) < 0.01) parts.push('This plane keeps “free plus prize” and “meeting” and leaves out only the difference free minus prize. It is exactly the hand-made two-number squeeze from the text, and it loses 2.0.');
        else if (Math.abs(u[2]) > 0.9999) parts.push('Leaving out “meeting” keeps the floor of free and prize: every meeting count is lost, 30 in all.');
        if (gap < 0.005) parts.push(`This is the best plane: it loses only ${f2(best)}, less than the hand-made squeeze’s 2.0. The six messages lie very close to a plane, and you found it.`);
        else if (gap < 0.3) parts.push(`Within ${f2(gap)} of the best plane. Nudge one dial at a time.`);
        else if (!parts.length) parts.push('The dials now choose the one direction the plane leaves out; the plane is everything perpendicular to it. The loss is the squared length of each message along the left-out direction.');
      }
      if ((st.phi <= 0 || st.phi >= 180) && Math.abs(st.theta) < 90) parts.push(`This is the ${st.phi <= 0 ? 'left' : 'right'} end of the first dial; at 180° the line points the opposite way from 0°, which is the same line.`);
      if (Math.abs(st.theta) >= 90) parts.push('This is an end of the tilt dial: straight along the meeting axis, whatever the first dial says.');
      return parts.join(' ');
    }

    function exploreRender() {
      const on = st.predicted;
      host.querySelectorAll('[data-mode]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.mode === st.mode)); b.disabled = !on; });
      ['phi', 'theta', 'pin', 'reset'].forEach(k => { $(k).disabled = !on; });
      $('phi').value = String(Math.round(st.phi * 2)); $('theta').value = String(Math.round((st.theta + 90) * 2));
      $('phi-out').textContent = deg1(st.phi); $('theta-out').textContent = deg1(st.theta);
      $('phi-name').textContent = st.mode === 'line' ? 'Line direction, around the floor' : 'Left-out direction, around the floor';
      $('theta-name').textContent = st.mode === 'line' ? 'Line direction, tilt toward meeting' : 'Left-out direction, tilt toward meeting';
      $('key-line').hidden = st.mode !== 'line'; $('key-plane').hidden = st.mode !== 'plane'; $('key-pin').hidden = !st.pin;
      const u = dirOf(), err = errOf(st.mode, u), lines = [];
      if (!on) lines.push(div(['locked until you predict']));
      else {
        lines.push(div([`${st.mode === 'line' ? 'one number: a line' : 'two numbers: a plane'} · direction (${u.map(f3).join(', ')})`]));
        lines.push(div(['total squared error ', ['span', f2(err), 'changed'], ` · best possible ${f2(BEST[st.mode])}`]));
      }
      $('result').replaceChildren(...lines);
      $('why').textContent = on ? regionOf(err) : 'Answer the question above to open the lab. Until then nothing moves.';
      $('compare').hidden = !st.pin;
      if (st.pin) {
        const same = st.pin.mode === st.mode && Math.abs(st.pin.err - err) < 0.005;
        $('compare').textContent = `Pinned: ${st.pin.mode === 'line' ? 'a line' : 'a plane'} losing ${f2(st.pin.err)}. Now: ${f2(err)}.${same ? ' The same loss as the pin.' : err < st.pin.err ? ` ${f2(st.pin.err - err)} less than the pin.` : ` ${f2(err - st.pin.err)} more than the pin.`}`;
      }
      canvas.setAttribute('aria-label', on ? `Six messages and the chosen ${st.mode}; total squared error ${f2(err)}.` : 'The six-message lab, waiting for your prediction.');
    }

    function weekText(w, label) {
      return `${label}. This week’s ${num(w.m)} messages: every one of the ${num(pairsOf(w.m))} squared distances must stay within ε = ${w.eps} of its true value, with probability at least ${Math.round((1 - w.delta) * 100)}% (δ = ${w.delta}), at most ${num(w.budget)} numbers per message. The squeeze is chosen on Monday, before the mail arrives. Storage bills every number, so ship the fewest numbers that carry the promise (within 2%). Three certificates a week.`;
    }

    function fixWhy(p, w) {
      if (!st.predicted) return 'Answer the question above to open the controls.';
      if (!p) return 'Choose a squeeze and n, then press Certify. Work the number out from the lemma before you submit: each certificate is one of three this week.';
      const B = p.bound, promise = B >= 1 ? 'the lemma promises nothing' : `the lemma promises only ${pct(1 - B)}, and the week needs ${Math.round((1 - w.delta) * 100)}%`;
      let why;
      if (p.kind === 'pca') why = `Fitted to last week. Every component is a mix of last week’s messages, which used ${num(p.lost.words)} of the 50,000 words, and this week’s words are mostly new: on average ${Math.round(p.lost.mean * 100)}% of each new message’s squared length falls on words last week never used, and PCA loses it. No theorem covers messages it was not fitted to: no certificate.`;
      else if (p.kind === 'short') why = p.measured.worst <= w.eps
        ? `This draw happens to pass: worst distortion ${f3(p.measured.worst)}, inside ${w.eps}. But at n = ${num(p.n)} the failure bound is ${B >= 1 ? f2(B) : f3(B)}, so ${promise}. Next Monday’s draw has no such promise.`
        : `Worst distortion ${f3(p.measured.worst)} on this draw, outside ${w.eps}. And at n = ${num(p.n)} the failure bound is ${B >= 1 ? f2(B) : f3(B)}, so ${promise}.`;
      else if (p.kind === 'over') why = `Certified (failure bound ${pct(B)}), but ${num(p.n)} numbers per message is over the budget of ${num(w.budget)}.`;
      else if (p.kind === 'wasteful') why = `Certified, failure at most ${pct(B)}. But storage bills every number, and the same promise holds with fewer than ${num(p.n)}: find the fewest the lemma allows.`;
      else why = anim ? 'Certified. The week’s messages are squeezed as they arrive.' : `Certified: failure probability at most ${pct(B)} at n = ${num(p.n)}, the fewest numbers that carry the promise. Measured on this draw, the worst distortion is ${f3(p.measured.worst)}: a measurement, beside the certificate, not instead of it.`;
      if (p.kind !== 'ok') why += st.out ? ` That was certificate ${TRIES} of ${TRIES}: this week shipped on a hope. Press Try a new week.` : ` Certificate ${st.tries.length} of ${TRIES}.`;
      return why;
    }

    function fixRender() {
      const on = st.predicted, w = st.week, closed = st.done || st.out;
      const label = st.extra ? 'Extra week' : `Week ${st.wi + 1} of 3`;
      $('task-text').textContent = weekText(w, label);
      $('streak').textContent = `${label.toLowerCase()} · certificate ${Math.min(st.tries.length + (closed ? 0 : 1), TRIES)} of ${TRIES} · ε = ${w.eps} · δ = ${w.delta} · budget ${num(w.budget)}`;
      host.querySelectorAll('[data-method]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.method === st.method)); b.disabled = !on || closed; });
      const nMax = st.method === 'pca' ? 199 : 2000;
      ['n-range', 'n-num'].forEach(k => { $(k).max = String(nMax); $(k).value = String(st.n); $(k).disabled = !on || closed; });
      $('submit').disabled = !on || closed;
      $('redraw').hidden = !(st.last && st.last.measured);
      $('advance').hidden = !(st.done && !st.solved && !st.extra);
      $('retry').hidden = !(st.out && !st.done);
      $('another').hidden = !st.solved || !closed;
      const p = st.last, lines = [];
      if (!on) lines.push(div(['locked until you predict']));
      else if (!p) lines.push(div([`${st.method === 'pca' ? 'PCA fitted on last week' : 'random projection'} · n = ${num(st.n)} · not certified yet`]));
      else if (p.kind === 'pca') lines.push(div([`PCA, n = ${num(p.n)} · certificate `, ['span', 'none', 'changed'], ` · lost on new words: ${Math.round(p.lost.mean * 100)}% of each message on average`]));
      else {
        const B = p.bound, good = p.kind === 'ok';
        lines.push(div([`random projection, n = ${num(p.n)} · failure bound 2|Q|e^(−ε²n/6): `, ['span', B >= 1 ? `${f2(B)}, no promise` : pct(B), good ? 'k-pass' : 'changed']]));
        lines.push(div([['span', `measured on ${p.drawNo ? `another Monday’s draw (${p.drawNo})` : 'this draw'}, not a certificate: worst distortion ${f3(p.measured.worst)}`, 'k-measured']]));
      }
      $('result').replaceChildren(...lines);
      $('why').textContent = fixWhy(p, w);
      $('win').hidden = !st.solved;
      if (st.solved && !$('win').dataset.done) {
        $('win').dataset.done = '1';
        const ol = $('win-list'); ol.replaceChildren();
        st.ledger.forEach(e => { const li = document.createElement('li'); rich(li, [`${e.name}: n = `, ['b', num(e.n)], `, failure at most `, ['b', pct(e.B)], `, measured worst ${f3(e.worst)}`]); ol.append(li); });
        countDown($('win-now'), 50000, st.ledger[0].n);
        $('win-story').textContent = `The nearest-neighbour filter compares ${num(st.ledger[0].n)} numbers per pair instead of 50,000, the archive shrinks with it, and every week the distances carry a promise written on Monday, before a single message arrived.`;
      }
      canvas.setAttribute('aria-label', p && p.measured ? `Histogram of ${num(p.measured.ratios.length)} distance ratios at n = ${p.n}; worst distortion ${f3(p.measured.worst)}.` : `Numbers per message: ${st.n}; nothing measured yet.`);
    }

    function countDown(el, from, to) {
      if (K.reduced.matches) { el.textContent = num(to); return; }
      const t0 = performance.now(), span = 1400;
      const step = t => { const u = Math.min(1, (t - t0) / span); el.textContent = num(from + (to - from) * ease(u)); if (u < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }

    function submit() {
      if (!st.predicted || st.done || st.out) return;
      const w = st.week, n = st.n;
      let r;
      if (st.method === 'pca') r = { kind: 'pca', n, lost: world(w).lost };
      else {
        const B = M.jlBound(pairsOf(w.m), w.eps, n), measured = measure(w, n, 0);
        const kind = B > w.delta ? 'short' : n > w.budget ? 'over' : n > upTo(w) ? 'wasteful' : 'ok';
        r = { kind, n, bound: B, measured, drawNo: 0 };
      }
      st.tries.push(r); st.last = r; st.drawNo = 0;
      if (r.kind === 'ok') {
        st.done = true;
        st.ledger.push({ name: st.extra ? `Extra week, ${num(w.m)} messages` : `Week ${st.wi + 1}, ${num(w.m)} messages`, n, B: r.bound, worst: r.measured.worst });
        if (!st.extra && st.wi === 2 && !st.solved) { st.solved = true; document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' })); }
      } else if (st.tries.length >= TRIES) st.out = true;
      if (r.measured) animate(0.8);
      render();
      (st.solved ? $('another') : st.done ? $('advance') : st.out ? $('retry') : $('submit')).focus();
    }

    function randomWeek() {
      const pick = a => a[Math.floor(Math.random() * a.length)];
      for (;;) {
        const w = { m: pick([50, 80, 120, 160, 200, 250]), eps: pick([0.25, 0.3, 0.35, 0.4, 0.5]), delta: pick([0.01, 0.02, 0.05, 0.1]), seed: 1000 + Math.floor(Math.random() * 9000) };
        const nn = need(w);
        if (nn < 250 || nn > 1700) continue;
        w.budget = Math.min(2000, Math.ceil(nn * (1.1 + Math.random() * 0.3) / 50) * 50);
        if (upTo(w) < w.budget) return w;
      }
    }

    function goWeek(week, extra) {
      anim = null;
      Object.assign(st, { week, extra, tries: [], last: null, done: false, out: false, method: 'rp', n: 300, drawNo: 0 });
      render();
      host.querySelector('[data-method]').focus();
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
      ['task', 'fix-controls', 'advance', 'another', 'retry', 'win', 'key-fix'].forEach(k => { $(k).hidden = true; });
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      K.ask(q, {
        question: 'Predict first. The junk direction loses a total squared error of 32 on the six messages. What does the best single line through the origin lose?',
        options: [['32', 'About 32: the junk direction is already best'], ['28', 'About 28'], ['10', 'About 10'], ['1', 'About 1']],
        right: '28',
        hints: {
          32: 'Your 32 says no tilt helps. But the junk direction ignores “meeting” entirely, and three of the six messages are mostly meeting: could tilting toward “meeting” help them more than it hurts the junk messages?',
          10: 'Your 10 would need one line running close to both groups at once. The junk messages point along free and prize, the meeting notes along meeting: how close can a single line through the origin stay to both?',
          1: 'Your 1 would put all six messages almost on one line through the origin. Look at the table: do the junk messages and the meeting notes point the same way?',
        },
        explain: 'The best line loses 28.13, only a little less than the junk direction’s 32. It tilts toward “meeting” to serve the meeting notes too, but one line cannot run close to both groups. Spin it yourself below, then switch to two numbers.',
        onSolved: () => {
          st.predicted = true; render(); animate(1.2, [0, 0]);
          document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act1' }));
        },
        focusAfter: () => $('phi'),
      });
      const remember = () => { st.hist = [...st.hist, [st.phi, st.theta]].slice(-3); };
      buttons('modes', [['line', 'One number: a line'], ['plane', 'Two numbers: a plane']], 'mode', v => {
        if (v === st.mode) return;
        st.mode = v; st.hist = [];
        if (v === 'line') { st.phi = 45; st.theta = 0; } else { st.phi = 135; st.theta = 0; }
        render();
      });
      let settle = 0;
      const move = () => { anim = null; clearTimeout(settle); settle = setTimeout(remember, 400); render(); };
      $('phi').addEventListener('input', () => { st.phi = Number($('phi').value) / 2; move(); });
      $('theta').addEventListener('input', () => { st.theta = Number($('theta').value) / 2 - 90; move(); });
      $('pin').addEventListener('click', () => { st.pin = { mode: st.mode, u: dirOf(), err: errOf(st.mode, dirOf()) }; render(); });
      $('reset').addEventListener('click', () => { const from = [st.phi, st.theta]; Object.assign(st, fresh1(), { pin: null }); render(); animate(0.8, from); $('reset').focus(); });
    } else {
      ['explore-controls', 'pin', 'jump', 'reset', 'key-pca'].forEach(k => { $(k).hidden = true; });
      ['task', 'fix-controls', 'key-fix'].forEach(k => { $(k).hidden = false; });
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      const w1 = WEEKS[0], b500 = M.jlBound(pairsOf(w1.m), w1.eps, 500);
      K.ask(q, {
        question: 'One prediction before the first week. With a random projection at n = 500, the worst distortion measured on this week’s 200 messages is 0.243, inside 0.3. What does the Johnson-Lindenstrauss lemma certify at n = 500?',
        options: [['5', 'Failure probability at most 5%'], ['50', 'Failure probability at most 50%'], ['none', 'Nothing: its bound is above 1'], ['exact', 'That the distortion is exactly 0.243']],
        right: 'none',
        hints: {
          5: 'Your 5% is what the manager asks for, not what the lemma gives at 500. Put n = 500 into the failure bound 2|Q|e^(−ε²n/6), with |Q| = 19,900 and ε = 0.3: what comes out?',
          50: 'Your 50% needs 2 · 19,900 · e^(−0.09 · 500/6) to be at most 0.5. Work out the exponent first: what is e to that power, times 39,800?',
          exact: 'Your 0.243 is what this one draw of W measured. The lemma is about the probability over draws of W, made before the messages arrive: what does it say about a draw you have not seen?',
        },
        explain: `At n = 500 the failure bound is 2 · 19,900 · e^(−7.5) ≈ ${b500.toFixed(1)}, and a probability bound above 1 promises nothing. The 0.243 is this draw being lucky, not a certificate. Now the weeks: certify each one at the fewest numbers that carry the promise.`,
        onSolved: () => { st.predicted = true; render(); },
        focusAfter: () => host.querySelector('[data-method]'),
      });
      buttons('methods', [['pca', 'PCA fitted on last week'], ['rp', 'Random projection']], 'method', v => {
        if (st.done || st.out) return;
        st.method = v; if (v === 'pca') st.n = Math.min(st.n, 199);
        st.last = null; render();
      });
      const setN = raw => {
        const max = st.method === 'pca' ? 199 : 2000, v = Math.round(Number(raw));
        if (!Number.isFinite(v)) return;
        st.n = clamp(v, 50, max);
        if (!st.done && !st.out) st.last = null;
        render();
      };
      $('n-range').addEventListener('input', () => setN($('n-range').value));
      $('n-num').addEventListener('change', () => setN($('n-num').value));
      $('n-num').addEventListener('keydown', e => { if (e.key === 'Enter') { setN($('n-num').value); submit(); } });
      $('submit').addEventListener('click', submit);
      $('redraw').addEventListener('click', () => {
        if (!st.last || !st.last.measured) return;
        st.drawNo += 1;
        st.last = { ...st.last, measured: measure(st.week, st.last.n, st.drawNo), drawNo: st.drawNo };
        animate(0.6); render();
      });
      $('advance').addEventListener('click', () => { st.wi += 1; goWeek(WEEKS[st.wi], false); });
      $('retry').addEventListener('click', () => goWeek(randomWeek(), st.extra));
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
