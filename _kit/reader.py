"""The `::: formula` block: a formula read step by step, beside the Python that does the same."""
import html
import re
import subprocess
import sys

import highlight
import words

NAME = r"[a-z][a-z0-9-]*"
PART = re.compile(r"\\part\{(" + NAME + r")\}\{")
MARK = re.compile(r"<<(" + NAME + r")\||>>")
STEP = re.compile(r"^- (" + NAME + r")( \(no code\))?: +(.*)$")


def unmark(code, fail):
    """Return the code without its marks, and (start, end, name) for each."""
    clean, spans, opened, at = "", [], [], 0
    for m in MARK.finditer(code):
        if m.group(1) is None and not opened:
            continue
        clean += code[at:m.start()]
        at = m.end()
        if m.group(1) is None:
            name, start = opened.pop()
            spans.append((start, len(clean), name))
        else:
            opened.append((m.group(1), len(clean)))
    if opened:
        fail(f"the code part “{opened[-1][0]}” is never closed with >>")
    return clean + code[at:], spans


def line_blocks(markup):
    """One block per source line, so that a wrapped line is indented."""
    out, opened = [], []
    for token in re.split(r"(<span[^>]*>|</span>|\n)", markup):
        if token == "\n":
            out.append("</span>" * len(opened) + "\n</span><span class=\"k-line\">" + "".join(opened))
            continue
        if token.startswith("<span"):
            opened.append(token)
        elif token == "</span>":
            opened.pop()
        out.append(token)
    return f'<span class="k-line">{"".join(out)}</span>'


def marked(clean, spans):
    """Highlighted code with a span around each part."""
    chars = []
    for m in re.finditer(r'<span class="c-(\w+)">(.*?)</span>|([^<]+)', highlight.python(clean), re.S):
        chars += [(c, m.group(1)) for c in html.unescape(m.group(2) if m.group(1) else m.group(3))]
    order = sorted(spans, key=lambda s: (s[0], -s[1]))
    out, parts, colour = [], [], None
    for i, (char, kind) in enumerate(chars):
        wanted = [s for s in order if s[0] <= i < s[1]]
        if wanted != parts or kind != colour:
            if colour:
                out.append("</span>")
            colour = None
            keep = 0
            while keep < min(len(parts), len(wanted)) and parts[keep] == wanted[keep]:
                keep += 1
            out.append("</span>" * (len(parts) - keep))
            out += [f'<span class="fp fp-{name}">' for _, _, name in wanted[keep:]]
            parts = wanted
            if kind:
                out.append(f'<span class="c-{kind}">')
                colour = kind
        out.append(html.escape(char, quote=False))
    if colour:
        out.append("</span>")
    out.append("</span>" * len(parts))
    return "".join(out)


def build(lines, inline, fail):
    formula, fences, steps, i = [], {}, [], 0
    while i < len(lines):
        line = lines[i]
        if line.startswith("```"):
            j = next((j for j in range(i + 1, len(lines)) if lines[j].startswith("```")), None)
            if j is None:
                fail("a code fence is not closed")
            fences[line[3:].strip()] = "\n".join(lines[i + 1:j])
            i = j + 1
            continue
        if line.startswith("\\[") and not formula and not steps:
            j = next((j for j in range(i, len(lines)) if lines[j].rstrip().endswith("\\]")), None)
            if j is None:
                fail("the formula is not closed with \\]")
            formula = lines[i:j + 1]
            i = j + 1
            continue
        step = STEP.match(line)
        if step:
            steps.append([step.group(1), step.group(3), "", bool(step.group(2))])
        elif steps and line.startswith("  ") and line.strip():
            text = line.strip()
            if text.startswith("Here:"):
                steps[-1][2] = text[5:].strip()
            else:
                at = 2 if steps[-1][2] else 1
                steps[-1][at] += f" {text}"
        elif line.strip():
            fail(f"a formula block holds a \\[ formula, a python fence, a text fence, and “- part: sentence” steps, not “{line}”")
        i += 1
    if not formula or not steps:
        fail("a formula block needs a \\[ formula \\] and at least one step")
    tex = "\n".join(formula)
    named = set(PART.findall(tex))
    for name, *_ in steps:
        if name != "all" and name not in named:
            fail(f"the step “{name}” names a part the formula does not have (it has: {', '.join(sorted(named))})")
    tex = PART.sub(lambda m: f"\\htmlClass{{fp fp-{m.group(1)}}}{{", tex)
    items = "".join(
        f'<li data-part="{name}"{" data-nocode" if nocode else ""}><p>{inline(sentence)}</p>'
        + (f'<p class="here"><b>{words.ui("kit")["here"]}</b> {inline(here)}</p>' if here else "") + "</li>"
        for name, sentence, here, nocode in steps)
    out = (f'<div class="k-reader" data-reader>\n<div class="k-reader-math"><div class="display-math k-reader-formula">{tex}</div></div>\n'
           f'<ol class="k-reader-steps">{items}</ol>')
    unknown = set(fences) - {"python", "text"}
    if unknown or ("text" in fences) != ("python" in fences):
        fail("code in a formula block is one ```python fence and one ```text fence with what it prints")
    if "python" in fences:
        clean, spans = unmark(fences["python"], fail)
        coded = {name for _, _, name in spans}
        for name in sorted(coded - named):
            fail(f"the code marks “{name}”, and the formula has no such part")
        for name, _, _, nocode in steps:
            if name != "all" and not nocode and name not in coded:
                fail(f"the step “{name}” has no part in the code; mark it with <<{name}|...>>")
        run = subprocess.run([sys.executable, "-I", "-c", clean], capture_output=True, text=True, timeout=60)
        if run.returncode:
            fail("the program fails: " + run.stderr.strip().splitlines()[-1])
        if run.stdout.rstrip() != fences["text"].rstrip():
            fail(f"the program prints {run.stdout.rstrip()!r}, the block says {fences['text'].rstrip()!r}")
        out += (f'\n<div class="k-reader-code"><pre class="code k-src" data-lang="python"><code>{line_blocks(marked(clean, spans))}</code></pre>'
                f'<p class="k-reader-prints">{words.ui("kit")["it_prints"]}</p><pre class="output"><code>{html.escape(fences["text"].rstrip(), quote=False)}</code></pre></div>')
    return out + "\n</div>"
