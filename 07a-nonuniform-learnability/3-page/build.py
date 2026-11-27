import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[{"section": "what-people-get-wrong", "from": "Choose the weights to match the data",
              "through": "however much data arrives", "unlock": "act2",
              "note": "The paragraph below quotes a weight setting that passes the challenge, so it opens once the reviewer has signed in the lab.",
              "button": "Show the paragraph (opens after the challenge)",
              "opened": "The reviewer has signed, so the paragraph is open to read."}],
)
sys.exit(0 if ok else 1)
