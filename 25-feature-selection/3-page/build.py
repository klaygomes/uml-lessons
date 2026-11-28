import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[
        {"section": "recap-and-the-next-bug", "from": "Your filter now reads three words", "through": "four features per message instead of twenty thousand.", "unlock": "act2",
         "note": "This part names the filter that certifies, so it opens once you have fixed the bug in the lab."},
    ],
)
sys.exit(0 if ok else 1)
