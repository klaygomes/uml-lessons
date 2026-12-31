import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

ok = page.build(
    Path(__file__).resolve().parents[1],
    working=[{
        "section": "try-to-be-the-work-filter",
        "from": "You couldn’t, and neither",
        "through": "The filters have to change.",
        "unlock": "lab1",
        "button": "What you just ran into (opens after you try)",
        "note": "Try the line first. This part gives the answer away.",
        "opened": "You tried, so here’s why.",
    }, {
        "section": "one-score-per-folder",
        "from": "With the right three arrows",
        "through": "nobody graded the combination.",
        "unlock": "lab2",
        "button": "What the arrows show (opens after you win)",
        "note": "Win the arrows first. This part talks about them.",
        "opened": "You got there, so here’s what it means.",
    }],
)
sys.exit(0 if ok else 1)
