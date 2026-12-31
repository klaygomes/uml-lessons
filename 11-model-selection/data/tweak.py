import json
import math
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from lab import draw, risk_of

DELTA, BAR, WEEKS = 0.05, 0.30, 1000
POOL, STEP, TOP = 1200, 50, 1100
SCORE, SAMPLE, ROUNDS, FIRST = 30, 200, [8, 12, 16, 24, 32], 16
PLAN_TRIES, BUCKETS = 30, [0, 2, 4, 9, 14, 29, 59]


def boost(Xs, Y, rounds):
    wrong = (Xs != Y[:, None]).astype(np.float64)
    w = np.full(len(Y), 1 / len(Y))
    A = np.zeros(Xs.shape[1])
    for _ in range(rounds):
        e = w @ wrong
        both = np.concatenate([e, 1 - e])
        k = int(np.argmin(both))
        j, s, err = k % len(A), 1 if k < len(A) else -1, max(both[k], 1e-12)
        a = 0.5 * math.log((1 - err) / err)
        A[j] += a * s
        w = w * np.exp(-a * s * Y * Xs[:, j])
        w /= w.sum()
    return A


def make(X, y, Xs, Ys, drop, rounds, seed):
    n = len(y)
    idx = np.arange(n) if n <= SAMPLE else np.random.default_rng(seed).choice(n, SAMPLE, replace=False)
    cols = [j for j in range(20) if j != drop]
    A = np.zeros(20)
    A[cols] = boost(X[np.ix_(idx, cols)], y[idx], rounds)
    return float(np.mean(np.where(Xs @ A >= 0, 1, -1) != Ys)), A


def week(n, rng):
    X, y = draw(n, rng)
    Xs, Ys = draw(SCORE, rng)
    best = [-1, FIRST, int(rng.integers(1 << 30))]
    score, A = make(X, y, Xs, Ys, *best)
    truth = risk_of(A)
    out = [(score, truth)]
    for _ in range(max(BUCKETS)):
        idea = list(best)
        what = int(rng.integers(3))
        if what == 0:
            idea[0] = int(rng.integers(20))
        elif what == 1:
            idea[1] = int(rng.choice(ROUNDS))
        idea[2] = int(rng.integers(1 << 30))
        s, A = make(X, y, Xs, Ys, *idea)
        if s < score:
            score, truth, best = s, risk_of(A), idea
        out.append((score, truth))
    return out


def margin(m):
    return math.sqrt(math.log(2 / DELTA) / (2 * m))


def pass_rate(risks, m):
    top = math.floor(m * (BAR - margin(m)) + 1e-9)
    if top < 0:
        return 0.0
    k = np.arange(top + 1)
    logc = math.lgamma(m + 1) - np.array([math.lgamma(i + 1) + math.lgamma(m - i + 1) for i in k])
    values, counts = np.unique(risks, return_counts=True)
    cdf = [np.exp(logc + k * math.log(v) + (m - k) * math.log1p(-v)).sum() for v in values]
    return float(np.dot(cdf, counts) / counts.sum())


def row(sealed):
    rng = np.random.default_rng(5000 + sealed)
    t = np.array([week(POOL - sealed, rng) for _ in range(WEEKS)])
    stats = [[round(float(np.mean(t[:, b, 0])), 3), round(float(np.mean(t[:, b, 1])), 3), round(float(np.mean(t[:, b, 1] > t[:, b, 0])), 3)] for b in BUCKETS]
    rate = round(pass_rate(t[:, PLAN_TRIES, 1], sealed), 3) if sealed else 0.0
    return sealed, rate, stats


def main():
    with ProcessPoolExecutor(5) as ex:
        rows = list(ex.map(row, range(0, TOP + STEP, STEP)))
    data = {"delta": DELTA, "bar": BAR, "weeks": WEEKS, "pool": POOL, "step": STEP, "top": TOP, "score": SCORE, "sample": SAMPLE,
            "rounds": ROUNDS, "first": FIRST, "planTries": PLAN_TRIES, "buckets": BUCKETS,
            "rates": [r for _, r, _ in rows], "stats": [s for _, _, s in rows]}
    (HERE.parent / "3-page" / "lab2-data.js").write_text("window.LAB2_DATA = " + json.dumps(data, separators=(",", ":")) + ";\n", encoding="utf-8")
    for sealed, rate, stats in rows:
        print(sealed, rate, "presses 1/5/30/60 (score, true, beaten):", stats[0], stats[2], stats[5], stats[6])


if __name__ == "__main__":
    main()
