import json
import math
import random
from pathlib import Path

HERE = Path(__file__).resolve().parent
FOLDERS = ["work", "personal", "promotions", "junk"]
COST = [[0, .5, .5, 1], [.5, 0, .5, 1], [.2, .2, 0, .2], [.5, .5, .2, 0]]
LEVELS = [0, .2, .5, 1]
CENTERS = [(0, 4), (-4, 4), (8, 4), (4, 4)]
SHARES = [.25, .30, .30, .15]
SIGMA, SCALE, M_TRAIN, ETA, STEPS = 1.2, 1 / 8, 10_000, 1.0, 30_000
TARGET, DELTA, CUSHION, WITHIN, FRESH, TRIES = 0.06, 0.05, 0.005, 1.02, 5000, 3
WEEKS = [3, 5, 6, 7, 8, 9]
AUDIT = 200_000


def draw(rng):
    y = rng.choices(range(4), weights=SHARES)[0]
    cx, cy = CENTERS[y]
    return (SCALE * rng.gauss(cx, SIGMA), SCALE * rng.gauss(cy, SIGMA), 1.0), y


def dot(u, v):
    return sum(a * b for a, b in zip(u, v))


def multiclass_sgd(S, cost, rng):
    k, n = 4, 3
    w = [[0.0] * n for _ in range(k)]
    wbar = [[0.0] * n for _ in range(k)]
    for _ in range(STEPS):
        for y in range(k):
            for j in range(n):
                wbar[y][j] += w[y][j] / STEPS
        x, y = rng.choice(S)
        sc = [dot(w[yp], x) for yp in range(k)]
        yh = max(range(k), key=lambda yp: cost(yp, y) + sc[yp] - sc[y])
        if yh != y:
            for j in range(n):
                w[yh][j] -= ETA * x[j]
                w[y][j] += ETA * x[j]
    return wbar


def binary_sgd(S, i, rng):
    n = 3
    w, wbar = [0.0] * n, [0.0] * n
    for _ in range(STEPS):
        for j in range(n):
            wbar[j] += w[j] / STEPS
        x, y = rng.choice(S)
        s = 1 if y == i else -1
        if s * dot(w, x) < 1:
            for j in range(n):
                w[j] += ETA * s * x[j]
    return wbar


def predictor(W):
    return lambda x: max(range(4), key=lambda y: dot(W[y], x))


def train_week(week):
    rng = random.Random(1000 + week)
    S = [draw(rng) for _ in range(M_TRAIN)]
    ova = [binary_sgd(S, i, random.Random(2000 + 10 * week + i)) for i in range(4)]
    mc01 = multiclass_sgd(S, lambda yp, y: float(yp != y), random.Random(3000 + week))
    mccost = multiclass_sgd(S, lambda yp, y: COST[y][yp], random.Random(4000 + week))
    return S, [ova, mc01, mccost]


def level(c):
    return LEVELS.index(c)


def stats(h, S):
    costs = [COST[y][h(x)] for x, y in S]
    return sum(costs) / len(S), sum(c > 0 for c in costs) / len(S)


def pass_chance(probs, m):
    units, top = [0, 2, 5, 10], math.floor((TARGET - margin(m)) * m * 10 + 1e-9)
    if top < 0:
        return 0.0
    dp = [1.0] + [0.0] * top
    for _ in range(m):
        nd = [0.0] * (top + 1)
        for s, p in enumerate(dp):
            if p > 1e-15:
                for u, q in zip(units, probs):
                    if s + u <= top:
                        nd[s + u] += p * q
        dp = nd
    return sum(dp)


def measured(code, m, learner):
    shift = [4, 2, 0][learner]
    return sum(LEVELS[(B64.index(ch) >> shift) & 3] for ch in code[:m]) / m


def act1():
    rng, centers = random.Random(0), [(-5, 5), (0, 5), (5, 5)]
    ys = [rng.choices([0, 1, 2], weights=[4, 2, 4])[0] for _ in range(10_000)]
    return sum(2 / 3 for y in ys if y == 1) / len(ys)


def margin(m):
    return math.sqrt(math.log(2 / DELTA) / (2 * m))


def plan(c):
    m = math.ceil(math.log(2 / DELTA) / (2 * (TARGET - CUSHION - c) ** 2))
    while c + CUSHION + margin(m) > TARGET:
        m += 1
    return m


B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"


def main():
    weeks = []
    for week in WEEKS:
        S, Ws = train_week(week)
        hs = [predictor(W) for W in Ws]
        train = [stats(h, S) for h in hs]
        rng = random.Random(5000 + week)
        audit = [draw(rng) for _ in range(AUDIT)]
        probs, truth, miss = [], [], []
        sizes = [sum(y == f for _, y in audit) for f in range(4)]
        for h in hs:
            counts, wrong = [0, 0, 0, 0], [0, 0, 0, 0]
            for x, y in audit:
                p = h(x)
                counts[level(COST[y][p])] += 1
                wrong[y] += p != y
            probs.append([round(c / AUDIT, 6) for c in counts])
            truth.append(stats(h, audit))
            miss.append([round(w / n, 3) for w, n in zip(wrong, sizes)])
        streams = []
        for t in range(TRIES):
            rs = random.Random(6000 + 10 * week + t)
            code = []
            for _ in range(FRESH):
                x, y = draw(rs)
                a, b, c = (level(COST[y][h(x)]) for h in hs)
                code.append(B64[16 * a + 4 * b + c])
            streams.append("".join(code))
        weeks.append({
            "train": [[round(c, 4), round(e, 4)] for c, e in train],
            "truth": [[round(c, 4), round(e, 4)] for c, e in truth],
            "probs": probs,
            "plan": [plan(round(c, 4)) if TARGET - CUSHION > round(c, 4) else None for c, _ in train],
            "miss": miss,
            "streams": streams,
        })
    data = {"target": TARGET, "delta": DELTA, "cushion": CUSHION, "within": WITHIN, "fresh": FRESH,
            "tries": TRIES, "levels": LEVELS, "weeks": weeks}
    (HERE / "lab-data.js").write_text("window.LAB_DATA = " + json.dumps(data, separators=(",", ":")) + ";\n", encoding="utf-8")
    print("act 1, random ties, expected share misfiled on the 10,000 draws of seed 0:", round(act1(), 4), "population", round(0.2 * 2 / 3, 4))
    for w, d in enumerate(weeks):
        best = min((1, 2), key=lambda i: d["train"][i][0])
        m = d["plan"][best]
        top = math.floor(m * WITHIN)
        print(f"week {w + 1}: train {d['train']} truth {d['truth']} plan {d['plan']} best {best} miss {d['miss']}")
        print(f"  pass chance at plan {pass_chance(d['probs'][best], m):.3f}, at {top} {pass_chance(d['probs'][best], top):.3f}")
        for t, code in enumerate(d["streams"]):
            lo, hi = measured(code, m, best), measured(code, top, best)
            print(f"  stream {t + 1}: certified at {m} {lo + margin(m):.4f}, at {top} {hi + margin(top):.4f}, ova at 5000 {measured(code, 5000, 0) + margin(5000):.4f}")


if __name__ == "__main__":
    main()
