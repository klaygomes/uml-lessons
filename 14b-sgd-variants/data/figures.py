import json
import math
from pathlib import Path

B, RHO, LAM = 5.0, 1.0, 0.1


def project(w, radius=1.0):
    n = math.hypot(*w)
    return tuple(c * min(1.0, radius / n) for c in w)


def norm(u):
    return math.hypot(*u)


def sub(a, b):
    return (a[0] - b[0], a[1] - b[1])


def angle_deg(a, b):
    c = (a[0] * b[0] + a[1] * b[1]) / (norm(a) * norm(b))
    return math.degrees(math.acos(c))


def convex_rate(T):
    return B * RHO / math.sqrt(T)


def strong_rate(T):
    return RHO ** 2 * (1 + math.log(T)) / (2 * LAM * T)


def halving_T(rate, T0):
    target = rate(T0) / 2
    lo, hi = T0, T0
    while rate(hi) > target:
        hi *= 2
    while hi - lo > 1:
        mid = (lo + hi) // 2
        if rate(mid) > target:
            lo = mid
        else:
            hi = mid
    return hi


w = (1.5, 2.0)
v = project(w)
u = (-0.5, 0.6)
projection = {
    "w": w,
    "v": [round(c, 6) for c in v],
    "u": u,
    "u_norm": round(norm(u), 4),
    "w_minus_u": round(norm(sub(w, u)), 4),
    "v_minus_u": round(norm(sub(v, u)), 4),
    "w_minus_u_sq": round(norm(sub(w, u)) ** 2, 4),
    "v_minus_u_sq": round(norm(sub(v, u)) ** 2, 4),
    "angle_at_v": round(angle_deg(sub(w, v), sub(u, v)), 2),
}

T0 = 1000
rates = {
    "B": B, "rho": RHO, "lam": LAM,
    "convex": {str(T): round(convex_rate(T), 6) for T in (100, 1000, 2500, 4000, 10000, 100000)},
    "strong": {str(T): round(strong_rate(T), 6) for T in (100, 1000, 10000, 100000)},
    "T0": T0,
    "convex_half_T": halving_T(convex_rate, T0),
    "strong_half_T": halving_T(strong_rate, T0),
}
rates["convex_half_factor"] = round(rates["convex_half_T"] / T0, 3)
rates["strong_half_factor"] = round(rates["strong_half_T"] / T0, 3)
rates["strong_half_value"] = round(strong_rate(rates["strong_half_T"]), 6)

out = {"projection": projection, "rates": rates}
Path(__file__).with_name("figures.json").write_text(json.dumps(out, indent=2) + "\n")
print(json.dumps(out, indent=2))
