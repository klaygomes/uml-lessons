"""The words the kit itself writes, read from ui.json, and copied into the shared scripts."""
import json
import os
import re
import sys
from pathlib import Path

KIT = Path(__file__).resolve().parent
SCRIPTS = {"site": KIT.parent / "site/site.js", "page": KIT / "page.js", "lab": KIT / "lab.js", "python": KIT.parent / "site/python.js"}
UI = json.loads(Path(os.environ.get("UI_JSON", KIT / "ui.json")).read_text(encoding="utf-8"))
LINE = re.compile(r"^(\s*const WORDS = Object\.assign\().*(, window\.UI\?\.(\w+)\);)$", re.M)


def ui(section):
    return UI[section]


def handover():
    """The script that gives the shared scripts their words, for an edition other than the English one."""
    if not os.environ.get("UI_JSON"):
        return ""
    data = json.dumps({name: UI[name] for name in SCRIPTS}, ensure_ascii=False).replace("<", "\\u003c")
    numbers = (Path(__file__).parent / "numbers.js").read_text(encoding="utf-8") if UI["kit"]["decimal"] == "," else ""
    return f"<script>window.UI={data};</script>\n" + (f"<script>\n{numbers}</script>\n" if numbers else "")


def synced(path):
    text = path.read_text(encoding="utf-8")
    return LINE.sub(lambda m: m.group(1) + json.dumps(UI[m.group(3)], ensure_ascii=False) + m.group(2), text)


def stale():
    return [str(path.relative_to(KIT.parent)) for path in SCRIPTS.values() if synced(path) != path.read_text(encoding="utf-8")]


def main():
    if "--check" in sys.argv:
        sys.exit(f"run python3 _kit/words.py, ui.json is newer than: {', '.join(stale())}" if stale() else 0)
    for path in SCRIPTS.values():
        path.write_text(synced(path), encoding="utf-8")


if __name__ == "__main__":
    main()
