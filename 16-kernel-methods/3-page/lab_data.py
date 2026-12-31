import itertools
import json
import math
import random
import sys
from fractions import Fraction
from pathlib import Path

WORDS = ["winner", "claim", "verify", "password", "lunch", "meeting", "invoice", "report"]
JUNK = [{0, 1, 4}, {2, 3, 4}, {0, 1, 5}, {2, 3, 7}, {0, 1, 2}]
KEEP = [{0, 2, 4}, {1, 3, 4}, {0, 3, 7}, {1, 2, 6}, {4, 5, 7}, {0, 4, 5}, {3, 6, 7}]
S = [(frozenset(x), 1) for x in JUNK] + [(frozenset(x), -1) for x in KEEP]
ALL = [frozenset(c) for c in itertools.combinations(range(8), 3)]
SHOWN = [0, 1, 5, 6, 2, 3, 4, 7, 8, 9, 10, 11]
LAM, STEPS = 0.0137, 2000
ACT1 = [("linear", "poly", 1), ("poly2", "poly", 2), ("poly3", "poly", 3), ("poly4", "poly", 4),
        ("g025", "gauss", 0.25), ("g1", "gauss", 1), ("g4", "gauss", 4)]
ACT2 = [("linear", "poly", 1), ("poly2", "poly", 2), ("poly3", "poly", 3), ("poly4", "poly", 4),
        ("g05", "gauss", 0.5), ("g15", "gauss", 1.5), ("g4", "gauss", 4), ("g32", "gauss", 32)]
D, BUDGET, TEST, ARCHIVE_SEED, TEST_SEED, DRAW_SEED = 1000, 20000, 10000, 16, 1616, 7
CASES = [0.2, 0.25, 0.3, 0.22, 0.35]
MASK = 0xFFFFFFFF


def label(x):
    return 1 if {0, 1} <= x or {2, 3} <= x else -1


def kernel(kind, par):
    if kind == "poly":
        return lambda a, b: (1 + len(a & b)) ** par
    return lambda a, b: math.exp(-len(a ^ b) / (2 * par))


def kernel_sgd_svm(K, rng):
    m = len(S)
    beta, abar = [0] * m, [0.0] * m
    for t in range(1, STEPS + 1):
        alpha = [b / (LAM * t) for b in beta]
        abar = [a + al / STEPS for a, al in zip(abar, alpha)]
        i = rng.randrange(m)
        x, y = S[i]
        if y * sum(alpha[j] * K(S[j][0], x) for j in range(m)) < 1:
            beta[i] += y
    return abar


def act1():
    out = {}
    for name, kind, par in ACT1:
        K = kernel(kind, par)
        abar = kernel_sgd_svm(K, random.Random(0))
        pred = lambda x: 1 if sum(abar[j] * K(S[j][0], x) for j in range(len(S))) > 0 else -1
        out[name] = {"train": sum(pred(x) != y for x, y in S),
                     "wrong": [i for i, x in enumerate(ALL) if pred(x) != label(x)],
                     "nonzero": sum(1 for a in abar if a != 0),
                     "sum": round(sum(abar), 4)}
    assert out["poly2"]["sum"] == -0.3 and len(out["poly2"]["wrong"]) == 3
    assert out["linear"]["train"] >= 1 and all(out[k]["train"] == 0 for k in out if k != "linear")
    return out


def linear_floor():
    mass = {}
    for P in range(16):
        n = bin(P).count("1")
        if n < 4:
            mass[P] = mass.get(P, 0) + Fraction(1, 16)
        else:
            for w in range(4):
                mass[P & ~(1 << w)] = mass.get(P & ~(1 << w), 0) + Fraction(1, 64)
    y = lambda P: 1 if P & 3 == 3 or P & 12 == 12 else -1
    hinge = sum(p * max(0, 1 - y(P) * (2 * bin(P).count("1") - 5)) for P, p in mass.items())
    two = [(y(P), p) for P, p in mass.items() if bin(P).count("1") == 2]
    floor = min(sum(p * max(0, 1 - yy * Fraction(s, 4)) for yy, p in two) for s in range(-40, 41))
    junk = sum(p for P, p in mass.items() if y(P) > 0)
    assert hinge == floor == Fraction(1, 4) and junk == Fraction(7, 16)
    return float(hinge)


def certificate(kind, par):
    if kind == "poly":
        if par == 1:
            return {"rho": 2, "B": None, "u2": 41}
        c = 3 ** par - 2 * 2 ** par + 1
        return {"rho": 2 ** par, "B": math.sqrt(1 + 8 / c), "c": c}
    q, t = math.exp(-1 / par), math.expm1(1 / par)
    for c in range(4):
        assert math.isclose(math.exp(-(6 - 2 * c) / (2 * par)), q ** 3 * (1 + t) ** c)
    return {"rho": 1, "B": math.sqrt(q ** -3 * (1 + 8 / t ** 2))}


def needed(cert, eps):
    e = Fraction(str(eps))
    if "c" in cert:
        return math.ceil(8 * cert["rho"] ** 2 * (1 + Fraction(8, cert["c"])) / e ** 2)
    return math.ceil(8 * cert["rho"] ** 2 * cert["B"] ** 2 / float(e) ** 2)


def imul(a, b):
    return (a * b) & MASK


def mulberry32(seed):
    s = [seed & MASK]

    def rnd():
        s[0] = (s[0] + 0x6D2B79F5) & MASK
        a = s[0]
        t = imul(a ^ (a >> 15), 1 | a)
        t = ((t + imul(t ^ (t >> 7), 61 | t)) & MASK) ^ t
        return ((t ^ (t >> 14)) & MASK) / 4294967296
    return rnd


def world(seed, n):
    r, out = mulberry32(seed), []
    for _ in range(n):
        T = [w for w in range(4) if r() < 0.5]
        if len(T) == 4:
            T.pop(int(r() * 4))
        F = []
        while len(T) + len(F) < 3:
            f = 4 + int(r() * (D - 4))
            if f not in F:
                F.append(f)
        P = sum(1 << w for w in T)
        out.append((P, F, 1 if P & 3 == 3 or P & 12 == 12 else -1))
    return out


POP = [bin(p).count("1") for p in range(16)]


def levels(kind, par):
    if kind == "poly":
        return [(1 + c) ** par for c in range(4)]
    return [math.exp(-(6 - 2 * c) / (2 * par)) for c in range(4)]


def lam_for(cert, m):
    B2 = cert["u2"] if cert["B"] is None else cert["B"] ** 2
    return 2 * math.sqrt(2 * cert["rho"] ** 2 / (B2 * m))


def measured(arch, test, kind, par, m):
    K, cert = levels(kind, par), certificate(kind, par)
    lam, r = lam_for(cert, m), mulberry32(DRAW_SEED)
    inv = {}
    for j in range(m):
        for f in arch[j][1]:
            inv.setdefault(f, []).append(j)

    def score(P, F, coef, sums):
        s = 0
        for p in range(16):
            if sums[p]:
                s += sums[p] * K[POP[p & P]]
        touched = {}
        for f in F:
            for j in inv.get(f, ()):
                if coef[j]:
                    touched[j] = touched.get(j, 0) + 1
        for j, n in touched.items():
            c = POP[arch[j][0] & P]
            s += coef[j] * (K[c + n] - K[c])
        return s

    beta, since, acc, sums = [0] * m, [1] * m, [0.0] * m, [0] * 16
    H = [0.0] * (m + 1)
    for t in range(1, m + 1):
        H[t] = H[t - 1] + 1 / t
    for t in range(1, m + 1):
        i = int(r() * m)
        P, F, y = arch[i]
        if y * score(P, F, beta, sums) < lam * t:
            acc[i] += beta[i] * (H[t] - H[since[i] - 1])
            since[i] = t + 1
            beta[i] += y
            sums[P] += y
    abar = [(a + b * (H[m] - H[s - 1])) / (lam * m) for a, b, s in zip(acc, beta, since)]
    bsums = [0.0] * 16
    for j in range(m):
        bsums[arch[j][0]] += abar[j]
    wrong = let_through = 0
    for P, F, y in test:
        guess = 1 if score(P, F, abar, bsums) > 0 else -1
        wrong += guess != y
        let_through += guess < 0 < y
    return wrong, let_through


def main():
    a1 = act1()
    floor = linear_floor()
    certs = {name: certificate(kind, par) for name, kind, par in ACT2}
    table = {name: [needed(c, e) if c["B"] else None for e in CASES] for name, c in certs.items()}
    assert table["poly2"][:2] == [16000, 10240] and table["poly3"][0] == 21334 and table["poly4"][0] == 59392
    assert table["g15"] == [14641, 9370, 6507, 12100, 4781]
    cheapest = [min(table[n][i] for n in table if table[n][i]) for i in range(len(CASES))]
    assert cheapest == table["g15"] and table["poly2"][0] > 1.05 * cheapest[0]
    data = {
        "words": WORDS, "lines": [[sorted(S[i][0]), S[i][1], i] for i in SHOWN],
        "all": [sorted(x) for x in ALL], "allY": [label(x) for x in ALL], "act1": a1,
        "act2": {name: {"kind": kind, "par": par, **certs[name]} for name, kind, par in ACT2},
        "linearFloor": floor, "cases": CASES, "d": D, "budget": BUDGET, "test": TEST,
        "seeds": {"archive": ARCHIVE_SEED, "test": TEST_SEED, "draw": DRAW_SEED},
            }
    Path(__file__).with_name("lab-data.js").write_text("window.LAB_DATA = " + json.dumps(data, separators=(",", ":")) + ";\n", encoding="utf-8")
    for name in a1:
        print(name, a1[name]["train"], len(a1[name]["wrong"]), a1[name]["nonzero"], a1[name]["sum"])
    for name, c in certs.items():
        print(name, c["rho"], c["B"] and f"{c['B']:.4g}", table[name])
    if "--measure" in sys.argv:
        arch, test = world(ARCHIVE_SEED, BUDGET), world(TEST_SEED, TEST)
        print("junk share", sum(y > 0 for *_, y in arch) / BUDGET, sum(y > 0 for *_, y in test))
        for name, kind, par in ACT2:
            print(name, [(m, *measured(arch, test, kind, par, m)) for m in (1000, 4800, 6600, 9400, 12100, 14700, 20000)])


if __name__ == "__main__":
    main()
