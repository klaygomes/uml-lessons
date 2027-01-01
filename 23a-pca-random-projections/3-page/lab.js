(() => {
  const K = window.Kit, M = window.PcaModel;
  const num = v => Math.round(v).toLocaleString('en-US');
  const f2 = v => v.toFixed(2);
  const f3 = v => v.toFixed(3);
  const signed = v => v.toFixed(3).replace('-', '−');
  const deg = Math.PI / 180;
  const degText = v => `${v < 0 ? '−' : ''}${Math.abs(v).toFixed(1)}°`;
  const pct = v => (v < 0.0001 ? 'under 0.01%' : `${(v * 100).toFixed(2)}%`);
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const size = k => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(k));

  function mountTemplate(host, id) {
    host.replaceChildren(document.getElementById(id).content.cloneNode(true));
    const $ = k => host.querySelector(`[data-k="${k}"]`);
    const uid = `${host.id}-`;
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    return { $, show: K.hold(host) };
  }

  function lines(el, items) {
    el.replaceChildren(...items.map(parts => {
      const row = document.createElement('div');
      parts.forEach(p => {
        if (typeof p === 'string') { row.append(p); return; }
        const [tag, text, cls] = p, e = document.createElement(tag);
        e.textContent = text; if (cls) e.className = cls; row.append(e);
      });
      return row;
    }));
  }

  function ask(host, $, options) {
    const q = document.createElement('div');
    $('ask').replaceChildren(q); $('ask').className = 'k-predict';
    K.ask(q, options);
  }

  function label(s, text, x, y, color, align = 'left') {
    const sz = size('--text-fig');
    s.ctx.font = `400 ${sz}px ${getComputedStyle(document.documentElement).getPropertyValue('--font-mono')}`;
    const w = s.ctx.measureText(text).width;
    const left = clamp(align === 'left' ? x : align === 'right' ? x - w : x - w / 2, 2, Math.max(2, s.w - w - 2));
    s.pen.text(text, left, y, { align: 'left', color, size: sz, font: 'mono' });
  }

  function spin() {
    const host = document.getElementById('lab');
    const { $, show } = mountTemplate(host, 'spin-lab');
    const TILT = (() => {
      const a = -15 * deg, e = 30 * deg;
      const d = [Math.cos(e) * Math.cos(a), Math.cos(e) * Math.sin(a), Math.sin(e)];
      const r = [-Math.sin(a), Math.cos(a), 0];
      const u = [d[1] * r[2] - d[2] * r[1], d[2] * r[0] - d[0] * r[2], d[0] * r[1] - d[1] * r[0]];
      return { r, u };
    })();
    const BEST = { line: M.TOTAL - 49.86850871945790, plane: 1.1924896950227393 };
    const START = { line: [45, 0], plane: [135, 30] };
    const st = { mode: 'line', phi: 45, theta: 0 };
    const found = new Set();
    let done = false;
    const dirOf = () => M.dir(st.phi * deg, st.theta * deg);
    const errOf = u => (st.mode === 'line' ? M.lineError(u) : M.planeError(u));
    const canvas = $('stage');

    const stage = K.stage(canvas, s => {
      const u = dirOf(), ctx = s.ctx;
      const box = { x: 4, y: 16, w: s.w - 8, h: s.h - 20 };
      const keys = [[0, 0, 0], [5, 0, 0], [0, 4.2, 0], [0, 0, 4.6], [5, 4.2, 4.6], [-1.6, 0, 0], [0, -1.6, 0]];
      const raw = p => [dot(p, TILT.r), -dot(p, TILT.u)];
      const xs = keys.map(p => raw(p)[0]), ys = keys.map(p => raw(p)[1]);
      const sc = Math.min(box.w / (Math.max(...xs) - Math.min(...xs)), box.h / (Math.max(...ys) - Math.min(...ys))) * 0.94;
      const ox = box.x + box.w / 2 - sc * (Math.max(...xs) + Math.min(...xs)) / 2;
      const oy = box.y + box.h / 2 - sc * (Math.max(...ys) + Math.min(...ys)) / 2;
      const P = p => { const [a, b] = raw(p); return [ox + sc * a, oy + sc * b]; };
      ctx.save(); ctx.beginPath(); ctx.rect(box.x, box.y, box.w, box.h); ctx.clip();
      [[[5, 0, 0], 'free'], [[0, 4.2, 0], 'prize'], [[0, 0, 4.6], 'meeting']].forEach(([e, name]) => {
        s.pen.line([P([0, 0, 0]), P(e)], s.c.soft, 1);
        const [x, y] = P(e);
        label(s, name, x + 4, Math.max(y - 4, box.y + 12), s.c.soft);
      });
      if (st.mode === 'plane') {
        const helper = Math.abs(u[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
        let e1 = helper.map((v, i) => v - dot(helper, u) * u[i]);
        e1 = e1.map(v => v / Math.hypot(...e1));
        const e2 = [u[1] * e1[2] - u[2] * e1[1], u[2] * e1[0] - u[0] * e1[2], u[0] * e1[1] - u[1] * e1[0]];
        const cs = M.SIX.map(x => [dot(x, e1), dot(x, e2)]).concat([[0, 0]]);
        const lo = [0, 1].map(k => Math.min(...cs.map(c => c[k])) - 0.6);
        const hi = [0, 1].map(k => Math.max(...cs.map(c => c[k])) + 0.6);
        const pts = [[lo[0], lo[1]], [hi[0], lo[1]], [hi[0], hi[1]], [lo[0], hi[1]]].map(([a, b]) => P([0, 1, 2].map(i => a * e1[i] + b * e2[i])));
        ctx.fillStyle = s.c.paper2; ctx.globalAlpha = 0.85; ctx.beginPath();
        pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
        s.pen.line([...pts, pts[0]], s.c.soft, 1);
      } else {
        s.pen.line([P(u.map(v => -8 * v)), P(u.map(v => 8 * v))], s.c.ink, 2);
      }
      M.SIX.forEach(x => {
        const t = dot(u, x);
        const foot = st.mode === 'line' ? u.map(v => v * t) : x.map((v, i) => v - u[i] * t);
        s.pen.line([P(x), P(foot)], s.c.accent, 2.5);
        s.pen.dot(...P(foot), 2, s.c.ink, 0.6);
      });
      M.SIX.forEach((x, i) => {
        const [px, py] = P(x);
        s.pen.dot(px, py, 4.5, s.c.ink);
        label(s, `x${'₁₂₃₄₅₆'[i]}`, px + 7, py + (i === 1 ? 14 : -6), s.c.ink);
      });
      ctx.restore();
    }, { height: w => Math.round(Math.min(420, w * 0.82)) });

    const won = err => f2(err) === f2(BEST[st.mode]);
    function why(err) {
      const gap = err - BEST[st.mode], u = dirOf();
      const on = i => Math.abs(u[i]) > 0.999999;
      if (st.mode === 'line') {
        if (won(err)) return found.has('plane') ? 'That’s the best a single line can do. You have now beaten both.' : 'That’s the best a single line can do. Before you switch: how little do you think two numbers can lose?';
        if (gap < 0.5) return 'Very close. Nudge one slider at a time.';
        if (on(0)) return 'This is the “free” axis: every prize and meeting count is lost.';
        if (on(1)) return 'This is the “prize” axis, the worst of the three axes here.';
        if (on(2)) return 'This is the “meeting” axis: every free and prize count is lost.';
        if (Math.abs(st.phi - 45) < 0.01 && Math.abs(st.theta) < 0.01) return 'This is the junk direction, halfway between free and prize. Try tilting it.';
        return 'Watch the amber segments. The loss is the sum of their squared lengths.';
      }
      if (won(err)) return found.has('line') ? 'That’s the best plane. It beats your hand-made rule, which loses 2.00.' : 'That’s the best plane. Now go back and find the best line too.';
      if (gap < 0.3) return 'Very close. Nudge one slider at a time.';
      if (Math.abs(st.phi - 135) < 0.01 && Math.abs(st.theta) < 0.01) return 'This plane is your hand-made rule: it keeps free plus prize, and meeting.';
      if (on(2)) return 'This plane is the floor of free and prize: every meeting count is lost.';
      return 'The sliders now steer the one direction the plane throws away. The plane is everything perpendicular to it.';
    }

    function render() {
      host.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === st.mode)));
      $('phi').value = String(Math.round(st.phi * 2)); $('theta').value = String(Math.round((st.theta + 90) * 2));
      $('phi-out').textContent = degText(st.phi); $('theta-out').textContent = degText(st.theta);
      const line = st.mode === 'line';
      $('phi-name').textContent = line ? 'Turn the line' : 'Turn the thrown-away direction';
      $('theta-name').textContent = line ? 'Tilt the line toward “meeting”' : 'Tilt it toward “meeting”';
      const err = errOf(dirOf());
      lines($('result'), [[`Lost: `, ['b', f2(err)], ` of ${M.TOTAL}. Kept: ${f2(M.TOTAL - err)}.`]]);
      if (won(err)) found.add(st.mode);
      $('why').textContent = why(err);
      if (found.size === 2 && !done) { done = true; document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act1' })); }
      canvas.setAttribute('aria-label', st.mode === 'line' ? `Six messages and the chosen line. Total squared error ${f2(err)}.` : `Six messages and the chosen plane. Total squared error ${f2(err)}.`);
      stage.resize();
    }

    const setMode = mode => { st.mode = mode; [st.phi, st.theta] = START[mode]; render(); };
    host.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => { if (b.dataset.mode !== st.mode) setMode(b.dataset.mode); }));
    $('phi').addEventListener('input', () => { st.phi = Number($('phi').value) / 2; render(); });
    $('theta').addEventListener('input', () => { st.theta = Number($('theta').value) / 2 - 90; render(); });
    $('reset').addEventListener('click', () => setMode('line'));
    ask(host, $, {
      question: 'Guess first. The junk direction loses 32 on these six messages. What does the best single line through the origin lose?',
      options: [['32', 'About 32: nothing beats the junk direction'], ['28', 'About 28'], ['10', 'About 10'], ['1', 'About 1']],
      right: '28',
      hints: {
        32: 'The junk direction ignores “meeting” completely, and three of the six messages are mostly meeting. Could a little tilt help them more than it hurts the others?',
        10: 'That needs one line running close to both groups. The junk messages point along free and prize, the meeting notes along meeting. How close can one line stay to both?',
        1: 'That puts all six almost on one line. Look at the table: do the junk messages and the meeting notes point the same way?',
      },
      explain: 'Only a little less than 32. Now find how little, then allow yourself two numbers.',
      onSolved: () => {
        show('open'); render();
      },
      focusAfter: () => $('phi'),
    });
  }

  function roll() {
    const host = document.getElementById('lab-roll');
    const { $, show } = mountTemplate(host, 'roll-lab');
    const NS = [1, 3, 10, 30, 100, 300, 1000], EPS = 0.3, D = 50000;
    let msgs = null, sq = null, ratios = null;
    const st = { i: 6, draw: 0, tally: NS.map(() => ({ rolls: 0, good: 0 })) };
    const seen = new Set();
    const canvas = $('stage');
    const code = K.code($('code'), 'W = [[random.gauss(0, 1) for _ in range({d})] for _ in range({n})]\ny = [sum(w * c for w, c in zip(row, x)) / math.sqrt({n}) for row in W]');

    function measure() {
      const n = NS[st.i];
      if (!msgs) { msgs = M.draw(6, D, 20, 8); sq = M.pairs(msgs); }
      const P = M.project(msgs, n, j => j + 100000 * st.draw);
      ratios = Array.from(M.ratiosAt(P, sq, n));
      const key = `${st.i}:${st.draw}`;
      if (!seen.has(key)) {
        seen.add(key);
        st.tally[st.i].rolls++;
        if (inside() === ratios.length) st.tally[st.i].good++;
      }
    }
    const inside = () => ratios.filter(r => Math.abs(r - 1) <= EPS).length;

    const stage = K.stage(canvas, s => {
      if (!ratios) return;
      const L = 10, W = s.w - 20, MAX = 2.5, X = r => L + clamp(r, 0, MAX) / MAX * W;
      const top = 8, row = 11, bottom = top + ratios.length * row;
      s.pen.rect(X(1 - EPS), top, X(1 + EPS) - X(1 - EPS), bottom - top, s.c.paper2);
      s.pen.line([[X(1), top], [X(1), bottom]], s.c.soft, 1, [4, 3]);
      s.pen.line([[L, bottom], [L + W, bottom]], s.c.soft, 1);
      ratios.forEach((r, k) => {
        const y = top + k * row + row / 2, out = Math.abs(r - 1) > EPS;
        s.pen.line([[X(1), y], [X(r), y]], s.c.soft, 0.5);
        s.pen.dot(X(r), y, 4, out ? s.c.accent : s.c.ink);
        if (r > MAX) label(s, `${r.toFixed(1)} →`, L + W - 8, y + 4, s.c.accentInk, 'right');
      });
      [[0, 'left'], [0.7, 'center'], [1.3, 'center'], [2.5, 'right']].forEach(([v, a]) => label(s, String(v), X(v), bottom + 16, s.c.soft, a));
    }, { height: () => 15 * 11 + 34 });

    function render() {
      const n = NS[st.i];
      measure();
      $('n').value = String(st.i);
      $('n-out').textContent = num(n);
      code({ n, d: '50000' });
      const k = inside(), far = Math.max(...ratios.map(r => Math.abs(r - 1))), t = st.tally[st.i];
      lines($('result'), [
        [['b', `${k} of 15`], ` distances within 30%. The farthest is off by ${Math.round(far * 100)}%.`],
        [['span', `Rolls seen at n = ${num(n)}: ${t.rolls}. All 15 inside in ${t.good} of them.`, 'k-muted']],
      ]);
      let why;
      if (k === 15) why = n >= 300 ? 'All inside, and these weights were never shown a message. Now turn n down.' : `All inside on this roll. Roll again before you trust n = ${num(n)}.`;
      else if (n >= 300) why = `${15 - k} escaped on this roll. That happens now and then at n = ${num(n)}. Roll again.`;
      else why = `${15 - k} escaped. An average of only ${num(n)} random reading${n === 1 ? '' : 's'} is still very noisy.`;
      $('why').textContent = why;
      canvas.setAttribute('aria-label', `Fifteen distance ratios at ${n} numbers per message: ${k} within 30 percent.`);
      stage.resize();
    }

    $('n').addEventListener('input', () => { st.i = Number($('n').value); render(); });
    $('roll').addEventListener('click', () => { st.draw++; render(); });
    $('reset').addEventListener('click', () => { st.i = 6; st.draw = 0; seen.clear(); st.tally = NS.map(() => ({ rolls: 0, good: 0 })); render(); });
    ask(host, $, {
      question: 'Six messages, each a list of 50,000 counts. You replace each by 1,000 random sums, each divided by √1,000, with weights drawn before anyone saw a message. What happens to the 15 distances between them?',
      options: [['noise', 'They turn into noise: random sums mean nothing'], ['close', 'All 15 will almost surely be within 30% of the truth'], ['some', 'Only distances between similar messages survive']],
      right: 'close',
      hints: {
        noise: 'Each single sum is noise, yes. But think of your four coin flips: what did their average do?',
        some: 'The weights know nothing about which messages are similar. And the argument works on a difference of two messages, whatever it is.',
      },
      explain: 'Each distance is read 1,000 times and averaged. Check it, roll again, then turn n down until it breaks.',
      onSolved: () => { show('open'); render(); },
      focusAfter: () => $('n'),
    });
  }

  const TRIES = 3, MARGIN = 0.02, D = 50000, WORDS = 60;
  const WEEKS = [
    { m: 200, seed: 101, eps: 0.3, delta: 0.05, budget: 1000 },
    { m: 200, seed: 201, eps: 0.3, delta: 0.05, budget: 700, haggle: true },
  ];
  const WEAKER = { eps: { eps: 0.35 }, delta: { delta: 0.5 }, m: { m: 40 } };
  const pairsOf = m => m * (m - 1) / 2;
  const need = w => M.jlDimension(pairsOf(w.m), w.eps, w.delta);
  const upTo = w => Math.floor(need(w) * (1 + MARGIN));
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

  function fix(host) {
    const { $, show } = mountTemplate(host, 'fix-lab');
    const st = { wi: 0, week: WEEKS[0], weak: null, method: 'rp', n: 300, tries: [], last: null, done: false, out: false, solved: false, extra: false, ledger: [] };
    const terms = () => (st.week.haggle && st.weak ? { ...st.week, ...WEAKER[st.weak] } : st.week);
    const canvas = $('stage');

    const stage = K.stage(canvas, s => {
      const p = st.last && st.last.measured;
      if (!p) return;
      const eps = terms().eps, lo = 1 - 2.2 * eps, hi = 1 + 2.2 * eps, bins = 44, bw = (hi - lo) / bins;
      const H = { x: 10, y: 22, w: s.w - 20, h: s.h - 44 };
      const X = r => H.x + ((r - lo) / (hi - lo)) * H.w;
      label(s, `after ÷ before, ${num(p.ratios.length)} pairs, measured`, 10, 14, s.c.soft);
      s.pen.rect(X(1 - eps), H.y, X(1 + eps) - X(1 - eps), H.h, s.c.paper2);
      const counts = new Array(bins).fill(0);
      for (const r of p.ratios) counts[clamp(Math.floor((r - lo) / bw), 0, bins - 1)]++;
      const top = Math.max(...counts);
      counts.forEach((c, b) => {
        if (!c) return;
        const mid = lo + (b + 0.5) * bw, out = Math.abs(mid - 1) > eps, h = Math.max(1, (c / top) * (H.h - 18));
        s.pen.rect(X(lo + b * bw) + 0.5, H.y + H.h - h, Math.max(1, X(lo + (b + 1) * bw) - X(lo + b * bw) - 1), h, out ? s.c.accent : s.c.ink, out ? 0.9 : 0.7);
      });
      s.pen.line([[H.x, H.y + H.h], [H.x + H.w, H.y + H.h]], s.c.soft, 1);
      [1 - eps, 1, 1 + eps].forEach(v => label(s, v === 1 ? '1' : f2(v), X(v), H.y + H.h + 16, s.c.soft, 'center'));
      const xw = X(clamp(p.worstRatio, lo, hi));
      s.pen.line([[xw, H.y], [xw, H.y + H.h]], s.c.accent, 1.5);
      label(s, `worst ${f3(p.worst)}`, xw + (p.worstRatio > 1 ? -6 : 6), H.y + 12, s.c.accentInk, p.worstRatio > 1 ? 'right' : 'left');
    }, { height: () => 190 });

    function taskText(w) {
      const promise = `every squared distance stays within ε = ${w.eps} of the truth, with probability at least ${Math.round((1 - w.delta) * 100)}% (δ = ${w.delta})`;
      if (w.haggle) return `Same kind of week: ${num(w.m)} messages, and she wants that ${promise}. But the budget is now ${num(w.budget)} numbers per message, and the lemma asks for more. Something has to give. Weaken one part of the promise, then ship the fewest numbers the lemma can promise it with (2% over is fine). Three certificates.`;
      return `${num(w.m)} messages arrive this week, ${num(pairsOf(w.m))} pairs. Promise that ${promise}. At most ${num(w.budget)} numbers per message. Ship the fewest numbers the lemma can put that promise on (2% over is fine). Three certificates a week.`;
    }

    function why(p, w) {
      if (!p) return st.week.haggle && !st.weak && st.method === 'rp' ? 'Pick what to weaken. Work out what each choice costs before you spend a certificate.' : 'Choose a squeeze and n, then certify. Work n out first: you get three certificates this week.';
      const B = p.bound, level = Math.round((1 - w.delta) * 100);
      const ceil = B < 0.0001 ? 'under 0.01%' : `at most ${pct(B)}`;
      const promise = p.kind !== 'short' ? '' : B >= 1 ? `the failure bound is ${f2(B)}, above 1, so the lemma promises nothing` : `the failure bound is ${f3(B)}, above δ = ${w.delta}, so the lemma doesn’t promise your ${level}%`;
      let text;
      if (p.kind === 'pca') text = `Every component is a mix of last week’s messages, which used ${num(p.lost.words)} of the 50,000 words. This week, on average ${Math.round(p.lost.mean * 100)}% of each message’s squared length falls on other words and is lost. No theorem here covers mail PCA wasn’t fitted to: no certificate.`;
      else if (p.kind === 'short') text = p.measured.worst <= w.eps
        ? `These weights happen to pass: worst distortion ${f3(p.measured.worst)}. But at n = ${num(p.n)} ${promise}. A measurement is not a certificate.`
        : `Worst distortion ${f3(p.measured.worst)} with these weights, outside ${w.eps}. And at n = ${num(p.n)} ${promise}.`;
      else if (p.kind === 'over') text = `The lemma holds here (failure probability ${ceil}), but ${num(p.n)} numbers is over the budget of ${num(w.budget)}.`;
      else if (p.kind === 'wasteful') text = `The lemma holds here, failure probability ${ceil}. But storage bills every number, and the lemma gives the same promise for fewer than ${num(p.n)}.`;
      else {
        text = `Certified: failure probability ${ceil} at n = ${num(p.n)}. These weights measured ${f3(p.measured.worst)}, which sits beside the certificate and doesn’t replace it.`;
        if (w.haggle) text += st.weak === 'eps' ? ' You paid with slack: squared distances may now be off by 35%, for all the messages.' : ` You paid with scope: the promise covers distances inside one batch of 40, not across all ${num(st.week.m)}.`;
      }
      if (p.kind !== 'ok') text += st.out ? ` That was certificate ${TRIES} of ${TRIES}: this week shipped on a hope. Try a new week.` : ` Certificate ${st.tries.length} of ${TRIES} used.`;
      return text;
    }

    function render() {
      const w = terms(), closed = st.done || st.out, p = st.last;
      $('week').textContent = st.extra ? 'Extra week' : `Week ${st.wi + 1} of 2`;
      $('task-text').textContent = taskText(st.week);
      $('streak').textContent = closed ? (st.done ? 'This week is certified.' : 'No certificates left this week.') : `Certificate ${st.tries.length + 1} of ${TRIES}.`;
      host.querySelectorAll('[data-method]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.method === st.method)); b.disabled = closed; });
      $('weaken').hidden = !st.week.haggle;
      host.querySelectorAll('[data-weak]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.weak === st.weak)); b.disabled = closed; });
      const max = st.method === 'pca' ? 199 : 2000;
      ['n-range', 'n-num'].forEach(k => { $(k).max = String(max); $(k).value = String(st.n); $(k).disabled = closed; });
      $('submit').hidden = closed;
      $('submit').disabled = !!(st.week.haggle && !st.weak && st.method === 'rp');
      $('redraw').hidden = !(p && p.measured);
      $('advance').hidden = !(st.done && !st.solved && !st.extra);
      $('retry').hidden = !(st.out && !st.done);
      $('another').hidden = !(st.solved && closed);
      const out = [];
      if (st.method === 'pca') out.push([['span', 'PCA has at most 199 components here, from last week’s 200 messages.', 'k-muted']]);
      if (!p) out.push([`${st.method === 'pca' ? 'PCA fitted on last week' : 'Random projection'}, n = ${num(st.n)}. Not certified yet.`]);
      else if (p.kind === 'pca') out.push([`PCA, n = ${num(p.n)}. Certificate: `, ['b', 'none'], '.']);
      else {
        out.push([`Random projection, n = ${num(p.n)}. Failure bound 2|Q|e^(−ε²n/6): `, ['b', p.bound >= 1 ? `${f2(p.bound)}, no promise` : pct(p.bound), p.kind === 'ok' ? 'k-pass' : '']]);
        out.push([['span', `Measured${p.drawNo ? ` with other weights (number ${p.drawNo})` : ''}: worst distortion ${f3(p.measured.worst)}. A measurement, not a certificate.`, 'k-muted']]);
      }
      lines($('result'), out);
      $('why').textContent = why(p, w);
      $('win').hidden = !st.solved;
      if (st.solved && !$('win').dataset.done) {
        $('win').dataset.done = '1';
        $('win-list').replaceChildren(...st.ledger.map(e => {
          const li = document.createElement('li');
          li.textContent = `${e.name}: n = ${num(e.n)}, failure ${e.B < 0.0001 ? 'under 0.01%' : `at most ${pct(e.B)}`}, measured ${f3(e.worst)}`;
          return li;
        }));
        $('win-story').textContent = `In week 1 the filter compares ${num(st.ledger[0].n)} numbers per pair instead of 50,000, and each week’s distances carried a ceiling on failure that was fixed before a message arrived.`;
      }
      canvas.hidden = !(p && p.measured);
      canvas.setAttribute('aria-label', p && p.measured ? `Histogram of ${num(p.measured.ratios.length)} distance ratios; worst distortion ${f3(p.measured.worst)}.` : 'Nothing measured yet.');
      if (!canvas.hidden) stage.resize();
    }

    function submit() {
      if (st.done || st.out || (st.week.haggle && !st.weak && st.method === 'rp')) return;
      const w = terms(), n = st.n;
      let r;
      if (st.method === 'pca') r = { kind: 'pca', n, lost: world(w).lost };
      else {
        const B = M.jlBound(pairsOf(w.m), w.eps, n);
        const kind = B > w.delta ? 'short' : n > w.budget ? 'over' : n > upTo(w) ? 'wasteful' : 'ok';
        r = { kind, n, bound: B, measured: measure(w, n, 0), drawNo: 0 };
      }
      st.tries.push(r); st.last = r;
      if (r.kind === 'ok') {
        st.done = true;
        st.ledger.push({ name: st.extra ? `Extra week, ${num(w.m)} messages` : st.week.haggle ? `Week 2, ${st.weak === 'eps' ? 'slack 0.35' : 'batches of 40'}` : `Week ${st.wi + 1}, ${num(w.m)} messages`, n, B: r.bound, worst: r.measured.worst });
        if (!st.extra && st.wi === 1 && !st.solved) { st.solved = true; document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' })); }
      } else if (st.tries.length >= TRIES) st.out = true;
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

    function randomHaggle() {
      const pick = a => a[Math.floor(Math.random() * a.length)];
      const m = pick([250, 300, 350, 400]), base = { m, eps: 0.3, delta: 0.05 };
      const budget = Math.ceil(Math.max(need({ ...base, ...WEAKER.eps }), need({ ...base, ...WEAKER.m })) * 1.02 / 50) * 50;
      return { ...base, budget, haggle: true, seed: 1000 + Math.floor(Math.random() * 9000) };
    }

    function goWeek(week, extra) {
      Object.assign(st, { week, extra, weak: null, tries: [], last: null, done: false, out: false, method: 'rp', n: 300 });
      render();
      host.querySelector('[data-method]').focus();
    }

    host.querySelectorAll('[data-method]').forEach(b => b.addEventListener('click', () => {
      if (st.done || st.out) return;
      st.method = b.dataset.method; if (st.method === 'pca') st.n = Math.min(st.n, 199);
      st.last = null; render();
    }));
    const setN = raw => {
      const max = st.method === 'pca' ? 199 : 2000, v = Math.round(Number(raw));
      if (raw === '' || !Number.isFinite(v)) { render(); return; }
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
      const drawNo = st.last.drawNo + 1;
      st.last = { ...st.last, measured: measure(terms(), st.last.n, drawNo), drawNo };
      render();
    });
    host.querySelectorAll('[data-weak]').forEach(b => b.addEventListener('click', () => {
      if (st.done || st.out) return;
      st.weak = b.dataset.weak; st.last = null; render();
    }));
    $('advance').addEventListener('click', () => { st.wi += 1; goWeek(WEEKS[st.wi], false); });
    $('retry').addEventListener('click', () => goWeek(st.week.haggle ? randomHaggle() : randomWeek(), st.extra));
    $('another').addEventListener('click', () => goWeek(randomWeek(), true));

    const b500 = M.jlBound(pairsOf(WEEKS[0].m), WEEKS[0].eps, 500);
    ask(host, $, {
      question: 'One guess before week 1: 200 messages, ε = 0.3. At n = 500, the worst distortion measured with this week’s random weights is 0.243, inside 0.3. What does the Johnson-Lindenstrauss lemma certify at n = 500?',
      options: [['5', 'Failure probability at most 5%'], ['50', 'Failure probability at most 50%'], ['none', 'Nothing: its bound is above 1'], ['exact', 'That the distortion is 0.243']],
      right: 'none',
      hints: {
        5: 'The 5% is what the manager asks for. Put n = 500 into 2|Q|e^(−ε²n/6), with |Q| = 19,900: what comes out?',
        50: 'Work out the exponent first: ε²n/6 = 0.09 · 500/6. What is 39,800 times e to minus that?',
        exact: '0.243 is what one set of weights measured. The lemma speaks about the chance over weights not yet drawn.',
      },
      explain: `The bound is 2 · 19,900 · e^(−7.5) ≈ ${b500.toFixed(1)}, and a probability bound above 1 promises nothing. The 0.243 was one draw. Now certify two weeks.`,
      onSolved: () => { show('task'); show('open'); render(); },
      focusAfter: () => host.querySelector('[data-method]'),
    });
  }

  spin();
  roll();
  document.getElementById('start-act2').addEventListener('click', () => {
    const m = document.getElementById('act2-mount'), host = document.createElement('div');
    host.className = 'lab'; host.id = 'lab2';
    m.replaceWith(host);
    fix(host);
    host.querySelector('.k-ask button').focus();
  });
})();
