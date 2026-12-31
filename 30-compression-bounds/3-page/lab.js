/* A chosen list filled from the messages, adapted from the iwrzwr visual archive, Compression Atlas (Field Operations). MIT License, Copyright (c) 2026 Kagan Yaldizkaya. */
(() => {
  const M = window.BoxModel, K = window.Kit;
  const NS = 'http://www.w3.org/2000/svg';
  const el = (parent, tag, attrs = {}, text) => {
    const e = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v));
    if (text !== undefined) e.textContent = text;
    parent.append(e);
    return e;
  };
  const many = (n, one, more) => `${n} ${n === 1 ? one : more}`;

  function rebuildLab(host) {
    const $ = k => host.querySelector(`[data-k="${k}"]`);
    const S = M.EIGHT, PLACES = 4;
    let list = [], refused = false;
    const X = v => 36 + v * 290, Y = v => 298 - v * 290;

    S.forEach((_, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = String(i + 1); b.setAttribute('aria-label', `Message ${i + 1}`);
      b.addEventListener('click', () => toggle(i + 1));
      $('picks').append(b);
    });

    function toggle(n) {
      refused = false;
      if (list.includes(n)) list = list.filter(v => v !== n);
      else if (list.length < PLACES) list = [...list, n];
      else refused = true;
      render();
    }

    function why(r) {
      if (refused) return 'All four places are taken. Tap a message that’s on the list to free one.';
      if (!list.length) return 'Nothing is on the list yet, so there is no box and the filter says keep to everything.';
      if (!r.box) return 'There is no junk on your list, so there is nothing to draw a box around: the filter says keep to everything.';
      if (r.wrong.length) {
        const n = r.wrong[0], [x] = S[n - 1];
        const miss = [];
        if (x[0] < r.box[0][0]) miss.push('fewer capitals');
        if (x[0] > r.box[0][1]) miss.push('more capitals');
        if (x[1] < r.box[1][0]) miss.push('fewer links');
        if (x[1] > r.box[1][1]) miss.push('more links');
        return `Message ${n} is junk and falls outside your box: it has ${miss.join(' and ')} than any junk you kept.${list.length === PLACES ? ' Your list is full, so something has to come off.' : ''}`;
      }
      const spare = list.find(n => !M.test(S, list.filter(v => v !== n)).wrong.length);
      if (spare) return `You did it: every message off your list passes. One place is wasted, though. Take message ${spare} off and the rest still pass.`;
      return 'You did it: three messages rebuild a box that passes all five others. One of the three does two jobs. Which?';
    }

    function render() {
      const r = M.test(S, list), svg = $('plot');
      svg.replaceChildren();
      el(svg, 'path', { d: `M36 8V298H326`, class: 'axis' });
      [0, 0.5, 1].forEach(v => {
        el(svg, 'text', { x: X(v), y: 312, 'text-anchor': 'middle' }, String(v));
        el(svg, 'text', { x: 30, y: Y(v) + 4, 'text-anchor': 'end' }, String(v));
      });
      el(svg, 'text', { x: 326, y: 328, 'text-anchor': 'end' }, 'capitals');
      el(svg, 'text', { x: 44, y: 16 }, 'links');
      if (r.box) {
        const [[a, b], [c, d]] = r.box;
        el(svg, 'rect', { x: X(a), y: Y(d), width: Math.max(2, X(b) - X(a)), height: Math.max(2, Y(c) - Y(d)), class: 'box' });
      }
      S.forEach(([x, y], i) => {
        const n = i + 1, cx = X(x[0]), cy = Y(x[1]);
        if (y) el(svg, 'rect', { x: cx - 5, y: cy - 5, width: 10, height: 10, class: 'junk' });
        else el(svg, 'circle', { cx, cy, r: 5.5, class: 'keep' });
        if (list.includes(n)) el(svg, 'circle', { cx, cy, r: 11, class: 'kept' });
        else if (r.wrong.includes(n)) el(svg, 'circle', { cx, cy, r: 11, class: 'wrong' });
        el(svg, 'text', { x: cx + 12, y: cy - 7, class: 'name' }, String(n));
        el(svg, 'circle', { cx, cy, r: 18, class: 'hit' }).addEventListener('click', () => toggle(n));
      });
      [...$('picks').children].forEach((b, i) => b.setAttribute('aria-pressed', String(list.includes(i + 1))));
      $('list').textContent = `your list: ${Array.from({ length: PLACES }, (_, i) => list[i] ?? '·').join('  ')}`;
      $('result').textContent = `tested on ${r.tested.length} · wrong on ${r.wrong.length}`;
      $('why').textContent = why(r);
      $('why').classList.toggle('win', !refused && list.length > 0 && !r.wrong.length);
    }
    $('reset').addEventListener('click', () => { list = []; refused = false; render(); });
    render();
  }

  function schemeLab(host) {
    const $ = k => host.querySelector(`[data-k="${k}"]`);
    const S = M.sample(), D = 3, NAMES = ['capitals', 'links', 'misspellings'], LV = 0.01;
    let flags, tested, unlocked, predicted, solved = false;
    const code = K.code($('code'), 'k = {k}\ncertificate = (k * log(12000) + log(1 / 0.05)) / (12000 - k)');
    const code2 = K.code($('code2'), 'k, m, L_V = {k}, {m}, 0.01\nprice = k * log(m / 0.05) / m\ncertificate = L_V + sqrt(L_V * 4 * price) + 8 * price');
    const count = () => flags.reduce((a, b) => a + b, 0);
    const up = v => (Math.ceil(v * 1e4) / 1e4).toFixed(4);
    const int = v => v.toLocaleString('en-US');

    M.TICKS.forEach(([q, name]) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = name; b.dataset.q = String(q);
      b.addEventListener('click', () => { flags[q] = flags[q] ? 0 : 1; tested = false; render(); });
      $('ticks').append(b);
    });

    function why(n, k) {
      if (!n) return 'Tick at least one kind of message.';
      if (!tested) return `Your list has ${many(k, 'place', 'places')}. Press the button to see whether it works on every clean training sequence, and what it certifies.`;
      if (!M.valid(flags)) {
        const c = M.counterexample(flags);
        return `Refused. The picture now shows a training sequence that breaks your scheme: one junk message has the ${c.end} capitals of all, your list misses it, and the rebuilt box calls it keep. The certificate needs a box that passes every leftover, for every clean sequence.`;
      }
      const signed = `Signed, on one condition: some box in three scores gets every message right. Then ${k} places and 12,000 labels certify a true risk of at most ${up(M.clean(k))}, with probability at least 95%.`;
      if (k > 6) return `${signed} It passes, but ${k - 6} of your places never move the box, and week 2 charges for each of them.`;
      return `${signed} Now on to week 2, below.`;
    }

    function why2(k, m) {
      if (!M.valid(flags)) return 'This list no longer rebuilds a box for every sequence. Put back a list that was signed in week 1.';
      const cert = M.mistakes(LV, k, m);
      if (cert <= 0.05) return `Signed, if the fresh batch is again 1% wrong: at most ${up(cert)}, with probability at least 95%. With ${k} places the theorem first gets to 0.05 at ${int(M.needed((a, b) => M.mistakes(LV, a, b), k))} labels, where the short bound on clean mail asked ${int(M.needed(M.clean, k))}.`;
      if (M.mistakes(LV, k, 30000) > 0.05) return `${up(cert)}, above 0.05, and with ${k} places even 30,000 labels aren’t enough. Untick the places that never move the box.`;
      return `${up(cert)}, above 0.05. Buy more labels.`;
    }

    function render() {
      const n = count(), k = D * n;
      const bad = tested && !M.valid(flags);
      const c = bad ? M.counterexample(flags) : null;
      const data = bad ? c.S : S, I = bad ? c.I : M.compress(S, D, flags);
      const box = M.rebuild(I.map(i => data[i - 1]), D), kept = new Set(I);
      const svg = $('lanes');
      svg.replaceChildren();
      for (let j = 0; j < D; j++) {
        const top = j * 100, X = v => 20 + v * 300, rack = top + 66, up = top + 34;
        el(svg, 'text', { x: 8, y: top + 14, class: 'name' }, NAMES[j]);
        if (bad && j === 0) el(svg, 'text', { x: 332, y: top + 14, 'text-anchor': 'end' }, 'the breaking sequence');
        el(svg, 'line', { x1: 20, x2: 320, y1: top + 82, y2: top + 82, class: 'lane' });
        el(svg, 'text', { x: 20, y: top + 96, 'text-anchor': 'middle' }, '0');
        el(svg, 'text', { x: 320, y: top + 96, 'text-anchor': 'middle' }, '1');
        const junk = data.filter(([, y]) => y).map(([x]) => x[j]);
        el(svg, 'line', { x1: X(Math.min(...junk)), x2: X(Math.max(...junk)), y1: rack + 10, y2: rack + 10, class: 'reach' });
        if (box) el(svg, 'line', { x1: X(box[j][0]), x2: Math.max(X(box[j][1]), X(box[j][0]) + 2), y1: up + 10, y2: up + 10, class: 'span' });
        data.forEach(([x, y], i) => {
          if (!y) return;
          const lost = !M.predict(box, x) && (!box || x[j] < box[j][0] || x[j] > box[j][1]);
          const on = kept.has(i + 1), cy = on ? up : rack;
          el(svg, 'rect', { x: X(x[j]) - 4, y: cy - 4, width: 8, height: 8, class: `${lost && n ? 'out' : 'junk'}${on || (lost && n) ? '' : ' faint'}` });
        });
      }
      [...$('ticks').children].forEach(b => b.setAttribute('aria-pressed', String(Boolean(flags[Number(b.dataset.q)]))));
      code({ k });
      $('test').disabled = !n;
      $('why').textContent = why(n, k);
      $('why').classList.toggle('win', tested && M.valid(flags));
      $('week2').hidden = !unlocked;
      $('buy').hidden = !predicted;
      const m = Number($('m').value);
      $('m-out').textContent = int(m);
      code2({ k, m });
      $('why2').textContent = why2(k, m);
      const ok = M.valid(flags) && M.mistakes(LV, k, m) <= 0.05;
      $('why2').classList.toggle('win', ok);
      if (predicted && ok && !solved) { solved = true; document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' })); }
    }

    function ask() {
      const q = document.createElement('div');
      $('ask').replaceChildren(q);
      K.ask(q, {
        question: 'Predict first. On clean mail, a list of 6 places reaches 0.05 with 880 labels. With 1 leftover in 100 wrong, how many does the long theorem ask for?',
        options: [['2', 'About 2,000'], ['12', 'About 12,000'], ['22', 'About 22,000']],
        right: '22',
        hints: {
          2: 'Your 2,000 treats a mistake as a small surcharge. The long theorem adds the grade and a wobble, and charges a far bigger fee.',
          12: 'At 12,000 labels the fee alone is almost 0.05, and the grade and the wobble come on top.',
        },
        explain: '22,181 labels, against 880 on clean mail. Not all of that is the mistakes: the long theorem’s rounded constants would ask 11,884 even on clean mail. Now buy them.',
        onSolved: () => { predicted = true; render(); },
        focusAfter: () => $('m'),
      });
    }

    function start() {
      flags = [0, 0, 0, 0]; tested = false; unlocked = false; predicted = false;
      $('m').value = '12000';
      ask();
      render();
    }
    $('test').addEventListener('click', () => {
      tested = true;
      if (M.valid(flags)) unlocked = true;
      render();
    });
    $('m').addEventListener('input', render);
    $('reset').addEventListener('click', start);
    start();
  }

  rebuildLab(document.getElementById('lab'));
  schemeLab(document.getElementById('lab2'));
})();
