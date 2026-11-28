import itertools, math, random, sys
import numpy as np

D = 20
ALL = ((np.arange(2**D)[:, None] >> np.arange(D)) & 1).astype(np.int8)
REL = ALL[:, :7].sum(1) >= 4
ETA = np.where(REL, 0.9, 0.1)

def draw_factory(variant):
    def draw(m, rng):
        out = []
        for _ in range(m):
            if variant[0] == 'randint':
                x = [rng.randint(0, 1) for _ in range(D)]
            elif variant[0] == 'random':
                x = [int(rng.random() < 0.5) for _ in range(D)]
            else:
                x = [rng.getrandbits(1) for _ in range(D)]
            clean = sum(x[:7]) >= 4
            if variant[1] == 'eta':
                p = 0.9 if clean else 0.1
                y = 1 if rng.random() < p else -1
            else:
                y = (1 if clean else -1) * (-1 if rng.random() < 0.1 else 1)
            out.append((x, y))
        return out
    return draw

def boost(S, T):
    X = np.array([x for x, _ in S]); Y = np.array([y for _, y in S])
    m = len(S); w = np.full(m, 1 / m)
    H = 2 * X - 1
    A = np.zeros(D); path = []
    for t in range(T):
        best = None
        for j in range(D):
            for s in (1, -1):
                e = w[(s * H[:, j]) != Y].sum()
                if best is None or e < best[0] - 1e-12:
                    best = (e, j, s)
        e, j, s = best
        a = 0.5 * math.log((1 - e) / e)
        A[j] += a * s
        pred = s * H[:, j]
        w = w * np.exp(-a * Y * pred); w /= w.sum()
        path.append(A.copy())
    return path

def risks(A, S):
    X = np.array([x for x, _ in S]); Y = np.array([y for _, y in S])
    f = (2 * X - 1) @ A
    p = np.where(f >= 0, 1, -1)
    return float((p != Y).mean())

def true_risk(A):
    f = (2 * ALL - 1) @ A
    junk = f >= 0
    return float(np.where(junk, 1 - ETA, ETA).mean())
