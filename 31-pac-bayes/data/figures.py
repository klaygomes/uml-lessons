import json
import random
from math import exp, log, sqrt
from pathlib import Path

M, DELTA = 650, 0.05
BAND, INSIDE = (0.55, 0.65), 0.99
RULES = [0.50, 0.55, 0.60, 0.65, 0.70]
PRIOR = [0.1, 0.2, 0.4, 0.2, 0.1]
COMMITTEE = [0, 0, 0.6, 0.4, 0]


def week(seed=2026, m=M):
    rng, S = random.Random(seed), []
    for _ in range(m):
        s = rng.random()
        S.append((s, int(s >= 0.62) ^ (rng.random() < 0.02)))
    return S


def window_risk(S, a, b):
    total = 0.0
    for s, y in S:
        if y == 1:
            total += max(0.0, b - max(a, s))
        else:
            total += max(0.0, min(b, s) - a)
    return total / ((b - a) * len(S))


def prior_pieces(a, b):
    cuts = sorted({a, b, *[c for c in BAND if a < c < b]})
    out = []
    for lo, hi in zip(cuts, cuts[1:]):
        mid = (lo + hi) / 2
        dens = INSIDE / (BAND[1] - BAND[0]) * (BAND[0] <= mid <= BAND[1]) + (1 - INSIDE)
        out.append((hi - lo, dens))
    return out


def window_price(a, b):
    w = b - a
    return sum(L / w * log((1 / w) / d) for L, d in prior_pieces(a, b))


def margin(D, m=M, delta=DELTA):
    return sqrt((D + log(m / delta)) / (2 * (m - 1)))


def window_at(width, centre=0.62):
    c = min(centre, BAND[1] - width / 2)
    return c - width / 2, c + width / 2


def tradeoff(S):
    rows = []
    n = 60
    for i in range(n + 1):
        width = 10 ** (-1 - 2 * i / n)
        a, b = window_at(width)
        L, D = window_risk(S, a, b), window_price(a, b)
        rows.append({"width": width, "L": round(L, 5), "D": round(D, 4),
                     "margin": round(margin(D), 5), "cert": round(L + margin(D), 5)})
    best = min(rows, key=lambda r: r["cert"])
    return rows, best


def table(S):
    out = {}
    for name, width in [("band", 0.1), ("w04", 0.04), ("w02", 0.02), ("w01", 0.01), ("w001", 0.001)]:
        a, b = window_at(width)
        L, D = window_risk(S, a, b), window_price(a, b)
        out[name] = [round(L, 4), round(D, 4), round(L + margin(D), 4)]
    return out


def single(S):
    w = INSIDE / 1e8 + (1 - INSIDE) / 1e9
    D = log(1 / w)
    pts = sorted(s for s, _ in S)
    best = min(window_risk(S, t, t + 1e-7) for t in [p + 1e-8 for p in pts if 0.55 < p < 0.65])
    return {"w": w, "D": round(D, 2), "L": round(best, 4), "cert": round(best + margin(D), 4),
            "margin": round(margin(D), 4)}


def rulebook(S):
    L_D = [0.02 + 0.96 * abs(t - 0.62) for t in RULES]
    L_S = [sum((s >= t) != y for s, y in S) / len(S) for t in RULES]
    D = sum(q * log(q / p) for q, p in zip(COMMITTEE, PRIOR) if q > 0)
    g = [1.0, 0.3, 2.0, 1.5, 0.2]
    Z = sum(p * exp(x) for p, x in zip(PRIOR, g))
    tilted = [p * exp(x) / Z for p, x in zip(PRIOR, g)]

    def lhs(Q):
        d = sum(q * log(q / p) for q, p in zip(Q, PRIOR) if q > 0)
        return sum(q * x for q, x in zip(Q, g)) - d

    return {
        "L_D": [round(v, 4) for v in L_D],
        "L_S": [round(v, 4) for v in L_S],
        "L_D_Q": round(sum(q * v for q, v in zip(COMMITTEE, L_D)), 4),
        "L_S_Q": round(sum(q * v for q, v in zip(COMMITTEE, L_S)), 4),
        "ratios": [round(q / p, 3) if q else None for q, p in zip(COMMITTEE, PRIOR)],
        "logs": [round(log(q / p), 3) if q else None for q, p in zip(COMMITTEE, PRIOR)],
        "D": round(D, 4),
        "g": g,
        "tilted": [round(v, 3) for v in tilted],
        "ceiling": round(log(Z), 4),
        "committee_lhs": round(lhs(COMMITTEE), 4),
        "tilted_lhs": round(lhs(tilted), 4),
        "prior_lhs": round(lhs(PRIOR), 4),
    }


def special():
    N = 10 ** 9
    return {
        "finite": [round(margin(log(N)), 4), round(sqrt(log(2 * N / DELTA) / (2 * M)), 4)],
        "occam": [round(0.17 + margin(7 * log(2), 100), 3),
                  round(0.17 + sqrt((7 + log(2 / DELTA)) / 200), 3)],
    }


def main():
    S = week()
    rows, best = tradeoff(S)
    a, b = 0.60, 0.64
    data = {
        "window": {"P": round(sum(L * d for L, d in prior_pieces(a, b)), 4),
                   "D": round(window_price(a, b), 4), "L": round(window_risk(S, a, b), 4),
                   "cert": round(window_risk(S, a, b) + margin(window_price(a, b)), 4)},
        "single": single(S),
        "table": table(S),
        "tradeoff": rows,
        "best": best,
        "log_m_delta": round(log(M / DELTA), 4),
        "rulebook": rulebook(S),
        "special": special(),
    }
    out = Path(__file__).with_name("figures.json")
    out.write_text(json.dumps(data, indent=1) + "\n")
    print(json.dumps({k: v for k, v in data.items() if k != "tradeoff"}, indent=1))


if __name__ == "__main__":
    main()
