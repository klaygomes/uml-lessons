import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

ACT1 = {"unlock": "act1",
        "note": "This part runs the walk for longer and prints how far above the bottom the average lands, which the lab below asks you to predict, so it opens once you have made your prediction.",
        "button": "Show the longer run (opens after your prediction)",
        "opened": "You have made your prediction, so this part is open to read."}

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[
        {"section": "walking-downhill", "from": "How close does the average get to the bottom?", "through": "That last column is a guarantee", **ACT1},
    ],
)
sys.exit(0 if ok else 1)
