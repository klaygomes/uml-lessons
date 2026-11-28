import itertools
import json
import random
import sys
from math import log, prod, sqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
EIGHT = [(tuple(x), y) for x, y in json.loads((HERE / "figures.json").read_text())["eight"]["S"]]
TRUE2 = ((0.3, 0.2), (0.8, 0.6))
CASES = [
    {"d": 3, "eps": 0.05, "delta": 0.05, "budget": 12000, "start": 6000, "box": [[0.3, 0.8], [0.2, 0.6], [0.1, 0.5]]},
    {"d": 2, "eps": 0.1, "delta": 0.05, "budget": 4000, "start": 2000, "box": [[0.3, 0.8], [0.2, 0.6]]},
    {"d": 4, "eps": 0.12, "delta": 0.01, "budget": 7500, "start": 4000, "box": [[0.2, 0.7], [0.3, 0.8], [0.1, 0.6], [0.4, 0.9]]},
    {"d": 3, "eps": 0.1, "delta": 0.01, "budget": 7000, "start": 3000, "box": [[0.25, 0.65], [0.3, 0.9], [0.2, 0.7]]},
    {"d": 2, "eps": 0.06, "delta": 0.02, "budget": 7500, "start": 3500, "box": [[0.1, 0.5], [0.4, 0.9]]},
    {"d": 3, "eps": 0.08, "delta": 0.1, "budget": 7500, "start": 4000, "box": [[0.4, 0.9], [0.1, 0.6], [0.35, 0.75]]},
    {"d": 2, "eps": 0.04, "delta": 0.01, "budget": 12000, "start": 6000, "box": [[0.2, 0.6], [0.25, 0.75]]},
]
MARGIN = 0.02


def inside(x, box):
    return all(lo <= v <= hi for v, (lo, hi) in zip(x, box))


def compress(S, d, scheme=None):
    P = [i for i, (x, y) in enumerate(S, 1) if y == 1]
    if not P:
        return [1] * (sum(scheme) if scheme else 2 * d)
    out = []
    for j in range(d):
        asc = sorted(P, key=lambda i: (S[i - 1][0][j], i))
        desc = sorted(P, key=lambda i: (-S[i - 1][0][j], i))
        ends = [asc[0], asc[min(1, len(asc) - 1)], desc[0], desc[min(1, len(desc) - 1)]]
        flags = scheme[4 * j:4 * j + 4] if scheme else [1, 0, 1, 0]
        out += [e for e, f in zip(ends, flags) if f]
    return out


def rebuild(T, d):
    Q = [x for x, y in T if y == 1]
    if not Q:
        return None
    return [[min(x[j] for x in Q), max(x[j] for x in Q)] for j in range(d)]


def predict(box, x):
    return int(box is not None and inside(x, box))


def certified(L_V, k, m, delta):
    c = k * log(m / delta) / m
    return L_V + sqrt(L_V * 4 * c) + 8 * c


def min_labels(k, eps, delta):
    m = 2 * k
    while 8 * k * log(m / delta) / m > eps:
        m += 1
    return m


def eight():
    S = EIGHT
    I = compress(S, 2)
    S2 = S[1:]
    I2 = [i + 1 for i in compress(S2, 2)]
    box2 = rebuild([S2[i - 2] for i in I2], 2)
    noisy = [(x, 0 if i == 3 else y) for i, (x, y) in enumerate(S, 1)]
    In = compress(noisy, 2)
    boxn = rebuild([noisy[i - 1] for i in In], 2)
    V = [z for i, z in enumerate(noisy, 1) if i not in In]
    L_V = sum(predict(boxn, x) != y for x, y in V) / len(V)
    return {"I": I, "after_delete_1": I2, "distinct_after": len(set(I2)), "box_after": box2,
            "errors_after": sum(predict(box2, x) != y for x, y in S2),
            "noise_flip": 3, "noise_errors": sum(predict(boxn, x) != y for x, y in noisy),
            "noise_V": len(V), "noise_L_V": L_V}


def auditor():
    rng = random.Random(30)
    xs = [(rng.random(), rng.random()) for _ in range(10_000)]
    out = {}
    for m in (200, 1000, 2000, 5000, 10_000):
        S = [(x, int(inside(x, list(zip(*TRUE2))))) for x in xs[:m]]
        I = compress(S, 2)
        box = rebuild([S[i - 1] for i in I], 2)
        area = (box[0][1] - box[0][0]) * (box[1][1] - box[1][0])
        out[m] = {"junk": sum(y for _, y in S), "I": I, "risk": round(0.2 - area, 6),
                  "cert": round(certified(0, 4, m, 0.05), 4)}
    S = [(x, int(inside(x, list(zip(*TRUE2))))) for x in xs]
    I = compress(S, 2)
    flip = next(i for i, (x, y) in enumerate(S, 1) if y == 1 and i not in I)
    out["noise"] = {"flip": flip, "L_V": round(1 / (10_000 - len(set(I))), 8),
                    "cert": round(certified(1 / (10_000 - len(set(I))), 4, 10_000, 0.05), 4)}
    return out


def drop_one(drop, detail=False):
    rng, d, failures, no_junk, kept_elsewhere = random.Random(16), 3, 0, 0, 0
    for _ in range(300):
        lo = [rng.uniform(0, 0.5) for _ in range(d)]
        hi = [l + rng.uniform(0, 0.5) for l in lo]
        h = lambda x, lo, hi: int(all(a <= v <= b for v, a, b in zip(x, lo, hi)))
        xs = [[rng.random() for _ in range(d)] for _ in range(500)]
        S = [(x, h(x, lo, hi)) for x in xs]
        P = [i for i, (x, y) in enumerate(S) if y == 1] or [0]
        no_junk += S[P[0]][1] == 0
        I = [f(P, key=lambda i: S[i][0][j]) for j in range(d) for f in (min, max)]
        gone = I[drop]
        I = I[:drop] + I[drop + 1:]
        kept_elsewhere += S[gone][1] == 1 and gone in I
        T = [S[i][0] for i in I if S[i][1] == 1]
        lo2 = [min((x[j] for x in T), default=1) for j in range(d)]
        hi2 = [max((x[j] for x in T), default=0) for j in range(d)]
        failures += any(h(x, lo2, hi2) != y for x, y in S)
    if detail:
        return {"runs": 300, "failures": failures, "noJunk": no_junk, "keptElsewhere": kept_elsewhere}
    return failures


def valid(scheme, d):
    return all(scheme[4 * j] and scheme[4 * j + 2] for j in range(d))


def counterexample(scheme, d):
    j, end = next((j, e) for j in range(d) for e in (0, 2) if not scheme[4 * j + e])
    centre = tuple([0.5] * d)
    S = [(centre, 1), (centre, 1)]
    for i in range(d):
        for v in (0.3, 0.7):
            S.append((tuple(v if q == i else 0.5 for q in range(d)), 1))
    S += [(tuple([0.05] * d), 0), (tuple([0.95] * d), 0)]
    target = 3 + 2 * j + (1 if end == 2 else 0)
    return S, target


def one_run(case, m, seed):
    rng, d = random.Random(seed), case["d"]
    S = []
    for _ in range(m):
        x = tuple(rng.random() for _ in range(d))
        S.append((x, int(inside(x, case["box"]))))
    I = compress(S, d)
    box = rebuild([S[i - 1] for i in I], d)
    vol = lambda b: 0 if b is None else prod(hi - lo for lo, hi in b)
    return round(vol(case["box"]) - vol(box), 6)


def cases():
    out = []
    for c in CASES:
        k = 2 * c["d"]
        n = min_labels(k, c["eps"], c["delta"])
        top = min(c["budget"], int(n * (1 + MARGIN)))
        out.append({**{key: c[key] for key in ("d", "eps", "delta", "budget", "start")}, "k": k, "need": n,
                    "need_next": min_labels(k + 1, c["eps"], c["delta"]), "top": top,
                    "cert_at_top": round(certified(0, k, top, c["delta"]), 5),
                    "start_cert": round(certified(0, 4 * c["d"], c["start"], c["delta"]), 4)})
    return out


def check_schemes():
    rng = random.Random(7)
    bad = 0
    for d in (2, 3, 4):
        for scheme in itertools.product((0, 1), repeat=4 * d):
            if d == 4 and rng.random() > 0.02:
                continue
            if valid(scheme, d):
                for _ in range(20):
                    box = [sorted((rng.random(), rng.random())) for _ in range(d)]
                    S = [(x, int(inside(x, box))) for x in (tuple(rng.random() for _ in range(d)) for _ in range(60))]
                    I = compress(S, d, scheme)
                    b = rebuild([S[i - 1] for i in I], d)
                    bad += any(predict(b, x) != y for x, y in S)
            else:
                S, target = counterexample(scheme, d)
                I = compress(S, d, scheme)
                b = rebuild([S[i - 1] for i in I], d)
                bad += target in I or predict(b, S[target - 1][0]) == 1
    return bad


out = {"eight": eight(), "auditor": auditor(), "drop_largest_misspellings": drop_one(5, True),
       "drop_each": [drop_one(i) for i in range(6)], "cases": cases(),
       "one_run": [one_run(c, ca["need"], 300 + i) for i, (c, ca) in enumerate(zip(CASES, cases()))],
       "labels": {k: min_labels(k, 0.05, 0.05) for k in (4, 5, 6, 7, 8, 12)},
       "scheme_check_failures": check_schemes()}
text = json.dumps(out, indent=1) + "\n"
target = HERE / "lab.json"
if "--check" in sys.argv:
    same = target.read_text() == text
    print("lab.json matches" if same else "lab.json DIFFERS")
    sys.exit(0 if same else 1)
target.write_text(text)
print(json.dumps({k: v for k, v in out.items() if k != "cases"}))
for c in out["cases"]:
    print(c)
