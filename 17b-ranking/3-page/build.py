import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[{"section": "fix-the-bug", "from": "So what did the training buy", "through": "certify whichever you ship",
              "unlock": "act2", "button": "What did the training buy? (opens after the lab)",
              "opened": "You shipped it, so this part is open to read."}],
)
sys.exit(0 if ok else 1)
