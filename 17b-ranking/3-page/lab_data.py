import contextlib
import importlib.util
import io
import json
import math
import random
from pathlib import Path

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("figures", HERE.parent / "data" / "figures.py")
F = importlib.util.module_from_spec(spec)
with contextlib.redirect_stdout(io.StringIO()):
    spec.loader.exec_module(F)

R, SHARE, MEAN, TRAIN = 100, 0.05, 2.0, 400
ETA, T_MSG, T_MORNING = 0.01, 30_000, 3_000
TARGET, DELTA, CUSHION, WITHIN, FRESH, TRIES, AUDIT = 0.6, 0.05, 0.02, 1.02, 1000, 3, 10_000
WEEKS = [
    ("Sales", "the sales team’s shared inbox", 14),
    ("Support", "the support queue", 12),
    ("Legal", "the legal team’s inbox", 19),
    ("Finance", "the finance inbox", 23),
    ("Recruiting", "the recruiting inbox", 13),
    ("Operations", "the operations inbox", 18),
]
B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"


def morning(rng):
    out = []
    for _ in range(R):
        y = 1 if rng.random() < SHARE else -1
        m = MEAN if y == 1 else 0.0
        out.append(((rng.gauss(m, 1), rng.gauss(m, 1), 1.0), y))
    return out


def dot(u, v):
    return u[0] * v[0] + u[1] * v[1] + u[2] * v[2]


def averaged(steps, update):
    w, wbar = [0.0, 0.0, 0.0], [0.0, 0.0, 0.0]
    for _ in range(steps):
        for j in range(3):
            wbar[j] += w[j] / steps
        g = update(w)
        if g:
            for j in range(3):
                w[j] -= ETA * g[j]
    return wbar


def filter_sgd(mornings, rng):
    msgs = [m for day in mornings for m in day]

    def update(w):
        x, y = rng.choice(msgs)
        return [-y * c for c in x] if y * dot(w, x) < 1 else None
    return averaged(T_MSG, update)


def auc_sgd(mornings, rng):
    days = [d for d in mornings if any(y == 1 for _, y in d) and any(y == -1 for _, y in d)]

    def update(w):
        d = rng.choice(days)
        xi = rng.choice([x for x, y in d if y == 1])
        xj = rng.choice([x for x, y in d if y == -1])
        diff = [a - b for a, b in zip(xi, xj)]
        return [-c for c in diff] if dot(w, diff) < 1 else None
    return averaged(T_MSG, update)


def f1_delta(a, b, P, N):
    den = 2 * a + b + (P - a)
    return 0.0 if den == 0 else 1 - 2 * a / den


def p5_delta(a, b, P, N):
    return 1 - a / (a + b)


def bipartite_argmax(day, w, delta, allowed):
    mu = [dot(w, x) for x, _ in day]
    pos = sorted((i for i, (_, y) in enumerate(day) if y == 1), key=lambda i: -mu[i])
    neg = sorted((i for i, (_, y) in enumerate(day) if y == -1), key=lambda i: -mu[i])
    P, N = len(pos), len(neg)
    pp, pn = [0.0], [0.0]
    for i in pos:
        pp.append(pp[-1] + mu[i])
    for i in neg:
        pn.append(pn[-1] + mu[i])
    total = sum(mu)
    best, arg = -math.inf, None
    for a in range(P + 1):
        for b in range(N + 1):
            if not allowed(a, b):
                continue
            val = delta(a, b, P, N) + 2 * (pp[a] + pn[b]) - total
            if val >= best:
                best, arg = val, (a, b)
    a, b = arg
    v = [-1] * len(day)
    for i in pos[:a] + neg[:b]:
        v[i] = 1
    return v


def bipartite_sgd(mornings, rng, delta, allowed):
    def update(w):
        d = rng.choice(mornings)
        v = bipartite_argmax(d, w, delta, allowed)
        return [sum((vi - y) * x[j] for vi, (x, y) in zip(v, d)) for j in range(3)]
    return averaged(T_MORNING, update)


def top5_bits(order, day):
    return sum(1 << k for k, i in enumerate(order[:5]) if day[i][1] == 1)


def sorted_order(day, w):
    return sorted(range(len(day)), key=lambda i: -dot(w, day[i][0]))


def flagged_first(day, w, rng):
    flagged = [i for i in range(len(day)) if dot(w, day[i][0]) > 0]
    rng.shuffle(flagged)
    return flagged + [i for i in range(len(day)) if dot(w, day[i][0]) <= 0]


def f1_at_zero(day, w):
    a = sum(1 for x, y in day if y == 1 and dot(w, x) > 0)
    b = sum(1 for x, y in day if y == -1 and dot(w, x) > 0)
    c = sum(1 for x, y in day if y == 1) - a
    return 1.0 if 2 * a + b + c == 0 else 2 * a / (2 * a + b + c)


def auc(day, w):
    pos = [dot(w, x) for x, y in day if y == 1]
    neg = [dot(w, x) for x, y in day if y == -1]
    if not pos or not neg:
        return 1.0
    return sum(p > q for p in pos for q in neg) / (len(pos) * len(neg))


def accuracy(day, w):
    return sum((dot(w, x) > 0) == (y == 1) for x, y in day) / len(day)


def popcount(v):
    return bin(v).count("1")


def measures(day, W, rng):
    filt, f1w, aucw, p5w = W
    return {
        "acc": accuracy(day, filt),
        "bits": [top5_bits(flagged_first(day, filt, rng), day), top5_bits(sorted_order(day, f1w), day),
                 top5_bits(sorted_order(day, aucw), day), top5_bits(sorted_order(day, p5w), day)],
        "flagged": sum(1 for x, _ in day if dot(filt, x) > 0),
        "f1": f1_at_zero(day, f1w),
        "auc": auc(day, aucw),
    }


def train_week(seed):
    rng = random.Random(seed)
    mornings = [morning(rng) for _ in range(TRAIN)]
    W = [
        filter_sgd(mornings, random.Random(100 + seed)),
        bipartite_sgd(mornings, random.Random(200 + seed), f1_delta, lambda a, b: True),
        auc_sgd(mornings, random.Random(300 + seed)),
        bipartite_sgd(mornings, random.Random(400 + seed), p5_delta, lambda a, b: a + b >= 5),
    ]
    return mornings, W


def summary(mornings, W, rng):
    ms = [measures(d, W, rng) for d in mornings]
    n = len(ms)
    p5 = [sum(popcount(m["bits"][k]) for m in ms) / (5 * n) for k in range(4)]
    return {
        "acc": sum(m["acc"] for m in ms) / n, "f1": sum(m["f1"] for m in ms) / n,
        "auc": sum(m["auc"] for m in ms) / n, "p5": p5,
        "flagged": sum(m["flagged"] for m in ms) / n,
        "dist": [sum(popcount(m["bits"][3]) == c for m in ms) / n for c in range(6)],
    }


def margin(n):
    return math.sqrt(math.log(2 / DELTA) / (2 * n))


def plan(p_train):
    goal = p_train - CUSHION - TARGET
    if goal <= 0:
        return None
    n = math.ceil(math.log(2 / DELTA) / (2 * goal ** 2))
    while p_train - CUSHION - margin(n) < TARGET:
        n += 1
    while n > 1 and p_train - CUSHION - margin(n - 1) >= TARGET:
        n -= 1
    return n


def pass_chance(dist, n):
    need = math.ceil(round((TARGET + margin(n)) * 5 * n, 9))
    if need > 5 * n:
        return 0.0
    dp = [1.0]
    for _ in range(n):
        nd = [0.0] * (len(dp) + 5)
        for s, p in enumerate(dp):
            if p > 1e-300:
                for c, q in enumerate(dist):
                    nd[s + c] += p * q
        dp = nd
    return sum(dp[need:])


def enc12(v):
    k = round(v * 1000)
    return B64[k // 64] + B64[k % 64]


def stream(W, seed):
    rng = random.Random(seed)
    days = [measures(morning(rng), W, rng) for _ in range(FRESH)]
    return {
        "bits": ["".join(B64[d["bits"][k]] for d in days) for k in range(4)],
        "acc": "".join(B64[round(d["acc"] * 100) // 64] + B64[round(d["acc"] * 100) % 64] for d in days),
        "f1": "".join(enc12(d["f1"]) for d in days),
        "auc": "".join(enc12(d["auc"]) for d in days),
        "flagged": sum(d["flagged"] for d in days) / FRESH,
    }


def r4(v):
    return round(v + 0.0, 4)


def week(name, what, seed):
    mornings, W = train_week(seed)
    tr = summary(mornings, W, random.Random(500 + seed))
    au = summary([morning(random.Random(10_000 * seed + i)) for i in range(AUDIT)], W, random.Random(600 + seed))
    p_train = round(tr["p5"][3], 3)
    n_star = plan(p_train)
    return {
        "name": name, "what": what, "seed": seed, "w": [[r4(c) for c in w] for w in W],
        "train": {"acc": r4(tr["acc"]), "f1": r4(tr["f1"]), "auc": r4(tr["auc"]),
                  "p5": [round(v, 3) for v in tr["p5"]], "flagged": round(tr["flagged"], 2)},
        "audit": {"acc": r4(au["acc"]), "f1": r4(au["f1"]), "auc": r4(au["auc"]),
                  "p5": [r4(v) for v in au["p5"]], "flagged": round(au["flagged"], 2)},
        "dist": [round(q, 5) for q in au["dist"]],
        "plan": n_star, "top": math.floor(n_star * WITHIN) if n_star else None,
        "streams": [stream(W, 20_000 * seed + t) for t in range(TRIES)],
    }


def act1_checks():
    t = F.threshold()
    yp, imp = t["score"], t["important"]
    out = {}
    for theta in (0, -0.5):
        flag = [s > theta for s in yp]
        a = sum(f and i for f, i in zip(flag, imp))
        b = sum(f and not i for f, i in zip(flag, imp))
        c, d = sum(imp) - a, len(imp) - sum(imp) - b
        out[theta] = {"abcd": [a, b, c, d], "recall": r4(a / (a + c)), "precision": r4(a / (a + b)),
                      "specificity": r4(d / (d + b)), "f1": r4(2 * a / (2 * a + b + c)),
                      "zero_one": (b + c) / len(yp)}
    return t, out


def measured_p5(s, k, n):
    return sum(popcount(B64.index(ch)) for ch in s["bits"][k][:n]) / (5 * n)


def main():
    weeks = [week(*w) for w in WEEKS]
    data = {"target": TARGET, "delta": DELTA, "cushion": CUSHION, "within": WITHIN, "fresh": FRESH,
            "tries": TRIES, "r": R, "train": TRAIN, "weeks": weeks}
    (HERE / "lab-data.js").write_text("window.LAB_DATA = " + json.dumps(data, separators=(",", ":"), ensure_ascii=False) + ";\n", encoding="utf-8")
    t, a1 = act1_checks()
    print("act 1 at theta 0:", a1[0], "precision at 3", t["precision_at_3"])
    print("act 1 just below -0.4:", a1[-0.5])
    for w in weeks:
        k = 3
        print(f"{w['name']} seed {w['seed']}: train {w['train']} audit {w['audit']}")
        print(f"  plan {w['plan']} top {w['top']} dist {w['dist']}")
        if w["plan"]:
            print(f"  pass chance at plan {pass_chance(w['dist'], w['plan']):.3f}, at top {pass_chance(w['dist'], w['top']):.3f}, at 500 {pass_chance(w['dist'], 500):.3f}")
        for t_, s in enumerate(w["streams"]):
            print(f"  stream {t_ + 1}: certified at plan {measured_p5(s, k, w['plan']) - margin(w['plan']):.4f}, "
                  f"at top {measured_p5(s, k, w['top']) - margin(w['top']):.4f}, filter at 1000 {measured_p5(s, 0, 1000) - margin(1000):.4f}, "
                  f"flagged {s['flagged']:.2f}")
        window = range(w["plan"], w["top"] + 1)
        low = min(measured_p5(s, k, n) - margin(n) for s in w["streams"] for n in window)
        print(f"  lowest certificate in the window on any stream {low:.4f}")
    print("margins", {n: round(margin(n), 4) for n in (20, 50, 200, 289, 300, 500)})


if __name__ == "__main__":
    main()
