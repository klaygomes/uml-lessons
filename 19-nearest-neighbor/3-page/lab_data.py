import contextlib
import importlib.util
import io
import json
import math
import random
import sys
from fractions import Fraction
from pathlib import Path

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("figures", HERE.parent / "data" / "figures.py")
F = importlib.util.module_from_spec(spec)
with contextlib.redirect_stdout(io.StringIO()):
    spec.loader.exec_module(F)

KS = [1, 10, 20, 50, 100]
MEASURE_M, FRESH, MAX_D = 5000, 1000, 30
CASES = [
    {"name": "Invoices, one month in", "short": "January invoices", "s": [2, 2], "t": 1.5, "target": 0.56, "budget": 80_000, "seed": 101,
     "what": "one month of clicks, and the manager wants any promise she can show: 0.56 will do"},
    {"name": "Invoices, a year in", "short": "invoices", "s": [2, 2], "t": 1.5, "target": 0.40, "budget": 1_000_000, "seed": 101,
     "what": "a full year of clicks, and now the manager wants 0.40"},
    {"name": "Charity appeals", "short": "charity appeals", "s": [1.5, 1.5], "t": 1.5, "target": 0.44, "budget": 150_000, "seed": 103,
     "what": "users often disagree about them"},
    {"name": "Refund notices", "short": "refund notices", "s": [3, 0], "t": 1.5, "target": 0.31, "budget": 50_000, "seed": 102,
     "what": "users judge them on the payment score alone; the sender never matters"},
    {"name": "Prize-draw letters", "short": "prize-draw letters", "s": [3, 3], "t": 3.5, "target": 0.30, "budget": 3_000_000, "seed": 104,
     "what": "junk turns on sharply once payment and sender scores are both high"},
]


def clip(v):
    return min(1.0, max(0.0, v))


def clip_anti(v):
    return 0.0 if v <= 0 else v * v / 2 if v <= 1 else v - 0.5


def tent_anti(v):
    if v <= 0:
        return 0.0
    if v <= 0.5:
        return v * v / 2
    if v <= 1:
        return v - v * v / 2 - 0.25
    return 0.25


def coin_anti(v):
    return 0.0 if v <= 0 else v * v - 2 * v ** 3 / 3 if v <= 1 else 1 / 3


def mean_over_u(f, anti, a, b):
    return f(a) if b == 0 else (anti(a + b) - anti(a)) / b


def tent(v):
    return min(clip(v), 1 - clip(v))


def coin(v):
    return 2 * clip(v) * (1 - clip(v))


def midpoint(g, n=200_000):
    return sum(g((i + 0.5) / n) for i in range(n)) / n


def constants(case):
    s1, s2, t = case["s"][0], case["s"][1], case["t"]
    bayes2 = midpoint(lambda x: mean_over_u(tent, tent_anti, s1 * x - t, s2))
    coin2 = midpoint(lambda x: mean_over_u(coin, coin_anti, s1 * x - t, s2))

    def eta1(x):
        return mean_over_u(clip, clip_anti, s1 * x - t, s2)
    bayes1 = midpoint(lambda x: min(eta1(x), 1 - eta1(x)))
    coin1 = midpoint(lambda x: 2 * eta1(x) * (1 - eta1(x)))
    exact = lambda v: float(fraction(v)) if fraction(v) else v
    return exact(bayes1), exact(bayes2), exact(coin1), exact(coin2), float(s1), math.hypot(s1, s2)


def fraction(v):
    f = Fraction(v).limit_denominator(1000)
    return f if abs(float(f) - v) < 1e-7 else None


def parts(bayes, c, d, k):
    if k == 1:
        return 2 * bayes, 4 * c * math.sqrt(d)
    return (1 + math.sqrt(8 / k)) * bayes, 6 * c * math.sqrt(d) + k


def certificate(bayes, c, d, k, m):
    a, b = parts(bayes, c, d, k)
    return a + b * m ** (-1 / (d + 1))


def needed(bayes, c, d, k, target):
    a, b = parts(bayes, c, d, k)
    if a >= target:
        return None
    root = (b / (target - a)) ** (d + 1)
    m = max(1, math.ceil(root))
    if m > 1e15:
        return m
    while m > 1 and certificate(bayes, c, d, k, m - 1) <= target:
        m -= 1
    while certificate(bayes, c, d, k, m) > target:
        m += 1
    return m


def eta_world(case):
    s1, s2, t = case["s"][0], case["s"][1], case["t"]
    return lambda x: clip(s1 * x[0] + s2 * x[1] - t)


def draw(m, rng, eta):
    xs = [[rng.random() for _ in range(MAX_D)] for _ in range(m)]
    return [(x, int(rng.random() < eta(x))) for x in xs]


def act1_check():
    eta = eta_world(CASES[0])
    rng = random.Random(1)
    S, test = draw(1000, rng, eta), draw(1000, rng, eta)
    errs = [0] * MAX_D
    for x, y in test:
        acc = [0.0] * len(S)
        for d in range(MAX_D):
            for i, (s, _) in enumerate(S):
                acc[i] += (s[d] - x[d]) ** 2
            j = min(range(len(S)), key=lambda i: (acc[i], i))
            errs[d] += S[j][1] != y
    return [e / len(test) for e in errs]


def measured(case, d, k):
    eta = eta_world(case)
    rng = random.Random(case["seed"])
    S, test = draw(MEASURE_M, rng, eta), draw(FRESH, rng, eta)
    wrong = 0
    for x, y in test:
        near = sorted(range(len(S)), key=lambda i: (sum((S[i][0][j] - x[j]) ** 2 for j in range(d)), i))[:k]
        vote = int(sum(S[i][1] for i in near) > k / 2)
        wrong += vote != y
    return wrong / len(test)


def build():
    out = {"ks": KS, "measureM": MEASURE_M, "fresh": FRESH, "maxD": MAX_D, "cases": []}
    report = []
    for case in CASES:
        b1, b2, coin1, coin2, c1, c2 = constants(case)
        rows = {}
        for d in range(1, MAX_D + 1):
            bayes, c = (b1, c1) if d == 1 else (b2, c2)
            rows[d] = {k: needed(bayes, c, d, k, case["target"]) for k in KS}
        ranked = sorted((m, d, k) for d, r in rows.items() for k, m in r.items() if m is not None)
        best, second = ranked[0], ranked[1]
        assert best[0] <= case["budget"]
        bb, bc = (b1, c1) if best[1] == 1 else (b2, c2)
        a, b = parts(bb, bc, best[1], best[2])
        root = (b / (case["target"] - a)) ** (best[1] + 1)
        assert abs(root - round(root)) > 1e-3, (case["name"], root)
        explosion = []
        for d in range(1, 7):
            opts = [(m, k) for k, m in rows[d].items() if m is not None]
            explosion.append({"d": d, "m": min(opts)[0] if opts else None, "k": min(opts)[1] if opts else None})
        entry = dict(case, bayes1=round(b1, 10), bayes2=round(b2, 10), coin1=round(coin1, 10), coin2=round(coin2, 10), c1=c1, c2=round(c2, 10),
                     frac1=str(fraction(b1) or ""), frac2=str(fraction(b2) or ""),
                     best={"m": best[0], "d": best[1], "k": best[2]}, second={"m": second[0], "d": second[1], "k": second[2]},
                     explosion=explosion)
        out["cases"].append(entry)
        report.append((case["name"], b1, b2, coin1, coin2, c1, c2, best, second, explosion))
    inv = out["cases"][1]
    d3 = needed(inv["bayes2"], inv["c2"], 3, 1, inv["target"])
    curse3 = next(r["upper"] for r in F.curse()["rows"] if r["d"] == 3)
    out["predict2"] = {"m": d3, "curse3": curse3}
    return out, report


if __name__ == "__main__":
    out, report = build()
    (HERE / "lab-data.js").write_text("window.LAB_DATA = " + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
    for name, b1, b2, coin1, coin2, c1, c2, best, second, explosion in report:
        print(f"{name}: bayes1 {b1:.7f} ({fraction(b1)}) bayes2 {b2:.7f} ({fraction(b2)}) coin1 {coin1:.4f} ({fraction(coin1)}) coin2 {coin2:.4f} ({fraction(coin2)}) c1 {c1} c2 {c2:.4f}")
        print(f"  best {best} second {second}")
        print("  explosion", [(e["d"], e["m"], e["k"]) for e in explosion])
    print("predict2", out["predict2"])
    if "--check" in sys.argv:
        print("act1 seed 1, m 1000, k 1:", [round(e, 3) for e in act1_check()])
        for case in out["cases"]:
            b = case["best"]
            print(case["name"], "measured at", MEASURE_M, "best setting", round(measured(case, b["d"], b["k"]), 3))
