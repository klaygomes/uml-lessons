(() => {
  const K = window.Kit, M = window.TreeModel;
  const TARGET = 0.25, LEAVES = 8, DELTA = 0.05, FLOOR = 0.1, EPS = 1e-9;
  const num = v => v.toLocaleString('en-US');
  const f3 = v => v.toFixed(3);
  const fb = v => v.toFixed(v > TARGET && v < TARGET + 0.0005 ? 5 : 3);
  const pct = v => `${Math.round(v * 100)}%`;
  const PHRASE = ['says FREE', 'has a link', 'unknown sender', 'sent at night'];
  const ANTI = ['no FREE', 'no link', 'known sender', 'sent by day'];
  const phrase = ([i, v]) => (PHRASE[i] ? (v ? PHRASE : ANTI)[i] : `x${i + 1} ${v ? 'yes' : 'no'}`);
  const NS = 'http://www.w3.org/2000/svg';

  function svg(tag, attrs, text) {
    const e = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v));
    if (text !== undefined) e.textContent = text;
    return e;
  }

  function draw(host, T) {
    const leaves = M.leaves(T), depth = M.depthOf(T), small = leaves <= LEAVES;
    const w = Math.max(280, host.clientWidth || 600), step = small ? 52 : Math.min(30, 210 / Math.max(1, depth));
    const h = small ? depth * step + 48 : depth * step + 12;
    const root = svg('svg', { viewBox: `0 0 ${w} ${h}`, role: 'img', 'aria-label': `A tree with ${leaves} leaves and depth ${depth}.` });
    const lines = svg('g', {}), marks = svg('g', {});
    root.append(lines, marks);
    let slot = 0;
    const walk = (t, d) => {
      const y = 14 + d * step;
      if (typeof t === 'number') {
        const x = (slot++ + 0.5) * w / leaves;
        if (small) {
          marks.append(svg('rect', { x: x - 7, y: y - 7, width: 14, height: 14, class: t ? 'full' : 'hollow' }), svg('text', { x, y: y + 24, class: 'soft' }, t ? 'junk' : 'keep'));
        } else marks.append(svg('circle', { cx: x, cy: y, r: Math.max(1, Math.min(3, w / leaves / 2.4)), class: 'dot', opacity: t ? 1 : 0.35 }));
        return [x, y];
      }
      const yes = walk(t[1], d + 1), no = walk(t[2], d + 1), x = (yes[0] + no[0]) / 2;
      [yes, no].forEach(([cx, cy], side) => {
        lines.append(svg('line', { x1: x, y1: y, x2: cx, y2: cy }));
        if (small && d === 0) lines.append(svg('text', { x: (x + cx) / 2 + (side ? 14 : -14), y: (y + cy) / 2 - 2, class: 'soft' }, side ? 'no' : 'yes'));
      });
      if (small) {
        const label = M.name(t[0]), bw = Math.max(22, label.length * 8 + 8);
        marks.append(svg('rect', { x: x - bw / 2, y: y - 11, width: bw, height: 22, rx: 5, class: 'box' }), svg('text', { x, y: y + 5 }, label));
      }
      return [x, y];
    };
    walk(T, 0);
    host.replaceChildren(root);
  }

  const parts = host => k => host.querySelector(`[data-k="${k}"]`);

  function bars($, r) {
    $('fit').style.width = `${Math.min(1, r.LS) * 100}%`;
    $('price').style.width = `${Math.max(0, Math.min(1 - r.LS, r.size)) * 100}%`;
    $('bound').textContent = `${f3(r.LS)} + ${f3(r.size)} = ${fb(r.bound)}`;
  }

  const countText = r => `${num(r.leaves)} ${r.leaves === 1 ? 'leaf' : 'leaves'}, ${num(r.n)} ${r.n === 1 ? 'node' : 'nodes'}${r.leaves > LEAVES ? ' (more rules than she’ll read)' : ' (dark squares say junk)'}`;

  function grow() {
    const host = document.getElementById('lab'), $ = parts(host), show = K.hold(host);
    const W = M.draw(1000, 0), trees = new Map();
    const at = d => { if (!trees.has(d)) trees.set(d, M.grow(W, 1000, { depth: d })); return trees.get(d); };

    function why(r, d) {
      if (d === 0) return 'No question at all: every message gets the same answer. Cheap to certify, and wrong on 40% of fresh mail.';
      if (r.LD > 2 * FLOOR - EPS && d <= 2) return `With at most ${d} question${d > 1 ? 's' : ''} per path the tree can’t say the junk rule, which needs three. Cheap, and wrong.`;
      if (d === 3) return 'This tree agrees with the auditor’s rule on every message: true risk 0.100, the floor. No depth gives a smaller certificate, and it’s still over 0.25.';
      if (Math.abs(r.LD - FLOOR) < EPS) return 'Still the right answer on every message, but the extra leaves repeat what you knew, and you pay for each one.';
      if (r.LS > 0.005) return 'Now the new questions are chasing typos: fewer mistakes on the labels than at depth 3, and more on fresh mail.';
      return `${r.LS > 0 ? 'Nearly every' : 'Every single'} label right. And the certificate, ${fb(r.bound)}, promises next to nothing, while the true risk is more than twice the floor.`;
    }

    function render() {
      const d = Number($('depth').value), r = at(d);
      $('depth-out').textContent = d === 11 ? '11 (no limit)' : String(d);
      $('count').textContent = countText(r);
      draw($('tree'), r.T);
      bars($, r);
      $('truth').textContent = `True risk (the lab can peek): ${f3(r.LD)}`;
      $('why').textContent = why(r, d);
    }

    K.ask($('ask'), {
      question: 'ID3 gets 1,000 labelled messages and keeps splitting until it has every one of them right. About what is its true risk, on fresh mail?',
      options: [['0', 'About 0'], ['0.1', 'About 0.1'], ['0.2', 'About 0.2'], ['0.5', 'About 0.5']],
      right: '0.2',
      hints: {
        0: 'One label in ten is a typo, and fresh mail gets typos too. Can any filter score 0 against that?',
        0.1: '0.1 is the floor, reached only by a tree that follows the real rule everywhere. This one also follows the typos.',
        0.5: 'That’s a coin. The top of the tree still asks the questions that decide most messages.',
      },
      explain: `It’s ${f3(at(11).LD)}: every typo got its own little branch, and fresh messages that fall in there inherit the typo. Here’s that tree. Now pull the slider to the left.`,
      onSolved: () => { show('guess'); render(); document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act1' })); },
      focusAfter: () => $('depth'),
    });
    $('depth').addEventListener('input', render);
    $('reset').addEventListener('click', () => { $('depth').value = '11'; render(); });
    addEventListener('resize', () => { if (!$('depth').closest('[data-after]').hidden) render(); });
  }

  const RECIPES = { full: {}, d2: { depth: 2 }, d3: { depth: 3 }, prune: { pruned: true } };

  function sign() {
    const host = document.getElementById('lab2'), $ = parts(host), show = K.hold(host);
    const trained = host.querySelector('[data-after="trained"]');
    const st = { recipe: 'full', week: 0, spent: 0, r: null };
    const buttons = [...host.querySelectorAll('[data-recipe]')];

    function verdict(r) {
      const chance = r.leaves > LEAVES ? 0 : M.binomCdf(Math.floor((TARGET - r.size) * r.m + EPS), r.m, r.LD);
      const odds = chance < 0.01 ? 'less than 1 time in 100' : `only about ${Math.floor(chance * 100)} times in 100`;
      const cert = r.bound <= TARGET, sum = `Certificate ${fb(r.bound)}: ${f3(r.LS)} of mistakes plus ${f3(r.size)} of price`;
      const costly = FLOOR + r.size > TARGET;
      if (r.leaves > LEAVES) return { text: `${num(r.leaves)} leaves means ${num(r.leaves)} rules, and the auditor stops reading at ${LEAVES}.${cert ? '' : ` The certificate, ${fb(r.bound)}, is over 0.25 too.`}` };
      if (!cert && r.recipe === 'd2') return { text: `${sum}. The depth limit is the trouble: two questions can’t say the junk rule, so this tree is wrong on ${pct(r.LS)} of the labels. More labels shrink the price, never that.` };
      if (!cert && r.LD > FLOOR + EPS) return { text: `${sum}. Too few labels: from ${num(r.m)} of them, the tree didn’t even find the junk rule.` };
      if (!cert && costly) return { text: `${sum}. Too few labels for this tree: at ${num(r.m)}, ${r.leaves} leaves cost so much that an ordinary week, with one typo in ten, fails too.` };
      if (!cert) return { text: `${sum}. Typos did it: this week’s labels put the mistakes at ${f3(r.LS)}, more than the price leaves room for. An ordinary week, with one in ten, would have passed.` };
      if (chance < 0.9) return { text: `It passed, ${fb(r.bound)}! But the lab worked out the odds: with this same tree and new typos, it would pass ${odds}. ${costly ? `${num(r.m)} labels are too few, and this week had fewer typos than usual.` : `${r.leaves} leaves leave too little room for a week with extra typos.`} The auditor wants at least 90 in 100.` };
      const frugal = r.m <= 1200 ? 'That’s the smallest order on this slider that passes 9 times in 10. Nicely bought.' : 'Your manager winces: a smaller order would have passed 9 times in 10 too.';
      return { won: true, text: `Certificate ${fb(r.bound)} from ${num(r.m)} labels. Holding this tree’s shape fixed, the odds of passing are about ${Math.min(99, Math.floor(chance * 100))} in 100 (a calculation, within 1.5 points of the truth). True risk, which the auditor never needed to see: ${f3(r.LD)}. ${frugal}` };
    }

    function render() {
      buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.recipe === st.recipe)));
      $('m-out').textContent = num(Number($('m').value));
      const r = st.r;
      trained.hidden = !r;
      if (!r) return;
      $('count').textContent = countText(r);
      draw($('tree'), r.T);
      bars($, r);
      const v = verdict(r);
      const left = 100 - 5 * st.week;
      $('week').textContent = `Week ${st.week}. Labels bought so far: ${num(st.spent)}.`;
      $('retry').textContent = st.week < 2 ? '' : `You’ve now drawn ${st.week} weeks, and reporting whichever one passes weakens the promise (lesson 11’s point): ${left > 0 ? `all that’s still guaranteed across them is ${left}%, not 95%` : 'across them nothing at all is guaranteed any more'}.`;
      $('why').textContent = v.text;
      $('win').hidden = !v.won;
      if (v.won) {
        $('rules').replaceChildren(...M.rules(r.T).map(rule => {
          const li = document.createElement('li');
          li.textContent = `${rule.path.map(phrase).join(', ') || 'every message'}: ${rule.label ? 'junk' : 'keep'}.`;
          return li;
        }));
      }
    }

    K.ask($('ask'), {
      question: 'Before you spend a label: you stop ID3 at depth 3, which is 8 leaves at most, and buy all 2,000 labels. How often does the certificate come in at 0.25 or less?',
      options: [['all', 'Every week'], ['most', 'About 8 weeks in 10'], ['few', 'About 2 weeks in 10'], ['none', 'Never']],
      right: 'most',
      hints: {
        all: 'Add it up: about 0.1 of mistakes, plus the price of 8 leaves at 2,000 labels, is just under 0.25. How much room is that for a week with extra typos?',
        few: 'The price of 8 leaves at 2,000 labels is about 0.145, and a typical week has 0.1 of mistakes. Where does that sum sit?',
        none: 'The lab above had 1,000 labels. What happens to the price with twice as many?',
      },
      explain: 'The sum is about 0.245, so an ordinary week passes and a typo-heavy one doesn’t. Is that good enough for a promise? Your turn: find a recipe that passes at least 9 weeks in 10.',
      onSolved: () => { show('guess'); render(); },
      focusAfter: () => buttons[0],
    });
    buttons.forEach(b => b.addEventListener('click', () => { st.recipe = b.dataset.recipe; st.r = null; render(); }));
    $('m').addEventListener('input', () => { st.r = null; render(); });
    $('train').addEventListener('click', () => {
      const m = Number($('m').value), W = M.draw(m, 1000 + st.week);
      st.week += 1; st.spent += m;
      st.r = { ...M.grow(W, m, RECIPES[st.recipe]), recipe: st.recipe };
      render();
    });
    $('reset').addEventListener('click', () => {
      Object.assign(st, { recipe: 'full', week: 0, spent: 0, r: null });
      $('m').value = '500'; render(); buttons[0].focus();
    });
    addEventListener('resize', () => { if (st.r) render(); });
    trained.hidden = true;
  }

  grow();
  sign();
})();
