import json
from itertools import product
from math import exp, log10, sqrt
from pathlib import Path


def dot(a, b):
    return sum(p * q for p, q in zip(a, b))


def filter_blind():
    y = [1, 1, 1, 1, -1, -1, -1, -1]
    link = [1, -1, 1, -1, 1, -1, 1, -1]
    old = [0, 1, 0, 1, -1, 0, -1, 0]
    cells = {}
    for yi, li, oi in zip(y, link, old):
        c = cells.setdefault(f"{li},{yi}", {"n": 0, "old": oi})
        c["n"] += 1
        assert c["old"] == oi
        assert li + 2 * oi == yi
    junk_share = {str(l): sum(1 for yi, li in zip(y, link) if li == l and yi == 1) / link.count(l) for l in (-1, 1)}
    return {"cells": cells, "junk_share": junk_share}


def omp():
    x1 = [1, 1, 0, 0, -1, 0]
    x2 = [2, 0, 1, -1, 0, -2]
    n2 = sqrt(dot(x2, x2))
    along = dot(x1, x2) / n2
    proj = [dot(x1, x2) / dot(x2, x2) * p for p in x2]
    u = [a - b for a, b in zip(x1, proj)]
    assert abs(dot(u, x2)) < 1e-12
    return {
        "x2_len": n2, "x1_along": along, "x1_perp": sqrt(dot(u, u)),
        "proj_coef": dot(x1, x2) / dot(x2, x2), "x1_sq": dot(x1, x1),
        "proj_sq": dot(proj, proj), "u_sq": dot(u, u),
    }


def soft_threshold():
    lam = 0.25
    soft = lambda x: ((x > 0) - (x < 0)) * max(abs(x) - lam, 0.0) + 0.0
    pts = [[x, soft(x)] for x in (-0.9, -0.2, 0.1, 0.25, 0.6)]
    f = lambda w, x: 0.5 * w * w - x * w + lam * abs(w)
    mins = {str(x): [soft(x), f(soft(x), x)] for x in (0.1, 0.6)}
    return {"lam": lam, "pts": pts, "mins": mins}


def scales():
    def ridge(scale1, scale2, lam):
        pts = [((y + 0.5 * a) / scale1, 1e-4 * y / scale2, y) for y, a in product([-1, 1], [-1, 1])]
        E = lambda fn: sum(fn(*p) for p in pts) / len(pts)
        c11, c12, c22 = E(lambda u, v, y: u * u), E(lambda u, v, y: u * v), E(lambda u, v, y: v * v)
        b1, b2 = E(lambda u, v, y: u * y), E(lambda u, v, y: v * y)
        a, d = c11 + 2 * lam, c22 + 2 * lam
        w1 = (d * b1 - c12 * b2) / (a * d - c12 * c12)
        w2 = (a * b2 - c12 * b1) / (a * d - c12 * c12)
        risk = E(lambda u, v, y: (w1 * u + w2 * v - y) ** 2 / 2)
        return {"w": [w1, w2], "risk": risk}
    return {"raw": ridge(1, 1, 1e-3), "norm": ridge(1.5, 1e-4, 1e-3),
            "perfect_raw": [0, 1e4], "perfect_norm": [0, 1]}


def transforms():
    f = [120, 450, 800, 2300, 5100, 900_000]
    m = len(f)
    mean = sum(f) / m
    nu = sum((fi - mean) ** 2 for fi in f) / m
    lo, hi = min(f), max(f)
    sign = lambda t: 1 if t > 0 else -1
    rows = {
        "center": [(fi - mean) / 1000 for fi in f],
        "unit": [(fi - lo) / (hi - lo) for fi in f],
        "standard": [(fi - mean) / sqrt(nu) for fi in f],
        "clip": [sign(fi) * min(5000, abs(fi)) for fi in f],
        "sigmoid": [1 / (1 + exp(-fi / 1000)) for fi in f],
        "log": [log10(1 + fi) for fi in f],
    }
    return {"lengths": f, "rows": rows}


def autoencoder():
    xs = [(2.1, 4), (2.4, 5), (2.0, 6), (3.6, 0), (3.9, 1), (3.5, 0)]
    mus = [(2.2, 5.0), (3.7, 0.3)]
    d2 = lambda a, b: sum((p - q) ** 2 for p, q in zip(a, b))
    codes = [min(range(2), key=lambda i: d2(x, mus[i])) for x in xs]
    err = sum(d2(x, mus[c]) for x, c in zip(xs, codes))
    return {"xs": xs, "mus": mus, "codes": codes, "error": err}


out = {
    "filter_blind": filter_blind(), "omp": omp(), "soft_threshold": soft_threshold(),
    "scales": scales(), "transforms": transforms(), "autoencoder": autoencoder(),
}
Path(__file__).with_name("figures.json").write_text(json.dumps(out, indent=1) + "\n")
print(json.dumps({k: out[k] for k in ("omp", "scales", "autoencoder")}, indent=1))
print({k: [round(v, 2) for v in r] for k, r in out["transforms"]["rows"].items()})
