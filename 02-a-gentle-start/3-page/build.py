import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

ok = page.build(
    Path(__file__).resolve().parents[1],
    more=[{"section": "the-language-of-the-course", "from": "A norm measures how big a vector is",
           "through": "the four answers above",
           "button": "Show norms (they matter from lesson 9a)"}],
)
sys.exit(0 if ok else 1)
