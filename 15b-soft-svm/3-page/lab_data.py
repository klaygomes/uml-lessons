import contextlib
import importlib.util
import io
import json
import math
from pathlib import Path

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("figures", HERE.parent / "data" / "figures.py")
F = importlib.util.module_from_spec(spec)
with contextlib.redirect_stdout(io.StringIO()):
    spec.loader.exec_module(F)

LAMS = [0.01, 0.012, 0.015, 0.02, 0.025, 0.03, 0.035, 0.04, 0.05, 0.06, 0.07, 0.08, 0.1,
        0.12, 0.15, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 1.0]
STREAMS = [
    {"name": "Inbox", "what": "the main inbox, read as message bodies", "words": 25, "target": 0.18, "budget": 50000,
     "comps": [["wide", 2, 0.12], ["middle", 4, 0.04], ["tight", 16, 0.01]]},
    {"name": "Subject lines", "what": "the triage queue, which reads only subject lines", "words": 4, "target": 0.065, "budget": 250000,
     "comps": [["wide", 2, 0.15], ["middle", 4, 0.045], ["tight", 16, 0.01]]},
    {"name": "Newsletters", "what": "subscribed newsletters, read in full", "words": 100, "target": 0.35, "budget": 50000,
     "comps": [["wide", 2, 0.11], ["middle", 4, 0.05], ["tight", 16, 0.01]]},
]
WITHIN = 1.02


def r(v, n=4):
    return round(v + 0.0, n)


def act1():
    rows = []
    for lam in LAMS:
        w, alpha = F.dual_ascent(F.S10, 1 / (2 * lam * len(F.S10)))
        slack = [max(0.0, 1 - y * F.dot(w, F.lift(x))) for _, x, y in F.S10]
        hinge = sum(slack) / len(slack)
        pen = lam * F.dot(w, w)
        mistakes = sum(1 for _, x, y in F.S10 if y * F.dot(w, F.lift(x)) <= 0)
        rows.append({"lam": lam, "w": [r(c, 6) for c in w], "slack": [r(s, 6) for s in slack],
                     "alpha": [r(a, 6) for a in alpha], "hinge": r(hinge, 6), "penalty": r(pen, 6),
                     "objective": r(hinge + pen, 6), "margin": r(1 / math.sqrt(F.dot(w, w)), 6),
                     "mistakes": mistakes})
    return rows


def cert(h, b2, rho2, lam, m):
    return h + lam * b2 + 2 * rho2 / (lam * m)


def stream(S):
    rho2 = S["words"]
    out = dict(S, rho2=rho2, comps=[])
    for name, b2, h in S["comps"]:
        need = math.ceil(8 * rho2 * b2 / (S["target"] - h) ** 2) if S["target"] > h else None
        while need and h + math.sqrt(8 * rho2 * b2 / need) > S["target"]:
            need += 1
        lam_b = math.sqrt(2 * rho2 / (b2 * S["budget"]))
        out["comps"].append({"name": name, "b2": b2, "h": h, "need": need,
                             "best_at_budget": r(cert(h, b2, rho2, lam_b, S["budget"])),
                             "lam_at_budget": r(lam_b, 5),
                             "lam_at_need": r(math.sqrt(2 * rho2 / (b2 * need)), 5) if need else None})
    ok = [c for c in out["comps"] if c["need"] and c["need"] <= S["budget"]]
    best = min(ok, key=lambda c: c["need"])
    out["answer"] = best["name"]
    out["need"] = best["need"]
    out["top"] = math.floor(best["need"] * WITHIN)
    a, c0 = best["b2"], 2 * rho2 / out["top"]
    disc = (S["target"] - best["h"]) ** 2 - 4 * a * c0
    out["window_at_top"] = [r(((S["target"] - best["h"]) - math.sqrt(disc)) / (2 * a), 5),
                            r(((S["target"] - best["h"]) + math.sqrt(disc)) / (2 * a), 5)]
    return out


data = {"act1": act1(), "streams": [stream(S) for S in STREAMS], "within": WITHIN}
(HERE / "lab-data.js").write_text("window.LAB_DATA = " + json.dumps(data, separators=(",", ":")) + ";\n", encoding="utf-8")
for row in data["act1"]:
    print(row["lam"], row["w"], row["margin"], row["hinge"], row["penalty"], row["objective"], row["mistakes"])
for s in data["streams"]:
    print(s["name"], s["answer"], s["need"], s["top"], s["window_at_top"])
    for c in s["comps"]:
        print("  ", c)
