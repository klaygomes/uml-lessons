import json
import random
from pathlib import Path

HERE = Path(__file__).resolve().parent
R, ALERT, COLLEAGUE, LOUD, QUIET = 100, 0.05, 0.10, 4.0, 1.0
TRAIN, ETA, T_MSG, T_PAIR, T_MORNING, K = 400, 0.01, 30_000, 30_000, 4_000, 5
AUDIT = 4_000


def morning(rng):
    out = []
    for _ in range(R):
        u = rng.random()
        if u < ALERT:
            out.append((rng.gauss(LOUD, 1), rng.gauss(0, 1), 1))
        elif u < ALERT + COLLEAGUE:
            out.append((rng.gauss(0, 1), rng.gauss(QUIET, 1), 1))
        else:
            out.append((rng.gauss(0, 1), rng.gauss(0, 1), -1))
    return out


def score(w, m):
    return w[0] * m[0] + w[1] * m[1] + w[2]


def averaged(steps, gradient):
    w, mean = [0.0, 0.0, 0.0], [0.0, 0.0, 0.0]
    for _ in range(steps):
        for j in range(3):
            mean[j] += w[j] / steps
        g = gradient(w)
        if g:
            for j in range(3):
                w[j] -= ETA * g[j]
    return mean


def important_filter(mornings, rng):
    messages = [m for day in mornings for m in day]

    def gradient(w):
        m = rng.choice(messages)
        y = m[2]
        return [-y * m[0], -y * m[1], -y] if y * score(w, m) < 1 else None
    return averaged(T_MSG, gradient)


def pair_ranker(mornings, rng):
    mixed = [d for d in mornings if {m[2] for m in d} == {1, -1}]

    def gradient(w):
        day = rng.choice(mixed)
        a = rng.choice([m for m in day if m[2] == 1])
        b = rng.choice([m for m in day if m[2] == -1])
        dx, dz = a[0] - b[0], a[1] - b[1]
        return [-dx, -dz, 0.0] if w[0] * dx + w[1] * dz < 1 else None
    return averaged(T_PAIR, gradient)


def top_five_ranker(mornings, rng):
    def gradient(w):
        day = rng.choice(mornings)
        mu = [score(w, m) for m in day]
        order = sorted(range(len(day)), key=lambda i: -mu[i])
        good = [i for i in order if day[i][2] == 1]
        rest = [i for i in order if day[i][2] == -1]
        best = None
        for a in range(min(K, len(good)) + 1):
            flagged = good[:a] + rest[:K - a]
            value = 1 - a / K + 2 * sum(mu[i] for i in flagged)
            if best is None or value >= best[0]:
                best = (value, flagged)
        happy = good[:K] + rest[:max(0, K - len(good))]
        g = [0.0, 0.0, 0.0]
        for sign, chosen in ((2, best[1]), (-2, happy)):
            for i in chosen:
                g[0] += sign * day[i][0]
                g[1] += sign * day[i][1]
        return g
    return averaged(T_MORNING, gradient)


def pairs_right(day, w):
    good = total = below = 0
    for _, y in sorted((score(w, m), m[2]) for m in day):
        if y == -1:
            below += 1
        else:
            good += below
            total += 1
    others = len(day) - total
    return good / (total * others) if total and others else 1.0


def top_five(day, w):
    return sum(m[2] == 1 for m in sorted(day, key=lambda m: -score(w, m))[:K]) / K


def flagged_first(day, w, rng):
    flagged = [m for m in day if score(w, m) > 0]
    rng.shuffle(flagged)
    order = flagged + [m for m in day if score(w, m) <= 0]
    return sum(m[2] == 1 for m in order[:K]) / K


def spread(values):
    mean = sum(values) / len(values)
    return mean, (sum((v - mean) ** 2 for v in values) / len(values)) ** 0.5


def measure(mornings, weights):
    rng = random.Random(7)
    filt, pair, top = weights
    out = []
    values = [flagged_first(d, filt, rng) for d in mornings]
    out.append({"p5": spread(values)[0], "sd": spread(values)[1], "pairs": None})
    for w in (filt, pair, top):
        values = [top_five(d, w) for d in mornings]
        out.append({"p5": spread(values)[0], "sd": spread(values)[1],
                    "pairs": sum(pairs_right(d, w) for d in mornings) / len(mornings)})
    n = len(mornings)
    out[0]["accuracy"] = sum((score(filt, m) > 0) == (m[2] == 1) for d in mornings for m in d) / (n * R)
    out[0]["flagged"] = sum(score(filt, m) > 0 for d in mornings for m in d) / n
    return out


def main():
    rng = random.Random(2)
    mornings = [morning(rng) for _ in range(TRAIN)]
    weights = [important_filter(mornings, random.Random(3)),
               pair_ranker(mornings, random.Random(4)),
               top_five_ranker(mornings, random.Random(5))]
    train = measure(mornings, weights)
    fresh = random.Random(99)
    audit = measure([morning(fresh) for _ in range(AUDIT)], weights)

    def clean(d):
        return {k: None if v is None else round(v, 4) for k, v in d.items()}

    data = {
        "world": {"r": R, "alert": ALERT, "colleague": COLLEAGUE, "loud": LOUD, "quiet": QUIET, "train": TRAIN, "audit": AUDIT},
        "w": [[round(c, 4) for c in w] for w in weights],
        "train": [clean(d) for d in train],
        "audit": [clean(d) for d in audit],
    }
    (HERE / "lab-data.js").write_text("window.LAB_DATA = " + json.dumps(data, separators=(",", ":")) + ";\n", encoding="utf-8")
    print("weights", data["w"])
    print("train", data["train"])
    print("audit", data["audit"])


if __name__ == "__main__":
    main()
