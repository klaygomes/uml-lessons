import json
import math
from fractions import Fraction as Fr
from pathlib import Path

S8 = [("A", (5, 2), 1), ("B", (3, 0), 1), ("C", (4, 1), 1), ("D", (4, 0), 1),
      ("E", (0, 0), -1), ("F", (0, 1), -1), ("G", (1, 2), -1), ("H", (1, 3), -1)]
S10 = S8 + [("I", (1, 2), 1), ("J", (3, 1), -1)]


def lift(x):
    return (1.0, float(x[0]), float(x[1]))


def dot(u, v):
    return sum(a * b for a, b in zip(u, v))


def dual_ascent(S, upper, sweeps=20000):
    X, Y = [lift(x) for _, x, _ in S], [y for _, _, y in S]
    alpha, w = [0.0] * len(S), [0.0, 0.0, 0.0]
    for _ in range(sweeps):
        for i in range(len(S)):
            gap = 1 - Y[i] * dot(w, X[i])
            new = min(upper, max(0.0, alpha[i] + gap / dot(X[i], X[i])))
            w = [c + (new - alpha[i]) * Y[i] * xi for c, xi in zip(w, X[i])]
            alpha[i] = new
    return w, alpha


def r(v, n=4):
    return round(v + 0.0, n)


def slack():
    lam = 0.1
    w, alpha = dual_ascent(S10, 1 / (2 * lam * len(S10)))
    rows = []
    for (n, x, y), a in zip(S10, alpha):
        s = y * dot(w, lift(x))
        rows.append({"name": n, "x": list(x), "y": y, "signed": r(s), "slack": r(max(0.0, 1 - s)), "alpha": r(a)})
    hinge = sum(row["slack"] for row in rows) / len(rows)
    return {"lam": lam, "w": [r(c) for c in w], "rows": rows, "hinge": r(hinge),
            "penalty": r(lam * dot(w, w)), "objective": r(lam * dot(w, w) + hinge)}


def support():
    w, alpha = dual_ascent(S8, math.inf, 5000)
    terms = []
    for (n, x, y), a in zip(S8, alpha):
        frac = Fr(a).limit_denominator(100)
        terms.append({"name": n, "x": list(x), "y": y, "alpha": str(frac),
                      "coef": str(frac * y), "term": [r(float(frac * y) * c) for c in lift(x)]})
    return {"w0": [r(c) for c in w], "terms": terms}


def bounds():
    rho2B2, target = 10_000, 0.1
    ds = [10 ** (3 + k / 4) for k in range(13)]
    vc = [[round(d), round(d / target ** 2)] for d in ds]
    margin = round(rho2B2 / target ** 2)
    d_mark = 100_000
    return {"target": target, "rho2B2": rho2B2, "vc": vc, "margin": margin,
            "d_mark": d_mark, "vc_at_mark": round(d_mark / target ** 2), "factor": round(d_mark / target ** 2) // margin,
            "cross": rho2B2}


def hinge():
    pts = [-2, -0.5, 0, 0.5, 1, 2]
    zero_one = lambda s: 1 if s <= 0 else 0
    h = lambda s: max(0.0, 1.0 - s)
    ramp = lambda s: min(1.0, h(s))
    return {"points": [{"s": s, "zero_one": zero_one(s), "hinge": h(s), "ramp": ramp(s)} for s in pts]}


def duality():
    f = [[1, 4, 2], [5, 0, 3], [2, 3, 6]]
    row_max = [max(row) for row in f]
    col_min = [min(f[i][j] for i in range(3)) for j in range(3)]
    return {"f": f, "row_max": row_max, "col_min": col_min,
            "min_max": min(row_max), "max_min": max(col_min),
            "min_max_row": row_max.index(min(row_max)), "max_min_col": col_min.index(max(col_min))}


out = {"messages": [[n, x[0], x[1], y] for n, x, y in S10], "slack": slack(), "support": support(),
       "bounds": bounds(), "hinge": hinge(), "duality": duality()}
Path(__file__).with_name("figures.json").write_text(json.dumps(out, indent=1) + "\n")
print(json.dumps({k: out[k] for k in ("slack", "support", "duality")}, indent=1))
