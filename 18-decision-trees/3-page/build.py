import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

ACT1 = {"unlock": "act1", "auto": True,
        "note": "This part quotes the answer to the lab’s first prediction, so it opens once you have made it."}

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[
        {"section": "pruning", "from": "Still, look back at the lab.", "through": "Still, look back at the lab.", **ACT1},
        {"section": "pruning", "from": "Here is what pruning does on one draw", "through": "found the truth underneath", **ACT1},
        {"section": "what-people-get-wrong", "from": "zero empirical risk means the tree memorized", "through": "zero empirical risk means the tree memorized", **ACT1},
    ],
)
sys.exit(0 if ok else 1)
