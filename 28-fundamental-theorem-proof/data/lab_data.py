import json
import sys
from math import ceil, comb, e, exp, log, sqrt
from pathlib import Path

from figures import vote_fail

FILES = [
    {"d": 2, "eps": 0.1, "delta": 0.05, "cards": [
        ("noisy", 500), ("clean", 3000), ("clean", 20), ("noisy", 200), ("noisy", 3000), ("noisy", 150, 0.01), ("noisy", 600000)]},
    {"d": 6, "eps": 0.2, "delta": 0.05, "cards": [
        ("noisy", 400000), ("noisy", 15), ("noisy", 5000), ("noisy", 45), ("clean", 400), ("clean", 3000), ("noisy", 35, 0.01)]},
]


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


def first(ok, lo):
    hi = lo
    while not ok(hi):
        hi *= 2
    while lo < hi:
        mid = (lo + hi) // 2
        if ok(mid):
            hi = mid
        else:
            lo = mid + 1
    return lo


def beams_wrong(m, d, rho):
    q = 1 / d
    return sum(comb(m, n) * q**n * (1 - q) ** (m - n) * vote_fail(n, rho) for n in range(m + 1))


def beams_floor(m, d, rho):
    return max(0.0, (1 - sqrt(2 * rho**2 * m / d)) / 2)


def file_row(f):
    d, eps, delta = f["d"], f["eps"], f["delta"]
    x = {
        "floor": round(floor_conf(eps, delta), 4),
        "noisy": ceil(m_noisy(eps, delta, d)),
        "clean": ceil(m_clean(eps, delta, d)),
        "two": first(lambda m: vote_fail(m, eps) <= delta, 1),
        "netProved": first(lambda m: eps * m >= 8 and log(2) + d * log(2 * e * m / d) - eps * m / 4 <= log(delta), d + 1),
        "gapProved": first(lambda m: sqrt(8 * d * log(e * m / d) / m) + sqrt(2 * log(4 / delta) / m) <= eps / 2, d + 1),
    }
    stamps = []
    for card in f["cards"]:
        line, n = card[0], card[1]
        dl = card[2] if len(card) > 2 else delta
        need = ceil((m_clean if line == "clean" else m_noisy)(eps, dl, d))
        if n >= need:
            stamps.append("sign")
        elif line == "noisy" and (n < floor_conf(eps, dl) or (n <= 400 and vote_fail(n, eps) > dl)):
            stamps.append("reject")
        else:
            stamps.append("open")
    return {"fences": x, "stamps": stamps}


def build():
    files = [file_row(f) for f in FILES]
    act1 = {
        "one": {str(m): round(vote_fail(m, 0.1), 4) for m in (0, 10, 60, 80, 268, 269, 300, 400)},
        "one_floor": {str(m): round(floor_bound(m, 0.1), 4) for m in (10, 60, 80, 81)},
        "ten": {str(m): round(beams_wrong(m, 10, 0.2), 4) for m in (0, 10, 30, 100, 400)},
        "ten_floor": {str(m): round(beams_floor(m, 10, 0.2), 4) for m in (10, 30, 100)},
    }
    first_safe = next(m for m in range(1, 1000) if vote_fail(m, 0.1) <= 0.05)
    return {"files": files, "act1": act1, "first_safe": first_safe}


if __name__ == "__main__":
    out = Path(__file__).with_name("lab.json")
    data = build()
    text = json.dumps(data, indent=1) + "\n"
    if "--check" in sys.argv:
        same = out.read_text() == text
        print("lab.json matches" if same else "lab.json DIFFERS")
        sys.exit(0 if same else 1)
    out.write_text(text)
    for row in data["files"]:
        print(row)
    print("act1", data["act1"])
    print("first m with failure at most 0.05:", data["first_safe"])
