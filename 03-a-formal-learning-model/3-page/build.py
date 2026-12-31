import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[{"section": "fix-the-bug", "from": "Once you’ve kept the promise",
              "through": "the one feature that tells you nothing", "unlock": "act2",
              "note": "The table of what each class ships answers the challenge’s questions, so it opens once you have kept the promise in the lab and answered its last question.",
              "button": "Show the table (opens after the challenge)",
              "opened": "You have kept the promise, so the table is open to read."}],
)
sys.exit(0 if ok else 1)
