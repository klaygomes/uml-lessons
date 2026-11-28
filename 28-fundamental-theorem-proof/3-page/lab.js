/* Message rooms adapted from the iwrzwr visual archive, State Boxes (Causal Instruments), and fence rails adapted from Schmitt Memory (Control Laws). MIT License, Copyright (c) 2026 Kagan Yaldizkaya. */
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
  const FILINGS = 3, STREAK = 3, CASES = M.cases();
  const LOG_LO = Math.log10(M.SLIDER[0]), LOG_HI = Math.log10(M.SLIDER[1]);
  const toPos = n => Math.round(((Math.log10(clamp(n, M.SLIDER[0], M.SLIDER[1])) - LOG_LO) / (LOG_HI - LOG_LO)) * 1000);
  const fromPos = p => Math.round(10 ** (LOG_LO + (p / 1000) * (LOG_HI - LOG_LO)));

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

  function diamond(s, x, y, r, color, alpha = 1) {
    s.ctx.globalAlpha = alpha; s.ctx.fillStyle = color; s.ctx.beginPath();
    s.ctx.moveTo(x, y - r); s.ctx.lineTo(x + r, y); s.ctx.lineTo(x, y + r); s.ctx.lineTo(x - r, y); s.ctx.closePath(); s.ctx.fill();
    s.ctx.globalAlpha = 1;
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

  function drawFence(s, box, v) {
    const P = { x: box.x + 16, y: box.y + 40, w: box.w - 32, h: box.h - 74 };
    label(s, v.title, box.x + 8, box.y + 12, { color: s.c.soft, font: 'ui' });
    const X = n => P.x + ((Math.log10(clamp(n, M.SLIDER[0], M.SLIDER[1])) - LOG_LO) / (LOG_HI - LOG_LO)) * P.w;
    const levels = v.three ? { top: P.y + 18, mid: P.y + (P.h + 4) / 2, low: P.y + P.h - 22 } : { top: P.y + 18, low: P.y + P.h - 22 };
    const names = v.three ? { top: 'certified', mid: 'not ruled out, not proved', low: 'no learner can' } : { top: 'certified', low: 'not proved' };
    Object.entries(levels).forEach(([k, y]) => {
      s.pen.line([[P.x, y], [P.x + P.w, y]], s.c.soft, 1, [2, 4], 0.7);
    });
    [10, 100, 1000, 10000, 100000, 1000000].forEach(n => {
      s.pen.line([[X(n), P.y + P.h + 2], [X(n), P.y + P.h + 6]], s.c.soft, 1);
      const t = n >= 1000000 ? '1M' : n >= 1000 ? `${n / 1000}k` : String(n);
      label(s, t, X(n), P.y + P.h + 20, { color: s.c.soft, align: n === 10 ? 'left' : n === 1000000 ? 'right' : 'center' });
    });
    if (v.fence) {
      const g = v.grow;
      if (v.solved) s.pen.rect(X(v.fence.ceil), levels.top - 7, Math.max(2, X(v.fence.max) - X(v.fence.ceil)), 14, s.c.okSoft, 1);
      const path = v.three
        ? [[P.x, levels.low], [X(v.fence.floor), levels.low], [X(v.fence.floor), levels.mid], [X(v.fence.ceil), levels.mid], [X(v.fence.ceil), levels.top], [P.x + P.w, levels.top]]
        : [[P.x, levels.low], [X(v.fence.ceil), levels.low], [X(v.fence.ceil), levels.top], [P.x + P.w, levels.top]];
      s.pen.line(prefix(path, g), s.c.ink, 1.5);
      if (g >= 1) {
        if (v.three) label(s, `floor ${v.fence.floorText}`, X(v.fence.floor) + 6, levels.mid + 16, { color: s.c.ink, plate: true });
        label(s, `ceiling ${int(v.fence.ceil)}`, X(v.fence.ceil) - 6, levels.top + 18, { color: s.c.ink, align: 'right', plate: true });
      }
    }
    v.filings.forEach((f, i) => {
      const last = i === v.filings.length - 1, y = levels[f.level], x = X(f.n);
      const t = last ? v.drop : 1, yy = P.y + (y - P.y) * ease(t);
      diamond(s, x, yy, last ? 6 : 4.5, f.ok ? s.c.ok : last ? s.c.accent : s.c.soft, last ? 1 : 0.8);
    });
    const nx = X(v.n);
    s.pen.line([[nx, P.y - 2], [nx, P.y + P.h + 2]], s.c.input, 2.5);
    label(s, `your ${int(v.n)}`, nx, P.y - 6, { color: s.c.input, align: 'center', plate: true });
    Object.entries(levels).forEach(([k, y]) => label(s, names[k], P.x + 2, k === 'low' ? y + 15 : y - 5, { color: s.c.soft, font: 'ui', plate: true }));
  }

  function prefix(path, g) {
    const lens = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i][0], p[1] - path[i][1]));
    let left = clamp(g) * lens.reduce((a, b) => a + b, 0);
    const out = [path[0]];
    for (let i = 0; i < lens.length; i++) {
      if (left >= lens[i]) { out.push(path[i + 1]); left -= lens[i]; continue; }
      const q = lens[i] ? left / lens[i] : 0;
      out.push([path[i][0] + (path[i + 1][0] - path[i][0]) * q, path[i][1] + (path[i + 1][1] - path[i][1]) * q]);
      break;
    }
    return out;
  }

  function mount(host, mode) {
    host.replaceChildren(document.getElementById('floor-lab').content.cloneNode(true));
    const uid = `${host.id}-`, $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    const explore = mode === 'explore', canvas = $('stage');
    const fresh1 = () => ({ d: 10, bias: { 1: 0.1, 10: 0.2 }, m: 30, peek: false, seed: 28, sim: null });
    const st = explore
      ? { predicted: false, pin: null, ...fresh1() }
      : { predicted: false, seq: 0, idx: 0, noisy: CASES[0].shape_noisy, clean: CASES[0].shape_clean, filings: [], done: false, out: false, streak: 0, solved: false, ledger: [] };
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
      if (explore) {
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
        return;
      }
      const c = CASES[st.idx], closed = st.done || st.out, g = anim ? anim.t : 1;
      const half = Math.round(s.h / 2), last = st.filings[st.filings.length - 1];
      const fence = (kind) => closed ? (kind === 'noisy'
        ? { floor: c.floor, floorText: f2(c.floor), ceil: c.noisy, max: c.noisy_max }
        : { ceil: c.clean, max: c.clean_max }) : null;
      drawFence(s, { x: 0, y: 6, w: s.w, h: half - 6 }, {
        title: wide ? `noisy line: d = ${c.d}, ε = ${c.eps}, δ = ${c.delta}` : `noisy line`, three: true, n: st.noisy,
        filings: st.filings.map(f => f.noisy), drop: last && anim && anim.kind === 'file' ? g : 1,
        fence: fence('noisy'), grow: anim ? (anim.kind === 'close' ? g : 0) : 1, solved: st.done,
      });
      drawFence(s, { x: 0, y: half + 6, w: s.w, h: s.h - half - 6 }, {
        title: wide ? `clean line: d = ${c.d}, ε = ${c.eps}, δ = ${c.delta}` : `clean line`, three: false, n: st.clean,
        filings: st.filings.map(f => f.clean), drop: last && anim && anim.kind === 'file' ? g : 1,
        fence: fence('clean'), grow: anim ? (anim.kind === 'close' ? g : 0) : 1, solved: st.done,
      });
    }, { height: w => (explore ? roomsHeight(st.d, w) + (w < 560 ? 250 : 260) : (w < 560 ? 480 : 400)) });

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
      if (m < q) return `About ${per} labels per beam. Below ${q} labels the floor is above one quarter: in the worst world every learner gets more than a quarter of the beams backwards on average, an expected estimation error above ρ/4 = ${f3(bias / 4)}. The majority vote gets ${f3(exact)} of them wrong.${top}`;
      if (m < z) return `About ${per} labels per beam. The floor, ${f3(floor)}, is still positive but under one quarter. The majority vote gets ${f3(exact)} of the beams wrong, and no learner does better on average over the hidden directions.${top}`;
      return `About ${per} labels per beam. Past ${z} labels the floor’s square-root step gives nothing, yet the majority vote still gets ${f3(exact)} of the beams wrong: the floor is a lower bound, not the truth.${top}`;
    }

    function exploreRender() {
      const on = st.predicted, d = st.d, bias = st.bias[d];
      host.querySelectorAll('[data-world]').forEach(b => { b.setAttribute('aria-pressed', String(Number(b.dataset.world) === d)); b.disabled = !on; });
      ['bias', 'm', 'again', 'play', 'pin', 'reset'].forEach(k => { $(k).disabled = !on; });
      $('peek').disabled = !on || d === 1; $('peek').hidden = d === 1; $('peek').setAttribute('aria-pressed', String(st.peek));
      $('bias').value = String(bias); $('bias-out').textContent = f2(bias);
      $('bias-label').firstChild.textContent = d === 1 ? 'Bias ε: ' : 'Bias ρ: ';
      $('m').value = String(st.m); $('m-out').textContent = String(st.m);
      $('key-pin').hidden = !st.pin;
      const curve = curveOf(d, bias), exact = curve[st.m], floor = d === 1 ? M.floorOne(st.m, bias) : M.floorTen(st.m, d, bias), r = roundOf(), lines = [];
      if (!on) lines.push(div(['locked until you predict']));
      else {
        lines.push(div([`${d === 1 ? 'one message, ε' : 'ten messages, ρ'} = ${f2(bias)} · ${plural(st.m, 'label', 'labels')}`]));
        lines.push(div([d === 1 ? 'this round: ' : 'this round: ', ['span', d === 1 ? (r.wrong ? 'the vote guessed wrong' : 'the vote guessed right') : `${r.wrong} of 10 beams wrong`, r.wrong ? 'changed' : ''],
          d === 1 ? ` (the world leaned ${r.b[0] ? 'junk' : 'keep'}${r.coin[0] ? ', and a tie went to a coin' : ''})` : '']));
        lines.push(div([d === 1 ? 'best learner, exact: ' : 'best learner, exact share wrong: ', ['span', f3(exact), 'changed'], ` · proved floor: ${f3(floor)}`]));
        if (st.sim !== null) lines.push(div([`1,000 rounds${st.peek && d > 1 ? ', peeking' : ''}: ${f3(st.sim)} ${d === 1 ? 'of the guesses wrong' : 'of the beams wrong'}`]));
      }
      $('result').replaceChildren(...lines);
      let why = on ? region(d, bias, st.m, exact, floor) : 'Answer the question above to open the lab. Until then nothing moves.';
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

    const words = kind => ({
      'below-floor': 'below the floor', uc: 'not proved', gap: 'not proved', wasteful: 'proved, too many', 'noisy-proof': 'proved, too many', step: 'not proved', ok: 'certified',
    }[kind]);
    const levelOf = (kind, three) => (kind === 'ok' || kind === 'wasteful' || kind === 'noisy-proof') ? 'top' : three ? (kind === 'below-floor' ? 'low' : 'mid') : 'low';

    function noisyText(c, n, kind) {
      return {
        'below-floor': `Noisy line: your ${int(n)} is below the floor of ${f2(c.floor)}. In one of the two worlds every learner misses with probability greater than ${c.delta}; even the best learner, the majority vote, guesses that world wrong ${pc(M.voteFail(n, c.eps))} of the time with ${int(n)} labels.`,
        uc: `Noisy line: your ${int(n)} is about what makes every hypothesis’s training score honest to within ε = ${c.eps}. ERM needs honesty to within ε/2 to promise estimation error ε, so this is not proved.`,
        gap: `Noisy line: your ${int(n)} is above the floor, so no one has ruled it out, but the noisy ceiling does not reach down to it. Not ruled out, not proved.`,
        wasteful: `Noisy line: proved, but more than 2% above the fewest labels the noisy ceiling certifies. Finance will not pay for the extra.`,
        ok: `Noisy line: ${int(n)}, certified by the noisy ceiling, within 2% of the fewest it allows.`,
      }[kind];
    }
    function cleanText(c, n, kind) {
      return {
        gap: `Clean line: your ${int(n)} is below what the clean ceiling certifies. Not proved.`,
        step: `Clean line: your ${int(n)} clears the sufficient condition inside the ε-net proof, but the auditor signs against the clean ceiling theorem as stated, which asks for more.`,
        'noisy-proof': 'Clean line: proved, but this is a noisy-sized budget. Clean labels have their own proof, with a 1/ε rate: file the fewest labels it certifies.',
        wasteful: 'Clean line: proved, but more than 2% above the fewest labels the clean ceiling certifies.',
        ok: `Clean line: ${int(n)}, certified by the ε-net ceiling, within 2% of the fewest it allows.`,
      }[kind];
    }

    function caseText() {
      const c = CASES[st.idx];
      const head = st.idx === 0
        ? `The auditor’s certificate: intervals, d = 2, ε = ${c.eps}, δ = ${c.delta}. The company pays for at most ${int(c.cap)} labels in total.`
        : `Another team’s filter: a class of VC dimension ${c.d}, ε = ${c.eps}, δ = ${c.delta}, at most ${int(c.cap)} labels in total.`;
      return `${head} File each line at the fewest labels its ceiling theorem certifies, rounded up; finance accepts up to 2% more. Three filings per case, and the auditor wants three cases signed in a row.`;
    }

    function fixWhy() {
      if (!st.predicted) return 'Answer the question above to open the controls.';
      const f = st.filings[st.filings.length - 1];
      if (!f) return 'Set both lines, then press File the certificate. The auditor’s verdict and the fences appear only after you file, so work out each line from its theorem first.';
      const c = CASES[st.idx];
      if (f.ok) return `Signed: noisy ${int(f.noisy.n)} and clean ${int(f.clean.n)}, each within 2% of its ceiling.${st.solved ? '' : ` That is ${plural(st.streak, 'case', 'cases')} of ${STREAK} in a row.`}`;
      const parts = [];
      if (f.over) parts.push(`Over budget: ${int(f.noisy.n + f.clean.n)} labels against the ${int(c.cap)} the company pays for. Does each line really need the guarantee you gave it?`);
      if (f.noisy.kind !== 'ok' || !f.over) parts.push(noisyText(c, f.noisy.n, f.noisy.kind));
      if (f.clean.kind !== 'ok' || !f.over) parts.push(cleanText(c, f.clean.n, f.clean.kind));
      parts.push(st.out
        ? `That was filing ${FILINGS} of ${FILINGS}. This case’s fences: floor ${f2(c.floor)}, noisy ceiling ${int(c.noisy)}, clean ceiling ${int(c.clean)}. Press Try a new case; the streak starts again.`
        : `Filing ${st.filings.length} of ${FILINGS}.`);
      return parts.join(' ');
    }

    function fixRender() {
      const on = st.predicted, closed = st.done || st.out, c = CASES[st.idx];
      $('task-text').textContent = caseText();
      $('streak').textContent = `case ${st.seq + 1} · filing ${Math.min(st.filings.length + (closed ? 0 : 1), FILINGS)} of ${FILINGS} · ${st.streak} of ${STREAK} signed in a row`;
      ['noisy', 'clean'].forEach(k => {
        $(`${k}-n`).value = String(st[k]); $(`${k}-r`).value = String(toPos(st[k]));
        $(`${k}-n`).disabled = !on || closed; $(`${k}-r`).disabled = !on || closed;
      });
      const total = st.noisy + st.clean;
      rich($('total'), [`total ${int(total)} of ${int(c.cap)} labels`, ...(total > c.cap ? [['span', ', over budget', 'changed']] : [])]);
      $('file').disabled = !on || closed;
      $('next').hidden = !(st.done && !st.solved);
      $('retry').hidden = !(st.out && !st.done);
      $('another').hidden = !(st.solved && st.done);
      const lines = [], f = st.filings[st.filings.length - 1];
      if (!on) lines.push(div(['locked until you predict']));
      else if (!f) lines.push(div([`noisy ${int(st.noisy)} · clean ${int(st.clean)} · not filed yet`]));
      else {
        lines.push(div(['noisy ', ['span', int(f.noisy.n), f.noisy.kind === 'ok' ? 'k-pass' : 'changed'], `: ${words(f.noisy.kind)}`]));
        lines.push(div(['clean ', ['span', int(f.clean.n), f.clean.kind === 'ok' ? 'k-pass' : 'changed'], `: ${words(f.clean.kind)}`]));
        if (f.over) lines.push(div([['span', `over budget: ${int(f.noisy.n + f.clean.n)} of ${int(c.cap)}`, 'changed']]));
      }
      $('result').replaceChildren(...lines);
      $('why').textContent = fixWhy();
      $('win').hidden = !st.solved;
      if (st.solved && !$('win').dataset.done) {
        $('win').dataset.done = '1';
        const ol = $('win-list');
        ol.replaceChildren();
        st.ledger.slice(0, STREAK).forEach(e => {
          const li = document.createElement('li');
          rich(li, [`d = ${e.d}, ε = ${e.eps}, δ = ${e.delta}: noisy `, ['b', int(e.noisy)], ', clean ', ['b', int(e.clean)], `, nothing below the floor of ${f2(e.floor)}`]);
          ol.append(li);
        });
        const first = st.ledger.find(e => e.idx === 0);
        countUp($('win-now'), CASES[0].shape_noisy, first ? first.noisy : CASES[0].noisy);
        $('win-story').textContent = `The auditor puts down her pen and signs. The interval filter’s certificate no longer quotes the theorem’s shapes with constant 1 (76 and 500): every line now carries a number with a proof behind it, and no line sits at or below a floor that no learner can beat.`;
      }
      canvas.setAttribute('aria-label', `Noisy line at ${int(st.noisy)} labels, clean line at ${int(st.clean)}.${f ? ` Last filing: noisy ${words(f.noisy.kind)}, clean ${words(f.clean.kind)}.` : ''}${closed ? ` Fences: floor ${f2(c.floor)}, noisy ceiling ${int(c.noisy)}, clean ceiling ${int(c.clean)}.` : ''}`);
    }

    function countUp(el, from, to) {
      if (K.reduced.matches) { el.textContent = int(to); return; }
      const t0 = performance.now(), span = 1400;
      const step = t => { const u = Math.min(1, (t - t0) / span); el.textContent = int(from + (to - from) * ease(u)); if (u < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }

    function file() {
      if (!st.predicted || st.done || st.out) return;
      const c = CASES[st.idx], j = M.judge(c, st.noisy, st.clean);
      const f = { over: j.over, ok: j.ok,
        noisy: { n: st.noisy, kind: j.noisy, level: levelOf(j.noisy, true), ok: j.noisy === 'ok' && !j.over, word: words(j.noisy) },
        clean: { n: st.clean, kind: j.clean, level: levelOf(j.clean, false), ok: j.clean === 'ok' && !j.over, word: words(j.clean) } };
      st.filings.push(f);
      if (f.ok) {
        st.done = true; st.streak += 1;
        st.ledger.push({ idx: st.idx, d: c.d, eps: c.eps, delta: c.delta, noisy: st.noisy, clean: st.clean, floor: c.floor });
        if (st.streak >= STREAK && !st.solved) { st.solved = true; document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' })); }
      } else if (st.filings.length >= FILINGS) { st.out = true; st.streak = 0; st.ledger = []; }
      render();
      const closeNow = st.done || st.out;
      animate(0.7, 'file', closeNow ? () => { render(); animate(1.0, 'close'); } : null);
      (st.solved && st.done ? $('another') : st.done ? $('next') : st.out ? $('retry') : $('file')).focus();
    }

    function goCase() {
      anim = null;
      st.seq += 1;
      const idx = 1 + ((st.seq - 1) % (CASES.length - 1));
      Object.assign(st, { idx, filings: [], done: false, out: false, noisy: CASES[idx].shape_noisy, clean: CASES[idx].shape_clean });
      render();
      $('noisy-n').focus();
    }

    function render() { if (explore) exploreRender(); else fixRender(); stage.resize(); }

    if (explore) {
      ['task', 'fix-controls', 'another', 'retry', 'next', 'win', 'key-fix'].forEach(k => { $(k).hidden = true; });
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      const ten = curveOf(10, 0.2)[30];
      K.ask(q, {
        question: 'Predict first. Ten messages with bias ρ = 0.2, and 30 labels landing on them at random, about three per message. Even for the best learner, about what share of the ten beams will tip the wrong way, on average?',
        options: [['0', 'About 0%'], ['10', 'About 10%'], ['35', 'About 35%'], ['50', 'About 50%']],
        right: '35',
        hints: {
          0: 'Your 0% says every beam gets it right. A beam with three labels, each pointing the right way only 60% of the time: how often does its vote come out on the right side?',
          10: 'Your 10% treats three labels as plenty. With 60 to 40 odds per label, a beam with three labels can easily get two of them pointing the wrong way, and some beams get no labels at all.',
          50: 'Your 50% is what a coin would do. Each label leans 60 to 40 toward the truth, and most beams get a few of them: does that buy nothing at all?',
        },
        explain: `The exact expected share is ${f3(ten)}, more than a third: about three labels per beam that each lean only 60 to 40 leave many beams backwards, and a beam with no labels or a tie is a coin flip. Watch the labels drop below, then move the labels and the bias, and try the single message of the two-world game.`,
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
    } else {
      ['explore-controls', 'pin', 'jump', 'reset', 'key-explore'].forEach(k => { $(k).hidden = true; });
      ['task', 'fix-controls', 'key-fix'].forEach(k => { $(k).hidden = false; });
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      const c0 = CASES[0], tight = M.floorConf(0.1, 0.01), ceil99 = Math.ceil(M.mNoisy(0.1, 0.01, 2));
      K.ask(q, {
        question: 'One prediction before you file. The shared-mailbox team asks for confidence 0.99 (δ = 0.01) instead of 0.95, still at ε = 0.1. Below how many labels does the floor say that no learner can deliver it?',
        options: [['81', 'About 81, the same as now'], ['161', 'About 161'], ['400', 'About 400'], ['8000', 'About 8,000']],
        right: '161',
        hints: {
          81: 'Your 81 is the floor at δ = 0.05. The floor’s numerator is log(1/(4δ)), and δ is changing.',
          400: 'Your 400 makes the floor grow like 1/δ: five times smaller δ, five times the labels. Which function of δ sits in the floor’s numerator?',
          8000: 'Your 8,000 would need a smaller ε, since only the 2ε² in the denominator can multiply the floor that much. Here ε stays at 0.1 and only δ moves.',
        },
        explain: `log(1/(4 · 0.01))/(2 · 0.1²) = log 25/0.02 = ${f2(tight)}: with 160 labels or fewer, every learner misses with probability greater than 0.01 in one of the two worlds. Since log 25 = 2 log 5, going from 95% to 99% confidence exactly doubles the floor of ${f2(c0.floor)}. The noisy ceiling barely moves (${int(ceil99)} instead of ${int(c0.noisy)}): confidence is cheap, accuracy is not. Now file the auditor’s certificate at δ = 0.05.`,
        onSolved: () => { st.predicted = true; render(); },
        focusAfter: () => $('noisy-n'),
      });
      ['noisy', 'clean'].forEach(k => {
        $(`${k}-r`).addEventListener('input', () => { if (st.done || st.out) return; st[k] = fromPos(Number($(`${k}-r`).value)); render(); });
        $(`${k}-n`).addEventListener('change', () => {
          if (st.done || st.out) return;
          const v = Math.round(Number($(`${k}-n`).value));
          st[k] = Number.isFinite(v) ? clamp(v, M.SLIDER[0], M.SLIDER[1]) : st[k];
          render();
        });
      });
      $('file').addEventListener('click', file);
      $('next').addEventListener('click', goCase);
      $('retry').addEventListener('click', goCase);
      $('another').addEventListener('click', goCase);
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
