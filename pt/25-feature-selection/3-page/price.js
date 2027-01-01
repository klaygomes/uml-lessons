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
  const code = K.code($('code'), ['perda = metade da perda quadrática média', 'lam = {lam}', 'objetivo = perda(w) + lam * {price}']);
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
      pen.text(v === 0 ? 'desligada, 0' : f3(v), x + bw / 2, Math.min(Y(v), g) - 6, { color: v === 0 ? col.accentInk : col.ink, size: fs, weight: v === 0 ? 700 : 400 });
      pen.text(`feature ${j + 1}`, x + bw / 2, base + 20, { color: col.ink, size: fs, font: 'ui' });
    });
  }, { height: () => 230 });

  function render() {
    const w = weights(), used = w.filter(v => v !== 0).length, lam = st.lam;
    $('out').textContent = f2(lam);
    code({ lam: lam.toFixed(2), price: st.kind === 'l1' ? 'sum(abs(a) for a in w)' : 'sum(a * a for a in w)' });
    $('result').innerHTML = `<span><b>${used} de 3</b> features em uso. Pesos: ${w.map(v => (v === 0 ? '0' : f3(v))).join(', ')}.</span>`;
    let why;
    if (lam === 0) why = 'Sem preço: mínimos quadrados puros. Toda feature ganha um peso.';
    else if (st.kind === 'l2') why = w[1] > free[1] ? 'Com o preço quadrático, nenhuma das três é exatamente 0. Olhe a feature 2: ela passou do contorno tracejado, porque assumiu parte do trabalho das outras duas.' : 'Com o preço quadrático, as três encolheram, e nenhuma é exatamente 0.';
    else if (used === 3) why = 'As três continuam em uso, mas o preço já mudou a divisão do trabalho.';
    else if (used === 2) why = 'A feature 3 foi desligada: o peso dela é exatamente 0, não apenas pequeno.';
    else if (used === 1) why = 'Só sobrou a feature 2. Ela também é a feature que melhor ajusta sozinha.';
    else why = 'As três estão desligadas. Com este preço, nem a feature 2, a mais forte, compensa, então o filtro responde 0 para tudo.';
    if (st.kind === 'l1' && w[1] > free[1]) why += ' A feature 2 passou até do contorno tracejado: ela assumiu parte do trabalho das outras.';
    $('why').textContent = why;
    $('stage').setAttribute('aria-label', `Três pesos ajustados com preço ${f2(lam)}: ${w.map(f3).join(', ')}.`);
    stage.redraw();
  }

  const kinds = $('kind');
  [['l1', '|w|, o preço ℓ1'], ['l2', 'w², o preço quadrático']].forEach(([v, label]) => {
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
    question: 'Você ajusta um peso para cada uma das três features da tabela acima e paga um preço λ por unidade de |w|. A perda é metade da perda quadrática média. Quando λ sobe a partir de 0, o que acontece com os pesos?',
    options: [['shrink', 'Os três diminuem e nenhum chega a 0'], ['one', 'Eles batem exatamente em 0 um de cada vez'], ['together', 'Os três continuam em uso e depois chegam a 0 no mesmo preço'], ['flip', 'Eles trocam de sinal, um depois do outro']],
    right: 'one',
    hints: {
      shrink: 'Isso é mais parecido com um preço quadrático. Aqui cada unidade de peso custa o mesmo, por menor que seja o peso.',
      together: 'Cada feature só fica se o que ela explica, e as outras não, pagar o preço, e umas pagam por mais tempo que as outras.',
      flip: 'Não nesta tabela: cada peso chega a 0 e fica lá. (Com outros dados, um peso pode voltar, até com o sinal trocado.)',
    },
    explain: 'Arraste o preço e conte. A feature 3 sai primeiro, depois a 1, e a 2 aguenta até o preço chegar a 1.',
    onSolved: () => { show('go'); render(); },
    focusAfter: () => $('lam'),
  });
  render();
})();
