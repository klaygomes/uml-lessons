import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

ACT1 = {"unlock": "act1", "auto": True,
        "note": "This part quotes the answer to the lab’s first prediction, so it opens once you have made it."}

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[
        {"section": "six-messages-three-words", "from": "We need the method that answers both", "through": "built from the archive.", **ACT1},
    ],
)
sys.exit(0 if ok else 1)
