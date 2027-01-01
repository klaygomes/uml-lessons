import itertools
import json
import math
import random
from fractions import Fraction
from pathlib import Path

S10 = [((3, 0), 1), ((2, 1), 1), ((4, 2), 1), ((1, 0), 1),
       ((1, 2), -1), ((0, 1), -1), ((2, 3), -1), ((0, 0), -1),
       ((2, 1), -1), ((1, 2), 1)]
START, B, TOL, BUDGET = [-1.0, -2.0, 2.0], 3, 0.01, 300
SEED, PICK = 12, [0, 4, 7, 12, 15, 19, 6]
NAMES = ["the sales inbox", "the billing inbox", "the support desk", "the press inbox",
         "the hiring inbox", "the legal inbox", "the research inbox"]


def dot(u, v):
    return sum(a * b for a, b in zip(u, v))


def norm(u):
    return math.sqrt(dot(u, u))


def softplus(a):
    return a + math.log1p(math.exp(-a)) if a > 0 else math.log1p(math.exp(a))


def sigma(a):
    return 1 / (1 + math.exp(-a)) if a >= 0 else math.exp(a) / (1 + math.exp(a))


def losses(X, Y):
    m = len(X)
    return {
        "logistic": (lambda w: sum(softplus(-y * dot(w, x)) for x, y in zip(X, Y)) / m,
                     lambda w: [sum(-y * x[j] * sigma(-y * dot(w, x)) for x, y in zip(X, Y)) / m for j in range(3)]),
        "sigmoid": (lambda w: sum(sigma(-y * dot(w, x)) for x, y in zip(X, Y)) / m,
                    lambda w: [sum(-y * x[j] * sigma(y * dot(w, x)) * sigma(-y * dot(w, x)) for x, y in zip(X, Y)) / m for j in range(3)]),
    }


def risk01(X, Y, w):
    return sum(y * dot(w, x) <= 0 for x, y in zip(X, Y)) / len(X)


def smooth_walk(X, Y, loss, step):
    f, g = losses(X, Y)[loss]
    w, ok = START[:], True
    for t in range(1, BUDGET + 1):
        gr = g(w)
        w = [a - step * b for a, b in zip(w, gr)]
        cert = norm(g(w)) * (norm(w) + B)
        if cert <= TOL:
            return t, f(w), norm(w), risk01(X, Y, w), w
    return None, f(w), norm(w), risk01(X, Y, w), w


def hinge_walk(X, Y):
    m, w, best = len(X), START[:], math.inf
    for t in range(1, BUDGET + 1):
        g = [sum(-y * x[j] for x, y in zip(X, Y) if y * dot(w, x) < 1) / m for j in range(3)]
        w = [a - 0.5 / math.sqrt(t) * b for a, b in zip(w, g)]
        g = [sum(-y * x[j] for x, y in zip(X, Y) if y * dot(w, x) < 1) / m for j in range(3)]
        best = min(best, norm(g) * (norm(w) + B))
    return best


def separable(X, Y):
    w = [0, 0, 0]
    for _ in range(2000):
        changed = False
        for x, y in zip(X, Y):
            if y * dot(w, x) <= 0:
                w = [a + y * b for a, b in zip(w, x)]
                changed = True
        if not changed:
            return True
    return False


def candidates():
    rng, found = random.Random(SEED), []
    while len(found) < 20:
        pts = [(rng.randint(0, 4), rng.randint(0, 4)) for _ in range(9)]
        ys = [1 if 2 * f - 2 * m - 1 + rng.choice([0, 0, 0, 1, -1]) > 0 else -1 for f, m in pts]
        k = rng.randrange(9)
        pts.append(pts[k])
        ys.append(-ys[k])
        X = [(1,) + p for p in pts]
        sq = sum(dot(x, x) for x in X)
        if sq % 2 or not 1.4 <= sq / 40 <= 3.2 or separable(X, ys):
            continue
        t = smooth_walk(X, ys, "logistic", 40 / sq)[0]
        if t is None or t > 240:
            continue
        found.append((pts, ys))
    return found


def act1():
    X, Y = [(1,) + x for x, _ in S10], [y for _, y in S10]
    hinge = lambda w: sum(max(0, 1 - y * dot(w, x)) for x, y in zip(X, Y)) / 10
    w = [-2.0, 2.0]
    print("act 1 start", hinge([-1] + w), risk01(X, Y, [-1] + w))
    for t in range(1, 2001):
        g = [sum(-y * x[j + 1] for x, y in zip(X, Y) if y * dot([-1] + w, x) < 1) / 10 for j in range(2)]
        w = [a - 0.5 / math.sqrt(t) * b for a, b in zip(w, g)]
        if t in (1, 10, 100, 1000, 2000):
            print(" hinge walker", t, [round(c, 2) for c in w], round(hinge([-1] + w), 4), risk01(X, Y, [-1] + w))
    print(" w° hinge", hinge((-1, 2, -2)), " slice bottom", hinge((-1, 1.5, -1.0)))
    vals, best = [Fraction(0), Fraction(1, 2), Fraction(1)], (0, None)
    for lam in itertools.product(vals, repeat=10):
        if all(sum(l * y * x[j] for l, x, y in zip(lam, X, Y)) == 0 for j in range(3)) and sum(lam) > best[0]:
            best = (sum(lam), lam)
    print(" dual lower bound on the hinge sum", best[0], [str(l) for l in best[1]])


def main():
    act1()
    X, Y = [(1,) + x for x, _ in S10], [y for _, y in S10]
    sq = [dot(x, x) for x in X]
    beta = sum(sq) / 40
    print("S10 beta", beta, "logistic 1/beta", smooth_walk(X, Y, "logistic", 1 / beta)[:4],
          "3/beta", smooth_walk(X, Y, "logistic", 3 / beta)[0])
    sb = sum(sq) / 10 / (6 * math.sqrt(3))
    print("S10 sigmoid beta", round(sb, 4), "1/beta", smooth_walk(X, Y, "sigmoid", 1 / sb)[:4],
          "3/beta", smooth_walk(X, Y, "sigmoid", 3 / sb)[:4])
    print("S10 hinge best certificate", round(hinge_walk(X, Y), 4))
    jobs = [{"name": "the ten messages", "m": [list(x) for x, _ in S10], "y": Y, "beta": beta}]
    found = candidates()
    for name, i in zip(NAMES, PICK):
        pts, ys = found[i]
        X = [(1,) + p for p in pts]
        b = sum(dot(x, x) for x in X) / 40
        t = smooth_walk(X, ys, "logistic", 1 / b)
        print(name, "beta", b, "steps", t[0], "risk", round(t[1], 4), "0-1", t[3],
              "| beta + 0.01:", smooth_walk(X, ys, "logistic", 1 / (b + 0.01))[0],
              "| 2 beta:", smooth_walk(X, ys, "logistic", 1 / (2 * b))[0],
              "| 3/beta:", smooth_walk(X, ys, "logistic", 3 / b)[0],
              "| hinge best", round(hinge_walk(X, ys), 4))
        jobs.append({"name": name, "m": [list(p) for p in pts], "y": ys, "beta": b})
    out = Path(__file__).with_name("lab-data.js")
    out.write_text("window.LAB_JOBS = " + json.dumps(jobs, separators=(",", ":")) + ";\n", encoding="utf-8")
    print("wrote", out.name)


if __name__ == "__main__":
    main()
