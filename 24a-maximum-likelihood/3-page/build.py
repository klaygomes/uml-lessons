import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

ACT1 = {"unlock": "act1", "auto": True,
        "note": "This part quotes the answer to the lab’s first prediction, so it opens once you have made it."}

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[
        {"section": "ines-s-filter-by-hand", "from": "With 100 labelled messages of each kind", "through": "It has a name.", **ACT1},
    ],
)
sys.exit(0 if ok else 1)
