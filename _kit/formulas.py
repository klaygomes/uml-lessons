"""The whole tip of a display formula: the Tip and Formal lines written after it. See docs/terms.instructions.md."""
import html
import re

import moments

DISPLAY = re.compile(r"\\\[((?:(?!\\\[|\\\]).)*)\\\]", re.S)
TIPPED = re.compile(r"(?P<formula>\\\[(?P<tex>(?:(?!\\\[|\\\]).)*)\\\])[ \t]*\n[ \t]*Tip:[ \t]*(?P<tip>[^\n]+)"
                    r"(?:\n[ \t]*Formal:[ \t]*(?P<formal>[^\n]+))?", re.S)
LEFT = re.compile(r"^[ \t]*(?:Tip|Formal):.*$", re.M)
FENCE = re.compile(r"^```.*?^```", re.S | re.M)


def key(tex):
    return re.sub(r"\s+", "", html.unescape(tex)).rstrip(",.;")


def extract(source):
    """The text without its Tip and Formal lines, and the tips in the order of their formulas."""
    tips = []

    def take(m):
        tips.append((key(m["tex"]), m["tip"].strip(), (m["formal"] or "").strip()))
        return m["formula"]

    return TIPPED.sub(take, source), tips


def stray(source):
    """Tip or Formal lines that follow no display formula."""
    return [line.strip() for line in LEFT.findall(FENCE.sub("", extract(source)[0]))]


def untipped(source, whole=()):
    """The display formulas with no tip of their own and no whole-formula entry in terms.yml."""
    clean, tips = extract(source)
    have = [tex for tex, _, _ in tips]
    entries = {key(tex) for tex in whole}
    found = []
    for tex in DISPLAY.findall(FENCE.sub("", clean)):
        if key(tex) in have:
            have.remove(key(tex))
        elif key(tex) not in entries and "\\part{" not in tex:
            found.append(" ".join(tex.split()))
    return found


def attach(body, tips, formally):
    """Put each tip, for screen readers and for the pop-up, right after its formula."""
    waiting = list(tips)
    inline = moments.prose().inline

    def one(m):
        found = next((t for t in waiting if t[0] == key(m[1])), None)
        if not found:
            return m[0]
        waiting.remove(found)
        _, tip, formal = found
        lines = f'<span class="k-tip-plain">{inline(tip)}</span>'
        if formal:
            lines += f' <span class="tip-formal"><b>{html.escape(formally)}</b> {inline(formal)}</span>'
        return f'{m[0]}<!--formals--><span class="k-sr k-formula-tip">{lines}</span><!--/formals-->'

    body = DISPLAY.sub(one, body)
    return body, [tip for _, tip, _ in waiting]
