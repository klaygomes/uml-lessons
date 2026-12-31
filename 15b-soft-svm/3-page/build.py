import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[
        {"section": "what-is-a-violation-worth", "from": "When length is expensive", "through": "a number you can sign",
         "unlock": "price", "auto": True,
         "note": "What the price does gives away the lab’s first answer, so it opens once you have made your guess there."},
        {"section": "which-mail-holds-the-street", "from": "So most of the training mail", "through": "those whose number isn’t zero",
         "unlock": "street", "auto": True,
         "note": "The rest of this section answers the lab’s guess, so it opens once you have made it."},
        {"section": "after-the-filter-ships", "from": "The nightly job no longer comes back empty", "through": "Next lesson.",
         "unlock": "act2", "auto": True,
         "note": "This is the ending. It opens once you have shipped the inbox filter in the lab."},
    ],
)
sys.exit(0 if ok else 1)
