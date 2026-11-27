import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

ok = page.build(
    Path(__file__).resolve().parents[1],
    figures=False,
    working=[
        {"section": "fix-the-bug", "from": "import math", "through": "Only one row fits both budgets.",
         "unlock": "act2",
         "note": "The snippet and table below price every representation and name the one that fits, the challenge’s answer key, so they open once you have fixed the filter in the lab.",
         "button": "Show the prices (opens after the challenge)",
         "opened": "You have fixed the filter, so the prices are open to read."},
    ],
)
sys.exit(0 if ok else 1)
