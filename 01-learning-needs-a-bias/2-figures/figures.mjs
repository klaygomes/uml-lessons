export default k => {
  const { g, path, rect, text, arrow, box, step, range } = k;
  const xmark = (x, y, r = 4.5) => g({ cls: 'k-cross' }, path(`M${x - r} ${y - r}L${x + r} ${y + r}M${x + r} ${y - r}L${x - r} ${y + r}`, { cls: 'k-mark-bad' }));
  const bits = i => i.toString(2).padStart(4, '0');
  const ORDER = { '1111': 1, '0000': 2, '1110': 3, '1011': 4, '0001': 5, '0100': 6, '1101': 7, '0010': 8 };
  const SEEN = Object.keys(ORDER);
  const junk = m => m[0] === '1';

  const messages = L => {
    const ph = L.phone;
    const cw = ph ? 82 : 140, chh = 76, x0 = ph ? 16 : 80, y0 = 16;
    const cells = range(0, 15).map(i => {
      const m = bits(i), x = x0 + (i & 3) * cw, y = y0 + (i >> 2) * chh, cx = x + cw / 2;
      const seen = m in ORDER, j = junk(m);
      return g({},
        rect(x + 3, y + 3, cw - 6, chh - 6, { cls: seen ? 'l1-seen' : 'l1-unseen', rx: 4 }),
        seen ? text(x + 8, y + 18, String(ORDER[m]), { anchor: 'start', cls: 'k-num-input', style: 'font-size:12px' }) : '',
        text(cx, y + 31, m, { cls: 'k-num', style: 'font-size:16px' }),
        text(cx, y + 49, j ? 'junk' : 'keep', { cls: j ? 'k-name' : 'k-label' }),
        !seen && j ? g({}, xmark(cx - 24, y + 62), text(cx - 14, y + 66, 'wrong', { anchor: 'start', cls: 'k-num-accent' })) : '');
    });
    const ky = y0 + 4 * chh + 32;
    const key = [
      g({}, rect(x0, ky - 10, 22, 14, { cls: 'l1-seen', rx: 3 }), text(x0 + 30, ky + 1, 'your users labelled it (1 to 8)', { anchor: 'start', cls: 'k-label' })),
      g({}, rect(x0, ky + 14, 22, 14, { cls: 'l1-unseen', rx: 3 }), text(x0 + 30, ky + 25, 'never seen', { anchor: 'start', cls: 'k-label' })),
      g({}, xmark(x0 + 11, ky + 45), text(x0 + 30, ky + 49, 'wrong: the memorizer says keep', { anchor: 'start', cls: 'k-label' })),
    ];
    return [cells, key];
  };

  const flip = L => {
    const ph = L.phone;
    const UNSEEN = ['0011', '0101', '0110', '0111', '1000', '1001', '1010', '1100'];
    const pitch = ph ? 42 : 66, x0 = ph ? 12 : 160, cw = pitch - 6, hit = 4;
    const cx = i => x0 + i * pitch + pitch / 2;
    const row = (y, flipped) => g({}, UNSEEN.map((m, i) => {
      const says = junk(m) && !(flipped && i === hit) ? 'junk' : 'keep';
      return g({},
        rect(cx(i) - cw / 2, y, cw, 36, { cls: i === hit ? 'l1-ring' : 'l1-seen', rx: 4 }),
        text(cx(i), y + 23, says, { cls: says === 'junk' ? 'k-name' : 'k-label', style: 'font-size:13px' }));
    }));
    const names = y => g({}, UNSEEN.map((m, i) => text(cx(i), y, m, { cls: i === hit ? 'k-num-accent' : 'k-tick' })));
    const yA = ph ? 78 : 48, yB = yA + (ph ? 118 : 92), end = yB + (ph ? 80 : 84);
    return [
      text(ph ? 180 : cx(3.5), 18, 'the 8 messages nobody labelled', { cls: 'k-tick' }),
      names(yA - 10),
      ph ? text(12, yA - 34, 'one survivor', { anchor: 'start', cls: 'k-name' }) : text(20, yA + 23, 'one survivor', { anchor: 'start', cls: 'k-name' }),
      row(yA, false),
      ph ? text(12, yB - 14, 'its twin', { anchor: 'start', cls: 'k-name' }) : text(20, yB + 23, 'its twin', { anchor: 'start', cls: 'k-name' }),
      row(yB, true),
      arrow(L.slug, [[cx(hit), yA + 40], [cx(hit), yB - 6]]),
      text(cx(hit) + 10, (yA + yB) / 2 + 22, 'flip this one', { anchor: 'start', cls: 'k-note' }),
      text(ph ? 180 : 360, end, '256 survivors make 128 twin pairs like this', { cls: 'k-name' }),
      text(ph ? 180 : 360, end + 24, 'so at 1000: 128 say junk, 128 say keep', { cls: 'k-tick' }),
    ];
  };

  const funnel = L => {
    const ph = L.phone;
    const x = ph ? 112 : 190, full = ph ? 172 : 400;
    const big = n => n.toLocaleString('en-US');
    const ry = r => 44 + r * 32;
    const row = r => g({},
      text(x - 12, ry(r) + 5, r ? `example ${r}` : 'at the start', { anchor: 'end', cls: 'k-label' }),
      rect(x, ry(r) - 10, Math.max(2, full / 2 ** r), 20, { cls: 'l1-bar', rx: 2 }),
      text(x + Math.max(2, full / 2 ** r) + 8, ry(r) + 5, big(2 ** (16 - r)), { anchor: 'start', cls: 'k-num' }));
    const mid = ph ? 180 : 360, y = ry(8) + 34, bw = ph ? 156 : 200;
    const finals = () => g({},
      text(mid, y + 6, 'ask the 256 about any unseen message', { cls: 'k-name' }),
      box(mid - bw - 8, y + 22, bw, 48, { name: '128 say junk' }),
      box(mid + 8, y + 22, bw, 48, { name: '128 say keep' }));
    return [
      text(ph ? 180 : x, 18, 'hypotheses that still fit', { anchor: ph ? 'middle' : 'start', cls: 'k-tick' }),
      row(0),
      range(1, 8).map(r => step(r, `example ${r}: ${big(2 ** (16 - r))} hypotheses still fit`,
        g({ anim: { k: 'in', d: 0.3 + (r - 1) * 0.7, len: 0.6 } }, row(r)))),
      step(8, 'the 256 left split 128 junk and 128 keep on every unseen message',
        g({ anim: { k: 'in', d: 6, len: 0.8 } }, finals())),
    ];
  };

  const bias = L => {
    const ph = L.phone;
    const chip0 = ph ? 172 : 380, pitch = ph ? 44 : 66, cw = pitch - 10;
    const ROWS = [
      ['before any example', 'four hypotheses', 'FLUN', ''],
      ['example 3: 1110, junk', 'N is 0, yet junk', 'FLU', 'N'],
      ['example 4: 1011, junk', 'L is 0, yet junk', 'FU', 'L'],
      ['example 7: 1101, junk', 'U is 0, yet junk', 'F', 'U'],
    ];
    const ry = r => 34 + r * 66;
    const row = r => {
      const [title, why, alive, out] = ROWS[r], y = ry(r);
      return g({},
        text(ph ? 10 : 40, y - 2, title, { anchor: 'start', cls: 'k-name', style: ph ? 'font-size:12px' : undefined }),
        text(ph ? 10 : 40, y + 18, why, { anchor: 'start', cls: 'k-tick' }),
        'FLUN'.split('').map((f, j) => {
          const x = chip0 + j * pitch, on = alive.includes(f);
          return g({},
            rect(x, y - 16, cw, 36, { cls: on ? 'l1-chip' : 'l1-chip-dead', rx: 4 }),
            on ? text(x + cw / 2, y + 7, f, { cls: 'k-name' }) : '',
            out === f ? xmark(x + cw / 2, y + 2, 7) : '');
        }));
    };
    const fy = ry(3) + 44;
    return [
      row(0),
      range(1, 3).map(r => step(r, `${ROWS[r][0]}: ${ROWS[r][3]} is out`,
        g({ anim: { k: 'in', d: 0.4 + (r - 1) * 1.2, len: 0.8 } }, row(r)))),
      step(4, 'only h F, the truth, is left, with true risk 0',
        g({ anim: { k: 'in', d: 4, len: 0.8 } },
          box(ph ? 10 : 40, fy, ph ? 340 : 640, 44, { cls: 'k-box-ok' }),
          text(ph ? 180 : 360, fy + 27, 'only F is left: the truth, true risk 0', { cls: 'k-name-ok' }))),
    ];
  };

  const taxonomy = L => {
    const ph = L.phone;
    const ROWS = [
      ['answers included?', [['supervised', true], ['reinforcement', false], ['unsupervised', false]]],
      ['who picks the examples?', [['helpful', false], ['indifferent nature', true], ['adversarial', false]]],
      ['can the learner ask?', [['passive', true], ['active', false]]],
      ['all at once, or as you go?', [['batch', true], ['online', false]]],
    ];
    const cell = (x, y, w, [name, focus]) => g({},
      rect(x, y, w, 40, { cls: focus ? 'l1-focus' : 'l1-cell', rx: 4 }),
      text(x + w / 2, y + 25, name, { cls: focus ? 'k-name' : 'k-label', style: ph ? 'font-size:12px' : 'font-size:14px' }));
    const x0 = ph ? 12 : 240, span = ph ? 336 : 456, gap = 8;
    const out = ROWS.map(([title, cells], r) => {
      const y = ph ? 36 + r * 80 : 16 + r * 56, w = (span - gap * (cells.length - 1)) / cells.length;
      return g({},
        text(ph ? 12 : 24, ph ? y - 10 : y + 25, title, { anchor: 'start', cls: 'k-name', style: 'font-size:14px' }),
        cells.map((c, i) => cell(x0 + i * (w + gap), y, w, c)));
    });
    const ky = ph ? 352 : 256;
    return [out, rect(x0, ky - 10, 22, 14, { cls: 'l1-focus', rx: 3 }), text(x0 + 30, ky + 1, 'where this course mostly lives', { anchor: 'start', cls: 'k-label' })];
  };

  const css = [
    '.k-fig .l1-seen { fill: var(--paper); stroke: var(--ink); stroke-width: 1.5; }',
    '.k-fig .l1-unseen { fill: var(--paper); stroke: var(--ink-soft); stroke-width: 1.2; stroke-dasharray: 4 3; }',
    '.k-fig .l1-ring { fill: none; stroke: var(--accent); stroke-width: 2.5; }',
    '.k-fig .l1-bar { fill: var(--ink-soft); }',
    '.k-fig .l1-chip { fill: var(--paper-2); stroke: var(--ink); stroke-width: 1.2; }',
    '.k-fig .l1-chip-dead { fill: none; stroke: var(--ink-soft); stroke-width: 1; stroke-dasharray: 3 3; }',
    '.k-fig .l1-cell { fill: var(--paper); stroke: var(--rule); stroke-width: 1; }',
    '.k-fig .l1-focus { fill: var(--input-soft); stroke: var(--ink); stroke-width: 1.5; }',
  ].join(' ');
  const fig = (name, size, title, desc, caption, body, steps = 0, notes) => ({
    name, notes, w: 720, h: size[0], phone: { w: 360, h: size[1] }, title, desc, caption, steps,
    eyebrow: 'Lesson 1 · learning needs a bias', css, body: (kk, L) => body(L),
  });

  const biasNotes = [
    'Example 3 is junk, but its N bit is 0. Out goes N.',
    'Example 4 is junk, but its L bit is 0. Out goes L.',
    'Example 7 is junk, but its U bit is 0. Out goes U.',
    'Only F never disagreed with a label.',
  ];
  return [
    fig('messages', [420, 420], 'All 16 messages, eight of them seen',
      'All 16 messages of the tiny world as a 4 by 4 grid. The eight your users labelled have a solid outline and their order number, the other eight a dashed one. Messages starting with 1 are junk, and the memorizer is wrong on the four unseen junk messages 1000, 1001, 1010 and 1100.',
      'All of the tiny world. A message is junk exactly when its first bit, “FREE”, is 1. Four unseen junk messages sail right past the memorizer.',
      messages),
    fig('funnel', [430, 430], 'Each new message halves the crowd',
      'Nine bars, one before any example and one after each of the eight: 65,536 hypotheses fit at the start and each example halves the number, down to 256. Asked about any unseen message, 128 of those say junk and 128 say keep.',
      'With every hypothesis allowed, each new message halves the crowd. After eight, 256 are still standing, and on any unseen message they split down the middle.',
      funnel, 8),
    fig('bias', [330, 330], 'Three examples throw out three hypotheses',
      'Four one-feature hypotheses, F, L, U and N. Example 3, 1110 junk, throws out N. Example 4, 1011 junk, throws out L. Example 7, 1101 junk, throws out U. Only F, the truth, is left, with true risk 0.',
      'Start with four instead of 65,536. A hypothesis is out as soon as its feature disagrees with a label, and by example 7 only the truth is left.',
      bias, 4, biasNotes),
    fig('flip', [300, 362], 'Flip one label, get a twin',
      'Two hypotheses that both fit the examples, shown only on the eight unseen messages. They agree everywhere except 1000, where one says junk and the other keep. The 256 survivors form 128 such pairs, so at 1000 half say junk and half say keep.',
      'Take any survivor and flip its label at 1000: you get another survivor. So they come in pairs, one junk and one keep.',
      flip),
    fig('taxonomy', [276, 372], 'Four ways to sort learning problems',
      "Four questions about a learning problem, each with its possible answers. This course mostly studies the highlighted ones: supervised, passive, indifferent nature (statistical), batch.",
      'Four questions, and where this course mostly lives: supervised, passive, statistical (nature as the teacher), batch.',
      taxonomy),
  ];
};
