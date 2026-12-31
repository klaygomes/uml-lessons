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
