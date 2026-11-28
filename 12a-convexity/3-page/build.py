import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

ACT1 = {"unlock": "act1", "auto": True,
        "note": "This paragraph names the bottom of the hinge bowl, which the lab above asks you to predict, so it opens once you have answered there."}
ACT2 = {"unlock": "act2",
        "note": "This part says which setting earns the fix and what each wrong one does, so it opens once operations has accepted three jobs in the lab.",
        "button": "Show the outcome (opens after the challenge)",
        "opened": "Operations has accepted your jobs, so this part is open to read."}

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[
        {"section": "building-convex-losses-from-simple-pieces", "from": "In the lab you saw the 0-1 risk as terraces",
         "through": "In the lab you saw the 0-1 risk as terraces", **ACT1},
        {"section": "a-certificate-for-the-bottom", "from": "The lab left one question open.",
         "through": "The lab left one question open.", **ACT1},
        {"section": "fix-the-bug", "from": "Only one setting earns the fix", "through": "Only one setting earns the fix", **ACT2},
        {"section": "what-people-get-wrong", "from": "A bigger step gets there faster", "through": "A bigger step gets there faster", **ACT2,
         "note": "This misreading answers the challenge’s first question, so it opens once operations has accepted three jobs in the lab.",
         "button": "Show the misreading (opens after the challenge)"},
    ],
)
sys.exit(0 if ok else 1)
