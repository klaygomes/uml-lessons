import json
import math
import random
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
OUT = HERE / "lab.json"
EPS, SETTLE, FIT, BUDGET, BATTERY = 1e-9, 0.01, -1.0, 40, 40
E_STEPS = ("exact", "hard", "equal")
M_STEPS = ("exact", "half", "centres", "jitter")


def bell(x, m):
    return math.exp(-(x - m) ** 2 / 2) / math.sqrt(2 * math.pi)


def archive(seed):
    rng = random.Random(seed)
    xs = [rng.gauss(1, 1) for _ in range(140)]
    return xs + [rng.gauss(4, 1) for _ in range(60)]


def loglik(xs, c, mu):
    return sum(math.log(c[0] * bell(x, mu[0]) + c[1] * bell(x, mu[1])) for x in xs)


def expected(xs, Q, c, mu):
    return sum(q[y] * math.log(c[y] * bell(x, mu[y])) for x, q in zip(xs, Q) for y in (0, 1) if q[y] > 0)


def start_of(kind, xs, seed):
    if kind == "story":
        return [0.5, 0.5], [0.0, 0.5]
    if kind == "same":
        return [0.6, 0.4], [2.0, 2.0]
    if kind == "random":
        return [0.5, 0.5], random.Random(1000 + seed).sample(xs, 2)
    if kind == "tilted":
        return [0.9, 0.1], random.Random(seed).sample(xs, 2)
    raise ValueError(kind)


def run(xs, e="exact", m="exact", T=BUDGET, start="story", seed=0):
    c, mu = start_of(start, xs, seed)
    jit = random.Random(5000 + seed)
    lls, stopped, f_drops = [], None, []
    for t in range(T + 1):
        lls.append(loglik(xs, c, mu))
        if t == T:
            break
        if stopped is not None:
            continue
        Q = []
        for x in xs:
            w = [(0.5 if e == "equal" else c[y]) * bell(x, mu[y]) for y in (0, 1)]
            s = w[0] + w[1]
            q = [w[0] / s, w[1] / s]
            if e == "hard":
                q = [float(q[0] >= q[1]), float(q[0] < q[1])]
            Q.append(q)
        n = [sum(q[y] for q in Q) for y in (0, 1)]
        if min(n) == 0:
            stopped = t + 1
            continue
        new_mu = [sum(q[y] * x for q, x in zip(Q, xs)) / n[y] for y in (0, 1)]
        if mu[0] == mu[1] and e != "hard":
            new_mu = [sum(xs) / len(xs)] * 2
        new_c = [v / len(xs) for v in n]
        next_c, next_mu = c, mu
        if m == "exact":
            next_mu, next_c = new_mu, new_c
        elif m == "half":
            next_mu = [(a + b) / 2 for a, b in zip(mu, new_mu)]
            next_c = [(a + b) / 2 for a, b in zip(c, new_c)]
        elif m == "centres":
            next_mu = new_mu
        elif m == "jitter":
            next_mu = [v + jit.uniform(-0.3, 0.3) for v in new_mu]
            next_c = new_c
        if expected(xs, Q, next_c, next_mu) < expected(xs, Q, c, mu) - EPS:
            f_drops.append(t + 1)
        c, mu = next_c, next_mu
    return {"lls": lls, "mu": mu, "c": c, "stopped": stopped, "f_drops": f_drops}


def falls(lls):
    return [t for t in range(1, len(lls)) if lls[t] < lls[t - 1] - EPS]


def battery(seeds, e, m):
    runs = []
    for s in seeds:
        xs = archive(s)
        r = run(xs, e, m, BUDGET, "story", s)
        r["truth"] = loglik(xs, [0.7, 0.3], [1.0, 4.0])
        runs.append(r)
    return runs


def at_T(runs, T):
    lls = [r["lls"][: T + 1] for r in runs]
    return {
        "falls": sum(bool(falls(l)) for l in lls),
        "gain": max(l[T] - l[T - 1] for l in lls),
        "fit": min(l[T] - r["truth"] for l, r in zip(lls, runs)),
        "f_drop": sum(any(t <= T for t in r["f_drops"]) for r in runs),
    }


def passing(runs):
    return [T for T in range(1, BUDGET + 1) if at_T(runs, T)["gain"] < SETTLE and at_T(runs, T)["fit"] >= FIT]


def worst_gain_curve(runs):
    return [round(max(r["lls"][t] - r["lls"][t - 1] for r in runs), 6) for t in range(1, BUDGET + 1)]


def main():
    xs4 = archive(4)
    seed4 = {}
    for e in ("exact", "hard"):
        r = run(xs4, e)
        seed4[e] = {"lls": [round(v, 2) for v in r["lls"]], "mu": [round(v, 2) for v in r["mu"]], "c": [round(v, 2) for v in r["c"]],
                    "falls": falls(r["lls"])}
    same4 = run(xs4, "hard", start="same")
    seed4["hard_same"] = {"stopped": same4["stopped"], "lls": [round(v, 2) for v in same4["lls"][:3]], "mu": same4["mu"]}

    sweep = {}
    for start in ("story", "random", "same"):
        for e in ("exact", "hard"):
            rs = [run(archive(s), e, "exact", BUDGET, start, s) for s in range(200)]
            sweep[f"{start}:{e}"] = {
                "falls": sum(bool(falls(r["lls"])) for r in rs),
                "separated": sum(abs(r["mu"][0] - r["mu"][1]) > 1 for r in rs),
                "stopped": sum(r["stopped"] is not None for r in rs),
            }

    seeds0 = range(BATTERY)
    grid = {}
    for e in E_STEPS:
        for m in M_STEPS:
            runs = battery(seeds0, e, m)
            v = at_T(runs, BUDGET)
            grid[f"{e}:{m}"] = {"falls": v["falls"], "gain": round(v["gain"], 4), "fit": round(v["fit"], 2), "passing": passing(runs), "f_drop": v["f_drop"],
                                "stopped": sum(r["stopped"] is not None for r in runs)}
    ex = battery(seeds0, "exact", "exact")
    rows = {T: {k: round(v, 4) for k, v in at_T(ex, T).items()} for T in (10, 18, 19)}
    default = {k: round(v, 4) for k, v in at_T(battery(seeds0, "hard", "exact"), 10).items()}

    tilted = [run(archive(s), "equal", "exact", BUDGET, "tilted", s) for s in range(300)]
    tilted_falls = [s for s, r in enumerate(tilted) if falls(r["lls"])]
    tilted_worst = max(max(r["lls"][t - 1] - r["lls"][t] for t in falls(r["lls"])) for r in tilted if falls(r["lls"]))

    cases = []
    for k in range(0, 13):
        seeds = range(BATTERY * k, BATTERY * (k + 1))
        exr = battery(seeds, "exact", "exact")
        hfr = battery(seeds, "exact", "half")
        p_ex, p_hf = passing(exr), passing(hfr)
        cases.append({"k": k, "first": BATTERY * k, "exact": p_ex[0] if p_ex else None, "exact_all": p_ex == list(range(p_ex[0], BUDGET + 1)) if p_ex else False,
                      "half": p_hf[0] if p_hf else None, "curve": worst_gain_curve(exr)})

    out = {"seed4": seed4, "sweep": sweep, "grid": grid, "rows": rows, "default": default,
           "tilted": {"falls": len(tilted_falls), "first": tilted_falls[:3], "worst": round(tilted_worst, 3)},
           "cases": cases, "archive4": [round(x, 6) for x in xs4[:5]]}
    text = json.dumps(out, indent=1) + "\n"
    if "--check" in sys.argv:
        same = OUT.exists() and OUT.read_text() == text
        print("lab.json", "identical" if same else "DIFFERENT")
        sys.exit(0 if same else 1)
    OUT.write_text(text)
    print("seed4 soft", [seed4["exact"]["lls"][t] for t in (0, 1, 2, 3, 4, 5, 10, 20, 40)], seed4["exact"]["mu"], seed4["exact"]["c"])
    print("seed4 hard", [seed4["hard"]["lls"][t] for t in (0, 1, 2, 3, 4, 5, 10, 20, 40)], seed4["hard"]["mu"], seed4["hard"]["c"], seed4["hard"]["falls"])
    print("seed4 hard same", seed4["hard_same"])
    print("sweep", sweep)
    for k, v in grid.items():
        print("grid", k, v["falls"], v["gain"], v["fit"], v["passing"][:1], len(v["passing"]), v["stopped"], v["f_drop"])
    print("rows", rows, "default", default)
    print("tilted", out["tilted"])
    for cse in cases:
        print("case", cse["k"], cse["exact"], cse["exact_all"], cse["half"])


if __name__ == "__main__":
    main()
