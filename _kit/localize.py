"""Build the Portuguese edition of a lesson from the English sources and its strings. See docs/translation.md."""
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

KIT = Path(__file__).resolve().parent
ROOT = KIT.parent
PT = ROOT / "pt"
ENV = {**os.environ, "COURSE_ROOT": str(PT), "UI_JSON": str(PT / "ui.json"), "PYTHONPATH": str(KIT), "PYTHONDONTWRITEBYTECODE": "1"}

MARKED = ["data-text", "data-where", "data-title", "data-label", "aria-label", "title", "placeholder", "alt", "aria-valuetext", "content"]
WORD = re.compile(r"[A-Za-z]{2,}")
CODE_LIKE = re.compile(r"^(?:\S*(?:[_=;{}<>\[\]]|\w\()\S*|[\w-]*[\d#./&|*+:-][\w-]*|[A-Z\d]+|[a-z]+[A-Z]\w*)$")
HYPHENATED = re.compile(r"^[A-Z][a-z]*-[a-z]+$")
CSS = re.compile(r"\{[^{}]*:[^{}]*\}|^\s*[\w-]+\s*:\s*[^ ]+;|var\(--")
ARGUMENT = re.compile(r"(?:addEventListener|removeEventListener|createElement|createElementNS|querySelector|querySelectorAll|getElementById|closest|matches|getAttribute|setAttribute|hasAttribute|removeAttribute|getContext|classList\.\w+|Event|matchMedia|getPropertyValue)\(\s*$|(?:\btype|className|textAlign|lineCap|font|cls|anchor|'text-anchor')\s*[:=]\s*$|\[\s*$")


def is_prose(text):
    if CSS.search(text):
        return False
    words = [w for w in re.sub(r"\$\{\d+\}|&\w+;", " ", text).split() if WORD.search(w)]
    return any(not CODE_LIKE.match(w.strip(".,!?:;()\"'“”")) or HYPHENATED.match(w.strip(".,!?:;()\"'“”")) for w in words)


class Words:
    def __init__(self, dictionary):
        self.dictionary, self.missing, self.used = dictionary, {}, set()

    def say(self, text, where):
        core = text.strip()
        if not core:
            return text
        for key in (f"{where}|{core}", core):
            if key in self.dictionary and self.dictionary[key] != "":
                self.used.add(key)
                return text if self.dictionary[key] is None else text.replace(core, self.dictionary[key])
        if is_prose(core):
            self.missing.setdefault(where, []).append(core)
        return text


def closing(source, start):
    depth, i = 1, start
    while depth:
        if source[i] in "'\"":
            i = source.index(source[i], i + 1)
        elif source[i] == "`":
            i = template_end(source, i + 1) - 1
        elif source[i] == "{":
            depth += 1
        elif source[i] == "}":
            depth -= 1
        i += 1
    return i


def template_end(source, i):
    while source[i] != "`":
        if source[i] == "\\":
            i += 2
        elif source.startswith("${", i):
            i = closing(source, i + 2)
        else:
            i += 1
    return i + 1


def split_template(body):
    text, codes, i = "", [], 0
    while i < len(body):
        if body[i] == "\\":
            text += body[i:i + 2]
            i += 2
        elif body.startswith("${", i):
            end = closing(body, i + 2)
            codes.append(body[i + 2:end - 1])
            text += "${%d}" % (len(codes) - 1)
            i = end
        else:
            text += body[i]
            i += 1
    return text, codes


def quoted(text, quote):
    return text.replace("\\", "\\\\").replace("\\\\n", "\\n").replace(quote, "\\" + quote).replace("\\\\\\" + quote, "\\" + quote)


def markup(text, words, where):
    def node(match):
        return ">" + words.say(match[1], where) + "<"

    parts = re.split(r"(<style[^>]*>.*?</style>|<!--.*?-->)", text, flags=re.S)
    for i in range(0, len(parts), 2):
        part = re.sub(r"(?<![\w-])(" + "|".join(MARKED) + r')="([^"]*)"',
                      lambda m: m[0] if m[1] == "content" else f'{m[1]}="{words.say(m[2], where)}"', parts[i])
        part = f">{part}<"
        parts[i] = re.sub(r">([^<>]+)(?=<)", lambda m: ">" + words.say(m[1], where), part)[1:-1]
    return "".join(parts)


def script(source, words, where):
    out, i, last = [], 0, ""
    while i < len(source):
        char = source[i]
        if source.startswith("//", i) or source.startswith("/*", i):
            end = source.find("\n", i) if source[i + 1] == "/" else source.index("*/", i) + 2
            end = len(source) if end < 0 else end
            out.append(source[i:end])
            i = end
            continue
        if char == "/" and last in "(,=:[!&|?{};\n>":
            found = re.compile(r"/(?:\\.|\[(?:\\.|[^\]\\])*\]|[^/\\\[\n])+/\w*").match(source, i)
            if found:
                out.append(found[0])
                i, last = found.end(), "/"
                continue
        if char in "'\"":
            found = re.compile(r"(['\"])((?:\\.|(?!\1).)*)\1", re.S).match(source, i)
            body = found[2]
            if not ARGUMENT.search(source[max(0, i - 40):i]):
                said = markup(body, words, where) if re.search(r"<\w", body) else words.say(body, where)
                body = body if said == body else re.sub(rf"(?<!\\){char}", "\\\\" + char, said)
            out.append(char + body + char)
            i, last = found.end(), char
            continue
        if char == "`":
            end = template_end(source, i + 1)
            text, codes = split_template(source[i + 1:end - 1])
            said = markup(text, words, where) if re.search(r"<\w|</", text) else words.say(text, where)
            codes = [script(code, words, where) for code in codes]
            if sorted(re.findall(r"\$\{\d+\}", text)) != sorted(re.findall(r"\$\{\d+\}", said)):
                raise SystemExit(f"{where}: the translation lost or added a value: {said}")
            out.append("`" + re.sub(r"\$\{(\d+)\}", lambda m: "${" + codes[int(m[1])] + "}", said) + "`")
            i, last = end, "`"
            continue
        out.append(char)
        if not char.isspace():
            last = char
        i += 1
    return "".join(out)


def build_script(source, words, where):
    def value(m):
        said = words.say(m[3], where)
        return f'{m[1]}{m[2]}{said.replace(m[2], chr(92) + m[2]) if said != m[3] else m[3]}{m[2]}'

    return re.sub(r"""("(?:from|through|button|note|opened)"\s*:\s*)(['"])((?:\\.|(?!\2).)*)\2""", value, source)


def translate(path, words):
    text, where = path.read_text(encoding="utf-8"), path.name
    if path.name == "build.py":
        return build_script(text, words, where)
    if path.suffix == ".html":
        parts = re.split(r"(<script[^>]*>.*?</script>)", text, flags=re.S)
        for i, part in enumerate(parts):
            if i % 2:
                head, body = part.split(">", 1)
                parts[i] = head + ">" + script(body.removesuffix("</script>"), words, where) + "</script>"
            else:
                parts[i] = markup(part, words, where)
        return "".join(parts)
    return script(text, words, where)


def sources(folder):
    """The English files that hold words, and the files that go along unchanged."""
    spoken, carried = [], []
    for path in sorted((folder / "3-page").iterdir()):
        if path.name.startswith("3-page.") or path.name in ("tokens.css", "lesson.css") or path.is_dir():
            continue
        (spoken if path.suffix in (".html", ".js", ".py") else carried).append(path)
    figures = folder / "2-figures"
    if figures.exists():
        for path in sorted(figures.iterdir()):
            if path.suffix in (".mjs", ".js"):
                spoken.append(path)
    return spoken, carried


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()[:16] if path.exists() else ""


def lesson(name):
    name = Path(name).name
    if not (ROOT / name / "1-prose.md").exists():
        raise SystemExit(f"no lesson {name}")
    return ROOT / name, PT / name


def dictionary(target):
    path = target / "strings.json"
    return json.loads(path.read_text(encoding="utf-8")) if path.exists() else {}


def localize(source, target, write):
    words = Words(dictionary(target))
    spoken, carried = sources(source)
    for path in spoken:
        said = translate(path, words)
        if write:
            out = target / path.relative_to(source)
            out.parent.mkdir(parents=True, exist_ok=True)
            out.write_text(said, encoding="utf-8")
    if write:
        for path in carried:
            out = target / path.relative_to(source)
            out.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(path, out)
    return words


def skeleton(path):
    """What a translation must keep: blocks, slots, formulas, and code without its comments."""
    text = path.read_text(encoding="utf-8")
    fences = []
    for language, code in re.findall(r"^```(\w*)\n(.*?)^```", text, re.S | re.M):
        lines = [re.sub(r"\s+#[^'\"]*$", "", line) for line in code.splitlines() if not line.lstrip().startswith("#")]
        fences.append((language, "\n".join(line for line in lines if line.strip())) if language in ("python", "text") else (language, ""))
    bare = re.sub(r"^```.*?^```", "", text, flags=re.S | re.M)
    return {
        "headings": [len(m) for m in re.findall(r"^(#+) ", bare, re.M)],
        "blocks": re.findall(r"^(:{3,}) *([\w/-]*)", bare, re.M),
        "slots": re.findall(r"^\[\[[\w:-]+\]\]", bare, re.M),
        "display formulas": re.findall(r"^\\\[.*?\\\]", bare, re.S | re.M),
        "inline formulas": sorted(set(re.findall(r"\\\((.+?)\\\)", bare, re.S))),
        "formula steps": re.findall(r"^- ([a-z][a-z0-9-]*)(?: \(no code\))?:", bare, re.M),
        "code fences": fences,
    }


def problems(source, target):
    words = localize(source, target, False)
    found = [f"{where}: no translation for: {text}" for where, texts in words.missing.items() for text in dict.fromkeys(texts)]
    found += [f"strings.json: nothing says this any more: {key}" for key in dictionary(target) if key not in words.used and dictionary(target)[key] != ""]
    if not (target / "1-prose.md").exists():
        return found + ["1-prose.md is missing"]
    ours, theirs = skeleton(target / "1-prose.md"), skeleton(source / "1-prose.md")
    found += [f"1-prose.md: the {key} differ from the English ones" for key in theirs if ours[key] != theirs[key]]
    stamps = json.loads((target / "source.json").read_text()) if (target / "source.json").exists() else {}
    found += [f"{name} changed in English since the translation was stamped"
              for name in ("1-prose.md", "terms.yml") if stamps.get(name, "") != digest(source / name)]
    return found


def stamp(source, target):
    (target / "source.json").write_text(json.dumps({name: digest(source / name) for name in ("1-prose.md", "terms.yml")}, indent=1) + "\n")


def fill_strings(source, target):
    words = localize(source, target, False)
    kept = dictionary(target)
    for where, texts in words.missing.items():
        for text in dict.fromkeys(texts):
            kept.setdefault(f"{where}|{text}", "")
    kept = {key: value for key, value in kept.items() if value == "" or key in words.used or key.split("|", 1)[-1] in {t for ts in words.missing.values() for t in ts}}
    (target / "strings.json").write_text(json.dumps(kept, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    return sum(value == "" for value in kept.values())


def start(source, target):
    target.mkdir(parents=True, exist_ok=True)
    for name in ("1-prose.md", "terms.yml"):
        if (source / name).exists() and not (target / name).exists():
            shutil.copyfile(source / name, target / name)
    if not (target / "source.json").exists():
        stamp(source, target)
    print(f"{target.relative_to(ROOT)}: translate 1-prose.md and terms.yml in place, and {fill_strings(source, target)} empty strings in strings.json")


def build(source, target):
    found = [p for p in problems(source, target) if "changed in English" not in p]
    if found:
        raise SystemExit("\n".join(found))
    if not (PT / "index.html").exists():
        subprocess.run([sys.executable, str(KIT / "index.py")], env=ENV, check=True, stdout=subprocess.DEVNULL)
    localize(source, target, True)
    for command in ([sys.executable, str(target / "3-page" / "build.py")], [sys.executable, str(KIT / "read.py"), str(target)]):
        if subprocess.run(command, env=ENV).returncode:
            raise SystemExit(1)


def main():
    args = sys.argv[1:]
    mode = args.pop(0) if args and args[0].startswith("--") else ""
    if mode == "--index":
        sys.exit(subprocess.run([sys.executable, str(KIT / "index.py")], env=ENV).returncode)
    if mode == "--check" and not args:
        args = sorted(p.parent.name for p in PT.glob("[0-3]*/strings.json"))
    if mode not in ("", "--start", "--strings", "--stamp", "--check") or not args and mode != "--check":
        raise SystemExit("usage: localize.py [--start | --strings | --stamp | --check] NN-slug, or --index")
    failed = False
    for source, target in map(lesson, args):
        if mode == "--start":
            start(source, target)
        elif mode == "--strings":
            print(f"{fill_strings(source, target)} empty strings in {target.relative_to(ROOT)}/strings.json")
        elif mode == "--stamp":
            stamp(source, target)
        elif mode == "--check":
            found = problems(source, target)
            failed |= bool(found)
            print("\n".join(f"{target.name}: {p}" for p in found) or f"{target.name}: up to date")
        else:
            build(source, target)
    sys.exit(failed)


if __name__ == "__main__":
    main()
