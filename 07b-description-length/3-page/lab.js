(() => {
  const K = window.Kit, D = window.DlModel;
  const BAR = D.BAR, BUDGET = 1500, M = 1500, WINDOW = 50;
  const NAMES = { 1: 'F', 2: 'L', 3: 'U', 4: 'N', 5: 'A', 6: 'R', 20: 'P' };
  const LONG = { 1: '“FREE”', 2: 'a link', 3: 'unknown sender', 4: 'sent at night', 5: 'an attachment', 6: 'a reply', 20: 'asks for a password' };
  const PRESETS = {
    junk: { tests: [], d: 1 },
    u: { tests: [[3, 1]], d: 0 },
    help: { tests: [[20, 1], [3, 1]], d: 0 },
    f: { tests: [[3, 1], [1, 0], [2, 1], [5, 0], [4, 1]], d: 0 },
  };
  const CASES = [
    { tests: [[20, 1], [3, 1]], d: 0 },
    { tests: [[20, 1], [2, 1]], d: 0 },
    { tests: [[20, 1], [1, 1]], d: 0 },
  ];
  const MODE_NAME = { signed: 'by size, signed weights', halves: 'by size, halves', all20: 'by size, all on size 20', even: 'by size, even shares', mdl: 'by bits, MDL' };

  const num = n => n.toLocaleString('en-US');
  const f4 = v => v.toFixed(4);
  const lab = y => (y ? 'junk' : 'keep');
  const copy = h => ({ tests: h.tests.map(t => t.slice()), d: h.d });
  const same = (a, b) => D.codeString(a) === D.codeString(b);
  const listText = h => (h.tests.length ? `${h.tests.map(([j, y]) => `${NAMES[j]} → ${lab(y)}`).join(', ')}; otherwise ${lab(h.d)}` : `everything is ${lab(h.d)}`);
  const CROWD20 = '8.4 × 10²⁴';

  function make(tag, text, cls) {
    const e = document.createElement(tag);
    if (text !== undefined) e.textContent = text;
    if (cls) e.className = cls;
    return e;
  }

  function open(host, id) {
    host.replaceChildren(document.getElementById(id).content.cloneNode(true));
    host.querySelectorAll('[data-k]').forEach(el => { el.id = `${host.id}-${el.dataset.k}`; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = `${host.id}-${el.dataset.for}`; });
    return k => host.querySelector(`[data-k="${k}"]`);
  }

  function barRow(name, fit, gap, max, value, { over = false, ships = false, limit = null, note = '' } = {}) {
    const row = make('div', undefined, ships ? 'k-bar-row k-ships' : 'k-bar-row');
    const track = make('div', undefined, 'k-track');
    track.setAttribute('aria-hidden', 'true');
    const pct = v => `${Math.min(100, (v / max) * 100)}%`;
    if (fit !== null) { const a = make('span', undefined, 'k-fit'); a.style.width = pct(fit); track.append(a); }
    const b = make('span', undefined, 'k-gap');
    b.style.width = pct(Math.min(gap, max - (fit || 0)));
    track.append(b);
    if (limit !== null) { const l = make('span', undefined, 'k-limit'); l.style.left = pct(limit); track.append(l); }
    row.append(make('span', name), track, make('output', value, over ? 'k-over' : ''));
    if (note) row.append(make('small', note));
    return row;
  }

  function priceLab(host) {
    const $ = open(host, 'dl-price'), show = K.hold(host);
    let list = copy(PRESETS.help), found = false;

    function render() {
      const h = list, n = D.sizeOf(h), bits = D.bitsOf(h);
      const sizeTop = D.srmNum(n, D.WEIGHTS.signed(n)), bitsTop = D.mdlNum(bits);
      const sg = D.srmGap(n, M, D.WEIGHTS.signed(n)), bg = D.mdlGap(bits, M);
      host.querySelectorAll('[data-preset]').forEach(b => b.setAttribute('aria-pressed', String(same(PRESETS[b.dataset.preset], h))));
      $('tests').replaceChildren(...h.tests.map(([j, y], i) => {
        const li = make('li'), rm = make('button', 'Remove', 'quiet');
        rm.type = 'button';
        rm.setAttribute('aria-label', `Remove test ${i + 1}, ${NAMES[j]} → ${lab(y)}`);
        rm.addEventListener('click', () => { list.tests.splice(i, 1); render(); $('feat').focus(); });
        li.append(make('span', `${i + 1}. ${LONG[j]} → ${lab(y)}`), rm);
        return li;
      }));
      const used = new Set(h.tests.map(([j]) => j)), sel = $('feat'), kept = sel.value;
      sel.replaceChildren(...D.FEATS.filter(j => !used.has(j)).map(j => { const o = make('option', `${j}: ${LONG[j]}`); o.value = j; return o; }));
      if ([...sel.options].some(o => o.value === kept)) sel.value = kept;
      sel.disabled = !sel.options.length;
      host.querySelectorAll('[data-add]').forEach(b => { b.disabled = !sel.options.length; });
      $('default').textContent = `Otherwise: ${lab(h.d)}`;
      $('code').replaceChildren(...D.code(h).map(p => {
        const part = make('span', undefined, `k-part k-${p.role}`);
        part.append(make('b', p.bits), make('i', p.role === 'feature' ? `feature ${p.j}` : p.role));
        return part;
      }));
      $('code').setAttribute('aria-label', `Codeword ${D.codeString(h)}, ${bits} bits`);
      $('code').setAttribute('role', 'img');
      $('prices').replaceChildren(
        barRow('by size', null, sg, 0.16, f4(sg), { note: `size ${n}: ${sizeTop.toFixed(2)} under the root (the crowd, its share, the budget)` }),
        barRow('by bits', null, bg, 0.16, f4(bg), { note: `${bits} bits: ${bitsTop.toFixed(2)} under the root (${bits} + 3.69)` }));
      const bySize = sg < bg;
      let text = bySize
        ? `Cheaper by size: a gap of ${f4(sg)} against ${f4(bg)}. Its ${bits} bits cost more than its place in size ${n}.`
        : `Cheaper by bits: a gap of ${f4(bg)} against ${f4(sg)}.`;
      if (bySize && !found) { found = true; text = `Found one. ${text}`; }
      else if (!bySize && !found && sg - bg < 0.005) text += ' Only just.';
      $('why').textContent = text;
    }

    const q = make('div');
    $('ask').append(q);
    $('ask').className = 'k-predict';
    K.ask(q, {
      question: 'Predict first. The help desk list has two tests, size 20 and 18 bits. At 1,500 labels, which of its two gaps is smaller, and by roughly how much?',
      options: [['size', 'The one by size, by about a third'], ['equal', 'They are about equal'], ['bits', 'The one by bits, by about 0.07'], ['labels', 'It depends on what the labels say']],
      right: 'bits',
      hints: {
        size: 'Under the root, size 20 costs 67.57, from the opening. Bits cost the list’s 18, plus log(2/δ) = 3.69.',
        equal: 'Equal gaps would need equal amounts under the root. By size that is 67.57. By bits it is 18 plus 3.69.',
        labels: 'Neither gap reads a label. One depends on the size, its share, δ and m, the other on the bits, δ and m.',
      },
      explain: 'By size, √(67.57/3,000) = 0.1501. By bits, √((18 + 3.69)/3,000) = 0.0850. Neither one reads a label, so you can price a list before any mail arrives.',
      onSolved: () => { show('open'); render(); },
      focusAfter: () => host.querySelector('[data-preset="help"]'),
    });
    host.querySelectorAll('[data-preset]').forEach(b => b.addEventListener('click', () => { list = copy(PRESETS[b.dataset.preset]); render(); }));
    host.querySelectorAll('[data-add]').forEach(b => b.addEventListener('click', () => {
      list.tests.push([Number($('feat').value), Number(b.dataset.add)]);
      render();
      (b.disabled ? $('default') : b).focus();
    }));
    $('default').addEventListener('click', () => { list.d = 1 - list.d; render(); });
    $('reset').addEventListener('click', () => { list = copy(PRESETS.help); found = false; render(); });
  }

  function caseInfo(n) {
    const truth = CASES[n % CASES.length], bits = D.bitsOf(truth);
    let start = 30;
    while (start < BUDGET && D.passChance(bits, start) < 0.9) start += 10;
    return { truth, bits, start, end: start + WINDOW };
  }

  function inHundred(p) {
    if (p < 0.005) return 'fewer than 1 batch in 100';
    if (p > 0.995) return 'more than 99 batches in 100';
    const k = p < 0.9 ? Math.floor(p * 100) : Math.round(p * 100);
    return `about ${k} ${k === 1 ? 'batch' : 'batches'} in 100`;
  }

  function message(run, ci) {
    const best = run.res.best, b = best.bound, bits = D.bitsOf(best.h), pass = b <= BAR;
    const p = D.passChance(ci.bits, run.m), right = run.risk <= D.NOISE + 1e-9;
    const often = `At ${num(run.m)} labels the right list clears 0.20 on ${inHundred(p)}`;
    if (run.m > BUDGET) return `${pass ? 'Certified' : 'Not certified'} at ${f4(b)}, and a batch of ${num(run.m)} is more than the 1,500 messages the help desk can pay for.`;
    if (run.mode !== 'mdl') {
      if (pass) return `Certified at ${f4(b)} on this batch. That was a very lucky batch: by size, the help desk list pays for its whole size class.`;
      const tests = best.h.tests.some(([f]) => f === 20);
      if (best.key === 20 && tests) return `SRM ships a password test and still gets ${f4(b)}: the gap alone, ${f4(best.gap)}, is priced for all ${CROWD20} lists of size 20 or smaller.`;
      if (best.key === 20) return `This ships a list without the password test, at ${f4(b)}, priced with all ${CROWD20} lists of size 20 or smaller. The gap alone is ${f4(best.gap)}.`;
      return `This ships a list without the password test, at ${f4(b)}. No list without that test has a true risk below 0.3.`;
    }
    if (!right && !pass) return `MDL ships a ${bits}-bit list that is not the right one, at ${f4(b)}. With ${num(run.m)} labels the right list’s bits are not yet paid for.`;
    if (!pass && run.m < ci.start) return `The bound is ${f4(b)}, over the bar. ${often}.`;
    if (!pass && run.m > ci.end) return `An unlucky batch: ${f4(b)}. ${often}. You are also buying more labels than the deal needs, so try a cheaper plan.`;
    if (!pass && p < 0.9) return `The bound is ${f4(b)}, over the bar. ${often}.`;
    if (!pass) return `An unlucky batch: ${f4(b)}. ${often}, and this was one of the others. Draw a fresh batch with the same plan.`;
    if (p < 0.9) return `Signed this time, at ${f4(b)}. But ${often.replace('At', 'at')}, short of the 9 in 10 the deal asks for.`;
    if (run.m > ci.end) return `Signed, at ${f4(b)}. But ${often.replace('At', 'at')}, and you are paying for more certainty than the deal asks for. A cheaper plan would do.`;
    return `Signed, at ${f4(b)}. ${often}, with hardly a label wasted.`;
  }

  function fixLab(host) {
    const $ = open(host, 'dl-fix'), show = K.hold(host);
    let caseN = 0, ci = caseInfo(0), mode = 'signed', labels = 1500, draws = 0, run = null;


    function rows() {
      const all = run.res.rows;
      if (run.mode === 'mdl') return all.map(r => ({ ...r, name: `${r.key} bits` }));
      const out = all.filter(r => r.key <= 6).map(r => ({ ...r, name: `size ${r.key}` }));
      const mid = all.filter(r => r.key >= 7 && r.key <= 19);
      if (mid.length) out.push({ ...mid.reduce((a, q) => (q.bound < a.bound ? q : a)), name: 'sizes 7 to 19' });
      all.filter(r => r.key === 20).forEach(r => out.push({ ...r, name: 'size 20' }));
      return out;
    }

    function render() {
      host.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
      $('labels').value = labels;
      $('labels-out').textContent = num(labels);
      $('task').textContent = `${caseN === 0 ? '' : 'A new phishing campaign: the password test still matters, the second trick has changed, and you aren’t told which it is. '}The reviewer wants a certificate of at most 0.20 at δ = 0.05, from at most 1,500 labels, with the plan fixed before the draw. To win, find a plan that clears it on at least 9 batches in 10 and uses at most 50 labels more than the cheapest such plan, and have your batch pass.`;
      $('plan').textContent = `Your plan: ${MODE_NAME[mode]}, ${num(labels)} labels a batch.${labels > BUDGET ? ' That is over the budget of 1,500.' : ''}${draws ? ` Batches drawn: ${draws}.` : ''}`;
      if (!run) return;
      const best = run.res.best;
      const list = rows().map(r => {
        const ships = r.key === best.key || (r.name === 'sizes 7 to 19' && best.key >= 7 && best.key <= 19);
        return barRow(ships ? `${r.name}, ships` : r.name, r.ls, r.gap, 0.6, f4(r.bound), { over: r.bound > BAR, ships, limit: BAR, note: r.bound > 0.6 ? 'runs past the end of the bar' : '' });
      });
      $('rows').replaceChildren(...list);
      $('shipped').textContent = `Ships: ${listText(best.h)} (size ${D.sizeOf(best.h)}, ${D.bitsOf(best.h)} bits). Certificate ${f4(best.bound)} = fit ${f4(best.ls)} + gap ${f4(best.gap)}.`;
      K.meter($('meter'), run.risk, { max: 0.4, known: true, text: `${(run.risk * 100).toFixed(1)}%` });
      $('meter').classList.toggle('k-ok', run.solved);
      $('why').textContent = message(run, ci);
      $('win').hidden = !run.solved;
      $('another').hidden = !run.solved;
      if (run.solved) {
        $('win-cert').textContent = `${num(run.m)} labels, ${listText(best.h)}, certificate ${f4(best.bound)}.`;
        $('win-story').textContent = `The certificate promises, with 95% confidence, a true risk of at most ${f4(best.bound)}: no more than ${Math.round(best.bound * 1000)} wrong in 1,000 messages on average. The real figure is about ${Math.round(run.risk * 1000)}. And every batch now costs ${num(BUDGET - run.m)} labels less than the budget allows.`;
      }
    }

    function draw() {
      const seed = draws === 0 ? 7 : 7 + 101 * (draws + 1) + 1009 * caseN;
      draws++;
      const S = D.stream(seed, labels, ci.truth), res = D.ship(mode, D.counts(S, labels));
      const risk = D.trueRisk(res.best.h, ci.truth);
      const solved = mode === 'mdl' && D.passChance(ci.bits, labels) >= 0.9 && labels <= ci.end && labels <= BUDGET && res.best.bound <= BAR;
      run = { mode, m: labels, res, risk, solved };
      show('drawn');
      render();
      if (solved) document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' }));
    }

    function restart() {
      mode = 'signed'; labels = 1500; run = null;
      show.hide();
      render();
      $('draw').focus();
    }
    function clearRun() {
      run = null;
      show.hide();
      render();
    }

    show.hide = () => { host.querySelectorAll('[data-after="drawn"]').forEach(el => { el.hidden = true; }); };

    const q = make('div');
    $('ask').append(q);
    $('ask').className = 'k-predict';
    const pr = D.ship('mdl', D.counts(D.stream(7, 300), 300)).best;
    K.ask(q, {
      question: 'One prediction before your first try. You switch to MDL but buy only 300 labels. What ships on the first batch, and does the reviewer sign?',
      options: [['sign', 'The 18-bit help desk list, and the reviewer signs'], ['nosign', 'The 18-bit help desk list, but its bound is over 0.20'], ['seven', '“Unknown sender, junk”: at 300 labels its 7 bits win'], ['two', '“Everything is junk”: 2 bits are cheapest']],
      right: 'nosign',
      hints: {
        sign: 'The reviewer needs fit plus gap at or under 0.20. The gap at 300 labels is √((18 + 3.69)/600) on its own. What does that leave for the fit?',
        seven: 'The 7-bit list’s gap at 300 labels is √((7 + 3.69)/600) = 0.13, but with no password test it is wrong on about 3 labels in 10. Add the two and compare.',
        two: '“Everything is junk” has a small gap, about 0.10 at 300 labels, but it is wrong on about 3 labels in 10. Add the two and compare.',
      },
      explain: `MDL ships the 18-bit list. On the first batch it is wrong on ${Math.round(pr.ls * 300)} of the 300 labels, so its bound is ${f4(pr.ls)} + ${f4(pr.gap)} = ${f4(pr.bound)}. No signature: the gap alone is almost the whole bar. Now choose your plan.`,
      onSolved: () => { show('open'); render(); },
      focusAfter: () => host.querySelector('[data-mode="signed"]'),
    });
    host.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => { mode = b.dataset.mode; clearRun(); }));
    $('labels').addEventListener('input', () => { labels = Number($('labels').value); clearRun(); });
    $('draw').addEventListener('click', draw);
    $('another').addEventListener('click', () => { caseN++; ci = caseInfo(caseN); restart(); });
    $('reset').addEventListener('click', restart);
  }

  window.DlLab = { message, caseInfo };
  priceLab(document.getElementById('lab'));
  fixLab(document.getElementById('lab2'));
})();
