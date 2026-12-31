export default k => [{
  name: 'steps', w: 720, h: 200, phone: { w: 360, h: 320 }, steps: 3,
  title: 'Three messages, two rules',
  desc: 'Three boxes that appear one after another: the messages, the rule that fits, the rule that fails.',
  caption: 'Amber is the result to notice, blue is what you control, green is solved.',
  notes: ['Start with the messages your users labelled.', 'One rule gets one of them wrong.', 'The other rule fits them all.'],
  body: (k, L) => {
    const box = (i, cls, name) => {
      const x = L.phone ? 30 : 30 + i * 230, y = L.phone ? 20 + i * 100 : 50;
      return k.step(i + 1, name, [k.rect(x, y, L.phone ? 300 : 200, 80, { cls }), k.text(x + 16, y + 46, name, { cls: 'k-name', anchor: 'start' })]);
    };
    return [box(0, 'k-box', 'the messages'), box(1, 'k-box-accent', 'one mistake'), box(2, 'k-box-ok', 'fits them all')];
  },
}];
