"""Write the course home, index.html, and the search index."""
import html

import chrome
import course
import credits
import search

INTRO = """<p>So the mail filter is yours now. It gets every message your users labelled exactly right, and on new mail it might as well toss a coin. Embarrassing? Very. It’s also the best question in machine learning, and you’re going to chase it all the way down.</p>
<p>You can program, and you’re happy to read a formula when somebody reads it with you. That’s all you need. Never met a probability bound? Good, you’ll meet your first one because the filter forces you to.</p>
<p>Every lesson opens on a bug your users notice. You argue with it, work out what’s going on, prove it, and then fix it yourself in a lab, right here in the page.</p>"""


def lesson(row):
    folder, n = row["folder"], row["n"]
    page = folder / "3-page/3-page.html"
    title = html.escape(row["title"])
    if page.exists():
        title = f'<a href="{chrome.url(row, ".")}">{title}</a>'
    quiet = [f'<a href="{folder.name}/{name}">{label}</a>'
             for name, label in (("1-prose.html", "lesson text"), ("1-sheet.html", "teacher’s sheet (answers inside)"))
             if (folder / name).exists()]
    return (f'<li><span class="n">{n}</span><div><h3>{title}</h3><p>{html.escape(row["lead"])}</p>'
            f'<p class="extras">{" · ".join(quiet)}</p></div></li>')


def build():
    groups = [(name, [r for r in rows if r["folder"]]) for name, rows in course.parts()]
    sections = [f'<section id="start-here">\n<h2>Start here</h2>\n{INTRO}\n'
                f'<div class="mascot romanesco" role="note"><p class="mascot-label">Keep in mind</p><p>The lessons build on one another, so take them in order. Stuck on a symbol or a word with a dotted line under it? Point at it, or tap it.</p></div>\n'
                f'<p>Ready? <a href="{chrome.url(groups[0][1][0], ".")}">Go and meet the filter that learned nothing.</a></p>\n</section>']
    for i, (name, rows) in enumerate(groups, 1):
        sections.append(f'<section id="part-{i}">\n<h2>{html.escape(name)}</h2>\n<ol class="course">\n'
                        + "\n".join(lesson(r) for r in rows) + "\n</ol>\n</section>")
    body = "\n".join(sections)
    page = f"""<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{course.NAME}</title>
<link rel="stylesheet" href="tokens.css">
<link rel="stylesheet" href="lesson.css">
<style>
.mascot {{ font-family: var(--font-ui); }}
</style>
<div class="wrap">
<header><h1>{course.NAME}</h1><p class="question">Build a mail filter that learns, and find out why it can.</p></header>
{body}
<footer></footer>
<p class="k-credit">The course follows {chrome.BOOK}</p>
</div>
</html>
"""
    page = chrome.wrap(page, ".", None, chrome.contents(body))
    page = page.replace('class="side-home"', 'class="side-home current"', 1)
    (course.ROOT / "index.html").write_text(page, encoding="utf-8")
    print(course.ROOT / "index.html")
    print(search.write())
    credits.build()


if __name__ == "__main__":
    build()
