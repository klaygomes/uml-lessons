import itertools
import json
import math
from collections import Counter
from fractions import Fraction as Fr
from pathlib import Path

HERE = Path(__file__).resolve().parent
FIG = json.loads((HERE.parent / "data" / "figures.json").read_text(encoding="utf-8"))
S = [((x1, x2), y) for _, x1, x2, y in FIG["messages"]]

EIGHT = [(x, 1) for x, y in S if y > 0] + [(x, -1) for x, y in S if y < 0]
WEEKS = [
    {"name": "Week 1", "junk": [(4, 0), (5, 1), (6, 2), (5, 0)], "keep": [(0, 0), (2, 2), (3, 3), (1, 3)], "svm": (1, -1)},
    {"name": "Week 2", "junk": [(4, 0), (5, 2), (6, 1), (4, 3)], "keep": [(0, 0), (1, 2), (0, 4), (2, 4)], "svm": (2, -1)},
    {"name": "Week 3", "junk": [(3, 0), (4, 2), (5, 1), (2, 0)], "keep": [(0, 1), (0, 3), (1, 4), (2, 4)], "svm": (3, -2)},
]
EDITS = [(1, 0), (-1, 0), (0, 1), (0, -1)]


def perceptron(seq):
    w, n = [0, 0, 0], 0
    while True:
        bad = next(((x, y) for x, y in seq if y * (w[0] + w[1] * x[0] + w[2] * x[1]) <= 0), None)
        if bad is None:
            return tuple(w), n
        x, y = bad
        w = [w[0] + y, w[1] + y * x[0], w[2] + y * x[1]]
        n += 1


def plane_margin(w, seq):
    return min(y * (w[0] + w[1] * x[0] + w[2] * x[1]) for x, y in seq) / math.hypot(w[1], w[2])


def all_orders():
    lines, updates = Counter(), Counter()
    for order in itertools.permutations(range(8)):
        w, n = perceptron([S[i] for i in order])
        lines[w] += 1
        updates[n] += 1
    rows = sorted(({"w": list(w), "count": c, "margin": plane_margin(w, S)} for w, c in lines.items()), key=lambda r: r["margin"])
    total = sum(lines.values())
    margins = [r["margin"] for r in rows]
    return {
        "orders": total,
        "lines": rows,
        "min": min(margins),
        "max": max(margins),
        "mean": sum(r["margin"] * r["count"] for r in rows) / total,
        "below_half": sum(r["count"] for r in rows if r["margin"] < 0.5) / total,
        "updates": sorted(updates),
    }


def best_at(phi, junk, keep):
    u = (math.cos(phi), math.sin(phi))
    lo = min(u[0] * x[0] + u[1] * x[1] for x in junk)
    hi = max(u[0] * x[0] + u[1] * x[1] for x in keep)
    return (lo - hi) / 2, -(lo + hi) / 2, (1 - lo, -1 - hi)


def week_facts(wk):
    junk, keep = wk["junk"], wk["keep"]
    seq = [(x, 1) for x in junk] + [(x, -1) for x in keep]
    grid = [k / 100 for k in range(-9000, 9001)]
    best = max(grid, key=lambda d: best_at(math.radians(d), junk, keep)[0])
    inside = [d for d in grid if best_at(math.radians(d), junk, keep)[0] > 1]
    m, b, win = best_at(math.radians(best), junk, keep)
    pw, _ = perceptron(seq)
    n = math.hypot(pw[1], pw[2])
    exact, _, _ = best_at(math.atan2(wk["svm"][1], wk["svm"][0]), junk, keep)
    assert exact >= m - 1e-12 and exact - m < 1e-4
    return {
        "name": wk["name"],
        "junk": junk,
        "keep": keep,
        "svm_margin": round(exact, 4),
        "svm_phi": best,
        "svm_b": round(b, 4),
        "phi_window": [min(inside), max(inside)],
        "b_window": [round(win[0], 3), round(win[1], 3)],
        "perceptron": {"w": list(pw), "phi": round(math.degrees(math.atan2(pw[2], pw[1])), 1),
                       "b": round(pw[0] / n / 0.005) * 0.005, "margin": round(plane_margin(pw, seq), 3)},
    }


def handles(w):
    b, w1, w2 = w
    on = [(i / 4, j / 4) for i in range(-4, 29) for j in range(-2, 19) if b + w1 * i / 4 + w2 * j / 4 == 0]
    assert len(on) >= 2, w
    return [on[0], on[-1]]


def dodge_window():
    seq = EIGHT
    junk, keep = [x for x, y in seq if y > 0], [x for x, y in seq if y < 0]
    hits = []
    for k in range(-9000, 9001):
        d = k / 100
        m, b, _ = best_at(math.radians(d), junk, keep)
        u = (math.cos(math.radians(d)), math.sin(math.radians(d)))
        if m <= 0 or m > 1:
            continue
        crossed = any(y * (u[0] * (x[0] + e[0]) + u[1] * (x[1] + e[1]) + b) <= 0 for x, y in seq for e in EDITS)
        if not crossed:
            hits.append(d)
    return [min(hits), max(hits)]


def vertical_line():
    w, b = (Fr(1), Fr(0)), Fr(-2)
    margin = min(y * (w[0] * x[0] + w[1] * x[1] + b) for x, y in S)
    on_line = sorted({(x[0] + e[0], x[1] + e[1]) for x, y in S for e in EDITS if w[0] * (x[0] + e[0]) + w[1] * (x[1] + e[1]) + b == 0
                      and (y > 0) == (w[0] * x[0] + w[1] * x[1] + b > 0)})
    return {"margin": str(margin), "edits_on_line": on_line}


def main():
    orders = all_orders()
    weeks = [week_facts(w) for w in WEEKS]
    facts = {"orders": orders, "weeks": weeks, "dodge": dodge_window(), "vertical": vertical_line(),
             "svm": FIG["svm"], "perceptron": FIG["perceptron"]}
    lab = {
        "messages": FIG["messages"],
        "orders": orders["orders"],
        "start": handles(FIG["perceptron"]["w"]),
        "best": FIG["svm"]["margin"],
        "weeks": [{"name": w["name"], "junk": w["junk"], "keep": w["keep"], "start": handles(w["perceptron"]["w"]), "svm": wk["svm"]} for w, wk in zip(weeks, WEEKS)],
    }
    (HERE / "lab-data.js").write_text("window.LAB_DATA = " + json.dumps(lab, separators=(",", ":")) + ";\n", encoding="utf-8")
    print(json.dumps({**facts, "orders": {k: v for k, v in orders.items() if k != "lines"}, "distinct_lines": len(orders["lines"])}, indent=1, default=str))
    for r in orders["lines"]:
        print(r["w"], r["count"], round(r["margin"], 3))


if __name__ == "__main__":
    main()
