import json
import math
import sys
from pathlib import Path

D, PRIOR, TRAIN, FRESH = 200, 0.5, 1000, 2000
MENU = [0, 1e-9, 0.1, 0.5, 1, 2, 5, 20]
WEEKS = [
    {"d": 200, "delta": 0.05, "acc": 0.1, "exc": 0.4, "budget": 600},
    {"d": 200, "delta": 0.05, "acc": 0.1, "exc": 0.2, "budget": 700},
    {"d": 500, "delta": 0.01, "acc": 0.09, "exc": 0.08, "budget": 1000},
]


def rng(seed):
    a = seed & 0xFFFFFFFF
    def nxt():
        nonlocal a
        a = (a + 0x6D2B79F5) & 0xFFFFFFFF
        t = a
        t = ((t ^ (t >> 15)) * (t | 1)) & 0xFFFFFFFF
        t ^= (t + (((t ^ (t >> 7)) * (t | 61)) & 0xFFFFFFFF)) & 0xFFFFFFFF
        return ((t ^ (t >> 14)) & 0xFFFFFFFF) / 4294967296
    return nxt


def world(seed, permute=False):
    r = rng(seed)
    ranks = list(range(1, D + 1))
    if permute:
        for i in range(D - 1, 0, -1):
            j = math.floor(r() * (i + 1))
            ranks[i], ranks[j] = ranks[j], ranks[i]
    junk, keep = [], []
    for j in range(D):
        hi, lo = 0.6 * ranks[j] ** -0.8, 0.15 * ranks[j] ** -0.8
        junk.append(hi if j % 2 == 0 else lo)
        keep.append(lo if j % 2 == 0 else hi)
    train = {1: [], 0: []}
    for y, th in ((1, junk), (0, keep)):
        for _ in range(TRAIN):
            train[y].append([r() < t for t in th])
    fresh = []
    for _ in range(FRESH):
        y = 1 if r() < PRIOR else 0
        th = junk if y else keep
        fresh.append((y, [r() < t for t in th]))
    return {"junk": junk, "keep": keep, "train": train, "fresh": fresh}


def estimates(w, m, alpha):
    out = {}
    for y in (1, 0):
        counts = [0] * D
        for x in w["train"][y][:m]:
            for j in range(D):
                counts[j] += x[j]
        out[y] = [(c + alpha) / (m + 2 * alpha) for c in counts]
    return out


def log_p(x, th):
    s = 0.0
    for xj, t in zip(x, th):
        p = t if xj else 1 - t
        if p <= 0:
            return -math.inf
        s += math.log(p)
    return s


def run(w, m, alpha):
    th = estimates(w, m, alpha)
    crash = certain = wrong = filed = 0
    loss, inf = 0.0, False
    for y, x in w["fresh"]:
        s1, s0 = log_p(x, th[1]) + math.log(PRIOR), log_p(x, th[0]) + math.log(1 - PRIOR)
        own = s1 if y else s0
        if own == -math.inf:
            inf = True
        else:
            loss += -(own - math.log(0.5))
        if s1 == -math.inf and s0 == -math.inf:
            crash += 1
            continue
        if s1 == -math.inf or s0 == -math.inf:
            certain += 1
        filed += 1
        wrong += (1 if s1 > s0 else 0) != y
    n = len(w["fresh"])
    return {"crash": crash / n, "certain": certain / n, "error": wrong / filed if filed else None,
            "logloss": None if inf else loss / n,
            "unseen": [sum(t == 0 for t in th[1]), sum(t == 0 for t in th[0])]}


def accuracy(m, a, d, delta):
    return math.sqrt(math.log(4 * d / delta) / (2 * m)) + a / (m + 2 * a)


def excess(m, a):
    return math.inf if a == 0 else (m / 4 + a * a) / (a * (m + a))


def fewest(a, wk, top=5000):
    for m in range(1, top + 1):
        if accuracy(m, a, wk["d"], wk["delta"]) <= wk["acc"] and excess(m, a) <= wk["exc"]:
            return m
    return None


def main():
    act1 = {}
    for seed in (32,):
        w = world(seed)
        act1[seed] = {m: {"mle": run(w, m, 0), "add1": run(w, m, 1)} for m in (5, 10, 30, 100, 300, 1000)}
    weeks = []
    for wk in WEEKS:
        weeks.append({**wk, "fewest": {str(a): fewest(a, wk) for a in MENU}})
    out = {"act1": act1, "weeks": weeks,
           "rows": [[m, a, round(accuracy(m, a, 200, 0.05), 4), None if a == 0 else round(excess(m, a), 4)]
                    for m, a in ((600, 0), (600, 1e-9), (600, 0.1), (600, 0.5), (600, 1), (600, 2), (600, 5), (600, 20))]}
    path = Path(__file__).with_name("lab_data.json")
    text = json.dumps(out, indent=1) + "\n"
    if "--check" in sys.argv:
        same = path.exists() and path.read_text() == text
        print("lab_data.json matches" if same else "lab_data.json differs")
        sys.exit(0 if same else 1)
    path.write_text(text)
    for seed, rows in act1.items():
        for m, r in rows.items():
            print(seed, m, "mle", round(r["mle"]["crash"], 3), round(r["mle"]["certain"], 3), r["mle"]["unseen"], "| add1", round(r["add1"]["error"], 3), round(r["add1"]["logloss"], 1))
    for wk in weeks:
        print(wk)
    print(out["rows"])


if __name__ == "__main__":
    main()
