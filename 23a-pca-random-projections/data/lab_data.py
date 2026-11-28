import json
import math
import random
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
MODEL = HERE.parent / "3-page" / "model.js"
D, WORDS, MARGIN = 50000, 60, 0.02
X = [(3, 2, 0), (2, 2, 1), (4, 3, 0), (0, 1, 3), (1, 0, 4), (0, 0, 2)]
WEEKS = [{"m": 200, "seed": 101, "eps": 0.3, "delta": 0.05, "budget": 1000, "probe": [100, 300, 500, 906]},
         {"m": 100, "seed": 201, "eps": 0.25, "delta": 0.05, "budget": 1500, "probe": [1171]},
         {"m": 300, "seed": 301, "eps": 0.4, "delta": 0.01, "budget": 800, "probe": [601]}]


def draw(m, seed):
    rng = random.Random(seed)
    return [{rng.randrange(D): rng.randint(1, 5) for _ in range(WORDS)} for _ in range(m)]


def jl_dimension(Q, eps, delta):
    return math.ceil(6 * math.log(2 * Q / delta) / eps ** 2)


def jl_bound(Q, eps, n):
    return 2 * Q * math.exp(-eps ** 2 * n / 6)


def worst_at(msgs, probes):
    top = max(probes)
    cols = {}
    proj = []
    for x in msgs:
        p = [0.0] * top
        for j, c in x.items():
            if j not in cols:
                r = random.Random(j)
                cols[j] = [r.gauss(0, 1) for _ in range(top)]
            z = cols[j]
            for i in range(top):
                p[i] += c * z[i]
        proj.append(p)
    sq = [[sum((a.get(k, 0) - b.get(k, 0)) ** 2 for k in a.keys() | b.keys()) for b in msgs[:i]]
          for i, a in enumerate(msgs)]
    out = {}
    for n in probes:
        worst = 0.0
        for i in range(len(msgs)):
            a = proj[i]
            for j in range(i):
                b = proj[j]
                s = sum((a[k] - b[k]) ** 2 for k in range(n))
                worst = max(worst, abs(s / n / sq[i][j] - 1))
        out[str(n)] = round(worst, 3)
    return out


def lost_share(last, week):
    seen = {j for x in last for j in x}
    shares = [sum(c * c for j, c in x.items() if j not in seen) / sum(c * c for c in x.values()) for x in week]
    return len(seen), sum(shares) / len(shares)


def act1():
    A = [[sum(x[i] * x[j] for x in X) for j in range(3)] for i in range(3)]
    total = sum(A[i][i] for i in range(3))

    def quad(u):
        return sum(u[i] * A[i][j] * u[j] for i in range(3) for j in range(3))
    r = 0.5 ** 0.5
    return {"total": total, "junk_line": round(total - quad((r, r, 0)), 2),
            "free_axis": round(total - quad((1, 0, 0)), 2), "meeting_axis": round(total - quad((0, 0, 1)), 2),
            "hand_made_plane": round(quad((-r, r, 0)), 2), "floor_plane": round(quad((0, 0, 1)), 2)}


def compute():
    weeks = []
    for w in WEEKS:
        Q = w["m"] * (w["m"] - 1) // 2
        n = jl_dimension(Q, w["eps"], w["delta"])
        msgs = draw(w["m"], w["seed"])
        words, lost = lost_share(draw(200, w["seed"] - 1), msgs)
        weeks.append({"m": w["m"], "pairs": Q, "eps": w["eps"], "delta": w["delta"], "budget": w["budget"],
                      "need": n, "up_to": math.floor(n * (1 + MARGIN)), "bound_at_need": round(jl_bound(Q, w["eps"], n), 4),
                      "bound_at_500": round(jl_bound(Q, w["eps"], 500), 2), "last_week_words": words,
                      "lost_share": round(lost, 4), "worst": worst_at(msgs, w["probe"])})
    return {"act1": act1(), "weeks": weeks}


JS = """
const M = require(process.argv[1]);
const weeks = %s;
const out = weeks.map(w => {
  const msgs = M.draw(w.m, 50000, 60, w.seed), last = M.draw(200, 50000, 60, w.seed - 1), sq = M.pairs(msgs);
  const P = M.project(msgs, Math.max(...w.probe)), worst = {};
  w.probe.forEach(n => { worst[n] = Math.round(M.worst(M.ratiosAt(P, sq, n)) * 1000) / 1000; });
  const L = M.lostShare(last, msgs), Q = w.m * (w.m - 1) / 2;
  return { need: M.jlDimension(Q, w.eps, w.delta), words: L.words, lost: Math.round(L.mean * 1e4) / 1e4, worst };
});
console.log(JSON.stringify(out));
"""


if __name__ == "__main__":
    data = compute()
    (HERE / "lab_data.json").write_text(json.dumps(data, indent=1) + "\n")
    print(json.dumps(data["act1"]))
    for w in data["weeks"]:
        print(w["m"], "pairs", w["pairs"], "need", w["need"], "up to", w["up_to"], "bound", w["bound_at_need"],
              "words", w["last_week_words"], "lost", w["lost_share"], "worst", w["worst"])
    if "--check" in sys.argv:
        js = subprocess.run(["node", "-e", JS % json.dumps(WEEKS), str(MODEL)], capture_output=True, text=True, check=True)
        got = json.loads(js.stdout)
        same = all(g["need"] == w["need"] and g["words"] == w["last_week_words"] and g["lost"] == w["lost_share"]
                   and {str(k): v for k, v in g["worst"].items()} == w["worst"] for g, w in zip(got, data["weeks"]))
        print("model.js matches" if same else f"MISMATCH {got}")
        sys.exit(0 if same else 1)
