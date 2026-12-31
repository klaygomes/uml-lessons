"""Put a fingerprint of each style and script file into the pages that use it. See README.md, "Fresh files"."""
import hashlib
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
LINK = re.compile(r'(<(?:link|script)\b[^>]*?\s(?:href|src)=")([^":?#]+\.(?:css|js))(?:\?v=(\w+))?(")')
LOADS = {"python.js": "python-worker.js"}
PAGES = ("*.html", "[0-3]*/*.html", "[0-3]*/3-page/3-page.html", "_kit/demo/*/3-page/3-page.html")


def pages():
    return sorted(path for edition in (ROOT, ROOT / "pt") for pattern in PAGES for path in edition.glob(pattern)
                  if not path.name.endswith(".src.html"))


def fingerprint(page, link):
    file = (page.parent / link).resolve()
    if not file.is_file():
        return None
    data = file.read_bytes()
    if file.name in LOADS:
        data += (file.parent / LOADS[file.name]).read_bytes()
    return hashlib.sha256(data).hexdigest()[:10]


def stamp(page):
    def version(m):
        mark = fingerprint(page, m[2])
        return f"{m[1]}{m[2]}?v={mark}{m[4]}" if mark else m[0]

    page = Path(page).resolve()
    text = page.read_text(encoding="utf-8")
    new = LINK.sub(version, text)
    if new != text:
        page.write_text(new, encoding="utf-8")
    return new != text


def stale(page):
    return any(mark != (fingerprint(page, link) or mark) for _, link, mark, _ in LINK.findall(page.read_text(encoding="utf-8")))


if __name__ == "__main__":
    if "--check" in sys.argv:
        found = [f"{page.relative_to(ROOT)}: a style or script file has no current version" for page in pages() if stale(page)]
        print("\n".join(found) or "Every style and script file carries its version.")
        sys.exit(bool(found))
    print(f"{sum(map(stamp, pages()))} pages stamped")
