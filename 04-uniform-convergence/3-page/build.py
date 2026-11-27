import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

ok = page.build(
    Path(__file__).resolve().parents[1],
    more=[{"section": "how-far-can-one-average-stray", "from": "and both sides equal 1, so assume",
           "through": "the gap is never negative, and it touches zero only",
           "button": "Show the proof of Hoeffding’s lemma"}],
    working=[{"section": "from-one-row-to-every-row", "from": "What does that cost? Watch the shape of the bound",
              "through": "150 times more rows cost 1.7 times more", "unlock": "act2",
              "note": "The bill below answers the challenge’s questions, so it opens once you have certified the three dashboards in the lab.",
              "button": "Show the bill (opens after the challenge)",
              "opened": "You have certified the three dashboards, so the bill is open to read."},
             {"section": "the-dashboard-as-code", "from": "Filling the dashboard takes",
              "through": "lesson 8 is about that gap", "unlock": "act2",
              "note": "The running time below quotes the challenge’s answers, so it opens once you have certified the three dashboards in the lab.",
              "button": "Show the running time (opens after the challenge)",
              "opened": "You have certified the three dashboards, so the running time is open to read."}],
)
sys.exit(0 if ok else 1)
