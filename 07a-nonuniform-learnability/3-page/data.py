import itertools
import json
import random
from pathlib import Path

TRUTH = (((3, 1), (1, 0), (2, 1), (5, 0), (4, 1)), 0)
X = list(itertools.product((0, 1), repeat=6))
INDEX = {x: i for i, x in enumerate(X)}
EXPLORE_SEEDS = [7, 11, 3, 21, 16, 9, 28, 5]
EXPLORE_M = [30, 100, 300, 1000, 3000]
FIX_SEEDS = [7, 21, 11, 3, 28, 13, 36, 5]
FIX_M = list(range(50, 1001, 50))


def predict(h, x):
    tests, default = h
    for j, b in tests:
        if x[j - 1]:
            return b
    return default


def lists(n):
    for k in range(n + 1):
        for feats in itertools.permutations(range(1, n + 1), k):
            for labs in itertools.product((0, 1), repeat=k):
                for d in (0, 1):
                    yield (tuple(zip(feats, labs)), d)


def size(h):
    return max([1, len(h[0])] + [j for j, _ in h[0]])


def draw(m, seed):
    rng = random.Random(seed)
    S = []
    for _ in range(m):
        x = tuple(int(rng.random() < 0.5) for _ in range(6))
        y = predict(TRUTH, x)
        if rng.random() < 0.1:
            y = 1 - y
        S.append((x, y))
    return S


def show(h):
    tests = ", ".join(f"({j}, {b})" for j, b in h[0])
    return f"(({tests}); {h[1]})" if tests else f"((); {h[1]})"


truth_mask = sum(predict(TRUTH, x) << i for i, x in enumerate(X))
table = {}
for h in lists(6):
    mask = sum(predict(h, x) << i for i, x in enumerate(X))
    e = table.setdefault(mask, {"count": [0] * 7, "rep": {}})
    s = size(h)
    e["count"][s] += 1
    e["rep"].setdefault(s, h)
MASKS = [(mask, e, bin(mask ^ truth_mask).count("1"),
          [i for i in range(64) if mask >> i & 1]) for mask, e in table.items()]


def analyse(S, hist):
    c0, c1 = [0] * 64, [0] * 64
    for x, y in S:
        (c1 if y else c0)[INDEX[x]] += 1
    ones = sum(c1)
    d = [c0[i] - c1[i] for i in range(64)]
    wrong = [ones + sum(d[i] for i in bits) for _, _, _, bits in MASKS]
    if not hist:
        rows = []
        for n in range(1, 7):
            inside = [(v, k) for k, v in enumerate(wrong) if MASKS[k][1]["count"][n]]
            best = min(v for v, _ in inside)
            pick = min(k for v, k in inside if v == best)
            rows.append({"wrong": best, "ship": show(MASKS[pick][1]["rep"][n]), "own": n, "p": MASKS[pick][2]})
        return rows
    caps = []
    for n in range(1, 7):
        inside = [(v, k) for k, v in enumerate(wrong) if any(MASKS[k][1]["count"][1:n + 1])]
        best = min(v for v, _ in inside)
        tied = [k for v, k in inside if v == best]
        own = lambda k: min(s for s in range(1, n + 1) if MASKS[k][1]["count"][s])
        pick = min(tied, key=lambda k: (own(k), k))
        row = {"wrong": best, "ship": show(MASKS[pick][1]["rep"][own(pick)]),
               "own": own(pick), "p": MASKS[pick][2]}
        if hist:
            counts = {}
            for k in tied:
                counts[MASKS[k][2]] = counts.get(MASKS[k][2], 0) + sum(MASKS[k][1]["count"][1:n + 1])
            row["ties"] = sum(counts.values())
            row["hist"] = sorted(counts.items())
        caps.append(row)
    return caps


explore = []
for seed in EXPLORE_SEEDS:
    S = draw(max(EXPLORE_M), seed)
    explore.append({"seed": seed, "runs": {m: analyse(S[:m], True) for m in EXPLORE_M}})
fix = []
for seed in FIX_SEEDS:
    S = draw(max(FIX_M), seed)
    fix.append({"seed": seed, "runs": {m: analyse(S[:m], False) for m in FIX_M}})

out = Path(__file__).resolve().parent / "lab-data.js"
out.write_text("window.LAB_DATA = " + json.dumps({"explore": explore, "fix": fix}, separators=(",", ":")) + ";\n", encoding="utf-8")
print(out, out.stat().st_size)
