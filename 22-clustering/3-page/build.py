import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[
        {"section": "fix-the-bug", "from": "Here is why the right choice cannot fail", "through": "not a guarantee", "unlock": "act2",
         "note": "This part explains why the fix cannot fail, so it opens once you have certified the grouping in the lab."},
        {"section": "what-people-get-wrong", "from": "If a clustering looks right on the plot", "through": "against what the desks asked for", "unlock": "act2p", "auto": True,
         "note": "This part answers the prediction that opens the challenge, so it opens once you have made it."},
        {"section": "what-people-get-wrong", "from": "Single linkage is the natural choice", "through": "a few leftovers", "unlock": "act1", "auto": True,
         "note": "This part gives away the answer to the lab’s first prediction, so it opens once you have made it."},
    ],
)
sys.exit(0 if ok else 1)
