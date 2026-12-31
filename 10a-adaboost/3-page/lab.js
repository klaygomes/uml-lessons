(() => {
  const K = window.Kit, MINUS = K.MINUS;
  const root = document.documentElement;
  const size = k => parseFloat(getComputedStyle(root).getPropertyValue(k));
  const f = (v, d = 3) => K.fmt(v, d);
  const num = n => n.toLocaleString('en-US');

  function MT(seed) {
    const mt = new Uint32Array(624); let mti = 625;
    const mul = (a, b) => Math.imul(a, b) >>> 0;
    function init(s) { mt[0] = s >>> 0; for (mti = 1; mti < 624; mti++) mt[mti] = (mul(1812433253, (mt[mti - 1] ^ (mt[mti - 1] >>> 30)) >>> 0) + mti) >>> 0; }
    function initArray(key) {
      init(19650218); let i = 1, j = 0;
      for (let k = Math.max(624, key.length); k; k--) {
        mt[i] = ((mt[i] ^ mul(mt[i - 1] ^ (mt[i - 1] >>> 30), 1664525)) + key[j] + j) >>> 0; i++; j++;
        if (i >= 624) { mt[0] = mt[623]; i = 1; }
        if (j >= key.length) j = 0;
      }
      for (let k = 623; k; k--) {
        mt[i] = ((mt[i] ^ mul(mt[i - 1] ^ (mt[i - 1] >>> 30), 1566083941)) - i) >>> 0; i++;
        if (i >= 624) { mt[0] = mt[623]; i = 1; }
      }
      mt[0] = 0x80000000;
    }
    function next() {
      if (mti >= 624) {
        for (let kk = 0; kk < 624; kk++) {
          const y = (mt[kk] & 0x80000000) | (mt[(kk + 1) % 624] & 0x7fffffff);
          mt[kk] = (mt[(kk + 397) % 624] ^ (y >>> 1) ^ (y & 1 ? 0x9908b0df : 0)) >>> 0;
        }
        mti = 0;
      }
      let y = mt[mti++];
      y ^= y >>> 11; y = (y ^ ((y << 7) & 0x9d2c5680)) >>> 0; y = (y ^ ((y << 15) & 0xefc60000)) >>> 0; y ^= y >>> 18;
      return y >>> 0;
    }
    initArray([seed >>> 0]);
    const random = () => ((next() >>> 5) * 67108864 + (next() >>> 6)) / 9007199254740992;
    const below = n => { const k = n.toString(2).length; let r; do r = next() >>> (32 - k); while (r >= n); return r; };
    return { random, uniform: (a, b) => a + (b - a) * random(), randint: (a, b) => a + below(b - a + 1) };
  }

  function erm(cols, y, D) {
    const m = y.length; let best = Infinity, out = null, keep = 0;
    for (let i = 0; i < m; i++) if (y[i] < 0) keep += D[i];
    cols.forEach((col, j) => {
      const order = col.order; let F = keep;
      const take = th => { const v = Math.min(F, 1 - F); if (v < best) { best = v; out = { j, th, b: F <= 1 - F ? 1 : -1 }; } };
      take(col.x[order[0]] - 1);
      for (let k = 0; k < m; k++) {
        const i = order[k]; F += y[i] * D[i];
        const xi = col.x[i], nx = k + 1 < m ? col.x[order[k + 1]] : xi + 1;
        if (xi !== nx) take((xi + nx) / 2);
      }
    });
    return out;
  }

  function boost(X, y, T) {
    const m = y.length, d = X[0].length;
    const cols = Array.from({ length: d }, (_, j) => {
      const x = X.map(r => r[j]);
      return { x, order: [...x.keys()].sort((a, b) => x[a] - x[b] || a - b) };
    });
    let D = new Array(m).fill(1 / m); const fsum = new Float64Array(m); let Z = 1; const rows = [];
    for (let t = 1; t <= T; t++) {
      const s = erm(cols, y, D);
      const h = cols[s.j].x.map(v => (v > s.th ? s.b : -s.b));
      let eps = 0; for (let i = 0; i < m; i++) if (h[i] !== y[i]) eps += D[i];
      if (eps === 0) { rows.push({ t, s, eps: 0, w: Infinity, L: 0, wrong: 0, Z: 0, stop: true }); break; }
      const w = 0.5 * Math.log(1 / eps - 1);
      let sum = 0; const u = new Array(m);
      for (let i = 0; i < m; i++) { fsum[i] += w * h[i]; u[i] = D[i] * Math.exp(-w * y[i] * h[i]); sum += u[i]; }
      D = u.map(v => v / sum);
      let wrong = 0; for (let i = 0; i < m; i++) if ((fsum[i] > 0 ? 1 : -1) !== y[i]) wrong++;
      Z *= 2 * Math.sqrt(eps * (1 - eps));
      rows.push({ t, s, eps, w, L: wrong / m, wrong, Z });
    }
    return rows;
  }

  const WORDS = ['free', 'win', 'click', 'offer', 'cash', 'now', 'prize', 'urgent', 'meeting', 'lunch'];
  const MAIL_SEED = 607, MAIL_M = 20000, MAIL_T = 100;
  let MAIL = null;
  function mail() {
    if (MAIL) return MAIL;
    const g = MT(MAIL_SEED), X = [];
    for (let i = 0; i < MAIL_M; i++) { const r = []; for (let j = 0; j < 10; j++) r.push(g.randint(0, 5)); X.push(r); }
    const y = X.map(r => (r.slice(0, 8).reduce((a, b) => a + b, 0) >= 21 ? 1 : -1));
    MAIL = boost(X, y, MAIL_T);
    return MAIL;
  }

  const stumpText = (s, words) => `junk if “${words[s.j]}” appears ${s.b > 0 ? 'more than' : 'at most'} ${f(s.th, 1)} times`;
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

  const INBOXES = [
    { name: 'The support desk', m: 300, seed: 0 }, { name: 'The sales inbox', m: 500, seed: 1000 },
    { name: 'The billing inbox', m: 200, seed: 2000 }, { name: 'The press inbox', m: 150, seed: 4000 },
    { name: 'The legal inbox', m: 750, seed: 3000 },
  ];
  const TMAX = 150;
  const ceiling = T => Math.exp(-T / 18);
  const allowed = (T, m) => Math.floor(m * ceiling(T) + 1e-12);
  const smallest = m => { let T = 1; while (!(ceiling(T) < 1 / m)) T++; return T; };
  function night(seed, m) {
    const g = MT(seed), a = g.uniform(5, 10), b = g.uniform(16, 22);
    const xs = []; for (let i = 0; i < m; i++) xs.push(g.uniform(0, 24));
    const y = xs.map(x => (a <= x && x <= b ? -1 : 1));
    const rows = boost(xs.map(x => [x]), y, TMAX);
    const L = [], Z = [];
    for (let t = 0; t < TMAX; t++) { const r = rows[Math.min(t, rows.length - 1)]; const done = r.stop; L.push(done ? 0 : r.wrong); Z.push(done ? 0 : r.Z); }
    let steady = TMAX + 1; for (let t = TMAX; t >= 1 && L[t - 1] === 0; t--) steady = t;
    return { a, b, xs, y, L, Z, steady, under: Z.findIndex(z => z < 1 / m) + 1 };
  }
  const clock = h => { const H = Math.floor(h), M = Math.floor((h - H) * 60); return `${H}:${String(M).padStart(2, '0')}`; };
  const pct = v => `${(100 * v).toFixed(v < 0.1 ? 1 : 0)}%`;

  function frame(id, template) {
    const host = document.getElementById(id);
    host.replaceChildren(document.getElementById(template).content.cloneNode(true));
    const $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = `${id}-${el.dataset.k}`; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = `${id}-${el.dataset.for}`; });
    return { host, $, show: K.hold(host) };
  }

  function plot(s, box, n, top, yLabel, fmtY, ticks) {
    const { pen, c } = s, fig = size('--text-fig');
    const X = t => box.x + box.w * (t - 1) / (n - 1), Y = v => box.y + box.h * (1 - v / top);
    pen.text(yLabel, box.x - 40, box.y - 14, { align: 'left', color: c.soft, size: fig });
    ticks.forEach(v => {
      pen.line([[box.x, Y(v)], [box.x + box.w, Y(v)]], c.rule, 1, v ? [3, 4] : []);
      pen.text(fmtY(v), box.x - 6, Y(v) + 4, { align: 'right', color: c.soft, size: fig });
    });
    pen.text('round 1', X(1), Y(0) + 18, { align: 'left', color: c.soft, size: fig });
    pen.text(String(n), X(n), Y(0) + 18, { align: 'right', color: c.soft, size: fig });
    return { X, Y };
  }

  function mountMail() {
    const { host, $, show } = frame('lab', 'ab-lab');
    let T = 1, rows = null;
    const code = K.code($('code'), 'T = {T}');
    const stage = K.stage($('stage'), s => {
      if (!rows) return;
      const { pen, c, w } = s, fig = size('--text-fig');
      const box = { x: 46, y: 34, w: w - 60, h: w < 560 ? 200 : 230 };
      const { X, Y } = plot(s, box, MAIL_T, 0.55, 'share wrong', v => `${Math.round(100 * v)}%`, [0, 0.1, 0.2, 0.3, 0.4, 0.5]);
      pen.line([[box.x, Y(0.5)], [box.x + box.w, Y(0.5)]], c.ink, 1.5, [6, 4]);
      pen.text('a coin', box.x + box.w, Y(0.5) - 6, { align: 'right', color: c.ink, size: fig });
      const shown = rows.slice(0, T);
      shown.forEach(r => pen.dot(X(r.t), Y(r.eps), 2.2, c.soft));
      pen.line(shown.map(r => [X(r.t), Y(r.L)]), c.accent, 2.5);
      pen.dot(X(T), Y(shown[T - 1].L), 5, c.accent);
    }, { height: w => (w < 560 ? 262 : 292) });

    function why(r) {
      const prev = rows[T - 2];
      if (T === 1) return 'One stump alone, the best there is. This is the 63% right from the top of the page. Now move the slider.';
      if (T === MAIL_T) return `The end of the slider: ${num(r.wrong)} of 20,000 wrong, all from rules that would be fired on the spot if they worked alone.`;
      if (prev && r.wrong > prev.wrong) return `This round made the vote worse, from ${num(prev.wrong)} to ${num(r.wrong)} wrong. That’s allowed, and the next theorem will not mind.`;
      if (T < 10) return 'A handful of votes. It helps already, and there is a long way to go.';
      return `The newest stump is wrong on ${pct(r.eps)} of the weight it was given, an edge of only ${f(0.5 - r.eps, 2)}. The vote doesn’t care: it keeps those slivers and adds them up.`;
    }
    function render() {
      $('rounds').value = String(T); $('rounds-out').textContent = String(T);
      code({ T });
      const r = rows[T - 1];
      $('result').replaceChildren(
        div([`round ${T}’s stump: ${stumpText(r.s, WORDS)}, wrong on ${pct(r.eps)} of the weight`]),
        div([`vote of ${T}: `, ['b', `${num(r.wrong)} of 20,000 wrong (${pct(r.L)})`]]));
      $('why').textContent = why(r);
      $('stage').setAttribute('aria-label', `After ${T} rounds the vote is wrong on ${num(r.wrong)} of 20,000 messages. Round ${T}’s stump is wrong on ${pct(r.eps)} of the weight.`);
      stage.resize();
    }
    $('rounds').addEventListener('input', () => { T = Number($('rounds').value); render(); });
    $('less').addEventListener('click', () => { T = Math.max(1, T - 1); render(); });
    $('more').addEventListener('click', () => { T = Math.min(MAIL_T, T + 1); render(); });
    $('reset').addEventListener('click', () => { mountMail(); document.querySelector('#lab .k-ask button').focus(); });
    K.ask($('ask'), {
      question: 'The best single stump is wrong on 37% of the 20,000 messages. AdaBoost runs 40 rounds, and on its own weights each new stump is only a little better than a coin. How much of the mail does their vote get wrong?',
      options: [['same', 'Still about 37%'], ['quarter', 'About 25%'], ['three', 'About 3%'], ['none', 'Nothing at all']],
      right: 'three',
      hints: {
        same: 'That would be so if all 40 stumps said the same thing. Each round’s weights are built to make the next one say something else.',
        quarter: 'A good cautious guess, and too cautious. Forty different weak opinions add up to more than that.',
        none: 'On ten messages, yes. Twenty thousand take longer.',
      },
      explain: 'After 40 rounds the vote is wrong on 3.3%. Watch it happen: the line is the vote, the dots are each round’s own stump.',
      onSolved: () => {
        $('result').textContent = 'Training on 20,000 messages…';
        show('go');
        setTimeout(() => { rows = mail(); render(); }, 30);
      },
      focusAfter: () => $('rounds'),
    });
  }

  function mountNight() {
    const { host, $, show } = frame('lab2', 'ab-night');
    let T = 3, box = 0, nightNo = 1, verdict = null, run = null, asked = false, won = false;
    const inbox = () => INBOXES[box];
    const load = () => { run = night(inbox().seed + nightNo - 1, inbox().m); };
    const code = K.code($('code'), 'messages = {m}\nT = {T}');
    const stage = K.stage($('stage'), s => {
      if (!run) return;
      const { pen, c, w } = s, fig = size('--text-fig'), m = inbox().m;
      const H = { x: 14, y: 26, w: w - 28, h: 40 }, Xh = h => H.x + H.w * h / 24;
      pen.text(`night ${nightNo}, by hour sent`, H.x, 14, { align: 'left', color: c.soft, size: fig });
      pen.rect(Xh(run.a), H.y, Xh(run.b) - Xh(run.a), H.h, c.paper2, 1);
      run.xs.forEach((x, i) => {
        const yy = H.y + 6 + ((i * 17) % (H.h - 12));
        if (run.y[i] > 0) pen.dot(Xh(x), yy, 2, c.ink); else pen.ring(Xh(x), yy, 2, c.ink, 1);
      });
      [0, 6, 12, 18, 24].forEach(h => pen.text(String(h), Xh(h), H.y + H.h + 14, { align: h === 0 ? 'left' : h === 24 ? 'right' : 'center', color: c.soft, size: fig }));
      const P = { x: 46, y: 118, w: w - 60, h: w < 560 ? 170 : 190 };
      const { X, Y } = plot(s, P, TMAX, m, 'messages wrong', v => num(v), [0, Math.round(m / 3), Math.round(2 * m / 3), m]);
      const lim = []; for (let t = 1; t <= T; t++) lim.push([X(t), Y(m * ceiling(t))]);
      pen.line(lim, c.accent, 2, [7, 4]);
      pen.dot(X(T), Y(m * ceiling(T)), 4.5, c.accent);
      pen.line(run.L.slice(0, T).map((v, i) => [X(i + 1), Y(v)]), c.ink, 2);
      pen.dot(X(T), Y(run.L[T - 1]), 4, c.ink);
    }, { height: w => (w < 560 ? 320 : 340) });

    function why() {
      const m = inbox().m, k = allowed(T, m), now = run.L[T - 1];
      const room = `${num(k)} mistake${k === 1 ? '' : 's'} in ${num(m)}`;
      if (verdict === 'short') return `Not signed. At T = ${T} the bound can’t rule out ${room}${now ? '' : ', however well tonight went'}, so it can’t sign zero.`;
      if (verdict === 'long') return `Not signed. The bound does sign T = ${T}, but it already signs a smaller one, and the manager pays for every round. Find the smallest this bound can sign.`;
      if (verdict === 'pass') return `Signed: T = ${T}. The bound rules out even one mistake on any night. Tonight’s run was perfect for good from round ${run.steady}; a promise made before the night costs extra rounds.`;
      if (!k) return 'The bound leaves no room for a mistake at this T. Is it the smallest T where it does that? Sign when you think so.';
      return now ? `Tonight’s vote of ${T} still misses ${now}. And for some night the bound can’t rule out ${room}.` : `Tonight is perfect. The bound for every night isn’t there yet: it can’t rule out ${room}.`;
    }
    function render() {
      const m = inbox().m, done = verdict === 'pass';
      $('who').textContent = `${inbox().name} labels ${num(m)} messages a night. Find the smallest T at which the bound e^(−T/18) leaves no room for a single mistake, on any night.`;
      $('rounds').value = String(T); $('rounds-out').textContent = String(T);
      ['rounds', 'less', 'more', 'sign'].forEach(k => { $(k).disabled = done; });
      code({ m, T });
      $('result').replaceChildren(
        div([['span', 'dashed, any night: ', 'k-tag'], ['b', `at most ${num(allowed(T, m))} of ${num(m)} wrong`]]),
        div([['span', 'solid, tonight: ', 'k-tag'], `${num(run.L[T - 1])} wrong (window ${clock(run.a)} to ${clock(run.b)})`]));
      $('why').textContent = why();
      $('why').className = verdict === 'pass' ? 'k-pass' : verdict ? 'changed' : '';
      $('second').hidden = !(done && box === 0);
      $('win').hidden = !(won && done);
      $('another').hidden = !(won && done);
      $('stage').setAttribute('aria-label', `${inbox().name}, night ${nightNo}: after ${T} rounds tonight’s vote has ${run.L[T - 1]} mistakes; the promise for every night allows ${allowed(T, m)}.`);
      stage.resize();
    }
    function win() {
      won = true;
      $('win-text').textContent = box === 0
        ? 'The bound signs the desk at 103 rounds, and the main inbox, with ten times the mail, at 145.'
        : `The same bound signs ${inbox().name.replace('The', 'the')} at T = ${smallest(inbox().m)}.`;
      render();
      document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' }));
    }
    function second() {
      if (asked) return;
      asked = true;
      K.ask($('second'), {
        question: 'One more before it ships. The company’s main inbox labels 3,000 messages a night, ten times the desk’s. How many rounds does the same bound ask for?',
        options: [['1030', '1,030, ten times as many'], ['206', '206, twice as many'], ['145', '145, about 40 more'], ['103', '103, the same']],
        right: '145',
        hints: {
          1030: 'Rounds don’t add up the way messages do. Each round multiplies the ceiling down.',
          206: 'Twice the rounds squares the ceiling’s shrink, enough for 90,000 messages. Find the T with 3,000 × e^(−T/18) below 1.',
          103: 'At 103 the bound times 3,000 is still about 9.8: it can’t rule out nine mistakes.',
        },
        explain: 'You need e^(−T/18) below 1/3,000, so T above 18 × log 3,000 ≈ 144.1. Ten times the mail cost 42 more rounds. The rounds grow with the logarithm of the mail.',
        onSolved: win,
        focusAfter: () => $('another'),
      });
    }
    const move = v => { T = Math.max(1, Math.min(TMAX, v)); verdict = null; render(); };
    $('rounds').addEventListener('input', () => move(Number($('rounds').value)));
    $('less').addEventListener('click', () => move(T - 1));
    $('more').addEventListener('click', () => move(T + 1));
    $('night').addEventListener('click', () => { nightNo++; load(); if (verdict !== 'pass') verdict = null; render(); });
    $('sign').addEventListener('click', () => {
      const need = smallest(inbox().m);
      verdict = T === need ? 'pass' : T < need ? 'short' : 'long';
      render();
      if (verdict === 'pass') { if (box === 0) second(); else win(); }
    });
    $('another').addEventListener('click', () => { box = 1 + (box % (INBOXES.length - 1)); nightNo = 1; T = 3; verdict = null; won = false; load(); render(); $('rounds').focus(); });
    $('reset').addEventListener('click', () => { mountNight(); document.querySelector('#lab2 .k-ask button').focus(); });
    K.ask($('ask'), {
      question: 'Predict first. Tonight the desk’s vote is perfect after three rounds, so you write T = 3 into the schedule. On its 300 labelled messages, what does that promise for every night?',
      options: [['zero', 'No mistakes: tonight showed it'], ['forty', 'At most 40 wrong'], ['most', 'At most 253 wrong']],
      right: 'most',
      hints: {
        zero: 'Tonight is one window and one mix of hours. Only the theorem speaks for all of them. What does e^(−T/18) say at T = 3?',
        forty: 'That is what the theorem promises at T = 36. Put 3 into e^(−T/18) and multiply by 300.',
      },
      explain: 'The ceiling at T = 3 is e^(−3/18) ≈ 0.85, and 0.85 of 300 is 253. Tonight’s perfect vote is only tonight’s. Now find the T you can sign.',
      onSolved: () => { load(); show('go'); render(); },
      focusAfter: () => $('rounds'),
    });
  }

  mountMail();
  mountNight();
})();
