(() => {
  const html = document.documentElement;
  const el = (tag, props = {}, ...kids) => { const node = Object.assign(document.createElement(tag), props); node.append(...kids); return node; };

  const openTo = () => {
    const target = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (!target) return;
    let opened = false;
    for (let node = target; node; node = node.parentElement) {
      if (node.tagName === 'DETAILS' && !node.open) node.open = opened = true;
    }
    if (opened) target.scrollIntoView();
  };
  addEventListener('hashchange', openTo);
  openTo();
  let printed = [];
  addEventListener('beforeprint', () => {
    printed = [...document.querySelectorAll('main details:not([open])')];
    printed.forEach(d => { d.open = true; });
  });
  addEventListener('afterprint', () => printed.forEach(d => { d.open = false; }));
  document.addEventListener('click', e => {
    const link = e.target.closest?.('a[href*="#"]');
    if (link && link.hash === location.hash && link.pathname === location.pathname) requestAnimationFrame(openTo);
  });

  const bar = document.querySelector('.site-bar');
  const menu = document.querySelector('.menu-button');
  const side = document.getElementById('site-side');
  if (menu && side) {
    const scrim = el('div', { className: 'scrim' });
    document.body.append(scrim);
    const set = open => {
      document.body.classList.toggle('menu-open', open);
      menu.setAttribute('aria-expanded', String(open));
      if (open) (side.querySelector('a.current') || side.querySelector('a')).focus();
    };
    menu.addEventListener('click', () => set(!document.body.classList.contains('menu-open')));
    scrim.addEventListener('click', () => set(false));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { set(false); menu.focus(); } });
  }
  let last = 0;
  addEventListener('scroll', () => {
    const y = scrollY;
    if (bar && Math.abs(y - last) > 4) { bar.classList.toggle('away', y > last && y > 160 && !bar.contains(document.activeElement)); last = y; }
  }, { passive: true });

  const onPage = new Map([...document.querySelectorAll('.site-onpage a')].map(a => [a.getAttribute('href').slice(1), a]));
  if (onPage.size) {
    const sections = [...onPage.keys()].map(id => document.getElementById(id)).filter(Boolean);
    const mark = () => {
      const at = sections.filter(s => s.getBoundingClientRect().top < innerHeight * 0.3).pop() || sections[0];
      onPage.forEach((a, id) => a.classList.toggle('active', id === at.id));
    };
    addEventListener('scroll', mark, { passive: true });
    mark();
  }

  const searchButton = document.querySelector('.search-button');
  if (searchButton) {
    const root = searchButton.dataset.root;
    const input = el('input', { type: 'text', placeholder: 'What do you need?', autocomplete: 'off' });
    input.setAttribute('aria-label', 'Search the course');
    const close = el('button', { type: 'button', className: 'quiet', textContent: 'Close' });
    const form = el('form', {}, input, close);
    const list = el('ul');
    list.setAttribute('aria-live', 'polite');
    const box = el('dialog', { className: 'search-box' }, form, list);
    box.setAttribute('aria-label', 'Search');
    document.body.append(box);
    let loading;
    const load = () => loading ||= new Promise((done, fail) => {
      document.head.append(el('script', { src: `${root}/site/search-index.js`, onload: done, onerror: fail }));
    });
    let active = 0;
    const show = () => {
      const wanted = input.value.toLowerCase().match(/[^\s]+/g) || [];
      const hits = [];
      if (wanted.length) {
        for (const [n, title, href, sections] of window.SEARCH_INDEX || []) {
          for (const [slug, heading, words] of sections) {
            const head = ` ${title} ${heading}`.toLowerCase(), all = `${head} ${words}`;
            if (!wanted.every(w => all.includes(` ${w}`))) continue;
            hits.push({ score: wanted.filter(w => head.includes(` ${w}`)).length, n, title, heading, href: `${root}/${href}#${slug}` });
          }
        }
      }
      hits.sort((a, b) => b.score - a.score);
      active = 0;
      list.replaceChildren(...hits.slice(0, 30).map((h, i) => el('li', {}, el('a', { href: h.href, className: i ? '' : 'active' }, h.heading, el('span', { textContent: `Lesson ${h.n}: ${h.title}` })))));
      if (wanted.length && !hits.length) list.replaceChildren(el('li', { className: 'none', textContent: 'Nothing here. Maybe another word?' }));
    };
    const open = () => { box.showModal(); input.focus(); load().then(show, () => list.replaceChildren(el('li', { className: 'none', textContent: 'The search list did not load.' }))); };
    searchButton.addEventListener('click', open);
    close.addEventListener('click', () => box.close());
    box.addEventListener('click', e => { if (e.target === box || e.target.closest('a')) box.close(); });
    form.addEventListener('submit', e => { e.preventDefault(); list.querySelector('a.active')?.click(); });
    input.addEventListener('input', show);
    input.addEventListener('keydown', e => {
      const links = [...list.querySelectorAll('a')];
      if (!links.length || !['ArrowDown', 'ArrowUp'].includes(e.key)) return;
      e.preventDefault();
      active = (active + (e.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length;
      links.forEach((a, i) => a.classList.toggle('active', i === active));
      links[active].scrollIntoView({ block: 'nearest' });
    });
    document.addEventListener('keydown', e => {
      if (e.key === '/' && !box.open && !e.target.closest('input, textarea, select, [contenteditable]')) { e.preventDefault(); open(); }
    });
  }

  const symbolData = document.getElementById('symbol-tips');
  if (symbolData) {
    const clean = node => (node?.textContent || '').replace(/\u200b/g, '');
    const symbols = JSON.parse(symbolData.textContent).map(s => {
      const [, font, base, mark, script] = s.symbol.match(/^(cal |bb )?([^_^]+)(?:([_^])(.+))?$/);
      return { ...s, font: font ? `math${font.trim()}` : '', base, mark, script, defined: s.term && document.querySelector(`[data-defines*="${s.term}"]`) };
    });
    const seen = new Map();
    const fontOf = node => ['mathcal', 'mathbb'].find(f => node.classList.contains(f)) || '';
    for (const node of document.querySelectorAll('main .katex-html .mord, main .katex-html .mbin')) {
      if (node.childElementCount || node.closest('h1, h2, h3, h4, .lab, .k-guess-options, button, figure, nav, .msupsub')) continue;
      const scripts = node.nextElementSibling?.classList.contains('msupsub') ? node.nextElementSibling : null;
      const mark = !scripts ? undefined : scripts.querySelector('.vlist-t2') ? '_' : '^';
      const found = symbols.find(s => clean(node) === s.base && fontOf(node) === s.font && s.mark === mark && (!mark || clean(scripts) === s.script));
      if (!found) continue;
      const section = node.closest('section') || document.body;
      if (!seen.has(section)) seen.set(section, new Set());
      if (seen.get(section).has(found.symbol)) continue;
      if (node.closest(`[data-defines*="${found.term || '\u0000'}"]`)) continue;
      if (found.new && found.defined && (found.defined.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_PRECEDING)) continue;
      seen.get(section).add(found.symbol);
      const target = found.mark ? node.parentElement : node;
      target.classList.add('term', 'term-symbol');
      Object.assign(target.dataset, { label: found.label, tip: found.tip, term: found.name });
      const math = node.closest('.katex');
      math.tabIndex = 0;
      math.dataset.symbols = '';
    }
  }

  let pop, owner, timer;
  const hide = () => {
    clearTimeout(timer);
    pop?.remove();
    owner?.removeAttribute('aria-describedby');
    pop = owner = null;
  };
  const place = (target) => {
    const at = target.getBoundingClientRect(), gap = 8;
    const width = pop.offsetWidth, height = pop.offsetHeight, view = html.clientWidth;
    pop.style.left = `${Math.max(gap, Math.min(at.left + at.width / 2 - width / 2, view - width - gap))}px`;
    const below = at.bottom + gap, above = at.top - height - gap;
    pop.style.top = `${Math.max(gap, below + height <= innerHeight - gap || above < gap ? Math.min(below, innerHeight - height - gap) : above)}px`;
  };
  let copies = 0;
  const figureCopy = figure => {
    const copy = figure.querySelector('.diagram').cloneNode(true);
    const suffix = `-copy${++copies}`;
    const ids = [...copy.querySelectorAll('[id]')].map(n => n.id);
    copy.querySelectorAll('*').forEach(node => {
      for (const attribute of [...node.attributes]) {
        let value = attribute.value;
        for (const id of ids) {
          if (attribute.name === 'id' && value === id) value = id + suffix;
          else if (attribute.name.startsWith('aria-')) value = value.split(' ').map(v => (v === id ? id + suffix : v)).join(' ');
          else value = value.replace(`url(#${id})`, `url(#${id}${suffix})`).replace(new RegExp(`^#${id}$`), `#${id}${suffix}`);
        }
        if (value !== attribute.value) node.setAttribute(attribute.name, value);
      }
    });
    copy.querySelectorAll('.k-unseen').forEach(node => node.classList.remove('k-unseen'));
    copy.querySelectorAll('svg.k-fig').forEach(svg => { svg.classList.remove('k-wait'); svg.classList.add('k-done'); });
    return copy;
  };
  const content = target => {
    if (target.matches('a.lesson-link')) return [el('b', { className: 'tip-title', textContent: target.dataset.title }), target.dataset.lead];
    if (target.matches('a[href^="#figure-"]')) {
      const figure = document.getElementById(target.getAttribute('href').slice(1));
      return figure ? [figureCopy(figure)] : null;
    }
    const tips = target.matches('.katex') ? [...target.querySelectorAll('.term-symbol')] : [target];
    return tips.map(t => el('div', {}, el('strong', { textContent: t.dataset.label }), t.dataset.tip));
  };
  const open = target => {
    if (owner === target) return clearTimeout(timer);
    hide();
    const parts = content(target);
    if (!parts) return;
    owner = target;
    pop = el('div', { className: 'tip-pop', id: 'tip-pop' }, ...parts);
    pop.setAttribute('role', 'tooltip');
    if (target.matches('a[href^="#figure-"]')) pop.classList.add('figure-tip');
    pop.addEventListener('pointerenter', () => clearTimeout(timer));
    pop.addEventListener('pointerleave', later);
    document.body.append(pop);
    owner.setAttribute('aria-describedby', 'tip-pop');
    place(target);
  };
  const later = () => { clearTimeout(timer); timer = setTimeout(hide, 150); };
  const TIPPED = '.term, a.lesson-link, a[href^="#figure-"], .katex[data-symbols]';
  const targetOf = e => (e.target instanceof Element ? e.target.closest(TIPPED) : null);
  document.addEventListener('pointerover', e => {
    const target = targetOf(e);
    if (target && e.pointerType === 'mouse' && !target.matches('.katex')) { clearTimeout(timer); timer = setTimeout(() => open(target), 120); }
  });
  document.addEventListener('pointerout', e => { if (e.pointerType === 'mouse' && targetOf(e) && !targetOf(e).contains(e.relatedTarget)) later(); });
  document.addEventListener('focusin', e => { const target = targetOf(e); if (target && target.matches(':focus-visible')) open(target); });
  document.addEventListener('focusout', e => { if (targetOf(e) === owner) later(); });
  document.addEventListener('click', e => {
    const target = targetOf(e);
    if (target?.matches('.term')) open(target);
    else if (!pop?.contains(e.target)) hide();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') hide(); });
  addEventListener('scroll', () => { if (pop && owner) place(owner); }, { passive: true });
  addEventListener('resize', hide);
})();
