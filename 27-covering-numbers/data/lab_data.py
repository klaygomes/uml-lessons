import json
import math
import random
from pathlib import Path

D = 2
DELTA_PROSE, EPS_PROSE = 0.05, 0.25
CASES = [
    {"name": "the password-reset queue", "eps": 0.28, "delta": 0.01, "budget": 10000},
    {"name": "the invoices queue", "eps": 0.22, "delta": 0.05, "budget": 15000},
    {"name": "the security-alerts queue", "eps": 0.30, "delta": 0.001, "budget": 9000},
    {"name": "the newsletters queue", "eps": 0.26, "delta": 0.1, "budget": 11000},
    {"name": "the travel queue", "eps": 0.24, "delta": 0.02, "budget": 13000},
    {"name": "the support queue", "eps": 0.27, "delta": 0.005, "budget": 10000},
]
RULES = ("naive", "min", "round")


def per_axis(k, rule):
    if rule == "naive":
        return 2 ** k
    if rule == "min":
        return math.ceil(2 ** k * math.sqrt(D))
    return math.ceil(2 ** (k + 1) * math.sqrt(D))


def valid(rule):
    return all(math.sqrt(D) / per_axis(k, rule) <= 2 ** -k for k in range(1, 400))


def chain(m, M, rule="min"):
    c = math.sqrt(m)
    s = sum(2 ** -k * math.sqrt(math.log(per_axis(k, rule) ** D)) for k in range(1, M + 1))
    return c * 2 ** -M / math.sqrt(m) + 6 * c / m * s


def best_M(m, rule="min"):
    k = 0
    while 6 * math.sqrt(math.log(per_axis(k + 1, rule) ** D)) <= math.sqrt(m):
        k += 1
    return k


def conf(m, delta):
    return math.sqrt(2 * math.log(2 / delta) / m)


def gap(m, M, delta, rule="min"):
    return 2 * chain(m, M, rule) + conf(m, delta)


CLOSED = 6 * (math.sqrt(D * math.log(2 * math.sqrt(D))) + 2 * math.sqrt(D))


def closed_gap(m, delta):
    return 2 * CLOSED / math.sqrt(m) + conf(m, delta)


def fewest(eps, delta, rule="min", step=1):
    m = 100
    while gap(m, max(1, best_M(m, rule)), delta, rule) > eps:
        m += step
    return m


def measured_R(m, vectors=2000, seed=27):
    rng = random.Random(seed)
    half = m // 2
    total = 0.0
    for _ in range(vectors):
        s1 = 2 * bin(rng.getrandbits(half)).count("1") - half
        s2 = 2 * bin(rng.getrandbits(m - half)).count("1") - (m - half)
        total += math.sqrt(s1 * s1 / half + s2 * s2 / (m - half))
    return math.sqrt(m) * total / vectors / m


def act1():
    sizes = {f"c/{2 ** k}": per_axis(k, "min") ** D for k in range(1, 7)}
    return {"sizes": sizes, "ratio_8_16": sizes["c/16"] / sizes["c/8"], "per_axis_16": 16 * math.sqrt(D)}


def act2_prediction():
    base = fewest(EPS_PROSE, DELTA_PROSE)
    strict = fewest(EPS_PROSE, 0.001)
    base100 = fewest(EPS_PROSE, DELTA_PROSE, step=100)
    strict100 = fewest(EPS_PROSE, 0.001, step=100)
    return {"base": base, "strict": strict, "base100": base100, "strict100": strict100,
            "more": strict / base - 1, "conf_root": [math.sqrt(2 * math.log(2 / DELTA_PROSE)), math.sqrt(2 * math.log(2 / 0.001))]}


def cases():
    out = []
    for case in CASES:
        f = fewest(case["eps"], case["delta"])
        top = math.floor(f * 1.02)
        assert all(gap(m, best_M(m), case["delta"]) <= case["eps"] for m in range(f, top + 1))
        assert f < 0.9 * case["budget"]
        assert fewest(case["eps"], case["delta"], "round") > top
        assert gap(1000, 1, case["delta"]) > case["eps"]
        closed_needed = next(m for m in range(100, 10 ** 6) if closed_gap(m, case["delta"]) <= case["eps"])
        assert closed_needed > case["budget"]
        out.append({**case, "fewest": f, "top": top, "depth": best_M(f), "depth_top": best_M(top),
                    "gap": gap(f, best_M(f), case["delta"]), "closed_needed": closed_needed})
    return out


def probes():
    rows = []
    for m, M, rule, delta in [(1000, 1, "min", 0.05), (9900, 197, "min", 0.05), (12000, 6, "min", 0.05),
                              (12000, 7, "min", 0.05), (8160, 163, "min", 0.01), (8160, 163, "round", 0.01),
                              (8200, 120, "min", 0.01), (5000, 100, "naive", 0.05)]:
        rows.append({"m": m, "M": M, "rule": rule, "delta": delta, "best": best_M(m, rule),
                     "chain": chain(m, M, rule), "gap": gap(m, M, delta, rule), "closed": closed_gap(m, delta)})
    return rows


if __name__ == "__main__":
    assert valid("min") and valid("round") and not valid("naive")
    data = {"act1": act1(), "act2_prediction": act2_prediction(), "cases": cases(), "probes": probes(),
            "closed_constant": CLOSED, "measured": {m: measured_R(m) for m in (1000, 9900)}}
    Path(__file__).with_name("lab_data.json").write_text(json.dumps(data, indent=1) + "\n")
    print("act 1:", data["act1"]["sizes"], round(data["act1"]["ratio_8_16"], 3), round(data["act1"]["per_axis_16"], 3))
    p = data["act2_prediction"]
    print("act 2 prediction:", p["base"], p["strict"], f"{p['more']:.1%}", p["base100"], p["strict100"], [round(t, 3) for t in p["conf_root"]])
    for c in data["cases"]:
        print(c["name"], c["eps"], c["delta"], c["budget"], c["fewest"], c["top"], c["depth"], c["depth_top"], round(c["gap"], 4), c["closed_needed"])
    for r in data["probes"]:
        print(r["m"], r["M"], r["rule"], r["delta"], r["best"], round(r["chain"], 4), round(r["gap"], 4), round(r["closed"], 4))
    print("closed constant", round(CLOSED, 2), "measured", {k: round(v, 4) for k, v in data["measured"].items()})
