import json
import math
from itertools import combinations
from pathlib import Path

TYPES = [((3, 0), 1), ((2, 1), 1), ((4, 2), 1), ((1, 0), 1),
         ((1, 2), -1), ((0, 1), -1), ((2, 3), -1), ((0, 0), -1)]
NOISE, R = 0.05, math.sqrt(21)
GRID = [round(0.1 * k, 1) for k in range(1, 41)]
CASES = [(0.05, 0.36, 3000), (0.03, 0.32, 3000), (0.08, 0.40, 5000),
         (0.04, 0.36, 2500), (0.06, 0.38, 3500), (0.02, 0.30, 3000)]
TERMS = []


def set_noise(noise):
    TERMS[:] = []
    for x, y in TYPES:
        v = (1,) + x
        TERMS.append(((1 - noise) / 8, tuple(y * a for a in v)))
        TERMS.append((noise / 8, tuple(-y * a for a in v)))


set_noise(NOISE)


def dot(u, v):
    return sum(a * b for a, b in zip(u, v))


def add(u, v, c=1.0):
    return tuple(a + c * b for a, b in zip(u, v))


def norm(u):
    return math.sqrt(dot(u, u))


def cross(u, v):
    return (u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0])


def risk(w, loss):
    return sum(p * loss(dot(s, w)) for p, s in TERMS)


def hinge(z):
    return max(0.0, 1 - z)


def logistic2(z):
    return math.log1p(math.exp(-z)) / math.log(2) if z > -30 else -z / math.log(2)


def square(z):
    return (1 - z) ** 2


def zero_one(z):
    return float(z <= 0)


def solve3(A, b):
    M = [list(A[i]) + [b[i]] for i in range(3)]
    for c in range(3):
        p = max(range(c, 3), key=lambda r: abs(M[r][c]))
        if abs(M[p][c]) < 1e-12:
            return None
        M[c], M[p] = M[p], M[c]
        for r in range(3):
            if r != c:
                f = M[r][c] / M[c][c]
                M[r] = [a - f * bb for a, bb in zip(M[r], M[c])]
    return tuple(M[i][3] / M[i][i] for i in range(3))


def hinge_grad(w, skip=()):
    g = (0.0, 0.0, 0.0)
    for i, (p, s) in enumerate(TERMS):
        if i not in skip and dot(s, w) < 1:
            g = add(g, s, -p)
    return g


def fib_sphere(n):
    pts, ga = [], math.pi * (3 - math.sqrt(5))
    for i in range(n):
        z = 1 - 2 * (i + 0.5) / n
        r = math.sqrt(1 - z * z)
        pts.append((r * math.cos(ga * i), r * math.sin(ga * i), z))
    return pts


SPHERE = fib_sphere(4000)


def hinge_floor(B):
    f = lambda w: risk(w, hinge)
    cands = [(0.0, 0.0, 0.0)]
    S = [s for _, s in TERMS]
    for a, b, c in combinations(range(len(S)), 3):
        w = solve3([S[a], S[b], S[c]], [1, 1, 1])
        if w and norm(w) <= B + 1e-12:
            cands.append(w)
    for a, b in combinations(range(len(S)), 2):
        d = cross(S[a], S[b])
        if norm(d) < 1e-12:
            continue
        p0 = solve3([S[a], S[b], d], [1, 1, 0])
        dd = dot(d, d)
        disc = (dot(p0, d)) ** 2 - dd * (dot(p0, p0) - B * B)
        if disc >= 0:
            for sg in (1, -1):
                t = (-dot(p0, d) + sg * math.sqrt(disc)) / dd
                cands.append(add(p0, d, t))
    for u in SPHERE:
        w = tuple(B * a for a in u)
        g = hinge_grad(w)
        if norm(g) > 0:
            cands.append(tuple(-B * a / norm(g) for a in g))
    for i, s in enumerate(S):
        n2 = dot(s, s)
        c = tuple(a / n2 for a in s)
        r2 = B * B - dot(c, c)
        if r2 <= 0:
            continue
        e1 = cross(s, (1, 0, 0) if abs(s[0]) < 0.9 * norm(s) else (0, 1, 0))
        e1 = tuple(a / norm(e1) for a in e1)
        e2 = cross(s, e1)
        e2 = tuple(a / norm(e2) for a in e2)
        r = math.sqrt(r2)
        for k in range(720):
            t = 2 * math.pi * k / 720
            w = add(add(c, e1, r * math.cos(t)), e2, r * math.sin(t))
            g = hinge_grad(w, skip=(i,))
            pg = add(g, s, -dot(g, s) / n2)
            if norm(pg) > 1e-15:
                cands.append(add(c, pg, -r / norm(pg)))
    best = min((w for w in cands if norm(w) <= B + 1e-9), key=f)
    return f(best), best


def newton_min(loss_d, B):
    def grad_hess(w, lam):
        g, H = [lam * a for a in w], [[lam * (i == j) for j in range(3)] for i in range(3)]
        for p, s in TERMS:
            z = dot(s, w)
            d1, d2 = loss_d(z)
            for i in range(3):
                g[i] += p * d1 * s[i]
                for j in range(3):
                    H[i][j] += p * d2 * s[i] * s[j]
        return g, H

    def inner(lam):
        w = (0.0, 0.0, 0.0)
        for _ in range(200):
            g, H = grad_hess(w, lam)
            step = solve3(H, g)
            w = add(w, step, -1)
            if norm(step) < 1e-14:
                break
        return w

    w = inner(0.0)
    if norm(w) <= B:
        return w
    lo, hi = 0.0, 1.0
    while norm(inner(hi)) > B:
        hi *= 2
    for _ in range(100):
        mid = (lo + hi) / 2
        if norm(inner(mid)) > B:
            lo = mid
        else:
            hi = mid
    return inner(hi)


def logistic2_d(z):
    q = 1 / (1 + math.exp(z)) if z > -700 else 1.0
    return -q / math.log(2), q * (1 - q) / math.log(2)


def square_d(z):
    return -2 * (1 - z), 2.0


def rho(name, B):
    return {"hinge": R, "logistic2": R / math.log(2), "square": 2 * R * (1 + R * B)}[name]


def labels_needed(floor, r, B, target):
    if floor >= target:
        return None
    return math.ceil((r * B / (target - floor)) ** 2)


def two_worlds(m, bounded):
    mu = math.log(100 / 99) / (2 * m)
    L1 = lambda v: v * v / mu + (1 - mu) * (v + 1) ** 2
    L2 = lambda v: (v + 1) ** 2
    v1 = -mu * (1 - mu) / (1 + mu - mu * mu)
    e1 = lambda v: L1(v) - L1(v1)
    lo, hi = -0.5, v1
    for _ in range(200):
        mid = (lo + hi) / 2
        if e1(mid) > L2(mid):
            lo = mid
        else:
            hi = mid
    v = (lo + hi) / 2
    scale = 1 if bounded else 1 / mu
    return dict(m=m, mu=mu, p_all=(1 - mu) ** m, minmax=max(e1(v), L2(v)), what=v * scale,
                best1=v1 * scale, cut=-0.5 * scale, slope=2 / mu ** 2)


def sgd(B, m, seed, noise=NOISE, r=R):
    a = seed & 0xFFFFFFFF

    def g():
        nonlocal a
        a = (a + 0x6D2B79F5) & 0xFFFFFFFF
        t = a
        t = ((t ^ (t >> 15)) * (t | 1)) & 0xFFFFFFFF
        t ^= (t + (((t ^ (t >> 7)) * (t | 61)) & 0xFFFFFFFF)) & 0xFFFFFFFF
        return ((t ^ (t >> 14)) & 0xFFFFFFFF) / 4294967296

    eta = B / (r * math.sqrt(m))
    w, total = (0.0, 0.0, 0.0), (0.0, 0.0, 0.0)
    for _ in range(m):
        total = add(total, w)
        x, y = TYPES[min(7, int(g() * 8))]
        if g() < noise:
            y = -y
        v = (1,) + x
        if y * dot(w, v) < 1:
            w = add(w, v, eta * y)
    wbar = tuple(a / m for a in total)
    return wbar, risk(wbar, zero_one), risk(wbar, hinge)


def main():
    here = Path(__file__).resolve().parent
    act1 = [two_worlds(m, False) for m in (10, 100, 1000, 10000)]
    for row in act1:
        b = two_worlds(row["m"], True)
        print(f"m={row['m']}: mu={row['mu']:.3e} P={row['p_all']:.4f} minmax={row['minmax']:.4f} "
              f"at {row['what']:.1f} (bounded {b['what']:.4f}) best1={row['best1']:.4f} cut={row['cut']:.1f} slope={row['slope']:.3e}")
    worlds = {}
    for noise in sorted({c[0] for c in CASES}):
        set_noise(noise)
        tabs = {"hinge": [], "logistic2": [], "square": []}
        for B in GRID:
            fh, wh = hinge_floor(B)
            tabs["hinge"].append(fh)
            tabs["logistic2"].append(risk(newton_min(logistic2_d, B), logistic2))
            tabs["square"].append(risk(newton_min(square_d, B), square))
            if noise == NOISE:
                print(f"B={B}: hinge {fh:.5f} |w|={norm(wh):.3f} 0-1 {risk(wh, zero_one):.3f}"
                      f" bound {fh + R * B / math.sqrt(3000):.4f} labels {labels_needed(fh, R, B, 0.36)}"
                      f" | logistic2 {tabs['logistic2'][-1]:.5f} | square {tabs['square'][-1]:.5f}")
        worlds[noise] = tabs
        print(f"noise {noise}: min floors " + ", ".join(f"{k} {min(v):.4f}" for k, v in tabs.items()))
    out_cases = []
    for noise, target, budget in CASES:
        tabs, ok = worlds[noise], []
        for i, B in enumerate(GRID):
            for name, tab in tabs.items():
                n = labels_needed(tab[i], rho(name, B), B, target)
                if n is not None and n <= budget:
                    ok.append((name, B, n))
        i3 = GRID.index(3.0)
        n3 = labels_needed(tabs["hinge"][i3], R, 3.0, target)
        default = tabs["hinge"][i3] + R * 3.0 / math.sqrt(budget)
        best = min(ok, key=lambda t: t[2])
        print(f"case noise {noise} target {target} budget {budget}: window {sorted({(n, B) for n, B, _ in ok})}"
              f" best {best}; default bound {default:.4f}, labels at B=3 {n3}, default fails {default > target or budget > 1.02 * n3}")
        set_noise(noise)
        sims = [sgd(best[1], best[2], s, noise) for s in range(1, 6)]
        print("   sgd 0-1 risks", [round(v[1], 4) for v in sims], "hinge", [round(v[2], 4) for v in sims])
        out_cases.append(dict(noise=noise, target=target, budget=budget))
    data = dict(R=R, grid=GRID, cases=out_cases,
                floors={str(k): {n: [round(v, 6) for v in t] for n, t in tabs.items()} for k, tabs in worlds.items()},
                types=[[list((1,) + x), y] for x, y in TYPES],
                act1=[{k: row[k] for k in ("m", "mu", "p_all", "minmax")} for row in act1])
    (here / "lab-data.js").write_text("window.LAB_DATA = " + json.dumps(data, separators=(",", ":")) + ";\n", encoding="utf-8")


if __name__ == "__main__":
    main()
