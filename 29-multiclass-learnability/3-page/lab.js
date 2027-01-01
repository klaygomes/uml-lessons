(() => {
  const K = window.Kit, M = window.M29;
  const int = v => v.toLocaleString('en-US');
  const pct = v => `${(v * 100).toFixed(1)}%`;
  const el = (tag, text, cls) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; return e; };
  const finder = host => k => host.querySelector(`[data-k="${k}"]`);

  function shatterLab(host) {
    if (!host) return;
    const $ = finder(host);
    let st;
    const fresh = () => ({ r: 2, picks: [[], []], all: false });
    const names = f => f.map(v => M.FOLDERS[v - 1]).join(', ');

    function toggle(i, folder) {
      const p = st.picks[i], at = p.indexOf(folder);
      if (at >= 0) p.splice(at, 1);
      else { p.push(folder); if (p.length > 2) p.shift(); }
      st.all = false;
      render();
      host.querySelector(`[data-m="${i}"][data-f="${folder}"]`).focus();
    }

    function render() {
      const scores = M.SCORES[st.r];
      $('messages').replaceChildren(...scores.map((s, i) => {
        const row = el('div', undefined, 'l29-pick');
        row.setAttribute('role', 'group');
        row.setAttribute('aria-label', `Folders for the message scoring ${s}`);
        row.append(el('span', `Message scoring ${s}`), ...M.FOLDERS.map((name, f) => {
          const b = el('button', name);
          b.type = 'button'; b.dataset.m = i; b.dataset.f = f + 1;
          b.setAttribute('aria-pressed', String(st.picks[i].includes(f + 1)));
          b.addEventListener('click', () => toggle(i, f + 1));
          return b;
        }));
        return row;
      }));
      const ready = st.picks.every(p => p.length === 2);
      $('table').replaceChildren();
      let won = false;
      if (ready) {
        const cands = st.picks.map(p => [...p].sort());
        const mixes = M.mixtures(cands), good = mixes.filter(m => m.ok).length;
        won = good === mixes.length;
        const table = el('table'), head = el('tr');
        head.append(el('th', `Mix (${scores.join(', ')})`), el('th', 'Cut points that do it'));
        table.append(head, ...mixes.map(m => {
          const tr = el('tr'), td = el('td');
          if (m.ok) {
            const t = M.cuts(m.filing, scores);
            td.append(el('span', '✓ ', 'yes'), `${t[0]} and ${t[1]}`);
          } else td.append(el('span', '✗ ', 'no'), 'none: a higher score would get a lower folder');
          tr.append(el('td', names(m.filing)), td);
          return tr;
        }));
        $('table').append(table);
        if (won) $('say').textContent = 'All 4 mixes have a rule. These two messages are shattered.';
        else $('say').textContent = `${good} of ${mixes.length} mixes have a rule. Change a folder.`;
      } else $('say').textContent = 'Each message needs two folders.';
      if (st.all) {
        const s = M.search(st.r);
        $('say').textContent = `${s.count} of the ${s.total} ways give all 8 mixes. Here is why: for every mix to work, each message’s two folders must sit at or below the next message’s two. Three pairs stacked like that need four folders, and you have three.`;
      }
      $('third').hidden = !(st.r === 2 && won);
      $('all').hidden = !(st.r === 3 && ready && !st.all);
    }

    $('third').addEventListener('click', () => {
      st.r = 3; st.picks.splice(1, 0, []); render();
      host.querySelector('[data-m="1"][data-f="1"]').focus();
    });
    $('all').addEventListener('click', () => { st.all = true; render(); $('reset').focus(); });
    $('reset').addEventListener('click', () => { st = fresh(); render(); });
    st = fresh(); render();
  }

  function ermLab(host) {
    if (!host) return;
    const $ = finder(host);
    const ERMS = [['good', 'Good ERM: unseen stays in the inbox'], ['bad', 'Bad ERM: unseen gets a folder']];
    let st, stage = null, seed = 29;
    const fresh = () => ({ erm: 'bad', m: M.BUDGET, run: null });
    const code = K.code($('code'), 'learner = "{erm}"\nm = {m}');
    const up = v => `${(Math.ceil(v * 1000 - 1e-9) / 10).toFixed(1)}%`;
    const down = v => `${(Math.floor(v * 1000 + 1e-9) / 10).toFixed(1)}%`;

    function draw(s) {
      const run = st.run;
      if (!run) return;
      const cols = s.w < 560 ? 37 : 45, cell = s.w / cols, r = Math.max(2, cell * 0.32);
      for (let x = 0; x < M.QUIET; x++) {
        const cx = (x % cols + 0.5) * cell, cy = (Math.floor(x / cols) + 0.5) * cell;
        if (run.seen[x]) s.pen.dot(cx, cy, r, s.c.ink);
        else if (run.erm === 'bad') s.pen.dot(cx, cy, r, s.c.accent);
        else s.pen.ring(cx, cy, r, s.c.soft, 1);
      }
    }
    const height = w => { const cols = w < 560 ? 37 : 45; return Math.ceil(Math.ceil(M.QUIET / cols) * (w / cols)); };

    function sync() {
      $('erms').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.erm === st.erm)));
      $('m').value = st.m;
      $('m-out').textContent = int(st.m);
      code({ erm: st.erm, m: st.m });
    }

    function clear() {
      st.run = null;
      $('run').textContent = '';
      $('say').textContent = '';
      $('stage').hidden = true; $('key').hidden = true;
    }

    function train() {
      st.run = M.train(st.erm, st.m, seed++);
      const run = st.run;
      $('stage').hidden = false; $('key').hidden = false;
      if (!stage) stage = K.stage($('stage'), draw, { height });
      else stage.resize();
      $('stage').setAttribute('aria-label', `${run.count} of 999 quiet senders were seen in training.`);
      const line = st.m > M.BUDGET ? ` That is ${run.risk < M.EPS ? 'under' : 'over'} the 5% line. About 95 runs in 100 end under it with this many labels, and the budget is ${M.BUDGET}.` : '';
      $('run').textContent = `One run, ${st.erm === 'good' ? 'Good' : 'Bad'} ERM, ${int(st.m)} labels: 0 training mistakes, ${int(run.count)} of the 999 quiet senders seen, ${pct(run.risk)} of new mail misfiled today.${line}`;
    }

    function sign() {
      const k = st.m, v = M.judge(st.erm, k), say = $('say');
      clear();
      if (k > M.BUDGET) {
        say.textContent = `Not signed: ${int(k)} labels is over the budget of ${M.BUDGET}. Move the slider to ${M.BUDGET} or fewer.`;
        $('win').hidden = true;
        return;
      }
      if (v !== 'signed') $('win').hidden = true;
      if (v === 'signed' || v === 'spare') {
        const holds = `Whatever folder a user makes tomorrow, and however the mail is spread, the chance that Good ERM misfiles more than 5% after ${k} labels is at most ${up(M.miss(k))}.`;
        say.textContent = v === 'signed'
          ? `Signed. ${holds} The signature rests on the proof, not on any run.`
          : `The promise holds. ${holds} But your manager is paying for ${k} labels. Can you sign with fewer?`;
        if (v === 'signed') {
          $('win').hidden = false;
          $('win-text').textContent = `You signed on ${k} labels, about as few as this promise allows. Bad ERM with all 120 still hides at least ${down(M.floor(M.BUDGET))} of new mail, on every run. So what would it take?`;
          document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' }));
        }
      } else if (v === 'short') {
        say.textContent = `Not signed. Today Good ERM misfiles nothing, but the promise must cover any folder a user makes tomorrow. Give one just over 5% of the mail: the chance that all ${k} labels miss it can come close to ${up(M.miss(k))}, and then its mail is all misfiled. You may only risk 5%.`;
      } else {
        say.textContent = `Not signed. With ${k} labels, Bad ERM has seen at most ${k} of the 999 quiet senders. It hides the rest: at least ${down(M.floor(k))} of new mail, on every training run. More runs won’t help.`;
      }
    }

    const set = v => { st.m = Math.min(M.BUDGET, Math.max(M.MIN, v)); clear(); sync(); };
    $('erms').append(...ERMS.map(([key, label]) => {
      const b = el('button', label);
      b.type = 'button'; b.dataset.erm = key;
      b.addEventListener('click', () => { st.erm = key; st.m = Math.min(st.m, M.BUDGET); clear(); sync(); });
      return b;
    }));
    $('m').addEventListener('input', e => set(Number(e.target.value)));
    $('down').addEventListener('click', () => set(st.m - 1));
    $('up').addEventListener('click', () => set(st.m + 1));
    $('train').addEventListener('click', () => { $('say').textContent = ''; train(); });
    $('sign').addEventListener('click', sign);
    $('real').addEventListener('click', () => { clear(); st.erm = 'bad'; st.m = M.REAL; sync(); train(); $('run').scrollIntoView({ block: 'nearest' }); });
    $('reset').addEventListener('click', () => { st = fresh(); $('win').hidden = true; clear(); sync(); });
    st = fresh(); clear(); sync();

    K.ask($('ask'), {
      question: 'Both learners get every training message right. How many labels does Bad ERM need before it misfiles less than 5% of new mail, in 95 runs out of 100?',
      options: [['fewer', '120 are plenty'], ['some', 'A few hundred'], ['many', 'Several thousand']],
      right: 'many',
      hints: {
        fewer: 'Zero training mistakes says nothing about senders it never saw. Count how many senders 120 messages can show.',
        some: 'A few hundred messages bring only a few dozen quiet senders, because only one message in ten comes from them.',
      },
      explain: ' It keeps misfiling more than 5% until it has seen about half of the 999 quiet senders, and they write only one message in ten. Now pick a learner and sign with as few labels as you can.',
      onSolved: () => { $('body').hidden = false; },
      focusAfter: () => $('sign'),
    });
  }

  shatterLab(document.getElementById('lab'));
  ermLab(document.getElementById('lab2'));
})();
