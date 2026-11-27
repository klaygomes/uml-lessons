import json
import math
import random
import sys
from pathlib import Path

WORDS = ["free", "win", "click", "offer", "cash", "now", "prize", "urgent", "meeting", "lunch"]
K, CAP, LINE = 10, 5, 21
M, FRESH, ROUNDS, DELTA = 20_000, 50_000, 100, 0.05
SEEDS = [7, 8, 9, 10, 11, 12]
ROWS = [1, 10, 20, 30, 40, 60, 80, 100]


def draw(rng, n):
    xs = [[rng.randrange(CAP + 1) for _ in range(K)] for _ in range(n)]
    ys = [1 if sum(x[:8]) >= LINE else -1 for x in xs]
    return xs, ys


def gap(T, m=M, menu=ROUNDS):
    log_h = T * (math.log(2 * K * CAP + 2) + 1 + K * math.log(CAP + 1) - math.log(T))
    return math.sqrt((log_h + math.log(2 * menu / DELTA)) / (2 * m))


def predict(stump, x):
    j, c, b = stump
    return b if j < 0 or x[j] >= c else -b


def best_stump(xs, ys, d):
    buckets = [[0.0] * (CAP + 1) for _ in range(K)]
    for x, y, w in zip(xs, ys, d):
        s = w * y
        for j in range(K):
            buckets[j][x[j]] += s
    total = sum(buckets[0])
    best, edge = (-1, 0, 1), total
    if -total > edge:
        best, edge = (-1, 0, -1), -total
    for j in range(K):
        below = 0.0
        for c in range(1, CAP + 1):
            below += buckets[j][c - 1]
            e = total - 2 * below
            for b in (1, -1):
                if b * e > edge + 1e-15:
                    best, edge = (j, c, b), b * e
    return best, (1 - edge) / 2


def run(seed):
    rng = random.Random(seed)
    xs, ys = draw(rng, M)
    fx, fy = draw(rng, FRESH)
    d = [1 / M] * M
    score, fscore = [0.0] * M, [0.0] * FRESH
    z, rows = 1.0, []
    for t in range(1, ROUNDS + 1):
        stump, eps = best_stump(xs, ys, d)
        w = 0.5 * math.log(1 / eps - 1)
        z *= 2 * math.sqrt(eps * (1 - eps))
        h = [predict(stump, x) for x in xs]
        d = [di * math.exp(-w * y * hi) for di, y, hi in zip(d, ys, h)]
        norm = sum(d)
        d = [di / norm for di in d]
        score = [s + w * hi for s, hi in zip(score, h)]
        fscore = [s + w * predict(stump, x) for s, x in zip(fscore, fx)]
        wrong = sum((1 if s > 0 else -1) != y for s, y in zip(score, ys))
        fwrong = sum((1 if s > 0 else -1) != y for s, y in zip(fscore, fy))
        ls = wrong / M
        rows.append({"T": t, "eps": eps, "vote": w, "stump": stump, "ls": ls, "wrong": wrong,
                     "z": z, "fresh": fwrong / FRESH, "gap": gap(t), "cert": ls + gap(t)})
    return {"seed": seed, "junk": sum(y > 0 for y in ys) / M, "rows": rows}


def name(stump):
    j, c, b = stump
    if j < 0:
        return "everything junk" if b > 0 else "everything keep"
    return f"{'junk' if b > 0 else 'keep'} if {WORDS[j]} > {c - 0.5}"


def report(r):
    rows = r["rows"]
    window = [x["T"] for x in rows if x["cert"] <= 0.2]
    low = min(rows, key=lambda x: x["cert"])
    print(f"seed {r['seed']}: junk share {r['junk']:.4f}, first stump {name(rows[0]['stump'])}, error {rows[0]['eps']:.4f}")
    print("T  eps  L_S  Z_T  gap  certified  fresh")
    for x in rows:
        if x["T"] in ROWS:
            print(x["T"], f"{x['eps']:.3f}", f"{x['ls']:.4f}", f"{x['z']:.3f}", f"{x['gap']:.3f}", f"{x['cert']:.3f}", f"{x['fresh']:.4f}")
    contiguous = window == list(range(window[0], window[-1] + 1)) if window else False
    print(f"pass {window}")
    print(f"window {window[0]} to {window[-1]} ({len(window)} values, contiguous {contiguous}); lowest {low['cert']:.4f} at T = {low['T']} (L_S {low['ls']:.4f}, gap {low['gap']:.4f})")
    return {"seed": r["seed"], "low": low["T"], "pass": window,
            "wrong": [x["wrong"] for x in rows], "z": [round(x["z"], 6) for x in rows],
            "fresh": [round(x["fresh"] * FRESH) for x in rows]}


if __name__ == "__main__":
    seeds = [int(a) for a in sys.argv[1:]] or SEEDS
    weeks = [report(run(s)) for s in seeds]
    if not sys.argv[1:]:
        out = Path(__file__).resolve().parent / "lab-data.js"
        out.write_text("window.LAB_DATA = " + json.dumps({"m": M, "fresh": FRESH, "weeks": weeks}, separators=(",", ":")) + ";\n", encoding="utf-8")
        print(out, out.stat().st_size)
