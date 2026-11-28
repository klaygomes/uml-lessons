import json
from itertools import combinations, product
from math import ceil, exp, log
from pathlib import Path


def levels(r, k):
    return {h for h in product(range(1, k + 1), repeat=r) if list(h) == sorted(h)}


def shattering_choices(r, k):
    H = levels(r, k)
    pairs = list(combinations(range(1, k + 1), 2))
    good = [fs for fs in product(pairs, repeat=r)
            if all(tuple(p[b] for p, b in zip(fs, B)) in H
                   for B in product((0, 1), repeat=r))]
    return len(good), len(pairs) ** r, good[0] if good else None


def act1():
    table = {}
    for k in range(2, 6):
        for r in range(1, 5):
            n, total, first = shattering_choices(r, k)
            table[f"{k},{r}"] = {"shatter": n, "choices": total, "first": first}
    largest = {k: max(r for r in range(1, 5) if table[f"{k},{r}"]["shatter"]) for k in range(2, 6)}
    return {"table": table, "largest": largest, "predict": table["3,2"]}


N, P0 = 1000, 0.9
Q = (1 - P0) / (N - 1)
BUDGET, MARGIN = 120, 3
CASES = [(0.06, 0.01), (0.08, 0.02), (0.04, 0.05), (0.07, 0.001), (0.06, 0.1), (0.05, 0.02),
         (0.08, 0.001), (0.07, 0.02), (0.04, 0.02), (0.05, 0.1), (0.06, 0.05), (0.08, 0.1)]


def good_labels(eps, delta):
    return ceil(log(1 / delta) / eps)


def every_erm(eps, delta, n=N, d=1):
    log_k = n * log(2)
    return ceil((d * log(n) + 2 * d * log_k + log(1 / delta)) / eps)


def act2():
    cases = []
    for eps, delta in CASES:
        m = good_labels(eps, delta)
        assert exp(-eps * m) <= delta < exp(-eps * (m - 1))
        assert 10 < m - 5 and m + MARGIN + 5 < BUDGET and not m <= 60 <= m + MARGIN
        cases.append({"eps": eps, "delta": delta, "m": m, "window": [m, m + MARGIN],
                      "fail_at_m": round((1 - eps) ** m, 4), "every_erm": every_erm(eps, delta),
                      "group_share": [eps, round(1 - P0, 4)]})
    floor = (N - 1 - BUDGET) * Q
    typical = (N - 1) * Q * (1 - Q) ** BUDGET
    return {"n": N, "p0": P0, "budget": BUDGET, "margin": MARGIN, "cases": cases,
            "predict": {"m": BUDGET, "unseen_at_least": N - 1 - BUDGET, "floor": round(floor, 4),
                        "typical": round(typical, 4)},
            "prose_check": {"every_erm_005": every_erm(0.05, 0.05), "good_005": good_labels(0.05, 0.05)}}


data = {"act1": act1(), "act2": act2()}
Path(__file__).with_name("lab.json").write_text(json.dumps(data, indent=1) + "\n")
print(json.dumps(data["act1"]["predict"]), json.dumps(data["act1"]["largest"]))
print(json.dumps(data["act2"]["predict"]), json.dumps(data["act2"]["prose_check"]))
for c in data["act2"]["cases"]:
    print(c["eps"], c["delta"], c["m"], c["fail_at_m"], c["every_erm"])
