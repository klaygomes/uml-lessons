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

DELTA, CAP, RUNS = 0.05, 0.20, 1000
GRIDS = {"every": list(range(1, 65)), "doubling": [1, 2, 4, 8, 16, 32, 64], "coarse": [1, 30, 60]}
CASES = [(2500, 0.05, 0.10), (2500, 0.06, 0.10), (2500, 0.05, 0.12),
         (3000, 0.045, 0.10), (2000, 0.06, 0.12), (2800, 0.05, 0.11)]
H = (2 * ALL - 1).astype(np.float64)


def size_for(margin, r):
    return math.ceil(math.log(2 * r / DELTA) / (2 * margin ** 2))


def margin(r, m):
    return math.sqrt(math.log(2 * r / DELTA) / (2 * m))


def draw(m, rng):
    X = rng.integers(0, 2, size=(m, D))
    rel = X[:, :7].sum(1) >= 4
    y = np.where(rng.random(m) < np.where(rel, 0.9, 0.1), 1, -1)
    return 2 * X - 1, y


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


def config(args):
    case, grid, arrangement, seed = args
    budget, report, slack = CASES[case]
    r = len(GRIDS[grid])
    if arrangement == "separate":
        mt, mv = size_for(report, 1), size_for(slack / 2, r)
        rep = margin(1, mt)
    else:
        mt, mv = max(size_for(report, r), size_for(slack / 2, r)), 0
        rep = margin(r, mt)
    n = budget - mt - mv
    rng = np.random.default_rng(seed)
    idx = np.array(GRIDS[grid]) - 1
    ok = 0
    for _ in range(RUNS):
        steps = boost_np(*draw(n, rng))
        et = errors(steps, *draw(mt, rng))[idx]
        ev = errors(steps, *draw(mv, rng))[idx] if mv else et
        k = int(np.argmin(ev))
        ok += et[k] + rep <= CAP + 1e-12
    return case, grid, arrangement, {"train": n, "val": mv, "test": mt, "rate": round(ok / RUNS, 3)}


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
    jobs = [(c, g, a, 1000 * c + 10 * gi + ai) for c in range(len(CASES)) for gi, g in enumerate(GRIDS) for ai, a in enumerate(("separate", "reuse"))]
    with ProcessPoolExecutor() as ex:
        done = list(ex.map(config, jobs))
    cases = [{"budget": b, "report": rep, "slack": sl, "configs": {}} for b, rep, sl in CASES]
    for c, g, a, v in done:
        cases[c]["configs"][f"{g}/{a}"] = v
    data = {"delta": DELTA, "cap": CAP, "runs": RUNS, "steps": [[j, round(a, 12)] for j, a in steps], "LD": LD, "ref": ref, "cases": cases}
    out = HERE.parent / "3-page" / "lab-data.js"
    out.write_text("window.LAB_DATA = " + json.dumps(data, separators=(",", ":")) + ";\n", encoding="utf-8")
    print(json.dumps(ref))
    for i, c in enumerate(cases):
        print(i + 1, c["budget"], c["report"], c["slack"], {k: (v["train"], v["val"], v["test"], v["rate"]) for k, v in c["configs"].items()})


if __name__ == "__main__":
    main()
