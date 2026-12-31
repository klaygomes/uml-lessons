import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[{"section": "watch-a-tree-pay", "from": "Every leaf of mine", "through": "Split more, pay more.",
              "unlock": "act1", "auto": True,
              "note": "Two voices argue about the lab’s answer, so they wait for your guess."}],
)
sys.exit(0 if ok else 1)
