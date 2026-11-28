import json
import math
from pathlib import Path


def cover():
    A = [(0.9, 0.8), (0.7, 0.9), (-0.8, -0.6), (-0.9, -0.9), (0.1, -0.2), (-0.2, 0.1)]
    B = [(0.8, 0.85), (-0.85, -0.75), (0.0, 0.0)]
    r = 0.5
    near = [min(range(len(B)), key=lambda j: math.dist(a, B[j])) for a in A]
    dist = [math.dist(a, B[j]) for a, j in zip(A, near)]
    assert max(dist) <= r
    return {"A": A, "B": B, "r": r, "near": near, "dist": dist}


def grid_axis(c, n):
    width = 2 * c / n
    return [-c + width / 2 + j * width for j in range(n)], width


def nearest(t, c, n):
    axis, width = grid_axis(c, n)
    return axis[min(n - 1, int((t + c) // width))]


def grid():
    c, d, r = math.sqrt(2), 2, 0.6
    n = math.ceil(c * math.sqrt(d) / r)
    axis, width = grid_axis(c, n)
    a = (0.68, 0.04)
    assert math.hypot(*a) <= c
    b = tuple(nearest(t, c, n) for t in a)
    err = [abs(p - q) for p, q in zip(a, b)]
    half = c / n
    assert all(e <= half for e in err)
    total = math.sqrt(d) * c / n
    assert math.dist(a, b) <= total <= r
    return {"c": c, "d": d, "r": r, "n": n, "axis": axis, "width": width, "a": a, "b": b,
            "err": err, "dist": math.dist(a, b), "half": half, "total": total}


def chain():
    m = 10
    c = math.sqrt(m)
    sigma = (1, 1, -1, 1, 1, -1, -1, 1, -1, -1)
    u = (sum(sigma[:5]) / math.sqrt(5), sum(sigma[5:]) / math.sqrt(5))
    a_star = tuple(c * t / math.hypot(*u) for t in u)
    levels = []
    for k in range(1, 4):
        n = math.ceil(c * math.sqrt(2) / (c * 2 ** -k))
        axis, _ = grid_axis(c, n)
        b = tuple(nearest(t, c, n) for t in a_star)
        levels.append({"k": k, "n": n, "axis": axis, "b": b, "radius": c * 2 ** -k, "limit": 3 * c * 2 ** -k})
    pts = [(0.0, 0.0)] + [L["b"] for L in levels]
    for k, L in enumerate(levels, 1):
        L["link"] = math.dist(pts[k], pts[k - 1])
        assert L["link"] <= L["limit"]
        assert math.dist(a_star, L["b"]) <= L["radius"]
    gap = math.dist(a_star, pts[-1])
    return {"c": c, "sigma": sigma, "a_star": a_star, "levels": levels, "gap": gap, "gap_limit": c / 8}


out = {"cover": cover(), "grid": grid(), "chain": chain()}
Path(__file__).with_name("figures.json").write_text(json.dumps(out, indent=1) + "\n")
print([round(t, 2) for t in out["cover"]["dist"]])
g = out["grid"]
print(g["n"], g["b"], [round(e, 3) for e in g["err"]], round(g["dist"], 3), round(g["half"], 3), round(g["total"], 3))
ch = out["chain"]
print([round(t, 3) for t in ch["a_star"]])
print([(L["n"] ** 2, [round(t, 3) for t in L["b"]], round(L["link"], 2), round(L["limit"], 2)) for L in ch["levels"]])
print(round(ch["gap"], 3), round(ch["gap_limit"], 3))
