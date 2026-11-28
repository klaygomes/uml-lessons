# Page builder brief

Fill `{N}` and `{FOLDER}` before sending, plus any known giveaways from the figures builder's report.

You are the page builder for lesson {N} of the course series in /Users/cleiton.loiola/personal/lessons/uml-shalev-shwartz.

Goal: build lesson {N}'s interactive page in `{FOLDER}/3-page/`. Models: the finished pages of earlier lessons (`*/3-page/`, newest first: `shell.html`, `lab.html`, `lab-act2.html`, `lab.js`, `build.py`). They show how to lock a prose passage with `working` until a prediction is answered or a lab is solved, and a tokenised `.katex` line-height override. Never edit other lessons' files or the figures.

Read first:
1. `/Users/cleiton.loiola/.claude/skills/klay-learning-ladder/SKILL.md` (Stage 3) and `references/page.md` there; follow it, including its checks.
2. `TASKS.md` sections "Visual tools", "The learner's rules", "How each lesson is made" (step 5), and the step 5 notes of earlier lessons.
3. `tokens.css`, `docs/design-tokens.md`, `lesson.css`, `_kit/README.md`, `_kit/page.py`, `_kit/page.js`, `_kit/page.css`, `_kit/lab.js`.
4. `{FOLDER}/1-prose.md` and `{FOLDER}/1-sheet.md` (lab spec and numbers).
5. The iwrzwr visual archive, `~/.local/share/klay-learning-ladder/iwrzwr-visual-archive/`. Pick the study whose motion fits the lab and that no other lesson uses (grep `*/3-page/lab.js` and `*/1-sheet.md` for names in use). Adapt its drawing code, keep its MIT notice, and name it in your report.

The lab must be earned:
- Predict before the reveal. Hide the answer until the prediction is made. Check that neither prediction is already answered by the prose above its lab, a section heading, or a figure.
- For prose that answers a prediction: lock it with `working` where that does not break the teaching flow; otherwise reword the prediction to something the prose does not show, computed exactly. Make sure the text right before each lab still reads well while anything above it is locked.
- The fix is never reachable by luck or by trying every option. Decide success from exact values where possible, and require the fewest resources (labels, rounds) within a small margin when a budget alone would pass everything.
- Early hints name the learner's own number, never the answer. Success also works under reduced motion.

Every claim about the book that the prose does not already state (in lab text, hints, feedback or success panels) is checked in the book PDF first: `pdftotext -f FIRST -l LAST "$HOME/Library/Mobile Documents/3L68KQB4HG~com~readdle~CommonDocuments/Documents/understanding-machine-learning-theory-algorithms.pdf" -`, with page ranges from `book/map.md`. List each such claim in your report with its page. The page itself never cites the book.

Any script that generates data or numbers the lab shows lives in the lesson folder (`{FOLDER}/3-page/` or `{FOLDER}/data/`), standard library where possible, otherwise with exact versions in `{FOLDER}/data/requirements.txt`, never only in the scratchpad.

Rules: every number computed and matching the sheet and prose; tokens only (no raw px or hex outside `tokens.css`, except the 520px breakpoint); canvas text at least 12px; no book references, no em dashes, curly quotes, no code comments except the MIT notice; KaTeX as in earlier lessons.

Checks (report the actual output):
```
python3 {FOLDER}/3-page/build.py
node ~/.claude/skills/klay-learning-ladder/scripts/fit.mjs {FOLDER}/3-page/3-page.html
~/.local/share/klay-learning-ladder/impeccable/skill/scripts/impeccable detect --json --scope type {FOLDER}/3-page/3-page.html   (then --scope layout; also run against the rendered file:// page)
python3 -I _kit/check_prose.py {FOLDER}
```
Drive both acts once in headless Chrome by script, one browser at a time. No judge agents, no agent-voice.

When every check passes, commit and push only `{FOLDER}/3-page` (and `{FOLDER}/data` if you added scripts there) following `docs/builder-git.md` (message `lesson {N}: page and lab`).

You own only `{FOLDER}/3-page/`. Propose exact prose and sheet changes in your report: the study name, number corrections with how you computed them, reworded predictions, and wording that disagrees with the lab or reads badly while locked.

Report: the study and why; act 1 and act 2 behaviour; check outputs; what you locked or reworded; proposed prose and sheet changes; the commit hash; open issues.
