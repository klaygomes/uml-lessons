import itertools
import json
import math
import random
from pathlib import Path

LABELLED = [("A", (0.9, 0.8), 1), ("B", (0.85, 0.4), 1), ("C", (0.7, 0.9), 1),
            ("D", (0.2, 0.2), 0), ("E", (0.3, 0.7), 0), ("F", (0.1, 0.5), 0),
            ("G", (0.65, 0.65), 0), ("H", (0.4, 0.1), 0)]
QUERIES = [("q1", (0.9, 0.55)), ("q2", (0.15, 0.3)), ("q3", (0.7, 0.7)),
           ("q4", (0.5, 0.3)), ("q5", (0.75, 0.2)), ("q6", (0.45, 0.85))]
SQUARE = [(0.0, 0.0), (1.0, 0.0), (1.0, 1.0), (0.0, 1.0)]


def clip(poly, a, b, c):
    inside = lambda p: a * p[0] + b * p[1] <= c + 1e-12
    out = []
    for i, p in enumerate(poly):
        q = poly[(i + 1) % len(poly)]
        if inside(p):
            out.append(p)
        if inside(p) != inside(q):
            t = (c - a * p[0] - b * p[1]) / (a * (q[0] - p[0]) + b * (q[1] - p[1]))
            out.append((p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])))
    return out


def cell(i):
    poly = SQUARE
    _, p, _ = LABELLED[i]
    for j, (_, q, _) in enumerate(LABELLED):
        if j == i:
            continue
        a, b = q[0] - p[0], q[1] - p[1]
        c = (q[0] ** 2 + q[1] ** 2 - p[0] ** 2 - p[1] ** 2) / 2
        poly = clip(poly, a, b, c)
    return [[round(x, 4), round(y, 4)] for x, y in poly]


def voronoi():
    queries = []
    for name, x in QUERIES:
        ranked = sorted(LABELLED, key=lambda z: (math.dist(z[1], x), LABELLED.index(z)))
        near = ranked[:3]
        queries.append({
            "name": name, "x": list(x),
            "near": [[z[0], round(math.dist(z[1], x), 3)] for z in near],
            "nn1": near[0][2], "nn3": int(sum(z[2] for z in near) > 1.5),
        })
    return {
        "points": [{"name": n, "x": list(p), "y": y, "cell": cell(i)} for i, (n, p, y) in enumerate(LABELLED)],
        "queries": queries,
    }


def boxes():
    T, q3, G = 5, (0.7, 0.7), (0.65, 0.65)
    box = lambda x: tuple(max(1, math.ceil(t * T)) for t in x)
    off_edge = lambda x: all(abs(t * T - round(t * T)) > 0.1 for t in x)
    for seed in range(1000):
        rng = random.Random(seed)
        pts = [G] + [(round(rng.random(), 2), round(rng.random(), 2)) for _ in range(11)]
        if not all(off_edge(p) for p in pts):
            continue
        if min(pts, key=lambda p: math.dist(p, q3)) != G:
            continue
        hit = {box(p) for p in pts}
        empty = [(i, j) for i in range(1, T + 1) for j in range(1, T + 1) if (i, j) not in hit]
        centre = lambda b: ((b[0] - 0.5) / T, (b[1] - 0.5) / T)
        far = max(empty, key=lambda b: (min(math.dist(centre(b), p) for p in pts), b))
        fresh = centre(far)
        fresh_nn = min(pts, key=lambda p: math.dist(p, fresh))
        if math.dist(fresh, fresh_nn) < 0.25:
            continue
        return {
            "T": T, "seed": seed, "points": [list(p) for p in pts],
            "hit": sorted(list(b) for b in hit), "empty": sorted(list(b) for b in empty),
            "q3": list(q3), "q3_nn": list(G), "q3_dist": round(math.dist(q3, G), 3),
            "q3_box": list(box(q3)),
            "fresh": [round(t, 2) for t in fresh], "fresh_box": list(far),
            "fresh_nn": list(fresh_nn), "fresh_dist": round(math.dist(fresh, fresh_nn), 3),
            "box_diag": round(math.sqrt(2) / T, 3), "cube_diag": round(math.sqrt(2), 3),
        }
    raise SystemExit("no seed found")


def lipschitz():
    c = 2 * math.sqrt(2)
    eta = lambda t: min(1.0, max(0.0, 4 * t - 1.5))
    t0, t1 = 0.5, 0.6
    s0, s1 = t0 * math.sqrt(2), t1 * math.sqrt(2)
    return {
        "c": round(c, 3), "band": [0.75, 1.25],
        "x": [t0, t0], "x_prime": [t1, t1],
        "s": [round(s0, 4), round(s1, 4)],
        "eta": [eta(t0), round(eta(t1), 4)],
        "dist": round(s1 - s0, 3), "gap": round(eta(t1) - eta(t0), 2),
        "ramp_s": [round(0.375 * math.sqrt(2), 4), round(0.625 * math.sqrt(2), 4)],
    }


def curse():
    c, eps = 2, 0.1
    rows = []
    for d in (1, 2, 3, 5, 10, 30):
        upper = (4 * c * math.sqrt(d) / eps) ** (d + 1)
        lower = (c + 1) ** d / 2
        rows.append({"d": d, "upper": float(f"{upper:.2g}"), "lower": float(f"{lower:.2g}"),
                     "log_upper": round(math.log10(upper), 3), "log_lower": round(math.log10(lower), 3)})
    grids = {d: len(list(itertools.product(range(c + 1), repeat=d))) for d in (1, 2, 3)}
    return {"c": c, "eps": eps, "rows": rows, "grid_sizes": grids, "spacing": 1 / c}


if __name__ == "__main__":
    out = {"voronoi": voronoi(), "lipschitz": lipschitz(), "boxes": boxes(), "curse": curse()}
    path = Path(__file__).with_name("figures.json")
    path.write_text(json.dumps(out, indent=1) + "\n")
    for q in out["voronoi"]["queries"]:
        print(q["name"], q["near"], q["nn1"], q["nn3"])
    b = out["boxes"]
    print("boxes seed", b["seed"], "q3", b["q3_dist"], "fresh", b["fresh"], b["fresh_box"], b["fresh_dist"], "empty", len(b["empty"]))
    print("lipschitz", out["lipschitz"])
    for r in out["curse"]["rows"]:
        print(r)
