/* Charge marks adapted from the iwrzwr visual archive, Routed Emphasis (Shared Resources). MIT License, Copyright (c) 2026 Kagan Yaldizkaya. */
(() => {
  const K = window.Kit, M = window.RegretModel;
  const root = document.documentElement;
  const css = k => getComputedStyle(root).getPropertyValue(k).trim();
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const num = v => Math.round(v).toLocaleString('en-US');
  const f1 = v => (Math.round(v * 10) / 10).toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const f2 = v => v.toFixed(2);
  const word = y => (y ? 'junk' : 'keep');
  const picker = host => k => host.querySelector(`[data-k="${k}"]`);
  const el = (tag, text, cls) => {
    const e = document.createElement(tag);
    if (text !== undefined) e.textContent = text;
    if (cls) e.className = cls;
    return e;
  };
  const line = (...parts) => { const d = el('div'); d.append(...parts); return d; };
  function choices(group, items, onPick) {
    items.forEach(([v, t]) => {
      const b = el('button', t); b.type = 'button'; b.dataset.v = v;
      b.addEventListener('click', () => onPick(v));
      group.append(b);
    });
  }
  const pressed = (group, v) => group.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === String(v))));

  function flipper(host) {
    const $ = picker(host);
    let rounds = [];
    function render() {
      const n = rounds.length, junk = rounds.filter(r => r.y === 1).length, keep = n - junk;
      $('log').textContent = rounds.map((r, i) => `${i + 1}. you: ${word(r.p)}, label: ${word(r.y)}`).join('\n');
      $('tally').textContent = n ? `Wrong so far: you ${n}, “always junk” ${keep}, “always keep” ${junk}.` : '';
      $('why').textContent = n === 0 ? '' : n < 6 ? `${6 - n} to go.`
        : `Regret ${n - Math.min(junk, keep)}: you’re wrong 6 times, the better rule ${Math.min(junk, keep)}. Alternate, repeat yourself, do what you like: one of the two rules is wrong at most 3 times, so you end at least 3 behind.`;
      host.querySelectorAll('[data-say]').forEach(b => { b.disabled = n >= 6; });
    }
    host.querySelectorAll('[data-say]').forEach(b => b.addEventListener('click', () => {
      if (rounds.length >= 6) return;
      const p = Number(b.dataset.say);
      rounds.push({ p, y: 1 - p });
      render();
      if (rounds.length === 6) $('again').focus();
    }));
    $('again').addEventListener('click', () => { rounds = []; render(); host.querySelector('[data-say]').focus(); });
    render();
  }

  const CUTS = [[1, '100%'], [0.9, '90%'], [0.75, '75%'], [0.5, '50%'], [0.1, '10%'], [0, 'nothing']];
  const OPPS = [['flip', 'The flipper'], ['steady', 'Steady: all junk']];
  const EXPERTS = ['always keep', 'always junk'];
  const GOAL = 7, ROUNDS = 100;

  function trustLab(host) {
    const $ = picker(host);
    const st = { beta: 0.5, opp: 'flip', tried: new Map() };
    let g;
    const fresh = () => { g = { t: 0, w: [1, 1], paid: 0, miss: [0, 0], last: null, due: 0 }; };
    const stuck = () => g.w[0] + g.w[1] === 0;
    const over = () => g.t >= ROUNDS || stuck();
    const pJunk = () => g.w[1] / (g.w[0] + g.w[1]);
    const regret = () => g.paid - Math.min(...g.miss);
    function record() {
      if (!over()) return;
      const row = st.tried.get(st.beta) || {};
      row[st.opp] = stuck() ? null : regret();
      st.tried.set(st.beta, row);
    }
    function round() {
      if (over()) return;
      const p = pJunk(), y = st.opp === 'steady' ? 1 : p < 0.5 ? 1 : 0, wrong = 1 - y;
      const cost = Math.abs(p - y);
      g.paid += cost; g.miss[wrong] += 1; g.w[wrong] *= st.beta; g.t += 1;
      g.last = { p, y, cost, wrong };
      record();
    }
    const winner = () => [...st.tried].find(([, r]) => typeof r.flip === 'number' && typeof r.steady === 'number' && r.flip <= GOAL && r.steady <= GOAL);
    const cutName = b => CUTS.find(c => c[0] === b)[1];
    const small = v => (v > 0 && v < 0.005 ? 'under 0.01' : f2(v));
    const code = K.code($('code'), 'trust[wrong] *= {cut}');
    const loop = K.loop(host, dt => {
      if (over()) { loop.stop(); return; }
      g.due += dt * ROUNDS / 2;
      while (g.due >= 1 && !over()) { round(); g.due -= 1; }
      render();
      if (over()) loop.stop();
    });

    function why() {
      if (stuck()) return 'Both experts have zero trust. There’s nobody left to ask: that’s Wednesday’s empty vote. Cutting to nothing is Halving’s firing rule, and it ends the same way. Pick another cut.';
      if (g.t === 0) return st.opp === 'flip' ? 'The flipper looks at your trust first, then picks the label that costs you more. On a tie he says keep.' : 'Every message is junk, so “always junk” is never wrong and “always keep” always is.';
      if (!over()) return `The label was ${word(g.last.y)}, so “${EXPERTS[g.last.wrong]}” was wrong. You paid ${f2(g.last.cost)}: your chance of saying ${word(1 - g.last.y)}.`;
      const r = regret(), fine = r <= GOAL;
      let text;
      if (st.beta === 1) text = `Nobody is ever cut, so your trust never moves: a plain coin. You pay half a mistake on every message, ${f1(g.paid)} in all, and finish ${f1(r)} behind.`;
      else if (st.opp === 'flip') text = `The two experts take turns being wrong, ${g.miss[0]} times each. You pay ${f1(g.paid)}, so you’re ${f1(r)} behind.${fine ? ' He can’t shake you.' : ' You cut hard enough that every swing of your trust is worth attacking.'}`;
      else text = `“Always junk” never errs. You pay only while “always keep” still has some trust: ${f1(r)} in all.${fine ? '' : ' You’re too slow to give up on it.'}`;
      const row = st.tried.get(st.beta) || {};
      const other = st.opp === 'flip' ? 'steady' : 'flip';
      if (row[other] === undefined) text += ' Now try the same cut against the other writer.';
      return text;
    }

    function render() {
      pressed($('cuts'), st.beta); pressed($('opps'), st.opp);
      code({ cut: st.beta });
      const total = g.w[0] + g.w[1];
      $('bars').replaceChildren(...[0, 1].map(i => {
        const share = total ? g.w[i] / total : 0;
        const row = el('div', undefined, `k-bar${g.last && g.last.wrong === i ? ' k-cut' : ''}`);
        const track = el('div', undefined, 'k-track'), fill = el('div', undefined, 'k-fill');
        fill.style.width = `${100 * share}%`;
        track.append(fill);
        row.append(el('span', g.last && g.last.wrong === i ? `${EXPERTS[i]} (cut)` : EXPERTS[i], 'k-name-cell'), track, el('span', `${Math.round(100 * share)}% · trust ${small(g.w[i])}`, 'k-num-cell'));
        return row;
      }));
      $('next').textContent = over() ? '' : `Message ${g.t + 1}: you’ll say junk with chance ${f2(pJunk())}.`;
      $('step').disabled = over(); $('run').disabled = over();
      $('result').replaceChildren(line(`after ${g.t} of ${ROUNDS} messages: you paid ${f1(g.paid)} · better expert ${Math.min(...g.miss)}`), line('behind by ', el('span', f1(regret()), over() && !stuck() && regret() <= GOAL ? 'k-pass' : 'changed')));
      $('why').textContent = why();
      $('table').hidden = !st.tried.size;
      $('table').querySelector('tbody').replaceChildren(...[...st.tried].sort((a, b) => b[0] - a[0]).map(([beta, row]) => {
        const tr = el('tr');
        tr.append(el('td', cutName(beta)), ...['flip', 'steady'].map(o => {
          const v = row[o];
          if (v === undefined) return el('td', '?');
          if (v === null) return el('td', 'no experts left', 'k-no');
          return el('td', `${f1(v)} ${v <= GOAL ? '✓' : '✗'}`, v <= GOAL ? 'k-ok' : 'k-no');
        }));
        return tr;
      }));
      const w = winner();
      $('win').hidden = !w;
      if (w) $('win-text').textContent = `Keep ${cutName(w[0])} and you’re ${f1(w[1].flip)} behind against the flipper and ${f1(w[1].steady)} against the steady sender. Two writers aren’t every writer, though. The proof below covers every writer, with a looser number than 7. And the two ends, if you want to try them: never cut and you learn nothing; cut everything and, once each expert has erred, nobody’s left.`;
    }

    choices($('cuts'), CUTS, v => { loop.stop(); st.beta = v; fresh(); render(); });
    choices($('opps'), OPPS, v => { loop.stop(); st.opp = v; fresh(); render(); });
    $('step').addEventListener('click', () => { round(); render(); if (over()) $('reset').focus(); });
    $('run').addEventListener('click', () => {
      if (K.reduced.matches) while (!over()) round(); else loop.start();
      render(); $('reset').focus();
    });
    $('reset').addEventListener('click', () => { loop.stop(); st.beta = 0.5; st.opp = 'flip'; st.tried.clear(); fresh(); render(); $('step').focus(); });
    fresh();
    const q = el('div');
    $('ask').append(q);
    K.ask(q, {
      question: 'Two experts, “always keep” and “always junk”. After each message the wrong one keeps half of its trust. The flipper sees your trust, then picks the label. After 100 messages, how far behind the better expert are you?',
      options: [['1', 'About 1'], ['8', 'About 8'], ['50', 'About 50'], ['100', 'About 100']],
      right: '8',
      hints: {
        1: 'He does get something. After each cut you lean to one side, and he sees which. How much does that hand him every other message?',
        50: '50 is what you lose by betting everything on one side each time. You never do. After one cut, how far above one half can your chance of being wrong go?',
        100: 'That would take you being wrong every time while one expert never is. Can he manage both?',
      },
      explain: 'You pay about 58 and the better expert 50. Your trust only swings between even and two to one, so he never gets much more than half of you. Now check it, and try other cuts.',
      onSolved: () => { $('body').hidden = false; render(); },
      focusAfter: () => $('step'),
    });
    render();
  }

  const WEEKS = [{ d: 10, T: 3000, budget: 125 }, { d: 100, T: 2000, budget: 145 }, { d: 500, T: 20000, budget: 520 }];
  const LEARNERS = [['ftl', 'Follow-the-leader'], ['halving', 'Halving'], ['soa', 'SOA'], ['wm', 'Weighted-Majority']];
  const L_NAME = { ftl: 'Follow-the-leader', halving: 'Halving', soa: 'SOA', wm: 'Weighted-Majority' };
  const ETA = [0.001, 0.9, 600], TRIES = 3;
  const etaAt = k => ETA[0] * (ETA[1] / ETA[0]) ** (k / ETA[2]);
  const K_DEFAULT = Math.round(ETA[2] * Math.log(0.5 / ETA[0]) / Math.log(ETA[1] / ETA[0]));
  const etaText = v => (v >= 0.1 ? v.toFixed(3) : v.toFixed(4));
  const weekLabel = H => `${num(H.d)} experts, ${num(H.T)} messages`;
  const keeps = eta => `${Math.round(100 * Math.exp(-eta))}%`;

  function nice(v) {
    const e = 10 ** Math.floor(Math.log10(v)), m = v / e;
    return [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find(x => x >= m - 1e-9) * e;
  }

  function label(s, text, x, y, { color, align = 'left', font = 'mono', plate = false } = {}) {
    const sz = parseFloat(css('--text-fig'));
    s.ctx.font = `400 ${sz}px ${css(font === 'mono' ? '--font-mono' : '--font-ui')}`;
    const w = s.ctx.measureText(text).width;
    let left = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
    left = clamp(left, 2, s.w - w - 2);
    if (plate) s.pen.rect(left - 2, y - sz + 1, w + 4, sz + 3, s.c.paper, 0.9);
    s.pen.text(text, left, y, { align: 'left', color, size: sz, font });
  }

  function weeksLab(host) {
    const $ = picker(host);
    const st = { wi: 0, week: WEEKS[0], extra: false, learner: 'wm', k: K_DEFAULT, tries: 0, last: null, shipped: false, out: false, solved: false, ledger: [] };
    let run = null, upto = 0;

    const stage = K.stage($('stage'), s => {
      if (!run) return;
      const H = st.week, B = { x: 46, y: 14, w: s.w - 58, h: s.h - 44 };
      const ymax = nice(Math.max(H.budget, st.last.c) * 1.12);
      const X = r => B.x + (r / H.T) * B.w, Y = v => B.y + B.h - (v / ymax) * B.h;
      s.pen.line([[B.x, B.y], [B.x, B.y + B.h], [B.x + B.w, B.y + B.h]], s.c.soft, 1);
      label(s, '0', B.x - 6, B.y + B.h + 4, { color: s.c.soft, align: 'right' });
      label(s, num(ymax), B.x - 6, B.y + 8, { color: s.c.soft, align: 'right' });
      label(s, 'message 0', B.x, B.y + B.h + 20, { color: s.c.soft });
      label(s, num(H.T), B.x + B.w, B.y + B.h + 20, { color: s.c.soft, align: 'right' });
      s.pen.line([[B.x, Y(H.budget)], [B.x + B.w, Y(H.budget)]], s.c.ink, 1.5, [1.5, 3]);
      label(s, `budget ${num(H.budget)}`, B.x + 6, Y(H.budget) - 6, { color: s.c.ink, plate: true });
      s.pen.line([[B.x, Y(st.last.c)], [B.x + B.w, Y(st.last.c)]], s.c.soft, 1.5, [6, 4]);
      label(s, `certificate ${f1(st.last.c)}`, B.x + B.w, Y(st.last.c) + 16, { color: s.c.soft, align: 'right', plate: true });
      const n = 300, pts = [];
      for (let i = 0; i <= n; i++) { const r = Math.round((i / n) * upto); pts.push([X(r), Y(run.regret[r])]); }
      s.pen.line(pts, s.c.ink, 2);
      s.pen.dot(X(upto), Y(run.regret[upto]), 3, s.c.ink);
      label(s, `regret ${f1(run.regret[upto])}`, X(upto), Y(run.regret[upto]) - 8, { color: s.c.ink, align: 'right', plate: true });
    }, { height: () => 240 });

    const loop = K.loop(host, dt => {
      if (!run || upto >= st.week.T) { loop.stop(); return; }
      upto = Math.min(st.week.T, Math.round(upto + dt * st.week.T / 2));
      stage.redraw();
      if (upto >= st.week.T) { loop.stop(); render(); }
    });

    function why() {
      const H = st.week, p = st.last;
      if (!p) return '';
      if (p.kind === 'fixed') {
        const emptied = p.learner === 'ftl' ? '' : ' And no expert here is perfect, so sooner or later nobody is left to vote.';
        return `${L_NAME[p.learner]} is deterministic. The adversary sees your answer before he charges anybody, so by Cover’s argument he can force a regret of at least ${num(H.T / 2)}, half the messages, far over ${num(H.budget)}.${emptied} So there’s nothing to sign.`;
      }
      if (p.kind === 'over') return `The proof only promises an expected regret of ${f1(p.c)}, over the budget of ${num(H.budget)}. Learning too slowly: ln d / η = ${f1(p.terms[0])}. Overreacting: η T / 2 = ${f1(p.terms[1])}. Which one is too big?${st.out ? ' That was your last signature: this week doesn’t ship.' : ''}`;
      return upto < H.T ? 'Certified. The week runs: before every message the adversary charges the half of the experts you trust most.' : `Certified: expected regret at most ${f1(p.c)}, on average over your coins, whatever the mail does. Against this adversary your expected regret came out ${f1(run.regret[H.T])}.`;
    }

    function render() {
      const H = st.week, done = st.shipped || st.out, wm = st.learner === 'wm', eta = etaAt(st.k);
      const name = st.extra ? 'Extra week' : `Week ${st.wi + 1} of ${WEEKS.length}`;
      $('task').textContent = `${name}: ${weekLabel(H)}. No expert is right every time. Operations ships only with a proved expected regret (on average over your coins) of at most ${num(H.budget)} over the week.`;
      $('streak').textContent = `signature ${Math.min(TRIES, st.tries + (done ? 0 : 1))} of ${TRIES} · looking at a learner is free, signing costs one`;
      pressed($('learners'), st.learner);
      $('learners').querySelectorAll('button').forEach(b => { b.disabled = done; });
      $('eta-box').hidden = !wm;
      $('eta').value = String(st.k); $('eta').disabled = done; $('eta-out').textContent = etaText(eta);
      $('formula').textContent = wm ? `certificate = ln d / η + η T / 2, with d = ${num(H.d)}, T = ${num(H.T)}, η = ${etaText(eta)} (a wrong expert keeps ${keeps(eta)})` : '';
      $('submit').disabled = done || !wm;
      const p = st.last;
      const result = [];
      if (p && p.kind === 'fixed') result.push(line(`${L_NAME[p.learner]}: `, el('span', 'no certificate', 'changed')));
      else if (p) result.push(line(`η = ${etaText(p.eta)} · expected regret at most `, el('span', f1(p.c), p.kind === 'ship' ? 'k-pass' : 'changed'), ` · budget ${num(H.budget)}`));
      $('result').replaceChildren(...result);
      $('why').textContent = why();
      $('stage').hidden = !run; $('key').hidden = !run;
      $('stage').setAttribute('aria-label', run ? `Regret over the week, ending at ${f1(run.regret[H.T])}, under the certificate ${f1(st.last.c)} and the budget ${H.budget}.` : '');
      $('advance').hidden = !(st.shipped && !st.solved && !st.extra);
      $('retry').hidden = !(st.out && !st.shipped);
      $('another').hidden = !st.solved || !done;
      $('win').hidden = !st.solved || st.extra;
      $('win-list').replaceChildren(...st.ledger.map(e => el('li', e)));
      if (run) stage.resize();
    }

    function submit() {
      if (st.shipped || st.out || st.learner !== 'wm') return;
      const H = st.week, eta = etaAt(st.k), c = M.cert(H.d, H.T, eta);
      st.tries += 1;
      st.last = { kind: c <= H.budget ? 'ship' : 'over', c, eta, terms: M.certTerms(H.d, H.T, eta) };
      if (st.last.kind === 'ship') {
        st.shipped = true;
        run = M.run({ d: H.d, T: H.T, eta, learner: 'wm', adversary: 'punisher', keep: H.T });
        if (!st.extra) st.ledger.push(`${weekLabel(H)}: promised ${f1(c)} (budget ${num(H.budget)}), came out ${f1(run.regret[H.T])}`);
        upto = K.reduced.matches ? H.T : 0;
        if (!st.extra && st.wi === WEEKS.length - 1) st.solved = true;
        if (upto < H.T) loop.start();
      } else if (st.tries >= TRIES) st.out = true;
      render();
      if (st.shipped) (st.solved ? $('another') : $('advance')).focus();
      else if (st.out) $('retry').focus();
    }

    function randomWeek() {
      const pick = a => a[Math.floor(Math.random() * a.length)];
      for (;;) {
        const d = pick([20, 50, 200, 500]), T = pick([3000, 4000, 6000, 8000, 12000]);
        const best = Math.sqrt(2 * Math.log(d) * T), budget = Math.ceil(best * (1.025 + Math.random() * 0.025) / 5) * 5;
        if (budget / best < 1.07) return { d, T, budget };
      }
    }

    function goWeek(week, extra) {
      loop.stop();
      Object.assign(st, { week, extra, learner: 'wm', k: K_DEFAULT, tries: 0, last: null, shipped: false, out: false });
      run = null; upto = 0;
      render();
      $('learners').querySelector('button').focus();
    }

    choices($('learners'), LEARNERS, v => { st.learner = v; if (!st.shipped && !st.out) st.last = v === 'wm' ? null : { kind: 'fixed', learner: v }; render(); });
    $('eta').addEventListener('input', () => { st.k = Number($('eta').value); if (!st.shipped && !st.out) st.last = null; render(); });
    $('submit').addEventListener('click', submit);
    $('advance').addEventListener('click', () => goWeek(WEEKS[st.wi += 1], false));
    $('retry').addEventListener('click', () => goWeek(st.week, st.extra));
    $('another').addEventListener('click', () => goWeek(randomWeek(), true));
    const q = el('div');
    $('ask').append(q);
    const [w1, , w3] = WEEKS, c1 = Math.sqrt(2 * Math.log(w1.d) * w1.T), c3 = Math.sqrt(2 * Math.log(w3.d) * w3.T);
    K.ask(q, {
      question: `Guess before the first week. Week 1 has ${w1.d} experts and ${num(w1.T)} messages. Week 3 has ${w3.d} experts and ${num(w3.T)} messages: 50 times the experts, nearly 7 times the mail. With the best η each time, how many times larger is week 3’s certificate?`,
      options: [['4', 'About 4 times'], ['7', 'About 7 times'], ['18', 'About 18 times'], ['330', 'About 330 times']],
      right: '4',
      hints: {
        7: 'That’s the growth of the mail alone, as if the certificate grew in step with T. How does T enter √(2 ln(d) T)?',
        18: 'That would be the growth if d sat under the square root next to T. Look again at how d enters √(2 ln(d) T).',
        330: 'That’s 50 times 6.7, as if the certificate grew with d · T. Neither one is outside a square root.',
      },
      explain: `The best certificate is √(2 ln(d) T). The mail multiplies it by √6.7 ≈ 2.6. The experts count only through √(ln d): ln 500 is 2.7 times ln 10, so another √2.7 ≈ 1.6. Together: ${f1(c1)} becomes ${f1(c3)}, about ${f1(c3 / c1)} times. That logarithm is why long lists of experts are affordable. Now week 1.`,
      onSolved: () => { $('body').hidden = false; render(); },
      focusAfter: () => $('learners').querySelector('button'),
    });
    render();
  }

  function halfLab(host) {
    const $ = picker(host), H = window.HALF_WEEK;
    const st = { nk: 100, tries: 0, last: null, upto: 0 };
    let run = null;
    const norm = () => st.nk / 10;
    const done = () => Boolean(run) || st.tries >= TRIES;

    const stage = K.stage($('stage'), s => {
      const side = Math.min(s.w - 24, 360), P = { x: (s.w - side) / 2, y: 4, s: side }, u = H.u;
      const sc = side / 2.3, cx = P.x + side / 2, cy = P.y + side / 2;
      const at = (a, b) => [cx + a * sc, cy - b * sc];
      s.ctx.save(); s.ctx.beginPath(); s.ctx.rect(P.x, P.y, side, side); s.ctx.clip();
      s.pen.rect(P.x, P.y, side, side, s.c.paper);
      const perp = [-u[1], u[0]], g = 1 / norm(), far = 2;
      const corner = (a, b) => at(a * g * u[0] + b * far * perp[0], a * g * u[1] + b * far * perp[1]);
      const band = [corner(1, 1), corner(1, -1), corner(-1, -1), corner(-1, 1)];
      s.ctx.fillStyle = s.c.paper2; s.ctx.beginPath(); band.forEach(([x, y], i) => (i ? s.ctx.lineTo(x, y) : s.ctx.moveTo(x, y))); s.ctx.closePath(); s.ctx.fill();
      s.pen.line([band[0], band[1]], s.c.soft, 1, [4, 3]);
      s.pen.line([band[2], band[3]], s.c.soft, 1, [4, 3]);
      s.pen.line([at(far * perp[0], far * perp[1]), at(-far * perp[0], -far * perp[1])], s.c.soft, 1.5, [8, 4]);
      const i = Math.round(st.upto), step = run && i > 0 ? run.steps[i - 1] : null;
      H.pool.forEach(([a, b, y], k) => {
        const [x, yy] = at(a, b), short = y * norm() * (u[0] * a + u[1] * b) < 1 - 1e-9;
        const col = short ? s.c.accent : s.c.ink;
        if (y > 0) s.pen.rect(x - 3, yy - 3, 6, 6, col); else s.pen.ring(x, yy, 3, col, 1.5);
        if (step && i < run.steps.length && step.pick === k) s.pen.ring(x, yy, 9, s.c.accent, 2);
      });
      if (step && (step.w[0] || step.w[1])) {
        const n = Math.hypot(...step.w), q = [-step.w[1] / n, step.w[0] / n];
        s.pen.line([at(far * q[0], far * q[1]), at(-far * q[0], -far * q[1])], s.c.ink, 2);
      }
      s.ctx.restore();
      s.ctx.strokeStyle = s.c.soft; s.ctx.lineWidth = 1; s.ctx.strokeRect(P.x + 0.5, P.y + 0.5, side - 1, side - 1);
    }, { height: w => Math.min(w - 24, 360) + 8 });

    const loop = K.loop(host, dt => {
      if (!run || st.upto >= run.steps.length) { loop.stop(); return; }
      st.upto = Math.min(run.steps.length, st.upto + dt * 5);
      stage.redraw();
      render(false);
    });

    function render(draw = true) {
      const p = st.last;
      $('norm').value = String(st.nk); $('norm').disabled = done(); $('norm-out').textContent = norm().toFixed(1);
      $('submit').disabled = done();
      $('streak').textContent = `certificate ${Math.min(TRIES, st.tries + (done() ? 0 : 1))} of ${TRIES}`;
      const C = M.shortfall(H.pool, H.u, norm());
      const result = [line(`shortfall of this w*: C = ${f1(C)}`)];
      if (p) result.push(line('certificate C + ‖w*‖√C + ‖w*‖² = ', el('span', f1(p.c), p.c <= H.budget ? 'k-pass' : 'changed'), ` · budget ${H.budget}`));
      if (run) result.push(line(`Perceptron mistakes: ${Math.round(st.upto)}`));
      const text = result.map(d => d.textContent).join('|');
      if ($('result').dataset.text !== text) { $('result').dataset.text = text; $('result').replaceChildren(...result); }
      let why = '';
      if (run) why = st.upto < run.steps.length ? 'Certified. The spammers send the message your filter gets most wrong among those they haven’t sent yet (ringed).' : `Certified at most ${f1(p.c)}. They forced ${run.mistakes} before nothing they had left got past you. The step size appears nowhere: every η > 0 makes the same mistakes.`;
      else if (p) {
        why = `Too high by ${f1(p.c - H.budget)}. The three parts: shortfall ${f1(p.terms[0])}, correction ${f1(p.terms[1])}, ‖w*‖² = ${f1(p.terms[2])}. Which one can you buy down, and what does it cost you in the others?`;
        if (st.tries >= TRIES) why += ' That was your last certificate. Press Reset.';
      }
      if ($('why').textContent !== why) $('why').textContent = why;
      $('stage').setAttribute('aria-label', `Messages in the plane, comparison length ${norm().toFixed(1)}, shortfall ${f1(C)}.`);
      if (draw) stage.redraw();
    }

    $('norm').addEventListener('input', () => { st.nk = Number($('norm').value); st.last = null; render(); });
    $('submit').addEventListener('click', () => {
      if (done()) return;
      const C = M.shortfall(H.pool, H.u, norm()), c = M.pcert(C, norm(), H.R);
      st.tries += 1;
      st.last = { c, terms: M.pterms(C, norm(), H.R) };
      if (c <= H.budget) {
        run = M.perceptron(H.pool, 1, true);
        st.upto = K.reduced.matches ? run.steps.length : 0;
        if (st.upto < run.steps.length) loop.start();
      }
      render();
      if (done()) $('reset').focus();
    });
    $('reset').addEventListener('click', () => { loop.stop(); Object.assign(st, { nk: 100, tries: 0, last: null, upto: 0 }); run = null; render(); $('norm').focus(); });
    render();
  }

  flipper(document.getElementById('lab-flip'));
  trustLab(document.getElementById('lab'));
  weeksLab(document.getElementById('lab2'));
  halfLab(document.getElementById('lab3'));
})();
