import json
import random
from itertools import product
from math import log
from pathlib import Path


def two_choices():
    C, f0, f1 = [0.3, 0.7], (1, 2), (2, 3)
    cuts = [0.0, 0.5, 1.0]
    rules = [t for t in product(cuts, repeat=2) if t[0] <= t[1]]
    out = []
    for B in product([0, 1], repeat=2):
        mix = tuple(f0[i] if B[i] else f1[i] for i in range(2))
        t = next(t for t in sorted(rules, key=lambda t: (-t[0], t[1]))
                 if tuple(1 + sum(x > tj for tj in t) for x in C) == mix)
        out.append({"B": B, "mix": mix, "cuts": t})
    return out


def split():
    H = [(1, 2, 1, 3), (1, 1, 1, 2), (2, 1, 1, 2), (3, 1, 1, 2)]
    traces = sorted({h[1:] for h in H}, key=lambda g: sum(h[1:] == g for h in H))
    rows = []
    for g in traces:
        done = sorted(h[0] for h in H if h[1:] == g)
        t = len(done)
        rows.append({"trace": g, "completions": done, "t": t, "pairs": t * (t - 1) // 2})
    return {"rows": rows, "size": len(H), "traces": len(traces),
            "pairs": sum(r["pairs"] for r in rows)}


def bounds():
    k, n, eps, delta = 300, 30, 0.05, 0.05
    d = k * n
    low = (k - 1) * (n - 1)
    return {
        "agnostic": [round((low + log(1 / delta)) / eps ** 2),
                     round((d * log(k) + log(1 / delta)) / eps ** 2)],
        "realizable": [round((low + log(1 / delta)) / eps),
                       round((d * log(k * d / eps) + log(1 / delta)) / eps)],
    }


def ova():
    n, k = 6, 4
    H_bin = [tuple(int(x > t) for x in range(n)) for t in range(-1, n)]

    def T(hs):
        return tuple(1 + max(range(k), key=lambda i: (hs[i][x], -i)) for x in range(n))

    rules = {T(hs) for hs in product(H_bin, repeat=k)}
    return {"labellings": len(H_bin), "choices": len(H_bin) ** k, "rules": len(rules),
            "ndim": 4, "bound": round(3 * k * log(k), 1)}


def difference():
    p0, p1 = (1, 2), (2.5, 1)
    rho = (p0[0] - p1[0], p0[1] - p1[1])
    ws = [(0, 1), (1, 0)]
    dot = lambda a, b: a[0] * b[0] + a[1] * b[1]
    return {"psi0": p0, "psi1": p1, "rho": rho,
            "cases": [{"w": w, "s0": dot(w, p0), "s1": dot(w, p1), "r": dot(w, rho)} for w in ws]}


def senders():
    rng, n, m = random.Random(0), 1000, 60
    p = [0.9] + [0.1 / (n - 1)] * (n - 1)
    draws = rng.choices(range(n), weights=p, k=m)
    first = {}
    for i, x in enumerate(draws):
        first.setdefault(x, i + 1)
    risk = {}
    for cut in (20, 40, 60):
        seen = {x for x in draws[:cut]}
        risk[cut] = round(sum(p[x] for x in range(n) if x not in seen), 4)
    return {"first_seen": sorted([x, i] for x, i in first.items()), "risk": risk, "distinct": len(first)}


data = {"two_choices": two_choices(), "split": split(), "bounds": bounds(), "ova": ova(),
        "difference": difference(), "senders": senders()}
Path(__file__).with_name("figures.json").write_text(json.dumps(data, indent=1) + "\n")
print(json.dumps(data))
