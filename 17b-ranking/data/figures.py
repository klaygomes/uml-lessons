import itertools
import json
import math
import random
from pathlib import Path


def ranking_losses():
    y = [5, 1, 4, 0, 3, 2]
    yp = [0.9, 0.8, 0.1, -0.5, 0.7, 0.2]
    r, k = len(y), 3
    pi = lambda s: [sorted(range(r), key=lambda i: s[i]).index(i) + 1 for i in range(r)]
    D = lambda i: 1 / math.log2(r - i + 2) if i > r - k else 0
    sgn = lambda a: (a > 0) - (a < 0)
    true_pos, pred_pos = pi(y), pi(yp)
    G = lambda pos: sum(D(p) * yi for p, yi in zip(pos, y))
    flips = [[i + 1, j + 1] for i in range(r) for j in range(i + 1, r)
             if sgn(yp[i] - yp[j]) != sgn(y[i] - y[j])]
    return {
        "relevance": y, "score": yp, "true_pos": true_pos, "pred_pos": pred_pos,
        "discount": [round(D(i), 2) for i in range(1, r + 1)],
        "ideal": round(G(true_pos), 2), "gain": round(G(pred_pos), 2),
        "ndcg_loss": round(1 - G(pred_pos) / G(true_pos), 2),
        "flips": flips, "pairs": r * (r - 1) // 2,
    }


def assignment():
    rng, r = random.Random(0), 4
    A = [[rng.randint(0, 9) for _ in range(r)] for _ in range(r)]
    perms = list(itertools.permutations(range(r)))
    cost = lambda v: sum(A[i][v[i]] for i in range(r))
    picks = rng.sample(perms, 3)
    gamma = [0.5, 0.3, 0.2]
    B = [[round(sum(g * (v[i] == j) for g, v in zip(gamma, picks)), 2)
          for j in range(r)] for i in range(r)]
    AB = sum(A[i][j] * B[i][j] for i in range(r) for j in range(r))
    return {
        "A": A, "picks": [list(v) for v in picks], "gamma": gamma, "B": B,
        "costs": [cost(v) for v in picks], "blend": round(AB, 2),
        "best": min(map(cost, perms)),
    }


def threshold():
    yp = [2.1, 1.4, 0.9, 0.3, -0.2, -0.4, -0.8, -1.0, -1.5, -2.2]
    y = [1, -1, 1, -1, -1, 1, -1, -1, -1, -1]
    flag = [s > 0 for s in yp]
    a = sum(f and t == 1 for f, t in zip(flag, y))
    b = sum(f and t == -1 for f, t in zip(flag, y))
    c, d = y.count(1) - a, y.count(-1) - b
    top3 = sum(t == 1 for t in y[:3])
    return {
        "score": yp, "important": [t == 1 for t in y], "counts": [a, b, c, d],
        "recall": round(a / (a + c), 3), "precision": round(a / (a + b), 3),
        "specificity": round(d / (d + b), 3), "f1": round(2 * a / (2 * a + b + c), 3),
        "zero_one": (b + c) / len(y), "precision_at_3": round(top3 / 3, 3),
    }


def main():
    data = {"ranking": ranking_losses(), "assignment": assignment(), "threshold": threshold()}
    out = Path(__file__).resolve().parent / "figures.json"
    out.write_text(json.dumps(data, indent=1) + "\n")
    print(json.dumps(data))


if __name__ == "__main__":
    main()
