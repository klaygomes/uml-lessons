import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[{"section": "what-you-ve-got", "from": 'id="figure-ceiling-floor"',
              "through": 'id="figure-ceiling-floor"', "unlock": "act2",
              "button": "Show the picture (opens after the stamps)",
              "note": "This picture answers some of the claims."}],
)
sys.exit(0 if ok else 1)
