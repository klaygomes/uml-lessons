import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

WAIT = "This opens once you’ve shipped a certified filter in the lab."
LOCK = {"unlock": "act2", "auto": True, "note": WAIT}
ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[
        {"section": "the-newsletters-take-the-top", "from": "Why 148?", "through": "far too generous for a budget of 160", **LOCK},
        {"section": "recap", "from": 'class="moment recap"', "through": 'class="moment recap"', **LOCK},
        {"section": "the-next-bug", "from": "The newsletters stay in the inbox", "through": "careless clicks does it take", **LOCK},
    ],
)
sys.exit(0 if ok else 1)
