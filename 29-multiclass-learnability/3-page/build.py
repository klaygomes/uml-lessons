import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

ok = page.build(
    Path(__file__).resolve().parents[1],
    figures=False,
    working=[{"section": "two-learners-no-mistakes", "from": "Why one of them drowns", "through": "never allow", "unlock": "act2",
              "button": "Show why (opens after you sign)", "opened": "You signed it, so here is why it went that way."}],
)
sys.exit(0 if ok else 1)
