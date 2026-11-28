import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

ACT1 = {"unlock": "act1",
        "note": "This part shows how the forced excess moves with the size of the rare example, which answers the lab’s prediction, so it opens once you have made it.",
        "button": "Show the working (opens after your prediction)",
        "opened": "You have made your prediction, so this part is open to read."}
ACT2 = {"unlock": "act2",
        "note": "This part quotes the challenge’s answer, so it opens once operations has signed your certificates in the lab.",
        "button": "Show the working (opens after the challenge)",
        "opened": "Operations has signed, so this part is open to read."}

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[
        {"section": "is-convexity-enough", "from": "The snippet replays this bounded version", "through": "grows towards 1", **ACT1},
        {"section": "is-convexity-enough", "from": "More labels did not help.", "through": "More labels did not help.", **ACT1,
         "note": "This paragraph gives the lab’s answer, so it opens once you have made your prediction.",
         "button": "Show the answer (opens after your prediction)"},
        {"section": "fix-the-bug", "from": "The trade you just navigated", "through": "The trade you just navigated", **ACT2},
        {"section": "what-people-get-wrong", "from": "The loss is convex, so the problem is learnable", "through": "only costs labels", **ACT2,
         "note": "These misreadings quote both labs’ answers, so they open once operations has signed your certificates in the lab.",
         "button": "Show the misreadings (opens after the challenge)"},
        {"section": "recap-and-the-next-bug", "from": "is a convex optimization problem, but convexity", "through": "with bound 0.349", **ACT2,
         "note": "The recap quotes the challenge’s answer, so it opens once operations has signed your certificates in the lab.",
         "button": "Show the recap (opens after the challenge)"},
    ],
)
sys.exit(0 if ok else 1)
