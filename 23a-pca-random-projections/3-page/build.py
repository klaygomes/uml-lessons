import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

ACT1 = {"unlock": "act1", "auto": True,
        "note": "This part gives the answer to the lab’s prediction, so it opens once you have made it."}
ACT2 = {"unlock": "act2", "auto": True,
        "note": "This part gives away the first week’s number, so it opens once you have certified both weeks."}

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[
        {"section": "six-messages-one-number", "from": "Now look at the line you found", "through": "which loses 2.", **ACT1},
        {"section": "fix-the-bug", "from": "Measuring is not certifying", "through": "on the other words.", **ACT2},
    ],
)
sys.exit(0 if ok else 1)
