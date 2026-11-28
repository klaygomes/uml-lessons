import json
import math
import random
from pathlib import Path


def generative(seed=24):
    rng = random.Random(seed)
    junk_c, keep_c, spread = (0.76, 0.76), (0.24, 0.24), 0.07
    def cloud(c):
        pts = []
        while len(pts) < 8:
            p = (rng.gauss(c[0], spread), rng.gauss(c[1], spread))
            if math.hypot(p[0] - c[0], p[1] - c[1]) < 1.9 * spread and all(math.hypot(p[0] - q[0], p[1] - q[1]) > 0.045 for q in pts):
                pts.append([round(p[0], 3), round(p[1], 3)])
        return pts
    return {"junk": cloud(junk_c), "keep": cloud(keep_c), "junk_c": junk_c, "keep_c": keep_c,
            "spread": spread, "new": [0.5, 0.5]}


def likelihood():
    k, m = 3, 4
    L = lambda t: k * math.log(t) + (m - k) * math.log(1 - t)
    grid = [i / 1000 for i in range(1, 1000)]
    return {
        "table": [[t, round(t ** k * (1 - t) ** (m - k), 4), round(L(t), 3)] for t in (0.25, 0.5, 0.75, 0.9)],
        "argmax": max(grid, key=L),
        "peak": round(L(0.75), 3),
    }


def logloss():
    p = 0.3
    H = -p * math.log(p) - (1 - p) * math.log(1 - p)
    rows = []
    for t in (0.1, 0.3, 0.5):
        risk = -p * math.log(t) - (1 - p) * math.log(1 - t)
        rows.append({"theta": t, "risk": round(risk, 3), "D": round(risk - H, 3)})
    return {"p": p, "H": round(H, 3), "rows": rows}


def zero():
    th = 0.002
    return {
        "theta": th,
        "threshold": math.floor(math.log(2) / (2 * th)),
        "at200": [round((1 - th) ** 200, 3), round(math.exp(-2 * th * 200), 3)],
        "at173": round((1 - th) ** 173, 3),
        "loss_min_q": [1e-4, round(-math.log(1e-4), 2)],
    }


def pseudocounts():
    m = 4
    rows = []
    for k in (0, 3):
        rows.append({"k": k, "est": [[a, round((k + a) / (m + 2 * a), 3)] for a in (0, 1, 5)]})
    return {"m": m, "rows": rows}


def bayes(n=200000):
    h = 1 / n
    mids = [(i + 0.5) * h for i in range(n)]
    prior = lambda t: 1.6 if t >= 0.5 else 0.4
    z_uniform = sum((1 - t) ** 4 for t in mids) * h
    z_step = sum(prior(t) * t ** 3 * (1 - t) ** 7 for t in mids) * h
    mean = sum(t * (1 - t) ** 4 for t in mids) * h / z_uniform
    grid = [i / 1000 for i in range(1, 1000)]
    post = lambda t: prior(t) * t ** 3 * (1 - t) ** 7
    return {
        "uniform_norm": round(1 / z_uniform, 4),
        "uniform_mean": round(mean, 4),
        "step_norm": round(1 / z_step, 4),
        "map": max(grid, key=post),
        "below": round(0.4 * 0.3 ** 3 * 0.7 ** 7, 5),
        "at_half": round(1.6 * 0.5 ** 10, 5),
    }


out = {
    "generative": generative(),
    "likelihood": likelihood(),
    "logloss": logloss(),
    "zero": zero(),
    "pseudocounts": pseudocounts(),
    "bayes": bayes(),
}
Path(__file__).with_name("figures.json").write_text(json.dumps(out, indent=1) + "\n")
print(json.dumps({k: v for k, v in out.items() if k != "generative"}, indent=1))
