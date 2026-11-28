import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

ACT1 = {"unlock": "act1", "auto": True,
        "note": "This line quotes the answer to the lab’s first prediction, so it opens once you have made it."}
ACT2 = {"unlock": "act2",
        "note": "This part computes all eight certificates and prints which class passes. It opens once you have certified a filter in the lab.",
        "button": "Show the code and its output (opens after the lab)",
        "opened": "You have certified a filter, so the code and its output are open to read."}
MYTH = {"unlock": "act2",
        "note": "This point quotes the lab’s answer. It opens once you have certified a filter.",
        "button": "Show this point (opens after the lab)",
        "opened": "You have certified a filter, so this point is open to read."}

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[
        {"section": "linear-classes-complexity-without-the-dimension", "from": "It prints <code>50 0.19 0.1941", "through": "under the worst-case 0.25.", **ACT1},
        {"section": "fix-the-bug", "from": '<pre class="code" data-lang="python">', "through": "before you open the lab.", **ACT2},
        {"section": "what-people-get-wrong", "from": "A small training risk means a good certificate.", "through": "as they have since lesson 5.", **MYTH},
    ],
)
sys.exit(0 if ok else 1)
