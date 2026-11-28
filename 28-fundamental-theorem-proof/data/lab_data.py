import json
import sys
from math import ceil, comb, e, exp, log, sqrt
from pathlib import Path

from figures import vote_fail

CASES = [
    {"d": 2, "eps": 0.1, "delta": 0.05, "cap": 600_000},
    {"d": 2, "eps": 0.15, "delta": 0.05},
    {"d": 6, "eps": 0.2, "delta": 0.05},
    {"d": 4, "eps": 0.15, "delta": 0.05},
    {"d": 2, "eps": 0.12, "delta": 0.1},
    {"d": 4, "eps": 0.2, "delta": 0.02},
    {"d": 6, "eps": 0.15, "delta": 0.1},
    {"d": 2, "eps": 0.2, "delta": 0.01},
]
MARGIN = 0.02
SLIDER = (10, 1_000_000)


def floor_conf(eps, delta):
    return log(1 / (4 * delta)) / (2 * eps**2)


def floor_bound(m, eps):
    return (1 - sqrt(1 - exp(-2 * m * eps**2))) / 2


def m_uc(eps, delta, d):
    return (64 * d * log(64 / eps**2) + 16 * log(4 / delta)) / eps**2


def m_noisy(eps, delta, d):
    return m_uc(eps / 2, delta, d)


def m_clean(eps, delta, d):
    return 8 / eps * (2 * d * log(16 * e / eps) + log(2 / delta))


def m_clean_step(eps, delta, d):
    return 8 / eps * (d * log(16 / eps) + log(2 / delta))


def shape_noisy(eps, delta, d):
    return (d + log(1 / delta)) / eps**2


def shape_clean(eps, delta, d):
    return (d * log(1 / eps) + log(1 / delta)) / eps


def beams_wrong(m, d, rho):
    q = 1 / d
    return sum(comb(m, n) * q**n * (1 - q) ** (m - n) * vote_fail(n, rho) for n in range(m + 1))


def beams_floor(m, d, rho):
    return max(0.0, (1 - sqrt(2 * rho**2 * m / d)) / 2)


def case_row(c):
    d, eps, delta = c["d"], c["eps"], c["delta"]
    noisy, clean = ceil(m_noisy(eps, delta, d)), ceil(m_clean(eps, delta, d))
    cap = c.get("cap") or ceil(1.1 * noisy / 10_000) * 10_000
    return {
        "d": d, "eps": eps, "delta": delta, "cap": cap,
        "floor": round(floor_conf(eps, delta), 4), "floor_int": ceil(floor_conf(eps, delta)),
        "noisy": noisy, "noisy_max": int(noisy * (1 + MARGIN)),
        "clean": clean, "clean_max": int(clean * (1 + MARGIN)),
        "uc": round(m_uc(eps, delta, d), 2), "clean_step": round(m_clean_step(eps, delta, d), 2),
        "shape_noisy": round(shape_noisy(eps, delta, d)), "shape_clean": round(shape_clean(eps, delta, d)),
    }


def build():
    cases = [case_row(c) for c in CASES]
    for c in cases:
        assert SLIDER[0] * 10 < c["clean"] < c["noisy"] < SLIDER[1] / 1.2, c
        assert c["noisy"] + c["clean_max"] <= c["cap"] < 2 * c["noisy"], c
        assert c["shape_noisy"] < c["floor_int"] * 20 and c["shape_noisy"] < c["noisy"], c
    act1 = {
        "one": {str(m): round(vote_fail(m, 0.1), 4) for m in (0, 10, 60, 80, 268, 269, 300, 400)},
        "one_floor": {str(m): round(floor_bound(m, 0.1), 4) for m in (10, 60, 80, 81)},
        "ten": {str(m): round(beams_wrong(m, 10, 0.2), 4) for m in (0, 10, 30, 100, 400)},
        "ten_floor": {str(m): round(beams_floor(m, 10, 0.2), 4) for m in (10, 30, 100)},
    }
    first_safe = next(m for m in range(1, 1000) if vote_fail(m, 0.1) <= 0.05)
    return {"cases": cases, "act1": act1, "first_safe": first_safe,
            "predict2": {"m": 60, "floor": round(floor_bound(60, 0.1), 4), "vote": round(vote_fail(60, 0.1), 4)}}


if __name__ == "__main__":
    out = Path(__file__).with_name("lab.json")
    data = build()
    text = json.dumps(data, indent=1) + "\n"
    if "--check" in sys.argv:
        same = out.read_text() == text
        print("lab.json matches" if same else "lab.json DIFFERS")
        sys.exit(0 if same else 1)
    out.write_text(text)
    for c in data["cases"]:
        print(c["d"], c["eps"], c["delta"], "cap", c["cap"], "floor", c["floor"], "noisy", c["noisy"], "clean", c["clean"],
              "uc", c["uc"], "step", c["clean_step"], "shapes", c["shape_noisy"], c["shape_clean"])
    print("act1", data["act1"])
    print("first m with failure at most 0.05:", data["first_safe"], "predict2", data["predict2"])
