"""Check the terms: new terms have tips, mentions never look ahead, and built links resolve."""
import json
import re
import subprocess
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote

sys.path.insert(0, str(Path(__file__).resolve().parent))
import course
import formulas
import markup
import words

VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"}


class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids, self.links, self.open, self.tips = set(), [], [], []

    def handle_starttag(self, tag, attributes):
        a = dict(attributes)
        if a.get("id"):
            self.ids.add(a["id"])
        for key in ("href", "src"):
            if a.get(key):
                self.links.append(a[key])
        if "term" in (a.get("class") or "").split():
            self.tips += [f"a tip inside <{t}>" for t in self.open if t in ("h1", "h2", "h3", "h4", "a", "code", "pre", "figure", "nav", "button")]
        if tag not in VOID:
            self.open.append(tag)

    def handle_endtag(self, tag):
        if tag in self.open:
            while self.open.pop() != tag:
                pass


def read(path, cache):
    if path not in cache:
        page = Links()
        page.feed(path.read_text(encoding="utf-8"))
        cache[path] = page
    return cache[path]


def all_entries(rows):
    found = [(name, e, "terms.yml") for name, e in course.read_terms(course.ROOT / "terms.yml").items()]
    for row in rows:
        path = row["folder"] and row["translated"] and row["folder"] / "terms.yml"
        if path and path.exists():
            found += [(name, e, f"{row['folder'].name}/terms.yml") for name, e in course.read_terms(path, row["n"]).items()]
    return found


def term_problems(rows, checked):
    entries = all_entries(rows if len(checked) > 1 else [r for r in rows if rows.index(r) <= rows.index(checked[0])])
    known = {form.lower() for name, e, _ in entries for form in [name, *e.get("also", [])]}
    order = {row["n"]: i for i, row in enumerate(rows)}
    problems = [f"{where}: {name} is introduced in unknown lesson {e['lesson']}" for name, e, where in entries if str(e["lesson"]) not in order]
    wanted = {row["n"] for row in checked}
    started = {str(e["lesson"]) for _, e, _ in entries} & wanted
    table = (course.ASSETS / "series.md").read_text(encoding="utf-8").split("## Lessons", 1)[1].split("\n## ", 1)[0]
    for line in [] if course.TRANSLATED else table.splitlines():
        cells = [c.strip() for c in line.strip("|").split("|")]
        if len(cells) > 4 and cells[0] in started:
            for new in cells[4].split(","):
                word = new.strip().lower()
                if word and not any(word == k or k.startswith(f"{word} ") for k in known):
                    problems.append(f"series.md: lesson {cells[0]} introduces “{word}” and terms.yml has no tip for it")
    notes = []
    for row in checked:
        prose = row["folder"] and row["folder"] / "1-prose.md"
        if not prose or not prose.exists():
            continue
        text = prose.read_text(encoding="utf-8")
        whole = [e["tex"] for e in course.terms(row["n"]).values() if "tex" in e]
        notes += [f"note: {prose.parent.name}: display formula with no whole tip: {tex[:60]}" for tex in formulas.untipped(text, whole)]
        problems += [f"{prose.parent.name}: no display formula right before: {line[:60]}" for line in formulas.stray(text)]
        ahead = sorted({n for n in re.findall(r"\b[Ll]essons? (\d+[ab]?)\b", text) if order.get(n, -1) > order[row["n"]]}, key=order.get)
        if ahead:
            notes.append(f"note: {prose.parent.name} points ahead to lesson {', '.join(ahead)}")
    return problems, notes


def link_problems(rows, whole):
    pages = [course.ROOT / "index.html", course.ROOT / "credits.html"] if whole else []
    for row in rows:
        if row["folder"]:
            pages += [row["folder"] / "3-page/3-page.html", row["folder"] / "1-prose.html", row["folder"] / "1-sheet.html"]
    cache, problems = {}, []
    for path in filter(Path.exists, pages):
        page = read(path, cache)
        wrong = markup.misnested(path.read_text(encoding="utf-8"))
        if wrong:
            problems.append(f"{path.relative_to(course.ROOT)}: elements closed in the wrong order: {wrong}")
        where = path.relative_to(course.ROOT)
        problems += [f"{where}: {p}" for p in sorted(set(page.tips))]
        for link in page.links:
            if re.match(r"[a-z]+:|//", link):
                continue
            target, _, anchor = link.partition("#")
            file = (path.parent / unquote(target.split("?")[0])).resolve() if target else path
            if not file.exists():
                problems.append(f"{where}: broken link {link}")
            elif anchor and file.suffix == ".html" and anchor not in read(file, cache).ids:
                problems.append(f"{where}: no #{anchor} in {target or 'this page'}")
    return problems


def on_the_pages(rows):
    """Notes from the built pages: formulas marked only in part, and the tips each lesson inherits."""
    pages = [str(p) for row in rows if row["folder"] for p in [row["folder"] / "3-page/3-page.html"] if p.exists()]
    run = subprocess.run(["node", str(course.ASSETS / "_kit/check_look.mjs"), "--formulas", *pages], capture_output=True, text=True)
    if run.returncode:
        return [f"note: formulas and inherited tips NOT checked: {(run.stdout + run.stderr).strip()[:200]}"]
    found = json.loads(run.stdout)
    partly = {(f["page"].split("/")[0], f["tex"]): f["tips"] for f in found if f["tex"] is not None and f["tips"] and not f["whole"]}
    notes = [f"note: {page} marks only part of \\({tex}\\): {', '.join(tips)}" for (page, tex), tips in sorted(partly.items())]
    for shown in (f for f in found if f["tex"] is None):
        folder = shown["page"].split("/")[0]
        number = course.number_of(folder)
        terms = course.terms(number)
        gone = sorted(set(shown["tips"]) - set(terms))
        if gone:
            notes.append(f"note: rebuild {folder}/3-page: it was built before these terms changed: {', '.join(gone)}")
        inherited = sorted(name for name in shown["tips"] if name in terms and str(terms[name]["lesson"]) != number)
        if inherited:
            notes.append(f"note: {folder} shows inherited tips, check each is true here: {', '.join(inherited)}")
    return notes


def main():
    rows = course.plan()
    asked = {Path(a).resolve().name for a in sys.argv[1:]}
    checked = [r for r in rows if r["folder"] and r["translated"] and (not asked or r["folder"].name in asked)]
    if asked and len(checked) != len(asked):
        sys.exit(f"give lesson folders, such as {rows[0]['folder'].name}")
    problems, notes = term_problems(rows, checked)
    problems += link_problems(checked, not asked)
    problems += [] if course.TRANSLATED else [f"{path}: run python3 _kit/words.py" for path in words.stale()]
    notes += on_the_pages(checked)
    print("\n".join(notes + problems) or "Terms and links are fine.")
    sys.exit(bool(problems))


if __name__ == "__main__":
    main()
