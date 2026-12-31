import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

ACT1 = {"unlock": "act1", "auto": True,
        "note": "This paragraph quotes the lab’s answer, so it opens once you have made your prediction."}

CHIPS = {"unlock": "chips", "label": "What the chips showed (opens when your mix passes)",
         "opened": "Your mix passed, so here is what your hands just found."}

ok = page.build(
    Path(__file__).resolve().parents[1],
    figures=False,
    working=[
        {"section": "ten-chips-before-the-mail", "from": "Three things fell out", "through": "at any price.", **CHIPS},
        {"section": "why-spreading-is-cheaper", "from": "On this week’s labels, the whole band", "through": "A certificate has to weigh both.", **ACT1},
    ],
)
sys.exit(0 if ok else 1)
