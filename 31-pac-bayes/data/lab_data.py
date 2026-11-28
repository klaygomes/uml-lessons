import json
import sys
from math import log
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from figures import BAND, INSIDE, margin, prior_pieces, single, week, window_at, window_price, window_risk

WIDTHS = [0.1, 0.04, 0.02, 0.01, 0.001]


def flat_price(a, b):
    return log(1 / (b - a))


def main():
    S = week()
    rows = {}
    for width in WIDTHS:
        a, b = window_at(width)
        L, D = window_risk(S, a, b), window_price(a, b)
        rows[f"{width:g}"] = {"a": a, "b": b, "L": round(L, 4), "D": round(D, 4), "cert": round(L + margin(D), 4)}
    a, b = 0.60, 0.64
    halved = (0.61, 0.63)
    data = {
        "seed": 2026,
        "m": len(S),
        "band": list(BAND),
        "inside": INSIDE,
        "scores": [s for s, _ in S],
        "labels": [y for _, y in S],
        "check": {
            "committee": {"P": round(sum(L * d for L, d in prior_pieces(a, b)), 4), "D": round(window_price(a, b), 4),
                          "L": round(window_risk(S, a, b), 4), "flat_D": round(flat_price(a, b), 4)},
            "halved": {"P": round(sum(L * d for L, d in prior_pieces(*halved)), 4), "D": round(window_price(*halved), 4),
                       "L": round(window_risk(S, *halved), 4), "double": round(2 * window_price(a, b), 4),
                       "plus_log2": round(window_price(a, b) + log(2), 4)},
            "rows": rows,
            "single": single(S),
            "spill": {"a": 0.5, "b": 0.7, "D": round(window_price(0.5, 0.7), 4)},
        },
    }
    out = Path(__file__).with_name("lab_data.json")
    out.write_text(json.dumps(data, separators=(",", ":")) + "\n")
    print(json.dumps(data["check"], indent=1))


if __name__ == "__main__":
    main()
