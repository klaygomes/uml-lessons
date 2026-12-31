import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

ok = page.build(
    Path(__file__).resolve().parents[1],
    figures=False,
    working=[
        {"section": "cross-it-out", "from": "Shrink from the stream", "through": "The first algorithm was.",
         "unlock": "act1",
         "note": "The whole bill for 30 features answers the race’s question, so it opens after your guess.",
         "button": "Show the whole bill (opens after your guess)",
         "opened": "You have guessed, so here is the whole bill."},
        {"section": "still-not-tired", "from": "Here is the whole price list", "through": "Only one row fits both budgets.",
         "unlock": "act2",
         "note": "The snippet and table below price every representation and name the one that fits, the challenge’s answer key, so they open once you have fixed the filter in the lab.",
         "button": "Show the prices (opens after the challenge)",
         "opened": "You have fixed the filter, so the prices are open to read."},
    ],
)
sys.exit(0 if ok else 1)
