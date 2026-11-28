import itertools
import json
import math
import random
from pathlib import Path

HERE = Path(__file__).resolve().parent
S = [((0.8, 0.2), 1), ((0.6, 0.6), 1), ((0.9, 0.4), 1),
     ((0.1, 0.9), -1), ((0.4, 0.8), -1), ((0.7, 0.3), -1)]
RUNS = 100
RHO = 1.0
WINDOW = 1.05
NIGHTS = 3
ACT1_ETAS = (0.01, 0.05, 0.1, 0.2, 1, 5)
ACT1_TS = (100, 250, 1000, 4000, 10000)
ROUNDS = [
    {"name": "Tuesday", "lam": 0.05, "eps": 0.05, "budget": 10000},
    {"name": "Wednesday", "lam": 0.2, "eps": 0.02, "budget": 6000},
    {"name": "Thursday", "lam": 0.01, "eps": 0.05, "budget": 48000},
    {"name": "Friday", "lam": 0.02, "eps": 0.05, "budget": 25000},
]
PREDICT = {"lam": 0.1, "eps": 0.05}


def dot(u, v):
    return u[0] * v[0] + u[1] * v[1]


def objective(w, lam):
    fit = sum(max(0.0, 1 - y * dot(w, x)) for x, y in S) / 6
    return lam / 2 * dot(w, w) + fit


def minimizer(lam):
    rows = [(y * x[0], y * x[1]) for x, y in S]
    cands = []
    for active in itertools.product((0, 1), repeat=6):
        c = [sum(r[j] for r, a in zip(rows, active) if a) / 6 for j in (0, 1)]
        cands.append((c[0] / lam, c[1] / lam))
        for i, a in enumerate(rows):
            n2 = dot(a, a)
            p = (a[0] / n2, a[1] / n2)
            d = (-a[1], a[0])
            t = (dot(c, d) / lam - dot(p, d)) / dot(d, d)
            cands.append((p[0] + t * d[0], p[1] + t * d[1]))
    for a, b in itertools.combinations(rows, 2):
        det = a[0] * b[1] - a[1] * b[0]
        if abs(det) > 1e-12:
            cands.append(((b[1] - a[1]) / det, (a[0] - b[0]) / det))
    best = min(cands, key=lambda w: objective(w, lam))
    return best, objective(best, lam)


def certificate(lam, T, rho=RHO):
    return 2 * rho ** 2 * (1 + math.log(T)) / (lam * T)


def t_min(lam, eps):
    hi = 1
    while certificate(lam, hi) > eps:
        hi *= 2
    lo = max(1, hi // 2)
    while hi - lo > 1:
        mid = (lo + hi) // 2
        if certificate(lam, mid) > eps:
            lo = mid
        else:
            hi = mid
    return hi if certificate(lam, lo) > eps else lo


def run(lam, T_list, eta, seed):
    rng = random.Random(seed)
    w0, w1, s0, s1, longest = 0.0, 0.0, 0.0, 0.0, 0.0
    out, marks = {}, set(T_list)
    for t in range(1, max(T_list) + 1):
        s0 += w0
        s1 += w1
        x, y = rng.choice(S)
        g0 = lam * w0
        g1 = lam * w1
        if y * (w0 * x[0] + w1 * x[1]) < 1:
            g0 -= y * x[0]
            g1 -= y * x[1]
        longest = max(longest, math.hypot(g0, g1))
        step = eta if eta else 1 / (lam * t)
        w0 -= step * g0
        w1 -= step * g1
        if t in marks:
            out[t] = ((s0 / t, s1 / t), (w0, w1), longest)
    return out


def summary(lam, T_list, eta, f_star):
    rows = {T: {"avg": [], "last": [], "longest": 0.0} for T in T_list}
    for k in range(RUNS):
        for T, (avg, last, longest) in run(lam, T_list, eta, k).items():
            rows[T]["avg"].append(objective(avg, lam) - f_star)
            rows[T]["last"].append(objective(last, lam) - f_star)
            rows[T]["longest"] = max(rows[T]["longest"], longest)
    return {str(T): {"mean": sum(r["avg"]) / RUNS, "worst": max(r["avg"]), "lastMean": sum(r["last"]) / RUNS,
                     "longest": r["longest"]} for T, r in rows.items()}


def main():
    stars = {}
    for lam in sorted({PREDICT["lam"]} | {r["lam"] for r in ROUNDS}, reverse=True):
        w, f = minimizer(lam)
        rng = random.Random(7)
        assert all(objective((w[0] + rng.gauss(0, 0.01), w[1] + rng.gauss(0, 0.01)), lam) >= f - 1e-12 for _ in range(20000))
        stars[str(lam)] = {"w": list(w), "f": f}
    f01 = stars["0.1"]["f"]
    act1 = {"const": {str(e): summary(0.1, ACT1_TS, e, f01) for e in ACT1_ETAS},
            "shrink": summary(0.1, ACT1_TS, None, f01)}
    rounds = []
    for r in ROUNDS:
        tm = t_min(r["lam"], r["eps"])
        top = min(r["budget"], math.floor(WINDOW * tm))
        fs = stars[str(r["lam"])]["f"]
        meas = summary(r["lam"], (tm, top, r["budget"]), None, fs)
        rounds.append({**r, "tmin": tm, "top": top, "certTmin": certificate(r["lam"], tm),
                       "certBudget": certificate(r["lam"], r["budget"]), "measured": meas})
    seed0 = run(0.1, (1000,), None, 0)[1000][1]
    predict = {**PREDICT, "tmin": t_min(PREDICT["lam"], PREDICT["eps"]),
               "certs": {str(T): certificate(PREDICT["lam"], T) for T in (2000, 3685, 6000, 10000)}}
    data = {"S": [[list(x), y] for x, y in S], "runs": RUNS, "rho": RHO, "window": WINDOW, "nights": NIGHTS,
            "stars": stars, "rounds": rounds, "predict": predict, "act1": act1, "seed0Last1000": list(seed0),
            "start": objective((1.0, -1.0), 0.1)}
    (HERE / "lab-data.js").write_text("window.LAB_DATA = " + json.dumps(data, ensure_ascii=False) + ";\n", encoding="utf-8")
    r4 = lambda v: round(v, 4)
    print("f* by λ:", {k: (round(v["w"][0], 4), round(v["w"][1], 4), round(v["f"], 6)) for k, v in stars.items()})
    print("start gap at (1, −1):", r4(data["start"] - f01), "seed 0 last iterate after 1,000:", [round(c, 3) for c in seed0])
    for e, rows in act1["const"].items():
        print("act 1 constant", e, [r4(rows[str(T)]["mean"]) for T in (250, 1000, 4000, 10000)], "longest", round(max(v["longest"] for v in rows.values()), 3))
    sh = act1["shrink"]
    print("act 1 1/(λt) mean", [r4(sh[str(T)]["mean"]) for T in (250, 1000, 4000, 10000)])
    print("act 1 1/(λt) worst", [r4(sh[str(T)]["worst"]) for T in ACT1_TS], "last", [r4(sh[str(T)]["lastMean"]) for T in ACT1_TS],
          "longest", round(sh["10000"]["longest"], 3))
    for r in rounds:
        m = r["measured"]
        print(r["name"], r["lam"], r["eps"], r["budget"], "tmin", r["tmin"], "top", r["top"], "cert at tmin", round(r["certTmin"], 7),
              "at tmin-1", round(certificate(r["lam"], r["tmin"] - 1), 7), "at budget", r4(r["certBudget"]),
              "measured tmin", r4(m[str(r["tmin"])]["mean"]), r4(m[str(r["tmin"])]["worst"]),
              "budget", r4(m[str(r["budget"])]["mean"]), r4(m[str(r["budget"])]["worst"]))
    print("prediction", predict["tmin"], {k: round(v, 7) for k, v in predict["certs"].items()})
    for T in (2000, 3000, 3685, 3800, 4000, 6000, 10000):
        print("cert λ=0.1 T", T, r4(certificate(0.1, T)))


if __name__ == "__main__":
    main()
