import html
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path

KIT = Path(__file__).resolve().parent
sys.path.insert(0, str(KIT))

import blocks  # noqa: E402
import chrome  # noqa: E402
import course  # noqa: E402
import formulas  # noqa: E402
import stamp  # noqa: E402
import highlight  # noqa: E402
import markup  # noqa: E402
import moments  # noqa: E402
import terms  # noqa: E402
import words  # noqa: E402

W = words.ui("kit")
DOCS = W["docs"]
WARNING = (f'<div class="mascot broccoli" role="note"><p class="mascot-label">{W["spoilers_title"]}</p>'
           f'<p>{W["spoilers"]}</p></div>')
SLOT = re.compile(r"^\[\[([\w:-]+)\]\]\s*$", re.M)
LABEL = re.compile(r"^[A-Z][\w'’ -]{1,30}: ")


def lesson_title(folder: Path) -> str:
    prose = folder / "1-prose.md"
    if prose.exists():
        first = next((l for l in prose.read_text(encoding="utf-8").splitlines() if l.startswith("# ")), "")
        if first:
            return first[2:].strip()
    return folder.name


def sectioned(text: str) -> str:
    lines = []
    for line in text.splitlines():
        if line.startswith("# "):
            continue
        if LABEL.match(line) and lines and lines[-1].strip():
            lines.append("")
        lines.append(line)
    text = "\n".join(lines).strip("\n")
    head, sep, rest = text.partition("\n## ")
    if text.startswith("## "):
        return text + "\n"
    if not sep:
        return "## Overview\n" + text + "\n"
    return "## Overview\n" + head + "\n\n## " + rest + "\n"


def links_to_page(body: str) -> str:
    here = set(re.findall(r'\bid="([^"]+)"', body))
    return re.sub(r'href="#([^"]+)"', lambda m: m.group(0) if m.group(1) in here else f'href="3-page/3-page.html#{m.group(1)}"', body)


def render(md: Path) -> str:
    text, tips = formulas.extract(sectioned(md.read_text(encoding="utf-8")))
    slots = {name: f'<p class="pending">{W["built_on_lesson"].format(name=html.escape(name))}</p>' for name in SLOT.findall(text)}
    text, made = moments.extract(text, slots, md)
    slots.update(made)
    with tempfile.TemporaryDirectory() as tmp:
        flat = Path(tmp) / md.name
        flat.write_text(text, encoding="utf-8")
        args = []
        for name in SLOT.findall(text):
            slot = Path(tmp) / f"{name.replace(':', '-')}.html"
            slot.write_text(slots[name], encoding="utf-8")
            args += ["--slot", f"{name}={slot}"]
        body = subprocess.run([sys.executable, str(moments.LADDER / "scripts/prose.py"), str(flat), *args],
                              capture_output=True, text=True, check=True).stdout
    number = course.number_of(md.parent)
    blocks.check_held(body)
    body = blocks.finish(body, number, "..", md.parent, md.parent)
    body, _ = formulas.attach(body, tips, words.ui("site")["formally"])
    body = terms.mark(body, number)
    return links_to_page(highlight.highlight(body)) + terms.symbols(number) + terms.formals(number)


def page(folder: Path, md: Path, body: str) -> str:
    number = course.number_of(folder)
    sheet = md.name == "1-sheet.md"
    title = f"{DOCS[md.name]}: {lesson_title(folder)}"
    other = "1-sheet.html" if not sheet else "1-prose.html"
    if course.TRANSLATED and not sheet:
        other = os.path.relpath(course.ASSETS / folder.name / other, folder)
    other_label = DOCS["1-sheet.md" if not sheet else "1-prose.md"] + (f" {W['has_answers']}" if not sheet else "")
    kit_css = (KIT / "page.css").read_text(encoding="utf-8")
    assets = chrome.relative_assets(folder)
    shell = f"""<!doctype html>
<html lang="{W["lang"]}">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(title)}</title>
<link rel="stylesheet" href="{assets}/tokens.css">
<link rel="stylesheet" href="{assets}/lesson.css">
<style>
{kit_css}
</style>
<div class="wrap">
<header><h1>{html.escape(lesson_title(folder))}</h1><p class="question">{html.escape(W["doc_of"].format(doc=DOCS[md.name], n=number))}</p></header>
{WARNING if sheet else ""}
{body}
<footer><span><a href="{other}">{html.escape(other_label)}</a></span></footer>
</div>
</html>
"""
    return chrome.wrap(shell, "..", None, chrome.contents(body), folder / md.name.replace(".md", ".html"))


def build(folder: Path) -> list[Path]:
    built = []
    for name in DOCS:
        md = folder / name
        if not md.exists():
            continue
        out = folder / name.replace(".md", ".html")
        sources = [md, course.ROOT / "terms.yml", course.ASSETS / "series.md", *course.ROOT.glob("[0-3]*/terms.yml"), *KIT.glob("*.py"), *KIT.glob("*.css")]
        if out.exists() and out.stat().st_mtime >= max(source.stat().st_mtime for source in sources):
            built.append(out)
            continue
        src = folder / name.replace(".md", ".src.html")
        src.write_text(markup.unbroken(page(folder, md, render(md))), encoding="utf-8")
        run = subprocess.run(["node", str(KIT / "math.mjs"), str(src), str(out), "--css", f"{chrome.relative_assets(folder)}/katex/katex.min.css"],
                             capture_output=True, text=True)
        errors = run.stderr.count("math error")
        if errors:
            print(f"{md.relative_to(course.ROOT)}: {errors} formula(s) failed to render", file=sys.stderr)
        if not out.exists():
            raise SystemExit(run.stderr)
        src.unlink()
        stamp.stamp(out)
        built.append(out)
    return built


def main() -> None:
    folders = [Path(a) for a in sys.argv[1:]] or sorted(p for p in course.ROOT.glob("[0-3][0-9]*-*/") if p.is_dir())
    for folder in folders:
        for out in build(folder.resolve()):
            print(out.relative_to(course.ROOT))


if __name__ == "__main__":
    main()
