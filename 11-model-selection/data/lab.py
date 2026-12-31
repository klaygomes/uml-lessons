import json
import math
import random
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from sim import ALL, D, ETA, boost, draw_factory, true_risk

DELTA = 0.05
TAIL = ((np.arange(8192)[:, None] >> np.arange(13)) & 1) * 2 - 1
HEAD = ((np.arange(128)[:, None] >> np.arange(7)) & 1) * 2 - 1
ETA_HEAD = np.where((HEAD > 0).sum(1) >= 4, 0.9, 0.1)


def draw(m, rng):
    X = rng.integers(0, 2, size=(m, D))
    rel = X[:, :7].sum(1) >= 4
    y = np.where(rng.random(m) < np.where(rel, 0.9, 0.1), 1, -1)
    return (2 * X - 1).astype(np.float64), y


def boost_np(Xs, Y, T=64):
    m = len(Y)
    w = np.full(m, 1 / m)
    steps = []
    for _ in range(T):
        best = None
        for j in range(D):
            for s in (1, -1):
                e = w[(s * Xs[:, j]) != Y].sum()
                if best is None or e < best[0] - 1e-12:
                    best = (e, j, s)
        e, j, s = best
        a = 0.5 * math.log((1 - e) / e)
        steps.append((j, a * s))
        w = w * np.exp(-a * Y * s * Xs[:, j])
        w /= w.sum()
    return steps


def errors(steps, Xs, Y):
    F = np.zeros(len(Y))
    out = []
    for j, a in steps:
        F = F + a * Xs[:, j]
        out.append((np.where(F >= 0, 1, -1) != Y).mean())
    return np.array(out)


def risk_of(A):
    q = np.sort(TAIL @ A[7:])
    junk = (8192 - np.searchsorted(q, -(HEAD @ A[:7]), side="left")) / 8192
    return float(np.mean(junk * (1 - ETA_HEAD) + (1 - junk) * ETA_HEAD))


def act1(r, m, sets, rng, steps, LD):
    gaps, reported, above = [], [], 0
    for _ in range(sets):
        Xs, Y = draw(m, rng)
        if r == 1:
            F = Xs @ np.bincount([j for j, _ in steps[:9]], weights=[a for _, a in steps[:9]], minlength=D)
            e, w = float((np.where(F >= 0, 1, -1) != Y).mean()), 8
        else:
            errs = errors(steps[:r], Xs, Y)
            w = int(np.argmin(errs))
            e = float(errs[w])
        reported.append(e)
        gaps.append(LD[w] - e)
        above += LD[w] > e
    return {"r": r, "m": m, "reported": round(float(np.mean(reported)), 4), "true": round(float(np.mean(np.array(gaps) + reported)), 4),
            "gap": round(float(np.mean(gaps)), 4), "above": round(above / sets, 3)}


def main():
    draw_py = draw_factory(("randint", "eta"))
    S = draw_py(100, random.Random(3))
    path = boost(S, 64)
    prev = np.zeros(D)
    steps = []
    for A in path:
        d = A - prev
        j = int(np.flatnonzero(np.abs(d) > 0)[0])
        steps.append((j, float(d[j])))
        prev = A
    LD = [true_risk(A) for A in path]
    rows = json.loads((HERE / "rows.json").read_text())
    assert all(abs(a - r["LD"]) < 1e-12 for a, r in zip(LD, rows))
    rng = np.random.default_rng(11)
    ref = [act1(r, m, 20000, rng, steps, LD) for r, m in ((60, 200), (60, 1000), (1, 200))]
    data = {"delta": DELTA, "steps": [[j, round(a, 12)] for j, a in steps], "LD": LD, "ref": ref}
    out = HERE.parent / "3-page" / "lab-data.js"
    out.write_text("window.LAB_DATA = " + json.dumps(data, separators=(",", ":")) + ";\n", encoding="utf-8")
    print(json.dumps(ref))


if __name__ == "__main__":
    main()
