# Term tips

A `terms.yml` gives a word or a symbol its mark and its tip. Nothing is written in the lesson text.

| File | Holds | Who edits it |
|---|---|---|
| `NN-slug/terms.yml` | What lesson NN introduces or redefines | That lesson's author, and nobody else |
| `terms.yml` at the root | Entries for the whole course | The lead |

A lesson file has the same format, and `lesson:` may be left out: it is that lesson. An entry is in force from its lesson on, and a later entry for the same thing replaces it from there on. "The same thing" is the same word (the entry's name, whatever the case), the same `symbol:`, or the same `tex:`.

```yaml
label:
  kind: mail
  tip: "Which side of the line the message is on, +1 for junk and -1 for keep."
```

Put that in `09a-halfspaces-perceptron/terms.yml`, and lessons up to 8 keep their tip, while 9a and after show this one. To stop showing an old tip without a new one, add the entry with `only: ["N"]` naming the lessons where it is true. This also works when you don't want it to: an entry limited to your lesson hides the earlier tip for the same word in every later lesson. When an everyday word has the same spelling, `after: [um, num, pelo]` marks the term only right after one of those words (or when it stands alone in bold), and `not: [phrase]` leaves a phrase alone. If your meaning is a short detour, choose another word, or write a tip that's true from here on.

```mermaid
flowchart TD
  M[a mention] --> A{lesson that introduces the term, or later?}
  A -- no --> N[plain text]
  A -- yes --> B{in a heading, code, link, figure or lab?}
  B -- yes --> N
  B -- no --> C{paragraph writes the term in bold,<br/>or, in its own lesson, comes before that?}
  C -- yes --> N
  C -- no --> D{first one in this section?}
  D -- no --> N
  D -- yes --> T[marked, with a tip]
```

## An entry

```yaml
hypothesis class:
  also: [hypothesis classes]
  kind: idea
  lesson: 1
  tip: "Everything your users labelled, in the order it came in, without removing duplicates."
  formal: \(S \in (\mathcal X \times \mathcal Y)^m\): a finite sequence, not a set.
```

| Key | Meaning |
|---|---|
| `kind` | `idea` (a concept), `mail` (a thing from the mail room story), `symbol` |
| `lesson` | The lesson that introduces it, as in `series.md`. Left out in a lesson’s own file |
| `formal` | Optional. The exact version, one line, unquoted, math allowed, rendered by the build |
| `also` | Other spellings. A plain plural with `s` is found anyway |
| `not` | Phrases to leave alone, such as `"for example"` |
| `only` | A list of lessons the entry is limited to. Use it whenever the tip could be false somewhere else; `docs/revision-brief.md` says what to watch for |

Values are one line each. Lists use `[a, b]`. The file is read by a small parser, not a full YAML one.

## The two lines of a tip

The friendly line follows [Friendly means plain, not cute](style.md#friendly-means-plain-not-cute). The owner's sentence is the model:

> Everything your users labelled, in the order it came in, without removing duplicates.

It is complete on its own. A symbol's tip has no label above it.

The formal line shows under it, smaller, after "Formally". Write one only when it tells an advanced reader something new: the exact definition, the set it lives in, a condition, or the standard name. If it would only repeat the friendly line in symbols, leave it out. Every symbol in it is explained there or earlier in the course, and it points at nothing ahead. It shows only in the lesson that introduces the entry, because later lessons may define the thing more widely.

## Symbols

```yaml
"symbol ls":
  symbol: "L_S"
  term: empirical risk
  kind: symbol
  lesson: 1
  tip: "“L sub S”: the empirical risk."
```

**An underline on a lone piece of an expression is wrong whenever the reader would ask about the whole.** So each formula gets one of three treatments:

```mermaid
flowchart TD
  F[a formula] --> W{would the reader ask<br/>about the whole of it?}
  W -- yes --> T["tex: one tip on all of it"]
  W -- no --> P{has pieces that need a name?}
  P -- yes --> S["symbol: a sequence for each whole piece"]
  P -- no --> N[no mark: the text around it says it]
```

A single letter entry is marked only where it is the whole formula (`h_j`, `\mathcal D`). Inside a longer expression nothing is marked except sequences and whole-formula entries. `python3 _kit/check_terms.py` lists the formulas that are marked only in part, so each one is a decision somebody looked at.

### A tip for a whole display formula

Write it in the lesson, on the line right after the formula. No TeX in `terms.yml`.

```text
\[ ... \]
Tip: One or two plain sentences on what the whole line says.
Formal: (optional) the exact name or condition.
```

- One line each, with nothing between them and the formula. Inline math and bold work. It works inside folds, statements, answers and guesses.
- The page shows one dotted line under the whole formula, and none under pieces of it. The text never appears in the story; a screen reader reads it after the formula.
- Not for the `formula` blocks with their own steps.
- In a translation, translate the text and keep the words `Tip:` and `Formal:`.
- `python3 _kit/check_terms.py` notes every display formula that has no whole tip.

### A tip for a whole inline formula, or one that repeats

```yaml
"formula 1":
  tex: h: \mathcal X \to \mathcal Y
  kind: symbol
  lesson: 1
  only: ["1"]
  tip: "h takes any message (from X) and answers with a label (from Y)."
```

`tex` is the formula as written in the lesson, on one line and unquoted. Spaces and a closing comma or full stop do not count.

### A tip for a piece

`symbol` is matched against the rendered formula, not its TeX. It is one item or a sequence of items separated by spaces:

| Item | Matches |
|---|---|
| `m`, `ε`, `∃`, `∼`, `→`, `=`, `[` | that character |
| `cal D`, `bb P` | the calligraphic or blackboard letter |
| `L_S`, `x_F`, `cal D^m` | a letter with one subscript or superscript, written as the glyphs appear (`L_D` also matches a calligraphic D below) |
| `…` | inside a sequence, up to eight items with balanced brackets, until the item written after it |

```yaml
"symbol sample":
  symbol: "S ∼ cal D^m"
  kind: symbol
  lesson: 1
  tip: "..."
```

```mermaid
flowchart LR
  F[formula] --> S[sequences,<br/>longest first] --> O[single symbols<br/>on what is left] --> M[mark, one tip each]
```

- A matched sequence gets one tip and one underline, and nothing inside it is marked on its own.
- A single symbol is marked once per section, and only when it is the whole formula. A whole-formula tip counts like a sequence. A sequence is marked once per section, fold and statement, and also matches inside a subscript, such as under `ℙ`.
- `term` (single symbols) delays the tip until that term has been defined. A sequence has none, so it is explained even where the text introduces it.
- Limit an entry with `only` unless the whole course uses it the same way (`series.md`, "Conventions every lesson keeps").
- A full run of `node _kit/check_look.mjs` reports a symbol entry that matches nothing.

### Words that mean something slightly different in each lesson

"Certificate" is one. The entry in lesson 20 is worded to be true everywhere after it: "A claim that is proved, not just measured. The proof says when it holds, and it may allow for a rare unlucky draw." Don't add your own unless yours is just as general.
