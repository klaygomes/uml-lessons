"""Give statements, proofs, program output, links and lesson mentions their look."""
import html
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


def wrap(blocks):
    out, i = [], 0
    while i < len(blocks):
        block = blocks[i]
        if output_fence(block, blocks[i - 1] if i else None):
            out.append(re.sub(r'^<pre class="code"( data-lang="[\w-]*")?>', '<pre class="output">', block.source))
            i += 1
        elif block.is_statement():
            j = i
            while not blocks[j].complete() and j + 1 < len(blocks) and blocks[j + 1].joins_statement():
                j += 1
            out.append(statement(blocks[i:j + 1]))
            i = j + 1
        elif block.is_proof():
            j = i
            while not QED.search(blocks[j].full):
                after = blocks[j + 1] if j + 1 < len(blocks) else None
                if after is None or after.tag in ("h3", "h4") or after.is_statement() or after.is_proof():
                    j = None
                    break
                j += 1
            if j is None:
                out.append(block.source.replace("<p>", '<p class="k-proof-start">', 1))
                i += 1
            else:
                inner = wrap_output(blocks[i:j + 1])
                out.append('<div class="k-proof">\n' + "\n".join(inner) + "\n</div>")
                i = j + 1
        else:
            out.append(block.source)
            i += 1
    return out


def wrap_output(blocks):
    return [re.sub(r'^<pre class="code"( data-lang="[\w-]*")?>', '<pre class="output">', b.source)
            if i and output_fence(b, blocks[i - 1]) else b.source for i, b in enumerate(blocks)]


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


def links(body, number, root):
    rows = course.plan()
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
            token = re.sub(r"\[([^\]\[\x00]+)\]\(((?:#|https?://)[^\s()]+)\)", r'<a href="\2">\1</a>', token)
            token = re.sub(r"\b([Ll]esson\s)(\d+[ab]?)\b", lesson, token)
        out.append(token)
    return "".join(out)


def finish(body, number, root):
    body, maths = markup.stash(body)
    body = group(body, maths)
    body = links(body, number, root)
    return markup.restore(body, maths)
