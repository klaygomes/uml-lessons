import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[
        {"section": "the-twins", "from": "They tie.", "through": "They tie.",
         "unlock": "act1", "auto": True,
         "note": "This paragraph answers the lab’s question, so it opens once you have made your prediction."},
        {"section": "the-bias-complexity-tradeoff", "from": "label budget", "through": "its expected true risk",
         "unlock": "act2",
         "note": "The table below names the best rung for each label budget, the challenge’s answer key, so it opens once you have played the challenge’s four rounds.",
         "button": "Show the table (opens after the challenge)",
         "opened": "You have shipped all four rungs, so the table is open to read."},
    ],
)
sys.exit(0 if ok else 1)
