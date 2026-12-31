#!/usr/bin/env python3
"""Build <lesson>/3-page/3-page.html from 1-prose.md, 2-figures/ and 3-page/shell.html."""
import argparse
import base64
import html
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from collections import Counter
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import blocks
import chrome
import course
import formulas
import highlight
import stamp
import markup
import moments
import terms
import words

KIT = Path(__file__).resolve().parent
LADDER = Path(os.environ.get("LADDER_SKILL", Path.home() / ".claude/skills/klay-learning-ladder"))
EM_DASH = chr(0x2014)


def svg_of(path):
    return re.search(r'<svg class="k-fig.*?</svg>', path.read_text(encoding="utf-8"), re.S).group(0)


def figure(fig_dir, name, meta):
    page = (fig_dir / f"{name}.html").read_text(encoding="utf-8")
    style = re.search(rf'<style id="fig-{re.escape(name)}-style">.*?</style>', page, re.S).group(0)
    svgs = svg_of(fig_dir / f"{name}.html")
    if meta.get("phone") and (fig_dir / f"{name}.phone.html").exists():
        svgs += svg_of(fig_dir / f"{name}.phone.html")
    kind = "animated" if meta.get("animated") else "still"
    notes = "".join(f"<li>{note}</li>" for note in meta.get("notes") or [])
    if notes:
        kind, notes = "stepped", f'<ol class="k-notes">{notes}</ol>'
    return (f'<figure class="k-figure" id="figure-{name}" data-kind="{kind}">{style}'
            f'<div class="diagram">{svgs}</div>{notes}<figcaption>{meta["caption"]}</figcaption></figure>')


def section_bounds(body, sid):
    start = body.index(f'<section id="{sid}">')
    return start, body.index("</section>", start)


def append_blocks(body, here, append):
    for sid, name in (append or {}).items():
        _, end = section_bounds(body, sid)
        body = body[:end] + (here / f"{name}.html").read_text(encoding="utf-8") + "\n" + body[end:]
    return body


def block_range(body, sid, first, last):
    start, end = section_bounds(body, sid)
    a = body.find(first, start, end)
    b = body.find(last, body.rfind("\n", start, a) + 1, end) if a >= 0 else -1
    if a < 0 or b < 0:
        raise SystemExit(f"section “{sid}” has no passage from “{first[:60]}” through “{last[:60]}”")
    a = body.rindex("\n", start, a) + 1
    whole_element = markup.element_end(body, b)
    if whole_element:
        return a, whole_element
    if body.rfind("<figure", a, b) > body.rfind("</figure>", a, b):
        b = body.index("</figure>", b) + len("</figure>")
    return a, body.index("\n", b)


def whole(body, sid, a, b, option, first):
    torn = blocks.cut(body, a, b)
    if torn:
        raise SystemExit(f"{option} in section “{sid}”, from “{first[:60]}”, cuts through {torn}")


def wrap_more(body, more):
    for m in more or []:
        a, b = block_range(body, m["section"], m["from"], m["through"])
        whole(body, m["section"], a, b, "more", m["from"])
        label = html.escape(m.get("button", words.ui("kit")["show_more"]))
        box = (f'<details class="k-more"><summary>{label}</summary>'
               f'<div class="k-more-body">\n{body[a:b]}\n</div></details>')
        body = body[:a] + box + body[b:]
    return body


def wrap_working(body, working):
    for w in working or []:
        a, b = block_range(body, w["section"], w["from"], w["through"])
        whole(body, w["section"], a, b, "working", w["from"])
        note = w.get("note", words.ui("kit")["working_note"])
        label = html.escape(w.get("button", words.ui("kit")["working_button"]))
        ready = re.sub(r"\s*\([^()]*\)$", "", w.get("button", ""))
        opened = f' data-opened="{html.escape(w["opened"], quote=True)}"' if w.get("opened") else ''
        keep = f' data-ready="{html.escape(ready)}"' if ready else ""
        button = "" if w.get("auto") else f'<button type="button" class="k-working-open"{keep} disabled>{label}</button>'
        box = (f'<div class="k-working" data-unlock="{w["unlock"]}"{' data-open="auto"' if w.get("auto") else ''}{opened}>'
               f'<p class="k-working-note">{note}</p>'
               f'{button}'
               f'<div class="k-working-body" tabindex="-1" hidden>\n{body[a:b]}\n</div></div>')
        body = body[:a] + box + body[b:]
    return body


def slots_for(lesson, prose):
    fig_dir = lesson / "2-figures"
    index = json.loads((fig_dir / "index.json").read_text(encoding="utf-8")) if (fig_dir / "index.json").exists() else {}
    names = re.findall(r"^\[\[([\w:-]+)\]\]\s*$", prose, re.M)
    slots, missing = {}, []
    for name in names:
        if name.startswith("diagram:"):
            key = name.split(":", 1)[1]
            if key in index and (fig_dir / f"{key}.html").exists():
                slots[name] = figure(fig_dir, key, index[key])
            else:
                missing.append(name)
        else:
            path = lesson / "3-page" / f"{name}.html"
            if path.exists():
                slots[name] = path.read_text(encoding="utf-8")
            else:
                missing.append(name)
    return slots, missing


def fill(shell, here, body):
    def directive(m):
        kind, arg = m.group(1), m.group(2)
        if kind == "BODY":
            return body
        if kind == "KIT":
            return (KIT / arg).read_text(encoding="utf-8")
        if kind == "FILE":
            return (here / arg).read_text(encoding="utf-8")
        if kind == "BASE64":
            return base64.b64encode((here / arg).read_bytes()).decode()
        return m.group(0)
    return re.sub(r"<!--(BODY|KIT|FILE|BASE64)(?::([\w./-]+))?-->", directive, shell)


def broken_links(page, here):
    found = []
    markupless = re.sub(r"<(script|style)\b.*?</\1>", "", page, flags=re.S)
    own = set(re.findall(r'\sid="([^"]+)"', markupless))
    for link in dict.fromkeys(re.findall(r'<(?:a|img|link|script)\b[^>]*?\s(?:href|src)="([^"]+)"', page)):
        if re.match(r"[a-z]+:|//", link):
            continue
        path, _, anchor = link.partition("#")
        target = (here / path.split("?")[0]).resolve() if path else None
        if target and not target.exists():
            found.append(f"broken link: {link}")
        elif anchor and (not target or target.suffix == ".html"):
            ids = set(re.findall(r'\sid="([^"]+)"', target.read_text(encoding="utf-8"))) if target else own
            if anchor not in ids:
                found.append(f"broken link: {link} (no such anchor)")
    return found


def check(html):
    problems = []
    wrong = markup.misnested(html)
    if wrong:
        problems.append(f"elements closed in the wrong order: {wrong}")
    if EM_DASH in html:
        problems.append(f"{html.count(EM_DASH)} em dash(es)")
    if re.search(r"\[\[[\w:-]+\]\]", html):
        problems.append("unfilled [[slot]]")
    if re.search(r"<!--(BODY|KIT|FILE|BASE64)", html):
        problems.append("unfilled shell directive")
    ids = Counter(re.findall(r'\sid="([^"]+)"', re.sub(r"<script\b.*?</script>", "", html, flags=re.S)))
    dupes = [i for i, n in ids.items() if n > 1]
    if dupes:
        problems.append(f"duplicate ids: {', '.join(dupes[:8])}")
    for i, script in enumerate(re.findall(r"<script>(.*?)</script>", html, re.S)):
        with tempfile.NamedTemporaryFile("w", suffix=".js", delete=False) as f:
            f.write(script)
        r = subprocess.run(["node", "--check", f.name], capture_output=True, text=True)
        os.unlink(f.name)
        if r.returncode:
            problems.append(f"script {i + 1} does not parse: {r.stderr.strip().splitlines()[-1] if r.stderr.strip() else ''}")
    return problems


def same_anchors(body, original):
    """Give sections and folds the ids the original has, so that links and build.py work in both editions."""
    for tag, pattern, ids in (("section", r'<section id="([^"]+)">', blocks.section_ids(original)),
                              ("fold", r'<details class="k-fold" id="([^"]+)">', blocks.fold_ids(original))):
        found = re.findall(pattern, body)
        if len(found) != len(ids):
            raise SystemExit(f"the translation has {len(found)} {tag}s and the original has {len(ids)}")
        queue = iter(ids)
        body = re.sub(pattern, lambda m: m.group(0).replace(f'id="{m.group(1)}"', f'id="{next(queue)}"'), body)
    return body


def heading_ids(body, lesson):
    """Give every h3 an id; a translated page takes the ids of the English one."""
    taken = set(re.findall(r'\sid="([^"]+)"', body))
    english = []
    built = course.ASSETS / lesson.name / "3-page" / "3-page.html"
    if course.TRANSLATED and built.exists():
        english = re.findall(r'<h3 id="([^"]+)"', built.read_text(encoding="utf-8"))
    if len(english) != len(re.findall(r"<h3>", body)):
        english = []
    queue = iter(english)

    def one(m):
        first = next(queue, None) or re.sub(r"[^a-z0-9]+", "-", html.unescape(re.sub(r"<[^>]+>", "", m.group(1))).lower()).strip("-") or "part"
        name, n = first, 2
        while name in taken:
            name, n = f"{first}-{n}", n + 1
        taken.add(name)
        return f'<h3 id="{name}">{m.group(1)}</h3>'

    return re.sub(r"<h3>(.*?)</h3>", one, body, flags=re.S)


def lead(body):
    """The paragraph that opens the first section is set larger."""
    return re.sub(r'\A(\s*(?:<nav\b.*?</nav>\s*)?<section id="[^"]+">\s*(?:<h2>.*?</h2>\s*)?)<p>', r'\1<p class="lead">', body, count=1, flags=re.S)


def contents(body, items):
    if len(items) < 4:
        return body
    links = "".join(f'<li><a href="#{sid}">{title}</a></li>' for sid, title in items)
    return f'<nav class="toc" aria-label="{words.ui("kit")["contents"]}"><details><summary>{words.ui("kit")["on_this_page"]}</summary><ol>{links}</ol></details></nav>\n' + body


def motion_text(body, still):
    for moving, resting in (still or {}).items():
        if moving not in body:
            raise SystemExit(f"still_text phrase not found: {moving[:60]}")
        body = body.replace(moving, f'<span class="k-motion-text">{moving}</span><span class="k-still-text">{resting}</span>', 1)
    return body


def build(lesson, figures=True, drop_heading=None, append=None, working=None, still_text=None, more=None, number=None, terms_of=None):
    lesson = Path(lesson).resolve()
    here = lesson / "3-page"
    if figures and (lesson / "2-figures" / "figures.mjs").exists():
        subprocess.run(["node", str(KIT / "build-figures.mjs"), str(lesson / "2-figures" / "figures.mjs")], check=True, stdout=subprocess.DEVNULL)
    source = (lesson / "1-prose.md").read_text(encoding="utf-8")
    source, tips = formulas.extract(source)
    slots, missing = slots_for(lesson, source)
    prose, made = moments.extract(source, slots, lesson / "1-prose.md")
    slots.update(made)
    with tempfile.TemporaryDirectory() as tmp:
        flat = Path(tmp) / "1-prose.md"
        flat.write_text(prose, encoding="utf-8")
        args = []
        for name in re.findall(r"^\[\[([\w:-]+)\]\]\s*$", prose, re.M):
            path = Path(tmp) / f"{name.replace(':', '-')}.html"
            path.write_text(slots.get(name, f'<p class="pending">[pending: {name}]</p>'), encoding="utf-8")
            args += ["--slot", f"{name}={path}"]
        body = subprocess.run([sys.executable, str(LADDER / "scripts/prose.py"), str(flat), *args],
                              capture_output=True, text=True, check=True).stdout
    if course.TRANSLATED:
        original = course.ASSETS / lesson.name / "1-prose.md"
        body = same_anchors(body, original.read_text(encoding="utf-8"))
    if drop_heading:
        body = re.sub(rf'(<section id="{re.escape(drop_heading)}">\n)<h2>.*?</h2>\n', r"\1", body, count=1)
    blocks.check_held(body)
    body = append_blocks(body, here, append)
    body = wrap_more(body, more)
    body = wrap_working(body, working)
    body = motion_text(body, still_text)
    number = number or course.number_of(lesson)
    root = chrome.relative_root(here)
    assets = chrome.relative_assets(here)
    entries = chrome.contents(body)
    body = heading_ids(body, lesson)
    body = blocks.finish(body, number, root, lesson, here)
    body, lost = formulas.attach(body, tips, words.ui("site")["formally"])
    body = terms.mark(body, terms_of or number)
    body = contents(lead(body), entries)
    body = highlight.highlight(body)
    page = fill((here / "shell.html").read_text(encoding="utf-8"), here, body + "\n" + terms.symbols(terms_of or number) + terms.formals(terms_of or number))
    page = chrome.wrap(page, root, number, entries, here / "3-page.html")
    (here / "3-page.src.html").write_text(markup.unbroken(page), encoding="utf-8")
    subprocess.run(["node", str(KIT / "math.mjs"), str(here / "3-page.src.html"), str(here / "3-page.html"), "--css", f"{assets}/katex/katex.min.css"], check=True)
    for css in ("tokens.css", "lesson.css"):
        text = (KIT.parent / css).read_text(encoding="utf-8").replace('url("site/', f'url("{assets}/site/')
        (here / css).write_text(text, encoding="utf-8")
    html = (here / "3-page.html").read_text(encoding="utf-8")
    if not html.lstrip().lower().startswith("<!doctype"):
        html = f'<!doctype html>\n<html lang="{words.ui("kit")["lang"]}">\n' + html.lstrip() + "\n</html>\n"
        (here / "3-page.html").write_text(html, encoding="utf-8")
    stamp.stamp(here / "3-page.html")
    problems = check(html) + broken_links(html, here) + [f"missing slot {m}" for m in missing] + [f"this tip’s formula is not on the page: {tip[:60]}" for tip in lost] + [f"no display formula right before: {line[:60]}" for line in formulas.stray((lesson / "1-prose.md").read_text(encoding="utf-8"))]
    print(f"{here / '3-page.html'}: {len(html) // 1024} KB, {len(slots)} slots filled")
    for p in problems:
        print(f"problem: {p}")
    return not problems


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("lesson")
    ap.add_argument("--no-figures", action="store_true", help="skip rebuilding 2-figures/")
    ap.add_argument("--drop-heading", help="section id whose h2 the page header already shows")
    a = ap.parse_args()
    sys.exit(0 if build(a.lesson, figures=not a.no_figures, drop_heading=a.drop_heading) else 1)


if __name__ == "__main__":
    main()
