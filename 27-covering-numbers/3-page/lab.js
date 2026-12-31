(() => {
  const K = window.Kit;
  const EPS = 1e-9;
  const int = v => Math.round(v).toLocaleString('en-US');
  const mount = (id, template) => {
    const host = document.getElementById(id);
    host.append(document.getElementById(template).content.cloneNode(true));
    return { host, $: k => host.querySelector(`[data-k="${k}"]`) };
  };

  function coverage(list, r) {
    let open = 0, holes = false;
    const visit = (x, y, side, depth) => {
      let near = false;
      const half = side / 2, cx = x + half, cy = y + half, reach = half * Math.SQRT2;
      for (const [a, b] of list) {
        const d = Math.hypot(cx - a, cy - b);
        if (d > r + reach) continue;
        near = true;
        if (Math.hypot(Math.abs(cx - a) + half, Math.abs(cy - b) + half) <= r + EPS) return;
      }
      if (near && depth < 6) {
        for (const dx of [0, half]) for (const dy of [0, half]) visit(x + dx, y + dy, half, depth + 1);
        return;
      }
      if (near && list.some(([a, b]) => Math.hypot(cx - a, cy - b) <= r)) return;
      open += side * side; holes = true;
    };
    for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) visit(-1 + i / 8, -1 + j / 8, 1 / 8, 0);
    return { full: !holes, open, pct: holes ? Math.min(99, Math.floor(100 * (1 - open / 4))) : 100 };
  }

  const gridSide = r => Math.ceil(Math.SQRT2 / r);
  const gridPoints = r => {
    const n = gridSide(r), w = 2 / n, out = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) out.push([-1 + w / 2 + i * w, -1 + w / 2 + j * w]);
    return out;
  };

  (() => {
    const { $ } = mount('lab', 'cover-lab');
    const RADII = [0.8, 0.4, 0.2];
    let round = 0, list = [], byGrid = false, assisted = false, cross = [0, 0], keys = false, idle = false, asked = false, answered = false;
    let hand = [null, null, null], done = [false, false, false], state = coverage([], RADII[0]);
    const canvas = $('stage');
    const stage = K.stage(canvas, s => {
      const side = Math.min(s.w, s.h) - 24, left = (s.w - side) / 2, r = RADII[round] * side / 2;
      const X = x => left + (x + 1) / 2 * side, Y = y => 12 + (1 - y) / 2 * side, c = s.ctx;
      s.pen.rect(left, 12, side, side, s.c.accentSoft);
      c.save(); c.beginPath(); c.rect(left, 12, side, side); c.clip();
      list.forEach(([x, y]) => s.pen.dot(X(x), Y(y), r, s.c.paper));
      list.forEach(([x, y]) => { s.pen.ring(X(x), Y(y), r, s.c.soft, 1); s.pen.dot(X(x), Y(y), 3, s.c.ink); });
      c.restore();
      c.strokeStyle = state.full ? s.c.ok : s.c.ink; c.lineWidth = state.full ? 4 : 1.5; c.strokeRect(left, 12, side, side);
      s.pen.text('−1', left, side + 23, { color: s.c.soft });
      s.pen.text('score of message 1', left + side / 2, side + 23, { color: s.c.soft, font: 'ui' });
      s.pen.text('1', left + side, side + 23, { color: s.c.soft });
      c.save(); c.translate(left - 6, 12 + side / 2); c.rotate(-Math.PI / 2); s.pen.text('score of message 2', 0, 0, { color: s.c.soft, font: 'ui' }); c.restore();
      if (keys) { s.pen.line([[X(cross[0]) - 9, Y(cross[1])], [X(cross[0]) + 9, Y(cross[1])]], s.c.input, 2); s.pen.line([[X(cross[0]), Y(cross[1]) - 9], [X(cross[0]), Y(cross[1]) + 9]], s.c.input, 2); }
    }, { height: w => Math.min(w, 420) + 4 });

    const fullText = () => {
      const n = list.length, r = RADII[round], g = gridSide(r) ** 2;
      if (byGrid) {
        const base = `The neat grid: ${g} circles, one in the middle of each of ${gridSide(r)} × ${gridSide(r)} cells.`;
        return round === 2 ? `${base} So the grid takes 4, 16, 64: halve the radius, and it needs four times as many.` : base;
      }
      const head = `Covered with ${n}. Every point of the square is within ${r} of one of your centers.`;
      const versus = n < g ? ` You beat the neat grid, which uses ${g}.` : n === g ? ` That’s as many as the neat grid uses.` : ` The neat grid manages with ${g}.`;
      return head + versus + (round === 1 ? ' Nobody can do it with fewer than 8: seven circles don’t have enough area.' : '');
    };

    function paint() {
      const r = RADII[round], n = list.length;
      $('task').textContent = `Cover the whole square with circles of radius ${r}. Tap it to drop one.`;
      $('say').textContent = state.full ? fullText()
        : n === 0 ? 'Nothing is covered yet.'
          : `${n} circle${n === 1 ? '' : 's'}, ${state.pct}% covered.${idle ? ' The last one added nothing you can see.' : ' In the shaded patches, no center is within ' + r + '.'}`;
      $('undo').disabled = $('clear').disabled = !n;
      $('grid').disabled = byGrid;
      const next = $('next');
      next.hidden = !(done[round] && round < 2 && (round > 0 || answered));
      if (!next.hidden) next.textContent = `Now circles of radius ${RADII[round + 1]}`;
      $('ask').hidden = !asked || round === 2;
      const body = $('prices').querySelector('tbody');
      $('prices').hidden = !answered;
      body.replaceChildren(...RADII.map((v, i) => [v, i]).filter(([, i]) => done[i]).map(([v, i]) => {
        const tr = document.createElement('tr');
        [v, hand[i] ?? 'not finished', gridSide(v) ** 2].forEach(t => { const td = document.createElement('td'); td.textContent = t; tr.append(td); });
        return tr;
      }));
      stage.redraw();
    }

    function settle() {
      state = coverage(list, RADII[round]);
      if (state.full) {
        done[round] = true;
        if (!assisted) hand[round] = hand[round] === null ? list.length : Math.min(hand[round], list.length);
        if (round === 0 && !asked) { asked = true; question(); }
      }
      paint();
    }
    function drop(x, y) {
      if (state.full) return;
      const before = state.open;
      list.push([x, y]);
      state = coverage(list, RADII[round]);
      idle = !state.full && Math.abs(state.open - before) < EPS;
      settle();
    }
    function question() {
      K.ask($('ask'), {
        question: 'Next, circles of half that radius, 0.4. About how many will it take to cover the same square?',
        options: [['two', 'twice as many'], ['four', 'four times as many'], ['eight', 'eight times as many']],
        right: 'four',
        hints: { two: 'That was the line. A square has two directions.', eight: 'That would be a cube, with three directions.' },
        explain: 'A circle of half the radius has a quarter of the area. Now try it.',
        onSolved: () => { answered = true; paint(); },
        focusAfter: () => { $('next').hidden = false; return $('next'); },
      });
    }

    canvas.addEventListener('click', e => {
      const box = canvas.getBoundingClientRect(), side = Math.min(stage.w, stage.h) - 24, left = (stage.w - side) / 2;
      const x = (e.clientX - box.left - left) / side * 2 - 1, y = 1 - (e.clientY - box.top - 12) / side * 2;
      if (Math.abs(x) > 1.05 || Math.abs(y) > 1.05) return;
      keys = false; drop(Math.max(-1, Math.min(1, x)), Math.max(-1, Math.min(1, y)));
    });
    canvas.addEventListener('keydown', e => {
      const move = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
      if (move) { const step = e.shiftKey ? 0.2 : 0.05; cross = cross.map((v, i) => Math.max(-1, Math.min(1, v + move[i] * step))); }
      else if (e.key === 'Enter' || e.key === ' ') drop(...cross);
      else if (e.key === 'Backspace') $('undo').click();
      else return;
      e.preventDefault(); keys = true; paint();
    });
    $('undo').addEventListener('click', () => { list.pop(); byGrid = false; assisted = assisted && list.length > 0; idle = false; settle(); });
    $('clear').addEventListener('click', () => { list = []; byGrid = false; assisted = false; idle = false; settle(); });
    $('grid').addEventListener('click', () => { list = gridPoints(RADII[round]); byGrid = true; assisted = true; idle = false; settle(); });
    $('next').addEventListener('click', () => { round++; list = []; byGrid = false; assisted = false; idle = false; settle(); canvas.focus(); });
    paint();
  })();

  (() => {
    const { host, $ } = mount('lab-act2', 'chain-lab');
    host.querySelectorAll('[data-k]').forEach(el => { el.id = `${host.id}-${el.dataset.k}`; });
    host.querySelector('[data-for]').htmlFor = `${host.id}-k`;
    const FILTERS = [
      {
        name: 'two-knob filter', labels: '3,000 labels', m: 3000, eps: 0.25,
        log: k => 2 * Math.log(Math.ceil(2 ** k * Math.SQRT2)),
        code: 'logN = lambda k: 2 * math.log(math.ceil(2 ** k * math.sqrt(2)))',
      },
      {
        name: 'score curve', labels: '5,000,000 clicks', m: 5000000, eps: 0.03,
        log: k => Math.log(2 ** (k + 1) + 1) + (2 ** (k + 1) - 1) * Math.log(3),
        code: 'logN = lambda k: (math.log(2 ** (k + 1) + 1)\n                  + (2 ** (k + 1) - 1) * math.log(3))',
      },
    ];
    const conf = f => Math.sqrt(2 * Math.log(2 / 0.05) / f.m);
    const parts = (f, tool, k) => ({
      round: 2 * 2 ** -k,
      lists: tool === 0
        ? [[k, 2 * (1 + 2 ** -k) * Math.sqrt(2 * f.log(k) / f.m)]]
        : Array.from({ length: k }, (_, i) => [i + 1, 12 / Math.sqrt(f.m) * 2 ** -(i + 1) * Math.sqrt(f.log(i + 1))]),
    });
    const count = v => v < Math.log(1e12) ? int(Math.exp(v)) : `≈10^${int(Math.floor(v / Math.LN10))}`;
    const show = K.hold(host);
    $('code').classList.add('code', 'k-live');
    const bold = v => { const b = document.createElement('b'); b.textContent = v; return b; };
    const code = (log, m, j, body) => $('code').replaceChildren(`${log}\nm, k = `, bold(m), ', ', bold(j), `\n${body}`);
    const BODY = [
      'gap = (2 * (2 ** -k + (1 + 2 ** -k)\n            * math.sqrt(2 * logN(k) / m))\n       + math.sqrt(2 * math.log(40) / m))',
      'gap = (2 * (2 ** -k + 6 / math.sqrt(m) * sum(\n           2 ** -j * math.sqrt(logN(j))\n           for j in range(1, k + 1)))\n       + math.sqrt(2 * math.log(40) / m))',
    ];
    let which = 0, tool = 0, k = 1, signed = [null, null];

    function advice() {
      if (tool === 0) {
        if (k < 7) return 'A finer cover still helps here.';
        if (which === 0) return 'Too fine: now the price of the list grows faster than the rounding shrinks.';
        if (k > 7) return 'Finer now hurts: the price of the list grows faster than the rounding shrinks.';
        return 'This is the best one radius can do for this filter, with these counts. Either way from here it gets worse.';
      }
      if (which === 0) return k < 6 ? 'One more hop still helps. Watch where it levels off.' : 'The chain is leveling off near 0.45, far over the limit.';
      return `The rounding still adds ${(2 * 2 ** -k).toFixed(4)}, and one more hop halves it.`;
    }

    function paint() {
      const f = FILTERS[which], p = parts(f, tool, k);
      const total = p.lists.reduce((s, [, v]) => s + v, p.round + conf(f)), pass = total <= f.eps;
      if (pass && signed[which] === null) signed[which] = tool;
      const shown = ((pass ? Math.round(total * 1e4) : Math.ceil(total * 1e4)) / 1e4).toFixed(4);
      const top = Math.max(2 * f.eps, total * 1.02), pct = v => v / top * 100;
      const make = (cls, v) => { const i = document.createElement('i'); i.className = cls; i.style.width = `${pct(v)}%`; return i; };
      $('f0').setAttribute('aria-pressed', which === 0); $('f1').setAttribute('aria-pressed', which === 1);
      $('t0').setAttribute('aria-pressed', tool === 0); $('t1').setAttribute('aria-pressed', tool === 1);
      $('task').textContent = `The ${f.name}: ${f.labels}, δ = 0.05, gap at most ${f.eps}.`;
      $('k-label').textContent = tool === 0 ? `One cover of radius c/${int(2 ** k)}` : `A chain of ${k} hop${k === 1 ? '' : 's'}, down to radius c/${int(2 ** k)}`;
      $('k').value = k;
      $('bar').replaceChildren(make('s-conf', conf(f)), make('s-round', p.round), ...p.lists.map(([, v]) => make('s-toll', v)));
      $('bar').setAttribute('aria-label', `The gap is ${shown}; the limit is ${f.eps}.`);
      $('mark').style.left = `${pct(f.eps)}%`;
      $('mark').firstElementChild.textContent = `limit ${f.eps}`;
      $('verdict').textContent = `Gap ${shown}, ${pass ? 'within' : 'over'} the limit of ${f.eps}.`;
      $('verdict').classList.toggle('pass', pass);
      $('say').textContent = pass ? `This signs the ${f.name}.` : advice();
      const done = signed.filter(v => v !== null).length;
      $('signed').textContent = done === 2 ? 'Both signed: one cover for the two knobs, a chain for the curve.'
        : done === 1 ? `Signed so far: the ${FILTERS[signed[0] !== null ? 0 : 1].name}. One to go.` : '';
      code(f.code, f.m, k, BODY[tool]);
      $('rows').replaceChildren(...p.lists.map(([j, v]) => {
        const tr = document.createElement('tr');
        [j, `c/${int(2 ** j)}`, count(f.log(j)), v.toFixed(4)].forEach(t => { const td = document.createElement('td'); td.textContent = t; tr.append(td); });
        return tr;
      }));
    }

    [0, 1].forEach(i => {
      $(`f${i}`).addEventListener('click', () => { which = i; tool = 0; k = 1; paint(); });
      $(`t${i}`).addEventListener('click', () => { tool = i; k = 1; paint(); });
    });
    $('k').addEventListener('input', () => { k = Number($('k').value); paint(); });
    $('reset').addEventListener('click', () => { which = 0; tool = 0; k = 1; signed = [null, null]; paint(); });

    K.ask($('ask'), {
      question: 'Take one cover and make its circles finer and finer. What happens to the gap on the certificate?',
      options: [['fall', 'it keeps falling'], ['turn', 'it falls, then rises again'], ['flat', 'it stays put: the class is the same']],
      right: 'turn',
      hints: { fall: 'The rounding keeps falling, yes. What happens to the list?', flat: 'The class is the same, the bound is not: it depends on your radius.' },
      explain: 'The rounding shrinks and the list grows, and somewhere the list wins. What matters is whether you get under the limit before it does.',
      onSolved: () => { show('guess'); paint(); },
      focusAfter: () => { show('guess'); return $('k'); },
    });
    paint();
  })();
})();
