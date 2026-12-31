/* Message rooms adapted from the iwrzwr visual archive, State Boxes (Causal Instruments). MIT License, Copyright (c) 2026 Kagan Yaldizkaya. */
(() => {
  const K = window.Kit, M = window.FloorModel;
  const root = document.documentElement;
  const size = k => parseFloat(getComputedStyle(root).getPropertyValue(k));
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ease = u => 1 - (1 - u) ** 3;
  const f2 = v => K.fmt(v, 2), f3 = v => K.fmt(v, 3);
  const int = v => Math.round(v).toLocaleString('en-US');
  const pc = v => `${(v * 100).toFixed(1)}%`;
  const trim = v => String(Math.round(v * 100) / 100);
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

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

  function square(s, x, y, w, color, width = 1, alpha = 1) {
    s.ctx.globalAlpha = alpha;
    s.pen.line([[x, y], [x + w, y], [x + w, y + w], [x, y + w], [x, y]], color, width);
    s.ctx.globalAlpha = 1;
  }

  function marker(s, x, y, color, n = 4, alpha = 1) { s.pen.rect(x - n / 2, y - n / 2, n, n, color, alpha); }

  function triangle(s, x, y, color) {
    s.ctx.fillStyle = color; s.ctx.beginPath(); s.ctx.moveTo(x, y - 5); s.ctx.lineTo(x + 5, y + 4); s.ctx.lineTo(x - 5, y + 4); s.ctx.closePath(); s.ctx.fill();
  }

  function room(s, x, y, w, v) {
    const { junk, keep, active, reveal, dir, guess, coin, latest, drop } = v;
    const wrong = reveal && guess !== dir;
    square(s, x, y, w, wrong ? s.c.accent : active ? s.c.ink : s.c.soft, wrong ? 2 : active ? 1.5 : 1, wrong || active ? 1 : 0.55);
    const cx = x + w / 2, cy = y + w * 0.58, arm = w * 0.36;
    s.pen.line([[cx - 3, cy + 6], [cx + 3, cy + 6]], s.c.soft, 1, [], 0.6);
    s.pen.line([[cx, cy], [cx, cy + 6]], s.c.soft, 1, [], 0.6);
    const diff = junk - keep, tilt = (clamp(diff, -4, 4) / 4) * 0.42;
    const lx = cx - arm * Math.cos(tilt), ly = cy + arm * Math.sin(tilt), rx = cx + arm * Math.cos(tilt), ry = cy - arm * Math.sin(tilt);
    s.pen.line([[lx, ly], [rx, ry]], s.c.ink, 2.5);
    const pile = (n, px, py) => { for (let k = 0; k < Math.min(n, 6); k++) marker(s, px, py - 5 - k * 5, s.c.ink, 4, 0.85); };
    pile(junk, lx + 4, ly); pile(keep, rx - 4, ry);
    if (drop) {
      const tx = drop.y ? lx + 4 : rx - 4, ty = (drop.y ? ly : ry) - 5 - Math.min(drop.y ? junk : keep, 6) * 5;
      const p = ease(drop.t), py = y + 4 + (ty - y - 4) * p;
      s.pen.line([[tx, y + 4], [tx, py]], s.c.ink, 1, [1, 3], 0.4);
      marker(s, tx, py, s.c.ink, 5);
    } else if (latest !== null && latest !== undefined && active) {
      const tx = latest ? lx + 4 : rx - 4;
      s.pen.line([[tx, y + 3], [tx, y + 7]], s.c.ink, 1.5);
    }
    if (coin && reveal) s.pen.ring(x + 8, y + 8, 3.5, s.c.ink, 1.5);
    if (reveal) triangle(s, dir ? x + w * 0.2 : x + w * 0.8, y + w + 10, s.c.ink);
    return wrong;
  }

  const ROW_EXTRA = 50;
  function roomGrid(d, w) {
    const wide = w >= 560, perRow = d === 1 ? 1 : wide ? 10 : 5, gap = d === 1 ? 0 : wide ? 10 : 12;
    const cell = d === 1 ? 140 : Math.min(64, (w - 16 - gap * (perRow - 1)) / perRow);
    return { perRow, gap, cell, rows: Math.ceil(d / perRow) };
  }
  function roomsHeight(d, w) { const g = roomGrid(d, w); return 26 + g.rows * (g.cell + ROW_EXTRA); }
  function drawRooms(s, box, v) {
    const d = v.d;
    const { perRow, gap, cell } = roomGrid(d, box.w);
    const left = box.x + (box.w - (cell * perRow + gap * (perRow - 1))) / 2;
    label(s, v.title, box.x + 8, box.y + 12, { color: s.c.soft, font: 'ui' });
    if (v.tally) label(s, v.tally, box.x + box.w - 8, box.y + 12, { color: v.tallyBad ? s.c.accentInk : s.c.soft, align: 'right' });
    const r = v.round, shown = v.shown;
    const junk = new Array(d).fill(0), keep = new Array(d).fill(0);
    r.drops.slice(0, shown).forEach(([i, y]) => { if (y) junk[i] += 1; else keep[i] += 1; });
    const last = shown > 0 ? r.drops[shown - 1] : null;
    for (let i = 0; i < d; i++) {
      const row = Math.floor(i / perRow), col = i % perRow;
      const x = left + col * (cell + gap), y = box.y + 26 + row * (cell + ROW_EXTRA);
      const dropping = v.drop && v.drop.i === i ? v.drop : null;
      const wrong = room(s, x, y, cell, {
        junk: junk[i] - (dropping && dropping.y ? 1 : 0), keep: keep[i] - (dropping && !dropping.y ? 1 : 0),
        active: last && last[0] === i, reveal: v.reveal, dir: r.b[i], guess: r.guess[i], coin: r.coin[i],
        latest: last && last[0] === i ? last[1] : null, drop: dropping,
      });
      const counts = d === 1 ? `junk ${junk[i]} · keep ${keep[i]}` : `${junk[i]}:${keep[i]}`;
      label(s, counts, x + cell / 2, y + cell + 28, { color: s.c.ink, align: 'center' });
      if (wrong) label(s, 'wrong', x + cell / 2, y + cell + 42, { color: s.c.accentInk, align: 'center' });
    }
  }

  function drawCurves(s, box, v) {
    const P = { x: box.x + 44, y: box.y + 30, w: box.w - 60, h: box.h - 60 };
    label(s, v.title, box.x + 8, box.y + 12, { color: s.c.soft, font: 'ui' });
    const X = m => P.x + (m / M.MAX_M) * P.w, Y = p => P.y + P.h - (clamp(p, 0, 0.5) / 0.5) * P.h;
    s.pen.line([[P.x, P.y + P.h], [P.x + P.w, P.y + P.h]], s.c.soft, 1);
    s.pen.line([[P.x, P.y], [P.x, P.y + P.h]], s.c.soft, 1);
    [0, 0.25, 0.5].forEach(p => label(s, f2(p), P.x - 6, Y(p) + 4, { color: s.c.soft, align: 'right' }));
    [0, 100, 200, 300, 400].forEach(m => {
      s.pen.line([[X(m), P.y + P.h], [X(m), P.y + P.h + 4]], s.c.soft, 1);
      label(s, m === 0 && P.w > 400 ? '0 labels' : String(m), X(m), P.y + P.h + 18, { color: s.c.soft, align: m === 0 ? 'left' : m === 400 ? 'right' : 'center' });
    });
    s.pen.line([[P.x, Y(v.ref)], [P.x + P.w, Y(v.ref)]], s.c.soft, 1, [1.5, 3]);
    label(s, v.refText, P.x + P.w - 4, Y(v.ref) - 5, { color: s.c.soft, align: 'right', plate: true });
    const pts = arr => arr.map((p, m) => [X(m), Y(p)]);
    if (v.pin) s.pen.line(pts(v.pin.curve), s.c.input, 2, [6, 4]);
    s.pen.line(pts(v.floor), s.c.soft, 1.5, [5, 4]);
    s.pen.line(pts(v.curve), s.c.ink, 2);
    if (v.pin) { const px = X(v.pin.m); s.pen.line([[px, P.y], [px, P.y + P.h]], s.c.input, 1.5, [4, 4]); }
    const x = X(v.m), y = Y(v.curve[v.m]);
    s.pen.line([[x, P.y], [x, P.y + P.h]], s.c.input, 2);
    s.pen.dot(x, y, 4, s.c.ink);
    const right = v.m > 280;
    label(s, `best ${f3(v.curve[v.m])}`, x + (right ? -8 : 8), y - 8, { color: s.c.ink, align: right ? 'right' : 'left', plate: true });
    label(s, `floor ${f3(v.floor[v.m])}`, x + (right ? -8 : 8), Y(v.floor[v.m]) + 16, { color: s.c.soft, align: right ? 'right' : 'left', plate: true });
    if (v.sim !== null) {
      s.pen.ring(x, Y(v.sim), 6, s.c.ink, 1.5);
      label(s, `1,000 rounds ${f3(v.sim)}`, x + (right ? -12 : 12), Y(v.sim) - 22, { color: s.c.ink, align: right ? 'right' : 'left', plate: true });
    }
  }

  function mount(host) {
    host.replaceChildren(document.getElementById('floor-lab').content.cloneNode(true));
    const uid = `${host.id}-`, $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    const canvas = $('stage');
    const hidden = ['explore-controls', 'stage', 'key-explore', 'out', 'foot', 'jump'];
    const show = on => hidden.forEach(k => { $(k).hidden = !on; });
    const fresh1 = () => ({ d: 10, bias: { 1: 0.1, 10: 0.2 }, m: 30, peek: false, seed: 28, sim: null });
    const st = { predicted: false, pin: null, ...fresh1() };
    let anim = null;
    const curves = new Map();
    const curveOf = (d, bias) => {
      const key = `${d}:${bias}`;
      if (!curves.has(key)) curves.set(key, d === 1 ? M.curveOne(bias) : M.curveTen(d, bias));
      return curves.get(key);
    };
    const floorOf = (d, bias) => Array.from({ length: M.MAX_M + 1 }, (_, m) => (d === 1 ? M.floorOne(m, bias) : M.floorTen(m, d, bias)));
    const roundOf = () => M.round1(M.mulberry(st.seed * 7919 + st.d), st.d, st.bias[st.d], st.m, st.peek);

    const stage = K.stage(canvas, s => {
      const wide = s.w >= 560;
      const d = st.d, bias = st.bias[d], r = roundOf();
      const shown = anim ? Math.min(r.drops.length, Math.floor(anim.t * r.drops.length)) : r.drops.length;
      const frac = anim ? anim.t * r.drops.length - shown : 0;
      const drop = anim && shown < r.drops.length ? { i: r.drops[shown][0], y: r.drops[shown][1], t: frac } : null;
      const reveal = st.predicted && !anim;
      const roomsH = roomsHeight(d, s.w);
      const top = { x: 0, y: 6, w: s.w, h: roomsH }, bottom = { x: 0, y: roomsH + 12, w: s.w, h: s.h - roomsH - 12 };
      const tally = reveal ? (d === 1 ? (r.wrong ? 'the vote guessed wrong' : 'the vote guessed right') : `${r.wrong} of 10 wrong`) : `${Math.min(r.drops.length, shown + (drop ? 1 : 0))} of ${st.m} labels`;
      drawRooms(s, top, {
        d, round: r, shown: shown + (drop ? 1 : 0), drop, reveal,
        title: d === 1 ? (wide ? `one message, bias ε = ${f2(bias)}` : `one message, ε = ${f2(bias)}`) : (wide ? `ten messages, bias ρ = ${f2(bias)}` : `ten messages, ρ = ${f2(bias)}`),
        tally, tallyBad: reveal && r.wrong > 0,
      });
      drawCurves(s, bottom, {
        title: d === 1 ? (wide ? 'chance the best learner guesses the world wrong, by labels' : 'chance of a wrong guess, by labels') : (wide ? 'expected share of beams wrong, by labels' : 'share of beams wrong, by labels'),
        curve: curveOf(d, bias), floor: floorOf(d, bias), m: st.m, sim: st.sim,
        ref: d === 1 ? 0.05 : 0.25, refText: d === 1 ? '0.05' : 'one quarter',
        pin: st.pin && st.pin.d === d ? st.pin : null,
      });
    }, { height: w => roomsHeight(st.d, w) + (w < 560 ? 250 : 260) });

    const loop = K.loop(host, dt => {
      if (!anim) { loop.stop(); return; }
      anim.t = Math.min(1, anim.t + dt / anim.seconds);
      if (anim.t >= 1) {
        const then = anim.then; anim = null; loop.stop();
        if (then) { then(); return; }
        render(); return;
      }
      stage.redraw();
    });
    function animate(seconds, kind = 'drop', then = null) {
      if (K.reduced.matches) { anim = null; if (then) then(); return; }
      anim = { t: 0, seconds, kind, then };
      loop.start();
    }

    function region(d, bias, m, exact, floor) {
      if (m === 0) return d === 1
        ? 'No labels at all: the learner can only flip a coin, so it guesses the world wrong half the time.'
        : `No labels at all: every beam is a coin flip, so on average half of them are wrong and the estimation error is ρ/2 = ${f3(bias / 2)}.`;
      const top = m === M.MAX_M ? ' This is the top of the slider.' : '';
      if (d === 1) {
        if (floor > 0.05) return `The proved floor here is ${f3(floor)}, above 0.05: whatever rule a learner uses, in one of the two worlds it guesses wrong more than 5% of the time. The best learner, the majority vote, guesses wrong ${f3(exact)} of the time.${top}`;
        if (exact > 0.05) return `The proved floor has dropped to ${f3(floor)}, under 0.05, so the proof no longer forbids 5%. Yet the best learner still guesses wrong ${f3(exact)} of the time: between the floor and the truth, the proof gives a lot away.${top}`;
        return `The best learner now guesses wrong only ${f3(exact)} of the time, at most 5%, and the floor, ${f3(floor)}, says nothing against it.${top}`;
      }
      const per = (m / d).toFixed(1), q = trim(M.quarterAt(d, bias)), z = trim(M.zeroAt(d, bias));
      if (m < q) return `About ${per} labels per beam. Below ${q} labels the floor is above one quarter: whatever the learner, there is a world where it gets more than a quarter of the beams backwards on average. The majority vote gets ${f3(exact)} of them wrong.${top}`;
      if (m < z) return `About ${per} labels per beam. The floor, ${f3(floor)}, is still positive but no more than one quarter. The majority vote gets ${f3(exact)} of the beams wrong, and no learner does better on average over the hidden directions.${top}`;
      return `About ${per} labels per beam. Past ${z} labels this proof has nothing left to say, yet the majority vote still gets ${f3(exact)} of the beams wrong: the floor is a lower bound, not the truth.${top}`;
    }

    function exploreRender() {
      const on = st.predicted, d = st.d, bias = st.bias[d];
      show(on);
      host.querySelectorAll('[data-world]').forEach(b => { b.setAttribute('aria-pressed', String(Number(b.dataset.world) === d)); b.disabled = !on; });
      ['bias', 'm', 'again', 'play', 'pin', 'reset'].forEach(k => { $(k).disabled = !on; });
      $('peek').disabled = !on || d === 1; $('peek').hidden = d === 1; $('peek').setAttribute('aria-pressed', String(st.peek));
      $('bias').value = String(bias); $('bias-out').textContent = f2(bias);
      $('bias-label').firstChild.textContent = d === 1 ? 'Bias ε: ' : 'Bias ρ: ';
      $('m').value = String(st.m); $('m-out').textContent = String(st.m);
      $('key-pin').hidden = !st.pin;
      const curve = curveOf(d, bias), exact = curve[st.m], floor = d === 1 ? M.floorOne(st.m, bias) : M.floorTen(st.m, d, bias), r = roundOf(), lines = [];
      if (on) {
        lines.push(div([`${d === 1 ? 'one message, ε' : 'ten messages, ρ'} = ${f2(bias)} · ${plural(st.m, 'label', 'labels')}`]));
        lines.push(div([d === 1 ? 'this round: ' : 'this round: ', ['span', d === 1 ? (r.wrong ? 'the vote guessed wrong' : 'the vote guessed right') : `${r.wrong} of 10 beams wrong`, r.wrong ? 'changed' : ''],
          d === 1 ? ` (the world leaned ${r.b[0] ? 'junk' : 'keep'}${r.coin[0] ? ', and a tie went to a coin' : ''})` : '']));
        lines.push(div([d === 1 ? 'best learner, exact: ' : 'best learner, exact share wrong: ', ['span', f3(exact), 'changed'], ` · proved floor: ${f3(floor)}`]));
        if (st.sim !== null) lines.push(div([`1,000 rounds${st.peek && d > 1 ? ', peeking' : ''}: ${f3(st.sim)} ${d === 1 ? 'of the guesses wrong' : 'of the beams wrong'}`]));
      }
      $('result').replaceChildren(...lines);
      let why = on ? region(d, bias, st.m, exact, floor) : '';
      if (on && st.peek && d > 1) why += ' Peeking is on: a tied or empty beam now copies the majority of all the labels instead of flipping a coin. The exact number does not move, because under random directions the other beams’ labels say nothing about this one.';
      $('why').textContent = why;
      $('compare').hidden = !st.pin;
      if (st.pin) {
        const dd = exact - st.pin.value;
        $('compare').textContent = st.pin.d !== d
          ? `Pinned: ${st.pin.name}. Switch back to that world to compare.`
          : `Pinned: ${st.pin.name}, best learner ${f3(st.pin.value)}. Now: ${f3(exact)}${Math.abs(dd) < 0.0005 ? ', the same as the pin.' : `, ${f3(Math.abs(dd))} ${dd > 0 ? 'more' : 'less'} than the pin.`}`;
      }
      canvas.setAttribute('aria-label', on
        ? `${d === 1 ? 'One message' : 'Ten messages'}, bias ${f2(bias)}, ${st.m} labels. This round: ${r.wrong} wrong. Best learner ${f3(exact)}, floor ${f3(floor)}.`
        : 'The beams lab, waiting for your prediction.');
    }

    function render() { exploreRender(); stage.resize(); }

      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      const ten = curveOf(10, 0.2)[30];
      K.ask(q, {
        question: 'Predict first. Ten messages with bias ρ = 0.2, and 30 labels landing on them at random, about three per message. Even for the best learner, about what share of the ten hidden coins will it call wrong, on average?',
        options: [['0', 'About 0%'], ['10', 'About 10%'], ['35', 'About 35%'], ['50', 'About 50%']],
        right: '35',
        hints: {
          0: 'Your 0% says every coin gets called right. A coin with three labels, each pointing the right way only 60% of the time: how often does the majority of them point the right way?',
          10: 'Your 10% treats three labels as plenty. With 60 to 40 odds per label, a coin with three labels can easily get two of them pointing the wrong way, and some coins get no labels at all.',
          50: 'Your 50% is what a coin would do. Each label leans 60 to 40 toward the truth, and most coins get a few of them: does that buy nothing at all?',
        },
        explain: `The exact expected share is ${f3(ten)}, more than a third: about three labels per coin, each leaning only 60 to 40, leave many coins called backwards, and no labels or a tie is pure luck. Below, each message is drawn as a balance beam. Watch the labels drop, then move the labels and the bias, and try the single message of the two-world game.`,
        onSolved: () => {
          st.predicted = true; render(); animate(1.6);
          document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act1' }));
        },
        focusAfter: () => host.querySelector('[data-world]'),
      });
      [[1, 'One message (d = 1)'], [10, 'Ten messages (d = 10)']].forEach(([v, t]) => {
        const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.dataset.world = String(v);
        b.addEventListener('click', () => { if (st.d === v) return; st.d = v; st.sim = null; st.peek = false; render(); animate(1.4); });
        $('worlds').append(b);
      });
      $('bias').addEventListener('input', () => { anim = null; st.bias[st.d] = Math.round(Number($('bias').value) * 100) / 100; st.sim = null; render(); });
      $('m').addEventListener('input', () => { anim = null; st.m = Number($('m').value); st.sim = null; render(); });
      $('again').addEventListener('click', () => { st.seed += 1; render(); animate(Math.min(2.2, 0.6 + st.m / 40)); });
      $('play').addEventListener('click', () => { st.sim = M.play(st.seed * 31 + 1000, st.d, st.bias[st.d], st.m, st.peek && st.d > 1); render(); });
      $('peek').addEventListener('click', () => { st.peek = !st.peek; st.sim = null; render(); });
      $('pin').addEventListener('click', () => {
        const d = st.d, bias = st.bias[d];
        st.pin = { d, m: st.m, curve: curveOf(d, bias).slice(), value: curveOf(d, bias)[st.m], name: `${d === 1 ? 'one message, ε' : 'ten messages, ρ'} = ${f2(bias)}, ${plural(st.m, 'label', 'labels')}` };
        render();
      });
      $('reset').addEventListener('click', () => { Object.assign(st, fresh1(), { pin: null, seed: st.seed + 1 }); render(); animate(1.6); $('reset').focus(); });
    render();
    return { host };
  }

  (function detective() {
    const host = document.getElementById('detective');
    const $ = k => host.querySelector(`[data-d="${k}"]`);
    const BEST = { 10: 1 - M.voteFail(10, 0.1), 100: 1 - M.voteFail(100, 0.1), 1000: 1 - M.voteFail(1000, 0.1) };
    const score = { 10: [0, 0], 100: [0, 0], 1000: [0, 0] }, vote = { 10: 0, 100: 0, 1000: 0 };
    let n = 10, serial = 0, world, flips, said;
    function deal() {
      serial += 1; said = null;
      world = Math.random() < 0.5 ? 1 : 0;
      flips = Array.from({ length: n }, () => (Math.random() < (world ? 0.55 : 0.45) ? 1 : 0));
      render();
    }
    function render() {
      const j = flips.reduce((a, v) => a + v, 0), k = n - j, done = said !== null;
      $('case').textContent = `Case ${serial}: ${int(n)} labels on one message. ${int(j)} say junk, ${int(k)} say keep. Which way does it lean?`;
      $('junk').style.width = `${(100 * j) / n}%`;
      $('seq').textContent = n === 10 ? flips.map(v => (v ? 'J' : 'K')).join(' ') : `The bar is the share of junk labels. The dashed line is one half.`;
      $('say1').disabled = done; $('say0').disabled = done;
      $('after').hidden = serial === 1 && !done;
      host.querySelectorAll('[data-n]').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.n) === n)));
      if (!done) { $('verdict').textContent = ''; return; }
      const name = world ? 'junk' : 'keep', right = said === world;
      const lead = j === k ? 'The labels were tied, so this one was pure luck.'
        : (j > k ? 1 : 0) === world ? 'Most labels pointed the true way.' : 'Most labels pointed the wrong way this time.';
      const [ok, all] = score[n];
      $('verdict').textContent = `It leaned ${name}: you were ${right ? 'right' : 'wrong'}. ${lead} Your record at ${int(n)} labels: ${ok} right out of ${all}. Just following the majority on the same cases: ${vote[n]} (a tie counts half). Over a few cases you can beat that by luck. In the long run the best possible detective is right ${pc(BEST[n])} of the time with ${int(n)} labels.`;
    }
    function say(v) {
      if (said !== null) return;
      said = v; score[n][0] += v === world ? 1 : 0; score[n][1] += 1;
      const j = flips.reduce((a, b) => a + b, 0);
      vote[n] += 2 * j === n ? 0.5 : (2 * j > n ? 1 : 0) === world ? 1 : 0;
      render(); $('next').focus();
    }
    $('say1').addEventListener('click', () => say(1));
    $('say0').addEventListener('click', () => say(0));
    $('next').addEventListener('click', () => { deal(); $('say1').focus(); });
    host.querySelectorAll('[data-n]').forEach(b => b.addEventListener('click', () => { n = Number(b.dataset.n); deal(); }));
    deal();
  })();

  mount(document.getElementById('lab'));

  function stamps(host) {
    host.replaceChildren(document.getElementById('stamp-lab').content.cloneNode(true));
    const $ = k => host.querySelector(`[data-s="${k}"]`);
    const NAMES = { sign: 'Sign', reject: 'Reject', open: 'Can’t tell' };
    let file = 0, at = 0, score = 0, said = null;
    const fileNow = () => M.FILES[file % M.FILES.length];

    function why([line, n, delta], f, x) {
      const eps = f.eps, dl = delta === undefined ? f.delta : delta, verdict = M.judge(f, [line, n, delta]);
      if (verdict === 'sign') return `${int(n)} is at least the ${int(line === 'clean' ? x.clean : x.noisy)} that the ${line} theorem asks for, so ERM’s filter is covered.`;
      if (verdict === 'reject' && delta !== undefined) return `At δ = ${dl} the floor formula gives ${f2(M.floorConf(eps, dl))}, above ${int(n)}. The file’s header says δ = ${f.delta}, but this card asks for δ = ${dl}: more confidence raised the floor.`;
      if (verdict === 'reject' && n < x.floor) return `${int(n)} is below the floor of ${f2(x.floor)}. Whatever the learner, one of two worlds makes it miss more than ${dl} of the time.`;
      if (verdict === 'reject') return `The floor formula stops at ${f2(x.floor)}, but the argument behind it goes further. At ${int(n)} labels even the majority vote is wrong ${pc(M.voteFail(n, eps))} of the time, over the ${dl * 100}% allowed, and no learner beats it on those two worlds. Set them a hair further apart and each wrong name is a miss.`;
      if (line === 'clean') return `The clean theorem asks for ${int(x.clean)}. Our only floor for clean mail (problem 1) is a handful of labels. Neither theorem decides ${int(n)}.`;
      if (n >= x.clean) return `${int(x.clean)} belongs to the clean theorem, and this mail is noisy. The noisy theorem asks for ${int(x.noisy)}, and the two-world argument stops below ${int(x.two)} labels. Neither decides ${int(n)}.`;
      return `${int(n)} is above the floor of ${f2(x.floor)} and beyond the reach of the two-world argument, which stops below ${int(x.two)}. It is far below the ${int(x.noisy)} the noisy theorem asks. Not ruled out here, not proved here.`;
    }

    function render() {
      const f = fileNow(), x = M.fences(f), over = at >= f.cards.length;
      const card = over ? null : f.cards[at], done = said !== null;
      $('head').textContent = `${file % 2 ? 'Another team’s file' : 'The interval filter’s file'}, try ${file + 1}: d = ${f.d}, ε = ${f.eps}, δ = ${f.delta}. The formulas on this page give a noisy floor of ${f2(x.floor)}, a noisy theorem at ${int(x.noisy)} and a clean theorem at ${int(x.clean)} labels.`;
      $('card').hidden = over;
      if (card) {
        const [line, n, delta] = card, dl = delta === undefined ? f.delta : delta;
        const hint = line === 'noisy' && delta === undefined && n < x.two && n >= x.floor ? ` With one message, the best detective is still wrong ${pc(M.voteFail(n, f.eps))} of the time with ${int(n)} labels.` : '';
        $('card').textContent = `Claim ${at + 1} of ${f.cards.length}: “${int(n)} labels are enough for the ${line} line${delta === undefined ? '' : `, even at δ = ${dl}`}.”${hint}`;
      }
      host.querySelectorAll('[data-say]').forEach(b => { b.disabled = done; b.hidden = over; b.setAttribute('aria-pressed', String(said === b.dataset.say)); });
      let text = '';
      if (done && !over) {
        const right = M.judge(f, card);
        text = `${said === right ? 'Yes' : 'Not that stamp'}: ${NAMES[right]}. ${why(card, f, x)}`;
      }
      const won = over && score === f.cards.length;
      if (over) text = won
        ? `All ${score} stamps right, and the auditor signs. The certificate she accepts: clean line ${int(x.clean)} labels, noisy line ${int(x.noisy)}, both for the filter ERM returns. Sharper: the inequalities inside the proofs already vouch for ${int(x.netProved)} and ${int(x.gapProved)}, so ask before you pay the theorem’s price.${file % M.FILES.length === 0 ? ' On the clean line, lesson 6a’s direct proof for the tightest interval asks only 74.' : ''}`
        : `${score} of ${f.cards.length} stamps right. She signs only a file with every stamp right. The next file has other numbers.`;
      $('verdict').textContent = text;
      $('next').hidden = !done || over;
      $('again').hidden = !over;
      $('again').textContent = won ? 'Try another file' : 'Take the next file';
      $('score').textContent = `${score} right so far`;
      if (won) document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' }));
    }

    host.querySelectorAll('[data-say]').forEach(b => b.addEventListener('click', () => {
      if (said !== null) return;
      said = b.dataset.say;
      if (said === M.judge(fileNow(), fileNow().cards[at])) score += 1;
      render(); $('next').focus();
    }));
    $('next').addEventListener('click', () => {
      at += 1; said = null; render();
      (at < fileNow().cards.length ? host.querySelector('[data-say]') : $('again')).focus();
    });
    $('again').addEventListener('click', () => { file += 1; at = 0; score = 0; said = null; render(); host.querySelector('[data-say]').focus(); });
    render();
  }

  document.getElementById('start-act2').addEventListener('click', () => {
    const m = document.getElementById('act2-mount'), host = document.createElement('div');
    host.className = 'lab'; host.id = 'lab2';
    m.replaceWith(host);
    stamps(host);
    host.querySelector('[data-say]').focus();
  });
})();
