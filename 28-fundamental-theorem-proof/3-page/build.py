import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

ACT1 = {"unlock": "act1", "auto": True,
        "note": "This part quotes the answer to the lab’s prediction, so it opens once you have made it."}

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[
        {"section": "the-floor-part-two-d-messages-d-coins", "from": "import random", "through": "Hold on to that threshold.", **ACT1},
    ],
)
sys.exit(0 if ok else 1)
