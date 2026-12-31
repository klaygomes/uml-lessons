"""Write site/search-index.js from every lesson's text."""
import json
import os
import re
import tempfile

import course
import moments

STOP = set("a an and are as at be by for from has have in is it its no not of on or so that the their then there this to was we what when which with you your".split())


def slug(title):
    return re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")


def plain(text):
    text = re.sub(r"\\\[.*?\\\]|\\\(.*?\\\)|^```.*?^```", " ", text, flags=re.S | re.M)
    text = re.sub(r"^:{3,}.*$|^\[\[[\w:-]+\]\]$", " ", text, flags=re.M)
    return re.sub(r"[*`#|>_]", " ", text)


def words(text):
    found = dict.fromkeys(w.strip("’'-") for w in re.findall(r"[^\W_][\w’'-]*", plain(text).lower()))
    return " ".join(w for w in found if len(w) > 1 and w not in STOP and not w.isdigit())


def sections(text):
    """[anchor, heading, words] for every section, and one more for each fold in it."""
    parts, taken, found = re.split(r"^## (.*)$", text, flags=re.M), set(), []
    for title, body in zip(parts[1::2], parts[2::2]):
        rest, folds, inside, depth, fence = [], [], None, 0, False
        for line in body.split("\n"):
            fence ^= line.startswith("```")
            opener = None if fence else moments.OPENER.match(line)
            if inside is None:
                if opener and opener.group(1).startswith("fold "):
                    inside, depth = [opener.group(1)[5:].strip(), []], 1
                else:
                    rest.append(line)
                continue
            depth += (1 if opener.group(1) else -1) if opener else 0
            if depth:
                inside[1].append(line)
            else:
                folds.append(inside)
                inside = None
        heading = plain(title).strip()
        found.append([slug(title), heading, words("\n".join([title, *rest]))])
        found += [[moments.fold_id(name, taken), f"{heading} › {plain(name).strip()}", words("\n".join([name, *lines]))]
                  for name, lines in folds]
    return found


def lessons():
    for row in course.plan():
        prose = row["folder"] and row["folder"] / "1-prose.md"
        if not prose or not prose.exists():
            continue
        yield [row["n"], row["title"], f'{row["folder"].name}/3-page/3-page.html', sections(prose.read_text(encoding="utf-8"))]


def write():
    out = course.ROOT / "site" / "search-index.js"
    data = json.dumps(list(lessons()), ensure_ascii=False, separators=(",", ":"))
    with tempfile.NamedTemporaryFile("w", dir=out.parent, delete=False, encoding="utf-8") as f:
        f.write(f"window.SEARCH_INDEX={data};\n")
    os.chmod(f.name, 0o644)
    os.replace(f.name, out)
    return out


if __name__ == "__main__":
    print(write())
