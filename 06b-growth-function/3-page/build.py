import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[
        {"section": "fix-the-bug", "from": "Try a million clicks.",
         "through": "and this time the reviewer signs", "unlock": "act2",
         "note": "The working below computes the certificate for each class and answers the challenge, so it opens once the reviewer has signed in the lab.",
         "button": "Show the working (opens after the challenge)",
         "opened": "The reviewer has signed, so the working is open to read."},
    ],
)
sys.exit(0 if ok else 1)
