import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[
        {"section": "fix-the-bug", "from": "So what was kept, and what was only measured?", "through": "cuts both rows in half", "unlock": "act2",
         "note": "This part explains what held and why, so it opens once you have signed a setting in the lab."},
        {"section": "what-people-get-wrong", "from": "If it looks right on the plot", "through": "cost ceiling on 5 of the 30", "unlock": "act2p", "auto": True,
         "note": "This part answers the prediction that opens the challenge, so it opens once you have made it."},
        {"section": "what-people-get-wrong", "from": "Single linkage is the natural choice", "through": "on 25 of 30 practice batches", "unlock": "act1", "auto": True,
         "note": "This part gives away the answer to the lab’s first prediction, so it opens once you have made it."},
    ],
)
sys.exit(0 if ok else 1)
