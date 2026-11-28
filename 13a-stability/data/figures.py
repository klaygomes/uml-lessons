import math
import random


def draw(rng):
    y = rng.choice((1, -1))
    f = .4 * y * rng.choice((1, 1, 1, 1, -1))
    return [f + rng.choice((.04, -.04)) for _ in range(5)], y


def fit(S, lam):
    X, k = [x + [y] for x, y in S], 2 * lam * len(S)
    M = [[sum(r[i] * r[j] for r in X) + k * (i == j)
          for j in range(6)] for i in range(5)]
    for c in range(5):
        M[c] = [v / M[c][c] for v in M[c]]
        for r in set(range(5)) - {c}:
            M[r] = [v - M[r][c] * p for v, p in zip(M[r], M[c])]
    return [row[5] for row in M]


def dot(a, b):
    return sum(p * q for p, q in zip(a, b))


def unit(v):
    n = math.sqrt(dot(v, v))
    return [a / n for a in v]


T = unit([1, 1, 1, 1, 1])
U = unit([1, -1, 0, 0, 0])


def project(w):
    t, u = dot(w, T), dot(w, U)
    rest = [a - t * b - u * c for a, b, c in zip(w, T, U)]
    return t, u, math.sqrt(dot(rest, rest))


def L_S(S, w):
    return sum((dot(w, x) - y) ** 2 / 2 for x, y in S) / len(S)


def curvature(S, u):
    return sum(dot(u, x) ** 2 for x, _ in S) / len(S)


rng = random.Random(16)
S = [draw(rng) for _ in range(20)]
night1 = [(list(x), y) for x, y in S]
print("valley: night, ERM (total, shuffle, off), ridge (total, shuffle)")
for night in range(1, 7):
    e, r = fit(S, 0), fit(S, 0.1)
    pe, pr = project(e), project(r)
    print(night, [round(v, 3) for v in pe], [round(v, 3) for v in pr[:2]],
          round(math.sqrt(dot(e, e)), 2))
    for i in rng.sample(range(20), 3):
        S[i] = draw(rng)

best = [2.4 / 8.016] * 5
print("best", [round(v, 3) for v in project(best)])

S = night1
cT, cU = curvature(S, T), curvature(S, U)
cTU = sum(dot(T, x) * dot(U, x) for x, _ in S) / len(S)
print("curvatures total, shuffle, cross", round(cT, 4), round(cU, 4),
      round(cTU, 5), "ratio of widths", round(math.sqrt(cT / cU), 1))

e1 = fit(S, 0)
t1, u1, _ = project(e1)
g = [sum((dot(e1, x) - y) * x[j] for x, y in S) / len(S) for j in range(5)]
print("night 1 ERM L_S", round(L_S(S, e1), 4), "gradient", max(map(abs, g)) < 1e-9)


def plane_min(S, lam):
    H = [[curvature(S, T) + 2 * lam, 0], [0, curvature(S, U) + 2 * lam]]
    H[0][1] = H[1][0] = sum(dot(T, x) * dot(U, x) for x, _ in S) / len(S)
    b = [sum(y * dot(T, x) for x, y in S) / len(S),
         sum(y * dot(U, x) for x, y in S) / len(S)]
    det = H[0][0] * H[1][1] - H[0][1] ** 2
    return ((H[1][1] * b[0] - H[0][1] * b[1]) / det,
            (H[0][0] * b[1] - H[0][1] * b[0]) / det), H


(pt, pu), H = plane_min(S, 0)
print("slice quadratic", [[round(v, 5) for v in row] for row in H])
print("night 1 L_S on the slice: minimum at", round(pt, 3), round(pu, 3),
      "value", round(L_S(S, [pt * a + pu * c for a, c in zip(T, U)]), 4))
for lvl in (0.01, 0.05, 0.2):
    print("level +", lvl, "half-widths total, shuffle",
          round(math.sqrt(2 * lvl / H[0][0]), 3), round(math.sqrt(2 * lvl / H[1][1]), 3))

print("penalty: along the shuffle line through night 1's in-slice minimum")
lam = 0.1
base = [pt * a for a in T]


def along(u):
    return [b + u * c for b, c in zip(base, U)]


grid = [i / 100 for i in range(-500, 501)]
ls = [(u, L_S(S, along(u))) for u in grid]
umin = min(ls, key=lambda p: p[1])
fs = [(u, L_S(S, along(u)) + lam * dot(along(u), along(u))) for u in grid]
fmin = min(fs, key=lambda p: p[1])
L0 = L_S(S, along(0))
print("L_S at u=0", round(L0, 4), "minimizer u", umin[0], "L_S there", round(umin[1], 4))
print("L_S - L_S(0) at u = -4, 4", round(L_S(S, along(-4)) - L0, 4), round(L_S(S, along(4)) - L0, 4))
print("penalty along u: lam*(t^2 + u^2), at u=0", round(lam * dot(base, base), 4))
print("f_S minimizer u", fmin[0], "f_S there", round(fmin[1], 4))
slope = (L_S(S, along(0.01)) - L_S(S, along(-0.01))) / 0.02
print("L_S slope at 0", round(slope, 5), "curvature", round(cU, 4), "with penalty", round(cU + 2 * lam, 4))
print("exact L_S minimizer on the line", round(-slope / cU, 3),
      "exact f_S minimizer", round(-slope / (cU + 2 * lam), 4))

print("replace-one: three-example world")
Sx, lam1, z_new, i = [(.4, 1), (-.4, -1), (.4, -1)], .05, (.4, 1), 2
loss = lambda w, z: (w * z[0] - z[1]) ** 2 / 2
A1 = lambda S_: sum(x * y for x, y in S_) / (sum(x * x for x, _ in S_) + 2 * lam1 * len(S_))
S_i = Sx[:i] + [z_new] + Sx[i + 1:]
w, w_i, z_i = A1(Sx), A1(S_i), Sx[i]
print(round(w, 4), round(w_i, 4), round(loss(w_i, z_i), 4), round(loss(w, z_i), 4),
      round(loss(w_i, z_i) - loss(w, z_i), 4))
