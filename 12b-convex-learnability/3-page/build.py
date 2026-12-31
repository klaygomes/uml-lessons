import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

ACT1 = {"unlock": "act1",
        "note": "This part tells how the game ends, so it opens once you have played it in the lab.",
        "button": "Show what you played (opens after you buy more labels)",
        "opened": "You have played it, so this part is open to read."}
ACT2 = {"unlock": "act2",
        "note": "The recap quotes the challenge’s answer, so it opens once operations has signed your certificate in the lab.",
        "button": "Show the recap (opens after the challenge)",
        "opened": "Operations has signed, so this part is open to read."}

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[
        {"section": "is-convexity-enough", "from": "More labels did not help.", "through": "handles learners that flip coins", **ACT1},
        {"section": "recap-and-the-next-bug", "from": "Convex alone", "through": "best at 1.5", **ACT2},
        {"section": "still-not-tired", "from": "The loss is convex, so the problem is learnable", "through": "only costs labels", **ACT2,
         "note": "These misreadings quote both labs’ answers, so they open once operations has signed your certificate.",
         "button": "Show the misreadings (opens after the challenge)"},
    ],
)
sys.exit(0 if ok else 1)
