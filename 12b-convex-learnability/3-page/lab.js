/* Tooth drawing adapted from the iwrzwr visual archive, Compression Treaty (Pocket Machines). MIT License, Copyright (c) 2026 Kagan Yaldizkaya. */
(() => {
  const K = window.Kit, DATA = window.LAB_DATA;
  const root = document.documentElement;
  const size = k => parseFloat(getComputedStyle(root).getPropertyValue(k));
  const M = K.MINUS;
  const f = (v, d = 3) => K.fmt(v, d);
  const num = n => Math.round(n).toLocaleString('en-US');
  const R = DATA.R, GRID = DATA.grid, CASES = DATA.cases, STREAK = 3;
  const MS = [10, 100, 1000, 10000], DEC = 100, CAP = 1.25, WIDE = 4e6;
  const LOSS = { hinge: 'hinge', logistic2: 'base-2 logistic', square: 'square surrogate' };
  const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const sci = (v, d = 2) => {
    const e = Math.floor(Math.log10(Math.abs(v))), c = v / 10 ** e;
    return `${c.toFixed(d)} × 10${String(e).split('').map(ch => SUP[ch]).join('')}`;
  };
  const big = v => { const a = Math.abs(v), d = a >= 1e5 ? 0 : 1; return a >= 100 ? (v < 0 ? M : '') + a.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }) : null; };
  const fw = v => big(v) || (Math.abs(v) >= 1 ? f(v, 3) : v === 0 ? '0' : Math.abs(v) < 0.001 ? (v < 0 ? M : '') + sci(Math.abs(v)) : f(v, 4));
  const short = v => { const a = Math.abs(v), sg = v < 0 ? M : ''; return a >= 1e6 ? `${sg}${+(a / 1e6).toFixed(1)}M` : a >= 1e4 ? `${sg}${+(a / 1e3).toFixed(0)}k` : a >= 1 ? sg + num(a) : sg + String(+a.toPrecision(2)); };
  const fe = v => big(v) || f(v, 3);

  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const muOf = m => Math.log(100 / 99) / (2 * m);
  function world(m) {
    const mu = muOf(m), v1 = -mu * (1 - mu) / (1 + mu - mu * mu);
    const L1 = v => v * v / mu + (1 - mu) * (v + 1) ** 2, base = L1(v1);
    const e1 = v => L1(v) - base, e2 = v => (v + 1) ** 2;
    let lo = -0.5, hi = v1;
    for (let i = 0; i < 200; i++) { const mid = (lo + hi) / 2; if (e1(mid) > e2(mid)) lo = mid; else hi = mid; }
    const vs = (lo + hi) / 2;
    return { m, mu, v1, e1, e2, vs, best: Math.max(e1(vs), e2(vs)), pAll: (1 - mu) ** m };
  }
  const WORLDS = MS.map(world);

  const E0 = mode => (mode === 'free' ? -1 : -5);
  const wMin = mode => (mode === 'free' ? -WIDE : -1);
  const kOfAbs = (a, mode) => 1 + (Math.log10(a) - E0(mode)) * DEC;
  const kMin = mode => -Math.ceil(kOfAbs(-wMin(mode), mode) - 1e-9);
  const kMax = mode => Math.ceil(kOfAbs(1, mode) - 1e-9);
  function wAt(k, mode) {
    const a = Math.abs(k), s = Math.sign(k), e = E0(mode);
    const w = a < 1 ? s * a * 10 ** e : s * 10 ** (e + (a - 1) / DEC);
    return Math.max(wMin(mode), Math.min(1, w));
  }
  function kOf(w, mode) {
    if (w === 0) return 0;
    const a = Math.abs(w), e = E0(mode);
    return Math.sign(w) * (a < 10 ** e ? a / 10 ** e : kOfAbs(a, mode));
  }
  const vOf = (w, mode, mu) => (mode === 'free' ? w * mu : w);
  const wOf = (v, mode, mu) => (mode === 'free' ? v / mu : v);

  const floorOf = (cs, loss, i) => DATA.floors[String(cs.noise)][loss][i];
  const rhoOf = (loss, B) => (loss === 'hinge' ? R : loss === 'logistic2' ? R / Math.log(2) : 2 * R * (1 + R * B));
  const need = (fl, rho, B, t) => (fl >= t ? Infinity : Math.ceil((rho * B / (t - fl)) ** 2));

  function riskOf(w, noise, loss) {
    let s = 0;
    DATA.types.forEach(([x, y]) => {
      const z = y * (w[0] * x[0] + w[1] * x[1] + w[2] * x[2]);
      s += ((1 - noise) * loss(z) + noise * loss(-z)) / 8;
    });
    return s;
  }
  const zeroOne = z => (z <= 0 ? 1 : 0);
  const slope = { hinge: z => (z < 1 ? -1 : 0), logistic2: z => -1 / ((1 + Math.exp(z)) * Math.log(2)), square: z => -2 * (1 - z) };

  function sgd(cs, loss, B, m, seed) {
    const g = rng(seed), eta = B / (rhoOf(loss, B) * Math.sqrt(m));
    const w = [0, 0, 0], tot = [0, 0, 0];
    for (let t = 0; t < m; t++) {
      for (let j = 0; j < 3; j++) tot[j] += w[j];
      const [x, y0] = DATA.types[Math.min(7, Math.floor(g() * 8))], y = g() < cs.noise ? -y0 : y0;
      const d = slope[loss](y * (w[0] * x[0] + w[1] * x[1] + w[2] * x[2]));
      for (let j = 0; j < 3; j++) w[j] -= eta * d * y * x[j];
    }
    const wbar = tot.map(v => v / m);
    return { w: wbar, risk: riskOf(wbar, cs.noise, zeroOne) };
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
  const ease = u => 1 - (1 - Math.max(0, Math.min(1, u))) ** 3;

  function mount(host, mode) {
    host.replaceChildren(document.getElementById('cl-lab').content.cloneNode(true));
    const uid = `${host.id}-`, $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    const explore = mode === 'explore', canvas = $('stage');
    const st = explore
      ? { predicted: false, mi: 1, mode: 'free', w: -1, pinned: null, u: 1, from: null, shown: null }
      : { predicted: false, seq: 0, loss: 'hinge', Bi: 29, labels: '3,000', cert: null, failed: false, streak: 0, passes: [], solved: false, bad: false, u: 1 };

    const W = () => WORLDS[st.mi];

    function ticks(s, box, cands, X) {
      const { pen, c, ctx } = s, fig = size('--text-fig'), placed = [];
      pen.text('', 0, 0, { size: fig });
      cands.forEach(([k, label]) => {
        const x = X(k), tw = ctx.measureText(label).width;
        const al = x - tw / 2 < box.x - 30 ? 'left' : x + tw / 2 > box.x + box.w + 12 ? 'right' : 'center';
        const l = al === 'left' ? x : al === 'right' ? x - tw : x - tw / 2;
        if (x < box.x - 1 || x > box.x + box.w + 1 || placed.some(([pl, pr]) => l < pr + 10 && l + tw > pl - 10)) return;
        placed.push([l, l + tw]);
        pen.line([[x, box.y + box.h + 2], [x, box.y + box.h + 6]], c.soft, 1);
        pen.text(label, x, box.y + box.h + 20, { align: al, color: c.soft, size: fig });
      });
    }

    function plate(s, text, x, y, align, color) {
      const { pen, c, ctx } = s, fig = size('--text-fig');
      pen.text('', 0, 0, { size: fig, weight: 600 });
      const tw = ctx.measureText(text).width, l = align === 'right' ? x - tw : x;
      pen.rect(l - 3, y - fig, tw + 6, fig + 5, c.paper, 0.92);
      pen.text(text, x, y, { align, color, size: fig, weight: 600 });
    }

    function drawExplore(s) {
      const { pen, c, w, h } = s, fig = size('--text-fig'), wd = W(), mu = wd.mu, mode = st.mode;
      const box = { x: 44, y: 30, w: w - 60, h: h - 30 - 34 }, mid = box.y + box.h / 2, half = box.h / 2 - 4;
      const k0 = kMin(mode), k1 = kMax(mode);
      const X = k => box.x + box.w * (k - k0) / (k1 - k0);
      [0.5, 1].forEach(v => {
        [mid - 2 - half * v / CAP, mid + 2 + half * v / CAP].forEach(y => {
          pen.line([[box.x, y], [box.x + box.w, y]], c.rule, 1, [3, 4]);
          pen.text(f(v, 1), box.x - 6, y + 4, { align: 'right', color: c.soft, size: fig });
        });
      });
      pen.text(w >= 480 ? 'excess: D₁ above the line, D₂ below' : 'D₁ above, D₂ below', box.x - 30, box.y - 14, { align: 'left', color: c.soft, size: fig });
      const n = Math.max(2, Math.floor(box.w / 4)), up = new Float64Array(n), down = new Float64Array(n);
      for (let i = 0; i < n; i++) {
        const v = vOf(wAt(k0 + (k1 - k0) * i / (n - 1), mode), mode, mu);
        up[i] = Math.min(wd.e1(v), CAP * 1.02); down[i] = Math.min(wd.e2(v), CAP * 1.02);
      }
      const from = st.from && st.from.up.length === n ? st.from : null, u = st.u;
      const shownUp = from ? up.map((t, i) => from.up[i] + (t - from.up[i]) * ease(u)) : up;
      const shownDown = from ? down.map((t, i) => from.down[i] + (t - from.down[i]) * ease((u - 0.25) / 0.75)) : down;
      st.shown = { up: shownUp, down: shownDown };
      for (let i = 0; i < n; i++) {
        const x = box.x + box.w * i / (n - 1), a = shownUp[i], b = shownDown[i], upWins = a >= b;
        const ha = half * Math.min(a, CAP) / CAP, hb = half * Math.min(b, CAP) / CAP;
        pen.rect(x - 0.5, mid - 2 - ha, 1.5, ha, c.ink, upWins ? 0.85 : 0.22);
        pen.rect(x - 0.5, mid + 2, 1.5, hb, c.soft, upWins ? 0.25 : 0.9);
        if (a > CAP) pen.rect(x - 0.5, mid - 2 - half - 3, 1.5, 1.5, c.ink, 0.6);
        if (b > CAP) pen.rect(x - 0.5, mid + 2 + half + 2, 1.5, 1.5, c.soft, 0.6);
      }
      pen.line([[box.x, mid], [box.x + box.w, mid]], c.ink, 1);
      const cut = wOf(-0.5, mode, mu), cand = [[k0, short(wMin(mode))], [k1, '1'], [0, '0'], [kOf(cut, mode), 'cut']];
      (mode === 'free' ? [1e6, 1e5, 1e4, 1000, 100, 10, 1] : [0.1, 0.01, 0.001, 1e-4]).forEach(a => cand.push([kOf(-a, mode), short(-a)]));
      ticks(s, { ...box, h: box.h + 2 }, cand, X);
      const cutX = X(kOf(cut, mode));
      pen.line([[cutX, box.y], [cutX, box.y + box.h]], c.soft, 1, [2, 3]);
      if (st.pinned && st.pinned.mode === mode) {
        const p = st.pinned, pw = WORLDS[p.mi], pts1 = [], pts2 = [];
        for (let i = 0; i < n; i += 2) {
          const v = vOf(wAt(k0 + (k1 - k0) * i / (n - 1), mode), mode, pw.mu), x = box.x + box.w * i / (n - 1);
          pts1.push([x, mid - 2 - half * Math.min(pw.e1(v), CAP) / CAP]);
          pts2.push([x, mid + 2 + half * Math.min(pw.e2(v), CAP) / CAP]);
        }
        pen.line(pts1, c.input, 1.5, [4, 3]); pen.line(pts2, c.input, 1.5, [4, 3]);
        const px = X(kOf(p.w, mode));
        pen.line([[px, box.y - 4], [px, box.y + box.h + 4]], c.input, 1.5, [5, 4]);
      }
      if (st.predicted) {
        const bx = X(kOf(wOf(wd.vs, mode, mu), mode)), by = box.y + box.h + 3;
        s.ctx.fillStyle = c.ink; s.ctx.beginPath(); s.ctx.moveTo(bx - 6, by + 9); s.ctx.lineTo(bx, by); s.ctx.lineTo(bx + 6, by + 9); s.ctx.closePath(); s.ctx.fill();
      }
      const v = vOf(st.w, mode, mu), cx = X(kOf(st.w, mode)), e1 = wd.e1(v), e2 = wd.e2(v), one = e1 >= e2;
      pen.line([[cx, box.y - 4], [cx, box.y + box.h + 4]], c.input, 2);
      const len = half * Math.min(one ? e1 : e2, CAP) / CAP;
      if (u >= 1) pen.rect(cx - 2, one ? mid - 2 - len : mid + 2, 4, len, c.accent, 1);
      const right = cx > box.x + box.w * 0.6, al = right ? 'right' : 'left', tx = right ? cx - 8 : cx + 8;
      plate(s, `${one ? 'D₁' : 'D₂'} charges ${fe(one ? e1 : e2)}`, tx, one ? mid + 2 + 18 : mid - 2 - 8, al, c.accentInk);
    }

    function drawFix(s) {
      const { pen, c, w, h } = s, fig = size('--text-fig'), cs = CASES[st.seq % CASES.length];
      const box = { x: 44, y: 26, w: w - 60, h: h - 26 - 40 }, YM = 0.6;
      const Y = v => box.y + box.h * (1 - Math.min(v, YM) / YM);
      [0, 0.2, 0.4, 0.6].forEach(v => {
        pen.line([[box.x, Y(v)], [box.x + box.w, Y(v)]], c.rule, 1, v ? [3, 4] : []);
        pen.text(f(v, 1), box.x - 6, Y(v) + 4, { align: 'right', color: c.soft, size: fig });
      });
      const n = GRID.length, pitch = box.w / n, X = i => box.x + pitch * (i + 0.5), tw = Math.max(1.5, Math.min(6, pitch * 0.38));
      const cert = st.cert && st.cert.loss === st.loss ? st.cert : null;
      const pass = cert && cert.kind === 'pass' && cert.Bi === st.Bi;
      pen.rect(X(st.Bi) - pitch / 2, box.y, pitch, box.h, pass ? c.okSoft : c.inputSoft, 0.8);
      for (let i = 0; i < n; i++) {
        const fl = floorOf(cs, st.loss, i), x = X(i), mine = i === st.Bi;
        const col = mine && pass ? c.ok : c.soft;
        pen.rect(x - tw / 2, Y(Math.min(fl, cs.target)), tw, Y(0) - Y(Math.min(fl, cs.target)), col, mine ? 1 : 0.7);
        if (fl > cs.target) pen.rect(x - tw / 2, Y(fl), tw, Y(cs.target) - Y(fl), c.accent, mine ? 1 : 0.8);
        if (fl > YM) pen.rect(x - tw / 2, box.y - 4, tw, 2, c.accent, 0.8);
        if (cert) {
          const B = GRID[i], est = rhoOf(cert.loss, B) * B / Math.sqrt(cert.m) * ease((st.u * 1.4) - i / (n * 2.5));
          const lo = Math.max(0, cs.target - est);
          pen.rect(x - tw / 2, Y(cs.target), tw, Y(lo) - Y(cs.target), mine && pass ? c.ok : c.ink, mine ? 1 : 0.75);
          if (fl > lo && lo < cs.target) pen.rect(x - tw / 2 - 1, Y(Math.min(fl, cs.target)), tw + 2, Y(lo) - Y(Math.min(fl, cs.target)), c.accent, 1);
        }
      }
      pen.line([[box.x, Y(cs.target)], [box.x + box.w, Y(cs.target)]], c.ink, 1.5, [6, 4]);
      pen.line([[box.x, Y(cs.noise)], [box.x + box.w, Y(cs.noise)]], c.soft, 1.5, [1.5, 3]);
      plate(s, `target ${f(cs.target, 2)}`, box.x + box.w, Y(cs.target) - 6, 'right', c.ink);
      plate(s, `best 0-1 risk ${f(cs.noise, 2)}`, box.x + box.w, Y(cs.noise) - 5, 'right', c.soft);
      pen.text(`${LOSS[st.loss]} risk`, box.x - 30, box.y - 12, { align: 'left', color: c.soft, size: fig });
      [0, 9, 19, 29, 39].concat(w >= 480 ? [4, 14, 24, 34] : []).forEach(i => {
        pen.line([[X(i), box.y + box.h], [X(i), box.y + box.h + 4]], c.soft, 1);
        pen.text(f(GRID[i], 1), X(i), box.y + box.h + 17, { color: c.soft, size: fig });
      });
      pen.text('norm bound B', box.x + box.w / 2, box.y + box.h + 34, { color: c.soft, size: fig });
      pen.line([[X(st.Bi), box.y - 2], [X(st.Bi), box.y + box.h + 2]], c.input, 2);
    }

    const stage = K.stage(canvas, s => (explore ? drawExplore(s) : drawFix(s)), { height: w => (explore ? (w < 560 ? 300 : 280) : (w < 560 ? 300 : 290)) });
    const loop = K.loop(host, dt => {
      st.u = Math.min(1, st.u + dt / 1.1);
      stage.redraw();
      if (st.u >= 1) { loop.stop(); st.from = null; render(); }
    });
    function animate(keep) {
      if (explore && keep) st.from = st.shown ? { up: Float64Array.from(st.shown.up), down: Float64Array.from(st.shown.down) } : null;
      if (K.reduced.matches) { st.u = 1; st.from = null; return; }
      st.u = 0; loop.start();
      clearTimeout(st.safety);
      st.safety = setTimeout(() => { if (st.u < 1) { st.u = 1; st.from = null; loop.stop(); render(); } }, 1800);
    }

    function exploreWhy() {
      if (!st.predicted) return 'Answer the question above to open the lab. It starts on the proof’s case: m = 100 and the unbounded class, with ŵ = −1, the best weight of world D₁.';
      const wd = W(), mu = wd.mu, free = st.mode === 'free', v = vOf(st.w, st.mode, mu), e1 = wd.e1(v), e2 = wd.e2(v);
      const ks = kOf(wOf(wd.vs, st.mode, mu), st.mode), near = Math.abs(kOf(st.w, st.mode) - ks) <= 1.5;
      const parts = [];
      if (st.w <= wMin(st.mode)) parts.push(`The left end, ŵ = ${fw(st.w)}. The rare example z₁ alone costs ${fe(free ? mu * st.w ** 2 : st.w ** 2 / mu)}, so the adversary picks D₁.`);
      else if (v < -0.5) parts.push(`Left of the cut, ŵ < ${free ? '−1/(2μ)' : '−1/2'}: the rare example z₁ alone costs more than 1/(4μ) = ${fe(1 / (4 * mu))}, so the adversary picks D₁, charging ${fe(e1)}.`);
      else if (near) parts.push(`You are at the best point: D₁ charges ${fe(e1)} and D₂ ${fe(e2)}. A step either way makes one of them charge more, so ${fe(wd.best)} is the least the adversary can be held to.`);
      else if (v < wd.vs) parts.push(`Right of the cut but left of the best point, D₁ still charges more: ${fe(e1)} against D₂’s ${fe(e2)}. The rare example is still the adversary’s better weapon.`);
      else if (st.w < 0) parts.push(`Right of the best point, D₂ charges more: ${fe(e2)}, because the everyday example z₂ wants ŵ = ${free ? '−1/μ' : '−1'} and you are far from it. D₁ charges only ${fe(e1)}.`);
      else if (st.w === 0) parts.push(`ŵ = 0: D₂ charges ${fe(e2)}, the whole loss of z₂.`);
      else parts.push(`A positive ŵ moves away from both worlds’ best weights: D₂ charges ${fe(e2)}.`);
      parts.push(`The learner was asked to stay within ε = 0.01; at m = ${num(wd.m)} the least the adversary can be held to is ${fe(wd.best)}.`);
      if (!free) parts.push(`In the bounded class the damage sits in the example: z₁ = (1/μ, 0) makes the loss as steep as 2/μ² = ${sci(2 / (mu * mu))} on the class.`);
      return parts.join(' ');
    }

    function exploreRender() {
      const on = st.predicted, wd = W(), mu = wd.mu, free = st.mode === 'free', mode = st.mode;
      $('m').value = String(st.mi); $('m-out').textContent = num(wd.m);
      $('w').min = String(kMin(mode)); $('w').max = String(kMax(mode)); $('w').value = String(Math.round(kOf(st.w, mode)));
      $('w-out').textContent = fw(st.w);
      $('w-lo').textContent = mode === 'free' ? fw(wMin(mode)) : `${M}1`; $('w-hi').textContent = '1';
      $('w').setAttribute('aria-valuetext', `ŵ = ${fw(st.w)}`);
      ['m', 'w', 'pin', 'reset'].forEach(k => { $(k).disabled = !on; });
      host.querySelectorAll('[data-mode]').forEach(b => { b.disabled = !on; b.setAttribute('aria-pressed', String(b.dataset.mode === mode)); });
      $('key-pin').hidden = !(st.pinned && st.pinned.mode === mode); $('key-best').hidden = !on;
      const v = vOf(st.w, mode, mu), e1 = wd.e1(v), e2 = wd.e2(v), one = e1 >= e2;
      const lines = [];
      if (!on) lines.push(div(['locked until you predict']));
      else {
        lines.push(div([`m = ${num(wd.m)} · μ = ${sci(mu)} · all m are z₂ under D₁ with probability ${f(wd.pAll, 3)}`]));
        lines.push(div([`D₁’s best weight ${fw(wOf(wd.v1, mode, mu))} · the cut ${fw(wOf(-0.5, mode, mu))}`]));
        lines.push(div([`ŵ = ${fw(st.w)} · D₁ excess ${fe(e1)} · D₂ excess ${fe(e2)}`]));
        lines.push(div(['adversary picks ', ['span', `${one ? 'D₁' : 'D₂'}: excess ${fe(one ? e1 : e2)}`, 'changed']]));
        lines.push(div([`best you can do: ${fe(wd.best)} at ŵ = ${fw(wOf(wd.vs, mode, mu))}`]));
        if (!free) lines.push(div([`loss slope bound on the class 2/μ² = ${sci(2 / (mu * mu))}`]));
      }
      $('result').replaceChildren(...lines);
      $('why').textContent = exploreWhy();
      $('compare').hidden = !st.pinned;
      if (st.pinned) {
        const p = st.pinned, pw = WORLDS[p.mi], pv = vOf(p.w, p.mode, pw.mu);
        $('compare').textContent = `Pinned: m = ${num(pw.m)}, ${p.mode === 'free' ? 'unbounded' : 'bounded'}, ŵ = ${fw(p.w)}, the adversary charges ${fe(Math.max(pw.e1(pv), pw.e2(pv)))}, best possible ${fe(pw.best)}. Now: m = ${num(wd.m)}, ${free ? 'unbounded' : 'bounded'}, ŵ = ${fw(st.w)}, the adversary charges ${fe(Math.max(e1, e2))}, best possible ${fe(wd.best)}.${p.mode !== mode ? ' The pinned teeth show only on their own class.' : ''}`;
      }
      canvas.setAttribute('aria-label', on ? `Two rows of teeth over ŵ for m = ${num(wd.m)}, ${free ? 'unbounded' : 'bounded'} class. At your ŵ = ${fw(st.w)}, D₁ charges ${fe(e1)} and D₂ charges ${fe(e2)}; the adversary picks ${one ? 'D₁' : 'D₂'}. The best you can do is ${fe(wd.best)}.` : 'The two-worlds game, locked until you predict.');
    }

    function judge(cs, m) {
      const B = GRID[st.Bi], fl = floorOf(cs, st.loss, st.Bi), rho = rhoOf(st.loss, B);
      const est = rho * B / Math.sqrt(m), bound = fl + est, n = need(fl, rho, B, cs.target);
      const base = { loss: st.loss, Bi: st.Bi, B, m, fl, rho, est, bound, n };
      if (m > cs.budget) return { ...base, kind: 'budget' };
      if (fl >= cs.target) return { ...base, kind: 'floor' };
      if (bound > cs.target + 1e-12) {
        if (n > cs.budget) {
          let bi = 0;
          GRID.forEach((b, i) => { if (need(floorOf(cs, st.loss, i), rhoOf(st.loss, b), b, cs.target) < need(floorOf(cs, st.loss, bi), rhoOf(st.loss, GRID[bi]), GRID[bi], cs.target)) bi = i; });
          return { ...base, kind: st.Bi > bi ? 'large' : 'small' };
        }
        return { ...base, kind: 'few' };
      }
      if (m > Math.floor(n * 1.02)) return { ...base, kind: 'waste' };
      return { ...base, kind: 'pass' };
    }

    const parseN = v => { const t = String(v).trim().replace(/,/g, ''); return /^\d+$/.test(t) ? Number(t) : NaN; };

    function certify() {
      const cs = CASES[st.seq % CASES.length], m = parseN(st.labels);
      if (!(m >= 1)) { st.bad = true; render(); return; }
      const v = judge(cs, m);
      v.first = !st.failed;
      if (v.kind === 'pass') {
        v.sim = sgd(cs, v.loss, v.B, m, 7919 * (st.seq + 1) + 31 * st.passes.length);
        if (v.first) st.streak++; else st.streak = 0;
        st.passes.push({ week: st.seq + 1, cs, ...v });
        if (st.streak >= STREAK) st.solved = true;
      } else { st.failed = true; st.streak = 0; }
      st.cert = v;
      animate();
      render();
    }

    function fixWhy() {
      const cs = CASES[st.seq % CASES.length], v = st.cert;
      if (!st.predicted) return 'Answer the question above to unlock the certificate.';
      if (st.bad) return `Type a whole number of labels, at least 1. The budget is ${num(cs.budget)}.`;
      if (!v) return 'Choose a surrogate and B, read the floor and ρ above, work out how many labels the certificate needs, and write it. The estimation term and the bound appear only once you write it; a wrong certificate restarts the streak.';
      if (st.u < 1) return '';
      const again = ' Not signed, so the streak starts again.';
      const room = cs.target - v.fl;
      if (v.kind === 'budget') return `The budget is ${num(cs.budget)} labels and your certificate buys ${num(v.m)}.${again}`;
      if (v.kind === 'floor') return `No label budget can help: even the best hypothesis in your ball has ${LOSS[v.loss]} risk ${f(v.fl, 4)}, above the target ${f(cs.target, 2)}.${again}`;
      if (v.kind === 'large') return `Your ball is so large that the label budget cannot pay for it: ${v.m === cs.budget ? `with all ${num(cs.budget)} labels` : `even with all ${num(cs.budget)} labels, not just your ${num(v.m)},`} ρB/√m is ${f(v.rho * v.B / Math.sqrt(cs.budget), 4)}, more than the ${f(room, 4)} your floor ${f(v.fl, 4)} leaves below the target.${again}`;
      if (v.kind === 'small') return `Your ball is too small to reach low surrogate risk: its floor ${f(v.fl, 4)} leaves only ${f(room, 4)} below the target, and even all ${num(cs.budget)} labels leave ρB/√m = ${f(v.rho * v.B / Math.sqrt(cs.budget), 4)}, more than that.${again}`;
      if (v.kind === 'few') return `Your certificate says ${f(v.bound, 4)}, above the target ${f(cs.target, 2)}: at ${num(v.m)} labels the estimation term ρB/√m is ${f(v.est, 4)}, more than the ${f(room, 4)} your floor leaves. This ball can meet the target within the budget, with more labels.${again}`;
      if (v.kind === 'waste') return `Your certificate holds, ${f(v.bound, 4)} ≤ ${f(cs.target, 2)}, but it buys more labels than it needs: at ${num(v.m)} labels the estimation term is ${f(v.est, 4)}, well inside the ${f(room, 4)} of room. Operations buys the fewest that make it hold, give or take 2%.${again}`;
      const head = `Signed: the expected 0-1 risk on fresh mail is at most ${f(v.fl, 4)} + ${f(v.est, 4)} = ${f(v.bound, 4)} ≤ ${f(cs.target, 2)}, with ${num(v.m)} labels. Stochastic gradient descent on ${num(v.m)} fresh labels from this week’s mail, step B/(ρ√m), averaged, gives a filter whose actual 0-1 risk is ${f(v.sim.risk, 3)}: the bound is loose, and it held.`;
      if (st.solved) return head;
      if (!v.first) return `${head} This week had a wrong certificate first, so it does not count toward the streak; the next week starts it again.`;
      return `${head} ${st.streak} of ${STREAK} in a row.`;
    }

    let counting = 0;
    function countDown(el, from, to, id) {
      if (el.dataset.run === String(id)) return;
      el.dataset.run = String(id);
      cancelAnimationFrame(counting);
      if (K.reduced.matches) { el.textContent = num(to); return; }
      const t0 = performance.now(), span = 1100;
      const step = now => {
        const u = Math.min(1, (now - t0) / span), e = 1 - (1 - u) ** 3;
        el.textContent = num(from + (to - from) * e);
        if (u < 1) counting = requestAnimationFrame(step);
      };
      counting = requestAnimationFrame(step);
    }

    function fixRender() {
      const cs = CASES[st.seq % CASES.length], on = st.predicted, v = st.cert, done = v && v.kind === 'pass';
      const B = GRID[st.Bi], fl = floorOf(cs, st.loss, st.Bi), rho = rhoOf(st.loss, B);
      $('task-text').textContent = `Week ${st.seq + 1}: users flip ${Math.round(cs.noise * 100)}% of labels. Operations wants a written bound, before training, that the expected 0-1 risk on fresh mail is at most ${f(cs.target, 2)}, with at most ${num(cs.budget)} labels.`;
      $('task-rules').textContent = 'The certificate is the floor plus ρB/√m. Labels cost money, so operations buys the fewest that make the certificate hold, give or take 2%. Three weeks in a row, each signed on the first try, and the filter ships for good.';
      $('fix-note').textContent = `The world is the eight message types, each with probability 1/8, with ${Math.round(cs.noise * 100)}% of labels flipped. The floor is the best surrogate risk in the ball ‖w‖ ≤ B, computed exactly. ρ is your surrogate’s Lipschitz constant over the ball: R = √21 for the hinge, R/log 2 for the base-2 logistic loss, and 2R(1 + RB) for the square surrogate, whose slope grows with the score.`;
      $('streak').textContent = st.solved ? `Signed in a row: ${STREAK} of ${STREAK}.` : `Week ${st.seq + 1} · signed in a row: ${st.streak} of ${STREAK}`;
      host.querySelectorAll('[data-loss]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.loss === st.loss)); b.disabled = !on || done; });
      $('B').value = String(st.Bi + 1); $('B-out').textContent = f(B, 1); $('B').disabled = !on || done;
      $('B').setAttribute('aria-valuetext', `B = ${f(B, 1)}, floor ${f(fl, 4)}`);
      const el = $('labels'); if (el.value !== st.labels) el.value = st.labels; el.disabled = !on || done; el.setAttribute('aria-invalid', String(Boolean(on && st.bad)));
      $('certify').disabled = !on || done;
      $('live').textContent = on ? `${LOSS[st.loss]} · B = ${f(B, 1)} · floor ${f(fl, 4)} · ρ = ${f(rho, 3)} · best possible 0-1 risk ${f(cs.noise, 2)}` : '';
      $('advance').hidden = !(done && !st.solved);
      $('another').hidden = !st.solved;
      $('reset').disabled = !on || done;
      const lines = [];
      if (!on) lines.push(div(['locked until you predict']));
      else if (v && st.u >= 1) {
        lines.push(div([`${LOSS[v.loss]} · B = ${f(v.B, 1)} · ${num(v.m)} labels`]));
        lines.push(div([`floor ${f(v.fl, 4)} + ρB/√m ${f(v.est, 4)} = certified ${f(v.bound, 4)} · target ${f(cs.target, 2)}`]));
        lines.push(v.kind === 'pass' ? div([['span', `signed · actual 0-1 risk of the trained filter ${f(v.sim.risk, 3)}`, 'k-pass']])
          : div([['span', { budget: 'not signed: over the label budget', floor: 'not signed: the floor is above the target', large: 'not signed: the ball is too large for the budget', small: 'not signed: the ball is too small', few: 'not signed: too few labels for this ball', waste: 'not signed: more labels than the certificate needs' }[v.kind], 'changed']]));
      } else lines.push(div(['no certificate written this week yet']));
      $('result').replaceChildren(...lines);
      $('why').textContent = fixWhy();
      $('win').hidden = !st.solved;
      if (st.solved) {
        const last = st.passes.slice(-STREAK), lp = last[last.length - 1];
        $('win-weeks').textContent = `Three weeks in a row, each signed on the first try: ${last.map(p => `week ${p.week}, ${LOSS[p.loss]} with B = ${f(p.B, 1)} and ${num(p.m)} labels, certified ${f(p.bound, 3)}`).join('; ')}.`;
        $('win-budget').textContent = num(lp.cs.budget);
        countDown($('win-now'), lp.cs.budget, lp.m, st.passes.length);
        $('win-story').textContent = `The filter trained on week ${lp.week}’s ${num(lp.m)} labels makes mistakes on ${f(lp.sim.risk, 3)} of fresh mail, under the ${f(lp.bound, 3)} written before training. Operations signs: the promise is about next month’s mail and about mistakes, the two things the old certificate could not say.`;
        document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' }));
      }
      canvas.setAttribute('aria-label', `Floors of the ${LOSS[st.loss]} for B from 0.1 to 4.0 against the target ${f(cs.target, 2)}; your B = ${f(B, 1)} has floor ${f(fl, 4)}.${v && st.u >= 1 ? ` Certificate at ${num(v.m)} labels: ${f(v.bound, 4)}, ${v.kind === 'pass' ? 'signed' : 'not signed'}.` : ''}`);
    }

    function render() { if (explore) exploreRender(); else fixRender(); stage.resize(); }

    if (explore) {
      $('key-fix').hidden = true;
      ['task', 'fix-controls', 'advance', 'another', 'win'].forEach(k => { $(k).hidden = true; });
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      K.ask(q, {
        question: 'Predict first. At m = 100 the smallest excess the adversary can force is about 0.99. Give the learner ten times more labels, m = 1,000. Does that number fall below 0.1, fall to about 0.5, or stay about the same?',
        options: [['low', 'It falls below 0.1'], ['half', 'It falls to about 0.5'], ['same', 'It stays about the same']],
        right: 'same',
        hints: {
          low: 'The adversary chooses μ after seeing m: μ = log(100/99)/(2m), so ten times more labels make z₁ ten times rarer. How likely are 1,000 draws to show z₁ even once?',
          half: 'Halfway would need the extra labels to catch the rare example about half the time. With μ = log(100/99)/(2m), the chance that m draws all miss z₁ is (1 − μ)^m. Is that near 0.5 at m = 1,000?',
        },
        explain: 'It rises slightly, from 0.986 to 0.996. Ten times more labels let the adversary pick a z₁ ten times rarer, μ = 5.03 × 10⁻⁶, and all 1,000 examples are still z₂ with probability 0.995. Slide m and watch the best point.',
        onSolved: () => { st.predicted = true; document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act1' })); render(); },
        focusAfter: () => $('w'),
      });
      $('m').addEventListener('input', () => {
        const mi = Number($('m').value);
        if (mi === st.mi) return;
        st.mi = mi; animate(true); render();
      });
      $('w').addEventListener('input', () => { st.w = wAt(Number($('w').value), st.mode); render(); });
      host.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => {
        if (b.dataset.mode === st.mode) return;
        const mu = W().mu, v = vOf(st.w, st.mode, mu);
        st.mode = b.dataset.mode; st.w = Math.max(wMin(st.mode), Math.min(1, wOf(v, st.mode, mu)));
        st.from = null; st.u = 1; render();
      }));
      $('pin').addEventListener('click', () => { st.pinned = { mi: st.mi, mode: st.mode, w: st.w }; render(); });
      $('reset').addEventListener('click', () => { Object.assign(st, { mi: 1, mode: 'free', w: -1, pinned: null, u: 1, from: null }); render(); $('reset').focus(); });
    } else {
      $('key-ex').hidden = true; $('key-fix').hidden = false;
      ['explore-controls', 'pin', 'jump'].forEach(k => { $(k).hidden = true; });
      ['task', 'fix-controls'].forEach(k => { $(k).hidden = false; });
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      K.ask(q, {
        question: 'One prediction before your first certificate. In this week’s world the hinge floor is 0.2238 at B = 1.5 and 0.1625 at B = 3, and with 3,000 labels B = 1.5 certifies 0.349. What does doubling the ball to B = 3 certify with the same 3,000 labels?',
        options: [['029', 'About 0.29: the lower floor wins'], ['035', 'About 0.35: the two changes cancel'], ['041', 'About 0.41: over the 0.36 target'], ['066', 'About 0.66: far over the target']],
        right: '041',
        hints: {
          '029': '0.1625 + 0.1255 keeps the estimation term of B = 1.5. The term is ρB/√m: what happens to it when B doubles?',
          '035': 'The floor falls by 0.0613. By how much does ρB/√m rise when B goes from 1.5 to 3, with ρ = √21 and m = 3,000 unchanged?',
          '066': 'That charges four times 0.1255, as if the term grew with B². The term is ρB/√m: B appears once.',
        },
        explain: 'The floor falls by 0.0613, but the estimation term ρB/√m doubles, from 0.1255 to 0.2510: 0.1625 + 0.2510 = 0.4135, over the target. A bigger ball is not always better. Each week brings a new world and a new target; find the ball and the label count that operations will sign.',
        onSolved: () => { st.predicted = true; render(); },
        focusAfter: () => $('B'),
      });
      const clear = () => { st.bad = false; if (st.cert && st.cert.kind !== 'pass') st.cert = null; render(); };
      $('labels').addEventListener('input', () => { st.labels = $('labels').value; clear(); });
      $('labels').addEventListener('keydown', e => { if (e.key === 'Enter' && !$('certify').disabled) certify(); });
      $('B').addEventListener('input', () => { st.Bi = Number($('B').value) - 1; st.bad = false; render(); });
      host.querySelectorAll('[data-loss]').forEach(b => b.addEventListener('click', () => { st.loss = b.dataset.loss; clear(); }));
      $('certify').addEventListener('click', certify);
      const load = () => { const cs = CASES[st.seq % CASES.length]; Object.assign(st, { loss: 'hinge', Bi: 29, labels: num(cs.budget), cert: null, failed: false, bad: false, u: 1 }); };
      $('advance').addEventListener('click', () => { st.seq++; load(); render(); $('B').focus(); });
      $('another').addEventListener('click', () => { st.seq = STREAK * (Math.floor(st.seq / STREAK) + 1); Object.assign(st, { streak: 0, solved: false, passes: [] }); load(); render(); $('B').focus(); });
      $('reset').addEventListener('click', () => { const cs = CASES[st.seq % CASES.length]; Object.assign(st, { loss: 'hinge', Bi: 29, labels: num(cs.budget), bad: false, u: 1 }); if (st.cert && st.cert.kind !== 'pass') st.cert = null; render(); $('reset').focus(); });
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
