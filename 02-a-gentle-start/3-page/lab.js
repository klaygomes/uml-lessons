/* Tally drawing adapted from the iwrzwr visual archive, Marginal Print. MIT License, Copyright (c) 2026 Kagan Yaldizkaya. */
(() => {
  const K = window.Kit, D = 30, RUNS = 1000, M_MAX = 100, BUDGET = 300, L_MAX = 400, FRESH = 1000, SEED = 20261127;
  const TARGETS = [[0.1, 0.05], [0.05, 0.01], [0.04, 0.05], [0.05, 0.001]];
  const FEATURE = ['“FREE” in the subject', 'a link', 'an unknown sender', 'sent at night', 'an attachment'];
  const num = n => Math.round(n).toLocaleString('en-US');
  const tok = k => getComputedStyle(document.documentElement).getPropertyValue(k).trim();
  const size = k => parseFloat(tok(k));
  const pct = (v, d = 1) => `${(v * 100).toFixed(d)}%`;
  const riskText = r => (r === 0 ? '0%' : r < 0.001 ? 'under 0.1%' : pct(r));
  const ease = u => 1 - (1 - u) ** 3;

  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const message = r => Math.floor(r() * 2 ** D);
  const maskOf = fs => fs.reduce((a, j) => a | (1 << j), 0);
  const says = (mask, x) => (x & mask) === mask;
  const bits = x => { let n = 0; for (let v = x; v; v &= v - 1) n++; return n; };

  const SINGLES = Array.from({ length: D }, (_, j) => [j]);
  const PAIRS = SINGLES.flatMap(([j]) => Array.from({ length: D - j - 1 }, (_, i) => [j, j + i + 1]));
  const PAIR_CLASS = [...SINGLES, ...PAIRS];
  const riskVs = (h, t) => 2 ** -h.length + 2 ** -t.length - 2 * 2 ** -new Set([...h, ...t]).size;
  const hName = h => `h_{${h.map(j => j + 1).join(',')}}`;

  const TRUTH = [0, 2], TM = maskOf(TRUTH);
  const RISKS = [0.25, 0.375, 0.5];
  const WRONG = PAIR_CLASS.filter(h => maskOf(h) !== TM).map(h => ({ mask: maskOf(h), g: RISKS.indexOf(riskVs(h, TRUTH)) }));
  const GROUP_SIZE = RISKS.map((_, g) => WRONG.filter(h => h.g === g).length);
  const sumBound = m => RISKS.reduce((t, r, g) => t + GROUP_SIZE[g] * (1 - r) ** m, 0);
  const guaranteeBound = m => 465 * Math.exp(-0.05 * m);

  const CLASSES = {
    one: { name: 'one feature', size: '30', logH: Math.log(30), contains: false },
    pairs: { name: 'one or two features', size: '465', logH: Math.log(465), contains: true },
    conj: { name: 'conjunctions of literals', size: '3^{30} + 1', logH: Math.log(3 ** 30 + 1), contains: true },
    any: { name: 'anything goes', size: '2^{2^30}', logH: 2 ** 30 * Math.log(2), contains: true },
  };
  const needed = (cls, [eps, delta]) => Math.ceil((CLASSES[cls].logH + Math.log(1 / delta)) / eps);

  function sci(v) {
    if (v === 0) return '0';
    const e = Math.floor(Math.log10(v)), m = v / 10 ** e;
    return `${m.toFixed(2)} × 10^{${e < 0 ? '−' : ''}${Math.abs(e)}}`;
  }
  function bigText(logV) {
    if (logV > 700) return `e^{${num(logV)}}`;
    const v = Math.exp(logV);
    if (v >= 1e6 || v < 1e-4) return sci(v);
    if (v >= 100) return num(v);
    return v.toPrecision(3);
  }
  function labelsWord(n) {
    if (n >= 1e9) return `about ${(n / 1e9).toFixed(1)} billion`;
    return num(n);
  }

  function frag(text) {
    const f = document.createDocumentFragment();
    String(text).split(/([_^]\{(?:[^{}]|\{[^{}]*\})*\})/).forEach(part => {
      const m = part.match(/^([_^])\{(.*)\}$/);
      if (!m) { if (part) f.append(part); return; }
      const s = document.createElement(m[1] === '_' ? 'sub' : 'sup');
      s.append(frag(m[2].replace(/\^(\d+)/g, '^{$1}')));
      f.append(s);
    });
    return f;
  }
  function line(...parts) {
    const p = document.createElement('div');
    parts.forEach(x => {
      if (x && typeof x === 'object' && !(x instanceof Node)) {
        const s = document.createElement('span'); s.className = x.ok !== undefined ? 'ok' : 'changed';
        s.append(frag(x.ok !== undefined ? x.ok : x.changed)); p.append(s);
      } else if (x instanceof Node) p.append(x);
      else p.append(frag(x));
    });
    return p;
  }
  function key(host, items) {
    host.replaceChildren(...items.map(([cls, text]) => {
      const s = document.createElement('span'), i = document.createElement('i');
      i.className = cls; s.append(i, frag(text)); return s;
    }));
  }

  function simulate(seed) {
    const r = rng(seed), last = new Uint8Array(RUNS * 3), hist = new Float64Array(M_MAX + 2);
    const xs = new Uint32Array(M_MAX), fx = new Uint8Array(M_MAX);
    for (let s = 0; s < RUNS; s++) {
      for (let i = 0; i < M_MAX; i++) { xs[i] = message(r); fx[i] = says(TM, xs[i]) ? 1 : 0; }
      for (const h of WRONG) {
        let d = M_MAX + 1;
        for (let i = 0; i < M_MAX; i++) if ((says(h.mask, xs[i]) ? 1 : 0) !== fx[i]) { d = i + 1; break; }
        hist[d]++;
        if (d > last[s * 3 + h.g]) last[s * 3 + h.g] = d;
      }
    }
    return { last, hist };
  }
  const regionOf = (sim, s, m) => (sim.last[s * 3] > m ? 1 : 0) | (sim.last[s * 3 + 1] > m ? 2 : 0) | (sim.last[s * 3 + 2] > m ? 4 : 0);
  const survivors = (sim, m) => { let n = 0; for (let d = m + 1; d <= M_MAX + 1; d++) n += sim.hist[d]; return n; };

  const KEY1 = [['k-safe', 'safe sequence: no bad hypothesis survives it'], ['k-mis', 'misleading sequence'], ['k-oval', 'oval 0.25'], ['k-oval k-dash', 'oval 0.375'], ['k-oval k-dot', 'oval 0.5']];
  const OVAL_C = [[0, -0.3], [0.26, 0.15], [-0.26, 0.15]], OVAL_R = 0.5;
  const inOval = ([x, y], g) => Math.hypot(x - OVAL_C[g][0], y - OVAL_C[g][1]) < OVAL_R;
  const regionAt = p => (inOval(p, 0) ? 1 : 0) | (inOval(p, 1) ? 2 : 0) | (inOval(p, 2) ? 4 : 0);
  function spot(s, reg) {
    const r = rng(SEED + 7 * (s * 8 + reg) + 1);
    for (let t = 0; t < 600; t++) {
      const a = r() * 2 * Math.PI, d = 0.93 * Math.sqrt(r()), p = [d * Math.cos(a), d * Math.sin(a)];
      if (regionAt(p) === reg) return p;
    }
    return [0, 0];
  }

  function mount(host, mode) {
    host.replaceChildren(document.getElementById('erm-lab').content.cloneNode(true));
    const uid = `${host.id}-`, $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    const explore = mode === 'explore';
    let resets = 0, counting = 0;
    const T = () => ({ fig: size('--text-fig'), small: size('--text-small'), hair: size('--line-hair'), strong: size('--line-strong'), mark: size('--line-mark') });

    const st = explore
      ? { m: 30, predicted: false, sim: null, seed: SEED, draws: 0, shown: 0, mv: 1, from: null, pinned: null, spots: new Map() }
      : { predicted: false, cls: 'any', labels: 50, round: 0, rule: null, run: null, solved: false, r: rng(SEED + 11), p: 0 };

    const loop = K.loop(host, dt => {
      let busy = false;
      if (explore) {
        if (st.shown < RUNS) { st.shown = Math.min(RUNS, st.shown + dt * 600); busy = true; }
        if (st.mv < 1) { st.mv = Math.min(1, st.mv + dt / 0.4); busy = true; }
      } else if (st.run && st.p < st.run.m) { st.p = Math.min(st.run.m, st.p + dt * Math.max(60, st.run.m / 1.2)); busy = true; }
      stage.redraw();
      if (!busy) loop.stop();
    });
    const still = () => K.reduced.matches;

    function at(s, reg) {
      const k = s * 8 + reg;
      if (!st.spots.has(k)) st.spots.set(k, spot(s, reg));
      return st.spots.get(k);
    }
    function counts(upto) {
      const c = [0, 0, 0, 0];
      if (!st.sim) return c;
      for (let s = 0; s < upto; s++) {
        const reg = regionOf(st.sim, s, st.m);
        if (reg & 1) c[0]++; if (reg & 2) c[1]++; if (reg & 4) c[2]++; if (reg) c[3]++;
      }
      return c;
    }

    function geo1(w) {
      const phone = w < 560, top = 30;
      if (phone) { const R = Math.min((w - 24) / 2, 130); return { phone, R, cx: w / 2, cy: top + 6 + R, tx: 12, tw: w - 24, ty: top + 2 * R + 54 }; }
      const R = Math.min(150, (w * 0.5 - 40) / 2), cx = 20 + R;
      return { phone, R, cx, cy: top + 6 + R, tx: cx + R + 44, tw: w - (cx + R + 44) - 12, ty: top + 14 };
    }
    const ROW = 42;

    function drawExplore(s) {
      const { pen, c, w, ctx } = s, t = T(), g = geo1(w), shown = Math.floor(st.shown);
      const title = !st.predicted ? 'answer the question to draw the sequences'
        : g.phone ? `1,000 sequences, m = ${st.m}` : `1,000 training sequences of m = ${st.m} messages each`;
      pen.text(title, 12, 18, { align: 'left', color: c.ink, size: t.small, font: 'ui', weight: 500 });
      ctx.lineWidth = t.strong; ctx.strokeStyle = c.rule; ctx.beginPath(); ctx.arc(g.cx, g.cy, g.R, 0, 2 * Math.PI); ctx.stroke();
      const X = p => g.cx + p[0] * g.R, Y = p => g.cy + p[1] * g.R;
      const dashes = [[], [6, 4], [t.strong, 4]];
      OVAL_C.forEach((o, i) => {
        ctx.setLineDash(dashes[i]); ctx.lineWidth = i === 2 ? t.strong * 1.4 : t.strong; ctx.strokeStyle = c.soft;
        ctx.beginPath(); ctx.arc(X(o), Y(o), OVAL_R * g.R, 0, 2 * Math.PI); ctx.stroke();
      });
      ctx.setLineDash([]);
      const dot = Math.max(1.6, g.R / 75), latest = st.shown < RUNS ? shown - 1 : -1;
      if (st.sim) {
        const u = ease(st.mv);
        for (let k = 0; k < shown; k++) {
          const reg = regionOf(st.sim, k, st.m), p = at(k, reg);
          let q = p;
          if (u < 1 && st.from) { const a = at(k, st.from[k]); q = [a[0] + (p[0] - a[0]) * u, a[1] + (p[1] - a[1]) * u]; }
          pen.dot(X(q), Y(q), reg ? dot * 1.25 : dot, reg ? c.accent : c.soft, reg ? 1 : 0.7);
        }
        if (latest >= 0) { const p = at(latest, regionOf(st.sim, latest, st.m)); pen.ring(X(p), Y(p), dot * 3.2, c.ink, t.strong); }
      }
      ['0.25', '0.375', '0.5'].forEach((lab, i) => {
        const o = OVAL_C[i], len = Math.hypot(o[0], o[1]), p = [o[0] / len * 0.64, o[1] / len * 0.64];
        ctx.font = `500 ${t.fig}px ${tok('--font-mono')}`;
        const tw = ctx.measureText(lab).width;
        pen.rect(X(p) - tw / 2 - 3, Y(p) - t.fig + 1, tw + 6, t.fig + 4, c.paper, 0.88);
        pen.text(lab, X(p), Y(p), { color: c.ink, size: t.fig, weight: 500 });
      });
      pen.text('safe: outside every oval', g.cx, g.cy + g.R + 16, { color: c.soft, size: t.fig });

      const cnt = counts(st.predicted ? shown : 0), known = st.predicted && st.sim;
      const lreg = latest >= 0 ? regionOf(st.sim, latest, st.m) : 0;
      const rows = [
        { label: 'oval 0.25 · 58 hypotheses', v: cnt[0], dash: 0, hit: lreg & 1 },
        { label: 'oval 0.375 · 378 hypotheses', v: cnt[1], dash: 1, hit: lreg & 2 },
        { label: 'oval 0.5 · 28 hypotheses', v: cnt[2], dash: 2, hit: lreg & 4 },
        { label: 'the three ovals added up', v: cnt[0] + cnt[1] + cnt[2], sum: true },
        { label: 'misleading: in at least one oval', v: cnt[3], mis: true, hit: lreg },
      ];
      const x0 = g.tx, x1 = g.tx + g.tw - 52, bw = x1 - x0;
      rows.forEach((row, i) => {
        const y = g.ty + i * ROW, by = y + 8, bh = 8;
        let lx = x0;
        if (row.dash !== undefined) {
          ctx.setLineDash(dashes[row.dash]); ctx.lineWidth = row.dash === 2 ? t.strong * 1.4 : t.strong; ctx.strokeStyle = c.soft;
          ctx.beginPath(); ctx.moveTo(x0, y - 4); ctx.lineTo(x0 + 18, y - 4); ctx.stroke(); ctx.setLineDash([]);
          lx = x0 + 26;
        }
        pen.text(row.label, lx, y, { align: 'left', color: row.mis ? c.ink : c.soft, size: t.fig, font: 'ui', weight: row.mis ? 500 : 400 });
        pen.rect(x0, by, bw, bh, c.paper2);
        const frac = known ? Math.min(row.v / RUNS, 1) : 0;
        pen.rect(x0, by, bw * frac, bh, row.mis ? c.accent : c.ink, row.sum ? 0.45 : 1);
        if (known && row.v > RUNS) pen.text('past the bar', x1, by - 4, { align: 'right', color: c.accentInk, size: t.fig });
        if (row.hit && known && frac > 0) pen.rect(x0 + bw * frac - 3, by - 3, 3, bh + 6, c.accent);
        if (st.pinned) {
          const pv = Math.min(st.pinned.cnt[i] / RUNS, 1);
          pen.line([[x0 + bw * pv, by - 5], [x0 + bw * pv, by + bh + 5]], c.input, t.strong, [3, 2]);
        }
        pen.text(known ? num(row.v) : '?', g.tx + g.tw, by + bh, { align: 'right', color: c.ink, size: t.fig, weight: row.mis ? 500 : 400 });
      });
      const sy = g.ty + rows.length * ROW - 6;
      [[0, '0'], [0.5, '500'], [1, '1,000']].forEach(([f, lab]) => {
        pen.line([[x0 + bw * f, sy - 8], [x0 + bw * f, sy - 4]], c.soft, t.hair);
        pen.text(lab, x0 + bw * f, sy + 8, { align: f === 0 ? 'left' : f === 1 ? 'right' : 'center', color: c.soft, size: t.fig });
      });
    }
    const height1 = w => { const g = geo1(w); return Math.max(g.cy + g.R + 26, g.ty + 5 * ROW + 10); };

    function geo2(w) {
      const phone = w < 560, cols = phone ? 25 : 50, cell = Math.min(phone ? 11 : 13, (w - 24) / cols);
      const sy = 46, sh = (L_MAX / cols) * cell, ty = sy + sh + 30;
      const gcols = phone ? 40 : 50, gcell = phone ? Math.min(10, (w - 24) / gcols) : cell, gy = ty + 50;
      return { phone, cols, cell, sy, sh, ty, gcols, gcell, gy, gh: (FRESH / gcols) * gcell };
    }

    function drawFix(s) {
      const { pen, c, w, ctx } = s, t = T(), g = geo2(w), cls = CLASSES[st.cls], run = st.run, p = run ? Math.floor(st.p) : 0, done = run && st.p >= run.m;
      const [eps, delta] = TARGETS[st.round % TARGETS.length];
      pen.text(g.phone ? cls.name : `class: ${cls.name}`, 12, 18, { align: 'left', color: c.ink, size: t.small, font: 'ui', weight: 500 });
      pen.text(`ε = ${eps}, δ = ${delta}`, w - 12, 18, { align: 'right', color: c.soft, size: t.fig });
      pen.text(run ? `${num(run.m)} labelled messages` : 'labelled messages: none yet', 12, g.sy - 8, { align: 'left', color: c.soft, size: t.fig });
      const sx = 12, rowsBudget = BUDGET / g.cols;
      for (let i = 0; i < L_MAX; i++) {
        const x = sx + (i % g.cols) * g.cell, y = g.sy + Math.floor(i / g.cols) * g.cell, q = g.cell - 3;
        if (run && i < p) {
          const col = i >= BUDGET ? c.accent : c.ink;
          if (run.ys[i]) pen.rect(x, y, q, q, col);
          else { ctx.strokeStyle = col; ctx.lineWidth = t.hair; ctx.strokeRect(x + 0.5, y + 0.5, q - 1, q - 1); }
        } else pen.rect(x + q / 2 - 1, y + q / 2 - 1, 2, 2, c.soft, i >= BUDGET ? 0.3 : 0.6);
      }
      const by = g.sy + rowsBudget * g.cell - 1.5;
      pen.line([[sx, by], [sx + g.cols * g.cell - 3, by]], c.soft, t.strong, [5, 4]);
      ctx.font = `400 ${t.fig}px ${tok('--font-mono')}`;
      const bl = 'budget 300 above this line', bw = ctx.measureText(bl).width, bx = sx + g.cols * g.cell - 3;
      pen.rect(bx - bw - 4, by + 3, bw + 4, t.fig + 4, c.paper, 0.92);
      pen.text(bl, bx, by + t.fig + 3, { align: 'right', color: c.soft, size: t.fig });

      const tx0 = 12, tx1 = w - 64;
      if (st.cls === 'one' || st.cls === 'pairs') {
        const H = st.cls === 'one' ? 30 : 465, alive = run ? run.deaths.filter(d => d > p).length : H;
        pen.text('consistent hypotheses', tx0, g.ty, { align: 'left', color: c.soft, size: t.fig, font: 'ui' });
        pen.rect(tx0, g.ty + 8, tx1 - tx0, 8, c.paper2);
        pen.rect(tx0, g.ty + 8, (tx1 - tx0) * alive / H, 8, c.ink);
        pen.text(`${num(alive)} of ${H}`, w - 12, g.ty + 16, { align: 'right', color: run && done && !alive ? c.accentInk : c.ink, size: t.fig, weight: 500 });
      } else {
        const text = st.cls === 'any'
          ? `consistent hypotheses: 2 to the power (2³⁰ − ${num(run ? run.seenAt(p) : 0)})`
          : run && done ? `consistent hypotheses: too many to count; ERM keeps ${run.lits ? `${run.lits} literals` : 'the rule that never says junk'}` : 'consistent hypotheses: too many to count';
        pen.text(text, tx0, g.ty + 12, { align: 'left', color: c.soft, size: t.fig, font: 'ui' });
      }

      const gtitle = !run ? '1,000 fresh messages: run ERM to score the returned hypothesis' : !done ? '1,000 fresh messages: waiting for ERM'
        : g.phone ? `1,000 fresh messages: wrong on ${num(run.freshWrong)}` : `the returned hypothesis on 1,000 fresh messages: wrong on ${num(run.freshWrong)}`;
      pen.text(gtitle, 12, g.gy - 10, { align: 'left', color: c.ink, size: t.fig, font: 'ui', weight: 500 });
      for (let i = 0; i < FRESH; i++) {
        const x = 12 + (i % g.gcols) * g.gcell, y = g.gy + Math.floor(i / g.gcols) * g.gcell;
        if (done && run.freshMiss[i]) pen.rect(x, y, g.gcell - 1, g.gcell - 1, c.accent);
        else pen.rect(x + g.gcell / 2 - 1, y + g.gcell / 2 - 1, 2, 2, c.soft, 0.5);
      }
    }
    const height2 = w => { const g = geo2(w); return g.gy + g.gh + 12; };

    const stage = K.stage($('stage'), s => (explore ? drawExplore(s) : drawFix(s)), { height: w => (explore ? height1(w) : height2(w)) });

    function exploreWhy() {
      const m = st.m, cnt = counts(RUNS), sum = sumBound(m), bound = guaranteeBound(m);
      const added = cnt[0] + cnt[1] + cnt[2];
      const tail = bound > 1
        ? ` The guarantee’s bound 465e^{−0.05m} is ${bound.toFixed(bound < 10 ? 2 : bound < 100 ? 1 : 0)} here, above 1, so it says nothing yet: it must hold for the worst distribution, and it first drops below 1 at m = 123.`
        : '';
      if (m <= 10) return `Almost every sequence is misleading: with ${m} example${m === 1 ? '' : 's'}, some of the 464 bad hypotheses nearly always survive. The ovals overlap heavily, so adding them up counts ${num(added)} where only ${num(cnt[3])} sequences are misleading, and the step 3 sum Σ(1 − L(h))^{m} is ${sum.toFixed(sum >= 10 ? 1 : 2)}, a “probability” above 1.${tail}`;
      if (m <= 22) return `Misleading sequences are thinning out: ${num(cnt[3])} of 1,000. The ovals still overlap, so the three tallies added up (${num(added)}) overcount them. That overcount is the price of the union bound, step 3.${tail}`;
      if (m <= 45) return `Misleading sequences are rare now, ${num(cnt[3])} of 1,000, and they sit almost only in the 0.25 oval: the bad hypotheses closest to the truth are the last to die. The ovals barely overlap any more, so the step 3 sum, ${sum < 0.001 ? sci(sum) : sum.toFixed(4)}, is close to the real rate.${tail}`;
      return `${cnt[3] ? `Only ${num(cnt[3])} of 1,000 sequences are misleading.` : 'Not one of these 1,000 sequences is misleading.'} Every bad hypothesis has been ruled out by some example in almost every sequence.${tail}`;
    }

    function act1Render() {
      const shown = st.predicted, m = st.m;
      $('m').value = m; $('m-out').textContent = m;
      ['m', 'resample', 'pin'].forEach(k => { $(k).disabled = !shown; });
      if (!shown) {
        $('result').replaceChildren(line(`m = ${m} · misleading: ? of 1,000`), line('bad hypotheses still consistent: ?'), line('guarantee bound 465e^{−0.05m}: ?'));
        $('why').textContent = 'Answer the question above to draw the sequences and unlock the slider.';
      } else {
        const cnt = counts(RUNS), surv = survivors(st.sim, m), sum = sumBound(m), bound = guaranteeBound(m);
        const sumText = sum >= 10 ? sum.toFixed(1) : sum >= 0.01 ? sum.toFixed(sum >= 1 ? 2 : 4) : sci(sum);
        $('result').replaceChildren(
          line(`m = ${m} · misleading: `, { changed: `${num(cnt[3])} of 1,000` }, ` (${pct(cnt[3] / RUNS)})`),
          line(`bad hypotheses still consistent: ${num(surv)} across the 1,000 · Σ(1 − L(h))^{m} = ${sumText} per sequence`),
          line(`guarantee bound 465e^{−0.05m} = ${bound.toFixed(bound < 10 ? 2 : bound < 100 ? 1 : 0)}`, bound > 1 ? { changed: ' · above 1: no information' } : ''),
        );
        $('why').replaceChildren(frag(exploreWhy()));
      }
      $('compare').hidden = !st.pinned;
      if (st.pinned) {
        const P = st.pinned, cnt = counts(RUNS), same = P.m === m && P.seed === st.seed;
        $('compare').textContent = same ? `Pinned: m = ${m}, ${num(cnt[3])} misleading. Move m or draw new sequences to compare.`
          : `Pinned: m = ${P.m}, ${num(P.cnt[4])} of 1,000 misleading. Now: m = ${m}, ${num(cnt[3])}.`;
      }
      const cnt = counts(RUNS);
      $('stage').setAttribute('aria-label', shown
        ? `1,000 training sequences of ${m} messages: ${num(cnt[3])} misleading. Ovals: ${num(cnt[0])} with a surviving 0.25 hypothesis, ${num(cnt[1])} with a 0.375 one, ${num(cnt[2])} with a 0.5 one.`
        : 'An empty circle of training sequences with three overlapping ovals; nothing drawn yet.');
    }

    function draw1(fresh) {
      if (fresh) { st.sim = simulate(st.seed); st.spots = new Map(); st.shown = 0; st.from = null; st.mv = 1; }
      if (still()) { st.shown = RUNS; st.mv = 1; }
      loop.start();
      stage.redraw();
    }
    function setM(m) {
      if (st.sim) { st.from = new Uint8Array(RUNS); for (let k = 0; k < RUNS; k++) st.from[k] = regionOf(st.sim, k, st.m); }
      st.m = m; st.mv = still() ? 1 : 0;
      draw1(false);
    }

    function trainOnce() {
      const m = st.labels, rule = st.rule, rm = maskOf(rule), xs = new Uint32Array(m), ys = new Uint8Array(m);
      for (let i = 0; i < m; i++) { xs[i] = message(st.r); ys[i] = says(rm, xs[i]) ? 1 : 0; }
      const run = { m, xs, ys, cls: st.cls };
      const fr = rng(SEED + 101 + st.round), fresh = Array.from({ length: FRESH }, () => message(fr));
      let h = () => 0;
      if (st.cls === 'one' || st.cls === 'pairs') {
        const H = st.cls === 'one' ? SINGLES : PAIR_CLASS, errs = [], deaths = [];
        H.forEach(hy => {
          const mk = maskOf(hy); let e = 0, d = m + 1;
          for (let i = 0; i < m; i++) if ((says(mk, xs[i]) ? 1 : 0) !== ys[i]) { e++; if (d > m) d = i + 1; }
          errs.push(e); deaths.push(d);
        });
        const best = Math.min(...errs), ties = H.map((_, i) => i).filter(i => errs[i] === best), pick = ties[Math.floor(st.r() * ties.length)];
        const hy = H[pick], mk = maskOf(hy);
        Object.assign(run, { deaths, hy, name: hName(hy), ls: best / m, consistent: errs.filter(e => e === 0).length, risk: riskVs(hy, rule), size: H.length });
        h = x => says(mk, x);
      } else if (st.cls === 'conj') {
        const full = 2 ** D - 1;
        let on = full, off = full, pos = 0;
        for (let i = 0; i < m; i++) if (ys[i]) { pos++; on &= xs[i]; off &= ~xs[i] & full; }
        on >>>= 0; off >>>= 0;
        const lits = pos ? bits(on) + bits(off) : 0;
        Object.assign(run, { lits, ls: 0, risk: pos ? 0.25 - 2 ** -lits : 0.25, name: pos ? `a conjunction of ${lits} literals` : 'the rule that never says junk' });
        h = pos ? x => (x & on) === on && (x & off) === 0 : () => false;
      } else {
        const seen = new Set(), order = [];
        for (let i = 0; i < m; i++) { if (!seen.has(xs[i])) { seen.add(xs[i]); order.push(i); } }
        const junkSeen = new Set(); for (let i = 0; i < m; i++) if (ys[i]) junkSeen.add(xs[i]);
        Object.assign(run, { ls: 0, risk: (2 ** (D - 2) - junkSeen.size) / 2 ** D, name: 'the memorizer', seenAt: p => order.filter(i => i < p).length });
        h = x => junkSeen.has(x);
      }
      run.freshMiss = fresh.map(x => (h(x) ? 1 : 0) !== (says(rm, x) ? 1 : 0));
      run.freshWrong = run.freshMiss.filter(Boolean).length;
      run.freshJunk = fresh.filter(x => says(rm, x)).length;
      run.freshJunkMissed = fresh.filter(x => says(rm, x) && !h(x)).length;
      const target = TARGETS[st.round % TARGETS.length];
      run.need = needed(st.cls, target);
      run.logBound = CLASSES[st.cls].logH - target[0] * m;
      run.covered = CLASSES[st.cls].contains && m >= run.need;
      st.runId = (st.runId || 0) + 1;
      st.run = run;
      st.solved = st.cls === 'pairs' && m >= run.need && m <= BUDGET;
      st.p = still() ? m : 0;
      loop.start();
    }

    function fixWhy() {
      if (!st.predicted) return 'Answer the question above to unlock the controls.';
      const run = st.run;
      if (!run) return 'Choose a hypothesis class and a number of labels, then press “Run ERM”.';
      const [eps, delta] = TARGETS[st.round % TARGETS.length];
      const over = run.m > BUDGET, tail = over ? ` And ${num(run.m)} labels is over this week’s budget of 300: your users will not click that many.` : '';
      if (run.cls === 'any') return `Consistent with all your examples, and wrong on ${riskText(run.risk)} of fresh messages. The guarantee would need ${labelsWord(run.need)} labels for this class: more than there are distinct messages.${tail}`;
      if (run.cls === 'one') {
        if (run.ls > 0) return `No hypothesis in this class is consistent with your examples: the best one, ${run.name}, is wrong on ${pct(run.ls)} of them. The real rule is not in the class, so realizability fails and the guarantee promises nothing.${tail}`;
        return `Consistent, but the returned hypothesis is wrong on ${riskText(run.risk)} of fresh messages. Is the rule in your class?${tail}`;
      }
      if (run.cls === 'conj') {
        if (run.m < run.need) return `The class contains the rule, but the guarantee needs ${num(run.need)} labels here, over your budget of 300.${tail}`;
        return `The class contains the rule and ${num(run.m)} labels meets the guarantee, but it is over your budget of 300: your users will not click that many.`;
      }
      if (run.m < run.need) return `This run may be fine, but the guarantee does not back it yet: with ${num(run.m)} labels the bound |H|e^{−εm} is ${bigText(run.logBound)}, above δ = ${delta}. Find the m where the bound falls to δ, then run again.`;
      if (over) return `The guarantee backs this class from ${num(run.need)} labels, and ${num(run.m)} is over your budget of 300: your users will not click that many.`;
      return `Fixed. The class contains the rule, and with ${num(run.m)} labels the bound |H|e^{−εm} is ${bigText(run.logBound)}, at most δ = ${delta}: whatever the distribution, at most a ${pct(delta, delta < 0.01 ? 1 : 0)} chance that ERM returns a hypothesis with true risk above ${eps}. This run returned ${run.name}, true risk ${riskText(run.risk)}.`;
    }

    function act2Render() {
      const cls = CLASSES[st.cls], run = st.run, [eps, delta] = TARGETS[st.round % TARGETS.length];
      host.querySelectorAll('[data-cls]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.cls === st.cls)); b.disabled = !st.predicted; });
      $('labels').value = st.labels; $('labels').disabled = !st.predicted;
      $('labels-out').textContent = st.labels > BUDGET ? `${st.labels}, over the budget of 300` : `${st.labels} of a budget of 300`;
      $('train').disabled = !st.predicted;
      $('task-text').textContent = st.round === 0
        ? 'The spammers moved again. This week a message is junk exactly when two of the thirty features are both on, and nobody knows which two. Pick a hypothesis class and a number of labels, then run ERM. Goal: a choice the finite-class guarantee backs, within the budget of 300 labels.'
        : 'The spammers moved again: two other features this week, and your manager has a new target. Same budget, same goal.';
      $('target').textContent = `Target: true risk at most ε = ${eps}, with confidence 1 − δ = ${+(1 - delta).toFixed(3)}.`;
      const parts = [];
      if (run) {
        const cons = run.consistent !== undefined ? `consistent: ${run.consistent} of ${run.size}` : 'consistent with every example';
        parts.push(line(`${cls.name} · ${num(run.m)} labels · ${cons} · returns ${run.name}`));
        parts.push(line('empirical risk ', run.ls > 0 ? { changed: pct(run.ls) } : '0', ' · true risk ', st.solved ? { ok: riskText(run.risk) } : run.risk >= 0.01 ? { changed: riskText(run.risk) } : riskText(run.risk)));
        const g = !CLASSES[run.cls].contains ? 'guarantee: holds only if the rule is in the class'
          : `guarantee: |H|e^{−εm} = ${bigText(run.logBound)} ${run.covered ? '≤' : '>'} δ = ${delta}`;
        parts.push(line(g, st.solved ? { ok: ' · covered, within budget' } : run.covered ? { changed: ' · covered, over budget' } : CLASSES[run.cls].contains ? { changed: ' · not covered' } : ''));
      } else parts.push(line(`${cls.name} · ${num(st.labels)} labels · not run yet`));
      $('result').replaceChildren(...parts);
      $('why').replaceChildren(frag(fixWhy()));
      host.querySelectorAll('[data-note]').forEach(el => { el.hidden = el.dataset.note !== st.cls; });
      $('another').hidden = !st.solved;
      $('win').hidden = !st.solved;
      if (st.solved) {
        const [j, k] = st.rule;
        $('win-line').replaceChildren(frag(`You bought ${num(run.m)} labels; the guarantee backs one or two features from ${num(run.need)}. This week’s rule was features ${j + 1} and ${k + 1}${j < 5 && k < 5 ? ` (${FEATURE[j]} and ${FEATURE[k]})` : ''}, and ERM returned ${run.name}.`));
        $('win-before').textContent = num(run.freshJunk);
        countDown($('win-after'), run.freshJunk, run.freshJunkMissed);
        $('inbox').setAttribute('aria-label', `This week’s 1,000 fresh messages: ${num(run.freshJunk)} junk messages reach the inbox with the memorizer, ${num(run.freshJunkMissed)} now.`);
        document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' }));
      }
      $('stage').setAttribute('aria-label', run
        ? `${cls.name}, ${num(run.m)} labels: ERM returns ${run.name}, empirical risk ${pct(run.ls)}, wrong on ${num(run.freshWrong)} of 1,000 fresh messages.`
        : `${cls.name}: no labels yet.`);
    }

    const inbox = K.stage($('inbox'), s => {
      const { pen, c, w } = s, t = T(), run = st.run;
      if (!run || !st.solved || !run.junkOrder) return;
      if (still()) {
        const gap = Math.max(16, w * 0.06), gw = (w - gap) / 2, cs = gw / 40, top = t.fig + 8;
        pen.text(`${gw < 200 ? 'memorizer' : 'with the memorizer'}: ${num(run.freshJunk)}`, 0, t.fig, { align: 'left', color: c.ink, size: t.fig });
        pen.text(`now: ${num(run.freshJunkMissed)}`, gw + gap, t.fig, { align: 'left', color: c.ink, size: t.fig });
        [[0, i => run.isJunk[i]], [gw + gap, i => run.isJunk[i] && run.freshMiss[i]]].forEach(([ox, on]) => {
          for (let i = 0; i < FRESH; i++) {
            const x = ox + (i % 40) * cs, y = top + Math.floor(i / 40) * cs;
            if (on(i)) pen.rect(x, y, cs - 0.5, cs - 0.5, c.accent);
            else pen.rect(x + cs / 2 - 0.75, y + cs / 2 - 0.75, 1.5, 1.5, c.soft, 0.5);
          }
        });
        return;
      }
      const cell = w / 50, shown = st.inboxShown ?? run.freshJunk, order = run.junkOrder, live = new Set(order.slice(0, shown));
      for (let i = 0; i < FRESH; i++) {
        const x = (i % 50) * cell, y = Math.floor(i / 50) * cell;
        if (live.has(i)) pen.rect(x, y, cell - 1, cell - 1, c.accent);
        else pen.rect(x + cell / 2 - 1, y + cell / 2 - 1, 2, 2, c.soft, 0.5);
      }
    }, { height: w => (still() ? Math.round(size('--text-fig') + 8 + 25 * ((w - Math.max(16, w * 0.06)) / 2) / 40) : Math.round(w / 50 * 20)) });

    function countDown(el, from, to) {
      if (el.dataset.run === String(st.runId)) return;
      el.dataset.run = String(st.runId);
      cancelAnimationFrame(counting);
      const run = st.run;
      run.isJunk = Array.from({ length: FRESH }, (_, i) => run.freshJunkIdx.has(i));
      run.junkOrder = [...run.freshJunkIdx].sort((a, b) => (run.freshMiss[b] ? 1 : 0) - (run.freshMiss[a] ? 1 : 0) || ((a * 2654435761) >>> 0) % 997 - ((b * 2654435761) >>> 0) % 997);
      const show = v => { el.textContent = num(v); st.inboxShown = v; inbox.resize(); };
      if (still()) { show(to); return; }
      const t0 = performance.now(), span = 900;
      const step = now => {
        const u = Math.min(1, (now - t0) / span);
        show(Math.round(from + (to - from) * ease(u)));
        if (u < 1) counting = requestAnimationFrame(step);
      };
      counting = requestAnimationFrame(step);
    }

    function render() {
      if (explore) act1Render(); else act2Render();
      stage.resize();
    }

    if (explore) {
      ['task', 'fix-controls', 'another', 'win'].forEach(k => { $(k).hidden = true; });
      key($('key'), KEY1);
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      K.ask(q, {
        question: 'Predict first. Each training sequence has m = 30 random examples. What fraction of training sequences are misleading, with some wrong hypothesis still consistent?',
        options: [['90', 'About 90%'], ['15', 'About 15%'], ['1', 'About 1%'], ['0', 'About 0%']], right: '1',
        hints: {
          90: 'That is what happens with five or ten examples. Each example rules out each wrong hypothesis with chance at least a quarter. After 30 of them, how likely is any one to survive?',
          15: 'That is closer to m = 20. The closest wrong hypotheses survive one example with chance 0.75. Multiply that by itself 30 times.',
          0: 'Rare, but not that rare. 58 wrong hypotheses are wrong only a quarter of the time. Add up their chances of surviving 30 examples.',
        },
        explain: 'The 58 wrong hypotheses closest to the truth are wrong on a quarter of all messages, so each survives 30 examples with chance 0.75³⁰, about 0.00018. Adding up every wrong hypothesis’s chance of surviving gives 0.0106, an upper bound by the union bound, so at most about 1 sequence in 100 is misleading. Now move m and watch the ovals fill and empty.',
        onSolved: () => { st.predicted = true; draw1(true); render(); },
        focusAfter: () => $('m'),
      });
      $('m').addEventListener('input', () => { setM(Number($('m').value)); render(); });
      $('resample').addEventListener('click', () => { st.draws++; st.seed = SEED + 7919 * resets + 1000 * st.draws; draw1(true); render(); });
      $('pin').addEventListener('click', () => {
        const cnt = counts(RUNS);
        st.pinned = { m: st.m, seed: st.seed, cnt: [cnt[0], cnt[1], cnt[2], cnt[0] + cnt[1] + cnt[2], cnt[3]] };
        key($('key'), [...KEY1, ['k-pin', 'pinned tallies']]);
        render();
      });
      $('reset').addEventListener('click', () => {
        resets++;
        Object.assign(st, { m: 30, pinned: null, draws: 0, seed: SEED + 7919 * resets });
        key($('key'), KEY1);
        if (st.predicted) draw1(true);
        render(); $('reset').focus();
      });
    } else {
      ['explore-controls', 'pin', 'jump'].forEach(k => { $(k).hidden = true; });
      ['task', 'fix-controls'].forEach(k => { $(k).hidden = false; });
      $('reset').classList.add('quiet');
      key($('key'), [['k-junk', 'label: junk'], ['k-keep', 'label: keep'], ['k-wrong', 'a fresh message the returned hypothesis gets wrong, or a label over budget']]);
      const newRule = () => { const j = Math.floor(st.r() * D); let k = Math.floor(st.r() * (D - 1)); if (k >= j) k++; return [Math.min(j, k), Math.max(j, k)]; };
      st.rule = newRule();
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      K.ask(q, {
        question: 'One prediction before you start. Suppose you pick conjunctions of literals, which does contain this week’s rule. At ε = 0.1 and δ = 0.05, how many labels does the finite-class guarantee ask for?',
        options: [['90', 'About 90'], ['360', 'About 360'], ['3600', 'About 3,600'], ['7b', 'About 7 billion']], right: '360',
        hints: {
          90: 'That is the price of a class of a few hundred hypotheses. This class has 3³⁰ + 1. What is the logarithm of that?',
          3600: 'The formula divides by ε once: log(|H|/δ)/ε. Did you divide by 0.1 twice?',
          '7b': 'That is the price of anything goes, whose log-size is about 7.44 × 10⁸. This class grows like 3³⁰, so its logarithm is only about 33.',
        },
        explain: 'log(3³⁰ + 1) is about 32.96 and log(1/0.05) is about 3.00, so the guarantee asks for (32.96 + 3.00)/0.1 ≈ 359.5, that is 360 labels: over the budget of 300, even though the class contains the rule.',
        onSolved: () => { st.predicted = true; render(); },
        focusAfter: () => host.querySelector('[data-cls="one"]'),
      });
      host.querySelectorAll('[data-cls]').forEach(b => b.addEventListener('click', () => { st.cls = b.dataset.cls; st.run = null; st.solved = false; render(); }));
      $('labels').addEventListener('input', () => { st.labels = Number($('labels').value); st.run = null; st.solved = false; render(); });
      $('train').addEventListener('click', () => { trainOnce(); prepWin(); render(); });
      $('another').addEventListener('click', () => {
        st.round++; st.rule = newRule();
        Object.assign(st, { cls: 'any', labels: 50, run: null, solved: false });
        render(); $('train').focus();
      });
      $('reset').addEventListener('click', () => {
        Object.assign(st, { cls: 'any', labels: 50, run: null, solved: false });
        render(); $('reset').focus();
      });
    }
    function prepWin() {
      const run = st.run;
      if (!run || !st.solved) return;
      const fr = rng(SEED + 101 + st.round), rm = maskOf(st.rule);
      run.freshJunkIdx = new Set();
      for (let i = 0; i < FRESH; i++) if (says(rm, message(fr))) run.freshJunkIdx.add(i);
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
