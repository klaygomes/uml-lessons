"""Give statements, proofs, program output, links and lesson mentions their look."""
import html
import os
import re

import course
import markup
import words

STATEMENT = re.compile(r"^<p><strong>(Proposition|Theorem|Lemma|Corollary|Definition|Claim|Fact)\b")
PROOF = re.compile(r"^<p><em>Proof\b")
QED = re.compile(r"\\blacksquare|\\square|∎|□")
AFTER = re.compile(r"^(Read|In plain|In words|In one sentence|Here|From the inside|Inside out|The idea|Why|Before|This |Let’s)")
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

    def complete(self):
        if "k-reader" in markup.classes(self.opening):
            return True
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


def output_fence(block, before):
    if block.tag != "pre" or markup.attr(block.opening, "data-lang") not in ("", "text"):
        return False
    source = html.unescape(re.sub(r"<[^>]+>", "", block.source))
    first = source.split("\n", 1)[0]
    pseudocode = "←" in source or (first and not first[0].isdigit() and HEADER.match(first) and re.search(r"[(:]", first))
    return not pseudocode and before is not None and before.tag == "p" and bool(re.search(words.ui("kit")["output_pattern"], before.text))


def statement(blocks):
    """The box of a statement. A reader that ends it keeps only its formula inside, so no panel sits in a panel."""
    box = '<div class="k-statement">\n{}\n</div>'
    last = blocks[-1]
    if "k-reader" not in markup.classes(last.opening):
        return box.format("\n".join(b.source for b in blocks))
    before = "\n".join(b.source for b in blocks[:-1])
    return re.sub(r'(<div class="k-reader-math">)(<div class="display-math k-reader-formula">.*?</div>)(</div>)',
                  lambda m: m.group(1) + box.format(f"{before}\n{m.group(2)}") + m.group(3), last.source, count=1, flags=re.S)


def ranges(blocks):
    """(kind, first, last) for every block or run of blocks that belongs together."""
    i = 0
    while i < len(blocks):
        block, j, kind = blocks[i], i, "block"
        if output_fence(block, blocks[i - 1] if i else None):
            kind = "output"
        elif block.is_statement():
            kind = "statement"
            while not blocks[j].complete() and j + 1 < len(blocks) and blocks[j + 1].joins_statement():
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
        elif kind == "proof":
            out.append('<div class="k-proof">\n' + "\n".join(wrap_output(blocks[i:j + 1])) + "\n</div>")
        elif kind == "proof-start":
            out.append(source.replace("<p>", '<p class="k-proof-start">', 1))
        else:
            out.append(source)
    return out


def wrap_output(blocks):
    return [re.sub(r'^<pre class="code"( data-lang="[\w-]*")?>', '<pre class="output">', b.source)
            if i and output_fence(b, blocks[i - 1]) else b.source for i, b in enumerate(blocks)]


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
            found = next((c for c in (lesson / "3-page" / path, lesson / path) if c.exists()), None)
            if found:
                found = found.resolve()
                target = os.path.relpath(found, base) + hash_ + anchor
                row = next((r for r in rows if r["folder"] and found == r["folder"] / "3-page" / "3-page.html"), None)
                if row and not anchor:
                    extra = f' class="lesson-link" data-title="{html.escape(row["title"])}" data-lead="{html.escape(row["lead"])}"'
        return f'<a href="{target}"{extra}>{text}</a>'

    body = LINK.sub(one, CODE.sub(keep, body))
    return re.sub(r"\x01(\d+)\x01", lambda m: kept[int(m.group(1))], body)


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
        href = f'{root}/{row["folder"].name}/3-page/3-page.html'
        return (f'<a class="lesson-link" href="{href}" data-title="{html.escape(row["title"])}" '
                f'data-lead="{html.escape(row["lead"])}">{m.group(0)}</a>')

    out = []
    for _, token, is_text, stack in markup.walk(body):
        if is_text and not any(name in ("a", "pre", "code", "button", "h1", "h2", "h3", "svg", "summary")
                              or "k-guess-options" in markup.classes(opening) for name, opening in stack):
            token = re.sub(r"\b([Ll]esson\s)(\d+[ab]?)\b", lesson, token)
        out.append(token)
    return "".join(out)


def finish(body, number, root, folder=None, base=None):
    body, maths = markup.stash(body)
    body = group(body, maths)
    body = links(body, number, root, folder, base)
    return markup.restore(body, maths)
