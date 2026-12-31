"""Token-level HTML helpers for the lesson body, before the math is rendered."""
import re

MATH = re.compile(r"\\\(.+?\\\)|\\\[.+?\\\]", re.S)
TOKEN = re.compile(r"""(<script\b.*?</script>|<style\b.*?</style>|<!--.*?-->|</?[a-zA-Z](?:[^<>"']|"[^"]*"|'[^']*')*>)""", re.S)
VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"}


def stash(body):
    maths = []

    def keep(m):
        maths.append(m.group(0))
        return f"\x00{len(maths) - 1}\x00"

    return MATH.sub(keep, body), maths


def restore(body, maths):
    return re.sub(r"\x00(\d+)\x00", lambda m: maths[int(m.group(1))], body)


def tag_of(token):
    m = re.match(r"<(/?)([a-zA-Z][\w-]*)", token)
    if not m or token.startswith(("<script", "<style")):
        return None, None
    name = m.group(2).lower()
    if m.group(1):
        return name, "close"
    return name, "void" if name in VOID or token.endswith("/>") else "open"


def attr(token, name):
    m = re.search(rf'\s{name}="([^"]*)"', token)
    return m.group(1) if m else ""


def classes(token):
    return attr(token, "class").split()


def children(fragment):
    """Direct child elements of a fragment as (start, end, tag, opening token)."""
    out, pos, depth, start = [], 0, 0, None
    for i, part in enumerate(TOKEN.split(fragment)):
        end = pos + len(part)
        if i % 2:
            name, kind = tag_of(part)
            if kind == "open":
                if depth == 0:
                    start = (pos, name, part)
                depth += 1
            elif kind == "close":
                depth -= 1
                if depth == 0 and start:
                    out.append((start[0], end, start[1], start[2]))
                    start = None
            elif depth == 0 and (kind == "void" or part.startswith(("<script", "<style"))):
                out.append((pos, end, name or "script", part))
        pos = end
    return out


def walk(body):
    """Yield (index, token, is_text, stack of open tags) over the whole body."""
    stack = []
    for i, part in enumerate(TOKEN.split(body)):
        if i % 2 == 0:
            yield i, part, True, stack
            continue
        name, kind = tag_of(part)
        if kind == "close":
            while stack and stack.pop()[0] != name:
                pass
        yield i, part, False, stack
        if kind == "open":
            stack.append((name, part))


UNITS = "Hz|kHz|MHz|ms|µs|s|%|bits?|bytes?|KB|MB|GB|labels?|rótulos?"
UNBROKEN = re.compile(r"(<(script|style|pre|code|svg|math|textarea)\b.*?</\2>|<[^>]*>|\\\(.*?\\\)|\\\[.*?\\\])", re.S)
AMOUNT = re.compile(rf"(?<=\d) (?=(?:{UNITS})(?![\w-]))")


def unbroken(page):
    """Keep a number and its unit on one line, in the running text only."""
    parts = UNBROKEN.split(page)
    return "".join(AMOUNT.sub("\u00a0", part) if i % 3 == 0 else part if i % 3 == 1 else "" for i, part in enumerate(parts))


def misnested(source):
    """The first element closed in the wrong order, or never closed, as a sentence; None when all is well."""
    stack = []
    for i, part in enumerate(TOKEN.split(source)):
        if not i % 2:
            continue
        name, kind = tag_of(part)
        if kind == "open":
            stack.append(name)
        elif kind == "close":
            if not stack:
                return f"</{name}> closes nothing"
            if stack[-1] != name:
                return f"</{name}> comes while <{stack[-1]}> is still open"
            stack.pop()
    return f"<{stack[-1]}> is never closed" if stack else None


def element_end(source, at):
    """When position `at` lies inside an opening tag, the end of that element; otherwise None."""
    pos, name, depth = 0, None, 0
    for i, part in enumerate(TOKEN.split(source)):
        end = pos + len(part)
        if i % 2:
            tag, kind = tag_of(part)
            if name is None:
                if kind == "open" and pos < at < end:
                    name, depth = tag, 1
            elif tag == name and kind in ("open", "close"):
                depth += 1 if kind == "open" else -1
                if not depth:
                    return end
        if name is None and end > at:
            return None
        pos = end
    return None
