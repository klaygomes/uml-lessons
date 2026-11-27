import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[{"section": "fix-the-bug", "from": "Three classes are on the table",
              "through": "far too generous for a budget", "unlock": "act2",
              "note": "The working below decides the challenge: which class to pick and why its budget is enough. It opens once you have shipped a certified filter in the lab.",
              "button": "Show the working (opens after the challenge)",
              "opened": "You have shipped a certified filter, so the working is open to read."}],
)
sys.exit(0 if ok else 1)
