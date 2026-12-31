import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

LOCK = {"unlock": "act2",
        "note": "This part shows a full run of the lab’s mail, so it opens once the legal team has signed in the lab.",
        "button": "Show the run (opens after the challenge)",
        "opened": "The legal team has signed, so this part is open to read."}

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[{"section": "signed", "from": "Here is how it ends for your team", "through": 'class="moment guess"', "unlock": "act2", "auto": True,
              "note": "How the story ends opens once the legal team has signed in the lab."},
             {"section": "the-whole-run-now-that-it-s-signed", "from": "Here is one run of AdaBoost", "through": "The cost in time is small", **LOCK}],
)
sys.exit(0 if ok else 1)
