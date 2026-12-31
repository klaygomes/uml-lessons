# Term tips

`terms.yml` at the root gives a word or a symbol its mark and its tip. Nothing is written in the lesson text.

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
  tip: "One or two friendly sentences."
```

| Key | Meaning |
|---|---|
| `kind` | `idea` (a concept), `mail` (a thing from the mail room story), `symbol` |
| `lesson` | The lesson that introduces it, as in `series.md` |
| `also` | Other spellings. A plain plural with `s` is found anyway |
| `not` | Phrases to leave alone, such as `"for example"` |
| `only` | A list of lessons the entry is limited to |

Values are one line each. Lists use `[a, b]`. The file is read by a small parser, not a full YAML one.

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

### A tip for a whole formula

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
