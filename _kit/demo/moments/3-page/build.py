import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3]))
import page

ok = page.build(
    Path(__file__).resolve().parents[1],
    number="2",
    terms_of="1",
    more=[{"section": "a-fold-and-a-side-road", "from": "This paragraph starts", "through": "side road ends",
           "button": "Show the side road"}],
)
sys.exit(0 if ok else 1)
