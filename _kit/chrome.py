"""Wrap a built page in the course's top bar, chapter list, banner, page contents and pager."""
import html
import os
import re

import course


SOURCE = "https://github.com/klaygomes/uml-lessons"
FOOTER = """<footer class="site-footer">
<p>{name}, a course from <a href="https://www.estacouveflor.com/">Esta couve flor</a>.</p>
<ul><li><a href="{source}">Source on GitHub</a></li><li><a href="{root}/credits.html">Credits and license</a></li></ul>
</footer>
"""


def lesson_footer(footer):
    """The shell's footer without its license and drawing credits, which the credits page holds."""
    spans = [span for span in re.findall(r"<span\b[^>]*>.*?</span>", footer, re.S) if not re.search(r"LICENSE|Lab drawing", span)]
    return f'<footer>{"".join(spans)}</footer>\n' if spans else ""


BOOK = ('<a href="https://www.cs.huji.ac.il/~shais/UnderstandingMachineLearning/">Understanding Machine Learning</a> '
        'by Shai Shalev-Shwartz and Shai Ben-David (Cambridge University Press, 2014), told our own way.')


def credit(number):
    return f'<p class="k-credit">This lesson follows chapter {number.rstrip("ab")} of {BOOK}</p>\n'


def relative_root(folder):
    return os.path.relpath(course.ROOT, folder)


def url(row, root):
    return f'{root}/{row["folder"].name}/3-page/3-page.html'


def part_of(number):
    return next((name for name, rows in course.parts() if any(r["n"] == number for r in rows)), "")


def topbar(root):
    return f"""<a class="skip" href="#story">Skip to the lesson</a>
<nav class="site-bar" aria-label="Site">
<button type="button" class="bar-button menu-button" aria-controls="site-side" aria-expanded="false" aria-label="All lessons"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg></button>
<a class="brand" href="{root}/index.html"><img src="{root}/site/art/romanesco.webp" alt="" width="40" height="40"><span>{course.NAME}</span></a>
<div class="bar-links"><a href="https://www.estacouveflor.com/stm32-lessons/">STM32, step by step</a><a href="https://www.estacouveflor.com/">Esta couve flor</a></div>
<button type="button" class="bar-button search-button" data-root="{root}" aria-label="Search the course"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg></button>
</nav>
"""


def sidebar(root, current):
    out = [f'<nav class="site-side" id="site-side" aria-label="Lessons"><a class="side-home{" current" if current == "home" else ""}" href="{root}/index.html">Start here</a>']
    for name, rows in course.parts():
        opened = " open" if any(r["n"] == current for r in rows) else ""
        items = "".join(
            f'<li><a href="{url(r, root)}"{" class=\"current\" aria-current=\"page\"" if r["n"] == current else ""}>'
            f'<span class="n">{r["n"]}</span><span>{html.escape(r["title"])}</span></a></li>'
            for r in rows if r["folder"])
        out.append(f"<details{opened}><summary>{html.escape(name)}</summary><ol>{items}</ol></details>")
    out.append("</nav>")
    return "".join(out)


def on_page(entries):
    if not entries:
        return '<aside class="site-onpage"></aside>'
    links = "".join(f'<li><a href="#{sid}">{title}</a></li>' for sid, title in entries)
    return f'<aside class="site-onpage"><nav aria-label="On this page"><p>On this page</p><ul>{links}</ul></nav></aside>'


def pager(root, number):
    rows = [r for r in course.plan() if r["folder"]]
    at = next((i for i, r in enumerate(rows) if r["n"] == number), None)
    if at is None:
        return ""
    def side(kind, label, href, title):
        return f'<a class="{kind}" href="{href}"><span>{label}</span><b>{html.escape(title)}</b></a>'
    before = (side("previous", f'Previous: lesson {rows[at - 1]["n"]}', url(rows[at - 1], root), rows[at - 1]["title"]) if at
              else side("previous", "Back", f"{root}/index.html", "Start here"))
    after = side("next", f'Next: lesson {rows[at + 1]["n"]}', url(rows[at + 1], root), rows[at + 1]["title"]) if at + 1 < len(rows) else ""
    return f'<nav class="pager" aria-label="Previous and next lesson">{before}{after}</nav>\n'


def banner(crumbs, header):
    return f'<div class="banner"><div class="banner-text">{crumbs}{header}</div></div>\n'


def head_links(root):
    return f'<link rel="stylesheet" href="{root}/site/site.css">\n'


def scripts(root, lesson):
    runner = f'<script src="{root}/site/python.js" defer></script>\n' if lesson else ""
    return f'<script src="{root}/site/site.js" defer></script>\n' + runner


def wrap(page, root, number, entries):
    """Rearrange a filled shell: its crumbs and header move into the banner, its wrap becomes the story column."""
    page = re.sub(r'<link rel="preconnect"[^>]*>\n?', "", page)
    header = re.search(r"[ \t]*<header>.*?</header>\n?", page, re.S)
    start = page.find('<div class="wrap">')
    footer_end = page.rfind("</footer>")
    end = page.find("</div>", footer_end)
    if not header or start < 0 or footer_end < 0 or end < 0:
        raise SystemExit("shell.html needs <div class=\"wrap\"> holding a <header> and a <footer>")
    title = header.group(0)
    if number:
        title = title.replace("<h1>", f'<h1><span class="n">{number}</span> ', 1)
        where = " <span aria-hidden=\"true\">›</span> ".join(
            f"<span>{html.escape(x)}</span>" for x in (part_of(number), f"Lesson {number}") if x)
    else:
        where = f"<span>{course.NAME}</span>"
    crumbs = f'<nav class="crumbs" aria-label="Where you are">{where}</nav>'
    inner = page[start + len('<div class="wrap">'):end]
    inner = re.sub(r'[ \t]*<nav class="crumbs".*?</nav>\n?', "", inner, count=1, flags=re.S)
    inner = inner.replace(header.group(0), "", 1)
    footer = inner.rfind("<footer")
    inner = inner[:footer] + (pager(root, number) if number else "") + lesson_footer(inner[footer:])
    if number:
        inner += credit(number)
    built = (topbar(root) + banner(crumbs, title) + '<div class="site">\n' + sidebar(root, number or "")
             + '\n<main class="wrap" id="story">' + inner + "</main>\n" + on_page(entries) + "\n</div>\n" + FOOTER.format(name=course.NAME, source=SOURCE, root=root) + scripts(root, bool(number)))
    page = page[:start] + built + page[end + len("</div>"):]
    at = page.find("<style")
    return page[:at] + head_links(root) + page[at:] if at >= 0 else head_links(root) + page


def contents(body):
    return re.findall(r'<section id="([^"]+)">\n<h2>(.*?)</h2>', body)


def standalone(title, lead, body):
    """A page that isn't a lesson, such as the credits."""
    page = f"""<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<link rel="stylesheet" href="tokens.css">
<link rel="stylesheet" href="lesson.css">
<style>
</style>
<div class="wrap">
<header><h1>{title}</h1><p class="question">{lead}</p></header>
{body}
<footer></footer>
</div>
</html>
"""
    return wrap(page, ".", None, contents(body))
