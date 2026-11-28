import json
import math
import random
from pathlib import Path

GRID = [0, 0.005, 0.01, 0.02, 0.03, 0.05, 0.07, 0.1, 0.15, 0.2, 0.3, 0.5, 0.7, 1]
NIGHTS, SINGLES, BUDGET, N = 40, 40, 4, 20_000

CAMPAIGNS = [
    {"name": "the gift campaign", "about": "the campaign of this lesson: twenty labels a night, the words point the right way 80% of the time, jitter ±0.04",
     "p": 0.8, "e": 0.04, "m": 20, "G": 0.03, "P": 0.34, "seed": 11},
    {"name": "the travel campaign", "about": "forty labels a night, the words point the right way 80% of the time, jitter ±0.04",
     "p": 0.8, "e": 0.04, "m": 40, "G": 0.017, "P": 0.3295, "seed": 12},
    {"name": "the loyalty campaign", "about": "twenty labels a night, the words point the right way 85% of the time, jitter ±0.05",
     "p": 0.85, "e": 0.05, "m": 20, "G": 0.021, "P": 0.29, "seed": 13},
    {"name": "the outlet campaign", "about": "twenty labels a night, the words point the right way only 70% of the time, jitter ±0.03",
     "p": 0.7, "e": 0.03, "m": 20, "G": 0.026, "P": 0.45, "seed": 14},
]


def draw16(rng):
    y = rng.choice((1, -1))
    c = rng.choice((1, 1, 1, 1, -1))
    return [y, c] + [1 if rng.choice((.04, -.04)) > 0 else -1 for _ in range(5)]


def drawer(p):
    def draw(rng):
        y = rng.choice((1, -1))
        c = 1 if rng.random() < p else -1
        return [y, c] + [rng.choice((1, -1)) for _ in range(5)]
    return draw


def vec(code, e, a=.4):
    y, c, *s = code
    f = a * y * c
    return [f + (e if t > 0 else -e) for t in s], y


def fit(S, lam):
    X, k = [x + [y] for x, y in S], 2 * lam * len(S)
    M = [[sum(r[i] * r[j] for r in X) + k * (i == j) for j in range(6)] for i in range(5)]
    for c in range(5):
        M[c] = [v / M[c][c] for v in M[c]]
        for r in set(range(5)) - {c}:
            M[r] = [v - M[r][c] * p for v, p in zip(M[r], M[c])]
    return [row[5] for row in M]


def risk(p, e, a=.4):
    def L_D(w):
        s, q = sum(w), sum(v * v for v in w)
        return (a * a * s * s + e * e * q - 2 * a * (2 * p - 1) * s + 1) / 2
    return L_D


def solve(A, b):
    n = len(b)
    M = [row[:] + [b[i]] for i, row in enumerate(A)]
    for c in range(n):
        if abs(M[c][c]) < 1e-12:
            raise ZeroDivisionError
        piv = M[c][c]
        M[c] = [v / piv for v in M[c]]
        for r in range(n):
            if r != c and M[r][c]:
                g = M[r][c]
                M[r] = [v - g * q for v, q in zip(M[r], M[c])]
    return [row[n] for row in M]


def gram(S):
    return ([[sum(x[i] * x[j] for x, _ in S) for j in range(5)] for i in range(5)],
            [sum(y * x[i] for x, y in S) for i in range(5)])


def loss(w, z):
    return (sum(a * b for a, b in zip(w, z[0])) - z[1]) ** 2 / 2


def table(cp):
    draw, L_D, m, e = drawer(cp["p"]), risk(cp["p"], cp["e"]), cp["m"], cp["e"]
    rng = random.Random(cp["seed"])
    acc = [[0.0] * 5 for _ in GRID]
    done = skipped = 0
    while done < N:
        S = [vec(draw(rng), e) for _ in range(m)]
        z = vec(draw(rng), e)
        i = rng.randrange(m)
        Si = S[:i] + [z] + S[i + 1:]
        (A, b), (Ai, bi) = gram(S), gram(Si)
        rows = []
        try:
            for lam in GRID:
                k = 2 * lam * m
                w = solve([[A[r][c] + k * (r == c) for c in range(5)] for r in range(5)], b)
                wi = solve([[Ai[r][c] + k * (r == c) for c in range(5)] for r in range(5)], bi)
                ch = loss(wi, S[i]) - loss(w, S[i])
                f = sum(loss(w, s) for s in S) / m
                rows.append((f, ch, L_D(w), ch * ch, (f + ch) ** 2))
        except ZeroDivisionError:
            skipped += 1
            continue
        for a, r in zip(acc, rows):
            for j in range(5):
                a[j] += r[j]
        done += 1
    out = []
    for lam, a in zip(GRID, acc):
        f, c, pr, c2, t2 = (v / N for v in a)
        out.append({"lam": lam, "fit": round(f, 4), "change": round(c, 4), "se": round(math.sqrt(max(c2 - c * c, 0) / N), 4),
                    "sum": round(f + c, 4), "sumse": round(math.sqrt(max(t2 - (f + c) ** 2, 0) / N), 4), "prod": round(pr, 4)})
    return out, skipped


def window(cp, rows):
    ok = [r["change"] <= cp["G"] and r["sum"] <= cp["P"] for r in rows]
    agree = all((r["sum"] <= cp["P"]) == (r["prod"] <= cp["P"]) for r in rows)
    idx = [i for i, v in enumerate(ok) if v]
    return ok, idx, agree


def probes(ok, rows, cp):
    lo, hi, n = 0, len(rows) - 1, 0
    while lo <= hi:
        mid = (lo + hi) // 2
        n += 1
        if ok[mid]:
            return n
        if rows[mid]["change"] > cp["G"]:
            lo = mid + 1
        else:
            hi = mid - 1
    return None


def main():
    rng = random.Random(16)
    S = [draw16(rng) for _ in range(20)]
    start = [s[:] for s in S]
    nights = []
    for _ in range(NIGHTS):
        ev = []
        for i in rng.sample(range(20), 3):
            S[i] = draw16(rng)
            ev.append([i, S[i]])
        nights.append(ev)
    r6 = random.Random(6)
    singles = []
    for _ in range(SINGLES):
        i = r6.randrange(20)
        singles.append([i, draw16(r6)])

    week = [vec(c, .04) for c in start]
    L16 = risk(.8, .04)
    w1 = fit(week, 0)
    first = week[:]
    first[singles[0][0]] = vec(singles[0][1], .04)
    w2 = fit(first, 0)
    print("night 1 ERM", [round(v, 2) for v in w1], round(L16(w1), 3))
    print("first single replacement: position", singles[0][0] + 1, "free moves", round(w2[0] - w1[0], 3),
          "total moves", round(sum(w2) - sum(w1), 3), "production", round(L16(w2), 3))
    for lam in (1,):
        w = fit(week, lam)
        print("night 1 ridge lambda", lam, [round(v, 4) for v in w], "production", round(L16(w), 4))

    camps = []
    for cp in CAMPAIGNS:
        rows, skipped = table(cp)
        ok, idx, agree = window(cp, rows)
        tr = random.Random(cp["seed"] + 100)
        tonight = start if cp["seed"] == 11 else [drawer(cp["p"])(tr) for _ in range(cp["m"])]
        best = cp["p"] * 0 + .4 * (2 * cp["p"] - 1) / (5 * .16 + cp["e"] ** 2)
        Lstar = risk(cp["p"], cp["e"])([best] * 5)
        print(f'{cp["name"]}: L* {Lstar:.4f}, skipped {skipped}, window {[GRID[i] for i in idx]}, '
              f'sum and formula agree {agree}, binary-search probes {probes(ok, rows, cp)}')
        for r, o in zip(rows, ok):
            mc = (r["change"] - cp["G"]) / r["se"] if r["se"] else 0
            print(f'  {r["lam"]:>6} fit {r["fit"]:.4f} change {r["change"]:.4f} ({r["se"]:.4f}, {mc:+.1f} se) '
                  f'sum {r["sum"]:.4f} ({r["sumse"]:.4f}, {r["sum"] - cp["P"]:+.4f}) prod {r["prod"]:.4f} {"pass" if o else ""}')
        assert idx and idx == list(range(idx[0], idx[-1] + 1)) and idx[0] > 0 and idx[-1] < len(GRID) - 1 and agree
        camps.append({k: cp[k] for k in ("name", "about", "p", "e", "m", "G", "P")} | {"best": round(best, 4), "Lstar": round(Lstar, 4), "tonight": tonight, "rows": rows})

    data = {"grid": GRID, "budget": BUDGET, "sims": N, "start": start, "nights": nights, "singles": singles, "campaigns": camps}
    out = Path(__file__).with_name("lab-data.js")
    out.write_text("window.LAB_DATA = " + json.dumps(data, separators=(",", ":")) + ";\n", encoding="utf-8")
    print("wrote", out)


if __name__ == "__main__":
    main()
