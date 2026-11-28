import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

ACT1 = {"unlock": "act1", "auto": True,
        "note": "This part quotes the answer to the lab’s prediction, so it opens once you have made it."}
ACT2 = {"unlock": "act2",
        "note": "This part checks the certificate in code and prints which settings pass. It opens once you have certified a loop in the lab.",
        "button": "Show the code and its table (opens after the lab)",
        "opened": "You have certified a loop, so the code and its table are open to read."}

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[
        {"section": "poking-at-both-loops", "from": "On 200 archives drawn like this one", "through": "The next section explains both facts.", **ACT1},
        {"section": "fix-the-bug", "from": "import math, random", "through": "fails the first part on 22 of the 40 archives.", **ACT2},
    ],
)
sys.exit(0 if ok else 1)
