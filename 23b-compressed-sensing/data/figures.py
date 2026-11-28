import json
import math
import random
from itertools import combinations
from pathlib import Path

PHI = (1 + 5 ** 0.5) / 2
RAW = [(0, 1, PHI), (0, -1, PHI), (1, PHI, 0), (-1, PHI, 0), (PHI, 0, 1), (PHI, 0, -1)]
COLS = [[t / (1 + PHI ** 2) ** 0.5 for t in c] for c in RAW]
WORDS = ["free", "prize", "winner", "urgent", "claim", "wire"]


def dot(a, b):
    return sum(p * q for p, q in zip(a, b))


def smear():
    x = [0, 0, 0, 2.5, 0, 0]
    y = [sum(COLS[j][r] * x[j] for j in range(6)) for r in range(3)]
    back = [sum(COLS[j][r] * y[r] for r in range(3)) / 2 for j in range(6)]
    again = [sum(COLS[j][r] * back[j] for j in range(6)) for r in range(3)]
    return {
        "words": WORDS,
        "x": x,
        "y": [round(t, 3) for t in y],
        "back": [round(t, 3) for t in back],
        "consistent": max(abs(a - b) for a, b in zip(again, y)) < 1e-9,
    }


def sparse(seed=23, d=50000, s=60, n=8, shown=3):
    rng = random.Random(seed)
    positions = sorted(rng.sample(range(d), s))
    counts = [rng.randint(1, 5) for _ in positions]
    cols = [[rng.gauss(0, (1 / n) ** 0.5) for _ in range(n)] for _ in positions]
    y = [sum(c * col[r] for c, col in zip(counts, cols)) for r in range(n)]
    return {
        "d": d,
        "s": s,
        "n": n,
        "positions": positions,
        "counts": counts,
        "shown": [
            {"index": positions[k], "count": counts[k], "column": [round(t, 3) for t in cols[k]]}
            for k in range(shown)
        ],
        "y": [round(t, 3) for t in y],
    }


def rip():
    worst = max(abs(dot(a, b)) for a, b in combinations(COLS, 2))
    return {
        "cols": [[round(t, 4) for t in c] for c in COLS],
        "words": WORDS,
        "constant": round(worst, 3),
        "threshold": round(1 / (1 + 2 ** 0.5), 3),
        "stretch": [round(1 - worst, 3), round(1 + worst, 3)],
    }


def net(eps=0.25):
    pts = []
    for k in range(100000):
        t = 2 * math.pi * k / 100000
        p = (math.cos(t), math.sin(t))
        if all(math.dist(p, q) > eps for q in pts):
            pts.append(p)
    far = max(
        min(math.dist((math.cos(t), math.sin(t)), q) for q in pts)
        for t in [2 * math.pi * k / 997 for k in range(997)]
    )
    gaps = min(math.dist(p, q) for p, q in combinations(pts, 2))
    angles = sorted(math.atan2(q[1], q[0]) % (2 * math.pi) for q in pts)
    arcs = [((angles[(i + 1) % len(angles)] - angles[i]) % (2 * math.pi), angles[i]) for i in range(len(angles))]
    width, start = max(arcs)
    a = start + width / 2
    probe = (math.cos(a), math.sin(a))
    near = min(pts, key=lambda q: math.dist(probe, q))
    return {
        "eps": eps,
        "points": [[round(p[0], 4), round(p[1], 4)] for p in pts],
        "count": len(pts),
        "bound": round((1 + 2 / eps) ** 2),
        "covers": far <= eps,
        "min_gap": round(gaps, 4),
        "probe": [round(probe[0], 4), round(probe[1], 4)],
        "nearest": [round(near[0], 4), round(near[1], 4)],
        "probe_dist": round(math.dist(probe, near), 2),
    }


if __name__ == "__main__":
    out = {"smear": smear(), "sparse": sparse(), "rip": rip(), "net": net()}
    Path(__file__).with_name("figures.json").write_text(json.dumps(out, indent=1) + "\n")
    print(out["smear"]["y"], out["smear"]["back"], out["smear"]["consistent"])
    print(out["sparse"]["shown"], out["sparse"]["y"])
    print(out["rip"]["constant"], out["rip"]["threshold"], out["rip"]["stretch"])
    n = out["net"]
    print(n["count"], n["bound"], n["covers"], n["min_gap"], n["probe_dist"])
