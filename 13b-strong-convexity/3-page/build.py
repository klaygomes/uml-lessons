import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

ACT2 = {"unlock": "act2",
        "note": "The recap says which way the best λ moves when the budget doubles, which the challenge asks you to find, so it opens once the auditor has signed your certificates in the lab.",
        "button": "Show the recap (opens after the challenge)",
        "opened": "The auditor has signed, so the recap is open to read."}

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[
        {"section": "recap-and-the-next-bug", "from": "The identity from lesson 13a says", "through": "The identity from lesson 13a says", **ACT2},
    ],
)
sys.exit(0 if ok else 1)
