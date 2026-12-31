"""Wrap a built page in the course's top bar, chapter list, banner, page contents and pager."""
import html
import os
import re

import course
import words

W = words.ui("kit")


SOURCE = "https://github.com/klaygomes/uml-lessons"
FOOTER = """<footer class="site-footer">
<p>{line}</p>
<ul><li><a href="{source}">{source_word}</a></li><li><a href="{root}/credits.html">{credits_word}</a></li></ul>
</footer>
"""


def lesson_footer(footer):
    """The shell's footer without its license and drawing credits, which the credits page holds."""
    spans = [span for span in re.findall(r"<span\b[^>]*>.*?</span>", footer, re.S) if not re.search(r"LICENSE|Lab drawing", span)]
    return f'<footer>{"".join(spans)}</footer>\n' if spans else ""


BOOK = W["book"]


def credit(number):
    return f'<p class="k-credit">{W["credit"].format(chapter=number.rstrip("ab"), book=BOOK)}</p>\n'


def relative_root(folder):
    return os.path.relpath(course.ROOT, folder)


def relative_assets(folder):
    return os.path.relpath(course.ASSETS, folder)


def url(row, root):
    return f'{root}/{row["path"]}/3-page/3-page.html'


def part_of(number):
    return next((name for name, rows in course.parts() if any(r["n"] == number for r in rows)), "")


def topbar(root, assets, switch=""):
    return f"""<a class="skip" href="#story">{W["skip"]}</a>
<nav class="site-bar" aria-label="{W["site_nav"]}">
<button type="button" class="bar-button menu-button" aria-controls="site-side" aria-expanded="false" aria-label="{W["all_lessons"]}"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg></button>
<a class="brand" href="{root}/index.html"><img src="{assets}/site/art/romanesco.webp" alt="" width="40" height="40"><span>{course.NAME}</span></a>
{switch}<div class="bar-links">{"".join(f'<a href="{href}">{label}</a>' for label, href in W["bar_links"])}</div>
<button type="button" class="bar-button search-button" data-root="{root}" aria-label="{W["search_course"]}"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg></button>
</nav>
"""


def sidebar(root, current, switch=""):
    out = [f'<nav class="site-side" id="site-side" aria-label="{W["lessons_nav"]}"><a class="side-home{" current" if current == "home" else ""}" href="{root}/index.html">{W["start_here"]}</a>']
    for name, rows in course.parts():
        opened = " open" if any(r["n"] == current for r in rows) else ""
        items = "".join(
            f'<li><a href="{url(r, root)}"{" class=\"current\" aria-current=\"page\"" if r["n"] == current else ""}>'
            f'<span class="n">{r["n"]}</span><span>{html.escape(r["title"])}</span></a></li>'
            for r in rows if r["folder"])
        out.append(f"<details{opened}><summary>{html.escape(name)}</summary><ol>{items}</ol></details>")
    here = ' current" aria-current="page' if current == "credits" else ""
    out.append(f'<a class="side-home{here}" href="{root}/credits.html">{words.ui("credits")["title"]}</a>')
    out.append(switch.replace('class="language"', 'class="side-home side-language"'))
    out.append("</nav>")
    return "".join(out)


def on_page(entries):
    if not entries:
        return '<aside class="site-onpage"></aside>'
    links = "".join(f'<li><a href="#{sid}">{title}</a></li>' for sid, title in entries)
    return f'<aside class="site-onpage"><nav aria-label="{W["on_this_page"]}"><p>{W["on_this_page"]}</p><ul>{links}</ul></nav></aside>'


def pager(root, number):
    rows = [r for r in course.plan() if r["folder"]]
    at = next((i for i, r in enumerate(rows) if r["n"] == number), None)
    if at is None:
        return ""
    def side(kind, label, href, title):
        return f'<a class="{kind}" href="{href}"><span>{label}</span><b>{html.escape(title)}</b></a>'
    before = (side("previous", W["previous"].format(n=rows[at - 1]["n"]), url(rows[at - 1], root), rows[at - 1]["title"]) if at
              else side("previous", W["back"], f"{root}/index.html", W["start_here"]))
    after = side("next", W["next"].format(n=rows[at + 1]["n"]), url(rows[at + 1], root), rows[at + 1]["title"]) if at + 1 < len(rows) else ""
    return f'<nav class="pager" aria-label="{W["pager_label"]}">{before}{after}</nav>\n'


def banner(crumbs, header):
    return f'<div class="banner"><div class="banner-text">{crumbs}{header}</div></div>\n'


def head_links(assets, alternates=""):
    return f'<link rel="stylesheet" href="{assets}/site/site.css">\n' + alternates + words.handover()


def scripts(assets, lesson):
    runner = f'<script src="{assets}/site/python.js" defer></script>\n' if lesson else ""
    return f'<script src="{assets}/site/site.js" defer></script>\n' + runner


def counterpart(path):
    """The language switch and hreflang links for a page that exists in the other edition too."""
    if not path:
        return "", ""
    relative = path.relative_to(course.ROOT)
    other = (course.ASSETS if course.TRANSLATED else course.ASSETS / "pt") / relative
    if not other.exists():
        return "", ""
    english = f"{course.SITE_URL}{relative.as_posix()}"
    portuguese = f"{course.SITE_URL}pt/{relative.as_posix()}"
    alternates = (f'<link rel="alternate" hreflang="en" href="{english}">\n'
                  f'<link rel="alternate" hreflang="pt-BR" href="{portuguese}">\n')
    href = os.path.relpath(other, path.parent)
    return f'<a class="language" href="{href}" hreflang="{W["other_lang"]}" lang="{W["other_lang"]}">{W["other_language"]}</a>', alternates


def wrap(page, root, number, entries, path=None, named=True):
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
        name = re.sub(r"<[^>]+>", "", re.search(r"<h1>(.*?)</h1>", title, re.S).group(1)).strip()
        title = title.replace("<h1>", f'<h1><span class="n">{number}</span> ', 1)
        part = part_of(number)
        where = (f'<span>{html.escape(part)}</span><span class="sep" aria-hidden="true">&gt;</span>' if part else "") + f'<span class="here"><span class="n">{number}</span> {name}</span>'
    else:
        where = f"<span>{course.NAME}</span>" if named else ""
    crumbs = f'<nav class="crumbs" aria-label="{W["where"]}">{where}</nav>' if where else ""
    inner = page[start + len('<div class="wrap">'):end]
    inner = re.sub(r'[ \t]*<nav class="crumbs".*?</nav>\n?', "", inner, count=1, flags=re.S)
    inner = inner.replace(header.group(0), "", 1)
    footer = inner.rfind("<footer")
    inner = inner[:footer] + (pager(root, number) if number else "") + lesson_footer(inner[footer:])
    if number:
        inner += credit(number)
    assets = os.path.relpath(course.ASSETS, path.parent) if path else root
    switch, alternates = counterpart(path)
    built = (topbar(root, assets, switch) + banner(crumbs, title) + '<div class="site">\n' + sidebar(root, number or ("credits" if path and path.name == "credits.html" else ""), switch)
             + '\n<main class="wrap" id="story">' + inner + "</main>\n" + on_page(entries) + "\n</div>\n" + FOOTER.format(line=W["footer_line"].format(name=course.NAME), source=SOURCE, root=root, source_word=W["source"], credits_word=W["credits_link"]) + scripts(assets, bool(number)))
    page = page[:start] + built + page[end + len("</div>"):]
    at = page.find("<style")
    return page[:at] + head_links(assets, alternates) + page[at:] if at >= 0 else head_links(assets, alternates) + page


def contents(body):
    return re.findall(r'<section id="([^"]+)">\n<h2>(.*?)</h2>', body)


def standalone(title, lead, body, path):
    """A page that isn't a lesson, such as the credits."""
    assets = relative_assets(path.parent)
    page = f"""<!doctype html>
<html lang="{W["lang"]}">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<link rel="stylesheet" href="{assets}/tokens.css">
<link rel="stylesheet" href="{assets}/lesson.css">
<style>
</style>
<div class="wrap">
<header><h1>{title}</h1><p class="question">{lead}</p></header>
{body}
<footer></footer>
</div>
</html>
"""
    return wrap(page, ".", None, contents(body), path, named=False)
