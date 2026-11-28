import json
import math
import random
from pathlib import Path

FOLDERS = ["work", "personal", "promotions", "junk"]
COST = [[0, .5, .5, 1], [.5, 0, .5, 1], [.2, .2, 0, .2], [.5, .5, .2, 0]]


def ova_trap():
    centers = [(-5, 5), (0, 5), (5, 5)]
    s = 1 / math.sqrt(2)
    W = [(-s, s), (0, 1), (s, s)]
    rng = random.Random(0)

    def draw():
        y = rng.choices([0, 1, 2], weights=[4, 2, 4])[0]
        a, r = rng.uniform(0, 2 * math.pi), math.sqrt(rng.random())
        return (centers[y][0] + r * math.cos(a), centers[y][1] + r * math.sin(a)), y

    S = [draw() for _ in range(10_000)]
    h = [lambda x: x[0] < -2.5, lambda x: False, lambda x: x[0] > 2.5]
    ova = lambda x: max(range(3), key=lambda i: (h[i](x), -i))
    mv = lambda x: max(range(3), key=lambda i: W[i][0] * x[0] + W[i][1] * x[1])
    err = lambda p: sum(p(x) != y for x, y in S) / len(S)
    return {
        "centers": centers,
        "shares": [40, 20, 40],
        "cuts": [-2.5, 2.5],
        "weights": W,
        "slope": math.sqrt(2) - 1,
        "ova_error": round(err(ova), 3),
        "mv_error": round(err(mv), 3),
    }


def multivector():
    k, n = 4, 3
    w = [2, 0, -1, 0, 3, 0, -1, 0, 2, -2, -1, 3]
    x = [1, 2, 0]
    psi = lambda y: [0] * (y * n) + x + [0] * ((k - 1 - y) * n)
    scores = [sum(a * b for a, b in zip(w, psi(y))) for y in range(k)]
    return {"k": k, "n": n, "w": w, "x": x, "y": 2, "psi": psi(1), "scores": scores}


def hinge_margin():
    k, n = 4, 5
    w = [int(i == y) for y in range(k) for i in range(n)]
    score = lambda x, y: sum(w[y * n + j] * x[j] for j in range(n))
    out = []
    for name, x, y in [("first", (2, 0, 0, 0, 1), 0), ("prize", (1, 0, 0, 2, 1), 0)]:
        sc = [score(x, yp) for yp in range(k)]
        terms = [COST[y][yp] + sc[yp] - sc[y] for yp in range(k)]
        out.append({"name": name, "x": list(x), "y": y, "scores": sc,
                    "costs": COST[y], "terms": terms, "hinge": max(terms)})
    return out


def trellis():
    lines = ["Hi Ana,", "The budget is attached.", "Numbers are final.", "Thanks,", "Ben"]
    feats = [lambda s: s.startswith(("Hi", "Dear")), lambda s: s.endswith(","),
             lambda s: len(s.split()) >= 3, lambda s: s.istitle() and len(s.split()) == 1]
    x = [[int(f(s)) for s in lines] for f in feats]
    w1 = [[2, -1, -1], [1, -1, 1], [-1, 2, -1], [-1, -1, 2]]
    w2 = [[-2, -1, -3], [2, 1, -1], [-3, 1, 1]]
    q, r = 3, len(lines)
    emit = lambda t, s: sum(w1[i][s] * x[i][t] for i in range(4))
    M = [[emit(0, s) for s in range(q)]]
    I = [[None] * q]
    for t in range(1, r):
        via = lambda s, p: M[-1][p] + emit(t, s) + w2[s][p]
        arg = [max(range(q), key=lambda p: via(s, p)) for s in range(q)]
        I.append(arg)
        M.append([via(s, arg[s]) for s in range(q)])
    y = [max(range(q), key=lambda s: M[-1][s])]
    for t in range(r - 1, 0, -1):
        y.insert(0, I[t][y[0]])
    return {"lines": lines, "tags": ["greeting", "body", "signature"],
            "M": [[M[t][s] for t in range(r)] for s in range(q)],
            "back": [[I[t][s] for t in range(r)] for s in range(q)],
            "path": y, "best": max(M[-1])}


def main():
    data = {"folders": FOLDERS, "cost": COST, "ova": ova_trap(), "multivector": multivector(),
            "hinge": hinge_margin(), "trellis": trellis()}
    out = Path(__file__).resolve().parent / "figures.json"
    out.write_text(json.dumps(data, indent=1) + "\n")
    print(json.dumps(data))


if __name__ == "__main__":
    main()
