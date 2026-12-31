import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[{"section": "bend-the-line", "from": "Here’s what Lift does", "through": "Nothing about the messages changed",
              "unlock": "line", "button": "Show what Lift did (opens after the lab)",
              "opened": "You caught the night mail, so here is what happened."}],
)
sys.exit(0 if ok else 1)
