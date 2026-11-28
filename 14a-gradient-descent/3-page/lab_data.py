import json
import math
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "data"))
from figures_data import S, f_log, gd, L_hinge

L_STAR = 163 / 336
CASES = [
    {"name": "Monday’s crypto wave", "B": 5, "eps": 0.08, "rate": 900, "hours": 5},
    {"name": "Tuesday’s fake invoices", "B": 4, "eps": 0.06, "rate": 1000, "hours": 6},
    {"name": "Wednesday’s gift cards", "B": 6, "eps": 0.08, "rate": 750, "hours": 8},
    {"name": "Thursday’s parcel scam", "B": 3.5, "eps": 0.05, "rate": 700, "hours": 8},
    {"name": "Friday’s tax refunds", "B": 5, "eps": 0.04, "rate": 2000, "hours": 9},
    {"name": "Saturday’s lottery mail", "B": 6, "eps": 0.05, "rate": 1500, "hours": 12},
]
MARGIN = 1.02
CHAOTIC = (50, 100, 200)
RUNS = 100


def mulberry32(seed):
    a = seed & 0xFFFFFFFF

    def imul(x, y):
        return (x * y) & 0xFFFFFFFF

    def nxt():
        nonlocal a
        a = (a + 0x6D2B79F5) & 0xFFFFFFFF
        t = a
        t = imul(t ^ (t >> 15), t | 1)
        t ^= (t + imul(t ^ (t >> 7), t | 61)) & 0xFFFFFFFF
        return ((t ^ (t >> 14)) & 0xFFFFFFFF) / 4294967296

    return nxt


def sgd_hinge(T, eta, seed):
    r = mulberry32(seed)
    w0 = w1 = s0 = s1 = 0.0
    for _ in range(T):
        s0 += w0
        s1 += w1
        (x0, x1), y = S[min(5, int(r() * 6))]
        if y * (w0 * x0 + w1 * x1) < 1:
            w0 += eta * y * x0
            w1 += eta * y * x1
    return s0 / T, s1 / T


def measure(T, eta, ci):
    ex = [L_hinge(sgd_hinge(T, eta, (ci + 1) * 7919 + k)) - L_STAR for k in range(RUNS)]
    return sum(ex) / RUNS, max(ex)


def certificate(B, eta, T):
    return B * B / (2 * eta * T) + eta / 2


def window(B, eps, T):
    disc = eps * eps - B * B / T
    return None if disc < 0 else (eps - math.sqrt(disc), eps + math.sqrt(disc))


def main():
    ws = gd(1.0, 20000)
    w_star = ws[-1]
    f_star = f_log(w_star)
    print("w*", [round(c, 4) for c in w_star], "f*", round(f_star, 5), "norm", round(math.hypot(*w_star), 3))
    print("act 1: eta, T, gap of average, gap of last")
    for eta in (0.01, 0.1, 0.5, 2, 10, 50, 200):
        walk = gd(eta, 100)
        avg = [sum(w[j] for w in walk[:100]) / 100 for j in (0, 1)]
        print(f"  {eta:>6} 100 {f_log(avg) - f_star:.4f} {f_log(walk[100]) - f_star:.4f} avg {avg[0]:.2f},{avg[1]:.2f}")
    print("act 2 prediction: B = 10, eps = 0.05 needs", math.ceil(round(10 ** 2 / 0.05 ** 2, 9)))
    cases = []
    for ci, c in enumerate(CASES):
        B, eps = c["B"], c["eps"]
        budget = c["rate"] * c["hours"]
        t_min = math.ceil(round(B * B / (eps * eps), 9))
        eta_best = B / math.sqrt(t_min)
        lo, hi = window(B, eps, t_min)
        t_top = math.floor(MARGIN * t_min)
        lo2, hi2 = window(B, eps, t_top)
        mean, worst = measure(t_min, eta_best, ci)
        print(f"  {c['name']}: B {B} eps {eps} budget {budget} T_min {t_min} eta* {eta_best:.4f} "
              f"window@T_min [{lo:.4f}, {hi:.4f}] T up to {t_top} window [{lo2:.4f}, {hi2:.4f}] "
              f"ships after {t_min / c['rate']:.2f} h, measured mean {mean:.4f} worst {worst:.4f}")
        assert t_min <= budget and certificate(B, eta_best, t_min) <= eps + 1e-12
        cases.append({**c, "budget": budget, "tmin": t_min})
    print("default eta 1, T 1000, B 5:", round(certificate(5, 1, 1000), 4))
    walks = {str(eta): [[round(c, 9) for c in w] for w in gd(eta, 2500)] for eta in CHAOTIC}
    data = {"fStar": f_star, "wStar": list(w_star), "lStar": L_STAR, "walks": walks,
            "margin": MARGIN, "runs": RUNS, "cases": cases}
    (HERE / "lab-data.js").write_text("window.LAB_DATA = " + json.dumps(data, ensure_ascii=False) + ";\n", encoding="utf-8")


if __name__ == "__main__":
    main()
