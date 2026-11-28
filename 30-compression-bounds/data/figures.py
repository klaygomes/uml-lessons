import json
import math
import random
from fractions import Fraction as Fr
from math import comb, log, sqrt
from pathlib import Path


def eight():
    S = [((0.35, 0.25), 1), ((0.6, 0.5), 1), ((0.5, 0.3), 1),
         ((0.75, 0.4), 1), ((0.1, 0.3), 0), ((0.9, 0.5), 0),
         ((0.5, 0.8), 0), ((0.4, 0.1), 0)]
    P = [i for i, (x, y) in enumerate(S, 1) if y == 1]
    I = [f(P, key=lambda i: S[i - 1][0][j]) for j in (0, 1) for f in (min, max)]
    kept = [S[i - 1][0] for i in I]
    lo = [min(x[j] for x in kept) for j in (0, 1)]
    hi = [max(x[j] for x in kept) for j in (0, 1)]
    inside = lambda x: all(lo[j] <= x[j] <= hi[j] for j in (0, 1))
    errs = sum(int(inside(x)) != y for x, y in S)
    return {"S": S, "I": I, "distinct": len(set(I)), "box": [lo, hi], "errors": errs}


def variance():
    m, p = 1000, 0.02
    pmf = [[j, comb(m, j) * p ** j * (1 - p) ** (m - j)] for j in range(0, 61)]
    var = m * p * (1 - p)
    return {"pmf": pmf, "mean": m * p, "var": var, "sd": sqrt(var),
            "wide_var": m / 4, "wide_sd": sqrt(m / 4), "marker": 35}


def lists():
    m, k = 10_000, 4
    return {"count_exp": round(k * log(m, 10)), "log": round(k * log(m), 2)}


def agnostic():
    rng, m = random.Random(8), 200
    xs = [rng.random() for _ in range(m)]
    S = [(x, int(x >= 0.6) ^ (rng.random() < 0.1)) for x in xs]
    errors = lambda th: sum(int(x >= th) != y for x, y in S)
    erm = min(sorted(xs) + [2.0], key=errors)
    clean = [i for i, (x, y) in enumerate(S, 1) if int(x >= erm) == y]
    junk = [i for i in clean if S[i - 1][1] == 1]
    i1 = min(junk, key=lambda i: S[i - 1][0])
    th = S[i1 - 1][0]
    wrong = [i for i in range(1, m + 1) if i not in set(clean)]
    return {"S": [[round(x, 4), y] for x, y in S], "erm": erm, "erm_errors": errors(erm),
            "clean": len(clean), "wrong": wrong, "kept": i1, "th": th, "th_errors": errors(th)}


def dot(u, v):
    return sum(a * b for a, b in zip(u, v))


def gilbert(U, steps=20_000):
    w = list(U[0])
    path = [list(w)]
    for _ in range(steps):
        p = min(U, key=lambda u: dot(w, u))
        d = [wi - pi for wi, pi in zip(w, p)]
        if dot(d, d) == 0:
            break
        a = min(1.0, max(0.0, dot(w, d) / dot(d, d)))
        w = [wi - a * di for wi, di in zip(w, d)]
        path.append(list(w))
    return w, path


def min_norm():
    U = [(1, 2), (3, 1), (2, 2), (1, 0.5), (2, -1), (-0.5, 2)]
    w, path = gilbert(U)
    face = [u for u in U if dot(w, u) - dot(w, w) < 1e-6]
    w2, _ = gilbert(face)
    wx = (Fr(42, 61), Fr(35, 61))
    short = []
    for q in path:
        if not short or math.dist(q, short[-1]) > 0.02:
            short.append([round(c, 4) for c in q])
        if math.dist(q, w) < 0.01:
            break
    return {"U": U, "w": [float(c) for c in wx], "norm": round(math.hypot(*w), 2),
            "face": face, "w2": [round(c, 3) for c in w2], "path": short, "steps": len(path) - 1,
            "gaps": [round(float(wx[0] * Fr(a) + wx[1] * Fr(b) - (wx[0] ** 2 + wx[1] ** 2)), 3) for a, b in U]}


def caratheodory():
    P = [(0, 0), (2, 0), (0, 2), (2, 2)]
    lam = [Fr(1, 4)] * 4
    mu = [1, -1, -1, 1]
    t = min(l / m for l, m in zip(lam, mu) if m > 0)
    lam2 = [l - t * m for l, m in zip(lam, mu)]
    c = [sum(l * p[i] for l, p in zip(lam2, P)) for i in (0, 1)]
    return {"P": P, "mu": mu, "tau": str(t), "after": [str(l) for l in lam2], "centre": [float(v) for v in c]}


def lift():
    S = [(-0.93, -1), (-0.68, -1), (-0.31, 1), (0.02, 1),
         (0.13, 1), (0.22, 1), (0.57, -1), (0.97, -1)]
    U = [(y, y * x, y * x * x) for x, y in S]
    w = list(U[0])
    for _ in range(100_000):
        p = min(U, key=lambda u: dot(w, u))
        d = [a - b for a, b in zip(w, p)]
        if dot(d, d) < 1e-24:
            break
        s = min(1.0, max(0.0, dot(w, d) / dot(d, d)))
        w = [a - s * b for a, b in zip(w, d)]
    I = sorted(range(8), key=lambda i: dot(w, U[i]))[:3]
    c0, c1, c2 = w
    disc = sqrt(c1 * c1 - 4 * c2 * c0)
    roots = sorted([(-c1 - disc) / (2 * c2), (-c1 + disc) / (2 * c2)])
    ok = all(y * (c0 + c1 * x + c2 * x * x) > 0 for x, y in S)
    return {"S": S, "c": [round(v, 3) for v in w], "c_full": w, "kept": [S[i][0] for i in I],
            "roots": [round(r, 3) for r in roots], "all_correct": ok}


def replay():
    rng, gamma, u = random.Random(2), 0.1, (math.cos(1), math.sin(1))
    d2 = lambda w, x: w[0] * x[0] + w[1] * x[1]
    S = []
    while len(S) < 200:
        x = (rng.uniform(-1, 1), rng.uniform(-1, 1))
        if math.hypot(*x) <= 1 and gamma <= abs(d2(u, x)) <= 0.2:
            S.append((x, 1 if d2(u, x) > 0 else -1))
    w, I, W = [0.0, 0.0], [], [[0.0, 0.0]]
    while (i := next((i for i, (x, y) in enumerate(S, 1) if y * d2(w, x) <= 0), None)):
        (x, y) = S[i - 1]
        w, I = [w[0] + y * x[0], w[1] + y * x[1]], I + [i]
        W.append([round(w[0], 4), round(w[1], 4)])
    v = [sum(S[i - 1][1] * S[i - 1][0][j] for i in I) for j in (0, 1)]
    mistakes = sum(y * d2(v, x) <= 0 for x, y in S)
    return {"I": I, "distinct": sorted(set(I)), "W": W, "bound": round(1 / gamma ** 2),
            "mistakes": mistakes, "w": [round(c, 3) for c in v]}


out = {"eight": eight(), "variance": variance(), "lists": lists(), "agnostic": agnostic(),
       "min_norm": min_norm(), "caratheodory": caratheodory(), "lift": lift(), "replay": replay()}
Path(__file__).with_name("figures.json").write_text(json.dumps(out, indent=1) + "\n")
print(json.dumps({k: {kk: vv for kk, vv in v.items() if kk not in ("S", "pmf", "path", "W")} for k, v in out.items()}, indent=None))
