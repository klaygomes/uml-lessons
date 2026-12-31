import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

PROOF = {"unlock": "street",
         "note": "This part tells how wide the street can get, so it opens once you have found it in the lab.",
         "button": "Show why (opens after the widest street)",
         "opened": "The widest street has been on your screen, so this part is open to read."}

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[{"section": "why-no-street-can-be-wider", "from": "Look at who touches the curbs", "through": "Keep those three in mind", **PROOF}],
)
sys.exit(0 if ok else 1)
