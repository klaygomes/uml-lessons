import json
import random
import subprocess
import sys
from math import exp, log, sqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
ETAS1 = [0.001, 0.0015, 0.002, 0.003, 0.005, 0.007, 0.01, 0.015, 0.02, 0.03, 0.04, 0.048,
         0.06, 0.08, 0.1, 0.15, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9]
TABLE = [0.001, 0.005, 0.01, 0.02, 0.048, 0.1, 0.2, 0.5, 0.9]
ETA2 = (0.001, 0.9, 600)
NORM = (1.0, 20.0, 0.1)
WEEKS = [{"d": 10, "T": 2000, "budget": 100},
         {"d": 100, "T": 5000, "budget": 225},
         {"d": 1000, "T": 10000, "budget": 380}]
U = (0.6, 0.8)
GROUPS = [(0.1, 30), (0.2, 10), (0.3, 75), (0.6, 36), (1.0, 4)]
HALF = {"budget": 60, "R": 1, "start": 10.0, "offered": [10.0, 4.0, 2.0]}
TRIES = 3


def regret(eta, adversary, learner="wm", d=10, T=2000):
    w, paid, totals = [1 / d] * d, 0.0, [0.0] * d
    for _ in range(T):
        if learner == "ftl":
            pick = min(range(d), key=lambda i: totals[i])
            wl = [float(i == pick) for i in range(d)]
        else:
            wl = w
        v = adversary(wl, learner)
        paid += sum(wi * vi for wi, vi in zip(wl, v))
        totals = [s + vi for s, vi in zip(totals, v)]
        rate = 0.0 if learner == "coin" else eta
        w = [wi * exp(-rate * vi) for wi, vi in zip(w, v)]
        Z = sum(w)
        w = [wi / Z for wi in w]
    return paid - min(totals)


def punisher(w, learner, d=10):
    if learner == "ftl":
        return [float(wi == 1.0) for wi in w]
    top = sorted(range(d), key=lambda i: -w[i])[:d // 2]
    return [float(i in top) for i in range(d)]


def steady(w, learner):
    return [0.0] + [1.0] * 9


def cert(d, T, eta):
    return log(d) / eta + eta * T / 2


def passing(d, T, budget):
    disc = budget * budget - 2 * T * log(d)
    return ((budget - sqrt(disc)) / T, (budget + sqrt(disc)) / T)


def eta2(k):
    lo, hi, n = ETA2
    return lo * (hi / lo) ** (k / n)


def pool():
    rng = random.Random(21)
    perp = (-U[1], U[0])
    out, sign = [], 1
    for m, n in GROUPS:
        for _ in range(n):
            s = 0.0 if m == 1.0 else rng.uniform(-1, 1) * sqrt(1 - m * m) * 0.95
            x = (sign * m * U[0] + s * perp[0], sign * m * U[1] + s * perp[1])
            out.append([x[0], x[1], sign])
            sign = -sign
    rng.shuffle(out)
    return out


def shortfall(P, norm):
    return sum(max(0.0, 1 - y * norm * (U[0] * a + U[1] * b)) for a, b, y in P)


def pcert(C, norm, R=1):
    return C + R * norm * sqrt(C) + R * R * norm * norm


def perceptron(P, eta=1.0):
    w, M = (0.0, 0.0), 0
    while True:
        bad = [(y * (w[0] * a + w[1] * b), i) for i, (a, b, y) in enumerate(P) if y * (w[0] * a + w[1] * b) <= 0]
        if not bad:
            return M
        _, i = min(bad)
        a, b, y = P[i]
        M += 1
        w = (w[0] + eta * y * a, w[1] + eta * y * b)


def norms():
    lo, hi, step = NORM
    return [round(lo + k * step, 1) for k in range(int(round((hi - lo) / step)) + 1)]


def build():
    P = pool()
    table = {str(e): [round(regret(e, punisher), 1), round(regret(e, steady), 1), round(cert(10, 2000, e), 1)] for e in TABLE}
    others = {l: [round(regret(0, punisher, l), 1), round(regret(0, steady, l), 1)] for l in ("coin", "ftl")}
    weeks = []
    for wk in WEEKS:
        d, T, B = wk["d"], wk["T"], wk["budget"]
        lo, hi = passing(d, T, B)
        ks = [k for k in range(ETA2[2] + 1) if cert(d, T, eta2(k)) <= B]
        weeks.append({**wk, "kind": "experts", "etaStar": round(sqrt(2 * log(d) / T), 4),
                      "best": round(sqrt(2 * log(d) * T), 1), "pass": [round(lo, 4), round(hi, 4)],
                      "passSteps": [ks[0], ks[-1]], "cover": T // 2,
                      "at": {str(e): round(cert(d, T, e), 1) for e in (0.01, 0.1, 0.5)}})
    grid = norms()
    ok = [n for n in grid if pcert(shortfall(P, n), n) <= HALF["budget"]]
    best_norm = min(grid, key=lambda n: pcert(shortfall(P, n), n))
    half = {**HALF, "kind": "halfspace", "u": list(U), "pool": P, "R": 1,
            "offeredCert": [round(pcert(shortfall(P, n), n), 1) for n in HALF["offered"]],
            "offeredC": [round(shortfall(P, n), 1) for n in HALF["offered"]],
            "passNorm": [ok[0], ok[-1]], "bestNorm": best_norm,
            "bestCert": round(pcert(shortfall(P, best_norm), best_norm), 1),
            "mistakes": perceptron(P), "mistakesSmall": perceptron(P, 0.01)}
    ratio = sqrt(2 * log(1000) * 10000) / sqrt(2 * log(10) * 2000)
    return {"etas1": ETAS1, "table": table, "others": others, "eta2": list(ETA2), "norm": list(NORM),
            "tries": TRIES, "weeks": weeks + [half], "ratio": round(ratio, 4)}


JS = """
const M = require(process.argv[1]);
const D = JSON.parse(require('fs').readFileSync(process.argv[2], 'utf8').replace(/^window.LAB_DATA = /, '').replace(/;\\s*$/, ''));
const r1 = v => Math.round(v * 10) / 10;
const table = {};
for (const e of Object.keys(D.table)) table[e] = [r1(M.run({ eta: Number(e), adversary: 'punisher' }).regret[2000]), r1(M.run({ eta: Number(e), adversary: 'steady' }).regret[2000]), r1(M.cert(10, 2000, Number(e)))];
const others = {};
for (const l of ['coin', 'ftl']) others[l] = [r1(M.run({ learner: l, adversary: 'punisher' }).regret[2000]), r1(M.run({ learner: l, adversary: 'steady' }).regret[2000])];
const h = D.weeks[3];
const pc = h.offered.map(n => r1(M.pcert(M.shortfall(h.pool, h.u, n), n)));
const realized = D.weeks.slice(0, 3).map(w => r1(M.run({ d: w.d, T: w.T, eta: w.etaStar, keep: w.T }).regret[w.T]));
console.log(JSON.stringify({ table, others, pc, mistakes: M.perceptron(h.pool).mistakes, small: M.perceptron(h.pool, 0.01).mistakes, realized }));
"""


def main():
    data = build()
    out = HERE / "lab-data.js"
    out.write_text("window.LAB_DATA = " + json.dumps(data, separators=(",", ":")) + ";\n", encoding="utf-8")
    h = data["weeks"][3]
    print("act 1 table (eta: punisher, steady, bound):")
    for e, row in data["table"].items():
        print(" ", e, row)
    print("coin, ftl:", data["others"])
    for wk in data["weeks"][:3]:
        print("week", wk["d"], wk["T"], wk["budget"], "eta*", wk["etaStar"], "best", wk["best"], "pass", wk["pass"], "steps", wk["passSteps"], "at", wk["at"])
    print("halfspace: shortfall", h["offeredC"], "cert", h["offeredCert"], "pass norms", h["passNorm"], "best", h["bestNorm"], h["bestCert"],
          "perceptron mistakes", h["mistakes"], h["mistakesSmall"], "R", max(sqrt(a * a + b * b) for a, b, _ in h["pool"]))
    print("prediction ratio", data["ratio"], "sqrt(15)", round(sqrt(15), 4))
    if "--check" in sys.argv:
        js = json.loads(subprocess.run(["node", "-e", JS, str(HERE / "model.js"), str(out)], capture_output=True, text=True, check=True).stdout)
        same = (js["table"] == {k: v for k, v in data["table"].items()} and js["others"] == data["others"]
                and js["pc"] == h["offeredCert"] and js["mistakes"] == h["mistakes"] and js["small"] == h["mistakesSmall"])
        print("model.js realized regrets at eta*:", js["realized"])
        print("model.js matches:", same)
        if not same:
            print(js)
            sys.exit(1)


if __name__ == "__main__":
    main()
