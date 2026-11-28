import json
import math
import random
import statistics
import sys
from multiprocessing import Pool
from pathlib import Path

BETA = 0.968
LADDER = [0.001, 0.0015, 0.002, 0.003, 0.004, 0.005, 0.006, 0.007, 0.008, 0.009,
          0.01, 0.012, 0.014, 0.016, 0.018, 0.02, 0.025, 0.03, 0.035, 0.04, 0.045,
          0.05, 0.06, 0.07, 0.08, 0.09, 0.1, 0.11, 0.12, 0.13, 0.14, 0.15, 0.16,
          0.18, 0.2, 0.22, 0.25, 0.28, 0.3, 0.35, 0.4, 0.45, 0.5, 0.6, 0.7, 0.8,
          0.9, 1.0]
CASES = [("the current campaign", (2000, 0.362), (4000, 0.3468)),
         ("the spring campaign", (1500, 0.371), (3000, 0.3515)),
         ("the summer campaign", (2500, 0.357), (5000, 0.3437)),
         ("the autumn campaign", (3000, 0.353), (6000, 0.3413))]
REPS = 24000


def types():
    out = []
    for y in (1, -1):
        for s in (1, -1):
            for bits in range(32):
                f = 0.4 * y * s
                x = [f + (0.04 if bits >> j & 1 else -0.04) for j in range(5)]
                out.append((x, y))
    return out


TYPES = types()


def draw_index(rng):
    y = rng.getrandbits(1)
    s = 0 if rng.random() < 0.8 else 1
    return y * 64 + s * 32 + rng.getrandbits(5)


def stats(counts):
    A = [[0.0] * 5 for _ in range(5)]
    b = [0.0] * 5
    for t, n in enumerate(counts):
        if not n:
            continue
        x, y = TYPES[t]
        for j in range(5):
            b[j] += n * y * x[j]
            for k in range(j, 5):
                A[j][k] += n * x[j] * x[k]
    for j in range(5):
        for k in range(j):
            A[j][k] = A[k][j]
    return A, b


def solve(M, v):
    n = len(v)
    a = [row[:] + [v[i]] for i, row in enumerate(M)]
    for c in range(n):
        p = max(range(c, n), key=lambda r: abs(a[r][c]))
        if abs(a[p][c]) < 1e-12:
            raise ZeroDivisionError
        a[c], a[p] = a[p], a[c]
        for r in range(c + 1, n):
            q = a[r][c] / a[c][c]
            for k in range(c, n + 1):
                a[r][k] -= q * a[c][k]
    w = [0.0] * n
    for r in range(n - 1, -1, -1):
        w[r] = (a[r][n] - sum(a[r][k] * w[k] for k in range(r + 1, n))) / a[r][r]
    return w


def ridge(A, b, lam, m):
    return solve([[A[j][k] + (2 * lam * m if j == k else 0) for k in range(5)] for j in range(5)], b)


def fit_of(A, b, w, m):
    Aw = [sum(A[j][k] * w[k] for k in range(5)) for j in range(5)]
    return (m - 2 * sum(bj * wj for bj, wj in zip(b, w)) + sum(a * c for a, c in zip(Aw, w))) / (2 * m)


def true_risk(w):
    s, q = sum(w), sum(v * v for v in w)
    return (0.16 * s * s + 0.0016 * q - 0.48 * s + 1) / 2


def curve_chunk(args):
    m, seed, reps = args
    rng = random.Random(seed)
    fit = [0.0] * len(LADDER)
    risk = [0.0] * len(LADDER)
    for _ in range(reps):
        counts = [0] * 128
        for _ in range(m):
            counts[draw_index(rng)] += 1
        A, b = stats(counts)
        for i, lam in enumerate(LADDER):
            w = ridge(A, b, lam, m)
            fit[i] += fit_of(A, b, w, m)
            risk[i] += true_risk(w)
    return fit, risk


def curve(pool, m, chunks=12):
    parts = pool.map(curve_chunk, [(m, 1000 * m + c, REPS // chunks) for c in range(chunks)])
    fit = [sum(p[0][i] for p in parts) / REPS for i in range(len(LADDER))]
    risk = [sum(p[1][i] for p in parts) / REPS for i in range(len(LADDER))]
    cert = [(1 + 24 * BETA / (lam * m)) * f for lam, f in zip(LADDER, fit)]
    return {"m": m, "fit": [round(v, 6) for v in fit], "risk": [round(v, 6) for v in risk],
            "cert": [round(v, 6) for v in cert]}


def swaps_chunk(args):
    m, lam, seed, n = args
    rng = random.Random(seed)
    out = []
    for _ in range(n):
        counts = [0] * 128
        for _ in range(m - 1):
            counts[draw_index(rng)] += 1
        A, b = stats(counts)
        ti, tz = draw_index(rng), draw_index(rng)
        xi, yi = TYPES[ti]
        xz, yz = TYPES[tz]
        add = lambda A, b, x, y: ([[A[j][k] + x[j] * x[k] for k in range(5)] for j in range(5)],
                                  [b[j] + y * x[j] for j in range(5)])
        w = ridge(*add(A, b, xi, yi), lam, m)
        v = ridge(*add(A, b, xz, yz), lam, m)
        loss = lambda u, x, y: (sum(p * q for p, q in zip(u, x)) - y) ** 2 / 2
        delta = math.sqrt(sum((p - q) ** 2 for p, q in zip(v, w)))
        d_i = loss(v, xi, yi) - loss(w, xi, yi)
        d_z = loss(w, xz, yz) - loss(v, xz, yz)
        out.append((delta, d_i, (d_i + d_z) / m - lam * delta * delta, (ti >> 5 & 1) != (tz >> 5 & 1)))
    return out


def swaps(pool, m, lam, n=2000, chunks=10, seed=5):
    parts = pool.map(swaps_chunk, [(m, lam, seed * 100003 + 7919 * c + m, n // chunks) for c in range(chunks)])
    rows = [r for p in parts for r in p]
    d = [r[0] for r in rows]
    ch = [r[1] for r in rows]
    differ = [r[0] for r in rows if r[3]]
    alike = [r[0] for r in rows if not r[3]]
    return {"m": m, "lam": lam, "median": statistics.median(d), "mean": statistics.fmean(d),
            "differ_share": len(differ) / len(rows), "differ_mean": statistics.fmean(differ),
            "alike_mean": statistics.fmean(alike), "alike_max": max(alike), "differ_min": min(differ),
            "max": max(d), "change": statistics.fmean(ch), "change_sd": statistics.stdev(ch),
            "slack_min": min(r[2] for r in rows)}


def window(c, target):
    ok = [lam for lam, v in zip(LADDER, c["cert"]) if v <= target]
    return (ok[0], ok[-1], len(ok)) if ok else None


def main():
    here = Path(__file__).resolve().parent
    with Pool() as pool:
        budgets = sorted({r[0] for _, *rounds in CASES for r in rounds})
        curves = {m: curve(pool, m) for m in budgets}
        report = {"curves": {}, "act1": []}
        for m, c in curves.items():
            i = min(range(len(LADDER)), key=lambda k: c["cert"][k])
            report["curves"][m] = {"best": LADDER[i], "min": round(c["cert"][i], 4)}
        for m, lam in ((20, 0.1), (200, 0.01), (200, 0.1), (200, 1.0), (2000, 0.1), (2000, 0.18)):
            r = swaps(pool, m, lam)
            report["act1"].append({k: (round(v, 6) if isinstance(v, float) else v) for k, v in r.items()})
        report["cases"] = []
        for name, (m1, t1), (m2, t2) in CASES:
            c1, c2 = curves[m1], curves[m2]
            b1 = report["curves"][m1]["best"]
            w1, w2 = window(c1, t1), window(c2, t2)
            margin = min(abs(v - t) for c, t in ((c1, t1), (c2, t2)) for v in c["cert"])
            assert margin >= 1e-4 and c2["cert"][LADDER.index(b1)] > t2 + 1e-4, name
            drop = 1 - report["curves"][m2]["min"] / report["curves"][m1]["min"]
            report["cases"].append({"name": name, "round1": [m1, t1, w1], "round2": [m2, t2, w2],
                                    "margin": round(margin, 5), "lowest_drop": round(drop, 4)})
        report["prediction"] = {k: (round(v, 6) if isinstance(v, float) else v) for k, v in swaps(pool, 200, 0.1, n=4000, seed=5).items()}
        opening = swaps(pool, 2000, 0.1, n=24000, chunks=12, seed=9)
        opening["needed"] = (opening["change_sd"] / (0.1 * opening["change"])) ** 2
        report["opening_lambda_0.1"] = {k: round(v, 6) for k, v in opening.items()}
    data = {"ladder": LADDER, "beta": BETA, "reps": REPS,
            "cases": [{"name": n, "rounds": [{"m": m, "target": t} for m, t in rounds]} for n, *rounds in CASES],
            "curves": {str(m): c for m, c in curves.items()}}
    (here / "lab-data.js").write_text("window.LAB_DATA = " + json.dumps(data, separators=(",", ":")) + ";\n", encoding="utf-8")
    json.dump(report, sys.stdout, indent=1)
    print()


if __name__ == "__main__":
    main()
