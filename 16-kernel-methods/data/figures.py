import json
import math
from pathlib import Path


def dot(a, b):
    return sum(i * j for i, j in zip(a, b))


def lift():
    xs = list(range(-10, 11))
    w, b = (0, 1), 5
    pts = [{"x": x, "h": x * x, "y": 1 if abs(x) > 2 else -1} for x in xs]
    scores = [dot(w, (p["x"], p["h"])) - b for p in pts]
    assert all((s > 0) == (p["y"] > 0) for s, p in zip(scores, pts))
    return {"points": pts, "b": b, "gap": min(abs(s) for s in scores),
            "positives": sum(p["y"] > 0 for p in pts)}


def representer():
    psi1, psi2 = (1, 0, 2), (0, 1, 1)
    u = (psi1[1] * psi2[2] - psi1[2] * psi2[1], psi1[2] * psi2[0] - psi1[0] * psi2[2],
         psi1[0] * psi2[1] - psi1[1] * psi2[0])
    w_star = tuple(2 * a - b + c for a, b, c in zip(psi1, psi2, u))
    w = tuple(a - c for a, c in zip(w_star, u))
    n1 = math.sqrt(dot(psi1, psi1))
    e1 = [v / n1 for v in psi1]
    r = [b - dot(psi2, e1) * a for a, b in zip(e1, psi2)]
    nr = math.sqrt(dot(r, r))
    e2 = [v / nr for v in r]
    nu = math.sqrt(dot(u, u))
    e3 = [v / nu for v in u]
    coords = lambda v: [round(dot(v, e), 4) for e in (e1, e2, e3)]
    return {"u": u, "w_star": w_star, "w": w,
            "scores_star": [dot(w_star, p) for p in (psi1, psi2)],
            "scores": [dot(w, p) for p in (psi1, psi2)],
            "norms": [dot(w_star, w_star), dot(w, w), dot(u, u)],
            "c": {"psi1": coords(psi1), "psi2": coords(psi2), "w": coords(w),
                  "w_star": coords(w_star), "u": coords(u)}}


def kernel_trick():
    psis, alpha, new = [(1, 0, 2), (0, 1, 1)], [2, -1], (1, 1, 1)
    w = [sum(a * p[c] for a, p in zip(alpha, psis)) for c in range(3)]
    ks = [dot(p, new) for p in psis]
    n, k = 50_000, 3
    dim = math.comb(n + k, k)
    return {"w": w, "new": new, "alpha": alpha, "k": ks,
            "long": dot(w, new), "short": sum(a * v for a, v in zip(alpha, ks)),
            "dim": f"{dim:.1e}", "tb": round(8 * dim / 1e12)}


def prior():
    lines = [("winner", "claim", "lunch"), ("winner", "claim", "report"), ("winner", "verify", "lunch")]
    labels = [1, 1, -1]
    sets = [set(x) for x in lines]
    gauss = lambda a, b: math.exp(-len(a ^ b) / 2)
    pair = [int({"winner", "claim"} <= s) for s in sets]
    x = "free"
    subs = {x[i:j] for i in range(len(x)) for j in range(i + 1, len(x) + 1)}
    rows = ["e", "f", "r", "fe", "ee", "fre", "pri", "free"]
    return {"lines": [list(x) for x in lines], "labels": labels,
            "k_ab": round(gauss(sets[0], sets[1]), 2), "k_ac": round(gauss(sets[0], sets[2]), 2),
            "diff_ab": len(sets[0] ^ sets[1]), "diff_ac": len(sets[0] ^ sets[2]),
            "pair": pair, "string": x,
            "rows": [[v, int(v in subs)] for v in rows], "count": len(subs)}


def gram():
    pts, a = [1, 2], [1, -1]
    out = {}
    for name, K in (("product", lambda p, q: p * q), ("max", max)):
        G = [[K(p, q) for q in pts] for p in pts]
        terms = [[a[i] * a[j] * G[i][j] for j in range(2)] for i in range(2)]
        out[name] = {"G": G, "terms": terms, "q": sum(map(sum, terms))}
    return out


out = {"lift": lift(), "representer": representer(), "kernel_trick": kernel_trick(),
       "prior": prior(), "gram": gram()}
Path(__file__).with_name("figures.json").write_text(json.dumps(out, indent=1) + "\n")
print(json.dumps(out))
