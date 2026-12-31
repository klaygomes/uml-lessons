import json
import random
import sys
from collections import Counter
from pathlib import Path

KINDS = [(2, 8), (8, 2), (8, 8), (2, 2)]
KIND_NAMES = ["newsletters", "invoices", "scams", "personal"]
ACT1_SEEDS = range(30)
ACT2_SEEDS = range(30, 60)
ROWS = [(x, 0) for x in range(6)] + [(x, 2) for x in range(6)]


def draw(seed):
    R = random.Random(seed)
    pts, kinds = [], []
    for k, (cx, cy) in enumerate(KINDS):
        for _ in range(25):
            pts.append((R.gauss(cx, 1.2), R.gauss(cy, 1.2)))
            kinds.append(k)
    for _ in range(4):
        y = R.uniform(2, 8)
        pts.append((8 + R.gauss(0, 0.3), y))
        kinds.append(4)
    return [(round(x, 3), round(y, 3)) for x, y in pts], kinds


def sq(p, q):
    return (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2


def linkage(pts, how, k):
    n = len(pts)
    clusters = [[i] for i in range(n)]
    D = [[sq(pts[i], pts[j]) ** 0.5 for j in range(n)] for i in range(n)]
    while len(clusters) > k:
        best = None
        for i in range(len(clusters)):
            Di = D[i]
            for j in range(i + 1, len(clusters)):
                if best is None or Di[j] < best[0]:
                    best = (Di[j], i, j)
        _, i, j = best
        a, b = len(clusters[i]), len(clusters[j])
        for e in range(len(clusters)):
            if e in (i, j):
                continue
            if how == "single":
                v = min(D[i][e], D[j][e])
            elif how == "max":
                v = max(D[i][e], D[j][e])
            else:
                v = (a * D[i][e] + b * D[j][e]) / (a + b)
            D[i][e] = D[e][i] = v
        clusters[i] = clusters[i] + clusters[j]
        clusters.pop(j)
        D.pop(j)
        for row in D:
            row.pop(j)
    lab = [0] * n
    for c, members in enumerate(clusters):
        for m in members:
            lab[m] = c
    return lab


def mulberry32(seed):
    state = seed & 0xFFFFFFFF

    def nxt():
        nonlocal state
        state = (state + 0x6D2B79F5) & 0xFFFFFFFF
        t = state
        t = ((t ^ (t >> 15)) * (t | 1)) & 0xFFFFFFFF
        t ^= (t + (((t ^ (t >> 7)) * (t | 61)) & 0xFFFFFFFF)) & 0xFFFFFFFF
        return ((t ^ (t >> 14)) & 0xFFFFFFFF) / 4294967296

    return nxt


def starts(n, k, restarts, seed):
    rng = mulberry32(seed * 7919 + k)
    out = []
    for _ in range(restarts):
        chosen = []
        while len(chosen) < k:
            i = int(rng() * n)
            if i not in chosen:
                chosen.append(i)
        out.append(chosen)
    return out


def kmeans(pts, mu):
    k, lab, log = len(mu), None, []
    while True:
        new = [min(range(k), key=lambda j: sq(p, mu[j])) for p in pts]
        log.append(sum(sq(p, mu[j]) for p, j in zip(pts, new)))
        if new == lab:
            return lab, log
        lab = new
        for i in range(k):
            C = [p for p, j in zip(pts, lab) if j == i]
            if C:
                mu[i] = (sum(p[0] for p in C) / len(C), sum(p[1] for p in C) / len(C))
        g = sum(sq(p, mu[j]) for p, j in zip(pts, lab))
        log.append(g)
        if len(log) >= 4 and g >= log[-3]:
            return lab, log


def best_kmeans(pts, k, restarts, seed):
    best = None
    for s in starts(len(pts), k, restarts, seed):
        lab, log = kmeans(pts, [pts[i] for i in s])
        if best is None or log[-1] < best[1][-1]:
            best = (lab, log)
    return best


def purity(lab, kinds):
    groups = {}
    for l, k in zip(lab, kinds):
        if k < 4:
            groups.setdefault(l, []).append(k)
    return sum(Counter(g).most_common(1)[0][1] for g in groups.values()) / sum(len(g) for g in groups.values())


def sizes(lab):
    return sorted(Counter(lab).values())


def summary(name, ps):
    return f"{name}: mean {sum(ps) / len(ps):.3f}, min {min(ps):.2f}, above 0.95 on {sum(p > 0.95 for p in ps)} of {len(ps)}"


if __name__ == "__main__":
    batches = {s: draw(s) for s in list(ACT1_SEEDS) + list(ACT2_SEEDS)}
    data = {"kindNames": KIND_NAMES, "kindCentres": KINDS, "rows": ROWS,
            "act1": list(ACT1_SEEDS), "act2": list(ACT2_SEEDS),
            "batches": {str(s): {"pts": p, "kinds": k} for s, (p, k) in batches.items()}}
    for s in ACT2_SEEDS:
        lab, log = best_kmeans(batches[s][0], 4, 200, s + 1000)
        data["batches"][str(s)]["best"] = round(log[-1], 6)
    out = Path(__file__).resolve().parents[1] / "3-page" / "lab-data.js"
    out.write_text("window.LAB_DATA = " + json.dumps(data, separators=(",", ":")) + ";\n")
    check = {}
    for how in ("single", "average", "max"):
        ps = []
        for s in ACT1_SEEDS:
            pts, kinds = batches[s]
            lab = linkage(pts, how, 4)
            ps.append(purity(lab, kinds))
            check[f"{how}-{s}"] = sizes(lab)
        print(summary(how, ps))
    for r in (1, 10):
        ps = []
        for s in ACT1_SEEDS:
            pts, kinds = batches[s]
            lab, log = best_kmeans(pts, 4, r, s)
            ps.append(purity(lab, kinds))
            check[f"kmeans{r}-{s}"] = [sizes(lab), round(log[-1], 6)]
        print(summary(f"k-means best of {r}", ps))
    print("single seed 0:", check["single-0"], "seed 2:", check["single-2"])
    pts, kinds = batches[0]
    lab = linkage(pts, "single", 4)
    big = Counter(lab).most_common(1)[0][0]
    print("seed 0 biggest group by kind:", sorted(Counter(KIND_NAMES[k] if k < 4 else "odd" for l, k in zip(lab, kinds) if l == big).items()))
    Path(sys.argv[1] if len(sys.argv) > 1 else Path(__file__).with_name("lab_check.json")).write_text(json.dumps(check, separators=(",", ":")) + "\n")
