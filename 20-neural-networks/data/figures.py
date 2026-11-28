import itertools
import json
import math
from pathlib import Path

EDGES = [(3, -1, 1.2), (-1, 3, 1.2), (-1, -1, 0.4)]
MESSAGES = [(0, 0), (0.3, -0.1), (-0.4, -0.4), (0.5, 0.5), (-0.8, 0), (-0.9, -0.9)]


def sign(a):
    return 1 if a > 0 else -1


def score(w, u):
    return w[0] * u[0] + w[1] * u[1] + w[2]


def clip(w):
    a, b, c = w
    pts = []
    for x in (-1, 1):
        if b:
            y = -(a * x + c) / b
            if -1 - 1e-9 <= y <= 1 + 1e-9:
                pts.append((x, y))
    for y in (-1, 1):
        if a:
            x = -(b * y + c) / a
            if -1 - 1e-9 <= x <= 1 + 1e-9:
                pts.append((x, y))
    uniq = []
    for p in pts:
        if all(math.dist(p, q) > 1e-9 for q in uniq):
            uniq.append((round(p[0], 4), round(p[1], 4)))
    return uniq[:2]


def corner(w1, w2):
    a1, b1, c1 = w1
    a2, b2, c2 = w2
    det = a1 * b2 - a2 * b1
    if abs(det) < 1e-12:
        return None
    return ((-c1 * b2 + c2 * b1) / det, (-a1 * c2 + a2 * c1) / det)


def polygon(lines):
    k = len(lines)
    return [corner(lines[i - 1], lines[i]) for i in range(k)]


def inside(lines, u):
    return all(score(w, u) > 0 for w in lines)


def hidden_features():
    rows = []
    for u in MESSAGES:
        o = [sign(score(w, u)) for w in EDGES]
        rows.append({"u": u, "features": o, "label": sign(sum(o) - 2)})
    return {
        "edges": [{"w": w, "seg": clip(w)} for w in EDGES],
        "triangle": [[round(c, 4) for c in p] for p in polygon([EDGES[2], EDGES[0], EDGES[1]])],
        "messages": rows,
    }


def pentagon():
    verts = [(0.7 * math.cos(math.radians(90 + 72 * i)), 0.7 * math.sin(math.radians(90 + 72 * i))) for i in range(5)]
    lines = []
    for i in range(5):
        (x1, y1), (x2, y2) = verts[i], verts[(i + 1) % 5]
        a, b = y1 - y2, x2 - x1
        c = -(a * x1 + b * y1)
        s = 1 if c > 0 else -1
        lines.append((a * s, b * s, c * s))
    grid = [(i / 100 - 1, j / 100 - 1) for i in range(201) for j in range(201)]
    wrong = sum(sign(sum(sign(score(w, u)) for w in lines) - 4) != (1 if inside(lines, u) else -1) for u in grid)
    return {
        "verts": [[round(v, 4) for v in p] for p in verts],
        "segs": [clip(w) for w in lines],
        "grid_mistakes": wrong,
    }


def star():
    t1 = EDGES
    t2 = [(-a, -b, c) for a, b, c in t1]
    c1 = polygon([t1[2], t1[0], t1[1]])
    c2 = polygon([t2[2], t2[0], t2[1]])
    pts = [p for p in c1 if not inside(t2, p)] + [p for p in c2 if not inside(t1, p)]
    for w1 in t1:
        for w2 in t2:
            p = corner(w1, w2)
            if p and all(score(w, p) >= -1e-9 for w in t1 + t2):
                pts.append(p)
    uniq = []
    for p in pts:
        if all(math.dist(p, q) > 1e-6 for q in uniq):
            uniq.append(p)
    uniq.sort(key=lambda p: math.atan2(p[1], p[0]))
    grid = [(i / 100 - 1, j / 100 - 1) for i in range(201) for j in range(201)]

    def depth_three(u):
        o1 = [sign(score(w, u)) for w in t1 + t2]
        o2 = [sign(sum(o1[:3]) - 2), sign(sum(o1[3:]) - 2)]
        return sign(sum(o2) + 1)

    truth = [1 if inside(t1, u) or inside(t2, u) else -1 for u in grid]
    return {
        "t1": [[round(v, 4) for v in p] for p in c1],
        "t2": [[round(v, 4) for v in p] for p in c2],
        "outline": [[round(v, 4) for v in p] for p in uniq],
        "segs": [clip(w) for w in t1 + t2],
        "grid_mistakes": sum(depth_three(u) != t for u, t in zip(grid, truth)),
        "area": round(sum(t == 1 for t in truth) / len(grid), 2),
    }


def boolean():
    n = 3
    cube = list(itertools.product([1, -1], repeat=n))
    plus = [(1, 1, -1), (1, -1, 1), (-1, -1, -1)]
    k = len(plus)

    def h(x):
        g = [sign(sum(a * b for a, b in zip(x, u)) - n + 1) for u in plus]
        return sign(sum(g) + k - 1), g

    probe = (1, -1, 1)
    table = {"".join("+" if v > 0 else "-" for v in x): h(x)[0] for x in cube}
    assert all(table["".join("+" if v > 0 else "-" for v in x)] == (1 if x in plus else -1) for x in cube)
    return {
        "n": n,
        "corners": ["".join("+" if v > 0 else "-" for v in x) for x in cube],
        "plus": ["".join("+" if v > 0 else "-" for v in x) for x in plus],
        "k": k,
        "detector_bias": -n + 1,
        "output_bias": k - 1,
        "probe": "".join("+" if v > 0 else "-" for v in probe),
        "probe_out": h(probe)[0],
        "probe_detectors": h(probe)[1],
    }


def growth():
    def vc_cap(N):
        m = 1
        while m <= N * math.log2(math.e * m):
            m += 1
        return m - 1

    E = 13
    ms = list(range(1, 141))
    return {
        "in_degrees": [3, 3, 3, 0, 4],
        "E": E,
        "cross": vc_cap(E),
        "ms": ms,
        "two": ms,
        "bound": [round(E * math.log2(math.e * m), 3) for m in ms],
    }


def sigma(a):
    return 1 / (1 + math.exp(-a))


def backprop():
    W0 = [[1.0, -1.0, 0.0], [0.5, 0.5, -0.5]]
    W1 = [2.0, -1.0, 0.5]
    o0, y = [0.5, -0.5, 1.0], 1.0
    a1 = [sum(w * o for w, o in zip(row, o0)) for row in W0]
    o1 = [sigma(a) for a in a1] + [1.0]
    a2 = sum(w * o for w, o in zip(W1, o1))
    o2 = sigma(a2)
    ds2 = o2 * (1 - o2)
    delta2 = o2 - y
    delta1 = [W1[i] * delta2 * ds2 for i in range(2)]
    g1 = [delta2 * ds2 * o for o in o1]
    g0 = [[delta1[i] * sigma(a1[i]) * (1 - sigma(a1[i])) * o for o in o0] for i in range(2)]
    r = lambda v, d=4: round(v, d)
    return {
        "W0": W0, "W1": W1, "o0": o0, "y": y,
        "a1": [r(a) for a in a1], "o1": [r(o) for o in o1[:2]],
        "a2": r(a2), "o2": r(o2), "loss": r((o2 - y) ** 2 / 2, 5),
        "ds2": r(ds2), "delta2": r(delta2), "delta1": [r(d) for d in delta1],
        "g1": [r(g) for g in g1], "g0": [[r(g) for g in row] for row in g0],
    }


def main():
    data = {
        "hidden": hidden_features(),
        "pentagon": pentagon(),
        "star": star(),
        "boolean": boolean(),
        "growth": growth(),
        "backprop": backprop(),
    }
    out = Path(__file__).resolve().parent / "figures.json"
    out.write_text(json.dumps(data, indent=1) + "\n")
    print(json.dumps({k: v for k, v in data.items() if k != "growth"}, indent=None))
    print("cross", data["growth"]["cross"])


if __name__ == "__main__":
    main()
