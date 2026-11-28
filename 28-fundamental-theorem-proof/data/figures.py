import json
import random
from math import comb
from pathlib import Path


def pmf(m, p):
    return [comb(m, k) * p**k * (1 - p) ** (m - k) for k in range(m + 1)]


def vote_fail(m, eps):
    p = (1 - eps) / 2
    return sum(
        comb(m, k) * p**k * (1 - p) ** (m - k) * (1 if 2 * k > m else 0.5 if 2 * k == m else 0)
        for k in range(m + 1)
    )


def two_worlds(eps=0.1):
    out = []
    for m in (10, 80, 300):
        junk = pmf(m, (1 + eps) / 2)
        keep = pmf(m, (1 - eps) / 2)
        shared = sum(min(a, b) for a, b in zip(junk, keep))
        out.append({
            "m": m,
            "junk": [round(v, 6) for v in junk],
            "keep": [round(v, 6) for v in keep],
            "shared": round(shared, 4),
            "vote_fail": round(vote_fail(m, eps), 3),
        })
    return out


def d_coins(d=10, rho=0.2, m=30, seed=28):
    rng = random.Random(seed)
    b = [rng.randint(0, 1) for _ in range(d)]
    drops = []
    for _ in range(m):
        i = rng.randrange(d)
        y = b[i] if rng.random() < (1 + rho) / 2 else 1 - b[i]
        drops.append([i, y])
    junk = [sum(1 for i, y in drops if i == j and y == 1) for j in range(d)]
    keep = [sum(1 for i, y in drops if i == j and y == 0) for j in range(d)]
    return {"d": d, "rho": rho, "m": m, "seed": seed, "drops": drops, "junk": junk, "keep": keep}


def ghost(m=10, n=5):
    good = comb(2 * m - n, m)
    total = comb(2 * m, m)
    return {
        "m": m, "n": n, "ways_missing": good, "ways": total,
        "miss_all": round(good / total, 4),
        "product_bound": round((1 - n / (2 * m)) ** m, 3),
    }


def widest_gap(points):
    xs = [0.0] + sorted(points) + [1.0]
    return max((b - a, a, b) for a, b in zip(xs, xs[1:]))


def eps_net(eps=0.1):
    out = {}
    for m, want_net in ((20, False), (100, True)):
        seed = 0
        while True:
            rng = random.Random(seed)
            pts = sorted(rng.random() for _ in range(m))
            gap, a, b = widest_gap(pts)
            if want_net and gap < eps or not want_net and gap >= eps and 0 < a and b < 1:
                break
            seed += 1
        out[str(m)] = {"seed": seed, "points": [round(x, 4) for x in pts],
                       "gap": round(gap, 4), "gap_from": round(a, 4), "gap_to": round(b, 4)}
    return out


if __name__ == "__main__":
    data = {"two_worlds": two_worlds(), "d_coins": d_coins(), "ghost": ghost(), "eps_net": eps_net()}
    Path(__file__).with_name("figures.json").write_text(json.dumps(data) + "\n")
    tw = [(r["m"], r["shared"], r["vote_fail"]) for r in data["two_worlds"]]
    dc = data["d_coins"]
    print("two_worlds", tw)
    print("d_coins junk", dc["junk"], "keep", dc["keep"])
    print("ghost", data["ghost"])
    print("eps_net", {k: (v["seed"], v["gap"], v["gap_from"], v["gap_to"]) for k, v in data["eps_net"].items()})
