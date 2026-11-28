import json
import math
from fractions import Fraction as Fr
from pathlib import Path

S = [("A", (5, 2), 1), ("B", (3, 0), 1), ("C", (4, 1), 1), ("D", (4, 0), 1),
     ("E", (0, 0), -1), ("F", (0, 1), -1), ("G", (1, 2), -1), ("H", (1, 3), -1)]


def perceptron():
    w, updates = [0, 0, 0], ""
    while True:
        bad = [i for i, (_, x, y) in enumerate(S) if y * (w[0] + w[1] * x[0] + w[2] * x[1]) <= 0]
        if not bad:
            return w, updates
        _, x, y = S[bad[0]]
        w = [w[0] + y, w[1] + y * x[0], w[2] + y * x[1]]
        updates += "ABCDEFGH"[bad[0]]


def unit(b, w):
    n = math.hypot(*w)
    return b / n, (w[0] / n, w[1] / n)


def signed(b, w, x, y):
    return y * (w[0] * x[0] + w[1] * x[1] + b)


def chord(b, w, c, r=1.0):
    d = w[0] * c[0] + w[1] * c[1] + b
    if abs(d) >= r:
        return None
    foot = (c[0] - d * w[0], c[1] - d * w[1])
    h = math.sqrt(r * r - d * d)
    t = (-w[1], w[0])
    return [[foot[0] - h * t[0], foot[1] - h * t[1]], [foot[0] + h * t[0], foot[1] + h * t[1]]]


def r(v, n=3):
    return round(v, n)


pw, updates = perceptron()
pb, pu = unit(pw[0], pw[1:])
p_dist = {n: r(signed(pb, pu, x, y)) for n, x, y in S}
nudged = {n + "'": [x[0] + 1, x[1]] for n, x, y in S if y < 0 and n != "F"}
nudge_scores = {k: pw[0] + pw[1] * v[0] + pw[2] * v[1] for k, v in nudged.items()}
g = (1, 2)
s_g = pu[0] * g[0] + pu[1] * g[1] + pb
g_foot = [g[0] - s_g * pu[0], g[1] - s_g * pu[1]]

w0, b0 = (Fr(2, 3), Fr(-1, 3)), Fr(-1)
sb, su = unit(float(b0), (float(w0[0]), float(w0[1])))
svm_scores = {n: str(y * (w0[0] * x[0] + w0[1] * x[1] + b0)) for n, x, y in S}
svm_margin = min(signed(sb, su, x, y) for _, x, y in S)
support = [n for n, x, y in S if y * (w0[0] * x[0] + w0[1] * x[1] + b0) == 1]

lifted = [(1,) + x for _, x, _ in S]
wl = (-1, 2 / 3, -1 / 3)
nl = math.sqrt(sum(c * c for c in wl))
scale = []
for alpha in (1, 10):
    xs = [[alpha * c for c in v] for v in lifted]
    gam = min(y * sum(a * b for a, b in zip(wl, v)) for v, (_, _, y) in zip(xs, S)) / nl
    rho = max(math.sqrt(sum(c * c for c in v)) for v in xs)
    scale.append({"alpha": alpha, "gamma": r(gam, 4), "rho": r(rho, 4), "ratio": r(rho / gam, 2), "ratio2": r((rho / gam) ** 2, 2)})

g_edit = [g[0] + 1, g[1]]
safety = {
    "perceptron_chords": {n: chord(pb, pu, x) for n, x, _ in S if chord(pb, pu, x)},
    "svm_chords": [n for n, x, _ in S if chord(sb, su, x)],
    "g_edit": g_edit,
    "perceptron_after": r(signed(pb, pu, g_edit, -1)),
    "svm_before": r(signed(sb, su, g, -1)),
    "svm_after": r(signed(sb, su, g_edit, -1)),
    "floor": r(svm_margin - 1),
    "svm_foot_edit": [g_edit[0] - (su[0] * g_edit[0] + su[1] * g_edit[1] + sb) * su[0],
                      g_edit[1] - (su[0] * g_edit[0] + su[1] * g_edit[1] + sb) * su[1]],
    "g_circle_nearest": [g[0] + su[0], g[1] + su[1]],
}

out = {
    "messages": [[n, x[0], x[1], y] for n, x, y in S],
    "perceptron": {"w": pw, "updates": updates, "dist": p_dist, "margin": min(p_dist.values()),
                   "nudged": nudged, "nudge_scores": nudge_scores, "g_foot": g_foot},
    "svm": {"w0": [str(c) for c in w0], "b0": str(b0), "scores": svm_scores,
            "margin": r(svm_margin), "support": support},
    "scale": scale,
    "safety": safety,
}
Path(__file__).with_name("figures.json").write_text(json.dumps(out, indent=2) + "\n")
print(json.dumps(out, indent=1))
