(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const shown = fig => getComputedStyle(fig).display !== 'none';
  const endOf = fig => Math.max(0, ...fig.getAnimations({ subtree: true }).map(a => Number(a.effect.getComputedTiming().endTime) || 0));
  function play(holder) {
    const figs = [...holder.querySelectorAll('svg.k-fig[data-motion-root]')];
    clearTimeout(holder.kDone);
    figs.forEach(fig => {
      fig.classList.remove('k-done', 'k-wait');
      if (!shown(fig)) { fig.classList.add('k-done'); return; }
      fig.classList.add('k-reset'); fig.getBoundingClientRect(); fig.classList.remove('k-reset');
    });
    const end = Math.max(0, ...figs.filter(shown).map(endOf));
    holder.kDone = setTimeout(() => figs.forEach(fig => fig.classList.add('k-done')), end + 100);
  }
  const holders = [...document.querySelectorAll('figure.k-figure')].filter(h => h.querySelector('svg.k-fig[data-motion-root]'));
  const seen = 'IntersectionObserver' in window && new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting && e.intersectionRatio >= 0.4) { seen.unobserve(e.target); play(e.target); }
  }), { threshold: [0, 0.4] });
  const stepped = holder => {
    const figs = [...holder.querySelectorAll('svg.k-fig[data-motion-root]')];
    const list = holder.querySelector('.k-notes');
    const notes = [...list.children].map(li => li.innerHTML);
    const make = (tag, props) => Object.assign(document.createElement(tag), props);
    const back = make('button', { type: 'button', textContent: 'Back' });
    const next = make('button', { type: 'button', textContent: 'Next' });
    const count = make('span', { className: 'k-count' });
    const note = make('p', { className: 'k-note-line' });
    note.setAttribute('aria-live', 'polite');
    const controls = make('div', { className: 'k-stepper' });
    controls.setAttribute('role', 'group');
    controls.setAttribute('aria-label', 'Step through the figure');
    controls.append(back, count, next, note);
    let at = 0;
    const show = () => {
      figs.forEach(fig => fig.querySelectorAll('[data-motion-item]').forEach(item => item.classList.toggle('k-unseen', Number(item.dataset.step) > at + 1)));
      note.innerHTML = notes[at];
      count.textContent = `${at + 1} of ${notes.length}`;
      back.setAttribute('aria-disabled', String(at === 0));
      next.setAttribute('aria-disabled', String(at === notes.length - 1));
    };
    const move = by => { at = Math.min(Math.max(at + by, 0), notes.length - 1); show(); };
    back.addEventListener('click', () => move(-1));
    next.addEventListener('click', () => move(1));
    controls.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); move(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); move(-1); }
    });
    figs.forEach(fig => fig.classList.add('k-done'));
    list.hidden = true;
    list.before(controls);
    show();
  };
  holders.filter(h => h.dataset.kind === 'stepped').forEach(stepped);
  holders.filter(h => h.dataset.kind !== 'stepped').forEach(holder => {
    const figs = [...holder.querySelectorAll('svg.k-fig[data-motion-root]')];
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'k-replay quiet'; b.textContent = 'Replay the animation';
    b.setAttribute('aria-label', `Replay the animation: ${figs[0].querySelector('title')?.textContent || 'figure'}`);
    b.addEventListener('click', () => play(holder));
    holder.append(b);
    if (reduced.matches || !seen) { figs.forEach(fig => fig.classList.add('k-done')); return; }
    figs.forEach(fig => fig.classList.add('k-wait'));
    seen.observe(holder);
  });

  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'), target = a && document.getElementById(a.getAttribute('href').slice(1));
    if (!target) return;
    const focusable = target.matches('a, button, input, [tabindex]') ? target : target.querySelector('h2') || target;
    if (!focusable.hasAttribute('tabindex') && !focusable.matches('a, button, input')) focusable.tabIndex = -1;
    requestAnimationFrame(() => focusable.focus({ preventScroll: true }));
  });

  if (window.Kit) document.querySelectorAll('[data-guess]').forEach(box => {
    const list = box.querySelector('.k-guess-options');
    const items = [...list.children];
    const held = [...box.querySelectorAll(':scope > .k-guess-reveal'), ...document.querySelectorAll(`[data-held="${box.dataset.guess}"]`)];
    const part = name => Object.fromEntries(items.map((li, i) => [String(i), li.querySelector(name)]));
    const labels = part('.k-guess-label'), reactions = part('.k-guess-reaction');
    const right = String(items.findIndex(li => li.hasAttribute('data-right')));
    const root = document.createElement('div');
    list.replaceWith(root);
    held.forEach(node => node.classList.add('k-concealed'));
    Kit.ask(root, {
      labelledBy: box.querySelector('.k-guess-q').id, options: Object.entries(labels), right,
      hints: reactions, explain: reactions[right], plain: true, reveal: 'Just tell me',
      onSolved: () => held.forEach(node => node.classList.remove('k-concealed')),
    });
  });
  const uncover = () => {
    const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    let node = target?.closest('.k-concealed');
    if (!node) return;
    while (node) { node.classList.remove('k-concealed'); node = node.parentElement.closest('.k-concealed'); }
    target.scrollIntoView();
  };
  addEventListener('hashchange', uncover);
  uncover();

  document.querySelectorAll('.k-working').forEach(box => {
    const button = box.querySelector('.k-working-open'), body = box.querySelector('.k-working-body');
    const reveal = () => { body.hidden = false; if (button) button.hidden = true; box.querySelector('.k-working-note').hidden = true; };
    if (button) button.addEventListener('click', () => { reveal(); body.focus(); });
    document.addEventListener('k:solved', e => {
      if (e.detail !== box.dataset.unlock) return;
      if (!button) { reveal(); return; }
      if (!button.disabled) return;
      button.disabled = false;
      button.textContent = 'Show the working';
      box.querySelector('.k-working-note').textContent = box.dataset.opened || 'You have fixed it, so this part is open to read.';
    });
  });
})();
