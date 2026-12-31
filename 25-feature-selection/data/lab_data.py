import json
import random
import sys
from bisect import bisect_right
from itertools import combinations, product
from math import comb, exp, log, log10, sqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
PAGE = HERE.parent / "3-page"

D_WORDS, M, FRESH, DELTA, TARGET = 20_000, 2_000, 20_000, 0.05, 0.19
D_ALL = D_WORDS + 2
FREE, FIRST, COPY, UNSUB = 19_996, 19_997, 19_998, 19_999
PLANTED = (FREE, FIRST, COPY, UNSUB)
SHOWN_WORDS = 6
SEEDS = range(1, 7)
WEEKS = len(SEEDS)
PAIRS = [("winner", "claim"), ("prize", "verify"), ("lottery", "transfer"),
         ("bonus", "unlock"), ("casino", "payout"), ("deal", "expires")]
PLAIN_NAMES = ["meeting", "lunch", "report", "monday", "update", "photos", "notes", "travel", "budget",
               "draft", "agenda", "friday"]
TRANSFORMS = ("raw", "unit", "log", "clip")


def transform(name, f):
    if name == "raw":
        return f
    if name == "unit":
        return f / 1e7
    if name == "log":
        return log10(1 + min(f, 1e7)) / 7
    return min(1, f / 1000)


def gap(k):
    log_h = log(comb(D_ALL, k) * 4 ** k * 2 ** k * (20 * k + 1))
    return sqrt((log_h + log(2 / DELTA) + k * log(2)) / (2 * M))


def week(seed):
    rng = random.Random(seed)
    cum, total = [], 0.0
    for r in range(1, D_WORDS - len(PLANTED) + 1):
        total += 1 / r
        cum.append(total)

    def message(background):
        junk = rng.random() < 0.4
        if junk:
            prize = rng.random() < 0.3
            free, footer, median = 0.98, 0.98 if prize else 0.01, 800
        else:
            news = rng.random() < 0.3
            prize = rng.random() < 0.005
            free, footer, median = (0.98, 0.98, 800) if news else (0.2, 0.01, 8000)
        words = set(rng.choices(range(len(cum)), cum_weights=cum, k=100)) if background else set()
        if rng.random() < free:
            words.add(FREE)
        if prize:
            words |= {FIRST, COPY}
        if rng.random() < footer:
            words.add(UNSUB)
        length = round(median * exp(0.6 * rng.gauss(0, 1)))
        if rng.random() < 0.02:
            length *= 300
        volume = round(1e5 * exp(1.5 * rng.gauss(0, 1)))
        label = junk if rng.random() >= 0.01 else not junk
        return int(label), words, max(1, length), max(1, volume)

    train = [message(True) for _ in range(M)]
    fresh = [message(False) for _ in range(FRESH)]
    n_with, n_junk_with = [0] * D_WORDS, [0] * D_WORDS
    for y, words, _, _ in train:
        for j in words:
            n_with[j] += 1
            n_junk_with[j] += y
    junk_total = sum(y for y, *_ in train)
    sy, n = 2 * junk_total - M, M
    scores = []
    for j in range(D_WORDS):
        a = n_with[j]
        if a in (0, n):
            continue
        sxy = 2 * n_junk_with[j] - a
        rho = (n * sxy - a * sy) / sqrt((n * a - a * a) * (n * n - sy * sy))
        scores.append((-abs(rho), j, rho))
    scores.sort()
    best = [(j, rho) for _, j, rho in scores[:SHOWN_WORDS - 1]]
    unsub = next((j, rho) for _, j, rho in scores if j == UNSUB)
    rank = 1 + [j for _, j, _ in scores].index(UNSUB)
    whole = cum[-1]
    chance = {j: 1 - (1 - (cum[j] - (cum[j - 1] if j else 0)) / whole) ** 100 for j, _ in best if j not in PLANTED}
    for _, words, _, _ in fresh:
        words.update(j for j, p in chance.items() if rng.random() < p)
    return {"seed": seed, "train": train, "fresh": fresh, "shown": best + [unsub], "junk": junk_total, "rank": rank}


def pearson(v, y):
    n = len(v)
    mv, my = sum(v) / n, sum(y) / n
    cv = [a - mv for a in v]
    cy = [b - my for b in y]
    return sum(a * b for a, b in zip(cv, cy)) / sqrt(sum(a * a for a in cv) * sum(b * b for b in cy))


def columns(w, msgs):
    ids = [j for j, _ in w["shown"]]
    cols = [[int(j in words) for _, words, _, _ in msgs] for j in ids]
    return cols, [m[2] for m in msgs], [m[3] for m in msgs], [m[0] for m in msgs]


def prepare(w):
    w["tc"] = columns(w, w["train"])
    w["fc"] = columns(w, w["fresh"])
    w["tv"], w["fv"] = {}, {}
    return w


def column(w, part, feature):
    cache = w["tv"] if part == "train" else w["fv"]
    if feature not in cache:
        cols, lengths, volumes, _ = w["tc"] if part == "train" else w["fc"]
        kind, arg = feature
        if kind == "word":
            cache[feature] = cols[arg]
        else:
            cache[feature] = [transform(arg, f) for f in (lengths if kind == "length" else volumes)]
    return cache[feature]


def signed_sums(vals, s):
    sums = [0.0] * len(vals[0])
    for i, col in enumerate(vals):
        sg = -1 if s >> i & 1 else 1
        sums = [a + sg * b for a, b in zip(sums, col)]
    return sums


def erm(vals, labels):
    k = len(vals)
    best = None
    for s in range(2 ** k):
        sums = signed_sums(vals, s)
        junk = sorted(a for a, y in zip(sums, labels) if y)
        keep = sorted(a for a, y in zip(sums, labels) if not y)
        for t in range(-10 * k, 10 * k + 1):
            theta = t / 10
            err = bisect_right(junk, theta) + len(keep) - bisect_right(keep, theta)
            if best is None or err < best[0]:
                best = (err, s, t)
    return best


def score(w, config, fresh=True):
    labels = w["tc"][3]
    err, s, t = erm([column(w, "train", f) for f in config], labels)
    ls = err / M
    out = {"err": err, "ls": ls, "gap": gap(len(config)), "cert": ls + gap(len(config)), "s": s, "t": t}
    if fresh:
        sums = signed_sums([column(w, "fresh", f) for f in config], s)
        theta = t / 10
        out["fresh_err"] = sum((a > theta) != bool(y) for a, y in zip(sums, w["fc"][3]))
        out["fresh"] = out["fresh_err"] / FRESH
    return out


def configs(w):
    words = [("word", i) for i in range(SHOWN_WORDS)]
    for r in range(0, 6):
        for ws in combinations(words, r):
            for ln in [None] + [("length", tr) for tr in TRANSFORMS]:
                for vo in [None] + [("volume", tr) for tr in TRANSFORMS]:
                    c = list(ws) + [x for x in (ln, vo) if x]
                    if 1 <= len(c) <= 5:
                        yield tuple(c)


def label(w, config, names):
    parts = []
    for kind, arg in config:
        parts.append(names[arg] if kind == "word" else f"{kind} {arg}")
    return " + ".join(parts)


def survey(w, fresh=False):
    passing, rows = [], {}
    for c in configs(w):
        r = score(w, c, fresh)
        if r["cert"] <= TARGET:
            passing.append(c)
        rows[c] = r
    return passing, rows


def key(config):
    return ",".join(f"w{arg}" if kind == "word" else f"{kind[0].upper()}{TRANSFORMS.index(arg)}" for kind, arg in config)


def act1():
    feats = ["link", "old", "bangs"] + [f"noise{i}" for i in range(30)]
    n = len(feats)
    sigma = [[0.0] * n for _ in range(n)]
    c = [0.0] * n
    for i in range(n):
        sigma[i][i] = 1.0
    sigma[1][1] = 0.5
    sigma[0][1] = sigma[1][0] = -0.5
    sigma[1][2] = sigma[2][1] = 0.25
    c[1], c[2] = 0.5, 0.5

    def best_risk(idx):
        a = [[sigma[i][j] for j in idx] for i in idx]
        b = [c[i] for i in idx]
        k = len(idx)
        aug = [row[:] + [bi] for row, bi in zip(a, b)]
        for col in range(k):
            piv = max(range(col, k), key=lambda r: abs(aug[r][col]))
            aug[col], aug[piv] = aug[piv], aug[col]
            for r in range(k):
                if r != col:
                    f = aug[r][col] / aug[col][col]
                    aug[r] = [x - f * yv for x, yv in zip(aug[r], aug[col])]
        wv = [aug[i][k] / aug[i][i] for i in range(k)]
        return 1 - sum(wi * bi for wi, bi in zip(wv, b))

    risks = {name: round(best_risk(idx), 6) for name, idx in
             {"old": [1], "bangs": [2], "link": [0], "old+bangs": [1, 2], "link+bangs": [0, 2],
              "link+old": [0, 1], "link+old+bangs": [0, 1, 2]}.items()}

    rng = random.Random(11)
    kept = trials = 0
    m = 500
    for _ in range(20_000):
        ys = [rng.choice((-1, 1)) for _ in range(m)]
        sy = sum(ys)

        def rho(col):
            sx, sxy, sxx = sum(col), sum(a * b for a, b in zip(col, ys)), sum(a * a for a in col)
            return (m * sxy - sx * sy) / sqrt((m * sxx - sx * sx) * (m * m - sy * sy))
        link = [rng.choice((-1, 1)) for _ in range(m)]
        cols = [link, [(y - l) / 2 for y, l in zip(ys, link)], [y if rng.random() < 0.75 else -y for y in ys]]
        cols += [[rng.choice((-1, 1)) for _ in range(m)] for _ in range(30)]
        ranked = sorted((-round(abs(rho(col)), 12), rng.random(), i) for i, col in enumerate(cols))
        trials += 1
        kept += 0 in [i for _, _, i in ranked[:4]]
    return {"risks": risks, "link_kept_k4_m500": kept / trials, "two_in_31": 2 / 31}


def names_for(w, idx):
    planted = {FREE: "free", FIRST: PAIRS[idx][0], COPY: PAIRS[idx][1], UNSUB: "unsubscribe"}
    plain = iter(PLAIN_NAMES[2 * idx % len(PLAIN_NAMES):] + PLAIN_NAMES[:2 * idx % len(PLAIN_NAMES)])
    return [planted[j] if j in planted else next(plain) for j, _ in w["shown"]]


def main():
    check = "--check" in sys.argv
    a1 = act1()
    print("act 1 population risks:", a1["risks"])
    print(f"act 1 link kept at k = 4, m = 500: {a1['link_kept_k4_m500']:.4f} (2/31 = {a1['two_in_31']:.4f})")
    chosen = [prepare(week(seed)) for seed in SEEDS]
    data = {"m": M, "delta": DELTA, "target": TARGET, "d": D_ALL, "fresh": FRESH, "weeks": []}
    summary, erm_table = [], {}
    for idx, w in enumerate(chosen):
        names = names_for(w, idx)
        ids = [j for j, _ in w["shown"]]
        passing, rows = survey(w, fresh=True)
        at = {j: ("word", i) for i, j in enumerate(ids)}
        plans = {
            "three best scores": [FREE, FIRST, COPY],
            "prize word, unsubscribe": [FIRST, UNSUB],
            "free, prize word, unsubscribe": [FREE, FIRST, UNSUB],
        }
        tbl = {}
        for plan, words in plans.items():
            base = tuple(sorted((at[j] for j in words), key=lambda f: f[1]))
            for extra in [()] + [(("length", tr),) for tr in TRANSFORMS]:
                r = rows[base + extra]
                tbl[label(w, base + extra, names)] = {k: round(r[k], 4) for k in ("ls", "gap", "cert", "fresh")}
        lengths = [m[2] for m in w["train"]]
        ys = [2 * m[0] - 1 for m in w["train"]]
        rho_len, rho_vol = pearson(lengths, ys), pearson([m[3] for m in w["train"]], ys)
        best = min((r["cert"], label(w, c, names)) for c, r in rows.items())
        summary.append({"seed": w["seed"], "junk": w["junk"], "words": names, "unsubscribeRank": w["rank"],
                        "rho": [round(r, 4) for _, r in w["shown"]],
                        "rhoLength": round(rho_len, 4), "rhoVolume": round(rho_vol, 4),
                        "lengthRange": [min(lengths), max(lengths)],
                        "passing": len(passing), "best": [round(best[0], 4), best[1]],
                        "passingAll": sorted(label(w, c, names) for c in passing), "table": tbl})
        data["weeks"].append({
            "seed": w["seed"], "names": names, "rho": [r for _, r in w["shown"]],
            "rhoLength": rho_len, "rhoVolume": rho_vol, "junk": w["junk"],
            "train": [[y, sum(1 << i for i, j in enumerate(ids) if j in words), length, volume]
                      for y, words, length, volume in w["train"]],
            "fresh": {key(c): r["fresh_err"] for c, r in rows.items()},
        })
        erm_table[str(w["seed"])] = {key(c): [r["err"], r["s"], r["t"]] for c, r in rows.items()}
        print("week", idx + 1, "done", flush=True)
    out = {"act1": a1, "gaps": {k: round(gap(k), 4) for k in range(1, 6)}, "weeks": summary}
    files = {
        HERE / "lab.json": json.dumps(out, indent=1, ensure_ascii=False) + "\n",
        HERE / "erm.json": json.dumps(erm_table, separators=(",", ":")) + "\n",
        PAGE / "lab-data.js": "window.LAB_DATA = " + json.dumps(data, separators=(",", ":")) + ";\n",
    }
    if check:
        same = all(path.read_text(encoding="utf-8") == text for path, text in files.items())
        print("check:", "identical" if same else "DIFFERENT")
        sys.exit(0 if same else 1)
    for path, text in files.items():
        path.write_text(text, encoding="utf-8")
    print(json.dumps(summary, indent=1, ensure_ascii=False))


if __name__ == "__main__":
    main()
