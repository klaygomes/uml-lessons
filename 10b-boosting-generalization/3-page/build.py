import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

LOCK = {"unlock": "act2",
        "note": "This part shows a full run of the challenge’s mail, which gives the challenge away, so it opens once the legal team has signed in the lab.",
        "button": "Show the run (opens after the challenge)",
        "opened": "The legal team has signed, so this part is open to read."}

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[
        {"section": "a-promise-about-fresh-mail", "from": "Here is one run of AdaBoost", "through": "not a prediction.", **LOCK},
        {"section": "what-people-get-wrong", "from": "More rounds means a better filter", "through": "happen not to hurt", **LOCK,
         "note": "These misreadings quote the challenge’s numbers, so they open once the legal team has signed in the lab.",
         "button": "Show the misreadings (opens after the challenge)"},
        {"section": "recap-and-the-next-bug", "from": "returns a member of", "through": "model selection and validation", **LOCK,
         "note": "The recap quotes the challenge’s answer, so it opens once the legal team has signed in the lab.",
         "button": "Show the recap (opens after the challenge)"},
    ],
)
sys.exit(0 if ok else 1)
