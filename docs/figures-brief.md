# Figures builder brief

Fill `{N}` (lesson number, e.g. 9a), `{FOLDER}` and `{SLOTS}` before sending.

You are the figures builder for lesson {N} of the course series in /Users/cleiton.loiola/personal/lessons/uml-shalev-shwartz.

Goal: build every figure for lesson {N} in `{FOLDER}/2-figures/`. Models: the finished figures of earlier lessons (`*/2-figures/`, newest first): steps for animation, token-only classes, `.phone.html` variants, `index.json`, viewBox 600 wide and 320 on phone. Never edit other lessons' files.

Read first:
1. `/Users/cleiton.loiola/.claude/skills/klay-learning-ladder/SKILL.md` (Stage 2) and `references/tools.md` there.
2. `TASKS.md` sections "Visual tools", "The learner's rules", "How each lesson is made" (step 4), and "Open items".
3. `tokens.css`, `docs/design-tokens.md`, `_kit/fig.mjs`, `_kit/fig.css`, `_kit/build-figures.mjs`, `_kit/README.md`.
4. `{FOLDER}/1-prose.md` (each `[[diagram:NAME]]` slot and its surrounding text) and `{FOLDER}/1-sheet.md` (numbers, figure notes). A figure never answers a question the prose asks above it or a lab prediction, and never names a term or symbol the prose has not explained by its slot.
5. diagram-design: `~/.local/share/klay-learning-ladder/diagram-design/skills/diagram-design/SKILL.md`. stack-diagram only for a system picture, with tokens in place of its fonts and colours. three.js only for a genuinely 3D idea, loaded from a CDN at an exact version.

Slots: {SLOTS}. One figure each, named exactly as the slot.

Rules:
- Kit primitives only; tokens only (no raw px or hex).
- `--accent` for the result to notice or a wrong value, `--ok` only for truth or success, `--input` only for learner control. Captions never name a colour.
- Readable in grayscale: series differ by line style or marker shape too.
- At most seven primary elements, one reading direction. Text never below 12px. Real subscripts or words, never "h U".
- Animate processes; the finished frame shows under reduced motion; run `verify-motion.py` on animated files.
- Every claim about the book that the prose does not already state (a definition, a theorem's statement, an example, a name, a constant) is checked in the book PDF before it goes into a figure: `pdftotext -f FIRST -l LAST "$HOME/Library/Mobile Documents/3L68KQB4HG~com~readdle~CommonDocuments/Documents/understanding-machine-learning-theory-algorithms.pdf" -`, with page ranges from `book/map.md`. List each such claim in your report with its page. The figure itself never cites the book.
- Any script that generates data or numbers a figure or lab shows lives in the lesson folder (`{FOLDER}/data/` or `{FOLDER}/3-page/`), standard library where possible, otherwise with exact versions in `{FOLDER}/data/requirements.txt`, never only in the scratchpad. Scratch checks may stay in the scratchpad.
- Every number comes from the sheet or prose, or from a script you run with `python3 -I` in your own folder under `/private/tmp/claude-502/-Users-cleiton-loiola/6e75637c-1553-4aef-a231-46f1845e9e46/scratchpad/`.
- No book references, no em dashes, no code comments.

Build and check: `node _kit/build-figures.mjs {FOLDER}/2-figures/figures.mjs`, then `self_check.py` and `verify-geometry.py` (under `~/.local/share/klay-learning-ladder/diagram-design`) on every `.html`. Render each in light and dark and fix collisions. Keep CPU modest (one browser at a time). No judge agents.

When every check passes, commit and push only `{FOLDER}/2-figures` (and `{FOLDER}/data` if you added scripts there) following `docs/builder-git.md` (message `lesson {N}: figures`).

You own only `{FOLDER}/2-figures/`. Report: per figure what it shows and whether it animates; check output; numbers and how you got them; exact differences from the sheet's figure notes; prose before `[[lab]]` or `[[lab-act2]]` that answers a prediction (line numbers); the commit hash; open issues.
