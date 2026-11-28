import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

ACT1 = {"unlock": "act1", "auto": True,
        "note": "This paragraph quotes the lab’s answer, so it opens once you have made your prediction."}

ok = page.build(
    Path(__file__).resolve().parents[1],
    figures=False,
    working=[
        {"section": "try-it-the-window-and-its-price", "from": "On this week’s labels, the whole band", "through": "The certificate will need both.", **ACT1},
    ],
)
sys.exit(0 if ok else 1)
