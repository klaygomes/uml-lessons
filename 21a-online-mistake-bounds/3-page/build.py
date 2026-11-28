import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

ACT1 = {"unlock": "act1", "auto": True,
        "note": "This part works out the answer to the lab’s first prediction, so it opens once you have made it."}

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[
        {"section": "three-classes-three-dimensions", "from": "On a finite grid of scores", "through": "the depth of binary search", **ACT1},
        {"section": "the-learners-as-code", "from": "from itertools import product", "through": "all asserts pass", **ACT1,
         "note": "This starter’s asserts quote the answer to the lab’s first prediction, so it opens once you have made it."},
    ],
)
sys.exit(0 if ok else 1)
