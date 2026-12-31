(() => {
  const K = window.Kit, host = document.getElementById('lab-price');
  if (!host) return;
  const $ = k => host.querySelector(`[data-p="${k}"]`);
  const y = [1, 1, 1, -1, -1, -1];
  const X = [[1, 1, 0, 0, -1, 0], [2, 0, 1, -1, 0, -2], [0, 1, 1, 0, 0, -1]];
  const m = y.length, dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
  const G = X.map(a => X.map(b => dot(a, b) / m)), c = X.map(a => dot(a, y) / m);
  const soft = (v, l) => Math.sign(v) * Math.max(Math.abs(v) - l, 0);

  function lasso(lam) {
    const w = [0, 0, 0];
    for (let s = 0; s < 600; s++) for (let j = 0; j < 3; j++) {
      let r = c[j];
      for (let k = 0; k < 3; k++) if (k !== j) r -= G[j][k] * w[k];
      w[j] = soft(r, lam) / G[j][j];
    }
    return w.map(v => (Math.abs(v) < 1e-9 ? 0 : v));
  }
  function ridge(lam) {
    const A = G.map((row, i) => [...row.map((v, j) => v + (i === j ? 2 * lam : 0)), c[i]]);
    for (let i = 0; i < 3; i++) for (let r = 0; r < 3; r++) {
      if (r === i) continue;
      const f = A[r][i] / A[i][i];
      for (let k = i; k < 4; k++) A[r][k] -= f * A[i][k];
    }
    return A.map((row, i) => row[3] / row[i]);
  }

  const free = ridge(0), show = K.hold(host);
  const st = { lam: 0, kind: 'l1' };
  const code = K.code($('code'), ['loss = half the average square loss', 'lam = {lam}', 'objective = loss(w) + lam * {price}']);
  const f2 = v => K.fmt(v, 2), f3 = v => K.fmt(v, 3);
  const weights = () => (st.kind === 'l1' ? lasso(st.lam) : ridge(st.lam));

  const stage = K.stage($('stage'), s => {
    const { pen, c: col } = s, W = s.w, H = s.h;
    const fs = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--text-fig'));
    const w = weights(), top = 24, base = H - 34, lo = 0, hi = 0.7;
    const Y = v => base - (v - lo) / (hi - lo) * (base - top);
    const slot = (W - 20) / 3;
    pen.line([[10, base], [W - 10, base]], col.soft, 1);
    w.forEach((v, j) => {
      const bw = Math.min(90, slot * 0.6), x = 10 + j * slot + (slot - bw) / 2, g = Y(free[j]);
      pen.line([[x, base], [x, g], [x + bw, g], [x + bw, base]], col.soft, 1, [4, 4]);
      if (v > 0) pen.rect(x, Y(v), bw, base - Y(v), col.input);
      pen.text(v === 0 ? 'off, 0' : f3(v), x + bw / 2, Math.min(Y(v), g) - 6, { color: v === 0 ? col.accentInk : col.ink, size: fs, weight: v === 0 ? 700 : 400 });
      pen.text(`feature ${j + 1}`, x + bw / 2, base + 20, { color: col.ink, size: fs, font: 'ui' });
    });
  }, { height: () => 230 });

  function render() {
    const w = weights(), used = w.filter(v => v !== 0).length, lam = st.lam;
    $('out').textContent = f2(lam);
    code({ lam: lam.toFixed(2), price: st.kind === 'l1' ? 'sum(abs(a) for a in w)' : 'sum(a * a for a in w)' });
    $('result').innerHTML = `<span><b>${used} of 3</b> features in use. Weights: ${w.map(v => (v === 0 ? '0' : f3(v))).join(', ')}.</span>`;
    let why;
    if (lam === 0) why = 'No price: plain least squares. Every feature gets a weight.';
    else if (st.kind === 'l2') why = w[1] > free[1] ? 'Under the squared price none of the three is exactly 0. Look at feature 2: it is above its dashed outline, because it took over some work from the other two.' : 'Under the squared price all three have shrunk, and none of them is exactly 0.';
    else if (used === 3) why = 'All three are still in use, but the price has already changed how the work is shared.';
    else if (used === 2) why = 'Feature 3 is switched off: its weight is exactly 0, not merely small.';
    else if (used === 1) why = 'Only feature 2 is left. It’s also the feature that fits best on its own.';
    else why = 'All three are off. At this price not even feature 2, the strongest, is worth paying for, so the filter answers 0 to everything.';
    if (st.kind === 'l1' && w[1] > free[1]) why += ' Feature 2 is even above its dashed outline: it has taken over some work from the others.';
    $('why').textContent = why;
    $('stage').setAttribute('aria-label', `Three fitted weights at price ${f2(lam)}: ${w.map(f3).join(', ')}.`);
    stage.redraw();
  }

  const kinds = $('kind');
  [['l1', '|w|, the ℓ1 price'], ['l2', 'w², the squared price']].forEach(([v, label]) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = label; b.dataset.v = v; b.setAttribute('aria-pressed', String(v === st.kind));
    b.addEventListener('click', () => {
      st.kind = v;
      kinds.querySelectorAll('button').forEach(o => o.setAttribute('aria-pressed', String(o.dataset.v === v)));
      render();
    });
    kinds.append(b);
  });
  $('lam').addEventListener('input', e => { st.lam = Number(e.target.value); show('moved'); render(); });

  K.ask($('ask'), {
    question: 'You fit a weight to each of the three features in the table above, and pay a price λ for every unit of |w|. The loss is half the average square loss. As λ climbs from 0, what happens to the weights?',
    options: [['shrink', 'All three get smaller and none ever reaches 0'], ['one', 'They hit exactly 0 one at a time'], ['together', 'All three stay in use, then hit 0 at the same price'], ['flip', 'They flip sign, one after another']],
    right: 'one',
    hints: {
      shrink: 'That is closer to a squared price. Here every unit of weight costs the same, however small the weight is.',
      together: 'Each feature has to earn its price on what the others leave unexplained, and they don’t all earn the same.',
      flip: 'Not on this table: each weight reaches 0 and stays there. (With other data a weight can come back, even with the other sign.)',
    },
    explain: 'Drag the price and count. Feature 3 goes first, then feature 1, and feature 2 holds out until the price reaches 1.',
    onSolved: () => { show('go'); render(); },
    focusAfter: () => $('lam'),
  });
  render();
})();
