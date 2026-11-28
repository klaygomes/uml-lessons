/* Travel and strata drawing adapted from the iwrzwr visual archive, Clipped Travel (Control Laws) and Revision Strata (Signal Translations). MIT License, Copyright (c) 2026 Kagan Yaldizkaya. */
(() => {
  const K = window.Kit, MINUS = K.MINUS, DATA = window.LAB_DATA;
  const root = document.documentElement;
  const size = k => parseFloat(getComputedStyle(root).getPropertyValue(k));
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ease = u => 1 - (1 - u) ** 3;
  const LADDER = DATA.ladder, BETA = DATA.beta, WEEKS = 4, SEED = 4, START_LAM = 0.1, START_M = 200;
  const SUPER = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const num = v => v.toLocaleString('en-US');
  const lamText = l => (l === 0 ? '0' : String(l));
  const f4 = v => K.fmt(v, 4);

  function sig(v, n = 2) {
    if (!(v > 0)) return '0';
    const d = Math.max(0, n - 1 - Math.floor(Math.log10(v)));
    return v.toFixed(d);
  }
  function sci(v) {
    if (Math.abs(v) < 1e-15) return '0';
    if (Math.abs(v) >= 0.001) return (v < 0 ? MINUS : '') + sig(Math.abs(v), 2);
    const e = Math.floor(Math.log10(Math.abs(v))), mant = Math.abs(v) / 10 ** e;
    const m = mant.toFixed(1) === '10.0' ? '1.0' : mant.toFixed(1), ee = mant.toFixed(1) === '10.0' ? e + 1 : e;
    return `${v < 0 ? MINUS : ''}${m} × 10${String(ee).split('').map(c => SUPER[c]).join('')}`;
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
  function draw(r) {
    const y = r() < 0.5 ? 1 : -1, s = r() < 0.8 ? 1 : -1, f = 0.4 * y * s;
    return { x: Array.from({ length: 5 }, () => f + (r() < 0.5 ? 0.04 : -0.04)), y, agrees: s > 0 };
  }
  function stats(list) {
    const A = Array.from({ length: 5 }, () => [0, 0, 0, 0, 0]), b = [0, 0, 0, 0, 0];
    list.forEach(z => { for (let j = 0; j < 5; j++) { b[j] += z.y * z.x[j]; for (let k = 0; k < 5; k++) A[j][k] += z.x[j] * z.x[k]; } });
    return { A, b };
  }
  function swapStats({ A, b }, out, inn) {
    return {
      A: A.map((row, j) => row.map((v, k) => v - out.x[j] * out.x[k] + inn.x[j] * inn.x[k])),
      b: b.map((v, j) => v - out.y * out.x[j] + inn.y * inn.x[j]),
    };
  }
  function solve(M, v) {
    const n = v.length, a = M.map((row, i) => [...row, v[i]]);
    for (let c = 0; c < n; c++) {
      let p = c;
      for (let r = c + 1; r < n; r++) if (Math.abs(a[r][c]) > Math.abs(a[p][c])) p = r;
      if (Math.abs(a[p][c]) < 1e-12) return null;
      [a[c], a[p]] = [a[p], a[c]];
      for (let r = c + 1; r < n; r++) { const q = a[r][c] / a[c][c]; for (let k = c; k <= n; k++) a[r][k] -= q * a[c][k]; }
    }
    const w = new Array(n).fill(0);
    for (let r = n - 1; r >= 0; r--) { let s = a[r][n]; for (let k = r + 1; k < n; k++) s -= a[r][k] * w[k]; w[r] = s / a[r][r]; }
    return w;
  }
  const ridge = ({ A, b }, lam, m) => solve(A.map((row, j) => row.map((v, k) => v + (j === k ? 2 * lam * m : 0))), b);
  const dist = (u, v) => Math.sqrt(u.reduce((s, a, i) => s + (a - v[i]) ** 2, 0));
  const loss = (w, z) => (w.reduce((s, a, i) => s + a * z.x[i], 0) - z.y) ** 2 / 2;
  const mean = list => list.reduce((a, b) => a + b, 0) / list.length;
  const plus = (a, b) => `${sci(a)} ${b < 0 ? MINUS : '+'} ${sci(Math.abs(b))}`;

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

  function diamond(pen, x, y, r, color, alpha = 1) { pen.line([[x - r, y], [x, y - r], [x + r, y], [x, y + r], [x - r, y]], color, 1.25, [], alpha); }
  function arrowHead(pen, x, y, color) { pen.line([[x - 6, y - 4], [x, y], [x - 6, y + 4]], color, 1.5); }
  function label(s, text, x, y, { color, align = 'center', size: sz, weight = 400, font = 'mono', min = 4, max } = {}) {
    const { ctx } = s, fam = getComputedStyle(root).getPropertyValue(font === 'mono' ? '--font-mono' : '--font-ui').trim();
    ctx.font = `${weight} ${sz}px ${fam}`;
    const w = ctx.measureText(text).width, hi = (max ?? s.w - 4);
    let left = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
    left = clamp(left, min, hi - w);
    s.pen.text(text, left, y, { align: 'left', color, size: sz, font, weight });
  }

  function mount(host, mode) {
    host.replaceChildren(document.getElementById('sc-lab').content.cloneNode(true));
    const uid = `${host.id}-`, $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    const explore = mode === 'explore', canvas = $('stage');
    const st = explore
      ? { predicted: false, seed: SEED, m: START_M, li: LADDER.indexOf(START_LAM), cur: null, hist: new Map(), pinned: null, anim: null, swaps: 0 }
      : { predicted: false, ci: 0, round: 0, weeks: 0, points: [[], []], signed: [null, null], last: null, out: false, solved: false, li: 0, u: 1, won: [] };

    if (explore) {
      st.reseed = () => {
        const r = rng32(st.seed);
        st.all = Array.from({ length: 2000 }, () => draw(r));
        st.swapRng = rng32(st.seed * 7919 + 13);
        st.base = stats(st.all.slice(0, st.m));
      };
      st.reseed();
    }

    const lamNow = () => LADDER[st.li];
    const key = () => `${st.m}|${lamNow()}`;

    function computeSwap(sw) {
      const lam = lamNow(), m = st.m, S = st.base, S2 = swapStats(S, sw.out, sw.inn);
      const w = ridge(S, lam, m), v = ridge(S2, lam, m), delta = dist(v, w);
      const dI = loss(v, sw.out) - loss(w, sw.out), dZ = loss(w, sw.inn) - loss(v, sw.inn);
      const rhs = (dI + dZ) / m, lhs = lam * delta * delta, e0 = solve(S.A, S.b), e1 = solve(S2.A, S2.b);
      return { ...sw, lam, m, delta, dI, dZ, rhs, lhs, slack: rhs - lhs, r: Math.sqrt(Math.max(rhs, 0) / lam), erm: e0 && e1 ? dist(e0, e1) : null };
    }
    function record(res) {
      const k = `${res.m}|${res.lam}`;
      if (!st.hist.has(k)) st.hist.set(k, new Map());
      st.hist.get(k).set(res.id, res.delta);
    }
    function newSwap(animate) {
      const i = Math.floor(st.swapRng() * st.m), inn = draw(st.swapRng);
      st.swaps += 1;
      st.cur = computeSwap({ id: st.swaps, i, out: st.all[i], inn });
      record(st.cur);
      if (animate && !K.reduced.matches) { st.anim = { u: 0 }; loop.start(); } else st.anim = null;
    }

    function travel(s) {
      const { pen, c, w } = s, fig = size('--text-fig'), micro = size('--text-micro'), L = 20, R = w - 20;
      label(s, w >= 600 ? 'This swap: distance from the old weights (the scale fits each swap)' : 'This swap: how far the weights moved', L, 18, { color: c.ink, align: 'left', size: micro, font: 'ui', weight: 600 });
      const y = 88;
      pen.line([[L, y], [R, y]], c.soft, 1, [], 0.5);
      pen.line([[L, y - 8], [L, y + 8]], c.ink, 1.5);
      label(s, '0', L, y + 24, { color: c.soft, align: 'left', size: fig });
      const r = st.cur;
      if (!st.predicted || !r) {
        label(s, st.predicted ? 'press Replace one label' : 'locked until you predict', (L + R) / 2, y - 18, { color: c.soft, size: fig });
        return;
      }
      const u = st.anim ? ease(st.anim.u) : 1, span = Math.max(r.r, r.delta) * 1.25 || 1;
      const X = d => L + (R - L) * d / span;
      const bx = X(r.r);
      pen.line([[bx, y - 12], [bx, y + 12]], c.ink, 2);
      label(s, `limit ${sig(r.r)}`, bx, y - 18, { color: c.ink, size: fig, max: R + 16 });
      let driverAt = null;
      if (r.erm !== null) {
        const reach = r.erm * u, clipped = reach > span;
        driverAt = clipped ? R : X(reach);
        diamond(pen, driverAt, 54, 4, c.soft, 0.85);
        pen.line([[driverAt, 58], [driverAt, 64]], c.soft, 1, [], 0.5);
        if (clipped) arrowHead(pen, R + 12, 54, c.soft);
        if (u >= 1 || clipped) label(s, `λ = 0: ${sig(r.erm)}${clipped ? ', off the scale' : ''}`, driverAt, 40, { color: c.soft, size: fig, align: clipped ? 'right' : 'center', max: R + 16 });
      } else label(s, 'λ = 0: no single answer', R, 40, { color: c.soft, size: fig, align: 'right' });
      const travelled = r.erm !== null && r.erm >= r.delta ? Math.min(r.erm * u, r.delta) : r.delta * u;
      const cx = X(travelled);
      if (driverAt !== null && driverAt - cx > 12) for (let q = 1; q <= 3; q++) { const at = cx + (driverAt - cx) * q / 4; pen.line([[at - 1.5, 54], [at + 1.5, 54]], c.soft, 1, [], 0.5); }
      pen.rect(cx - 2, y - 9, 4, 18, c.accent);
      if (u >= 1) label(s, `moved ${sig(r.delta)}`, cx, y + 40, { color: c.accentInk, size: fig, weight: 600 });
    }

    function strip(s) {
      const { pen, c, w } = s, fig = size('--text-fig'), micro = size('--text-micro'), L = 20, R = w - 20;
      const top = 150, X = d => L + (R - L) * (clamp(Math.log10(Math.max(d, 1e-9)), -5, 0) + 5) / 5;
      label(s, 'Every swap at this setting (log scale)', L, top, { color: c.ink, align: 'left', size: micro, font: 'ui', weight: 600 });
      const axisY = top + 80;
      pen.line([[L, axisY], [R, axisY]], c.rule, 1);
      const ticks = [[1e-5, '10⁻⁵'], [1e-4, '10⁻⁴'], [1e-3, '10⁻³'], [1e-2, '10⁻²'], [0.1, '0.1'], [1, '1']];
      ticks.forEach(([v, t], k) => {
        pen.line([[X(v), axisY], [X(v), axisY + 4]], c.soft, 1);
        label(s, t, X(v), axisY + 18, { color: c.soft, size: fig, align: k === 0 ? 'left' : k === ticks.length - 1 ? 'right' : 'center' });
      });
      if (st.pinned) {
        const py = top + 20;
        label(s, `pinned: m = ${num(st.pinned.m)}, λ = ${lamText(st.pinned.lam)}`, L, py, { color: c.input, size: fig, align: 'left' });
        st.pinned.list.forEach(d => pen.line([[X(d), py + 5], [X(d), py + 17]], c.input, 2, [3, 2]));
      }
      const ny = top + 54, list = st.hist.get(key());
      if (st.predicted && list) {
        label(s, `now: m = ${num(st.m)}, λ = ${lamText(lamNow())}, ${list.size} swap${list.size === 1 ? '' : 's'}`, L, ny, { color: c.soft, size: fig, align: 'left' });
        list.forEach((d, id) => { if (!st.cur || id !== st.cur.id || st.cur.m !== st.m || st.cur.lam !== lamNow()) pen.line([[X(d), ny + 6], [X(d), ny + 20]], c.soft, 1.5, [], 0.7); });
        if (st.cur && (!st.anim || st.anim.u >= 1)) pen.rect(X(st.cur.delta) - 2, ny + 4, 4, 18, c.accent);
      }
    }

    function drawExplore(s) { travel(s); strip(s); }

    const caseNow = () => DATA.cases[st.ci], roundNow = () => caseNow().rounds[st.round];
    const lam2 = () => (st.li === 0 ? 0 : LADDER[st.li - 1]);
    const curveOf = m => DATA.curves[String(m)];
    const bestOf = m => { const c = curveOf(m).cert; let i = 0; c.forEach((v, k) => { if (v < c[i]) i = k; }); return { lam: LADDER[i], cert: c[i] }; };
    const certAt = (m, lam) => { const c = curveOf(m), i = LADDER.indexOf(lam); return { fit: c.fit[i], cert: c.cert[i], risk: c.risk[i], factor: 24 * BETA / (lam * m) }; };

    function layerBox(s, k) {
      const wide = s.w >= 600, top = 34 + k * (wide ? 168 : 176), left = wide ? 84 : 76;
      return { x: left, y: top + 24, w: s.w - left - 20, h: wide ? 112 : 116, top, stub: left - 20 };
    }
    const lamX = (B, lam) => (lam === 0 ? B.stub : B.x + B.w * (Math.log10(lam) + 3) / 3);

    function drawLayer(s, k) {
      const { pen, c, ctx } = s, fig = size('--text-fig'), micro = size('--text-micro'), B = layerBox(s, k);
      const R = caseNow().rounds[k], active = k === st.round && !st.solved, open = k <= st.round || st.solved;
      const best = bestOf(R.m), lo = Math.floor((best.cert - 0.012) * 200) / 200, hi = lo + 0.05;
      const Y = v => B.y + B.h * (1 - (v - lo) / (hi - lo));
      const alpha = active || st.solved ? 1 : 0.55;
      label(s, `${k === 0 ? 'First' : 'Then'}: ${num(R.m)} labels a night${open ? ` · target ${R.target}` : ''}`, 20, B.top + 12, { color: c.ink, align: 'left', size: micro, font: 'ui', weight: 600 });
      pen.line([[B.x, B.y + B.h], [B.x + B.w, B.y + B.h]], c.rule, 1, [], alpha);
      pen.line([[B.x, B.y], [B.x, B.y + B.h]], c.rule, 1, [], alpha);
      [0.001, 0.01, 0.1, 1].forEach((v, j) => {
        const x = lamX(B, v);
        pen.line([[x, B.y + B.h], [x, B.y + B.h + 4]], c.soft, 1, [], alpha);
        label(s, String(v), x, B.y + B.h + 18, { color: c.soft, size: fig, align: j === 3 ? 'right' : j === 0 ? 'left' : 'center', max: s.w - 4 });
      });
      label(s, '0', B.stub, B.y + B.h + 18, { color: c.soft, size: fig });
      label(s, f4(hi).slice(0, 5), B.stub - 12, B.y + 10, { color: c.soft, size: fig, align: 'right', min: 2 });
      label(s, f4(lo).slice(0, 5), B.stub - 12, B.y + B.h, { color: c.soft, size: fig, align: 'right', min: 2 });
      if (!open) { label(s, 'opens once the first budget is signed', B.x + B.w / 2, B.y + B.h / 2, { color: c.soft, size: fig }); return; }
      const ty = Y(R.target);
      pen.line([[B.x, ty], [B.x + B.w, ty]], c.ink, 1.5, [7, 4], alpha);
      if (st.signed[k] || st.solved) {
        const pts = LADDER.map((l, i) => [lamX(B, l), Y(curveOf(R.m).cert[i])]);
        ctx.save(); ctx.beginPath(); ctx.rect(B.x, B.y, B.w, B.h); ctx.clip();
        pen.line(pts, c.soft, 1, [], 0.9);
        ctx.restore();
      }
      const pts = [...st.points[k]].sort((a, b) => a.lam - b.lam);
      if (pts.length > 1) {
        const step = [];
        pts.forEach((p, i) => { const x = lamX(B, p.lam), y = Y(Math.min(p.cert, hi)); if (i) step.push([x, step[step.length - 1][1]]); step.push([x, y]); });
        pen.line(step, c.soft, 1, [3, 3], 0.8);
      }
      pts.forEach(p => {
        const x = lamX(B, p.lam), over = p.cert > hi, y = over ? B.y + 4 : Y(p.cert);
        if (p.pass) { pen.dot(x, y, 5, c.ok); pen.tick(x + 12, y - 8, c.ok); }
        else {
          pen.rect(x - 4, y - 4, 8, 8, c.accent, alpha);
          if (over) { const right = x < B.x + B.w * 0.75; label(s, `↑ ${sig(p.cert, 3)}`, x + (right ? 8 : -8), B.y + 18, { color: c.accentInk, size: fig, align: right ? 'left' : 'right' }); }
        }
      });
    }

    function drawFix(s) {
      const { pen, c } = s, fig = size('--text-fig');
      drawLayer(s, 0); drawLayer(s, 1);
      if (!st.predicted) { label(s, 'locked until you predict', s.w / 2, 18, { color: c.soft, size: fig }); return; }
      const B0 = layerBox(s, 0), B1 = layerBox(s, 1), x = lamX(B0, lam2());
      pen.line([[x, B0.y - 4], [x, B1.y + B1.h]], c.input, 2);
      label(s, `λ = ${lamText(lam2())}`, x, 18, { color: c.input, size: fig, weight: 600, max: s.w - 4 });
    }

    const heightFor = w => (explore ? 262 : (w >= 600 ? 34 + 168 + 168 : 34 + 176 + 176));
    const stage = K.stage(canvas, s => (explore ? drawExplore(s) : drawFix(s)), { height: heightFor });
    const loop = K.loop(host, dt => {
      if (!st.anim) { loop.stop(); return; }
      st.anim.u = Math.min(1, st.anim.u + dt / 1.4);
      stage.redraw();
      if (st.anim.u >= 1) { st.anim = null; loop.stop(); render(); }
    });

    function exploreWhy() {
      if (!st.predicted) return 'Answer the question above to open the lab. Until then nothing is swapped.';
      const r = st.cur;
      if (!r) return 'Press Replace one label: one message leaves the training sequence, a fresh one takes its place, and ridge retrains.';
      const lm = r.lam * r.m, parts = [];
      parts.push(`The new weights moved ${sig(r.delta)}, inside the limit ${sig(r.r)} that the stability inequality allows for this swap: λ‖A(S⁽ⁱ⁾) − A(S)‖² = ${sci(r.lhs)} is below the right side ${sci(r.rhs)}.`);
      const terms = `Each message is one of ${num(r.m)} terms in the objective`;
      if (lm < 5) parts.push(`Here λm = ${sig(lm)}, a light floor. ${r.m === 20 ? `${terms}, so one swap pulls hard.` : 'The penalty is faint, so the weights drift along the flat valley before the floor stops them.'}`);
      else if (lm <= 100) parts.push(`Here λm = ${sig(lm)}. ${terms}, and the floor λ‖v − A(S)‖² resists every direction, so the weights move only a little.`);
      else parts.push(`Here λm = ${sig(lm)}. ${terms}, tiny next to a floor this strong, so the weights hardly move.`);
      if (r.lam >= 0.5) parts.push(`${r.lam === 1 ? 'This is the end of the slider. ' : ''}Lesson 13a showed the price of a penalty this heavy: it pulls the weights toward 0, and the fit gets worse.`);
      if (r.out.agrees !== r.inn.agrees) parts.push('This swap traded a message whose signal points the right way for one whose signal points the wrong way, or the reverse. About a third of swaps do that; they shift the shared signal and move the weights further, on average, than swaps of two alike messages.');
      if (r.erm !== null) parts.push(`Without the penalty, λ = 0, the same swap moves the weights ${sig(r.erm)}${r.erm > 3 * r.r ? ': nothing holds them in the valley' : ''}.`);
      const list = st.hist.get(key());
      if (list && list.size >= 3) parts.push(`Average over the ${list.size} swaps at this setting: ${sig(mean([...list.values()]))}.`);
      return parts.join(' ');
    }

    function exploreRender() {
      const on = st.predicted, lam = lamNow();
      $('swap').disabled = !on; $('many').disabled = !on;
      host.querySelectorAll('[data-m]').forEach(b => { b.setAttribute('aria-pressed', String(Number(b.dataset.m) === st.m)); b.disabled = !on; });
      $('lam').disabled = !on; $('lam').value = String(st.li); $('lam-out').textContent = lamText(lam);
      ['pin', 'reset'].forEach(k => { $(k).disabled = !on; });
      $('key-pin').hidden = !st.pinned;
      const r = st.cur, lines = [];
      if (on && r) {
        const kind = z => `${z.y > 0 ? 'junk, +1' : `keep, ${MINUS}1`}${z.agrees ? '' : ', signal the wrong way'}`;
        lines.push(div([`swap: message ${r.i + 1} (${kind(r.out)}) out, a fresh message (${kind(r.inn)}) in`]));
        lines.push(div([`movement ${sig(r.delta)} · limit ${sig(r.r)} · with λ = 0: ${r.erm === null ? 'no single answer' : sig(r.erm)}`]));
        lines.push(div([`left side λΔ² = ${sci(r.lhs)} · right side ${plus(r.dI / r.m, r.dZ / r.m)} = ${sci(r.rhs)} · slack ${sci(r.slack)}`]));
        lines.push(div([`scaled movement λmΔ = ${sig(r.lam * r.m * r.delta)}`]));
      } else lines.push(div([on ? `m = ${num(st.m)}, λ = ${lamText(lam)}: no swap yet` : 'locked until you predict']));
      $('result').replaceChildren(...lines);
      $('why').textContent = exploreWhy();
      $('compare').hidden = !st.pinned;
      $('compare').textContent = '';
      if (st.pinned) {
        const p = st.pinned, list = st.hist.get(key()), here = list ? [...list.values()] : [];
        const pm = mean(p.list), same = p.m === st.m && p.lam === lam, n = k => `${k} swap${k === 1 ? '' : 's'}`;
        let tail = '';
        if (here.length && !same) { const q = pm / mean(here); tail = q >= 1 ? ` The pinned average is ${sig(q)} times this one.` : ` This average is ${sig(1 / q)} times the pinned one.`; }
        if (here.length && !same && Math.min(p.list.length, here.length) < 20) tail += ' With fewer than 20 swaps on a side, press 100 more swaps before trusting the ratio.';
        $('compare').textContent = `Pinned: m = ${num(p.m)}, λ = ${lamText(p.lam)}, average movement ${sig(pm)} over ${n(p.list.length)}. Now: m = ${num(st.m)}, λ = ${lamText(lam)}, ${here.length ? `average ${sig(mean(here))} over ${n(here.length)}` : 'no swaps yet'}.${same ? ' Same setting as the pin.' : tail}`;
      }
      canvas.setAttribute('aria-label', r && on ? `m = ${st.m}, λ = ${lamText(lam)}. The new weights moved ${sig(r.delta)}, inside the limit ${sig(r.r)}. With λ = 0 the same swap moves them ${r.erm === null ? 'with no single answer' : sig(r.erm)}.` : 'The swap lab, waiting.');
    }

    function judge(p, R) {
      const best = bestOf(R.m);
      if (p.pass) return `Signed: expected production error at most ${f4(p.cert)}, for ${num(R.m)} labels a night at λ = ${lamText(p.lam)}.`;
      if (p.lam < best.lam) return `Not signed: ${f4(p.cert)} is above the target ${R.target}. The fit is ${f4(p.fit)}, well under the target, but the stability factor 24β/(λm) is ${sig(p.factor, 3)}, so the certificate adds ${f4(p.cert - p.fit)} for instability: that price is what breaks the target.`;
      if (p.fit >= R.target) return `Not signed: ${f4(p.cert)} is above the target ${R.target}. The fit alone, ${f4(p.fit)}, is already above the target: the filter is over-shrunk, and no stability factor can fix that.`;
      return `Not signed: ${f4(p.cert)} is above the target ${R.target}. The instability charge is only ${f4(p.cert - p.fit)}, but the fit has risen to ${f4(p.fit)}, leaving just ${f4(R.target - p.fit)} of room under the target: the filter is over-shrunk.`;
    }

    function sign() {
      if (!st.predicted || st.solved || st.out || st.signed[st.round]) return;
      const R = roundNow(), lam = lam2();
      if (lam < 2 * BETA / R.m) { st.last = { cond: true, lam }; render(); return; }
      const p = { lam, ...certAt(R.m, lam) };
      p.pass = p.cert <= R.target;
      st.weeks += 1;
      st.points[st.round].push(p);
      st.last = p;
      if (p.pass) {
        st.signed[st.round] = p;
        if (st.round === 1) { st.solved = true; st.won.push(st.ci); }
      } else if (st.weeks >= WEEKS) st.out = true;
      render();
      if (st.solved) document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' }));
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
      const on = st.predicted, C = caseNow(), R = roundNow(), done = Boolean(st.signed[st.round]) || st.solved;
      $('task-text').textContent = `The manager signs a certificate only if it meets her target. Set λ, then measure a week: the lab averages the nightly training fit at that λ over ${num(DATA.reps)} retrains and multiplies it by 1 + 24 · ${BETA}/(λm). Each budget gets ${WEEKS} weeks, and nothing else counts: not the simulator’s truth, not a lucky night.`;
      $('streak').textContent = `${C.name[0].toUpperCase()}${C.name.slice(1)}, ${st.round ? 'next month' : 'this month'} · ${num(R.m)} labels a night · target ${R.target} · week ${Math.min(st.weeks, WEEKS)} of ${WEEKS} used`;
      $('lam2').disabled = !on || done || st.out; $('lam2').value = String(st.li); $('lam2-out').textContent = lamText(lam2());
      $('sign').disabled = !on || done || st.out;
      $('advance').hidden = !(st.round === 0 && st.signed[0]);
      $('advance').textContent = `The budget doubles: ${num(C.rounds[1].m)} labels`;
      $('another').hidden = !(st.solved || st.out);
      $('key-curve').hidden = !(st.signed[0] || st.solved);
      const lines = [], p = st.last;
      if (!on) lines.push(div(['locked until you predict']));
      else if (!p) lines.push(div([`λ = ${lamText(lam2())}: not measured yet`]));
      else if (p.cond) lines.push(div([['span', `λ = ${lamText(p.lam)}: no certificate`, 'changed']]));
      else {
        lines.push(div([`λ = ${lamText(p.lam)} · expected fit ${f4(p.fit)} · stability factor 24β/(λm) = ${sig(p.factor, 3)}`]));
        lines.push(div([`certificate (1 + ${sig(p.factor, 3)}) × ${f4(p.fit)} = `, ['span', f4(p.cert), p.pass ? 'k-pass' : 'changed'], ` · target ${R.target}`]));
        lines.push(div([`the simulator’s truth, which never counts: expected production error ${f4(p.risk)}`]));
      }
      $('result').replaceChildren(...lines);
      let why;
      if (!on) why = 'Answer the question above to open the controls.';
      else if (!p) why = `Set λ with the slider, then press Measure a week and sign. The certificate needs λ ≥ 2β/m = ${sig(2 * BETA / R.m, 2)} at this budget.`;
      else if (p.cond) why = `No certificate at λ = ${lamText(p.lam)}: the stability bound needs λ ≥ 2β/m = ${sig(2 * BETA / R.m, 2)} at ${num(R.m)} labels. No week was spent.`;
      else {
        why = judge(p, R);
        if (p.pass && st.round === 0) why += ` That took ${st.weeks} of ${WEEKS} weeks. Next month the budget doubles and the target tightens.`;
        else if (!p.pass && st.out) why += ` That was week ${WEEKS} of ${WEEKS}: the month is over without a signature, so the manager moves you to another campaign.`;
        else if (!p.pass) why += ` Week ${st.weeks} of ${WEEKS}. Move λ and measure again.`;
      }
      $('why').textContent = why;
      $('win').hidden = !st.solved;
      if (st.solved) {
        const [a, b] = st.signed;
        $('win-rounds').textContent = `${num(C.rounds[0].m)} labels a night: λ = ${lamText(a.lam)}, expected production error at most ${f4(a.cert)}. ${num(C.rounds[1].m)} labels: λ = ${lamText(b.lam)}, at most ${f4(b.cert)}.`;
        countDown($('win-now'), 20000, 0, `${st.ci}-${st.won.length}`);
        const ba = bestOf(C.rounds[0].m), bb = bestOf(C.rounds[1].m);
        $('win-story').textContent = `The auditor reads the certificate: λ, m, β = ${BETA} and the nightly training fit, with no coins anywhere in it, and signs. The curves are open now: the lowest certificate sat at λ = ${lamText(ba.lam)} for ${num(C.rounds[0].m)} labels and at λ = ${lamText(bb.lam)} for ${num(C.rounds[1].m)}.`;
      }
      canvas.setAttribute('aria-label', `${C.name}: ${st.points[0].length + st.points[1].length} measured weeks. ${p && !p.cond ? `Last: λ = ${lamText(p.lam)}, certificate ${f4(p.cert)} against the target ${R.target}.` : ''}`);
    }

    function render() { if (explore) exploreRender(); else fixRender(); stage.resize(); }

    if (explore) {
      $('key-fix').hidden = true;
      ['task', 'fix-controls', 'advance', 'another', 'win'].forEach(k => { $(k).hidden = true; });
      $('lam').max = String(LADDER.length - 1);
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      K.ask(q, {
        question: 'Predict first. With λ = 0.1 and m = 200 labels, the lab replaces one label and retrains. About how far do the five weights move, measured as the length of the change ‖A(S⁽ⁱ⁾) − A(S)‖?',
        options: [['0.00002', 'about 0.00002'], ['0.002', 'about 0.002'], ['0.2', 'about 0.2'], ['2', 'about 2']],
        right: '0.002',
        hints: {
          '0.00002': 'That would make one swap almost invisible. With twenty labels the replace-one change averaged 0.026; with 200, each message carries a tenth of the weight, not a thousandth.',
          '0.2': '0.2 is two thirds of a whole weight: each weight of the best vector is only 0.2994. One message out of 200 cannot drag the weights that far against the floor of λ = 0.1.',
          '2': '2 is three times the length of the whole best weight vector, about 0.67. One message out of 200 cannot move the weights that far against the floor of λ = 0.1.',
        },
        explain: 'About 0.002. Over 4,000 swaps at this setting, half move the weights less than 0.0018 and the largest moves them 0.010. Press Replace one label to see one, then change m and λ.',
        onSolved: () => { st.predicted = true; render(); },
        focusAfter: () => $('swap'),
      });
      $('swap').addEventListener('click', () => { newSwap(true); render(); });
      $('many').addEventListener('click', () => { for (let k = 0; k < 100; k++) newSwap(false); render(); });
      host.querySelectorAll('[data-m]').forEach(b => b.addEventListener('click', () => {
        const m = Number(b.dataset.m);
        if (m === st.m) return;
        st.m = m; st.base = stats(st.all.slice(0, m));
        newSwap(true); render();
      }));
      $('lam').addEventListener('input', () => {
        st.li = Number($('lam').value);
        if (st.cur && st.cur.m === st.m) { st.cur = computeSwap(st.cur); record(st.cur); st.anim = null; }
        render();
      });
      $('pin').addEventListener('click', () => {
        const list = st.hist.get(key());
        if (!list || !list.size) { $('compare').hidden = false; $('compare').textContent = 'Nothing to pin yet: replace a label at this setting first.'; return; }
        st.pinned = { m: st.m, lam: lamNow(), list: [...list.values()] }; render();
      });
      $('reset').addEventListener('click', () => {
        st.seed += 1; st.m = START_M; st.li = LADDER.indexOf(START_LAM);
        Object.assign(st, { cur: null, hist: new Map(), pinned: null, anim: null });
        loop.stop(); st.reseed(); render(); $('reset').focus();
      });
    } else {
      $('key-ex').hidden = true; $('key-fix').hidden = false;
      ['explore-controls', 'pin', 'jump', 'reset'].forEach(k => { $(k).hidden = true; });
      ['task', 'fix-controls'].forEach(k => { $(k).hidden = false; });
      $('lam2').max = String(LADDER.length);
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      K.ask(q, {
        question: 'One prediction before you sign. This month the manager pays for 2,000 labels a night; next month, 4,000. Over every λ you could choose, what happens to the lowest certificate you can sign when the budget doubles?',
        options: [['half', 'It halves'], ['root', 'It falls by about 30%, a factor of √2'], ['small', 'It falls by less than 5%'], ['same', 'It stays the same']],
        right: 'small',
        hints: {
          half: 'The stability factor 24β/(λm) halves at every λ when m doubles. But the certificate is (1 + factor) × fit, and nothing divides the fit. What is left when the factor is close to 0?',
          root: 'A factor of √2 is how the Lipschitz excess ρB√(8/m) shrinks, and that excess is measured above the best vector. The certificate bounds the whole production error, and no filter in this world does better than 0.320. How much of the certificate can shrink at all?',
          same: 'At any fixed λ the stability factor 24β/(λm) halves when m doubles, and the fit at that λ barely changes, so the certificate at that λ goes down. The lowest one cannot stay where it was.',
        },
        explain: 'It falls from 0.3591 to 0.3458, by 3.7%. Doubling m halves the stability factor at every λ, but the certificate is (1 + factor) × fit, and the fit never drops below 0.319 at any λ, so only the part above the fit can shrink. Now find a λ whose certificate meets this month’s target.',
        onSolved: () => { st.predicted = true; render(); },
        focusAfter: () => $('lam2'),
      });
      $('lam2').addEventListener('input', () => { st.li = Number($('lam2').value); render(); });
      $('sign').addEventListener('click', sign);
      $('advance').addEventListener('click', () => { st.round = 1; st.weeks = 0; st.last = null; render(); $('lam2').focus(); });
      $('another').addEventListener('click', () => {
        Object.assign(st, { ci: (st.ci + 1) % DATA.cases.length, round: 0, weeks: 0, points: [[], []], signed: [null, null], last: null, out: false, solved: false, li: 0 });
        render(); $('lam2').focus();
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
