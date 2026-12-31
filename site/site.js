(() => {
  const html = document.documentElement;
  const WORDS = Object.assign({"placeholder": "What do you need?", "search_course": "Search the course", "close": "Close", "search": "Search", "result": "Lesson {n}: {title}", "nothing": "Nothing here. Maybe another word?", "not_loaded": "The search list did not load.", "formally": "Formally"}, window.UI?.site);
  const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, key) => values[key]);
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
    const input = el('input', { type: 'text', placeholder: WORDS.placeholder, autocomplete: 'off' });
    input.setAttribute('aria-label', WORDS.search_course);
    const close = el('button', { type: 'button', className: 'quiet', textContent: WORDS.close });
    const form = el('form', {}, input, close);
    const list = el('ul');
    list.setAttribute('aria-live', 'polite');
    const box = el('dialog', { className: 'search-box' }, form, list);
    box.setAttribute('aria-label', WORDS.search);
    document.body.append(box);
    let loading;
    const load = () => loading ||= new Promise((done, fail) => {
      document.head.append(el('script', { src: `${root}/site/search-index.js?h=${Math.floor(Date.now() / 36e5)}`, onload: done, onerror: fail }));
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
      list.replaceChildren(...hits.slice(0, 30).map((h, i) => el('li', {}, el('a', { href: h.href, className: i ? '' : 'active' }, h.heading, el('span', { textContent: fill(WORDS.result, h) })))));
      if (wanted.length && !hits.length) list.replaceChildren(el('li', { className: 'none', textContent: WORDS.nothing }));
    };
    const open = () => { box.showModal(); input.focus(); load().then(show, () => list.replaceChildren(el('li', { className: 'none', textContent: WORDS.not_loaded }))); };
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

  const headOf = new Map();
  const partsOf = new Map();
  const symbolData = document.getElementById('symbol-tips');
  if (symbolData) {
    const clean = node => (node?.textContent || '').replace(/\u200b/g, '').trim();
    const fontOf = node => ['mathcal', 'mathbb'].find(f => node.classList.contains(f)) || '';
    const itemOf = (word, font) => {
      if (word === '…') return { any: true };
      const [, base, mark, script] = word.match(/^(.+?)(?:([_^])(.+))?$/);
      return { font, base, mark, script };
    };
    const texKey = tex => tex.replace(/\s+/g, '').replace(/[,.;]+$/, '');
    const data = JSON.parse(symbolData.textContent);
    const whole = new Map(data.filter(s => s.tex).map(s => [texKey(s.tex), s]));
    const entries = data.filter(s => s.symbol).map(s => {
      const words = s.symbol.split(/\s+/);
      const items = [];
      for (let i = 0; i < words.length; i++) {
        const font = words[i] === 'cal' || words[i] === 'bb' ? `math${words[i++]}` : '';
        items.push(itemOf(words[i], font));
      }
      return { ...s, items, defined: s.term && document.querySelector(`[data-defines*="${s.term}"]`) };
    });
    const sequences = entries.filter(e => e.items.length > 1).sort((a, b) => b.items.filter(i => !i.any).length - a.items.filter(i => !i.any).length);
    const singles = entries.filter(e => e.items.length === 1);

    const flatten = (node, atoms, scripts) => {
      for (const child of node.children) {
        if (child.matches('.katex-strut, .mspace, .pstrut, .vlist-s')) continue;
        const [base, script] = child.children;
        if (child.childElementCount === 2 && script.classList.contains('msupsub')) {
          atoms.push({ node: child, text: clean(base), font: fontOf(base), mark: script.querySelector('.vlist-t2') ? '_' : '^', script: clean(script) });
          const inner = [];
          scripts.push(inner);
          flatten(script, inner, scripts);
        } else if (!child.childElementCount || child.matches('.mopen, .mclose, .mrel, .mbin')) {
          if (clean(child)) atoms.push({ node: child, text: clean(child), font: fontOf(child) });
        } else flatten(child, atoms, scripts);
      }
    };
    const fits = (atom, item) => atom.text === item.base && atom.font === item.font && atom.mark === item.mark && (!item.mark || atom.script === item.script);
    const matchAt = (atoms, at, items, used) => {
      let i = at;
      for (let k = 0; k < items.length; k++) {
        if (items[k].any) {
          for (let depth = 0, taken = 0; i < atoms.length && !(depth === 0 && fits(atoms[i], items[k + 1])); i++) {
            if ('([{'.includes(atoms[i].text)) depth++;
            if (')]}'.includes(atoms[i].text)) depth--;
            if (depth < 0 || used.has(atoms[i]) || ++taken > 8) return -1;
          }
        } else if (i >= atoms.length || used.has(atoms[i]) || !fits(atoms[i++], items[k])) return -1;
      }
      return i;
    };
    const find = math => {
      const main = [], scripts = [], used = new Set(), hits = [];
      math.querySelectorAll(':scope > .katex-base').forEach(base => flatten(base, main, scripts));
      for (const entry of sequences) {
        for (const atoms of [main, ...scripts]) {
          for (let at = 0; at < atoms.length; at++) {
            const end = used.has(atoms[at]) ? -1 : matchAt(atoms, at, entry.items, used);
            if (end < 0) continue;
            const run = atoms.slice(at, end);
            run.forEach(atom => used.add(atom));
            hits.push({ entry, nodes: run.map(atom => atom.node) });
          }
        }
      }
      const [alone, ...more] = main.filter(atom => !',.;'.includes(atom.text));
      const single = alone && !more.length && !used.has(alone) && singles.find(e => fits(alone, e.items[0]));
      if (single) hits.push({ entry: single, nodes: [alone.node] });
      return hits.sort((a, b) => (a.nodes[0].compareDocumentPosition(b.nodes[0]) & Node.DOCUMENT_POSITION_PRECEDING ? 1 : -1));
    };

    const wrap = nodes => {
      const chosen = new Set(nodes);
      const skip = node => node.matches('.katex-strut, .mspace, .pstrut, .vlist-s');
      for (let grew = true; grew;) {
        grew = false;
        for (const node of chosen) {
          const parent = node.parentElement;
          if (!parent.matches('.mord, .minner') || ![...parent.children].every(c => chosen.has(c) || skip(c))) continue;
          [...parent.children].forEach(c => chosen.delete(c));
          chosen.add(parent);
          grew = true;
          break;
        }
      }
      const inOrder = [...chosen].sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_PRECEDING ? 1 : -1));
      const wrappers = [];
      for (const node of inOrder) {
        if (wrappers.some(w => w.contains(node))) continue;
        const run = [node];
        for (let next = node.nextElementSibling; next; next = next.nextElementSibling) {
          if (chosen.has(next)) run.push(next);
          else if (!(next.matches('.mspace') && chosen.has(next.nextElementSibling))) break;
          else run.push(next);
        }
        const wrapper = document.createElement('span');
        node.before(wrapper);
        wrapper.append(...run);
        wrappers.push(wrapper);
      }
      for (const wrapper of wrappers.slice(0, -1)) {
        const after = [];
        for (let next = wrapper.nextElementSibling; next; next = next.nextElementSibling) after.push(next);
        if (after.every(node => node.matches('.mspace'))) wrapper.append(...after);
      }
      return wrappers;
    };

    const seen = new Map();
    for (const math of document.querySelectorAll('main .katex-html')) {
      if (math.closest('.katex-display')?.nextElementSibling?.matches('.k-formula-tip')) continue;
      if (math.closest('h1, h2, h3, h4, .k-formals, .lab, .k-reader-formula, .k-reader-math > .display-math, .k-reader-steps, .k-guess-options, button, figure, nav')) continue;
      const named = whole.get(texKey(math.parentElement.querySelector('annotation').textContent));
      const bases = [...math.querySelectorAll(':scope > .katex-base')];
      const tall = Boolean(math.querySelector('.mfrac'));
      const all = named && (tall ? bases : bases.flatMap(base => [...base.children].filter(c => !c.matches('.katex-strut, .mspace'))));
      for (const { entry, nodes } of named ? [{ entry: named, nodes: all }] : find(math)) {
        const sequence = Boolean(entry.tex) || entry.items.length > 1;
        const scope = math.closest(sequence ? '.k-statement, .k-fold, section' : 'section') || document.body;
        if (!seen.has(scope)) seen.set(scope, new Set());
        if (seen.get(scope).has(entry.name)) continue;
        if (math.closest(`[data-defines*="${entry.term || '\u0000'}"]`)) continue;
        if (entry.new && entry.defined && (entry.defined.compareDocumentPosition(math) & Node.DOCUMENT_POSITION_PRECEDING)) continue;
        seen.get(scope).add(entry.name);
        const alone = entry.tex && math.closest('.display-math');
        const parts = alone ? [math] : sequence && !(entry.tex && tall) ? wrap(nodes) : nodes;
        parts.forEach((part, i) => {
          part.classList.add('term', i ? 'term-part' : 'term-symbol');
          Object.assign(part.dataset, { label: entry.label, tip: entry.tip, term: entry.name });
          headOf.set(part, parts[0]);
        });
        partsOf.set(parts[0], parts);
        const formula = math.closest('.katex');
        formula.tabIndex = 0;
        formula.dataset.symbols = '';
      }
    }
  }

  const wholeTips = new Map();
  for (const source of document.querySelectorAll('main .k-formula-tip')) {
    const math = source.previousElementSibling?.querySelector('.katex-html');
    if (!math || math.closest('button, .lab, .k-guess-options')) continue;
    math.classList.add('term', 'term-symbol');
    wholeTips.set(math, source);
    const formula = math.closest('.katex');
    formula.tabIndex = 0;
    formula.dataset.symbols = '';
  }

  let pop, owner, timer;
  const hide = () => {
    clearTimeout(timer);
    pop?.remove();
    owner?.removeAttribute('aria-describedby');
    pop = owner = null;
  };
  const place = (target) => {
    const boxes = target.tipBox ? [target.tipBox()] : (partsOf.get(target) || [target]).map(part => part.getBoundingClientRect());
    const left = Math.min(...boxes.map(b => b.left)), right = Math.max(...boxes.map(b => b.right));
    const at = { left, width: right - left, top: Math.min(...boxes.map(b => b.top)), bottom: Math.max(...boxes.map(b => b.bottom)) }, gap = 8;
    const width = pop.offsetWidth, height = pop.offsetHeight, view = html.clientWidth;
    pop.style.left = `${Math.max(gap, Math.min(at.left + at.width / 2 - width / 2, view - width - gap))}px`;
    const below = at.bottom + gap, above = at.top - height - gap;
    pop.style.top = `${Math.max(gap, (below + height <= innerHeight - gap && !(target.tipAbove && above >= gap)) || above < gap ? Math.min(below, innerHeight - height - gap) : above)}px`;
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
    return tips.map(t => {
      if (wholeTips.has(t)) return el('div', {}, ...wholeTips.get(t).cloneNode(true).childNodes);
      const box = el('div', {}, ...(t.dataset.label ? [el('strong', { textContent: t.dataset.label })] : []), t.dataset.tip);
      const formal = document.querySelector(`[data-formal="${CSS.escape(t.dataset.term)}"]`);
      if (formal) box.append(el('div', { className: 'tip-formal' }, el('b', { textContent: WORDS.formally }), ' ', ...formal.cloneNode(true).childNodes));
      return box;
    });
  };
  const open = (target, made) => {
    if (owner === target) return clearTimeout(timer);
    hide();
    const parts = made || content(target);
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
  const later = () => { clearTimeout(timer); timer = setTimeout(hide, 250); };
  const TIPPED = '.term, a.lesson-link, a[href^="#figure-"], .katex[data-symbols]';
  const rawTargetOf = e => (e.target instanceof Element ? e.target.closest(TIPPED) : null);
  const targetOf = e => headOf.get(rawTargetOf(e)) || rawTargetOf(e);
  document.addEventListener('pointerover', e => {
    const target = targetOf(e);
    if (!target || e.pointerType !== 'mouse') return;
    clearTimeout(timer);
    const around = owner && target !== owner && target.matches('.katex') && target.contains(owner);
    timer = setTimeout(() => open(target), around ? 500 : 120);
  });
  document.addEventListener('pointerout', e => { if (e.pointerType === 'mouse' && rawTargetOf(e) && !rawTargetOf(e).contains(e.relatedTarget)) later(); });
  document.addEventListener('focusin', e => { const target = targetOf(e); if (target && target.matches(':focus-visible')) open(target); });
  document.addEventListener('focusout', e => { if (targetOf(e) === owner) later(); });
  document.addEventListener('click', e => {
    const target = targetOf(e);
    if (target?.matches('.term, .katex[data-symbols]')) open(target);
    else if (!pop?.contains(e.target)) hide();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') hide(); });
  window.Tip = {
    show: (target, nodes, delay = 0) => { clearTimeout(timer); if (delay && owner !== target) timer = setTimeout(() => open(target, nodes), delay); else open(target, nodes); },
    leave: later,
    hide,
  };
  addEventListener('scroll', () => { if (pop && owner) place(owner); }, { passive: true });
  addEventListener('resize', hide);
})();
