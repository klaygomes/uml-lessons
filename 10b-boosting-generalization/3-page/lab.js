/* Lit labellings and training columns adapted from the iwrzwr visual archive, Parity Bloom (Raster Protocol). MIT License, Copyright (c) 2026 Kagan Yaldizkaya. */
(() => {
  const K = window.Kit, D = window.LAB_DATA, DELTA = 0.05, BAR = 0.2, YMAX = 0.45;
  const MINUS = K.MINUS;
  const root = document.documentElement;
  const size = k => parseFloat(getComputedStyle(root).getPropertyValue(k));
  const num = n => n.toLocaleString('en-US');
  const f3 = v => v.toFixed(3);
  const f4 = v => v.toFixed(4);
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ease = u => 1 - (1 - clamp(u)) ** 3;
  const word = y => (y > 0 ? 'junk' : 'keep');
  const sgn = y => (y > 0 ? '+' : MINUS);

  const WEEK = D.weeks[0], LOW_BAR = 0.18;
  const logB = Math.log(102), logX = 10 * Math.log(6);
  const gap = T => Math.sqrt((T * (logB + 1 + logX - Math.log(T)) + Math.log(200 / DELTA)) / (2 * D.m));
  const changes = a => a.slice(1).reduce((c, y, i) => c + (y !== a[i] ? 1 : 0), 0);
  const reach = (a, T) => { const c = changes(a); return c < T || (c === T && (T % 2 === 1 || a[0] < 0)); };
  function labellings(n) {
    const out = [];
    for (let k = 0; k < 2 ** n; k++) out.push(Array.from({ length: n }, (_, i) => ((k >> (n - 1 - i)) & 1 ? 1 : -1)));
    return out;
  }
  function voteFor(a, T) {
    const cuts = [];
    a.forEach((y, i) => { if (i && y !== a[i - 1]) cuts.push(i + 0.5); });
    const c = cuts.length;
    if (!reach(a, T)) return null;
    const s = [a[0]];
    a.forEach((y, i) => { if (i && y !== a[i - 1]) s.push(y); });
    if (c === T) { if (c % 2 === 0) { s[0] = 0; s[c] = 0; } }
    const stumps = cuts.map((th, t) => ({ th, w: (s[t + 1] - s[t]) / 2 }));
    const W = stumps.reduce((x, st) => x + st.w, 0);
    const lead = c === T ? 0 : s[0] + W;
    const score = x => lead + stumps.reduce((v, st) => v + st.w * (x > st.th ? 1 : -1), 0);
    return { stumps, lead, score, constant: c < T };
  }
  const half = v => {
    const a = Math.abs(v), s = a === 0.5 ? '½' : a === 1.5 ? '1½' : String(a);
    return (v < 0 ? MINUS : '') + s;
  };
  function rich(el, parts) {
    el.replaceChildren();
    parts.forEach(p => {
      if (typeof p === 'string') { el.append(p); return; }
      const [tag, text, cls] = p, e = document.createElement(tag);
      e.textContent = text;
      if (cls) e.className = cls;
      el.append(e);
    });
    return el;
  }
  const div = parts => rich(document.createElement('div'), parts);

  function plate(s, str, x, y, color, align = 'center') {
    const px = size('--text-fig'), family = getComputedStyle(root).getPropertyValue('--font-mono').trim();
    s.ctx.font = `400 ${px}px ${family}`;
    const w = s.ctx.measureText(str).width, x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
    s.pen.rect(x0 - 3, y - px + 1, w + 6, px + 3, s.c.paper);
    s.pen.text(str, x, y, { color, size: px, align });
  }


  const countLit = (n, T) => labellings(n).filter(a => reach(a, T)).length;

  function setup(host) {
    const $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = `${host.id}-${el.dataset.k}`; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = `${host.id}-${el.dataset.for}`; });
    return $;
  }
  function ask($, show, spec) {
    const q = document.createElement('div');
    $('ask').append(q);
    $('ask').className = 'k-predict';
    K.ask(q, { ...spec, onSolved: () => { show('go'); spec.onSolved(); } });
  }

  function explore(host) {
    const $ = setup(host), show = K.hold(host), START = [-1, 1, -1, 1];
    const st = { n: 4, T: 2, a: START.slice() };
  function drawStairs(s) {
    const { pen, c, w } = s, phone = w < 560, fig = size('--text-fig'), micro = size('--text-micro');
    const n = st.n, L = phone ? 36 : 56, R = w - 16, X = i => L + (R - L) * (n === 1 ? 0.5 : (i + 0.5) / n);
    const lineY = 34, sTop = 62, sBot = 112, sMid = (sTop + sBot) / 2, sY = v => sMid - v * (sBot - sTop) / 4;
    pen.text('messages, left to right', 12, 16, { align: 'left', color: c.soft, size: micro, font: 'ui' });
    pen.line([[L - 12, lineY], [R + 4, lineY]], c.soft, 1);
    const vote = voteFor(st.a, st.T);
    if (vote) {
      vote.stumps.forEach(({ th, w: v }) => {
        const x = L + (R - L) * (th - 0.5) / n;
        pen.line([[x, lineY - 14], [x, sBot + 4]], c.soft, 1, [2, 3]);
        plate(s, half(v), x, lineY - 16, c.ink);
      });
      pen.line([[L - 12, sY(0)], [R + 4, sY(0)]], c.rule, 1, [4, 4]);
      pen.text('0', L - 16, sY(0) + 4, { align: 'right', color: c.soft, size: fig });
      pen.text('score', L - 16, sTop - 2, { align: 'right', color: c.soft, size: fig });
      const pts = [];
      for (let i = 0; i < n; i++) {
        const x0 = i === 0 ? L - 12 : L + (R - L) * i / n, x1 = i === n - 1 ? R + 4 : L + (R - L) * (i + 1) / n, v = vote.score(i + 1);
        pts.push([x0, sY(v)], [x1, sY(v)]);
      }
      pen.line(pts, c.ink, 3);
      if (vote.constant && vote.lead !== 0 && !phone) pen.text(`constant stump, vote ${half(vote.lead)}`, R, sBot + 18, { align: 'right', color: c.soft, size: fig });
    } else {
      st.a.forEach((y, i) => {
        if (i && y !== st.a[i - 1]) {
          const x = L + (R - L) * i / n;
          pen.line([[x, lineY - 10], [x, lineY + 10]], c.accent, 3);
        }
      });
      pen.text(`${changes(st.a)} sign changes, ${st.T} ${st.T === 1 ? 'stump' : 'stumps'}: no vote draws this`, (L + R) / 2, sMid + 4, { color: c.accentInk, size: micro, font: 'ui' });
    }
    st.a.forEach((y, i) => {
      if (y > 0) pen.dot(X(i), lineY, 7, c.ink); else { pen.dot(X(i), lineY, 7, c.paper); pen.ring(X(i), lineY, 6.5, c.ink, 2); }
      pen.text(String(i + 1), X(i), lineY + 24, { color: c.soft, size: fig });
    });

  }
    const stage = K.stage($('stage'), drawStairs, { height: () => 180 });
    function stairsWhy() {
      const c = changes(st.a), T = st.T, n = st.n, k = countLit(n, T), vote = voteFor(st.a, T);
      const lab = st.a.map(sgn).join(', ');
      let head;
      if (vote) {
        const parts = vote.stumps.map(x => `vote ${half(x.w)} on the stump at ${x.th}`);
        if (vote.constant && vote.lead !== 0) parts.push(`vote ${half(vote.lead)} on a constant stump`);
        const spare = T - vote.stumps.length - (vote.constant && vote.lead !== 0 ? 1 : 0);
        head = `Drawn: ${lab} has ${c} sign ${c === 1 ? 'change' : 'changes'}. One vote that does it: ${parts.join(', ')} (each stump says junk above its threshold)${spare > 0 ? (spare === 1 ? '; the other stump gets vote 0' : `; the other ${spare} stumps get vote 0`) : ''}.`;
        if (c === T) head += T % 2 ? ` ${T === 1 ? 'The stump sits' : `All ${T} stumps sit`} at the changes, and with an odd number of them the two ends get opposite signs, as this labelling needs.` : ` ${T === 2 ? 'Both stumps sit' : `All ${T} stumps sit`} at the changes, so the two ends get opposite signs or both keep; here both ends are keep, with the votes summing to 0.`;
      } else if (c > T) {
        head = `Out of reach: ${lab} has ${c} sign changes. Between two neighboring messages the score changes only where a threshold sits, so ${T} ${T === 1 ? 'stump allows' : 'stumps allow'} at most ${T} ${T === 1 ? 'change' : 'changes'}.`;
      } else {
        head = `Out of reach: ${lab} has exactly ${T} sign changes, so all ${T} stumps must sit at the changes, and then the two ends get opposite signs or both keep. This labelling starts and ends with junk.`;
      }
      const sh = k === 2 ** n ? ` Shattered: all ${2 ** n} labellings of ${n} ${n === 1 ? 'message' : 'messages'} are drawn.` : ` ${num(k)} of the ${2 ** n} labellings can be drawn.`;
      const vc = T % 2 ? T + 1 : T;
      const where = n < vc ? ` Votes of ${T} ${T === 1 ? 'stump have' : 'stumps have'} VC dimension ${vc}, more than ${n}.`
        : n === vc ? ` Votes of ${T} ${T === 1 ? 'stump have' : 'stumps have'} VC dimension ${vc}: exactly this many messages.`
          : ` Votes of ${T} ${T === 1 ? 'stump have' : 'stumps have'} VC dimension ${vc}, fewer than ${n}, so some labelling must be out of reach.`;
      return `${head}${sh}${where}`;
    }

    function points() {
      const box = $('points');
      box.querySelectorAll('button').forEach(b => b.remove());
      st.a.forEach((y, i) => {
        const b = document.createElement('button');
        b.type = 'button'; b.dataset.label = y > 0 ? '1' : '0'; b.textContent = `${i + 1}: ${word(y)}`;
        b.setAttribute('aria-label', `Message ${i + 1}: ${word(y)}. Press to flip.`);
        b.addEventListener('click', () => { st.a[i] = -st.a[i]; render(); box.querySelectorAll('button')[i].focus(); });
        box.append(b);
      });
    }
    function chips() {
      const box = $('chips'), all = labellings(st.n);
      box.replaceChildren();
      for (let ch = 0; ch < st.n; ch++) {
        const row = document.createElement('div'), tag = document.createElement('span');
        tag.textContent = `${ch} ${ch === 1 ? 'change' : 'changes'}`;
        row.append(tag);
        all.filter(a => changes(a) === ch).forEach(a => {
          const b = document.createElement('button'), on = reach(a, st.T), text = a.map(sgn).join('');
          b.type = 'button'; b.textContent = text; b.dataset.a = text;
          if (!on) b.className = 'k-out';
          b.setAttribute('aria-pressed', String(a.join() === st.a.join()));
          b.setAttribute('aria-label', `${a.map(word).join(', ')}: ${on ? 'can be drawn' : 'out of reach'}`);
          b.addEventListener('click', () => { st.a = a.slice(); render(); box.querySelector(`[data-a="${text}"]`).focus(); });
          row.append(b);
        });
        box.append(row);
      }
    }
    function render() {
      const k = countLit(st.n, st.T), ok = Boolean(voteFor(st.a, st.T));
      $('n').value = st.n; $('T').value = st.T; $('n-out').textContent = st.n; $('T-out').textContent = st.T;
      points();
      chips();
      $('result').replaceChildren(div([`T = ${st.T} · `, ['span', `${k} of ${2 ** st.n}`, 'num'], ' labellings drawn · yours: ', ['span', ok ? 'drawn' : 'out of reach', ok ? 'num' : 'num changed']]));
      $('why').textContent = stairsWhy();
      $('stage').setAttribute('aria-label', `${st.n} messages labelled ${st.a.map(word).join(', ')}; ${ok ? `a vote of ${st.T} stumps draws this` : `no vote of ${st.T} stumps draws this`}.`);
      stage.resize();
    }

    ask($, show, {
      question: 'Predict first. Four messages on a line. Of the 16 ways to label them junk or keep, how many can a vote of two stumps draw?',
      options: [['8', '8'], ['11', '11'], ['14', '14'], ['16', 'All 16']], right: '11',
      hints: {
        '16': 'Between two neighbors the score changes only where a threshold sits. How many changes can two thresholds make, and how many does junk, keep, junk, keep need?',
        '8': 'With no change or one change of label along the line, two stumps always manage. That is already 2 + 6 = 8. Can they do any with two changes?',
        '14': 'Three changes are too many for two thresholds. With exactly two changes both stumps are busy cutting, so look at what the two ends get.',
      },
      explain: 'No change (2 labellings) and one change (6) always work. Three changes (2) are too many for two thresholds. With exactly two changes (6), the two ends get opposite signs or both keep, so only the 3 that start and end with keep work. 2 + 6 + 3 = 11.',
      onSolved: () => render(),
      focusAfter: () => $('T'),
    });
    $('n').addEventListener('input', () => {
      const n = Number($('n').value);
      while (st.a.length < n) st.a.push(-st.a[st.a.length - 1] || -1);
      st.a.length = n; st.n = n; render();
    });
    $('T').addEventListener('input', () => { st.T = Number($('T').value); render(); });
    $('reset').addEventListener('click', () => { Object.assign(st, { n: 4, T: 2, a: START.slice() }); render(); $('T').focus(); });
    render();
  }

  function fix(host) {
    const $ = setup(host), show = K.hold(host);
    const st = { T: 100, runs: [], grow: 1 };
    const anim = { t: 1 };
    const loop = K.loop(host, dt => {
      anim.t = Math.min(1, anim.t + dt / 1.1);
      st.grow = anim.t;
      stage.redraw();
      if (anim.t >= 1) { loop.stop(); render(); }
    });
    function drawFix(s) {
      const { pen, c, w, h } = s, phone = w < 560, fig = size('--text-fig');
      const A = { L: 46, R: w - 14, T: 30, B: h - 40 };
      const X = t => A.L + (A.R - A.L) * (t - 1) / 99, Y = v => A.B - (A.B - A.T) * clamp(v / YMAX);
      for (let v = 0; v <= YMAX + 1e-9; v += 0.1) {
        pen.line([[A.L, Y(v)], [A.R, Y(v)]], c.rule, 1);
        pen.text(v.toFixed(1), A.L - 8, Y(v) + 4, { align: 'right', color: c.soft, size: fig });
      }
      pen.text('risk', A.L - 8, A.T - 12, { align: 'right', color: c.soft, size: fig });
      (phone ? [1, 25, 50, 75, 100] : [1, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100]).forEach(t => pen.text(String(t), X(t), A.B + 18, { color: c.soft, size: fig }));
      pen.text('rounds T', A.R, A.B + 34, { align: 'right', color: c.soft, size: fig });
      pen.line([[A.L, Y(BAR)], [A.R, Y(BAR)]], c.soft, 1.5, [6, 4]);
      const gp = [];
      for (let t = 1; t <= 100; t++) gp.push([X(t), Y(gap(t))]);
      pen.line(gp, c.soft, 2, [2, 3]);
      plate(s, 'gap(T)', X(phone ? 40 : 30), Y(gap(phone ? 40 : 30)) + 18, c.soft, 'left');
      pen.line([[X(st.T), A.T - 6], [X(st.T), A.B]], c.input, 2);
      const week = WEEK, bw = Math.max(4, Math.min(9, (A.R - A.L) / 100 * 1.6));
      st.runs.forEach((r, i) => {
        const last = i === st.runs.length - 1, g = last ? st.grow : 1;
        const ls = week.wrong[r.T - 1] / D.m, top = ls + gap(r.T);
        const x = X(r.T) - bw / 2, rise = ease(g), cells = Math.ceil((A.B - Y(top)) / 4);
        const lit = Math.round(cells * rise), lsCells = Math.round((A.B - Y(ls)) / 4);
        for (let k = 0; k < lit; k++) {
          const y = A.B - (k + 1) * 4 + 1, front = g < 1 && k >= lit - 2;
          if (k < lsCells) pen.rect(x, y, bw, 3, front ? c.accent : last ? c.ink : c.soft, front ? 1 : last ? 0.95 : 0.6);
          else pen.rect(x, y, bw, 3, front ? c.accent : c.soft, front ? 1 : last ? 0.45 : 0.25);
        }
        if (g >= 1) {
          const col = last ? (r.ok ? c.ok : c.accentInk) : c.soft;
          pen.line([[X(r.T) - 6, Y(top)], [X(r.T), Y(top) - 6], [X(r.T) + 6, Y(top)], [X(r.T), Y(top) + 6], [X(r.T) - 6, Y(top)]], col, 2);
          if (last) plate(s, f3(top), clamp(X(r.T), A.L + 22, A.R - 22), Y(top) - 12, last ? col : c.soft);
        }
      });
    }

    const stage = K.stage($('stage'), drawFix, { height: w => (w < 560 ? 300 : 320) });
    const risk = T => WEEK.wrong[T - 1] / D.m;
    const lowest = Math.min(...WEEK.wrong.map((v, i) => v / D.m + gap(i + 1)));

    function why(r) {
      if (!r) return 'Move T and press Train. Each run trains a vote of T stumps on the 20,000 labelled messages and counts its mistakes on them.';
      if (st.grow < 1) return `Training a vote of ${r.T} ${r.T === 1 ? 'stump' : 'stumps'}…`;
      const ls = risk(r.T), g = gap(r.T), cert = ls + g;
      if (cert <= BAR) return `Signed at ${r.T} ${r.T === 1 ? 'round' : 'rounds'}: certified risk ${f4(cert)} is at most 0.20.`;
      if (g > BAR) return `Certified ${f4(cert)}. The gap alone is ${f4(g)}, over 0.20: with this certificate no vote of ${r.T} rounds can be signed, however few mistakes it makes.`;
      if (ls >= g) return `Certified ${f4(cert)}, over 0.20. The bigger part is mistakes: ${f4(ls)} of the labels, with room for only ${f4(BAR - g)}. A vote this small is still too simple for the junk rule.`;
      return `Certified ${f4(cert)}, over 0.20. The vote is wrong on ${f4(ls)} of the labels, but our count for votes of ${r.T} stumps is so big that the gap, ${f4(g)}, leaves room for only ${f4(BAR - g)}.`;
    }

    function render() {
      const r = st.runs[st.runs.length - 1], done = r && st.grow >= 1, g = gap(st.T);
      $('rounds').value = st.T; $('rounds-out').textContent = st.T;
      $('train').disabled = Boolean(r && st.grow < 1);
      if (g > BAR) rich($('pre'), ['Before training: gap(', ['b', String(st.T)], ') = ', ['b', f4(g)], ', already over 0.20. With this certificate no number of mistakes is low enough.']);
      else rich($('pre'), ['Before training: gap(', ['b', String(st.T)], ') = ', ['b', f4(g)], '. To sign, the empirical risk must be at most ', ['b', f4(BAR - g)], '.']);
      const parts = [div([`runs so far: ${st.count || 0}. All 100 values of T were paid for, so every run is covered.`])];
      if (done) {
        const cert = risk(r.T) + gap(r.T);
        parts.push(div([`T = ${r.T} · empirical risk `, ['span', f4(risk(r.T)), 'num'], ' + gap ', ['span', f4(gap(r.T)), 'num'], ' = certified ', ['span', f4(cert), cert <= BAR ? 'num ok' : 'num changed']]));
      }
      $('result').replaceChildren(...parts);
      $('why').textContent = why(r);
      const won = Boolean(done && risk(r.T) + gap(r.T) <= BAR);
      $('win').hidden = !won;
      if (won) {
        const cert = risk(r.T) + gap(r.T), fresh = WEEK.fresh[r.T - 1] / D.fresh;
        K.meter($('meter'), fresh, { max: 0.4, known: true, text: f4(fresh) });
        rich($('win-cert'), ['With probability at least 0.95, the true risk of the ', ['b', String(r.T)], '-round filter is at most ', ['b', f4(cert)], '.']);
        const ratio = (gap(r.T) / risk(r.T)).toFixed(1);
        rich($('win-best'), cert > LOW_BAR ? ['Signed. Legal would love 0.18, though. The contract stays as it is: can some other T get you under 0.18? Every run is already paid for.']
          : [`Under 0.18 too. You guessed “${GUESS[st.guess]}”. Here the gap is ${ratio} times the empirical risk: down in the valley it’s the bigger part by far.${cert - lowest < 1e-9 ? ' And no other T certifies less on these labels.' : ''}`]);
        $('win-story').textContent = `That’s ${num(WEEK.fresh[r.T - 1])} mistakes, well below the certificate, which is a ceiling and not a forecast.`;
        document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' }));
      }
      $('stage').setAttribute('aria-label', st.runs.length
        ? `Certified risk by rounds: ${st.runs.map(x => `T = ${x.T}, ${f4(risk(x.T) + gap(x.T))}`).join('; ')}. The promise is 0.20.`
        : `The gap(T) curve rises from ${f3(gap(1))} at T = 1 to ${f3(gap(100))} at T = 100, against the promise of 0.20. Your T is ${st.T}. No vote trained yet.`);
      stage.resize();
    }

    const GUESS = { ls: 'the empirical risk', even: 'about half each', gap: 'the gap', zero: 'all gap, with empirical risk 0' };
    const q = document.createElement('div');
    q.className = 'k-ask';
    const head = document.createElement('p'), row = document.createElement('div'), note = document.createElement('p');
    head.className = 'k-q';
    head.textContent = 'Guess before you train. Somewhere there is a number of rounds with the lowest certified risk. Which part of it is bigger there?';
    row.className = 'row';
    note.setAttribute('aria-live', 'polite');
    Object.entries(GUESS).forEach(([value, label]) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = label[0].toUpperCase() + label.slice(1);
      b.addEventListener('click', () => {
        st.guess = value;
        row.querySelectorAll('button').forEach(x => { x.disabled = true; x.setAttribute('aria-pressed', String(x === b)); });
        note.textContent = 'Noted. Now find the lowest point and see.';
        show('go'); render(); $('rounds').focus();
      });
      row.append(b);
    });
    q.append(head, row, note);
    $('ask').append(q);
    $('ask').className = 'k-predict';
    $('rounds').addEventListener('input', () => { st.T = Number($('rounds').value); render(); });
    $('train').addEventListener('click', () => {
      st.runs = st.runs.filter(x => x.T !== st.T).concat({ T: st.T, ok: risk(st.T) + gap(st.T) <= BAR });
      st.count = (st.count || 0) + 1;
      anim.t = 0; st.grow = 0;
      if (K.reduced.matches) { anim.t = 1; st.grow = 1; } else loop.start();
      render();
    });
    $('reset').addEventListener('click', () => { loop.stop(); Object.assign(st, { T: 100, runs: [], grow: 1, count: 0 }); render(); $('rounds').focus(); });
    render();
  }

  explore(document.getElementById('lab'));
  fix(document.getElementById('lab2'));
})();
