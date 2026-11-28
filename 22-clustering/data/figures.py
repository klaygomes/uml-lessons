import json
from collections import Counter
from itertools import combinations
from math import log2
from pathlib import Path

P = [(x, 0) for x in range(6)] + [(x, 2) for x in range(6)]


def sq(p, q):
    return sum((a - b) ** 2 for a, b in zip(p, q))


def kcost(clusters):
    total = 0.0
    for C in clusters:
        mu = [sum(v) / len(C) for v in zip(*C)]
        total += sum(sq(p, mu) for p in C)
    return total


def two_answers():
    rows = [P[:6], P[6:]]
    halves = [[p for p in P if p[0] < 3], [p for p in P if p[0] >= 3]]
    return {"points": P, "row_gap": 1, "col_gap": 2,
            "far": sq(P[0], P[5]) ** 0.5,
            "rows_cost": kcost(rows), "halves_cost": kcost(halves)}


def linkage(xs, how):
    clusters = [[i] for i in range(len(xs))]
    merges = []
    agg = {"single": min, "max": max,
           "average": lambda v: sum(v) / len(v)}[how]
    while len(clusters) > 1:
        best = None
        for i, j in combinations(range(len(clusters)), 2):
            v = agg([abs(xs[a] - xs[b])
                     for a in clusters[i] for b in clusters[j]])
            if best is None or v < best[0]:
                best = (v, i, j)
        v, i, j = best
        merges.append([v, clusters[i][:], clusters[j][:]])
        clusters[i] = sorted(clusters[i] + clusters[j])
        clusters.pop(j)
    return merges


def dendrogram():
    xs = [0, 6, 8, 11, 13]
    return {"xs": xs, "names": list("abcde"),
            **{h: linkage(xs, h) for h in ("single", "average", "max")}}


def kmeans(mu):
    lab, log = None, []
    while True:
        new = [min(range(len(mu)), key=lambda j: sq(p, mu[j])) for p in P]
        log.append(sum(sq(p, mu[j]) for p, j in zip(P, new)))
        if new == lab:
            return log
        lab = new
        C = [[p for p, j in zip(P, lab) if j == i] for i in range(len(mu))]
        mu = [tuple(sum(v) / len(c) for v in zip(*c)) for c in C]
        log.append(sum(sq(p, mu[j]) for p, j in zip(P, lab)))


def zigzag():
    return {"good": kmeans([(0, 0), (1, 0)]),
            "stuck": kmeans([(0, 0), (0, 2)]),
            "best": two_answers()["halves_cost"]}


EDGES = [(0, 1, 1), (0, 2, 1), (1, 2, 1), (3, 4, 1), (3, 5, 1), (4, 5, 1),
         (2, 3, 0.2), (5, 6, 0.15)]


def graph_cut():
    W = [[0.0] * 7 for _ in range(7)]
    for r, s, w in EDGES:
        W[r][s] = W[s][r] = w

    def leaving(C):
        return sum(W[r][s] for r in C for s in range(7) if s not in C)

    splits = []
    for mask in range(1, 2 ** 7 - 1):
        A = {v for v in range(7) if mask >> v & 1}
        if 0 not in A:
            continue
        B = set(range(7)) - A
        splits.append((leaving(A) + leaving(B), sorted(A), sorted(B)))
    best = min(splits)
    return {"edges": EDGES, "n_splits": len(splits),
            "straggler": round(leaving({6}) * 2, 3),
            "bridge": round(leaving({0, 1, 2}) * 2, 3),
            "mincut": [round(best[0], 3), best[1], best[2]]}


def bottleneck(beta=2):
    docs = [["news", "unsubscribe"], ["news", "unsubscribe", "link"],
            ["invoice", "pay"], ["invoice", "pay", "due"]]

    def mi(joint):
        pa, pb = Counter(), Counter()
        for (a, b), p in joint.items():
            pa[a] += p
            pb[b] += p
        return sum(p * log2(p / (pa[a] * pb[b]))
                   for (a, b), p in joint.items())

    rows = []
    for C in ("0000", "0011", "0101", "0123"):
        xc, cy = Counter(), Counter()
        for x, words in enumerate(docs):
            xc[x, C[x]] += 1 / 4
            for w in words:
                cy[C[x], w] += 1 / 4 / len(words)
        i_xc, i_cy = abs(round(mi(xc), 3)), abs(round(mi(cy), 3))
        rows.append([C, i_xc, i_cy, round(i_xc - beta * i_cy, 3)])
    return {"beta": beta, "rows": rows}


def impossibility(frac=0.5):
    def F(d):
        r, C = frac * max(d.values()), [{x} for x in "abc"]
        while True:
            D = {(i, j): min(d["".join(sorted(x + y))]
                             for x in C[i] for y in C[j])
                 for i, j in combinations(range(len(C)), 2)}
            if not D or min(D.values()) > r:
                return sorted("".join(sorted(c)) for c in C)
            i, j = min(D, key=D.get)
            C[i] |= C.pop(j)

    d1 = {"ab": 2.0, "bc": 2.0, "ac": 2.0}
    d2 = {"ab": 1.0, "bc": 1.6, "ac": 2.6}
    alpha = max(d1[p] / d2[p] for p in d1)
    d3 = {p: round(alpha * d2[p], 3) for p in d2}
    return {"d1": d1, "d2": d2, "d3": d3, "alpha": alpha,
            "F1": F(d1), "F2": F(d2), "F3": F(d3),
            "apart": all(d3[p] >= d1[p] for p in d1)}


data = {"two_answers": two_answers(), "dendrogram": dendrogram(),
        "zigzag": zigzag(), "graph_cut": graph_cut(),
        "bottleneck": bottleneck(), "impossibility": impossibility()}
Path(__file__).with_name("figures.json").write_text(
    json.dumps(data, indent=1) + "\n")
t = data["two_answers"]
print(t["far"], t["rows_cost"], t["halves_cost"])
for h in ("single", "average", "max"):
    print(h, [m[0] for m in data["dendrogram"][h]])
print(data["zigzag"])
print(data["graph_cut"])
for row in data["bottleneck"]["rows"]:
    print(*row)
print(data["impossibility"])
