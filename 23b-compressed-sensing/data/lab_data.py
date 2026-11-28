import json
import math
from itertools import combinations
from pathlib import Path

from figures import COLS as ICO, WORDS, dot

A, B = 3 ** -0.5, 2 ** -0.5
FOUR = [[0, A, s * A, t * A] for s in (1, -1) for t in (1, -1)] + [[B, B, 0, 0], [B, -B, 0, 0]]
LIMIT = 1 / (1 + 2 ** 0.5)
TOL = 1e-9


def simplex(d=6):
    basis = []
    vs = [[(1 if j == i else 0) - 1 / d for j in range(d)] for i in range(d)]
    for v in vs:
        w = v[:]
        for q in basis:
            p = dot(w, q)
            w = [x - p * y for x, y in zip(w, q)]
        n = math.sqrt(dot(w, w))
        if n > 1e-9:
            basis.append([x / n for x in w])
    cols = [[dot(v, q) for q in basis] for v in vs]
    return [[x / math.sqrt(dot(c, c)) for x in c] for c in cols]


FIVE = simplex()
MATRICES = {"three": ICO, "four": FOUR, "five": FIVE}


def measure(cols, x):
    return [sum(cols[j][r] * x[j] for j in range(len(cols))) for r in range(len(cols[0]))]


def solve(M, y):
    n = len(M)
    a = [row[:] + [y[i]] for i, row in enumerate(M)]
    for c in range(n):
        p = max(range(c, n), key=lambda r: abs(a[r][c]))
        if abs(a[p][c]) < 1e-12:
            return None
        a[c], a[p] = a[p], a[c]
        for r in range(n):
            if r != c:
                f = a[r][c] / a[c][c]
                a[r] = [u - f * v for u, v in zip(a[r], a[c])]
    return [a[i][n] / a[i][i] for i in range(n)]


def constant(cols):
    return max(abs(dot(u, v)) for u, v in combinations(cols, 2))


def shortest(cols, y):
    n = len(cols[0])
    G = [[sum(c[r] * c[q] for c in cols) for q in range(n)] for r in range(n)]
    z = solve(G, y)
    return [dot(c, z) for c in cols]


def sparsest(cols, y, s=2):
    n, d = len(cols[0]), len(cols)
    if max(abs(t) for t in y) < TOL:
        return [0.0] * d
    for k in range(1, s + 1):
        for S in combinations(range(d), k):
            M = [[dot(cols[i], cols[j]) for j in S] for i in S]
            z = solve(M, [dot(cols[i], y) for i in S])
            if z is None:
                continue
            v = [0.0] * d
            for i, j in enumerate(S):
                v[j] = z[i]
            if max(abs(p - q) for p, q in zip(measure(cols, v), y)) < TOL:
                return v
    return None


def l1(cols, y):
    n, d = len(cols[0]), len(cols)
    best, ties = None, 0
    for S in combinations(range(d), n):
        z = solve([[cols[j][r] for j in S] for r in range(n)], y)
        if z is None:
            continue
        v = [0.0] * d
        for i, j in enumerate(S):
            v[j] = z[i]
        t = sum(abs(q) for q in v)
        if best is None or t < best[0] - TOL:
            best = (t, v)
    for S in combinations(range(d), n):
        z = solve([[cols[j][r] for j in S] for r in range(n)], y)
        if z is None:
            continue
        v = [0.0] * d
        for i, j in enumerate(S):
            v[j] = z[i]
        if abs(sum(abs(q) for q in v) - best[0]) < 1e-7 and max(abs(p - q) for p, q in zip(v, best[1])) > 1e-7:
            ties += 1
    return best[1], ties


def exact(a, b):
    return max(abs(p - q) for p, q in zip(a, b)) < 1e-7


def one_word_tests(cols):
    out = {"shortest": 0, "sparsest": 0, "l1": 0, "l1_ties": 0}
    for j in range(6):
        for c in range(1, 6):
            x = [0.0] * 6
            x[j] = float(c)
            y = measure(cols, x)
            out["shortest"] += exact(shortest(cols, y), x)
            out["sparsest"] += exact(sparsest(cols, y), x)
            v, ties = l1(cols, y)
            out["l1"] += exact(v, x)
            out["l1_ties"] += ties
    return out


def two_word(cols):
    ok, ties, failed = 0, 0, []
    for i, j in combinations(range(6), 2):
        x = [0.0] * 6
        x[i] = x[j] = 1.0
        v, t = l1(cols, measure(cols, x))
        ties += t
        if exact(v, x):
            ok += 1
        else:
            failed.append([WORDS[i], WORDS[j]])
    return {"exact": ok, "of": 15, "ties": ties, "failed": failed}


def r3(v):
    return [round(t, 3) for t in v]


def act1():
    x = [0, 0, 0, 2.5, 0, 0]
    y = measure(ICO, x)
    back = shortest(ICO, y)
    uw = [[dot(ICO[i], ICO[j]) / 2 for j in range(6)] for i in range(6)]
    a = [1, 0, 0, 0, 1, 0]
    b = [0, (1 + 5 ** 0.5) / 2, (1 + 5 ** 0.5) / 2, 0, 0, 0]
    ya, yb = measure(ICO, a), measure(ICO, b)
    va, _ = l1(ICO, ya)
    sa = sparsest(ICO, ya)
    mercedes = [[0, 1], [-(3 ** 0.5) / 2, -0.5], [3 ** 0.5 / 2, -0.5]]
    xm = [2, 0, 0]
    ym = [sum(mercedes[j][r] * xm[j] for j in range(3)) for r in range(2)]
    rows = []
    for t in (0, -1 / 3, -2 / 3, -1, -2):
        p = [xm[k] + t for k in range(3)]
        rows.append([round(t, 4), round(math.sqrt(dot(p, p)), 3), round(sum(abs(q) for q in p), 3)])
    tmin = -2 / 3
    pmin = [xm[k] + tmin for k in range(3)]
    return {
        "y": r3(y),
        "back": r3(back),
        "smear_l1": round(sum(abs(t) for t in back), 4),
        "smear_len": round(math.sqrt(dot(back, back)), 4),
        "true_l1": 2.5,
        "true_len": 2.5,
        "uw_diag": round(uw[0][0], 3),
        "uw_off": sorted({round(abs(uw[i][j]), 3) for i in range(6) for j in range(6) if i != j}),
        "twin_y": [round(t, 4) for t in ya],
        "twin_same": exact(ya, yb),
        "twin_l1": [round(sum(abs(t) for t in a), 4), round(sum(abs(t) for t in b), 4)],
        "twin_l1_decodes": r3(va),
        "twin_sparsest_decodes": r3(sa),
        "mercedes_y": [round(t, 6) for t in ym],
        "mercedes_rows": rows,
        "mercedes_touch": {"t": round(tmin, 6), "x": r3(pmin), "len": round(math.sqrt(dot(pmin, pmin)), 4),
                            "l1": round(sum(abs(q) for q in pmin), 4)},
    }


def act2():
    out = {"limit": round(LIMIT, 5)}
    for name, cols in MATRICES.items():
        y = measure(cols, [0, 0, 0, 2.5, 0, 0])
        pairs = sorted(round(abs(dot(u, v)), 5) for u, v in combinations(cols, 2))
        out[name] = {
            "rows": len(cols[0]),
            "constant": round(constant(cols), 5),
            "certified_l1": constant(cols) < LIMIT,
            "pairs": {str(k): pairs.count(k) for k in sorted(set(pairs))},
            "tests": one_word_tests(cols),
            "two_word": two_word(cols),
            "shortest_urgent": r3(shortest(cols, y)),
        }
    return out


if __name__ == "__main__":
    out = {"act1": act1(), "act2": act2()}
    Path(__file__).with_name("lab.json").write_text(json.dumps(out, indent=1) + "\n", encoding="utf-8")
    a1, a2 = out["act1"], out["act2"]
    print("smear", a1["y"], a1["back"], "l1", a1["smear_l1"], "len", a1["smear_len"])
    print("UW", a1["uw_diag"], a1["uw_off"])
    print("twin", a1["twin_y"], a1["twin_same"], a1["twin_l1"], a1["twin_l1_decodes"], a1["twin_sparsest_decodes"])
    print("mercedes", a1["mercedes_y"], a1["mercedes_rows"], a1["mercedes_touch"])
    for name in MATRICES:
        m = a2[name]
        print(name, m["rows"], m["constant"], m["certified_l1"], m["pairs"], m["tests"], m["two_word"], m["shortest_urgent"])
    print("limit", a2["limit"])
