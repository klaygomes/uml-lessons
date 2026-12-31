"""Write the course home, index.html, and the search index."""
import html

import chrome
import course
import credits
import search
import stamp
import words

W = words.ui("home")


def lesson(row):
    folder, n = row["folder"], row["n"]
    page = folder / "3-page/3-page.html"
    title = html.escape(row["title"])
    if page.exists():
        title = f'<a href="{chrome.url(row, ".")}">{title}</a>'
    quiet = [f'<a href="{row["path"]}/{name}">{label}</a>'
             for name, label in (("1-prose.html", W["lesson_text"]), ("1-sheet.html", W["sheet"]))
             if row["translated"] and (folder / name).exists()]
    return (f'<li><span class="n">{n}</span><div><h3>{title}</h3><p>{html.escape(row["lead"])}</p>'
            f'<p class="extras">{" · ".join(quiet)}</p></div></li>')


def build():
    groups = [(name, [r for r in rows if r["folder"]]) for name, rows in course.parts()]
    start = words.ui("kit")["start_here"]
    intro = "\n".join(f"<p>{paragraph}</p>" for paragraph in W["intro"])
    sections = [f'<section id="start-here">\n<h2>{start}</h2>\n{intro}\n'
                f'<div class="mascot romanesco" role="note"><p class="mascot-label">{words.ui("kit")["cast"]["romanesco"]}</p><p>{W["keep_in_mind"]}</p></div>\n'
                f'<p>{W["ready"]} <a href="{chrome.url(groups[0][1][0], ".")}">{W["first_link"]}</a></p>\n</section>']
    for i, (name, rows) in enumerate(groups, 1):
        sections.append(f'<section id="part-{i}">\n<h2>{html.escape(name)}</h2>\n<ol class="course">\n'
                        + "\n".join(lesson(r) for r in rows) + "\n</ol>\n</section>")
    body = "\n".join(sections)
    path = course.ROOT / "index.html"
    assets = chrome.relative_assets(course.ROOT)
    page = f"""<!doctype html>
<html lang="{words.ui("kit")["lang"]}">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{course.NAME}</title>
<link rel="stylesheet" href="{assets}/tokens.css">
<link rel="stylesheet" href="{assets}/lesson.css">
<style>
.mascot {{ font-family: var(--font-ui); }}
</style>
<div class="wrap">
<header><h1>{course.NAME}</h1><p class="question">{W["lead"]}</p></header>
{body}
<footer></footer>
<p class="k-credit">{W["footer_credit"].format(book=chrome.BOOK)}</p>
</div>
</html>
"""
    page = chrome.wrap(page, ".", None, chrome.contents(body), path, named=False)
    page = page.replace('class="side-home"', 'class="side-home current"', 1)
    path.write_text(page, encoding="utf-8")
    print(path)
    print(search.write())
    credits.build()
    for page in (path, course.ROOT / "credits.html"):
        stamp.stamp(page)


if __name__ == "__main__":
    build()
