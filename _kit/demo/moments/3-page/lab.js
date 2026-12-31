(() => {
  const root = document.querySelector('[data-demo]');
  if (!root) return;
  const slider = root.querySelector('input');
  const show = Kit.hold(root);
  const code = Kit.code(root.querySelector('[data-code]'), 'survivors = 2 ** (16 - {m})');
  const stage = Kit.stage(root.querySelector('canvas'), s => {
    const m = Number(slider.value);
    for (let i = 0; i < 16; i++) s.pen.rect(10 + i * (s.w - 20) / 16, 40, (s.w - 20) / 16 - 4, 40, i < m ? s.c.input : s.c.rule);
    s.pen.text('blue: the messages you labelled', 10, 110, { align: 'left', color: s.c.ink, size: 13 });
  }, { height: () => 130 });
  const update = () => {
    const m = Number(slider.value);
    root.querySelector('output').textContent = m;
    root.querySelector('[data-survivors]').textContent = (2 ** (16 - m)).toLocaleString('en-US');
    code({ m });
    stage.redraw();
  };
  slider.addEventListener('input', () => { show('touched'); update(); });
  update();
})();
