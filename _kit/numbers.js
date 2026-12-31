(() => {
  const SCOPE = '.lab, .act2, figure';
  const UNTOUCHED = 'pre, code, .code, .k-runbox, input, textarea, script, style, .katex, math, option:not([value])';
  const UNSPOKEN = UNTOUCHED.replace('input, textarea, ', '');
  const NAMED = /(?:[A-Za-z_]|\b(?:versão|version|Python|Pyodide|lição|seção|teorema|lema|corolário|lesson|section|theorem|lemma) )$/i;
  const LIST = /[\[{]\s*[−-]?\d[\d.]*(?:,\s*[−-]?\d[\d.]*)+\s*[\]}]/g;
  const POINT = /\(\s*[−-]?\d+(?:\.\d+)?(?:,\s+[−-]?\d+(?:\.\d+)?)+\s*\)/g;
  const spaced = text => text.replace(POINT, point => (point.includes('.') ? point.replace(/,\s+/g, '; ') : point));
  const brazilian = text => {
    const lists = [];
    const kept = String(text).replace(LIST, list => `\uE000${lists.push(list) - 1}\uE001`);
    return converted(spaced(kept)).replace(/\uE000(\d+)\uE001/g, (_, k) => lists[k]);
  };
  const converted = text => text.replace(/\d+(?:[.,]\d+)*/g, (number, at, all) => {
    if (NAMED.test(all.slice(0, at))) return number;
    if (/^[1-9]\d{0,2}(,\d{3})+(\.\d+)?$/.test(number)) return number.replace(/[.,]/g, mark => (mark === ',' ? '.' : ','));
    if (/^\d+\.\d+$/.test(number) && !/^[1-9]\d{0,2}\.\d{3}$/.test(number)) return number.replace('.', ',');
    return number;
  });
  const local = Number.prototype.toLocaleString;
  Number.prototype.toLocaleString = function (_, options) { return local.call(this, 'en-US', options); };
  for (const name of ['fillText', 'strokeText', 'measureText']) {
    const draw = CanvasRenderingContext2D.prototype[name];
    CanvasRenderingContext2D.prototype[name] = function (text, ...rest) { return draw.call(this, brazilian(text), ...rest); };
  }
  const SPOKEN = ['aria-label', 'aria-valuetext', 'title', 'data-text'];
  const relabel = element => {
    if (!element.closest(SCOPE) || element.closest(UNSPOKEN)) return;
    for (const name of SPOKEN) {
      const value = element.getAttribute(name);
      if (value && brazilian(value) !== value) element.setAttribute(name, brazilian(value));
    }
  };
  const rewrite = node => {
    const home = node.parentElement;
    if (!home || !home.closest(SCOPE) || home.closest(UNTOUCHED)) return;
    const said = brazilian(node.nodeValue);
    if (said !== node.nodeValue) node.nodeValue = said;
  };
  const visit = node => {
    if (node.nodeType === Node.TEXT_NODE) return rewrite(node);
    if (node.nodeType === Node.ELEMENT_NODE) [node, ...node.querySelectorAll('*')].forEach(relabel);
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) rewrite(walker.currentNode);
  };
  new MutationObserver(changes => changes.forEach(change => {
    if (change.type === 'attributes') relabel(change.target);
    else (change.type === 'characterData' ? [change.target] : [...change.addedNodes]).forEach(visit);
  })).observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: SPOKEN });
})();
