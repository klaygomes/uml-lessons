/* Round trace with hanging detours adapted from the iwrzwr visual archive, Reversible Detour (Conditional Machines). MIT License, Copyright (c) 2026 Kagan Yaldizkaya. */
(() => {
  const K = window.Kit, M = window.EmModel;
  const root = document.documentElement;
  const size = k => parseFloat(getComputedStyle(root).getPropertyValue(k));
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ease = u => 1 - (1 - u) ** 3;
  const f1 = v => K.fmt(v, 1), f2 = v => K.fmt(v, 2), f4 = v => K.fmt(v, 4);
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const TRIES = 4, CASES = 12, READ_SEED = 10000;
  const E_NAMES = { exact: 'exact posterior', hard: 'Ines’s hard assignment', equal: 'posterior as if the shares were one half' };
  const M_NAMES = { exact: 'exact maximizer', half: 'half-way step', centres: 'centres only', jitter: 'exact plus jitter' };
  const START_NAMES = { story: 'her guess', random: 'two random messages', same: 'both centres at 2.0' };

  const nameOf = seed => (seed === 4 ? 'her first archive' : `archive ${seed}`);
  const nearTruth = p => [0, 1].some(a => [0, 1].every(y => Math.abs(p.mu[y] - M.TRUTH.mu[(y + a) % 2]) <= 0.5 && Math.abs(p.c[y] - M.TRUTH.c[(y + a) % 2]) <= 0.1));
  const fitWords = v => `${f2(Math.abs(v))} ${v < 0 ? 'below' : 'above'} the truth’s`;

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

  function clip(s, P, draw) {
    s.ctx.save(); s.ctx.beginPath(); s.ctx.rect(P.x - 6, P.y - 2, P.w + 12, P.h + 4); s.ctx.clip(); draw(); s.ctx.restore();
  }

  function detour(s, x, y) {
    s.pen.line([[x - 4, y + 5], [x - 4, y + 12], [x + 4, y + 12], [x + 4, y + 5]], s.c.accent, 1.5);
  }

  function drawTrace(s, box, v) {
    const P = { x: box.x + 62, y: box.y + 26, w: box.w - 74, h: box.h - 52 };
    label(s, v.title, box.x + 8, box.y + 12, { color: s.c.soft, font: 'ui' });
    const shown = Math.max(1, Math.ceil(v.T * v.grow));
    const live = v.lls.slice(0, shown + 1), vals = live.slice(1);
    if (v.pin) vals.push(...v.pin.lls.slice(1));
    let lo = Math.min(...vals), hi = Math.max(...vals);
    if (live[0] >= lo - (hi - lo) * 0.6 && (!v.pin || v.pin.lls[0] >= lo - (hi - lo) * 0.6)) { lo = Math.min(lo, live[0]); hi = Math.max(hi, live[0]); }
    const pad = Math.max(1, (hi - lo) * 0.14);
    lo -= pad; hi += pad;
    const X = t => P.x + (t / M.BUDGET) * P.w, Y = l => P.y + P.h - ((l - lo) / (hi - lo)) * P.h;
    s.pen.line([[P.x, P.y + P.h], [P.x + P.w, P.y + P.h]], s.c.soft, 1);
    s.pen.line([[P.x, P.y], [P.x + P.w, P.y]], s.c.rule, 1);
    for (let t = 0; t <= M.BUDGET; t += 10) {
      s.pen.line([[X(t), P.y + P.h], [X(t), P.y + P.h + 4]], s.c.soft, 1);
      label(s, t === 0 && P.w > 400 ? 'round 0' : String(t), X(t), P.y + P.h + 18, { color: s.c.soft, align: t === 0 ? 'left' : t === M.BUDGET ? 'right' : 'center' });
    }
    label(s, f1(hi), P.x - 6, P.y + 4, { color: s.c.soft, align: 'right' });
    label(s, f1(lo), P.x - 6, P.y + P.h + 4, { color: s.c.soft, align: 'right' });
    const pts = l => l.map((val, t) => [X(t), Y(val)]);
    clip(s, P, () => {
      if (v.pin) s.pen.line(pts(v.pin.lls), s.c.input, 2, [6, 4]);
      s.pen.line(pts(live), s.c.ink, 2);
    });
    const fell = v.falls.filter(t => t <= shown);
    fell.forEach(t => {
      clip(s, P, () => s.pen.line([[X(t - 1), Y(live[t - 1])], [X(t), Y(live[t])]], s.c.accent, 3));
      detour(s, X(t), clamp(Y(live[t]), P.y, P.y + P.h - 12));
    });
    const below = live[0] < lo;
    if (below) label(s, `round 0: ${f1(live[0])}, below the scale`, P.x + P.w - 4, P.y + P.h * 0.6, { color: s.c.soft, align: 'right', plate: true });
    const xe = X(shown), ye = clamp(Y(live[shown]), P.y, P.y + P.h);
    s.pen.dot(xe, ye, 4, s.c.ink);
    label(s, f1(live[shown]), xe + (shown > 30 ? -8 : 8), ye - 8, { color: s.c.ink, align: shown > 30 ? 'right' : 'left', plate: true });
    const tally = fell.length ? `fell on ${plural(fell.length, 'round', 'rounds')}` : 'never fell';
    label(s, tally, box.x + box.w - 8, box.y + 12, { color: fell.length ? s.c.accentInk : s.c.soft, align: 'right' });
  }

  function drawScores(s, box, v) {
    const P = { x: box.x + 8, y: box.y + 22, w: box.w - 16, h: box.h - 48 }, lo = -3, hi = 8, bin = 0.5;
    label(s, 'length scores, and the two fitted kinds', box.x + 8, box.y + 12, { color: s.c.soft, font: 'ui' });
    const counts = new Array((hi - lo) / bin).fill(0);
    v.xs.forEach(x => { counts[clamp(Math.floor((x - lo) / bin), 0, counts.length - 1)] += 1; });
    const one = (p, y, x) => v.xs.length * bin * p.c[y] * M.bell(x, p.mu[y]);
    const peak = p => Math.max(...[0, 1].map(y => one(p, y, p.mu[y])));
    const top = Math.max(...counts, peak(v.p), v.pin ? peak(v.pin.p) : 0) * 1.18;
    const X = x => P.x + ((x - lo) / (hi - lo)) * P.w, Y = c => P.y + P.h - (c / top) * P.h;
    counts.forEach((c, i) => { if (c) s.pen.rect(X(lo + i * bin) + 0.5, Y(c), X(lo + (i + 1) * bin) - X(lo + i * bin) - 1, P.y + P.h - Y(c), s.c.soft, 0.3); });
    s.pen.line([[P.x, P.y + P.h], [P.x + P.w, P.y + P.h]], s.c.soft, 1);
    for (let x = -2; x <= hi; x += 2) {
      s.pen.line([[X(x), P.y + P.h], [X(x), P.y + P.h + 4]], s.c.soft, 1);
      label(s, f1(x).replace('.0', ''), X(x), P.y + P.h + 18, { color: s.c.soft, align: 'center' });
    }
    const curve = (p, y) => { const out = []; for (let x = lo; x <= hi + 1e-9; x += 0.05) out.push([X(x), Y(one(p, y, x))]); return out; };
    clip(s, P, () => {
      if (v.pin) [0, 1].forEach(y => s.pen.line(curve(v.pin.p, y), s.c.input, 2, [6, 4]));
      [0, 1].forEach(y => s.pen.line(curve(v.p, y), s.c.ink, 2));
    });
    const together = v.p.mu[0] === v.p.mu[1];
    const tags = together
      ? [{ x: v.p.mu[0], h: one(v.p, 0, v.p.mu[0]), text: `both kinds: μ ${f2(v.p.mu[0])}, shares ${f2(v.p.c[0])} and ${f2(v.p.c[1])}` }]
      : [0, 1].map(y => ({ x: v.p.mu[y], h: one(v.p, y, v.p.mu[y]), text: `μ ${f2(v.p.mu[y])} · ${Math.round(v.p.c[y] * 100)}%` })).sort((a, b) => a.x - b.x);
    let lastRight = -Infinity, lift = 0;
    tags.forEach(tg => {
      const x = clamp(X(tg.x), P.x, P.x + P.w);
      s.pen.line([[x, P.y + P.h], [x, P.y + P.h - 6]], s.c.ink, 2);
      const y0 = clamp(Y(tg.h) - 8, P.y + 10, P.y + P.h - 8);
      lift = x - lastRight < 12 ? lift + 16 : 0;
      const [, right] = label(s, tg.text, x, Math.max(P.y + 10, y0 - lift), { color: s.c.ink, align: 'center', plate: true });
      lastRight = right;
    });
  }

  function drawGains(s, box, v) {
    const P = { x: box.x + 62, y: box.y + 30, w: box.w - 74, h: box.h - 58 }, top = 3, bottom = -4;
    label(s, box.w < 500 ? 'worst last-round gain (nats)' : 'worst last-round gain on the 40 test archives, in nats', box.x + 8, box.y + 12, { color: s.c.soft, font: 'ui' });
    const X = t => P.x + ((t - 1) / (M.BUDGET - 1)) * P.w, Y = g => P.y + ((top - Math.log10(Math.max(g, 1e-4))) / (top - bottom)) * P.h;
    s.pen.line([[P.x, P.y + P.h], [P.x + P.w, P.y + P.h]], s.c.soft, 1);
    [[1000, '1000'], [1, '1'], [0.01, '0.01'], [0.0001, '≤0.0001']].forEach(([g, t]) => {
      s.pen.line([[P.x, Y(g)], [P.x + P.w, Y(g)]], s.c.rule, 1);
      label(s, t, P.x - 6, Y(g) + 4, { color: s.c.soft, align: 'right' });
    });
    s.pen.line([[P.x, Y(0.01)], [P.x + P.w, Y(0.01)]], s.c.ink, 1.5, [1.5, 3]);
    label(s, 'settled: below 0.01', P.x + 4, Y(0.01) + 16, { color: s.c.ink, plate: true });
    [1, 10, 20, 30, 40].forEach(t => label(s, t === 1 && P.w > 400 ? 'round 1' : String(t), X(t), P.y + P.h + 26, { color: s.c.soft, align: t === 1 ? 'left' : t === 40 ? 'right' : 'center' }));
    if (v.r) {
      const shown = Math.max(1, Math.ceil(v.r.curve.length * v.grow));
      const pts = v.r.curve.slice(0, shown).map((g, i) => [X(i + 1), Y(g)]);
      s.pen.line(pts, s.c.ink, 2);
      pts.forEach(([x, y]) => s.pen.dot(x, y, 2.5, s.c.ink));
      v.r.fellAt.slice(0, shown).forEach((n, i) => { if (n) detour(s, X(i + 1), P.y + P.h - 2); });
      const last = v.r.curve[v.r.curve.length - 1];
      if (shown === v.r.curve.length) label(s, f4(last), X(v.r.curve.length) + (v.r.curve.length > 30 ? -8 : 8), Y(last) - 8, { color: last < M.SETTLE ? s.c.ink : s.c.accentInk, align: v.r.curve.length > 30 ? 'right' : 'left', plate: true });
    } else label(s, 'measured when you press Check', P.x + P.w / 2, P.y + P.h / 2, { color: s.c.soft, align: 'center', font: 'ui' });
    s.pen.line([[X(v.T), P.y - 4], [X(v.T), P.y + P.h + 4]], s.c.input, 2.5);
    label(s, `T = ${v.T}`, X(v.T), P.y - 8, { color: s.c.input, align: 'center', plate: true });
  }

  function mount(host, mode) {
    host.replaceChildren(document.getElementById('em-lab').content.cloneNode(true));
    const uid = `${host.id}-`, $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    const explore = mode === 'explore', canvas = $('stage');
    const fresh1 = () => ({ seed: 4, e: 'hard', start: 'story', T: 40 });
    const st = explore
      ? { predicted: false, flipped: false, pin: null, ...fresh1() }
      : { predicted: false, k: 0, e: 'hard', m: 'exact', T: 10, tries: [], last: null, done: false, out: false, solved: false, ledger: [] };
    let grow = 1, anim = null;
    const runs = new Map();
    const runOf = (seed, e, start, m = 'exact') => {
      const key = `${seed}:${e}:${start}:${m}`;
      if (!runs.has(key)) runs.set(key, M.run(M.archive(seed), { e, m, start, seed }));
      return runs.get(key);
    };
    const firstOf = k => k * M.BATTERY;
    const fewest = k => M.passing(M.battery(firstOf(k), 'exact', 'exact'))[0];

    const showCode = K.code($('code'), explore
      ? 'e_step = "{e}"\nstart = "{start}"\nrounds = {t}'
      : 'e_step = "{e}"\nm_step = "{m}"\nT = {t}');
    const stage = K.stage(canvas, s => {
      const wide = s.w >= 560, half = Math.round(s.h / 2);
      const top = { x: 0, y: 4, w: s.w, h: half - 4 }, bottom = { x: 0, y: half + 6, w: s.w, h: s.h - half - 6 };
      if (explore) {
        const r = runOf(st.seed, st.e, st.start), T = st.T, g = anim ? grow : 1;
        const shown = Math.max(1, Math.ceil(T * g));
        drawTrace(s, top, { title: wide ? `${nameOf(st.seed)}: log-likelihood after each round, in nats` : `${nameOf(st.seed)}: log-likelihood`, lls: r.lls.slice(0, T + 1), T, grow: g, falls: M.falls(r.lls), pin: st.pin ? { lls: st.pin.lls } : null });
        drawScores(s, bottom, { xs: M.archive(st.seed), p: r.params[shown], pin: st.pin ? { p: st.pin.p } : null });
        return;
      }
      const seed = READ_SEED + st.k, r = runOf(seed, st.e, 'story', st.m);
      drawTrace(s, top, { title: wide ? 'one extra archive, just to look at: log-likelihood' : 'one extra archive, to look at', lls: r.lls.slice(0, st.T + 1), T: st.T, grow: 1, falls: M.falls(r.lls), pin: null });
      const p = st.last && st.last.T === st.T && st.last.e === st.e && st.last.m === st.m ? st.last.v : null;
      drawGains(s, bottom, { r: p, T: st.T, grow: anim ? grow : 1 });
    }, { height: w => (w < 560 ? 460 : 420) });

    const loop = K.loop(host, dt => {
      if (!anim) { loop.stop(); return; }
      anim.t = Math.min(1, anim.t + dt / anim.seconds);
      grow = ease(anim.t);
      if (anim.t >= 1) { anim = null; grow = 1; loop.stop(); render(); return; }
      stage.redraw();
    });
    function animate(seconds) {
      if (K.reduced.matches) { anim = null; grow = 1; return; }
      anim = { t: 0, seconds }; grow = 0;
      loop.start();
    }

    function region(r, T) {
      const l = r.lls, all = M.falls(l), upto = all.filter(t => t <= T), parts = [];
      if (r.stopped !== null && T >= r.stopped) {
        if (st.start !== 'same') return `In round ${r.stopped} the all-or-nothing split left one kind with no messages. It has no average to move to, so the loop stops there, with the centres at ${f2(r.mu[0])} and ${f2(r.mu[1])}.`;
        return `In round ${r.stopped} the all-or-nothing split gave every message to the kind with the larger share: two equal bells leave only the shares to decide. The other kind has no messages left, so it has no average to move to, and the loop stops there. Both centres stay at ${f1(r.mu[0])}; the kinds never separate.`;
      }
      if (st.start === 'same') {
        return `Both centres start on the same score, so the two bells are equal and each message’s vote is just the shares, 0.6 and 0.4. Round 1 moved both centres to the plain average of all 200 scores, ${f2(r.params[1].mu[0])}, and raised the log-likelihood by ${f2(l[1] - l[0])}. After that nothing moves: the kinds never separate.`;
      }
      let settle = null;
      for (let t = 1; t <= M.BUDGET; t++) if (l.slice(t).every((v, i) => i === 0 || Math.abs(v - l[t + i - 1]) < M.SETTLE)) { settle = t; break; }
      if (T === 1) parts.push(`After one round: from ${f1(l[0])} to ${f1(l[1])}. One round proves little about a loop: add more.`);
      else if (all.includes(T)) parts.push(`Round ${T} fell by ${f2(l[T - 1] - l[T])}: the refit moved the parameters, and the archive’s log-likelihood went down.`);
      else if (settle !== null && T > settle) parts.push(`Settled: after round ${settle}, each round changes the log-likelihood by less than 0.01.`);
      else if (l[T] - l[T - 1] < M.SETTLE) parts.push(`Round ${T} changed the log-likelihood by less than 0.01.`);
      else parts.push(`Round ${T} raised the log-likelihood by ${f2(l[T] - l[T - 1])}; the loop is still moving.`);
      if (upto.length) {
        const big = upto.reduce((a, t) => (l[t - 1] - l[t] > l[a - 1] - l[a] ? t : a), upto[0]);
        parts.push(`Up to here it fell on ${plural(upto.length, 'round', 'rounds')}, the largest fall ${f2(l[big - 1] - l[big])} at round ${big}.`);
      } else if (T > 1) parts.push(st.e === 'exact' ? 'It has not fallen once.' : 'It has not fallen on this archive so far.');
      if (T === M.BUDGET) parts.push('This is the end of the 40-round budget.');
      return parts.join(' ');
    }

    function describe(e, start, seed) { return `${e === 'exact' ? 'soft loop' : 'Ines’s loop'}, ${START_NAMES[start]}, ${nameOf(seed)}`; }

    function exploreRender() {
      const on = st.predicted;
      host.querySelectorAll('[data-e]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.e === st.e)); });
      host.querySelectorAll('[data-start]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.start === st.start)); });
      ['explore-controls', 'stage', 'key-explore', 'code', 'readout', 'buttons', 'jump'].forEach(k => { $(k).hidden = !on; });
      ['starts', 'rounds-control', 'pin', 'reset', 'resample'].forEach(k => { $(k).hidden = !(on && st.flipped); });
      showCode({ e: st.e, start: st.start, t: st.T });
      $('rounds').value = String(st.T); $('rounds-out').textContent = String(st.T);
      $('key-pin').hidden = !st.pin;
      const r = runOf(st.seed, st.e, st.start), T = st.T, l = r.lls.slice(0, T + 1), fell = M.falls(l), p = r.params[T], lines = [];
      if (on) {
        const near = nearTruth(p);
        lines.push(div([`${describe(st.e, st.start, st.seed)} · round ${T}`]));
        lines.push(div(['log-likelihood ', ['span', f1(l[T]), fell.length ? 'changed' : ''], fell.length ? ` · fell on ${plural(fell.length, 'round', 'rounds')}, largest ${f2(Math.max(...fell.map(t => l[t - 1] - l[t])))}` : ' · never fell']));
        lines.push(div([`centres ${f2(p.mu[0])} and ${f2(p.mu[1])} · shares ${f2(p.c[0])} and ${f2(p.c[1])} `, ['span', near ? 'near the truth' : 'far from the truth', 'k-badge']]));
      }
      $('result').replaceChildren(...lines);
      $('why').textContent = on ? region(r, T) : '';
      $('compare').hidden = !st.pin;
      if (st.pin) {
        const d = l[T] - st.pin.final;
        $('compare').textContent = `Pinned: ${st.pin.name}, ${plural(st.pin.T, 'round', 'rounds')}, ending at ${f1(st.pin.final)}. Now: ${f1(l[T])}${Math.abs(d) < 0.05 ? ', the same as the pin.' : `, ${f1(Math.abs(d))} ${d > 0 ? 'above' : 'below'} the pin.`}`;
      }
      canvas.setAttribute('aria-label', on ? `Archive ${st.seed}: log-likelihood over ${T} rounds of ${st.e === 'exact' ? 'the soft loop' : 'Ines’s loop'}, ending at ${f1(l[T])}, fell on ${fell.length} rounds; fitted centres ${f2(p.mu[0])} and ${f2(p.mu[1])}.` : 'The archive lab, waiting for your prediction.');
    }

    const exactE = (e, m, T) => e === 'exact' || (e === 'equal' && (m === 'centres' || T === 1));

    function verdict(v, T) {
      const k = st.k, few = fewest(k);
      if (st.e === 'hard') return 'e-hard';
      if (!exactE(st.e, st.m, T)) return 'e-equal';
      if (st.m === 'jitter') return 'm-jitter';
      if (st.m === 'centres') return 'centres';
      if (v.gain >= M.SETTLE) return 'unsettled';
      if (v.fit < M.FIT) return 'fit';
      if (st.m === 'half') return 'slow';
      if (T > few + 1) return 'wasteful';
      return 'ok';
    }

    function caseText() {
      const a = firstOf(st.k), b = a + M.BATTERY - 1;
      return `${st.k ? `Extra case ${st.k}` : 'The certificate'}: the manager checks your loop on 40 test archives drawn with seeds ${a} to ${b}, every run starting from centres 0 and 0.5, shares one half each. Every round is a full pass over the live archive of a million messages, so ship the fewest rounds that carry all three parts (one spare round is fine). Four certificates per case.`;
    }

    function fixWhy(p) {
      if (!st.predicted) return '';
      if (!p) return `Choose an E step, an M step and T, then press Check. Each check spends one of four certificates, so work out from the theorem what part one needs before you spend one.`;
      const v = p.v;
      const text = {
        'e-hard': `${v.falls ? `${v.falls} of the 40 test archives had a round where the log-likelihood fell` : `No fall yet in ${plural(p.T, 'round', 'rounds')}, which proves nothing`}. The E step must give each message its exact posterior: an all-or-nothing assignment leaves a rounding tax that no refit is promised to repay.`,
        'e-equal': `Your E step is not the posterior for the current shares. ${v.falls ? `It fell on ${v.falls} of these archives` : 'It did not fall on these 40 archives, which proves nothing'}: the guarantee needs the exact posterior.`,
        'm-jitter': `${v.fDrop ? `Your M step left the expected log-likelihood F lower than the old parameters gave it on ${v.fDrop} of the 40 archives` : `A random jitter can leave F lower than before, even if it hasn’t in ${plural(p.T, 'round', 'rounds')}`}. An M step must leave F at least as high as it found it.`,
        centres: `${v.gain < M.SETTLE ? 'Safe and settled' : 'Safe'}, but the shares can never move from one half: the worst fit is ${fitWords(v.fit)}. Never getting worse is not the same as being right.`,
        unsettled: `Never worse, but not settled: the last round still gains ${f4(v.gain)} nats on at least one archive, and part two asks for less than 0.01.`,
        fit: `Settled, but on at least one archive the fit is ${fitWords(v.fit)}, more than the 1 nat part three allows.`,
        slow: `Certified on all three parts, but slow: you shipped ${p.T} rounds, and every round is a pass over the million-message archive. Another M step that never lowers F settles the same archives in fewer.`,
        wasteful: `Certified on all three parts. But every round is a pass over the live archive, and the curve shows the 40 test archives had already settled before round ${p.T}: ship the fewest rounds that carry the certificate.`,
        ok: `Certified at T = ${p.T}: exact posterior, exact refit, the worst last-round gain ${f4(v.gain)}, below 0.01, and the worst fit ${fitWords(v.fit)}.`,
      }[p.kind];
      if (p.kind === 'ok') return text;
      return text + (st.out ? ` That was certificate ${TRIES} of ${TRIES}: press Try a new case.` : ` Certificate ${st.tries.length} of ${TRIES}.`);
    }

    function fixRender() {
      const on = st.predicted, closed = st.done || st.out;
      ['task', 'fix-controls', 'stage', 'key-fix', 'code', 'readout'].forEach(k => { $(k).hidden = !on; });
      showCode({ e: st.e, m: st.m, t: st.T });
      $('task-text').textContent = caseText();
      $('streak').textContent = `${st.k ? `extra case ${st.k}` : 'first case'} · certificate ${Math.min(st.tries.length + (closed ? 0 : 1), TRIES)} of ${TRIES} · settled below 0.01 · fit within 1 nat · at most 40 rounds`;
      host.querySelectorAll('[data-fe]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.fe === st.e)); b.disabled = !on || closed; });
      host.querySelectorAll('[data-fm]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.fm === st.m)); b.disabled = !on || closed; });
      $('t').value = String(st.T); $('t').disabled = !on || closed; $('t-out').textContent = String(st.T);
      $('check').disabled = !on || closed;
      $('retry').hidden = !(st.out && !st.done);
      $('another').hidden = !(st.solved && closed);
      const p = st.last && st.last.T === st.T && st.last.e === st.e && st.last.m === st.m ? st.last : null, lines = [];
      const read = runOf(READ_SEED + st.k, st.e, 'story', st.m), rl = read.lls.slice(0, st.T + 1), rf = M.falls(rl);
      const truth = M.loglik(M.archive(READ_SEED + st.k), M.TRUTH.c, M.TRUTH.mu);
      if (on && !p) lines.push(div([`${E_NAMES[st.e]} · ${M_NAMES[st.m]} · T = ${st.T} · not checked yet`]));
      else if (on) {
        const v = p.v, exact = exactE(st.e, st.m, st.T), safe = exact && ['exact', 'half', 'centres'].includes(st.m);
        lines.push(div(['1 never worse: ', ['span', safe ? 'holds' : 'fails', safe ? 'k-pass' : 'changed'], safe ? ` (${st.e === 'equal' ? 'the shares are still one half, so this E step is the exact posterior' : 'exact posterior'}, and the M step, ${M_NAMES[st.m]}, never lowers F)` : ` (${exact ? 'the M step can lower F' : 'the E step is not the exact posterior'})`, ['span', ` · measured: ${v.falls} of 40 archives fell`, 'k-measured']]));
        lines.push(div(['2 settled: worst last-round gain ', ['span', f4(v.gain), v.gain < M.SETTLE ? 'k-pass' : 'changed'], v.gain < M.SETTLE ? ', below 0.01' : ', not below 0.01']));
        lines.push(div(['3 a real fit: worst fit ', ['span', fitWords(v.fit), v.fit >= M.FIT ? 'k-pass' : 'changed'], v.fit >= M.FIT ? ' (up to 1 below passes)' : ' (more than 1 below fails)']));
      }
      if (on) lines.push(div([['span', `one extra archive, just to look at, not part of the certificate: ${rf.length ? `fell on ${plural(rf.length, 'round', 'rounds')}` : 'never fell'}, fit ${fitWords(rl[st.T] - truth)}`, 'k-measured']]));
      $('result').replaceChildren(...lines);
      $('why').textContent = fixWhy(p);
      $('win').hidden = !st.done;
      if (st.done && $('win').dataset.done !== String(st.ledger.length)) {
        $('win').dataset.done = String(st.ledger.length);
        const e = st.ledger[st.ledger.length - 1], ol = $('win-list');
        ol.replaceChildren();
        [['Never worse: ', 'exact posterior', ' and the ', 'exact maximizer', ', so the log-likelihood cannot fall on any archive'],
          ['Settled: worst last-round gain ', f4(e.gain), ` at T = `, String(e.T), ', below 0.01'],
          ['A real fit: worst fit ', fitWords(e.fit), '', '', ''],
        ].forEach(([a, b, c, d, z]) => { const li = document.createElement('li'); rich(li, [a, ['b', b], c, ...(d ? [['b', d]] : []), z]); ol.append(li); });
        const bug = runOf(4, 'exact', 'story'), end = bug.lls[e.T], p4 = bug.params[e.T];
        countUp($('win-now'), runOf(4, 'hard', 'story').lls[M.BUDGET], end);
        $('win-story').textContent = `Ines reruns her first archive with the certified loop: ${e.T} rounds, never a step downhill, ending at ${f1(end)} with the two kinds at ${f2(p4.mu[0])} and ${f2(p4.mu[1])}, shares ${f2(p4.c[0])} and ${f2(p4.c[1])}, found without a single label. Part one holds on any archive; parts two and three were measured on the 40 test archives.`;
      }
      canvas.setAttribute('aria-label', `This case’s archive under ${E_NAMES[st.e]} and ${M_NAMES[st.m]}, ${st.T} rounds: ${rf.length ? `fell on ${rf.length} rounds` : 'never fell'}.${p ? ` Worst last-round gain on the 40 test archives: ${f4(p.v.gain)}.` : ''}`);
    }

    function countUp(el, from, to) {
      if (K.reduced.matches) { el.textContent = f1(to); return; }
      const t0 = performance.now(), span = 1400;
      const step = t => { const u = Math.min(1, (t - t0) / span); el.textContent = f1(from + (to - from) * ease(u)); if (u < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }

    function check() {
      if (!st.predicted || st.done || st.out) return;
      const v = M.atT(M.battery(firstOf(st.k), st.e, st.m), st.T);
      const p = { T: st.T, e: st.e, m: st.m, v };
      p.kind = verdict(v, st.T);
      st.tries.push(p); st.last = p;
      if (p.kind === 'ok') {
        st.done = true;
        st.ledger.push({ T: p.T, gain: v.gain, fit: v.fit, k: st.k });
        if (!st.solved) { st.solved = true; document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' })); }
      } else if (st.tries.length >= TRIES) st.out = true;
      animate(0.9);
      render();
      (st.done ? $('another') : st.out ? $('retry') : $('check')).focus();
    }

    function goCase(k) {
      anim = null; grow = 1;
      Object.assign(st, { k, tries: [], last: null, done: false, out: false, e: 'hard', m: 'exact', T: 10 });
      render();
      host.querySelector('[data-fe]').focus();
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
      ['task', 'fix-controls', 'another', 'retry', 'win', 'key-fix'].forEach(k => { $(k).hidden = true; });
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      const hard = M.sweep('story', 'hard'), soft = M.sweep('story', 'exact');
      K.ask(q, {
        question: 'Predict first. Ines’s loop gives every message wholly to its more probable kind. On 200 fresh archives drawn like her first one, each started from her guess (centres 0 and 0.5, half the mail each), on about how many does the log-likelihood fall at least once in 40 rounds?',
        options: [['none', 'None of them'], ['tenth', 'About 1 in 10'], ['two-thirds', 'About 2 in 3'], ['all', 'All of them']],
        right: 'two-thirds',
        hints: {
          none: 'Your “none” says her loop never dips. But on her first archive it fell on every round from the second to the ninth: what would make that archive the only one?',
          tenth: 'Your 1 in 10 makes her first archive a rare bad draw. Every archive here is drawn the same way and starts from the same guess, both centres below the newsletters: is there anything special about hers?',
          all: 'Your “all of them” says no archive escapes. Picture an archive where the first all-or-nothing split already matches the two humps and then stops changing: would that loop still find something to lose?',
        },
        explain: `Counted just now on archives 0 to 199: Ines’s loop fell at least once on ${hard.falls} of the ${hard.count}, and the soft loop on ${soft.falls}. Her loop gains a lot in round one and then often slides; the soft loop never does. Below is her first archive. Switch the E step, and more controls appear.`,
        onSolved: () => {
          st.predicted = true; render(); animate(1.4);
          document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act1' }));
        },
        focusAfter: () => host.querySelector('[data-e]'),
      });
      buttons('e-steps', [['exact', 'Soft: the posterior'], ['hard', 'Ines’s: all or nothing']], 'e', v => { if (v === st.e) return; st.e = v; st.flipped = true; render(); animate(1.0); });
      buttons('starts', [['story', 'Her guess: 0 and 0.5'], ['random', 'Two random messages'], ['same', 'Both at 2.0, shares 0.6 and 0.4']], 'start', v => { if (v === st.start) return; st.start = v; render(); animate(1.0); });
      $('rounds').addEventListener('input', () => { anim = null; grow = 1; st.T = Number($('rounds').value); render(); });
      $('pin').addEventListener('click', () => {
        const r = runOf(st.seed, st.e, st.start);
        st.pin = { lls: r.lls.slice(0, st.T + 1), p: r.params[st.T], final: r.lls[st.T], T: st.T, name: describe(st.e, st.start, st.seed) };
        render();
      });
      $('resample').addEventListener('click', () => {
        let seed = st.seed;
        while (seed === st.seed) seed = Math.floor(Math.random() * 1000);
        st.seed = seed; render(); animate(1.2);
      });
      $('reset').addEventListener('click', () => { Object.assign(st, fresh1(), { pin: null, flipped: false }); render(); animate(1.2); host.querySelector('[data-e]').focus(); });
    } else {
      ['explore-controls', 'pin', 'resample', 'jump', 'reset', 'key-explore'].forEach(k => { $(k).hidden = true; });
      ['task', 'fix-controls', 'key-fix'].forEach(k => { $(k).hidden = false; });
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      const eq = M.atT(M.battery(0, 'equal', 'exact'), M.BUDGET), tl = M.tilted();
      K.ask(q, {
        question: 'One prediction before the first certificate. Try a half-soft E step: soft votes, but computed as if both shares were one half. With the exact refit and all 40 rounds, on how many of the 40 test archives does the log-likelihood fall at least once?',
        options: [['0', 'None of them'], ['5', 'About 5'], ['20', 'About 20'], ['40', 'All 40']],
        right: '0',
        hints: {
          5: 'Your 5 expects a few dips. This E step keeps every belief soft and the refit is exact; it is only wrong about the shares. On these archives, from a start with both shares at one half, how far off is that?',
          20: 'Your 20 is the scale of the all-or-nothing loop, which throws away most of each belief. This E step keeps every belief soft and is only wrong about the shares: does it throw away as much?',
          40: 'Your 40 says every archive dips. This E step keeps every belief soft and the refit is exact; it is only wrong about the shares. Does that make every archive go downhill?',
        },
        explain: `${eq.falls ? `It fell on ${eq.falls} of the 40` : 'None of the 40 fell'}. That is a measurement, not a guarantee. This E step is not the posterior for the current shares, so the theorem’s chain does not cover it: started instead from shares 0.9 and 0.1 at two random messages, the same loop falls on ${tl.falls} of ${tl.count} archives. Part one of the certificate asks for the theorem, not a lucky count. Now certify a loop.`,
        onSolved: () => { st.predicted = true; render(); },
        focusAfter: () => host.querySelector('[data-fe]'),
      });
      const pick = (key, v) => { if (st.done || st.out) return; st[key] = v; render(); };
      buttons('fix-e', Object.entries(E_NAMES).map(([v, t]) => [v, t[0].toUpperCase() + t.slice(1)]), 'fe', v => pick('e', v));
      buttons('fix-m', Object.entries(M_NAMES).map(([v, t]) => [v, t[0].toUpperCase() + t.slice(1)]), 'fm', v => pick('m', v));
      $('t').addEventListener('input', () => { if (st.done || st.out) return; anim = null; grow = 1; st.T = Number($('t').value); render(); });
      $('check').addEventListener('click', check);
      $('retry').addEventListener('click', () => goCase(st.k % CASES + 1));
      $('another').addEventListener('click', () => goCase(st.k % CASES + 1));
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
