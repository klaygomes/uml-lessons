import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

ACT1 = {"unlock": "act1", "auto": True,
        "note": "Spoiler inside. Answer the lab first."}
ACT2 = {"unlock": "act2",
        "note": "Spoilers. Ship the job first.",
        "button": "Show the outcome (opens after the challenge)",
        "opened": "Operations has accepted your jobs, so this part is open to read."}

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[
        {"section": "swap-the-floors-for-a-bowl", "from": "In the lab you saw the 0-1 walker",
         "through": "In the lab you saw the 0-1 walker", **ACT1},
        {"section": "recap-and-the-next-bug", "from": "On your filter that means", "through": "On your filter that means", **ACT2},
        {"section": "fix-the-bug", "from": "Only one setting earns the fix", "through": "A walk that stops by itself", **ACT2},
    ],
)
sys.exit(0 if ok else 1)
