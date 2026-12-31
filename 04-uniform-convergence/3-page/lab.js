/* Dashboard drawing adapted from the iwrzwr visual archive, Exchange Tray (Selective Memory) and Confidence Fence (Conditional Machines). MIT License, Copyright (c) 2026 Kagan Yaldizkaya. */
(() => {
  const K = window.Kit, U = window.UcSim, SEED = 20261127;
  const EPS = 0.05, BUDGET = 2500, M_MIN = 10, M_MAX2 = 4000, WEEKS1 = 1000, WEEKS2 = 300, VMAX = 0.6, SMAX = 0.4;
  const STEPS = [10, 15, 20, 30, 40, 50, 60, 80, 100, 125, 150, 200, 250, 300, 400, 500, 600, 800, 1000, 1200, 1400, 1600, 2000];
  const V1 = { shown: 0.1791, delivered: 0.2755 };
  const ROUNDS = [
    { k: 30, eps: 0.05, delta: 0.05, story: 'Round 1 of 2. The dashboard has the thirty one-feature hypotheses: 30 rows.' },
    { k: 465, eps: 0.05, delta: 0.05, story: 'Round 2 of 2. The pull request got merged: every two-feature hypothesis is in, 465 rows. Time to put your prediction to the test.' },
  ];
  const MORE = [
    { k: 4525, eps: 0.05, delta: 0.05, story: 'Your teammate has another pull request: every hypothesis with up to three features. 4,525 rows, same promise.' },
    { k: 30, eps: 0.05, delta: 0.01, story: 'Next quarter. Thirty rows again, but your manager wants the release note true in 99 weeks out of 100.' },
    { k: 465, eps: 0.06, delta: 0.05, story: 'A looser note. 465 rows, and the team agrees to promise 0.06 instead of 0.05.' },
    { k: 1000, eps: 0.05, delta: 0.05, story: 'A partner team’s dashboard has 1,000 rows, with the same promise as yours.' },
    { k: 4525, eps: 0.07, delta: 0.05, story: 'The 4,525-row dashboard again, with a looser promise of 0.07.' },
    { k: 30, eps: 0.04, delta: 0.05, story: 'A tighter note. Thirty rows, and the release note now promises 0.04.' },
  ];

  const num = n => Math.round(n).toLocaleString('en-US');
  const dec = v => K.fmt(v, 3);
  const signed = v => (v > 0.0005 ? '+' : '') + K.fmt(v, 3);
  const pts = g => K.fmt(g * 100, 1);
  const pct = f => (f === 0 ? '0%' : f < 0.001 ? 'under 0.1%' : f < 0.1 ? `${(f * 100).toFixed(1)}%` : f >= 0.995 && f < 1 ? 'over 99%' : `${Math.round(f * 100)}%`);
  const rowsText = k => `${num(k)} row${k === 1 ? '' : 's'}`;
  const SUB = '₀₁₂₃₄₅₆₇₈₉';
  const hName = j => `h${String(j + 1).split('').map(d => SUB[Number(d)]).join('')}`;
  const ease = p => (p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2);
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const size = n => parseFloat(css(n));

  const SUBS = '₀₁₂₃₄₅₆₇₈₉', SUB_RE = /h([₀₁₂₃₄₅₆₇₈₉]+)/;
  function subify(root) {
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), hits = [];
    while (walk.nextNode()) if (SUB_RE.test(walk.currentNode.nodeValue) && !walk.currentNode.parentElement.closest('sub, canvas, button')) hits.push(walk.currentNode);
    hits.forEach(t => {
      const f = document.createDocumentFragment();
      t.nodeValue.split(/(h[₀₁₂₃₄₅₆₇₈₉]+)/).forEach(part => {
        const m = part.match(/^h([₀₁₂₃₄₅₆₇₈₉]+)$/);
        if (!m) { if (part) f.append(part); return; }
        const sb = document.createElement('sub');
        sb.textContent = [...m[1]].map(ch => String(SUBS.indexOf(ch))).join('');
        f.append('h', sb);
      });
      t.replaceWith(f);
    });
  }

  function line(...parts) {
    const p = document.createElement('div');
    parts.forEach(x => {
      if (x && (x.changed || x.ok)) { const s = document.createElement('span'); s.className = x.ok ? 'ok' : 'changed'; s.textContent = x.ok || x.changed; p.append(s); } else p.append(x);
    });
    return p;
  }

  function outside(k, m, eps, j, c) {
    return Math.abs(100 * k * c - m * (25 * k + 15 * j)) > Math.round(eps * 100) * k * m;
  }

  function mkView(last, k, m, eps, hidden) {
    const order = Array.from({ length: k }, (_, j) => j).filter(j => j !== last.win);
    order.sort((a, b) => last.counts[a] - last.counts[b] || a - b);
    order.unshift(last.win);
    return { k, m, eps, counts: last.counts, win: last.win, worstRow: last.worstRow, order, t: 1, hidden };
  }

  function mount(host, mode) {
    host.replaceChildren(document.getElementById('uc-lab').content.cloneNode(true));
    const uid = `${host.id}-`, $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    const explore = mode === 'explore';
    const st = explore
      ? { k: 30, mi: 6, seed: SEED, weekN: 0, batchN: 0, resets: 0, view: null, stats: null, pinned: null, predicted: false, running: null }
      : { predicted: false, round: 0, more: -1, m: 60, run: null, runs: 0, view: null, running: null, solved: false, passed: false };
    const mOf = () => (explore ? STEPS[st.mi] : st.m);
    const cur = () => (explore ? { k: st.k, eps: EPS, delta: 0.05 } : st.more >= 0 ? MORE[st.more] : ROUNDS[st.round]);
    const code = K.code($('code'), explore ? 'rows = {k}\nm = {m}' : 'rows = {k}\neps = {eps}\ndelta = {delta}\nm = {m}');

    function plan(w) {
      const phone = w < 560, rowH = 24, v = st.view, c = cur();
      const P = { phone, rowH, x0: phone ? 44 : 70, x1: w - (phone ? 58 : 132), y: 34 };
      P.n = v ? Math.min(v.k, phone ? 6 : 10) : 0;
      P.extra = v && v.k > P.n && v.order.indexOf(v.worstRow) >= P.n ? 1 : 0;
      P.yRows = P.y;
      let y = P.y;
      if (v) {
        y += P.n * rowH;
        if (P.extra) { P.yExtra = y + 12; y += 12 + rowH; }
        if (v.k > P.n) { P.yMore = y + 16; y += 22; }
        P.yAxis = y + 8; y += 44;
      } else { P.yEmpty = y + 8; y += 28; }
      const total = st.running ? st.running.target : st.stats || (st.run && st.run.stats) ? (st.stats || st.run.stats).n : 0;
      P.cs = Math.max(2, Math.min(7, Math.floor((w - 24) / 100 * 2) / 2));
      if (total) {
        P.weeks = total; P.yStripHead = y + 14; P.yStrip = y + 24; P.sx = Math.round((w - 100 * P.cs) / 2);
        y = P.yStrip + Math.ceil(total / 100) * P.cs + 10;
      }
      if (explore && (st.stats || st.running)) { P.ySummary = y + 18; y += 128; }
      P.total = Math.round(y + 4);
      P.c = c;
      return P;
    }

    function hLabel(s, j, x, y, color, bold) {
      const { pen, ctx } = s, d = String(j + 1), big = size('--text-fig') + 2, small = size('--text-fig'), wt = bold ? 600 : 400, fam = css('--font-mono');
      ctx.font = `${wt} ${big}px ${fam}`; const hw = ctx.measureText('h').width;
      ctx.font = `${wt} ${small}px ${fam}`; const dw = ctx.measureText(d).width;
      const x0 = x - hw - dw;
      pen.text('h', x0, y, { align: 'left', color, size: big, weight: wt });
      pen.text(d, x0 + hw, y + 4, { align: 'left', color, size: small, weight: wt });
    }

    function label(s, text, x, y, { align = 'left', color, size: sz, weight = 400, font = 'mono' }) {
      const { ctx, w } = s, fam = css(font === 'mono' ? '--font-mono' : '--font-ui');
      ctx.font = `${weight} ${sz}px ${fam}`;
      const tw = ctx.measureText(text).width;
      let left = align === 'left' ? x : align === 'right' ? x - tw : x - tw / 2;
      left = Math.max(2, Math.min(w - 2 - tw, left));
      s.pen.text(text, left, y, { align: 'left', color, size: sz, weight, font });
    }

    function fence(s, l, r, top, bot, color) {
      const { pen } = s;
      pen.line([[l + 5, top], [l, top], [l, top + 5]], color, 1, [], 0.9);
      pen.line([[l, bot - 5], [l, bot], [l + 5, bot]], color, 1, [], 0.9);
      pen.line([[r - 5, top], [r, top], [r, top + 5]], color, 1, [], 0.9);
      pen.line([[r, bot - 5], [r, bot], [r - 5, bot]], color, 1, [], 0.9);
    }

    function drawRow(s, P, v, j, slot, alpha, p, arc) {
      const { pen, c, w } = s, fig = size('--text-fig'), y = P.yRows + slot * P.rowH, yc = y + P.rowH / 2;
      const X = x => P.x0 + (P.x1 - P.x0) * Math.max(0, Math.min(x, VMAX)) / VMAX;
      const r = U.risk(v.k, j), e = v.counts[j] / v.m, isWin = j === v.win, out = !v.hidden && outside(v.k, v.m, v.eps, j, v.counts[j]);
      const shown = r + (e - r) * p;
      s.ctx.globalAlpha = alpha;
      if (isWin) pen.rect(0, y + 1, w, P.rowH - 2, c.paper2, alpha);
      if (!v.hidden) {
        fence(s, X(r - v.eps), X(r + v.eps), y + 4, y + P.rowH - 4, c.soft);
        pen.line([[X(r), y + 6], [X(r), y + P.rowH - 6]], c.soft, 1.5, [], alpha);
        pen.line([[X(r), yc], [X(shown), yc]], out ? c.accent : c.soft, out ? 2 : 1.5, [], alpha);
      }
      pen.dot(X(shown), yc, out ? 4.5 : 3.5, out ? c.accent : c.ink, alpha);
      if (e > VMAX) pen.text('›', P.x1 + 4, yc + 4, { align: 'left', color: c.soft, size: fig });
      hLabel(s, j, P.x0 - 12 + arc, yc + 3, c.ink, isWin);
      pen.text(dec(e), P.x1 + 16, yc + 4, { align: 'left', color: c.ink, size: fig, weight: isWin ? 600 : 400 });
      if (isWin && !P.phone) pen.text('shipped', P.x1 + 62, yc + 4, { align: 'left', color: c.ink, size: fig, font: 'ui', weight: 600 });
      s.ctx.globalAlpha = 1;
    }

    function drawDashboard(s, P) {
      const { pen, c, w } = s, v = st.view, fig = size('--text-fig'), name = size('--text-fig-name');
      const k = v ? v.k : P.c.k;
      const head = !v ? `${rowsText(k)}: no weeks run yet`
        : P.phone ? `top ${P.n} of ${rowsText(v.k)}, m = ${num(v.m)}` : `This week’s dashboard: top ${P.n} of ${rowsText(v.k)}, ${num(v.m)} examples, sorted by empirical risk`;
      label(s, head, 0, 18, { color: c.ink, size: name, weight: 600, font: 'ui' });
      if (!v) { label(s, explore ? '' : 'The true risks stay hidden until a run ends.', 0, P.yEmpty + 14, { color: c.soft, size: fig, font: 'ui' }); return; }
      const p = ease(Math.min(1, v.t)), top = v.order.slice(0, P.n);
      top.forEach((j, slot) => {
        const from = j < P.n ? j : P.n, moving = from !== slot;
        const at = from + (slot - from) * p, alpha = j < P.n ? 1 : Math.min(1, 0.15 + p);
        const arc = moving ? Math.sin(p * Math.PI) * 8 * (slot < from ? -1 : 1) : 0;
        drawRow(s, P, v, j, at, alpha, p, arc);
      });
      if (P.extra) {
        pen.text('⋮', P.x0 - 22, P.yExtra - 1, { color: c.soft, size: fig });
        drawRow(s, P, v, v.worstRow, (P.yExtra - P.yRows) / P.rowH, 1, p, 0);
        label(s, P.phone ? 'largest luck' : 'largest luck this week', P.x1 + 16, P.yExtra - 1, { color: c.soft, size: fig, font: 'ui' });
      }
      if (P.yMore) label(s, `${num(v.k - P.n - P.extra)} more rows not shown`, P.x0, P.yMore, { color: c.soft, size: fig, font: 'ui' });
      const X = x => P.x0 + (P.x1 - P.x0) * x / VMAX, y = P.yAxis;
      pen.line([[P.x0, y], [P.x1, y]], c.soft, 1);
      for (let i = 0; i <= 6; i++) {
        const x = X(i / 10);
        pen.line([[x, y], [x, y + 4]], c.soft, 1);
        if (!P.phone || i % 2 === 0) pen.text(i ? `0.${i}` : '0', x, y + 20, { color: c.soft, size: fig });
      }
      pen.text('risk', P.x0 - 12, y + 20, { align: 'right', color: c.soft, size: fig, font: 'ui' });
    }

    function drawStrip(s, P) {
      const { pen, c } = s, fig = size('--text-fig'), S = st.running ? st.running.b.stats : st.stats || st.run.stats;
      const marks = S.marks, cs = P.cs, gap = cs >= 5 ? 1 : 0.5, full = explore ? 2 : 4;
      const head = `${num(P.weeks)} weeks, one square each${marks.length < P.weeks ? `: ${num(marks.length)} so far` : ''}`;
      label(s, head, P.sx, P.yStripHead, { color: c.ink, size: fig, font: 'ui', weight: 600 });
      pen.rect(P.sx, P.yStrip, 100 * cs, Math.ceil(P.weeks / 100) * cs, c.paper2);
      marks.forEach((f, i) => {
        const gx = P.sx + (i % 100) * cs, gy = P.yStrip + Math.floor(i / 100) * cs;
        if (f & full) pen.rect(gx, gy, cs - gap, cs - gap, c.accent);
        else if (f & 1) pen.rect(gx + cs / 4, gy + cs / 4, cs / 2, cs / 2, c.accent);
        else pen.rect(gx + cs / 2 - 0.75, gy + cs / 2 - 0.75, 1.5, 1.5, c.soft, 0.7);
      });
    }

    function drawSummary(s, P) {
      const { pen, c } = s, fig = size('--text-fig'), S = st.running ? st.running.b.stats : st.stats;
      const X = x => P.x0 + (P.x1 - P.x0) * Math.max(0, Math.min(x, SMAX)) / SMAX, y = P.ySummary + 62;
      label(s, `On average over ${num(S.n)} weeks`, 0, P.ySummary, { color: c.ink, size: fig + 1, font: 'ui', weight: 600 });
      pen.line([[P.x0, y], [P.x1, y]], c.soft, 1);
      for (let i = 0; i <= 4; i++) { const x = X(i / 10); pen.line([[x, y], [x, y + 4]], c.soft, 1); pen.text(i ? `0.${i}` : '0', x, y + 20, { color: c.soft, size: fig }); }
      pen.line([[X(0.25), y - 40], [X(0.25), y + 6]], c.soft, 1.5, [3, 3]);
      label(s, 'best 0.25', X(0.25) + 4, y + 38, { color: c.soft, size: fig, font: 'ui' });
      if (st.pinned) {
        const pp = st.pinned;
        s.ctx.strokeStyle = c.input; s.ctx.lineWidth = 1.5; s.ctx.setLineDash([3, 2]);
        const yp = y - 16;
        s.ctx.strokeRect(X(pp.shown) - 4, yp - 4, 8, 8);
        s.ctx.beginPath(); s.ctx.arc(X(pp.delivered), yp, 4, 0, Math.PI * 2); s.ctx.stroke(); s.ctx.setLineDash([]);
        pen.line([[X(pp.shown) + 5, yp], [X(pp.delivered) - 5, yp]], c.input, 1.5, [4, 3]);
      }
      if (!S.n) return;
      pen.line([[X(S.shown), y], [X(S.delivered), y]], c.accent, 3);
      pen.rect(X(S.shown) - 5, y - 5, 10, 10, c.accent);
      pen.dot(X(S.delivered), y, 5.5, c.ink);
      label(s, `dashboard ${dec(S.shown)}`, X(S.shown) - 6, y - 30, { align: 'right', color: c.accentInk, size: fig, weight: 600 });
      label(s, `production ${dec(S.delivered)}`, X(S.delivered) + 6, y - 30, { align: 'left', color: c.ink, size: fig, weight: 600 });
    }

    const stage = K.stage($('stage'), s => {
      const P = plan(s.w);
      drawDashboard(s, P);
      if (P.weeks) drawStrip(s, P);
      if (P.ySummary) drawSummary(s, P);
    }, { height: w => plan(w).total });

    const loop = K.loop(host, dt => {
      let busy = false;
      if (st.view && st.view.t < 1) { st.view.t = Math.min(1, st.view.t + dt / 0.9); busy = true; }
      if (st.running) {
        const r = st.running, n = Math.min(r.per, r.target - r.b.stats.n), last = r.b.run(n), c = cur();
        st.view = mkView(last, c.k, r.b.w.m, c.eps, !explore);
        if (r.b.stats.n >= r.target) { st.running = null; r.done(); } else busy = true;
      }
      stage.redraw();
      if (!busy) loop.stop();
    });
    const moving = () => !K.reduced.matches;

    function newWeek(animate) {
      st.weekN++;
      const k = st.k, m = mOf(), w = U.oneWeek(k, m, EPS, st.seed + 7919 * st.weekN);
      st.view = mkView(w, k, m, EPS, false);
      if (animate && moving()) { st.view.t = 0; loop.start(); }
    }

    function runWeeks(animate, done = () => {}) {
      st.batchN++;
      const b = U.batch(st.k, mOf(), EPS, st.seed * 3 + 104729 * st.batchN);
      if (animate && moving()) {
        st.stats = null;
        st.running = { b, target: WEEKS1, per: Math.ceil(WEEKS1 / 36), done: () => { st.stats = b.stats; done(); render(); } };
        loop.start();
        return;
      }
      const last = b.run(WEEKS1);
      st.stats = b.stats;
      if (animate) st.view = mkView(last, st.k, mOf(), EPS, false);
      done();
    }

    function exploreWhy() {
      const k = st.k, m = mOf(), S = st.stats;
      if (!S) return 'Running the weeks…';
      const gap = S.delivered - S.shown;
      if (k === 1) return `One row: ERM has nothing to choose, so there is no winner’s curse. On average the dashboard shows ${dec(S.shown)} against a true risk of 0.25: a fixed row is unbiased. ${S.nonrep >= 0.01 ? `Single weeks still wobble: in ${pct(S.nonrep)} of weeks the row was more than 0.05 off.` : `At this m, single weeks barely wobble: ${pct(S.nonrep)} of weeks were more than 0.05 off.`}`;
      if (m === STEPS[0]) return `The near end, 10 examples a week: every empirical risk is a multiple of 0.1, and among ${num(k)} rows some row nearly always has a lucky week. The dashboard promises ${dec(S.shown)}, production finds ${dec(S.delivered)}: a gap of ${pts(gap)} points.`;
      if (m === STEPS[STEPS.length - 1]) return `The far end, 2,000 examples a week: every row’s luck is small, so the winner’s luck has nowhere to hide. The gap is down to ${pts(gap)} points, and ${S.nonrep ? `only ${pct(S.nonrep)} of weeks were` : 'not one of these weeks was'} unrepresentative at 0.05.`;
      if (S.nonrep > 0.5) return `${rowsText(k)} and ${num(m)} examples: the dashboard promises ${dec(S.shown)} on average and production finds ${dec(S.delivered)}, a gap of ${pts(gap)} points. In ${pct(S.nonrep)} of weeks some row sat outside its band. ${S.off > 0.5 ? 'Usually the winner is one of those lucky rows.' : `The winner itself was flattered by more than 0.05 in ${pct(S.off)} of weeks.`} More rows bring more lucky candidates; more examples shrink the luck all down the dashboard.`;
      if (S.nonrep > 0.05) return `Closing in: ${pct(S.nonrep)} of weeks still have some row outside its band, and the gap between dashboard and production is ${pts(gap)} points. Keep raising m and watch the amber squares thin out.`;
      return `Every row inside its band in ${S.nonrep ? `all but ${pct(S.nonrep)} of weeks` : 'every one of these weeks'}: this dashboard is now trustworthy row by row, and the gap is down to ${pts(gap)} points. The next section gives this property its name.`;
    }

    function act1Render() {
      const m = mOf(), v = st.view, S = st.stats, open = st.predicted;
      $('m').value = st.mi; $('m-out').textContent = num(m);
      $('m').setAttribute('aria-valuetext', `${num(m)} examples per week`);
      host.querySelectorAll('[data-rows]').forEach(b => { b.setAttribute('aria-pressed', String(Number(b.dataset.rows) === st.k)); b.disabled = !open || Boolean(st.running); });
      ['m', 'week', 'weeks'].forEach(k => { $(k).disabled = !open || Boolean(st.running); });
      $('pin').disabled = !open || !S || Boolean(st.running);
      ['explore-controls', 'code', 'week', 'weeks', 'reset'].forEach(k => { $(k).hidden = !open; });
      $('pin').hidden = !open || !st.touched;
      const parts = [];
      if (v) {
        const e = v.counts[v.win] / v.m, r = U.risk(v.k, v.win);
        parts.push(line(`This week: ships ${hName(v.win)} · dashboard ${dec(e)} · production ${dec(r)} · luck `, { changed: signed(e - r) }));
      }
      if (st.running) parts.push(line(`Running ${num(WEEKS1)} weeks…`));
      else if (S) {
        parts.push(line(`Over ${num(S.n)} weeks: dashboard `, { changed: dec(S.shown) }, ` · best 0.25 · production ${dec(S.delivered)} · gap ${pts(S.delivered - S.shown)} points`));
        parts.push(line(`Not 0.05-representative: ${pct(S.nonrep)} of weeks · shipped row more than 0.05 above its dashboard number: ${pct(S.off)}`));
      }
      $('result').replaceChildren(...parts);
      $('why').textContent = !open ? 'Answer the two questions above and the controls appear. This is one typical week of the 30-row dashboard at 60 examples.' : st.running ? `Running ${num(WEEKS1)} weeks at this setting…` : exploreWhy();
      $('key-pin').hidden = !st.pinned;
      $('compare').hidden = !st.pinned || !S;
      if (st.pinned && S) {
        const P = st.pinned, now = `${rowsText(st.k)}, m = ${num(m)}: dashboard ${dec(S.shown)}, production ${dec(S.delivered)}, gap ${pts(S.delivered - S.shown)} points`;
        $('compare').textContent = P.k === st.k && P.m === m ? `Pinned this setting: ${now}. Change the rows or m to compare.`
          : `Pinned: ${rowsText(P.k)}, m = ${num(P.m)}: dashboard ${dec(P.shown)}, production ${dec(P.delivered)}, gap ${pts(P.delivered - P.shown)} points. Now: ${now}.`;
      }
      $('stage').setAttribute('aria-label', v ? `Dashboard of ${rowsText(v.k)} at ${num(v.m)} examples: this week ERM ships ${hName(v.win).replace(/[₀-₉]+/, x => [...x].map(ch => SUBS.indexOf(ch)).join(''))} with empirical risk ${dec(v.counts[v.win] / v.m)} and true risk ${dec(U.risk(v.k, v.win))}${S ? `; over ${num(S.n)} weeks the dashboard shows ${dec(S.shown)} on average and production finds ${dec(S.delivered)}` : ''}.` : 'Dashboard');
    }

    function evaluate() {
      const c = cur(), cert = U.certified(c.k, c.eps, c.delta), m = st.run.m;
      if (st.run.over) return 'over';
      if (m < cert) return st.run.stats.nonrep > c.delta ? 'false' : 'kind';
      if (m > Math.floor(cert * 1.02)) return 'waste';
      return 'pass';
    }

    function fixWhy() {
      if (!st.predicted) return 'Answer the question above to unlock the controls.';
      const c = cur();
      if (st.running) return `Running ${num(WEEKS2)} weeks at ${num(st.m)} examples a week…`;
      if (!st.run) return 'Set the examples per week, then press “Run 300 weeks”. The true risks stay hidden until a run ends.';
      if (st.run.over) return `Labels cost people’s time: ${num(st.run.m)} examples a week is more than the budget of 2,500 allows. Nothing was run.`;
      const S = st.run.stats, m = st.run.m, bound = 2 * c.k * Math.exp(-2 * m * c.eps * c.eps);
      const b = bound >= 1 ? `at ${num(m)} examples the theorem’s bound on the chance of a bad week is above 1, so it promises nothing`
        : `at ${num(m)} examples the theorem bounds the chance of a bad week only by ${bound.toPrecision(bound < c.delta * 1.01 ? 6 : 2)}, which is above δ = ${c.delta}`;
      const verdict = evaluate();
      if (verdict === 'false') return `In ${pct(S.nonrep)} of the weeks some row was more than ${c.eps} off, so in those weeks nothing stood behind the release note. It actually came out false in ${pct(S.broke)} of weeks. And ${b}.`;
      if (verdict === 'kind') return `This world was kind to you: ${S.nonrep ? `only ${pct(S.nonrep)} of the 300 weeks had` : 'none of the 300 weeks had'} a row more than ${c.eps} off. But your promise must hold for every distribution, and ${b}. The theorem doesn’t back your note.`;
      if (verdict === 'waste') return `The guarantee holds at ${num(m)} examples, but that is more than 2% above the smallest number the theorem certifies: your users would label messages every week that the promise doesn’t need. Go lower.`;
      return `Certified: every row within ${c.eps} with probability at least ${pct(1 - c.delta)}. ${S.off ? `In all but ${pct(S.off)} of weeks` : `In every one of the ${num(S.n)} weeks`}, production found the shipped hypothesis at most ${c.eps} worse than its dashboard number.`;
    }

    let counting = 0;
    function countDown(el, from, to) {
      cancelAnimationFrame(counting);
      if (!moving()) { el.textContent = pts(to); return; }
      const t0 = performance.now(), span = 900;
      const step = now => {
        const u = Math.min(1, (now - t0) / span), e = 1 - (1 - u) ** 3;
        el.textContent = pts(from + (to - from) * e);
        if (u < 1) counting = requestAnimationFrame(step);
      };
      counting = requestAnimationFrame(step);
    }

    function act2Render() {
      const c = cur(), verdict = st.run && st.run.stats ? evaluate() : null, pass = verdict === 'pass';
      $('m2').value = Math.min(M_MAX2, st.m);
      if (document.activeElement !== $('m2-num')) $('m2-num').value = st.m;
      ['m2', 'm2-num', 'run2'].forEach(k => { $(k).disabled = !st.predicted || Boolean(st.running); });
      $('task-text').textContent = c.story;
      $('task-goal').textContent = `The release note promises ε = ${c.eps} with δ = ${c.delta}, and the budget is 2,500 labels a week. Goal: find the smallest number of examples a week for which the theorem certifies, whatever the world, that every row is within ε of its true risk with probability at least 1 − δ. Up to 2% above the smallest still passes. The theorem’s log is the natural one.`;
      $('key-band-text').textContent = `band of ±${c.eps} around it`;
      $('key-full-text').textContent = 'a week the release note was false: the shipped row more than ε above its dashboard number or more than 2ε above the best';
      const parts = [];
      if (st.run && st.run.stats) {
        const S = st.run.stats;
        parts.push(line(`${rowsText(c.k)} · m = ${num(st.run.m)} · ${num(S.n)} weeks`));
        parts.push(line(`not ${c.eps}-representative `, pass ? { ok: pct(S.nonrep) } : S.nonrep > c.delta ? { changed: pct(S.nonrep) } : pct(S.nonrep), ' · release note false ', pass ? { ok: pct(S.broke) } : S.broke > 0 ? { changed: pct(S.broke) } : pct(S.broke)));
      } else if (st.run && st.run.over) parts.push(line(`${rowsText(c.k)} · m = `, { changed: num(st.run.m) }, ' · over the budget'));
      else if (st.running) parts.push(line(`${rowsText(c.k)} · m = ${num(st.m)} · running ${num(WEEKS2)} weeks…`));
      else parts.push(line(`${rowsText(c.k)} · m = ${num(st.m)} · not run yet`));
      $('result').replaceChildren(...parts);
      $('why').textContent = fixWhy();
      const finalRound = st.more >= 0 || st.round === ROUNDS.length - 1;
      $('win').hidden = !pass;
      $('ask').hidden = st.round > 0 || st.more >= 0;
      $('next').hidden = !pass || finalRound;
      $('another').hidden = !st.solved || !pass;
      if (pass) {
        const S = st.run.stats;
        $('win-head').textContent = !finalRound ? `Round ${st.round + 1} certified` : st.more >= 0 ? 'Fixed for this dashboard too' : 'Fixed: the release note is backed';
        $('win-m').textContent = num(st.run.m);
        $('win-k').textContent = rowsText(c.k);
        $('win-false').textContent = num(S.marks.filter(f => f & 4).length);
        if ($('win-gap').dataset.run !== String(st.runs)) { $('win-gap').dataset.run = String(st.runs); countDown($('win-gap'), V1.delivered - V1.shown, Math.max(0, S.delivered - S.shown)); }
        if (!finalRound) $('next').textContent = `Next round: ${rowsText(ROUNDS[st.round + 1].k)}`;
      }
      const v = st.view;
      $('stage').setAttribute('aria-label', v ? `Dashboard of ${rowsText(v.k)} at ${num(v.m)} examples${v.hidden ? ', true risks hidden while the run goes on' : ''}${st.run && st.run.stats ? `; in ${pct(st.run.stats.nonrep)} of ${num(st.run.stats.n)} weeks some row was more than ${c.eps} off` : ''}.` : `${rowsText(c.k)}: no weeks run yet.`);
    }

    function render() {
      if (explore) act1Render(); else act2Render();
      code({ ...cur(), m: mOf() });
      stage.resize();
    }

    function runRound() {
      const c = cur();
      st.runs++;
      if (st.m > BUDGET) { st.run = { m: st.m, over: true }; st.view = null; render(); return; }
      const b = U.batch(c.k, st.m, c.eps, SEED + 31 * st.round + 977 * (st.more + 1) + 7 * st.runs);
      const run = { m: st.m, stats: null };
      st.run = run;
      const finish = () => {
        run.stats = b.stats;
        if (st.view) st.view.hidden = false;
        if (evaluate() === 'pass' && (st.more >= 0 || st.round === ROUNDS.length - 1)) {
          st.solved = true;
          document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' }));
        }
      };
      if (moving()) {
        st.view = null;
        st.running = { b, target: WEEKS2, per: Math.ceil(WEEKS2 / 40), done: () => { finish(); render(); host.querySelector('[data-k="win"]:not([hidden]) button:not([hidden])')?.focus(); } };
        render(); loop.start();
        return;
      }
      const last = b.run(WEEKS2);
      st.view = mkView(last, c.k, st.m, c.eps, false);
      finish(); render();
    }

    if (explore) {
      ['task', 'fix-controls', 'another', 'win'].forEach(k => { $(k).hidden = true; });
      const q1 = document.createElement('div'), q2 = document.createElement('div');
      $('ask').replaceChildren(q1, q2); $('ask').className = 'k-predict';
      const afterBoth = () => {
        st.predicted = true;
        const keep = st.mi;
        runWeeks(false);
        st.pinned = { k: st.k, m: mOf(), ...st.stats };
        st.k = 465; st.mi = keep;
        newWeek(true);
        runWeeks(true);
        render();
      };
      K.ask(q1, {
        question: 'Predict first. The team grows the dashboard from 30 rows to 465, still 60 examples a week. The new rows are no better and no worse than the old ones. On average over many weeks, the winner’s empirical risk will…',
        options: [['up', 'Go up'], ['down', 'Go down'], ['same', 'Stay about the same']], right: 'down',
        hints: {
          up: 'Every new row is one more chance for a lucky week, and the winner is the smallest number on the dashboard. Does the smallest of more noisy numbers get bigger?',
          same: 'The winner is the minimum of all the rows. Is the minimum of 465 noisy numbers usually the same as the minimum of 30?',
        },
        explain: 'More rows mean more lucky candidates, and the winner is the luckiest of them: its dashboard number falls from about 0.18 to about 0.13.',
        onSolved: () => {
          K.ask(q2, {
            question: '…and on average, the winner’s true risk, what production finds, will…',
            options: [['up', 'Go up'], ['down', 'Go down'], ['same', 'Stay about the same']], right: 'same',
            hints: {
              down: 'The winner is picked for its luck as much as for its quality, and the 465 rows spread over the same true risks, 0.25 to 0.40. Does a bigger lottery pick a better row?',
              up: 'Most rows sit in the same 0.25 to 0.40 band as before, and the winner still comes from the crowd of decent rows having a lucky week. Would it drift toward the worst rows?',
            },
            explain: 'It stays near 0.27: the winner is still a middling row having a lucky week. With 465 rows the dashboard promises about 13% while production still finds about 27%, so the gap grows from about 10 points to about 15. To show you, the lab ran both sizes and pinned the 30-row one. Now drag the labels up to 2,000 and watch the amber dots.',
            onSolved: afterBoth,
            focusAfter: () => $('m'),
          });
        },
        focusAfter: () => q2.querySelector('button'),
      });
      host.querySelectorAll('[data-rows]').forEach(b => b.addEventListener('click', () => { st.touched = true; st.k = Number(b.dataset.rows); newWeek(true); runWeeks(false); render(); }));
      let queued = 0;
      $('m').addEventListener('input', () => {
        st.mi = Number($('m').value); st.touched = true; $('m-out').textContent = num(mOf()); $('pin').hidden = false; code({ k: st.k, m: mOf() });
        if (queued) return;
        queued = requestAnimationFrame(() => { queued = 0; newWeek(true); runWeeks(false); render(); });
      });
      $('week').addEventListener('click', () => { newWeek(true); render(); });
      $('weeks').addEventListener('click', () => { runWeeks(true); render(); });
      $('pin').addEventListener('click', () => { st.pinned = { k: st.k, m: mOf(), ...st.stats }; render(); });
      $('reset').addEventListener('click', () => {
        st.resets++;
        Object.assign(st, { k: 30, mi: 6, touched: false, seed: SEED + 104659 * st.resets, weekN: 0, batchN: 0, pinned: null, running: null });
        loop.stop();
        newWeek(false);
        if (st.predicted) runWeeks(false); else st.stats = null;
        render(); $('reset').focus();
      });
      newWeek(false);
    } else {
      ['explore-controls', 'week', 'weeks', 'pin', 'jump', 'key-pin'].forEach(k => { $(k).hidden = true; });
      ['task', 'fix-controls'].forEach(k => { $(k).hidden = false; });
      const band = host.querySelector('.k-band').parentElement;
      band.lastChild.replaceWith(Object.assign(document.createElement('span'), { id: `${uid}key-band-text` }));
      band.lastChild.dataset.k = 'key-band-text';
      $('reset').classList.add('quiet');
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      K.ask(q, {
        question: 'One prediction before round 1. When the dashboard grows from 30 rows to 465, fifteen times as many, how many examples a week will a trustworthy dashboard need?',
        options: [['15', 'About 15 times as many'], ['4', 'About 4 times as many'], ['1.4', 'About 1.4 times as many'], ['same', 'The same']], right: '1.4',
        hints: {
          15: 'The union bound multiplies the chance of a bad week by the number of rows. But where does the number of rows sit in the sample-size formula?',
          4: 'Look at how |H| enters the formula: inside a logarithm. What does a logarithm do to a factor of 15?',
          same: 'Each new row is one more chance for a bad week, and the union bound charges for every one. Something has to grow.',
        },
        explain: 'The number of rows enters only through log(2|H|/δ). Multiplying the rows by 15 adds about 2.7 to a logarithm of about 7.1, so the examples grow by a factor of about 1.4, not 15.',
        onSolved: () => { st.predicted = true; render(); },
        focusAfter: () => $('m2-num'),
      });
      const setM = v => { if (st.running) return; st.m = Math.max(M_MIN, Math.min(M_MAX2, Math.round(v) || M_MIN)); st.run = null; st.view = null; render(); };
      $('m2').addEventListener('input', () => setM(Number($('m2').value)));
      $('m2-num').addEventListener('change', () => { setM(Number($('m2-num').value)); $('m2-num').value = st.m; });
      $('m2-num').addEventListener('keydown', e => { if (e.key === 'Enter') { setM(Number($('m2-num').value)); $('m2-num').value = st.m; runRound(); } });
      $('run2').addEventListener('click', () => { if (st.running) return; if (Number($('m2-num').value) !== st.m) setM(Number($('m2-num').value)); runRound(); });
      $('next').addEventListener('click', () => {
        st.round = Math.min(ROUNDS.length - 1, st.round + 1);
        Object.assign(st, { m: 60, run: null, view: null });
        render(); $('m2-num').focus();
      });
      $('another').addEventListener('click', () => {
        st.more = (st.more + 1) % MORE.length;
        Object.assign(st, { m: 60, run: null, view: null });
        render(); $('m2-num').focus();
      });
      $('reset').addEventListener('click', () => {
        loop.stop();
        Object.assign(st, { m: 60, run: null, view: null, running: null });
        render(); $('reset').focus();
      });
    }
    render();
    subify(host);
    new MutationObserver(() => subify(host)).observe(host, { childList: true, subtree: true, characterData: true });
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
