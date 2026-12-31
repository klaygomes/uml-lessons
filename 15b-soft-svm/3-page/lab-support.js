(() => {
  const K = window.Kit, host = document.getElementById('lab-street');
  if (!host) return;
  const $ = k => host.querySelector(`[data-k="${k}"]`);
  const M = [[5, 2, 1], [3, 0, 1], [4, 1, 1], [4, 0, 1], [0, 0, -1], [0, 1, -1], [1, 2, -1], [1, 3, -1]];
  const N = 'ABCDEFGH'.split('');
  const det = a => a[0][0] * (a[1][1] * a[2][2] - a[1][2] * a[2][1]) - a[0][1] * (a[1][0] * a[2][2] - a[1][2] * a[2][0]) + a[0][2] * (a[1][0] * a[2][1] - a[1][1] * a[2][0]);

  function widest(on) {
    const P = on.map(i => M[i]);
    if (!P.some(p => p[2] > 0) || !P.some(p => p[2] < 0)) return null;
    let best = null;
    const test = (w1, w2, b) => {
      const n = w1 * w1 + w2 * w2;
      if ((!best || n < best.n - 1e-12) && P.every(([a, c, y]) => y * (w1 * a + w2 * c + b) >= 1 - 1e-9)) best = { w1, w2, b, n };
    };
    P.forEach(p => P.forEach(q => {
      if (p[2] < 0 || q[2] > 0) return;
      const dx = p[0] - q[0], dy = p[1] - q[1], d = dx * dx + dy * dy;
      const w1 = 2 * dx / d, w2 = 2 * dy / d;
      test(w1, w2, 1 - (w1 * p[0] + w2 * p[1]));
    }));
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) for (let k = j + 1; k < P.length; k++) {
      const A = [i, j, k].map(t => [P[t][0], P[t][1], 1]), r = [i, j, k].map(t => P[t][2]), D = det(A);
      if (Math.abs(D) < 1e-9) continue;
      test(...[0, 1, 2].map(c => det(A.map((row, ri) => row.map((v, ci) => (ci === c ? r[ri] : v)))) / D));
    }
    return best;
  }

  const FULL = widest([0, 1, 2, 3, 4, 5, 6, 7]);
  const same = s => Math.abs(s.w1 - FULL.w1) < 1e-9 && Math.abs(s.w2 - FULL.w2) < 1e-9 && Math.abs(s.b - FULL.b) < 1e-9;
  const out = new Set();
  let open = false;
  const kept = () => M.map((_, i) => i).filter(i => !out.has(i));
  const curbs = s => kept().filter(i => Math.abs(Math.abs(s.w1 * M[i][0] + s.w2 * M[i][1] + s.b) - 1) < 1e-7);
  const list = a => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`);
  const VIEW = [-0.7, 5.7, -0.9, 3.7];
  let geo = null;

  function draw(s) {
    const { pen, c, ctx } = s, [x0, x1, y0, y1] = VIEW;
    const L = 28, T = 20, W = s.w - L - 10, H = s.h - T - 34;
    const px = x => L + (x - x0) / (x1 - x0) * W, py = y => T + H - (y - y0) / (y1 - y0) * H;
    geo = { px, py };
    const text = (t, x, y, o = {}) => pen.text(t, x, y, { color: c.soft, size: 12, ...o });
    for (let k = 0; k <= 5; k++) { pen.line([[px(k), T], [px(k), T + H]], c.rule, 1); text(String(k), px(k), T + H + 14); }
    for (let k = 0; k <= 3; k++) { pen.line([[L, py(k)], [L + W, py(k)]], c.rule, 1); text(String(k), L - 8, py(k) + 4); }
    text('“meeting” x₂', 2, 12, { align: 'left' });
    text('“free” x₁', L + W, T + H + 30, { align: 'right' });
    const sol = widest(kept());
    ctx.save(); ctx.beginPath(); ctx.rect(L, T, W, H); ctx.clip();
    const line = (q, level, color, width, dash) => {
      const at = x => (level - q.b - q.w1 * x) / q.w2, up = y => (level - q.b - q.w2 * y) / q.w1;
      const pts = Math.abs(q.w2) > Math.abs(q.w1) ? [[x0, at(x0)], [x1, at(x1)]] : [[up(y0), y0], [up(y1), y1]];
      pen.line(pts.map(([a, b]) => [px(a), py(b)]), color, width, dash);
    };
    if (sol) {
      if (!same(sol)) line(FULL, 0, c.input, 2, [6, 4]);
      line(sol, 0, c.ink, 2, []);
      line(sol, 1, c.soft, 1, [4, 4]);
      line(sol, -1, c.soft, 1, [4, 4]);
    }
    ctx.restore();
    const on = sol ? curbs(sol) : [];
    M.forEach(([a, b, y], i) => {
      const x = px(a), yy = py(b), gone = out.has(i);
      if (gone) pen.cross(x, yy, c.soft);
      else {
        if (y > 0) pen.rect(x - 5, yy - 5, 10, 10, c.ink);
        else { pen.dot(x, yy, 6, c.paper); pen.ring(x, yy, 5.5, c.ink, 2); }
        if (on.includes(i)) pen.ring(x, yy, 11, c.accent, 2.5);
      }
      text(N[i], x + 15, yy - 8, { color: gone ? c.soft : c.ink, weight: 600 });
    });
  }

  function why(sol) {
    const gone = [...out].sort().map(i => N[i]);
    if (!sol) {
      const junk = kept().some(i => M[i][2] > 0), keep = kept().some(i => M[i][2] < 0);
      return `${!junk && !keep ? 'No mail left' : junk ? 'Only junk left' : 'Only keep mail left'}: with one side of the street empty there is no widest one, and hard-SVM has no answer. Bring something back.`;
    }
    const lost = [1, 4, 6].filter(i => out.has(i)).map(i => N[i]);
    if (!gone.length) return 'All eight are in, and B, E and G sit on the curbs. Throw somebody out.';
    if (same(sol)) {
      if (gone.length === 5) return 'Five of the eight are gone and the street hasn’t moved a hair. B, E and G hold all of it. Now throw one of those three out.';
      return `You threw out ${list(gone)}. The street didn’t move: B, E and G are all still in, and they are what holds it.`;
    }
    const now = curbs(sol).map(i => N[i]);
    return `Without ${list(lost)} the widest street is a different one, wider than before: ${list(now)} are on its curbs now. ${lost.length > 1 ? `${list(lost)} were` : `${lost[0]} was`} holding the old one.`;
  }

  const show = K.hold(host);
  const stage = K.stage($('stage'), draw, { height: w => Math.round(w * 0.74) });
  function render() {
    const sol = widest(kept());
    $('mail').querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', String(out.has(i))));
    $('numbers').textContent = sol
      ? `In the mail: ${8 - out.size} of 8 · margin ${(1 / Math.sqrt(sol.n)).toFixed(3)} · the street ${same(sol) ? 'is where it was' : 'has moved'}`
      : `In the mail: ${8 - out.size} of 8 · no street`;
    $('why').textContent = why(sol);
    $('stage').setAttribute('aria-label', `${kept().map(i => N[i]).join(', ') || 'No messages'} in the mail. ${sol ? `Margin ${(1 / Math.sqrt(sol.n)).toFixed(3)}, curbs through ${curbs(sol).map(i => N[i]).join(', ')}.` : 'No street.'}`);
    stage.resize();
  }
  const toggle = i => { if (!open) return; if (out.has(i)) out.delete(i); else out.add(i); render(); };
  M.forEach(([a, b, y], i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = `${N[i]} (${a}, ${b}) ${y > 0 ? 'junk' : 'keep'}`;
    btn.setAttribute('aria-pressed', 'false');
    btn.addEventListener('click', () => toggle(i));
    $('mail').append(btn);
  });
  $('stage').addEventListener('click', e => {
    if (!geo) return;
    const r = $('stage').getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    const i = M.findIndex(([a, b]) => Math.hypot(geo.px(a) - x, geo.py(b) - y) < 18);
    if (i >= 0) toggle(i);
  });
  $('reset').addEventListener('click', () => { out.clear(); render(); $('reset').focus(); });
  K.ask($('ask'), {
    question: 'Predict first. Throw out A, C, D, F and H, more than half of the training mail, and run hard-SVM again. What happens to the widest street?',
    options: [['wider', 'It gets wider: fewer messages, more room'], ['tilt', 'It tilts, with less mail on each side to balance it'], ['same', 'It stays exactly where it is']],
    right: 'same',
    hints: {
      wider: 'Room where? Look at what the two curbs are pressed against, and whether any of it is on your list.',
      tilt: 'Hard-SVM doesn’t balance or average anything. It listens to the tightest rules. Which messages are those?',
    },
    explain: 'None of the five touches a curb, so none of them was holding anything. Now try it, and then try to break it.',
    onSolved: () => { open = true; show('open'); render(); document.dispatchEvent(new CustomEvent('k:solved', { detail: 'street' })); },
    focusAfter: () => $('mail').querySelector('button'),
  });
})();
