import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[{"section": "three-classes-one-budget", "from": "For each class and several values of",
              "through": "Lesson 5 gives the two gaps their names", "unlock": "act2",
              "note": "The table below answers the challenge’s questions, so it opens once you have kept the promise in the lab.",
              "button": "Show the table (opens after the challenge)",
              "opened": "You have kept the promise, so the table is open to read."}],
)
sys.exit(0 if ok else 1)
