# Design tokens

Every visual decision in the series lives in one file, `tokens.css` at the series root. Nothing else in the series hard-codes a colour, font, size or spacing value. To change the look of every lesson, edit `tokens.css` and rebuild.

```mermaid
flowchart LR
  T[tokens.css<br/>colours, fonts, type scale,<br/>spacing, layout, lines, motion] --> L[lesson.css<br/>base: body, headings, labs, tables]
  T --> K[_kit/page.css<br/>page components]
  T --> F[_kit/fig.css<br/>figure text and marks]
  T --> J[_kit/lab.js<br/>canvas text reads --font-ui and --font-mono]
  L --> P[NN-slug/3-page/3-page.html]
  K --> P
  F --> P
  J --> P
```

## Groups

| Group | Tokens | Change it to |
|---|---|---|
| Meaning | `--accent`, `--accent-ink`, `--accent-soft`, `--input`, `--input-soft`, `--ok`, `--ok-soft` | `--input` (blue) is what the reader controls, `--accent` (amber) is the result to notice and any wrong value, `--ok` (green) is a solved state only. Captions and lab texts name these hues, so keep amber amber, blue blue and green green |
| Page | `--paper`, `--panel` (figures, labs), `--paper-2`, `--ink`, `--ink-soft`, `--rule`, `--selection` | inside a figure or lab `--paper` is the panel colour |
| Course identity | `--brand`, `--brand-2`, `--lilac`, `--magenta`, `--yellow`, `--brand-fill`, `--tone-*` | taken from the STM32 course; `--brand-fill` is a background, `--brand` is text. Never use them to mean something inside a figure. The dark theme repeats the colour tokens at the bottom of the file |
| Code | `--code-bg`, `--code-text`, `--code-keyword`, `--code-string`, `--code-number`, `--code-function`, `--code-call`, `--code-builtin`, `--code-comment` (each 4.5:1 or better on `--code-bg` in both themes) | recolour syntax highlighting; the panel is dark in both themes; `_kit/highlight.py` tags Python with the standard library tokenizer and pseudocode by keyword |
| Fonts | `--font-body` (Literata), `--font-title` and `--font-ui` (Rubik), `--font-mono` (JetBrains Mono), `--font-math`; the `@font-face` rules at the top load them from `site/fonts/` | swap a family: change the file, the rule and the token together |
| Weights | `--weight-regular`, `--weight-medium`, `--weight-bold`, `--weight-title` | |
| Type scale | `--text-*` for every role (body, lead, h1, h2, h3, caption, ui, small, micro, table, code, math, figure text) | resize one role everywhere |
| Rhythm | `--leading-*`, `--tracking-*` | |
| Spacing | `--space-1` to `--space-20` on a 4 px base, and semantic spacing: `--space-block` (between blocks), `--space-section` (between sections), `--space-heading-after`, `--space-header-*`, `--space-lab`, `--space-cell-*`, `--space-gutter` | tighten or loosen the page by editing the semantic tokens, not the scale |
| Layout | `--layout-measure` and `--layout-breakout` (both 760 px: text, figures and labs share one column), `--layout-side`, `--layout-onpage`, `--layout-bar` | change the column or the side columns |
| Lines and corners | `--line-hair`, `--line-strong`, `--line-mark`, `--focus-ring`, `--radius-sm`, `--radius` | |
| Motion | `--motion-step` (one figure animation step) | |

## Phone

CSS cannot use a custom property inside a media query, so the phone breakpoint (520 px) is the one place a number repeats. Inside it, `tokens.css` only reassigns tokens (`--text-body`, `--text-table`, `--space-lab` and others); no rule changes there.

## Compatibility names

`--measure`, `--column`, `--block-gap` and `--section-gap` are aliases kept for lesson code written before the token file. New code uses the `--layout-*` and `--space-*` names.

## How it reaches a page

`_kit/page.py` copies `tokens.css` and `lesson.css` beside each built page, rewriting the font paths, and links `site/site.css`. `_kit/build-figures.mjs` inlines both files into each standalone figure file. The course home links the root files.

The breakpoints 1199, 991 and 640 px (page contents, chapter drawer, stacked banner) are written in `site/site.css`.
