"""Turn the `::: name` blocks of a lesson into HTML. The syntax is in docs/style.md."""
import html
import importlib.util
import os
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import reader

LADDER = Path(os.environ.get("LADDER_SKILL", Path.home() / ".claude/skills/klay-learning-ladder"))

MOMENTS = {
    "talk": "Overheard in the mail room",
    "questions": "You’re not the only one asking",
    "pencil": "Your move",
    "think": "Stop for a second",
    "recap": "Take this with you",
    "guess": "Take a guess",
}
CAST = {"romanesco": "Keep in mind", "broccoli": "Not working?", "cauliflower": "This can wait"}
PLAIN = {"steps", "formula"}
OPTION = re.compile(r"^([-+]) +(.*)$")
OPENER = re.compile(r"^:::(?!:)\s*(.*?)\s*$")
SPEAKER = re.compile(r"^\*\*([^*]+?):\*\*")
QUESTION = re.compile(r"^\*\*((?:(?!\*\*).)+?\?[”\"’')]*)\*\*[ \t]*")


def prose():
    if "ladder_prose" not in sys.modules:
        sys.dont_write_bytecode = True
        spec = importlib.util.spec_from_file_location("ladder_prose", LADDER / "scripts/prose.py")
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        sys.modules["ladder_prose"] = module
    return sys.modules["ladder_prose"]


def fold_id(title, taken):
    base = "fold-" + (re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-") or "more")
    name, n = base, 1
    while name in taken:
        n += 1
        name = f"{base}-{n}"
    taken.add(name)
    return name


def fold(title, anchor, content):
    return (f'<details class="k-fold" id="{anchor}"><summary>{prose().inline(title)}</summary>\n'
            f'<div class="k-fold-body">\n{content}\n</div></details>')


class Stop(SystemExit):
    def __init__(self, where, line, message):
        super().__init__(f"{where}:{line}: {message}")


def render(lines, slots):
    return prose().blocks(lines, slots)


def turns(lines, pattern):
    lead, found = [], []
    for line in lines:
        if pattern.match(line):
            found.append([line])
        elif found:
            found[-1].append(line)
        else:
            lead.append(line)
    return lead, found


def steps(lines, slots, fail):
    found, current = [], []
    for line in lines + [""]:
        if line.startswith("Why:"):
            if not current:
                fail("a “Why:” line needs a step above it")
            found.append((current, line[len("Why:"):].strip()))
            current = []
        else:
            current.append(line)
    if any(line.strip() for line in current):
        fail("every step ends with a “Why:” line")
    if not found:
        fail("no steps in this block")
    return "<ol>" + "".join(f'<li><div>{render(step, slots)}</div><p class="why">{prose().inline(why)}</p></li>'
                           for step, why in found) + "</ol>"


def split_option(text, fail):
    maths = []

    def stash(m):
        maths.append(m.group(0))
        return f"\x00{len(maths) - 1}\x00"

    label, sep, reaction = prose().MATH.sub(stash, text).partition(": ")
    if not sep or not label.strip() or not reaction.strip():
        fail(f"an option is written “label: reaction”, not “{text}”")
    return [re.sub(r"\x00(\d+)\x00", lambda m: maths[int(m.group(1))], part.strip()) for part in (label, reaction)]


def guess(lines, slots, fail, key):
    fence, cut = False, len(lines)
    for i, line in enumerate(lines):
        fence ^= line.startswith("```")
        if not fence and line.strip() == "---":
            cut = i
            break
    head, reveal = lines[:cut], lines[cut + 1:]
    start = next((i for i, line in enumerate(head) if OPTION.match(line)), None)
    if start is None or not any(line.strip() for line in head[:start]):
        fail("a guess is a question, then options as “- label: reaction” with “+” on the right one")
    options = []
    for line in head[start:]:
        m = OPTION.match(line)
        if m:
            options.append([m.group(1) == "+", m.group(2)])
        elif line.strip() and line.startswith(" "):
            options[-1][1] += f" {line.strip()}"
        elif line.strip():
            fail(f"after the options comes a line with --- and then the reveal, not “{line}”")
    if not 2 <= len(options) <= 5:
        fail("a guess has two to five options")
    if sum(right for right, _ in options) != 1:
        fail("exactly one option of a guess starts with “+”")
    items = []
    for right, text in options:
        label, reaction = (prose().inline(part) for part in split_option(text, fail))
        mark = " data-right" if right else ""
        items.append(f'<li{mark}><span class="k-guess-label">{label}</span>: <span class="k-guess-reaction">{reaction}</span></li>')
    body = (f'<div class="k-guess-q" id="{key}-question">{render(head[:start], slots)}</div>\n'
            f'<ul class="k-guess-options">{"".join(items)}</ul>')
    if any(line.strip() for line in reveal):
        body += f'\n<div class="k-guess-reveal">{render(reveal, slots)}</div>'
    return body


def inside(name, lines, answers, slots, fail, key=""):
    if name == "guess":
        return guess(lines, slots, fail, key)
    if name == "steps":
        return steps(lines, slots, fail)
    if name == "formula":
        return reader.build(lines, prose().inline, fail)
    if name in ("talk", "questions"):
        pattern = SPEAKER if name == "talk" else QUESTION
        lead, found = turns(lines, pattern)
        if any(line.strip() for line in lead) or not found:
            fail("every paragraph of a talk starts with **Name:**" if name == "talk"
                 else "questions start with **The question?**")
        if name == "talk":
            speakers = {}
            out = []
            for turn in found:
                who = SPEAKER.match(turn[0]).group(1)
                number = speakers.setdefault(who, len(speakers) % 3 + 1)
                out.append(f'<div class="bubble speaker-{number}">{render(turn, slots)}</div>')
            return "\n".join(out)
        out = []
        for turn in found:
            m = QUESTION.match(turn[0])
            answer = render([turn[0][m.end():]] + turn[1:], slots)
            if not answer.strip():
                fail(f"no answer after the question “{m.group(1)}”")
            out.append(f"<dt>{prose().inline(m.group(1))}</dt><dd>{answer}</dd>")
        return "<dl>" + "".join(out) + "</dl>"
    body = render(lines, slots)
    for title, answer in answers:
        body += (f'\n<details class="k-answer"><summary>{prose().inline(title)}</summary>'
                 f'<div class="k-answer-body">{render(answer, slots)}</div></details>')
    return body


def block(name, lines, answers, slots, fail, key=""):
    content = inside(name, lines, answers, slots, fail, key)
    if not re.sub(r"<[^>]+>", "", content).strip() and "<figure" not in content:
        fail(f"the {name} block is empty")
    if name == "formula":
        return content
    if name in PLAIN:
        return f'<div class="k-steps">\n{content}\n</div>'
    if name in CAST:
        return (f'<div class="mascot {name}" role="note"><p class="mascot-label">{html.escape(CAST[name])}</p>\n'
                f"{content}\n</div>")
    data = f' data-guess="{key}"' if name == "guess" else ""
    return (f'<div class="moment {name}" role="note"{data}><p class="moment-label">{html.escape(MOMENTS[name])}</p>\n'
            f"{content}\n</div>")


def extract(text, slots, where="1-prose.md", first=1, made=None, folded=False, taken=None):
    """Return the text with each block replaced by a [[moment-N]] line, and those slots."""
    out, made = [], {} if made is None else made
    taken = set() if taken is None else taken
    name, lines, answers, answer, opened = None, [], [], None, 0
    title, depth = "", 0
    guessed = None
    fence, seen_section = False, folded

    def fail(message, line=None):
        raise Stop(where, line or opened, message)

    def place(content, at=None):
        key = f"moment-{len(made) + 1}"
        made[key] = content
        slots[key] = content
        at = len(out) if at is None else at
        out[at:at] = ["", f"[[{key}]]", ""]

    for number, line in enumerate(text.split("\n"), first):
        if line.startswith("```"):
            fence = not fence
        if not fence and line.startswith("## "):
            if name or folded:
                fail(f"the {name or 'fold'} block is not closed before the next heading", number if folded else None)
            seen_section, guessed = True, None
        marker = None if fence else re.match(r"^\s*(:{3,})\s*(.*?)\s*$", line)
        if marker and line != line.lstrip():
            fail("a ::: line starts at the margin", number)
        if name == "fold":
            opener = None if fence else OPENER.match(line)
            if opener:
                depth += 1 if opener.group(1) else -1
            if depth:
                lines.append(line)
                continue
            anchor = fold_id(title, taken)
            inner, _ = extract("\n".join(lines), slots, where, opened + 1, made, True, taken)
            content = render(inner.split("\n"), slots)
            if not content.strip():
                fail("the fold is empty")
            place(fold(title, anchor, content))
            name = None
            continue
        if not marker:
            if answer:
                answer[1].append(line)
            elif name:
                lines.append(line)
            else:
                out.append(line)
            continue
        colons, rest = len(marker.group(1)), marker.group(2)
        if colons == 3 and rest == "/guess":
            if name or not guessed:
                fail("“::: /guess” ends what a guess holds back; there is no guess above it in this section", number)
            anchor, at = guessed
            place(f'<div class="k-guess-held" data-held="{anchor}">', at)
            place("</div>")
            guessed = None
            continue
        if colons == 3 and rest:
            kind, _, label = rest.partition(" ")
            if name:
                fail(f"“::: {rest}” inside the {name} block that opened at line {opened}; blocks do not nest", number)
            if kind == "fold":
                if folded:
                    fail("a fold cannot hold another fold", number)
                if not label.strip():
                    fail("a fold needs a title: ::: fold Title", number)
                title, depth = label.strip(), 1
            elif rest not in MOMENTS and rest not in CAST and rest not in PLAIN:
                fail(f"unknown block “::: {rest}” (known: {', '.join([*MOMENTS, *CAST, *sorted(PLAIN), 'fold Title'])})", number)
            if not seen_section:
                fail("a block before the first ## heading would be lost", number)
            name, lines, answers, opened = kind, [], [], number
        elif colons == 3:
            if answer:
                fail("close the answer with :::: before the :::", number)
            if not name:
                fail("a ::: that closes nothing", number)
            key = f"guess-{len(made) + 1}"
            place(block(name, lines, answers, slots, fail, key))
            if name == "guess":
                guessed = (key, len(out))
            name = None
        elif colons == 4 and rest.startswith("answer"):
            if name != "pencil" or answer:
                fail("“:::: answer” belongs inside a ::: pencil block", number)
            answer = (rest[len("answer"):].strip() or "Check your answer", [])
        elif colons == 4 and not rest and answer:
            answers.append(answer)
            answer = None
        else:
            fail(f"unknown block line “{line}”", number)
    if name:
        fail(f"the {name} block is never closed")
    return "\n".join(out), made
