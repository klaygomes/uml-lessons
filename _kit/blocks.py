"""Give statements, proofs, program output, links and lesson mentions their look."""
import html
import itertools
import os
import re

import course
import markup
import moments
import words

KIT = words.ui("kit")
STATEMENT = re.compile(rf"^<p><strong>({KIT['statement_words']})\b")
PROOF = re.compile(rf"^<p><em>({KIT['proof_words']})\b")
QED = re.compile(r"\\blacksquare|\\square|∎|□")
AFTER = re.compile(rf"^({KIT['after_words']})")
HEADER = re.compile(r"^[A-Za-z][\w’' -]*(\(.*\))?:?\s*$")
CONTAINERS = {"k-guess-held", "k-fold", "k-fold-body", "k-more", "k-more-body", "k-working", "k-working-body"}


class Block:
    def __init__(self, source, tag, opening, maths):
        self.source, self.tag, self.opening = source, tag, opening
        self.full = markup.restore(source, maths)

    @property
    def text(self):
        return re.sub(r"<[^>]+>", "", self.full).strip()

    def is_statement(self):
        return bool(STATEMENT.match(self.source))

    def is_proof(self):
        return bool(PROOF.match(self.source))

    def is_reader(self):
        return "k-reader" in markup.classes(self.opening)

    def complete(self, after=None):
        if self.is_reader():
            return not continues(self, after)
        if self.tag == "div":
            tex = re.sub(r"\\end\{\w+\}|\\\]|\\\)", "", re.sub(r"</div>$", "", self.full).strip()).strip()
            return tex.endswith(".")
        if self.is_statement() and not re.sub(r"^<p><strong>.*?</strong>|</p>$", "", self.source).strip():
            return False
        return bool(re.search(r"[.!?](\\\))?[”’\")\s]*$", self.text))

    def joins_statement(self):
        if self.tag in ("ul", "ol") or {"display-math", "k-reader"} & set(markup.classes(self.opening)):
            return True
        return self.tag == "p" and not (self.is_statement() or self.is_proof() or AFTER.match(self.text))


def continues(reader, after):
    """Whether the sentence that holds a reader's formula goes on in the next paragraph."""
    if not reader.is_reader() or after is None or after.tag != "p" or after.is_statement() or after.is_proof():
        return False
    tex = re.search(r'<div class="display-math k-reader-formula">(.*?)</div>', reader.full, re.S)
    end = re.sub(r"\\end\{\w+\}|\\\]|[\s{}]+$", "", tex.group(1)).rstrip(" \n{}") if tex else "."
    return not end.endswith(".") and (after.text[:1].islower() or end.endswith(","))


READERS = itertools.count(1)


def apart(run):
    """The sources of a run with each reader's formula left in place, and the readers' tools to put after the run."""
    sources, tools = [], []
    for block in run:
        parts = block.is_reader() and re.match(
            r'<div class="k-reader" data-reader>\n<div class="k-reader-math">(<div class="display-math k-reader-formula">.*?</div>)</div>\n(.*)</div>$',
            block.source, re.S)
        if not parts:
            sources.append(block.source)
            continue
        key = f"reader-{next(READERS)}"
        sources.append(f'<div class="k-reader k-reader-math" data-reader-math="{key}">{parts.group(1)}</div>')
        tools.append((key, parts.group(2)))
    order = [f' data-order="{n}"' if len(tools) > 1 else "" for n in range(1, len(tools) + 1)]
    return sources, [f'<div class="k-reader" data-reader="{key}"{at}>\n{rest}</div>' for (key, rest), at in zip(tools, order)]


def flow(run):
    """A run of blocks where a sentence that a formula interrupts is finished before the reader's tools."""
    out, i = [], 0
    while i < len(run):
        j = i
        while run[j].is_reader() and j + 1 < len(run) and continues(run[j], run[j + 1]):
            j += 1
            while not run[j].complete(run[j + 1] if j + 1 < len(run) else None) and j + 1 < len(run) and run[j + 1].joins_statement():
                j += 1
        if j == i:
            out.append(run[i].source)
        else:
            sources, tools = apart(run[i:j + 1])
            out += sources + tools
        i = j + 1
    return out


def output_fence(block, before):
    if block.tag != "pre" or markup.attr(block.opening, "data-lang") not in ("", "text"):
        return False
    source = html.unescape(re.sub(r"<[^>]+>", "", block.source))
    first = source.split("\n", 1)[0]
    pseudocode = "←" in source or (first and not first[0].isdigit() and HEADER.match(first) and re.search(r"[(:]", first))
    return not pseudocode and before is not None and before.tag == "p" and bool(re.search(words.ui("kit")["output_pattern"], before.text))


def statement(run):
    """The box of a statement, whole. The tools of its readers come after it, so no panel sits in a panel."""
    sources, tools = apart(run)
    return "\n".join(['<div class="k-statement">\n' + "\n".join(sources) + "\n</div>", *tools])


def ranges(blocks):
    """(kind, first, last) for every block or run of blocks that belongs together."""
    i = 0
    while i < len(blocks):
        block, j, kind = blocks[i], i, "block"
        if output_fence(block, blocks[i - 1] if i else None):
            kind = "output"
        elif block.is_statement():
            kind = "statement"
            while not blocks[j].complete(blocks[j + 1] if j + 1 < len(blocks) else None) and j + 1 < len(blocks) and blocks[j + 1].joins_statement():
                j += 1
        elif block.is_reader() and i + 1 < len(blocks) and continues(block, blocks[i + 1]):
            kind = "sentence"
            while j + 1 < len(blocks) and not blocks[j].complete(blocks[j + 1]) and blocks[j + 1].joins_statement():
                j += 1
        elif block.is_proof():
            kind = "proof"
            while not QED.search(blocks[j].full):
                after = blocks[j + 1] if j + 1 < len(blocks) else None
                if after is None or after.tag in ("h3", "h4") or after.is_statement() or after.is_proof():
                    kind, j = "proof-start", i
                    break
                j += 1
        yield kind, i, j
        i = j + 1


def wrap(blocks):
    out = []
    for kind, i, j in ranges(blocks):
        source = blocks[i].source
        if kind == "output":
            out.append(re.sub(r'^<pre class="code"( data-lang="[\w-]*")?>', '<pre class="output">', source))
        elif kind == "statement":
            out.append(statement(blocks[i:j + 1]))
        elif kind == "sentence":
            sources, tools = apart(blocks[i:j + 1])
            out += sources + tools
        elif kind == "proof":
            out.append('<div class="k-proof">\n' + "\n".join(flow(wrap_output(blocks[i:j + 1]))) + "\n</div>")
        elif kind == "proof-start":
            out.append(source.replace("<p>", '<p class="k-proof-start">', 1))
        else:
            out.append(source)
    return out


def wrap_output(blocks):
    for i, block in enumerate(blocks):
        if i and output_fence(block, blocks[i - 1]):
            block.source = re.sub(r'^<pre class="code"( data-lang="[\w-]*")?>', '<pre class="output">', block.source)
    return blocks


def together(fragment, maths, at=0):
    """(start, end, kind) of every statement and proof in the fragment."""
    spans = markup.children(fragment)
    items = [Block(fragment[start:end], tag, opening, maths) for start, end, tag, opening in spans]
    for kind, i, j in ranges(items):
        if kind in ("statement", "proof"):
            yield at + spans[i][0], at + spans[j][1], kind
    for start, end, tag, opening in spans:
        if tag == "section" or CONTAINERS & set(markup.classes(opening)):
            source = fragment[start:end]
            yield from together(source[len(opening):source.rindex("</")], maths, at + start + len(opening))


def cut(body, start, end):
    """What folding or locking body[start:end] would tear apart, in words; None when nothing."""
    stashed, maths = markup.stash(body)
    a, b = len(markup.stash(body[:start])[0]), len(markup.stash(body[:end])[0])

    def words_of(piece):
        return " ".join(re.sub(r"<[^>]+>", " ", markup.restore(piece, maths)).split())[:80]

    if markup.misnested(stashed[a:b]):
        return f"a block (the passage starts in one and ends outside it, or the other way round): “{words_of(stashed[a:b])}”"
    for s, e, kind in together(stashed, maths):
        inside = kind == "proof" and s < a and b < e
        if s < b and a < e and not (a <= s and e <= b) and not inside:
            return f"a {kind}: “{words_of(stashed[s:e])}”"
    return None


HELD = re.compile(r'<div class="k-guess-held" data-held="[\w-]+">')
HELD_END = "</div><!--/guess-held-->"


def check_held(body):
    while True:
        opening = HELD.search(body)
        if not opening:
            return
        close = body.find(HELD_END, opening.end())
        inner = body[opening.end():close]
        body = body[:opening.start()] + inner + body[close + len(HELD_END):]
        torn = cut(body, opening.start(), opening.start() + len(inner))
        if torn:
            raise SystemExit(f"::: /guess cuts through {torn}")


def group(fragment, maths):
    spans = markup.children(fragment)
    if not spans:
        return fragment
    items = []
    for start, end, tag, opening in spans:
        source = fragment[start:end]
        if tag == "section" or CONTAINERS & set(markup.classes(opening)):
            inner_end = source.rindex("</")
            source = opening + group(source[len(opening):inner_end], maths) + source[inner_end:]
        items.append(Block(source, tag, opening, maths))
    return fragment[:spans[0][0]] + "\n".join(wrap(items)) + fragment[spans[-1][1]:]


LINK = re.compile(r"\[((?:[^\]\[<]|<[^>]*>)+?)\]\(((?:#|https?://)[^\s()<]+|\.{1,2}/[^\s()<]+|[\w-]+(?:/[\w.-]+)*\.(?:html|py|md|txt|json|svg|png)(?:#[\w-]+)?)\)")
CODE = re.compile(r"<(pre|code|svg|script|style)\b.*?</\1>", re.S)


def markdown_links(body, rows, lesson, base, root):
    """Turn [text](target) into links. A path may be given from the lesson folder or from its 3-page folder."""
    kept = []

    def keep(m):
        kept.append(m.group(0))
        return f"\x01{len(kept) - 1}\x01"

    def one(m):
        text, target = m.group(1), m.group(2)
        path, hash_, anchor = target.partition("#")
        extra = ""
        if path and lesson and not re.match(r"[a-z]+:", path):
            original = course.ASSETS / lesson.name
            found = next((c for c in (lesson / "3-page" / path, lesson / path, original / "3-page" / path, original / path) if c.exists()), None)
            if found:
                found = found.resolve()
                target = os.path.relpath(found, base) + hash_ + anchor
                row = next((r for r in rows if r["folder"] and found == r["folder"] / "3-page" / "3-page.html"), None)
                if row and not anchor:
                    extra = f' class="lesson-link" data-title="{html.escape(row["title"])}" data-lead="{html.escape(row["lead"])}"'
        return f'<a href="{target}"{extra}>{text}</a>'

    body = LINK.sub(one, CODE.sub(keep, body))
    return re.sub(r"\x01(\d+)\x01", lambda m: kept[int(m.group(1))], body)


def section_ids(markdown):
    headings = re.findall(r"^## (.*)$", re.sub(r"^```.*?^```", "", markdown, flags=re.S | re.M), re.M)
    return [re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-") for title in headings]


def fold_ids(markdown):
    taken = set()
    return [moments.fold_id(title, taken) for title in re.findall(r"^::: fold (.*?)\s*$", markdown, re.M)]


def links(body, number, root, folder=None, base=None):
    rows = course.plan()
    body = markdown_links(body, rows, folder, base, root)
    order = {row["n"]: i for i, row in enumerate(rows)}
    here = order.get(number, len(rows))

    def lesson(m):
        i = order.get(m.group(2))
        if i is None or i >= here or not rows[i]["folder"]:
            return m.group(0)
        row = rows[i]
        href = f'{root}/{row["path"]}/3-page/3-page.html'
        return (f'<a class="lesson-link" href="{href}" data-title="{html.escape(row["title"])}" '
                f'data-lead="{html.escape(row["lead"])}">{m.group(0)}</a>')

    out = []
    for _, token, is_text, stack in markup.walk(body):
        if is_text and not any(name in ("a", "pre", "code", "button", "h1", "h2", "h3", "svg", "summary")
                              or "k-guess-options" in markup.classes(opening) for name, opening in stack):
            token = re.sub(rf"\b((?:{KIT['lesson_word']})\s)(\d+[ab]?)\b", lesson, token)
        out.append(token)
    return "".join(out)


def finish(body, number, root, folder=None, base=None):
    body, maths = markup.stash(body)
    body = group(body, maths)
    body = links(body, number, root, folder, base)
    return markup.restore(body, maths)
