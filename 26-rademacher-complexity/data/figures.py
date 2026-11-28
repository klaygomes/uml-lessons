import json
from fractions import Fraction
from itertools import product
from math import e, log, sqrt
from pathlib import Path

A = {"h1": (0, 0, 1, 0, 0, 0), "h2": (0, 1, 1, 0, 1, 0), "h3": (1, 0, 0, 1, 0, 0)}


def split():
    sigma = (1, -1, 1, 1, -1, -1)
    m = len(sigma)
    gaps = {}
    for name, a in A.items():
        first = [ai for ai, s in zip(a, sigma) if s == 1]
        second = [ai for ai, s in zip(a, sigma) if s == -1]
        gap = Fraction(sum(first), len(first)) - Fraction(sum(second), len(second))
        assert gap == Fraction(2, m) * sum(s * ai for s, ai in zip(sigma, a))
        gaps[name] = str(gap)
    return {"sigma": sigma, "loss": A, "gaps": gaps}


def fit_noise():
    sigma = (1, 1, 1, 1, -1, -1)
    m = len(sigma)
    scores = {n: str(Fraction(sum(s * ai for s, ai in zip(sigma, a)), m)) for n, a in A.items()}
    every = tuple(int(s == 1) for s in sigma)
    best_every = max(sum(s * ai for s, ai in zip(sigma, v)) for v in product((0, 1), repeat=m))
    assert best_every == sum(s * ai for s, ai in zip(sigma, every))
    return {"sigma": sigma, "scores": scores, "every": every, "every_score": str(Fraction(best_every, m))}


def bounded_differences():
    V, m = (0, 1, 2), 3
    f = lambda x: len(set(x))

    def g(prefix):
        rest = list(product(V, repeat=m - len(prefix)))
        return Fraction(sum(f(prefix + r) for r in rest), len(rest))

    path = (0, 1, 1)
    steps = []
    for k in range(1, m + 1):
        p = path[: k - 1]
        options = sorted({g(p + (v,)) for v in V})
        mean = sum(g(p + (v,)) for v in V) / len(V)
        assert mean == g(p)
        steps.append({"from": str(g(p)), "options": [str(o) for o in options], "to": str(g(path[:k])),
                      "width": str(max(options) - min(options))})
    return {"path": path, "start": str(g(())), "steps": steps, "c": 1}


def balls():
    u = (0.8, 0.5)
    l2 = sqrt(u[0] ** 2 + u[1] ** 2)
    linf = max(abs(x) for x in u)
    w2 = (u[0] / l2, u[1] / l2)
    return {"u": u, "l2": round(l2, 4), "linf": linf, "w2": [round(x, 4) for x in w2], "w1": [1, 0]}


def certificate():
    m, delta, d = 50_000, 0.05, 50_000
    ramp, B = 0.03, 4
    complexity = 2 * B * 1 * sqrt(2 * log(2 * d) / m)
    confidence = sqrt(2 * log(16 / delta) / m)
    top = 4 + 2 * sqrt(d * log(2 * e * m / d))
    vc = top / (delta * sqrt(2 * m))
    return {"norm": "l1", "B": B, "m": m, "ramp": ramp, "complexity": round(complexity, 4),
            "confidence": round(confidence, 4), "total": round(ramp + complexity + confidence, 4),
            "target": 0.15, "vc": round(vc, 1)}


out = {"split": split(), "fit_noise": fit_noise(), "bounded_differences": bounded_differences(),
       "balls": balls(), "certificate": certificate()}
Path(__file__).with_name("figures.json").write_text(json.dumps(out, indent=2) + "\n")
print(json.dumps(out))
