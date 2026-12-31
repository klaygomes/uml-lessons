"""The course plan, its parts, and the terms, read from series.md and terms.yml."""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
NAME = "The Mail Room"

PARTS = [
    ("Can this even be learned?", ["1", "2", "3", "4", "5"]),
    ("How rich is your class?", ["6a", "6b", "7a", "7b", "8"]),
    ("Filters you can actually build", ["9a", "9b", "10a", "10b", "11"]),
    ("Walking downhill", ["12a", "12b", "13a", "13b", "14a", "14b"]),
    ("Margins, trees, and neurons", ["15a", "15b", "16", "17a", "17b", "18", "19", "20"]),
    ("Live mail, no labels, fewer numbers", ["21a", "21b", "22", "23a", "23b", "24a", "24b", "25"]),
    ("The deep end", ["26", "27", "28", "29", "30", "31"]),
]


def folder(number):
    digits, part = (number[:-1], number[-1]) if number[-1] in "ab" else (number, "")
    return next(iter(sorted(ROOT.glob(f"{int(digits):02d}{part}-*/"))), None)


def plan():
    text = (ROOT / "series.md").read_text(encoding="utf-8")
    section = text.split("## Course plan", 1)[1].split("\n## ", 1)[0]
    rows = []
    for line in section.splitlines():
        m = re.match(r"\| (\d+[ab]?) \| ([^|]+) \| ([^|]+) \|", line)
        if m:
            rows.append({"n": m.group(1), "title": m.group(2).strip(), "lead": m.group(3).strip(), "folder": folder(m.group(1))})
    return rows


def parts():
    rows = {row["n"]: row for row in plan()}
    listed = {n for _, numbers in PARTS for n in numbers}
    groups = [(name, [rows[n] for n in numbers if n in rows]) for name, numbers in PARTS]
    rest = [row for n, row in rows.items() if n not in listed]
    if rest:
        groups.append(("More", rest))
    return [(name, group) for name, group in groups if group]


def number_of(lesson_folder):
    m = re.match(r"(\d+)([ab]?)-", Path(lesson_folder).name)
    return f"{int(m.group(1))}{m.group(2)}" if m else None


def scalar(text):
    text = text.strip()
    if text.startswith("["):
        return [scalar(item) for item in re.findall(r'"(?:[^"\\]|\\.)*"|[^,\[\]]+', text[1:-1]) if item.strip()]
    if text.startswith('"'):
        return json.loads(text)
    return text


def terms(path=ROOT / "terms.yml"):
    found, name = {}, None
    for number, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        if not line.strip() or line.lstrip().startswith("#"):
            continue
        if not line.startswith(" "):
            name = scalar(line.rstrip().rstrip(":"))
            if name in found:
                raise SystemExit(f"{path.name}:{number}: {name} is there twice")
            found[name] = {}
        else:
            key, sep, value = line.strip().partition(":")
            if not sep or name is None:
                raise SystemExit(f"{path.name}:{number}: expected 'key: value'")
            found[name][key] = scalar(value)
    for name, entry in found.items():
        if not {"kind", "tip", "lesson"} <= set(entry):
            raise SystemExit(f"{path.name}: {name} needs kind, lesson and tip")
    return found
