"""Mark the mentions of the terms in terms.yml, and list the symbols the page may tip."""
import html
import json
import re

import course
import markup
import moments
import words

LABELS = words.ui("kit")["tip_labels"]
SKIP_TAGS = {"h1", "h2", "h3", "h4", "h5", "h6", "pre", "code", "a", "button", "figure", "figcaption", "svg",
             "summary", "nav", "th", "script", "style", "label", "output", "select"}
SKIP_CLASSES = {"k-reader-formula", "k-reader-steps", "k-reader-code", "k-guess-options", "lab", "moment-label", "mascot-label", "k-ask", "k-predict", "pending", "question", "k-formula-tip"}
BLOCK_TAGS = {"p", "li", "td", "dt", "dd"}


def available(number):
    return course.terms(number) if number else {}


def pattern(name, entry):
    forms = [name, *entry.get("also", [])]
    forms += [f"{form}s" for form in forms if not form.endswith("s")]
    found = "|".join(spelled(form) for form in sorted(set(forms), key=len, reverse=True))
    before = "|".join(rf"(?<=\b{re.escape(word)}\s)" for word in entry.get("after", []))
    return rf"(?:{before})(?:{found})|^(?:{found})$" if before else found


def spelled(form):
    """An acronym matches only in capitals, so that EM is not the Portuguese word “em”."""
    words = re.escape(form).replace(r"\ ", r"\s+")
    return f"(?-i:{words})" if re.fullmatch(r"[A-Z]{2,}s?", form) else words


def definitions(body, names):
    """For each term, the paragraphs (numbered in order) that write it in bold."""
    found, block = {}, 0
    for _, token, is_text, stack in markup.walk(body):
        if not is_text:
            tag, kind = markup.tag_of(token)
            block += kind == "open" and tag in BLOCK_TAGS
            continue
        if any(tag == "strong" for tag, _ in stack):
            for name, regex in names.items():
                if regex.search(token):
                    found.setdefault(name, set()).add(block)
    return found


def mark(body, number):
    entries = available(number)
    words = {name: entry for name, entry in entries.items() if "symbol" not in entry and "tex" not in entry}
    names = {name: re.compile(rf"(?<![\w-])(?:{pattern(name, entry)})(?![\w-])", re.I) for name, entry in words.items()}
    stashed, maths = markup.stash(body)
    defined = definitions(stashed, names)
    every = sorted(((len(form), name, form) for name, e in words.items() for form in [name, *e.get("also", [])]), reverse=True)
    groups = [(name, pattern(name, words[name])) for name in dict.fromkeys(name for _, name, _ in every)]
    exclude = [re.escape(phrase) for e in words.values() for phrase in e.get("not", [])]
    alternation = "|".join([f"(?P<x>{'|'.join(exclude) or '(?!)'})"] + [f"(?P<t{i}>{regex})" for i, (_, regex) in enumerate(groups)])
    any_term = re.compile(rf"(?<![\w-])(?:{alternation})(?![\w-])", re.I)
    block, seen, out = 0, set(), []

    def one(m):
        key = m.lastgroup
        if key == "x":
            return m.group(0)
        name = groups[int(key[1:])][0]
        entry = words[name]
        introducing = str(entry["lesson"]) == number
        blocks = defined.get(name, set())
        if name in seen or block in blocks or (introducing and blocks and block < min(blocks)):
            return m.group(0)
        seen.add(name)
        return (f'<span class="term term-{entry["kind"]}" tabindex="0" data-term="{html.escape(name)}" '
                f'data-label="{LABELS[entry["kind"]]}" data-tip="{html.escape(entry["tip"])}">{m.group(0)}</span>')

    for _, token, is_text, stack in markup.walk(stashed):
        if not is_text:
            tag, kind = markup.tag_of(token)
            if kind == "open":
                block += tag in BLOCK_TAGS
                if tag == "section":
                    seen = set()
        elif words and not any(tag in SKIP_TAGS or SKIP_CLASSES & set(markup.classes(opening)) for tag, opening in stack):
            token = any_term.sub(one, token)
        out.append(token)
    body = markup.restore("".join(out), maths)
    return flag_definitions(body, number, entries, defined)


def flag_definitions(body, number, entries, defined):
    wanted = {}
    for name, blocks in defined.items():
        if str(entries[name]["lesson"]) == number:
            wanted.setdefault(min(blocks), []).append(name)
    out, block = [], 0
    stashed, maths = markup.stash(body)
    for _, token, is_text, _ in markup.walk(stashed):
        if not is_text:
            tag, kind = markup.tag_of(token)
            if kind == "open" and tag in BLOCK_TAGS:
                block += 1
                if block in wanted:
                    token = token[:-1] + f' data-defines="{html.escape("|".join(wanted[block]))}">'
        out.append(token)
    return markup.restore("".join(out), maths)


def formals(number):
    lines = [f'<div data-formal="{html.escape(name)}">{moments.prose().inline(e["formal"])}</div>'
             for name, e in available(number).items() if "formal" in e and str(e["lesson"]) == number]
    return f'<!--formals--><div class="k-formals" hidden>{"".join(lines)}</div><!--/formals-->' if lines else ""


def symbols(number):
    found = [{key: e[key] for key in ("symbol", "tex") if key in e}
             | {"name": name, "tip": e["tip"], "label": LABELS[e["kind"]], "term": e.get("term", ""), "new": str(e["lesson"]) == number}
             for name, e in available(number).items() if "symbol" in e or "tex" in e]
    data = json.dumps(found, ensure_ascii=False).replace("<", "\\u003c")
    return f'<script type="application/json" id="symbol-tips">{data}</script>' if found else ""
