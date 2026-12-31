import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[
        {"section": "the-twins", "from": "They tie.", "through": 'class="k-fold" id="fold-why-the-lab-came-out-above-1-4"',
         "unlock": "act1", "auto": True,
         "note": "This part gives away the lab’s answer, so it opens once you have made your prediction there."},
        {"section": "two-errors-one-budget", "from": 'id="figure-tradeoff"', "through": 'id="figure-tradeoff"',
         "unlock": "fifty",
         "note": "This picture shows which rung wins with 50 labels, so it opens once you have shipped that round.",
         "button": "Show the picture (opens after round 2)",
         "opened": "You shipped the 50-label round, so here is the picture."},
        {"section": "two-errors-one-budget", "from": "At none of the four budgets", "through": "nearly four for every message",
         "unlock": "act2",
         "note": "How the four rounds end, with the best rung for every budget, opens once you have played them.",
         "button": "Show how it ends (opens after the challenge)",
         "opened": "You have shipped all four rungs, so here is how it ends."},
    ],
)
sys.exit(0 if ok else 1)
