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

`symbol` is matched against the rendered formula: a letter (`m`, `ε`, `∃`), optionally `cal ` or `bb ` before it, and optionally one `_x` or `^x`. `L_D` also matches a calligraphic D below. `term` delays the tip until that term has been defined. Limit a symbol with `only` unless the whole course uses it the same way (`series.md`, "Conventions every lesson keeps").
