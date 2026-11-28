import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[
        {"section": "what-people-get-wrong", "from": "Tonight’s run was perfect after three rounds",
         "through": "The extra rounds are the price of a promise", "unlock": "act2",
         "note": "The paragraph below names the number of rounds the challenge asks for, so it opens once the night job ships in the lab.",
         "button": "Show the paragraph (opens after the challenge)",
         "opened": "The night job has shipped, so the paragraph is open to read."},
        {"section": "recap-and-the-next-bug", "from": "A <strong>decision stump</strong>",
         "through": "A <strong>decision stump</strong>", "unlock": "act2",
         "note": "The recap names the number of rounds the challenge asks for, so it opens once the night job ships in the lab.",
         "button": "Show the recap (opens after the challenge)",
         "opened": "The night job has shipped, so the recap is open to read."},
    ],
)
sys.exit(0 if ok else 1)
