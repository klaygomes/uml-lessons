import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

BUILD = {"unlock": "act2",
         "note": "The build-it challenge asserts the step counts the auditor’s jobs ask you to find, so it opens once you have shipped three jobs in a row in the lab below.",
         "button": "Show the build-it challenge (opens after the lab challenge)",
         "opened": "The auditor has signed, so the challenge is open."}
STORY = {"unlock": "act2",
         "note": "This part counts the steps for one of the auditor’s jobs, so it opens once you have shipped three jobs in a row.",
         "button": "Show the auditor’s own numbers (opens after the challenge)",
         "opened": "The auditor has signed, so this part is open to read."}

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[
        {"section": "the-regularized-solver-as-code", "from": "Build it yourself.", "through": "Does the certificate still apply?", **BUILD},
        {"section": "fix-the-bug", "from": "Thursday’s job in the lab, were", "through": "certified, every night.", **STORY},
    ],
)
sys.exit(0 if ok else 1)
