import json
import math
import random
from pathlib import Path

S = [((0.8, 0.2), 1), ((0.6, 0.6), 1), ((0.9, 0.4), 1),
     ((0.1, 0.9), -1), ((0.4, 0.8), -1), ((0.7, 0.3), -1)]
NAMES = "ABCDEF"
dot = lambda u, v: u[0] * v[0] + u[1] * v[1]


def f_log(w):
    return sum(math.log(1 + math.exp(-y * dot(w, x))) for x, y in S) / 6


def grad_log(w):
    return [sum(-y * x[j] / (1 + math.exp(y * dot(w, x))) for x, y in S) / 6 for j in (0, 1)]


def gd(eta, T):
    w, ws = [0.0, 0.0], []
    for _ in range(T):
        ws.append(list(w))
        g = grad_log(w)
        w = [a - eta * b for a, b in zip(w, g)]
    ws.append(list(w))
    return ws


def L_hinge(w):
    return sum(max(0.0, 1 - y * dot(w, x)) for x, y in S) / 6


def v_hinge(w, x, y):
    return (-y * x[0], -y * x[1]) if y * dot(w, x) < 1 - 1e-9 else (0.0, 0.0)


def running(ws):
    out, tot = [], [0.0, 0.0]
    for t, w in enumerate(ws, 1):
        tot = [tot[0] + w[0], tot[1] + w[1]]
        out.append([tot[0] / t, tot[1] / t])
    return out


def main():
    rnd = lambda p: [round(p[0], 4), round(p[1], 4)]
    w_star_log = gd(1.0, 20000)[-1]
    walk = gd(0.5, 100)
    first = walk[:7]
    w_bar = [sum(w[j] for w in walk[:100]) / 100 for j in (0, 1)]
    full_steps = 108
    sub = [[0.0, 0.0]]
    for _ in range(full_steps):
        w = sub[-1]
        g = [sum(v_hinge(w, x, y)[j] for x, y in S) / 6 for j in (0, 1)]
        sub.append([w[0] - 0.5 * g[0], w[1] - 0.5 * g[1]])
    rng = random.Random(1)
    sgd, drawn = [[0.0, 0.0]], []
    for _ in range(full_steps):
        w = sgd[-1]
        i = S.index(rng.choice(S))
        x, y = S[i]
        drawn.append(NAMES[i])
        v = v_hinge(w, x, y)
        sgd.append([w[0] - 0.5 * v[0], w[1] - 0.5 * v[1]])
    w_star_h = (15 / 7, -65 / 28)
    out = {
        "logistic": {
            "w_star": rnd(w_star_log), "f_star": round(f_log(w_star_log), 5),
            "first": [rnd(w) for w in first], "grad1": rnd(grad_log([0.0, 0.0])),
            "walk": [rnd(w) for w in walk], "w_bar_100": rnd(w_bar),
            "gap_100": round(f_log(w_bar) - f_log(w_star_log), 4),
        },
        "hinge": {
            "w_star": rnd(w_star_h), "L_star": round(L_hinge(w_star_h), 5),
            "subgradient_descent": [rnd(w) for w in sub],
            "sgd": [rnd(w) for w in sgd], "drawn": "".join(drawn),
            "sgd_avg": [rnd(w) for w in running(sgd[:-1])],
            "sub_avg_final": rnd(running(sub[:-1])[-1]),
            "L_sgd_avg_final": round(L_hinge(running(sgd[:-1])[-1]), 4),
            "L_sub_avg_final": round(L_hinge(running(sub[:-1])[-1]), 4),
        },
    }
    Path(__file__).with_name("figures.json").write_text(json.dumps(out) + "\n")
    print(out["logistic"]["w_star"], out["logistic"]["f_star"], out["logistic"]["w_bar_100"], out["logistic"]["gap_100"])
    print(out["logistic"]["first"], out["logistic"]["grad1"], out["logistic"]["walk"][-1])
    print(out["hinge"]["drawn"][:8], out["hinge"]["sgd"][:10])
    print(out["hinge"]["L_star"], out["hinge"]["sub_avg_final"], out["hinge"]["L_sub_avg_final"], out["hinge"]["sgd_avg"][-1], out["hinge"]["L_sgd_avg_final"])
    xs = [p[0] for p in out["hinge"]["sgd"] + out["hinge"]["subgradient_descent"]]
    ys = [p[1] for p in out["hinge"]["sgd"] + out["hinge"]["subgradient_descent"]]
    print("hinge range", min(xs), max(xs), min(ys), max(ys))
    print("sub tail", out["hinge"]["subgradient_descent"][-4:])


if __name__ == "__main__":
    main()
