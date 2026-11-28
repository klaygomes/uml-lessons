import json
import math
import random
from fractions import Fraction
from itertools import product
from pathlib import Path

HERE = Path(__file__).resolve().parent
OUT = HERE / "lab.json"
VOCABS = (50, 50_000)
M_GRID = (10, 20, 50, 100, 200, 400, 1000, 2000)
DRAWS = 300
PROSE_M = 400
EXTRA_SEED = {50: 60, 50_000: 61}
DRAW_SEED = {50: 7000, 50_000: 8000}
TOY = ((0, 0, 1, 0, 0, 0), (0, 1, 1, 0, 1, 0), (1, 0, 0, 1, 0, 0))

D, DELTA, MENU_SIZE, TARGET, BUDGET = 50_000, 0.05, 8, 0.15, 50_000
M_MIN, M_STEP, WINDOW, TRIES = 1_000, 100, 0.02, 3
BS = (1, 2, 4, 8)
DEFAULT = ("l1", 4, 20_000)
CASES = [
    {"name": "the main filter", "words": 25,
     "l2": (0.25, 0.035, 0.008, 0.004), "l1": (0.40, 0.12, 0.03, 0.01)},
    {"name": "the subject-line filter", "words": 4,
     "l2": (0.30, 0.11, 0.042, 0.02), "l1": (0.45, 0.16, 0.07, 0.03)},
    {"name": "the newsletter filter", "words": 400,
     "l2": (0.12, 0.04, 0.02, 0.01), "l1": (0.20, 0.045, 0.025, 0.012)},
    {"name": "the forum-digest filter", "words": 100,
     "l2": (0.07, 0.03, 0.012, 0.006), "l1": (0.075, 0.055, 0.02, 0.008)},
    {"name": "the chat filter", "words": 16,
     "l2": (0.28, 0.045, 0.015, 0.008), "l1": (0.44, 0.15, 0.05, 0.02)},
]


def message(rng, d):
    return rng.sample(range(d), rng.randint(5, 25))


def prose_run():
    rng = random.Random(5)
    sets, l2, l1 = {}, {}, {}
    for d in VOCABS:
        S = [message(rng, d) for _ in range(PROSE_M)]
        t2 = t1 = 0.0
        for _ in range(DRAWS):
            v = {}
            for x in S:
                s = rng.choice((-1, 1))
                for j in x:
                    v[j] = v.get(j, 0) + s
            t2 += math.sqrt(sum(c * c for c in v.values())) / PROSE_M
            t1 += max(abs(c) for c in v.values()) / PROSE_M
        sets[d], l2[d], l1[d] = S, t2 / DRAWS, t1 / DRAWS
    return sets, l2, l1


def pool(sets, d):
    rng = random.Random(EXTRA_SEED[d])
    return sets[d] + [message(rng, d) for _ in range(max(M_GRID) - PROSE_M)]


def estimate(S, rng):
    m, t2, t1 = len(S), 0.0, 0.0
    for _ in range(DRAWS):
        v = {}
        for x in S:
            s = rng.choice((-1, 1))
            for j in x:
                v[j] = v.get(j, 0) + s
        t2 += math.sqrt(sum(c * c for c in v.values())) / m
        t1 += max(abs(c) for c in v.values()) / m
    return t2 / DRAWS, t1 / DRAWS


def curves(sets, l2p, l1p):
    out = {}
    for d in VOCABS:
        P = pool(sets, d)
        rows = []
        for m in M_GRID:
            S = P[:m]
            if m == PROSE_M:
                e2, e1 = l2p[d], l1p[d]
            else:
                e2, e1 = estimate(S, random.Random(DRAW_SEED[d] + m))
            words = sum(len(x) for x in S)
            rows.append({"m": m, "l2": e2, "l1": e1, "jensen": math.sqrt(words) / m,
                         "worst": max(math.sqrt(len(x)) for x in S) / math.sqrt(m),
                         "l1_bound": math.sqrt(2 * math.log(2 * d) / m)})
        out[str(d)] = {"head": [sorted(x) for x in P[:3]], "extra_head": sorted(P[PROSE_M]), "rows": rows}
    return out


def toy_exact():
    signs = list(product((-1, 1), repeat=6))
    total = sum(max(sum(s * a for s, a in zip(sig, v)) for v in TOY) for sig in signs)
    return Fraction(total, len(signs) * 6)


CONF = math.sqrt(2 * math.log(2 * MENU_SIZE / DELTA))
L1_UNIT = math.sqrt(2 * math.log(2 * D))


def complexity_coef(norm, B, words):
    return 2 * B * math.sqrt(words) if norm == "l2" else 2 * B * L1_UNIT


def certificate(norm, B, words, ramp, m):
    return ramp + complexity_coef(norm, B, words) / math.sqrt(m) + CONF / math.sqrt(m)


def fewest(norm, B, words, ramp):
    if ramp >= TARGET:
        return None
    m = max(1, int(((complexity_coef(norm, B, words) + CONF) / (TARGET - ramp)) ** 2) - 3)
    while certificate(norm, B, words, ramp, m) > TARGET:
        m += 1
    return m


def vc_route(m):
    log_tau = 2 * m * math.log(2) if 2 * m < D else D * math.log(2 * math.e * m / D)
    return (4 + 2 * math.sqrt(log_tau)) / (DELTA * math.sqrt(2 * m))


def act2():
    cases = []
    for k, c in enumerate(CASES):
        rows = []
        for norm in ("l2", "l1"):
            for B, ramp in zip(BS, c[norm]):
                rows.append({"norm": norm, "B": B, "ramp": ramp,
                             "at_budget": certificate(norm, B, c["words"], ramp, BUDGET),
                             "fewest": fewest(norm, B, c["words"], ramp)})
        for B in BS:
            assert c["l1"][BS.index(B)] >= c["l2"][BS.index(B)]
        passing = [r for r in rows if r["fewest"] is not None and r["fewest"] <= BUDGET]
        assert len(passing) == 1, (k, passing)
        win = passing[0]
        others = sorted(r["fewest"] for r in rows if r is not win and r["fewest"] is not None)
        lo, hi = win["fewest"], math.floor(win["fewest"] * (1 + WINDOW))
        stops = [m for m in range(M_MIN, BUDGET + 1, M_STEP) if lo <= m <= hi]
        dn, dB, dm = DEFAULT
        cases.append({"k": k, "name": c["name"], "words": c["words"], "rows": rows,
                      "winner": {"norm": win["norm"], "B": win["B"], "fewest": lo, "window_top": hi,
                                 "slider_stops": len(stops), "next_best": others[0] if others else None},
                      "default": certificate(dn, dB, c["words"], c[dn][BS.index(dB)], dm)})
        assert cases[-1]["default"] > TARGET
        assert 5_000 < lo < 48_000 and stops
    slider = [vc_route(m) for m in range(M_MIN, BUDGET + 1, M_STEP)]
    menu_free = certificate("l2", 2, 25, 0.035, BUDGET) - CONF / math.sqrt(BUDGET) + math.sqrt(2 * math.log(2 / DELTA) / BUDGET)
    return {"conf_coef": CONF, "l1_unit": L1_UNIT, "cases": cases,
            "vc": {"at_budget": vc_route(BUDGET), "min_on_slider": min(slider), "max_on_slider": max(slider)},
            "case0_without_menu": menu_free,
            "prediction": certificate("l2", 4, 25, 0.008, BUDGET)}


def main():
    sets, l2p, l1p = prose_run()
    out = {"prose": {"l2": {str(d): l2p[d] for d in VOCABS}, "l1": {str(d): l1p[d] for d in VOCABS},
                     "head": {str(d): [sorted(x) for x in sets[d][:3]] for d in VOCABS}},
           "curves": curves(sets, l2p, l1p), "toy": float(toy_exact()), "toy_fraction": str(toy_exact()),
           "act2": act2()}
    OUT.write_text(json.dumps(out, indent=1) + "\n", encoding="utf-8")
    p = out["prose"]
    print("prose l2", {d: round(v, 4) for d, v in p["l2"].items()}, "l1", {d: round(v, 4) for d, v in p["l1"].items()})
    for d, c in out["curves"].items():
        print(d, [(r["m"], round(r["l2"], 4), round(r["l1"], 4), round(r["jensen"], 4)) for r in c["rows"]])
    print("toy", out["toy_fraction"], round(out["toy"], 4))
    a = out["act2"]
    print("prediction", round(a["prediction"], 4), "vc", {k: round(v, 1) for k, v in a["vc"].items()},
          "without menu", round(a["case0_without_menu"], 4))
    for c in a["cases"]:
        print(c["k"], c["name"], c["words"], c["winner"], "default", round(c["default"], 4))
        print("   ", [(r["norm"], r["B"], round(r["at_budget"], 4), r["fewest"]) for r in c["rows"]])


if __name__ == "__main__":
    main()
