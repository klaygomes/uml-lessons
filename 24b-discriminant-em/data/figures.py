import json
import math
import random
from pathlib import Path


def bell(x, m):
    return math.exp(-(x - m) ** 2 / 2) / math.sqrt(2 * math.pi)


def archive(seed):
    rng = random.Random(seed)
    xs = [rng.gauss(1, 1) for _ in range(140)]
    return xs + [rng.gauss(4, 1) for _ in range(60)]


def lda():
    mu0, mu1 = (1.0, 1.0), (3.0, 2.0)
    s, r = 1.0, 0.5
    inv = [[s / (s * s - r * r), -r / (s * s - r * r)], [-r / (s * s - r * r), s / (s * s - r * r)]]
    dm = [mu1[i] - mu0[i] for i in range(2)]
    w = [sum(inv[i][j] * dm[j] for j in range(2)) for i in range(2)]
    quad = lambda v: sum(v[i] * inv[i][j] * v[j] for i in range(2) for j in range(2))
    b = 0.5 * (quad(mu0) - quad(mu1))
    lam = [s + r, s - r]
    axes = [[1 / math.sqrt(2), 1 / math.sqrt(2)], [-1 / math.sqrt(2), 1 / math.sqrt(2)]]
    def ring(c, k, n=72):
        pts = []
        for i in range(n + 1):
            a = 2 * math.pi * i / n
            u, v = k * math.sqrt(lam[0]) * math.cos(a), k * math.sqrt(lam[1]) * math.sin(a)
            pts.append([round(c[0] + u * axes[0][0] + v * axes[1][0], 4), round(c[1] + u * axes[0][1] + v * axes[1][1], 4)])
        return pts
    return {
        "mu0": mu0, "mu1": mu1, "w": [round(v, 6) for v in w], "b": round(b, 6), "diff": dm,
        "boundary": round(-b / w[0], 6),
        "rings": {str(k): [ring(mu0, k), ring(mu1, k)] for k in (1, 2)},
    }


def em():
    xs = archive(4)
    c, m1 = (0.7, 0.3), 1.0
    L = lambda t: sum(math.log(c[0] * bell(x, m1) + c[1] * bell(x, t)) for x in xs)
    post = lambda t: [c[1] * bell(x, t) / (c[0] * bell(x, m1) + c[1] * bell(x, t)) for x in xs]
    def G(q, t):
        total = 0.0
        for x, q2 in zip(xs, q):
            for qq, a in ((1 - q2, c[0] * bell(x, m1)), (q2, c[1] * bell(x, t))):
                if qq > 0:
                    total += qq * math.log(a / qq)
        return total
    thetas = [1.5]
    for _ in range(2):
        q = post(thetas[-1])
        thetas.append(sum(qi * x for qi, x in zip(q, xs)) / sum(q))
    grid = [0.5 + i * 0.025 for i in range(181)]
    lower = []
    for t in thetas[:2]:
        q = post(t)
        lower.append([[round(g, 3), round(G(q, g), 3)] for g in grid])
    return {
        "theta": [round(t, 3) for t in thetas],
        "L_at": [round(L(t), 2) for t in thetas],
        "L": [[round(g, 3), round(L(g), 3)] for g in grid],
        "G": lower,
    }


def run(xs, hard, T=40):
    c, mu, lls = [0.5, 0.5], [0.0, 0.5], []
    for _ in range(T):
        tot = [sum(c[y] * bell(x, mu[y]) for y in (0, 1)) for x in xs]
        lls.append(sum(math.log(v) for v in tot))
        Q = [[c[y] * bell(x, mu[y]) / v for y in (0, 1)] for x, v in zip(xs, tot)]
        if hard:
            Q = [[float(q[0] >= q[1]), float(q[0] < q[1])] for q in Q]
        n = [sum(q[y] for q in Q) for y in (0, 1)]
        mu = [sum(q[y] * x for q, x in zip(Q, xs)) / n[y] for y in (0, 1)]
        c = [n[y] / len(xs) for y in (0, 1)]
    return lls, mu, c


def soft_kmeans():
    xs = archive(4)
    _, mu, c = run(xs, False)
    q2 = [c[1] * bell(x, mu[1]) / (c[0] * bell(x, mu[0]) + c[1] * bell(x, mu[1])) for x in xs]
    width = 0.5
    lo = math.floor(min(xs) / width) * width
    hi = math.ceil(max(xs) / width) * width
    bins = []
    edge = lo
    while edge < hi - 1e-9:
        bins.append([round(edge, 2), sum(edge <= x < edge + width for x in xs)])
        edge += width
    return {
        "xs": [round(x, 4) for x in xs], "q2": [round(v, 4) for v in q2],
        "mu": [round(v, 4) for v in mu], "c": [round(v, 4) for v in c],
        "bin": width, "bins": bins, "m": len(xs),
        "cut": round((mu[0] + mu[1]) / 2, 4),
    }


def downhill():
    xs = archive(4)
    soft, _, _ = run(xs, False)
    hard, _, _ = run(xs, True)
    falls = [t for t in range(1, len(hard)) if hard[t] < hard[t - 1] - 1e-9]
    return {
        "soft": [round(v, 3) for v in soft], "hard": [round(v, 3) for v in hard],
        "dots": [0, 1, 2, 3, 4, 5, 10, 20, 30, 39],
        "falls": falls, "gap": round(soft[-1] - hard[-1], 1),
    }


if __name__ == "__main__":
    out = {"lda": lda(), "em": em(), "soft_kmeans": soft_kmeans(), "downhill": downhill()}
    Path(__file__).with_name("figures.json").write_text(json.dumps(out) + "\n")
    d, e, s = out["downhill"], out["em"], out["soft_kmeans"]
    print("lda", out["lda"]["w"], out["lda"]["b"], out["lda"]["boundary"])
    print("em", e["theta"], e["L_at"])
    print("soft-kmeans", s["mu"], s["c"], s["cut"], len(s["bins"]))
    print("downhill", [round(d["soft"][t], 1) for t in d["dots"]], [round(d["hard"][t], 1) for t in d["dots"]], d["falls"], d["gap"])
