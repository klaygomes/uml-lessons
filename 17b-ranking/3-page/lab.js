/* Seat drawing adapted from the iwrzwr visual archive, Voice Vacancy (Shared Resources). MIT License, Copyright (c) 2026 Kagan Yaldizkaya. */
(() => {
  const K = window.Kit, D = window.LAB_DATA;
  const f2 = v => K.fmt(v, 2), f3 = v => K.fmt(v, 3);
  const num = v => v.toLocaleString('en-US');

  function setup(host) {
    const $ = k => host.querySelector(`[data-k="${k}"]`);
    const uid = `${host.id}-`;
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    return $;
  }
  const make = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  };

  function orderLab(host) {
    const $ = setup(host), show = K.hold(host);
    const MAIL = [
      ['Newsletter: ten desk plants', false], ['The server is down', true], ['You won a cruise', false],
      ['Lunch menu', false], ['Webinar on Thursday', false], ['Invoice due today', true],
      ['Cat pictures', false], ['50% off chairs', false], ['Your boss: call me', true], ['Quick survey', false],
    ];
    const START = MAIL.map((_, i) => i);
    let order = START.slice(), dragging = null;
    const saved = { high: null, top: null };
    const list = $('list'), rows = MAIL.map(([subject, important], i) => {
      const li = make('li', important ? 'imp' : '');
      const grip = make('span', 'grip', '⠿');
      grip.setAttribute('aria-hidden', 'true');
      const pos = make('span', 'pos'), name = make('span', 'subject', subject), tag = make('span', 'tag', important ? '■ important' : '');
      const up = make('button', 'move', '↑'), down = make('button', 'move', '↓');
      up.type = down.type = 'button';
      up.setAttribute('aria-label', `Move “${subject}” up`);
      down.setAttribute('aria-label', `Move “${subject}” down`);
      up.addEventListener('click', () => { move(i, order.indexOf(i) - 1); (up.disabled ? down : up).focus(); });
      down.addEventListener('click', () => { move(i, order.indexOf(i) + 1); (down.disabled ? up : down).focus(); });
      li.append(grip, pos, name, tag, up, down);
      li.addEventListener('pointerdown', e => {
        if (e.target.closest('button') || (e.pointerType === 'touch' && !e.target.closest('.grip'))) return;
        dragging = i;
        li.classList.add('held');
        e.preventDefault();
      });
      return { li, pos, up, down, important, subject };
    });
    window.addEventListener('pointermove', e => {
      if (dragging === null) return;
      const at = order.findIndex(i => { const r = rows[i].li.getBoundingClientRect(); return e.clientY < r.bottom; });
      move(dragging, at < 0 ? order.length - 1 : at);
    });
    const drop = () => {
      if (dragging === null) return;
      rows[dragging].li.classList.remove('held');
      dragging = null;
      render();
    };
    window.addEventListener('pointerup', drop);
    window.addEventListener('pointercancel', drop);

    function move(i, to) {
      const from = order.indexOf(i);
      if (to < 0 || to >= order.length || to === from) return;
      order.splice(from, 1);
      order.splice(to, 0, i);
      render();
    }

    function count() {
      let below = 0;
      const right = [];
      order.forEach((i, at) => {
        if (!rows[i].important) return;
        const others = order.slice(at + 1).filter(j => !rows[j].important);
        right.push(others.length);
        below += others.length;
      });
      const top = order.slice(0, 3).filter(i => rows[i].important).length;
      return { pairs: below, top, first: rows[order[0]].important, each: right };
    }
    const names = o => o.slice(0, 3).map(i => `“${rows[i].subject}”`).join(', ');

    function render() {
      const m = count();
      if (dragging === null && !saved.high && m.pairs >= 12 && m.top === 0) saved.high = { order: order.slice(), ...m };
      if (dragging === null && !saved.top && m.first && m.pairs <= 8) saved.top = { order: order.slice(), ...m };
      order.forEach((i, at) => {
        const r = rows[i];
        r.pos.textContent = String(at + 1);
        r.up.disabled = at === 0;
        r.down.disabled = at === order.length - 1;
        r.li.classList.toggle('read', at < 3);
        if (list.children[at] !== r.li) list.insertBefore(r.li, list.children[at] || null);
      });
      $('pairs').textContent = `${m.pairs} of 21`;
      $('top').textContent = `${m.top} of 3`;
      const cells = [];
      m.each.forEach(n => { for (let c = 0; c < 7; c++) cells.push(make('i', c < n ? 'on' : '')); });
      $('grid').replaceChildren(...cells);
      $('seats').replaceChildren(...order.slice(0, 3).map(i => make('i', rows[i].important ? 'on' : '')));
      const done = Number(Boolean(saved.high)) + Number(Boolean(saved.top));
      let task, why;
      if (done === 2) {
        task = 'Both lists found.';
        why = `List one: ${saved.high.pairs} of 21 pairs right, and its top three are ${names(saved.high.order)}. List two: only ${saved.top.pairs} of 21, and it opens with ${names(saved.top.order).split(',')[0]}. The pair count prefers list one. Somebody who reads three lines prefers list two.`;
      } else if (!saved.high) {
        task = `${saved.top ? 'One down. ' : ''}Build a list the pair count likes and a reader hates: at least 12 of 21 pairs right, and no important message in the top three.`;
        if (m.top > 0 && m.pairs >= 12) why = `${m.pairs} of 21 pairs is enough, but ${m.top === 1 ? 'an important message still sits' : `${m.top} important messages still sit`} in the top three.`;
        else if (m.top > 0) why = `The top three hold ${m.top} important and ${m.pairs} of 21 pairs are right. Two things to do: empty the top three of important mail, and still get to 12 pairs.`;
        else why = `Nothing important in the top three, and ${m.pairs} of 21 pairs right. Each important message gains a pair for every unimportant one it climbs over.`;
      } else {
        task = 'One down. Now the other way round: an important message on the very top line, and at most 8 of 21 pairs right.';
        if (!m.first) why = `The top line is “${rows[order[0]].subject}”, which isn’t important. ${m.pairs} of 21 pairs are right.`;
        else why = `An important message is on top, but ${m.pairs} of 21 pairs are right. The other two important ones can lose pairs.`;
      }
      $('task').textContent = task;
      $('why').textContent = why;
    }

    $('reset').addEventListener('click', () => {
      order = START.slice();
      saved.high = saved.top = null;
      render();
    });
    const q = make('div');
    $('ask').replaceChildren(q);
    $('ask').className = 'k-predict';
    K.ask(q, {
      question: 'Predict first. Ten messages, three of them important, so there are 21 pairs to get right. Keep every important message out of the top three. How many pairs can the list still get right?',
      options: [['few', 'At most 3'], ['half', 'At most 12'], ['most', 'At most 18']],
      right: 'half',
      hints: {
        few: 'A pair is right whenever the important message is above the other one, however far down both of them sit.',
        most: 'Three of the seven unimportant messages are used up on the top lines. How many are left to sit under each important one?',
      },
      explain: 'Twelve of 21: more than half the pairs right, and nothing important where Ana looks. Now build that list yourself, and then its opposite.',
      onSolved: () => { show('guess'); render(); },
      focusAfter: () => rows[order[0]].down,
    });
  }

  function random(seed) {
    let a = seed >>> 0;
    const next = () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    let spare = null;
    const gauss = mean => {
      if (spare !== null) { const g = spare; spare = null; return mean + g; }
      const r = Math.sqrt(-2 * Math.log(1 - next())), t = 2 * Math.PI * next();
      spare = r * Math.sin(t);
      return mean + r * Math.cos(t);
    };
    return { next, gauss };
  }

  function freshMornings(k, n) {
    const W = D.world, rng = random(100 + k), out = [];
    for (let d = 0; d < n; d++) {
      const day = [];
      for (let i = 0; i < W.r; i++) {
        const u = rng.next();
        if (u < W.alert) day.push([rng.gauss(W.loud), rng.gauss(0), 1]);
        else if (u < W.alert + W.colleague) day.push([rng.gauss(0), rng.gauss(W.quiet), 1]);
        else day.push([rng.gauss(0), rng.gauss(0), -1]);
      }
      out.push(day);
    }
    return out;
  }

  const score = (w, m) => w[0] * m[0] + w[1] * m[1] + w[2];
  function topFive(day, o, rng) {
    const w = D.w[[0, 0, 1, 2][o]];
    let order;
    if (o === 0) {
      const flagged = day.filter(m => score(w, m) > 0);
      for (let i = flagged.length - 1; i > 0; i--) { const j = Math.floor(rng.next() * (i + 1)); [flagged[i], flagged[j]] = [flagged[j], flagged[i]]; }
      order = flagged.concat(day.filter(m => score(w, m) <= 0));
    } else order = day.map(m => [score(w, m), m]).sort((a, b) => b[0] - a[0]).map(p => p[1]);
    return order.slice(0, 5).map(m => m[2] === 1);
  }

  const SORTERS = [
    { button: 'Yeses first', name: 'the team’s filter, yeses first' },
    { button: 'Raw score', name: 'the filter sorted by its raw score' },
    { button: 'Pair ranker', name: 'the pair ranker' },
    { button: 'Top-five ranker', name: 'the top-five ranker' },
  ];
  const TARGET = 0.73, DELTA = 0.05, TRIES = 3;
  const marginOf = n => Math.sqrt(Math.log(2 * TRIES / DELTA) / (2 * n));

  function normalBelow(z) {
    const t = 1 / (1 + 0.2316419 * Math.abs(z));
    const tail = Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI) * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
    return z > 0 ? 1 - tail : tail;
  }
  const passChance = (o, n) => normalBelow((D.audit[o].p5 - TARGET - marginOf(n)) / (D.audit[o].sd / Math.sqrt(n)));
  const inHundred = p => (p < 0.01 ? 'less than 1 draw in 100' : p > 0.99 ? 'more than 99 draws in 100' : `about ${Math.round(p * 100)} draws in 100`);

  function certify(o, k, n) {
    const days = freshMornings(k, n), rng = random(7 + k);
    let hits = 0;
    const seats = [];
    days.forEach((day, d) => {
      const top = topFive(day, o, rng);
      hits += top.filter(Boolean).length;
      if (d < 6) seats.push(top);
    });
    const measured = hits / (5 * n), margin = marginOf(n);
    return { o, n, measured, margin, cert: measured - margin, seats };
  }

  function shipLab(host) {
    const $ = setup(host), show = K.hold(host);
    let o = 0, done = [], replay = false;
    const canvas = $('stage');
    const code = K.code($('code'), [
      'sorter = "{sorter}"',
      'n = {n}',
      'x = math.log(6 / 0.05) / (2 * n)',
      'margin = math.sqrt(x)  # {margin}',
      'certificate = measured - margin',
    ]);
    const won = () => done.some(c => c.cert >= TARGET);

    const table = $('train');
    table.append(make('caption', '', `Each one on its own ${D.world.train} training mornings`));
    const head = make('tr');
    ['Sorter', 'Pairs in order', 'Precision at 5'].forEach(h => { const th = make('th', '', h); th.scope = 'col'; head.append(th); });
    table.append(head);
    ['not graded', `${Math.round(D.train[1].pairs * 100)}%`, `${Math.round(D.train[2].pairs * 100)}%`, `${Math.round(D.train[3].pairs * 100)}%`].forEach((pairs, k) => {
      const tr = make('tr');
      [SORTERS[k].button, pairs, f2(D.train[k].p5)].forEach((v, j) => { const c = make(j ? 'td' : 'th', '', v); if (!j) c.scope = 'row'; tr.append(c); });
      table.append(tr);
    });

    SORTERS.forEach((s, k) => {
      const b = make('button', '', s.button);
      b.type = 'button';
      b.addEventListener('click', () => { o = k; render(); });
      $('objs').append(b);
    });

    function draw(s) {
      const { pen, c } = s, L = 16, R = s.w - 16, lo = 0.3, hi = 1;
      const X = v => L + (R - L) * (Math.min(hi, Math.max(lo, v)) - lo) / (hi - lo);
      const text = (t, x, y, o2 = {}) => pen.text(t, x, y, { color: c.ink, size: 13, align: 'left', font: 'ui', ...o2 });
      text('Precision at 5: measured, minus the margin', L, 16, { weight: 600 });
      const top = 30, pitch = 46, bottom = top + TRIES * pitch;
      pen.line([[L, bottom], [R, bottom]], c.rule, 1);
      [0.3, 0.5, TARGET, 0.9, 1].forEach(v => {
        pen.line([[X(v), bottom], [X(v), bottom + 4]], c.soft, 1);
        text(v === TARGET ? `target ${TARGET}` : v.toFixed(1), X(v), bottom + 18, { color: c.soft, align: v === lo ? 'left' : v === hi ? 'right' : 'center' });
      });
      for (let k = 0; k < TRIES; k++) pen.line([[X(TARGET), top + k * pitch + 19], [X(TARGET), top + (k + 1) * pitch]], c.soft, 1.5, [2, 3]);
      for (let k = 0; k < TRIES; k++) {
        const y = top + k * pitch, p = done[k];
        if (!p) { text(`certificate ${k + 1}: not drawn`, L, y + 24, { color: c.soft }); continue; }
        const ok = p.cert >= TARGET, col = ok ? c.ok : c.accent;
        text(`${k + 1}. ${SORTERS[p.o].button}, n = ${p.n}: ${p.cert.toFixed(3)}`, L, y + 14, { weight: 600 });
        const by = y + 29;
        pen.line([[X(p.cert), by], [X(p.measured), by]], c.ink, 1.5, [5, 3]);
        pen.dot(X(p.measured), by, 4.5, c.ink);
        if (ok) pen.dot(X(p.cert), by, 5.5, col);
        else pen.rect(X(p.cert) - 5, by - 5, 10, 10, col);
      }
      const last = done[done.length - 1];
      if (!last) return;
      const cols = s.w < 520 ? 2 : 3, y0 = bottom + 46, cell = Math.min(22, Math.floor((R - L) / (cols * 6)));
      text('Top five of its first six fresh mornings', L, y0, { weight: 600 });
      last.seats.forEach((seats, d) => {
        const col = d % cols, row = Math.floor(d / cols);
        const x = L + col * Math.floor((R - L) / cols), y = y0 + 12 + row * (cell + 10);
        seats.forEach((imp, i) => {
          const sx = x + i * cell, w = cell - 4;
          pen.line([[sx + 5, y], [sx, y], [sx, y + 5]], c.soft, 1);
          pen.line([[sx + w - 5, y + w], [sx + w, y + w], [sx + w, y + w - 5]], c.soft, 1);
          if (imp) pen.rect(sx + w / 2 - 4, y + w / 2 - 4, 8, 8, c.ink);
          else pen.ring(sx + w / 2, y + w / 2, 3.5, c.soft, 1.2);
        });
      });
    }
    const stage = K.stage(canvas, draw, { height: w => (done.length ? (w < 520 ? 320 : 300) : 195) });

    function message() {
      const p = done[done.length - 1], left = TRIES - done.length;
      const lead = replay ? 'Practice: after Reset the batches come back as before, so this is not a new promise. ' : '';
      if (!p) return lead + (replay ? 'Certificate 1 draws the same mornings as last time.' : 'Pick a sorter and a number of mornings. Each certificate labels its own batch of mornings, 100 messages each, and you choose the number before you see them.');
      const who = SORTERS[p.o].name, labels = `${num(p.n * D.world.r)} labels`, chance = passChance(p.o, p.n);
      if (p.cert >= TARGET) {
        const would = k => f3(certify(k, done.length - 1, p.n).cert);
        const others = p.o === 1 ? ` So the cheap thing ships. On those same mornings the pair ranker would certify ${would(2)}.`
          : p.o === 3 ? ` On those same mornings the raw score would certify ${would(1)}, and the pair ranker ${would(2)}.` : '';
        return `${lead}Shipped: ${who}, certified ${f3(p.cert)} ≥ ${TARGET} on ${p.n} mornings (${labels}), certificate ${done.length} of ${TRIES}. At this size it passes ${inHundred(chance)}.${others}`;
      }
      let why = `${lead}Certificate ${done.length}: ${who}, ${p.n} mornings (${labels}). Measured ${f3(p.measured)}, margin ${f3(p.margin)}, certified ${f3(p.cert)}, short of ${TARGET}. We can peek, because this mail is made up. `;
      if (D.audit[p.o].p5 > TARGET) why += `This sorter is good enough: with ${p.n} mornings it passes ${inHundred(chance)}. What stopped you is the size of the margin and the luck of the draw. More mornings, chosen before you look, make a miss rarer.`;
      else {
        why += `Over ${num(D.world.audit)} other mornings this sorter scores ${f2(D.audit[p.o].p5)}, under ${TARGET}. More mornings won’t rescue it.`;
        if (p.o === 0) why += ` It flags about ${D.audit[0].flagged.toFixed(1)} messages a morning and leaves the rest in arrival order.`;
      }
      why += left ? ` You have ${left} certificate${left > 1 ? 's' : ''} left.` : ' That was the last certificate. Reset starts over on the same mornings, for practice.';
      return why;
    }

    function render() {
      const n = Number($('n').value), over = won() || done.length >= TRIES;
      $('objs').querySelectorAll('button').forEach((b, k) => { b.setAttribute('aria-pressed', String(k === o)); b.disabled = over; });
      $('n').disabled = over;
      $('n-out').textContent = `${n} (${num(n * D.world.r)} labels)`;
      code({ sorter: SORTERS[o].button.toLowerCase(), n, margin: marginOf(n).toFixed(3) });
      $('submit').disabled = over;
      $('submit').textContent = over ? (won() ? 'Shipped' : 'No certificates left') : `Label ${n} mornings and certify`;
      $('why').textContent = message();
      canvas.setAttribute('aria-label', done.length ? done.map((p, k) => `Certificate ${k + 1}: ${SORTERS[p.o].button}, ${p.n} mornings, measured ${f3(p.measured)}, certified ${f3(p.cert)}.`).join(' ') : `Three certificates, none drawn yet. Target ${TARGET}.`);
      stage.resize();
    }
    $('n').addEventListener('input', render);
    $('submit').addEventListener('click', () => {
      if (won() || done.length >= TRIES) return;
      done.push(certify(o, done.length, Number($('n').value)));
      render();
      if (won()) document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' }));
      if ($('submit').disabled) $('reset').focus();
    });
    $('reset').addEventListener('click', () => { replay = replay || done.length > 0; done = []; o = 0; $('n').value = '100'; render(); $('objs').querySelector('button').focus(); });

    const q = make('div');
    $('ask').replaceChildren(q);
    $('ask').className = 'k-predict';
    K.ask(q, {
      question: `Predict first. The pair ranker was trained to put pairs in order, and it does: ${Math.round(D.train[2].pairs * 100)} of every 100, against ${Math.round(D.train[1].pairs * 100)} for the old filter’s raw score. Which of the two has more important mail in its top five?`,
      options: [['pair', 'The pair ranker'], ['raw', 'The raw score'], ['same', 'About the same']],
      right: 'raw',
      hints: {
        pair: 'That’s what the pair count would say. Which pairs does a reader of five lines ever see?',
        same: 'You just built two lists where the two measures disagree. Training can end up there too.',
      },
      explain: `${f2(D.train[1].p5)} against ${f2(D.train[2].p5)} on the training mornings: the pair ranker wins the pairs and loses the top five. Training numbers promise nothing about new mail, so now certify.`,
      onSolved: () => { show('guess'); render(); },
      focusAfter: () => $('objs').querySelector('button'),
    });
  }

  orderLab(document.getElementById('lab-order'));
  shipLab(document.getElementById('lab-ship'));
})();
