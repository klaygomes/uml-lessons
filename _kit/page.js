(() => {
  const WORDS = Object.assign({"step_through": "Step through the figure", "count": "{at} of {total}", "back": "Back", "next": "Next", "replay": "Replay the animation", "replay_label": "Replay the animation: {title}", "figure": "figure", "just_tell": "Just tell me", "read_it": "Read it with me", "close": "Close", "read_label": "Read the formula step by step", "copy_program": "Copy the program", "copied": "Copied", "copy_failed": "Copy did not work", "formula_parts": "The formula. Use the arrow keys to hear about each part.", "stuck": "I’m stuck, show me anyway", "stuck_sure": "Press again to open it. The lab stays right here.", "show_working": "Show the working", "opened": "You have fixed it, so this part is open to read.", "read_nth": "Read the {nth} formula with me", "ordinals": ["first", "second", "third", "fourth", "fifth", "sixth"]}, window.UI?.page);
  const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, key) => values[key]);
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
    const back = make('button', { type: 'button', textContent: WORDS.back });
    const next = make('button', { type: 'button', textContent: WORDS.next });
    const count = make('span', { className: 'k-count' });
    const note = make('p', { className: 'k-note-line' });
    note.setAttribute('aria-live', 'polite');
    const controls = make('div', { className: 'k-stepper' });
    controls.setAttribute('role', 'group');
    controls.setAttribute('aria-label', WORDS.step_through);
    controls.append(back, count, next, note);
    let at = 0;
    const show = () => {
      figs.forEach(fig => fig.querySelectorAll('[data-motion-item]').forEach(item => item.classList.toggle('k-unseen', Number(item.dataset.step) > at + 1)));
      note.innerHTML = notes[at];
      count.textContent = fill(WORDS.count, { at: at + 1, total: notes.length });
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
    b.type = 'button'; b.className = 'k-replay quiet'; b.textContent = WORDS.replay;
    b.setAttribute('aria-label', fill(WORDS.replay_label, { title: figs[0].querySelector('title')?.textContent || WORDS.figure }));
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
      hints: reactions, explain: reactions[right], plain: true, reveal: WORDS.just_tell,
      onSolved: () => held.forEach(node => node.classList.remove('k-concealed')),
    });
  });
  document.querySelectorAll('[data-reader]').forEach((box, number) => {
    const make = (tag, props) => Object.assign(document.createElement(tag), props);
    const list = box.querySelector('.k-reader-steps');
    const steps = [...list.children];
    const key = box.dataset.reader;
    const math = key ? document.querySelector(`[data-reader-math="${key}"]`) : box.querySelector('.k-reader-math');
    const areas = key ? [math, box] : [box];
    const every = selector => areas.flatMap(area => [...area.querySelectorAll(selector)]);
    const open = make('button', { type: 'button', className: 'k-reader-open quiet', textContent: box.dataset.order ? fill(WORDS.read_nth, { nth: WORDS.ordinals[box.dataset.order - 1] || box.dataset.order }) : WORDS.read_it });
    const back = make('button', { type: 'button', textContent: WORDS.back });
    const next = make('button', { type: 'button', textContent: WORDS.next });
    const close = make('button', { type: 'button', className: 'quiet', textContent: WORDS.close });
    const count = make('span', { className: 'k-count' });
    const live = make('p', { className: 'k-sr' });
    live.setAttribute('aria-live', 'polite');
    const controls = make('div', { className: 'k-reader-controls' });
    controls.setAttribute('role', 'group');
    controls.setAttribute('aria-label', WORDS.read_label);
    controls.append(back, count, next, close);
    if (key) box.prepend(open, controls, live);
    else math.after(open, controls, live);
    list.id = `reader-steps-${number + 1}`;
    open.setAttribute('aria-controls', list.id);
    let at = -1;
    const light = name => {
      every('.fp-lit').forEach(node => node.classList.remove('fp-lit'));
      const parts = name && name !== 'all' ? every(`.fp-${name}`) : [];
      parts.forEach(node => node.classList.add('fp-lit'));
      areas.forEach(area => area.classList.toggle('dimmed', parts.length > 0));
    };
    const rest = () => light(at < 0 ? null : steps[at].dataset.part);
    const show = (to, say = true) => {
      at = Math.min(Math.max(to, 0), steps.length - 1);
      steps.forEach((li, i) => li.classList.toggle('current', i === at));
      count.textContent = fill(WORDS.count, { at: at + 1, total: steps.length });
      back.setAttribute('aria-disabled', String(at === 0));
      next.setAttribute('aria-disabled', String(at === steps.length - 1));
      if (say) live.textContent = steps[at].textContent;
      rest();
    };
    const set = (opened, to = 0) => {
      box.classList.toggle('open', opened);
      open.setAttribute('aria-expanded', String(opened));
      if (opened) show(to);
      else { at = -1; live.textContent = ''; rest(); }
    };
    open.addEventListener('click', () => { set(true); next.focus({ preventScroll: true }); });
    close.addEventListener('click', () => { set(false); open.focus({ preventScroll: true }); });
    back.addEventListener('click', () => show(at - 1));
    next.addEventListener('click', () => show(at + 1));
    controls.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); show(at + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); show(at - 1); }
      if (e.key === 'Escape') close.click();
    });
    const nameOf = part => [...part.classList].find(c => c.startsWith('fp-') && c !== 'fp-lit').slice(3);
    const partAt = node => {
      const part = node.closest?.('.fp');
      return part && areas.some(area => area.contains(part)) ? nameOf(part) : null;
    };
    const formula = math.querySelector('.k-reader-formula');
    const inked = part => {
      const range = document.createRange(), boxes = [];
      for (const node of [part, ...part.querySelectorAll('*')]) {
        if (node.matches('.pstrut, .katex-strut, .strut, .vlist-s')) continue;
        if (node.matches('svg, .frac-line')) boxes.push(node.getBoundingClientRect());
        for (const text of node.childNodes) {
          if (text.nodeType !== Node.TEXT_NODE || !text.nodeValue.replace(/\u200b/g, '').trim() || node.closest('.katex-mathml')) continue;
          range.selectNodeContents(text);
          boxes.push(range.getBoundingClientRect());
        }
      }
      return boxes.filter(r => r.width && r.height);
    };
    const around = boxes => new DOMRect(Math.min(...boxes.map(r => r.left)), Math.min(...boxes.map(r => r.top)),
      Math.max(...boxes.map(r => r.right)) - Math.min(...boxes.map(r => r.left)), Math.max(...boxes.map(r => r.bottom)) - Math.min(...boxes.map(r => r.top)));
    const holds = (r, x, y, pad = 0) => x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad;
    const under = (x, y) => {
      const found = [...formula.querySelectorAll('.katex-html .fp')].map(part => {
        const boxes = inked(part);
        if (!boxes.length) return null;
        const all = around(boxes), grow = Math.max(0, 24 - Math.min(all.width, all.height)) / 2;
        const rank = boxes.some(r => holds(r, x, y)) ? 0 : holds(all, x, y) ? 1 : holds(all, x, y, grow) ? 2 : 3;
        return { part, rank, size: all.width * all.height };
      }).filter(p => p && p.rank < 3);
      return found.sort((a, b) => a.rank - b.rank || a.size - b.size)[0]?.part;
    };
    const words = part => {
      const step = steps.find(li => li.dataset.part === nameOf(part));
      if (!step) return null;
      part.tipBox = () => around(inked(part));
      part.tipAbove = true;
      return [make('div', { className: 'k-part-tip' })].map(tip => { tip.append(...[...step.children].map(node => node.cloneNode(true))); return tip; });
    };
    const tell = (part, delay) => {
      const said = part && words(part);
      if (said) window.Tip?.show(part, said, delay);
      return Boolean(said);
    };
    formula.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const part = under(e.clientX, e.clientY);
      if (part) { light(nameOf(part)); tell(part, 80); } else { rest(); window.Tip?.leave(); }
    });
    formula.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { rest(); window.Tip?.leave(); } });
    formula.addEventListener('click', e => {
      const part = under(e.clientX, e.clientY);
      const name = part ? nameOf(part) : null;
      const step = steps.findIndex(li => li.dataset.part === name);
      if (box.classList.contains('open')) { if (step >= 0) show(step); }
      else set(true, Math.max(step, 0));
      if (part) { e.stopPropagation(); window.Tip?.hide(); light(name); tell(part); }
    });
    const source = () => box.querySelector('pre.k-src');
    source()?.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const name = partAt(e.target); if (name) light(name); else rest(); });
    source()?.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') rest(); });
    source()?.addEventListener('click', e => {
      const name = partAt(e.target);
      const step = steps.findIndex(li => li.dataset.part === name);
      if (!box.classList.contains('open')) light(name); else if (step >= 0) show(step);
    });
    let spot = -1;
    formula.tabIndex = 0;
    formula.setAttribute('role', 'group');
    formula.setAttribute('aria-label', WORDS.formula_parts);
    formula.addEventListener('keydown', e => {
      const parts = [...formula.querySelectorAll('.katex-html .fp')].filter(part => steps.some(li => li.dataset.part === nameOf(part)));
      const way = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!way || !parts.length) return;
      e.preventDefault();
      spot = (spot < 0 && way < 0 ? parts.length - 1 : spot + way + parts.length) % parts.length;
      light(nameOf(parts[spot]));
      window.Tip?.hide();
      tell(parts[spot]);
      live.textContent = steps.find(li => li.dataset.part === nameOf(parts[spot])).textContent;
    });
    formula.addEventListener('blur', () => { spot = -1; rest(); window.Tip?.leave(); });
    const program = source();
    if (program && navigator.clipboard) {
      const copy = make('button', { type: 'button', className: 'k-copy quiet', textContent: WORDS.copy_program });
      copy.addEventListener('click', () => navigator.clipboard.writeText(`${program.textContent}\n`).then(() => { copy.textContent = WORDS.copied; }, () => { copy.textContent = WORDS.copy_failed; }));
      program.after(copy);
    }
    areas.forEach(area => area.classList.add('live'));
    open.setAttribute('aria-expanded', 'false');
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
    const stuck = document.createElement('button');
    stuck.type = 'button'; stuck.className = 'k-stuck'; stuck.textContent = WORDS.stuck; stuck.setAttribute('aria-live', 'polite');
    body.before(stuck);
    let sure = false;
    const calm = () => { sure = false; stuck.textContent = WORDS.stuck; };
    const reveal = () => { body.hidden = false; stuck.hidden = true; if (button) button.hidden = true; box.querySelector('.k-working-note').hidden = true; };
    stuck.addEventListener('click', e => {
      if (e.detail > 1) return;
      if (!sure) { sure = true; stuck.textContent = WORDS.stuck_sure; return; }
      reveal(); body.focus();
    });
    stuck.addEventListener('blur', calm);
    stuck.addEventListener('keydown', e => { if (e.key === 'Escape') calm(); });
    if (button) button.addEventListener('click', () => { reveal(); body.focus(); });
    document.addEventListener('k:solved', e => {
      if (e.detail !== box.dataset.unlock) return;
      if (!button) { reveal(); return; }
      if (!button.disabled) return;
      stuck.hidden = true;
      button.disabled = false;
      button.textContent = button.dataset.ready || WORDS.show_working;
      box.querySelector('.k-working-note').textContent = box.dataset.opened || WORDS.opened;
    });
  });

  const VERDICT = '[aria-live], [role="status"], output, .k-feedback, .readout';
  const phone = matchMedia('(max-width: 720px)'), still = matchMedia('(prefers-reduced-motion: reduce)');
  let watching;
  document.addEventListener('click', e => {
    const button = e.target.closest('button'), lab = button?.closest('.lab, .act2');
    if (!lab || !phone.matches || button.closest('.k-runbox, .k-reader')) return;
    watching?.();
    const changed = new Set();
    let quiet;
    const observer = new MutationObserver(records => {
      for (const { target, addedNodes } of records) {
        for (const node of [target, ...addedNodes]) {
          const element = node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement;
          const found = element?.closest(VERDICT) || element?.querySelector(VERDICT);
          if (found && lab.contains(found)) changed.add(found);
        }
      }
      clearTimeout(quiet);
      quiet = setTimeout(show, 200);
    });
    const late = setTimeout(() => show(), 1200);
    watching = () => { observer.disconnect(); clearTimeout(quiet); clearTimeout(late); };
    function show() {
      watching();
      const boxes = [...changed].filter(node => node.textContent.trim() && node.getClientRects().length).map(node => node.getBoundingClientRect()).filter(r => r.height > 1);
      if (!boxes.length || boxes.some(r => r.top < innerHeight - 24 && r.bottom > 0)) return;
      const first = boxes.filter(r => r.top > 0).sort((a, b) => a.top - b.top)[0];
      if (first) scrollBy({ top: Math.min(first.bottom - innerHeight + 24, first.top - 96), behavior: still.matches ? 'auto' : 'smooth' });
    }
    observer.observe(lab, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['hidden', 'class'] });
  }, true);
})();
