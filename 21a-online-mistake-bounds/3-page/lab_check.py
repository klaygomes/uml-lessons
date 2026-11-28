import json
import math
import subprocess
from functools import lru_cache
from itertools import product
from pathlib import Path

HERE = Path(__file__).resolve().parent


def make(names, X, says):
    masks = [sum(1 << j for j, n in enumerate(names) if says(n, x)) for x in X]
    return names, X, masks


def classes():
    X4 = ["".join(map(str, p)) for p in product([0, 1], repeat=4)]
    X10 = ["".join(map(str, p)) for p in product([0, 1], repeat=10)]
    AB = [f"A{j}" for j in range(1, 6)] + [f"B{u}{v}" for u in (0, 1) for v in (0, 1)]

    def ab(n, x):
        if n[0] == "A":
            return x == "s" + n[1]
        return x == "x0" or (x == "u" and n[1] == "1") or (x == "v" and n[2] == "1")

    return {
        "H1": make(list("FLUN"), X4, lambda n, x: x["FLUN".index(n)] == "1"),
        "ten": make([str(j) for j in range(1, 11)], X10, lambda n, x: x[int(n) - 1] == "1"),
        "sing8": make([str(j) for j in range(1, 9)], list(range(1, 9)), lambda n, x: x == int(n)),
        "AB": make(AB, ["x0", "u", "v", "s1", "s2", "s3", "s4", "s5"], ab),
        "thr15": make([str(t) for t in range(-1, 15)], list(range(15)), lambda n, x: x > int(n)),
        "thr7": make([str(t) for t in range(-1, 7)], list(range(7)), lambda n, x: x > int(n)),
    }


def solve(names, X, masks):
    full = (1 << len(names)) - 1
    order, seen = [], set()
    for i, m in enumerate(masks):
        if m not in seen:
            seen.add(m)
            order.append(i)
    pc = lambda v: bin(v).count("1")

    @lru_cache(None)
    def ldim(V):
        if not V:
            return -1
        return max([1 + min(ldim(V & masks[i]), ldim(V & ~masks[i])) for i in order
                    if V & masks[i] and V & ~masks[i]], default=0)

    learners = {
        "consistent": lambda V, m: int(bool(V & -V & m)),
        "halving": lambda V, m: int(2 * pc(V & m) >= pc(V)),
        "soa": lambda V, m: int(ldim(V & m) >= ldim(V & ~m)),
    }
    out = {"n": len(names), "ldim": ldim(full)}
    for name, learn in learners.items():
        @lru_cache(None)
        def worst(V):
            return max([(learn(V, masks[i]) != y) + worst(W) for i in order for y in (0, 1)
                        for W in [V & masks[i] if y else V & ~masks[i]] if W and W != V], default=0)

        rounds, V = [], full
        while worst(V):
            goal, best = worst(V), None
            for k, i in enumerate(order):
                p = learn(V, masks[i])
                for y in (0, 1):
                    W = V & masks[i] if y else V & ~masks[i]
                    if W and W != V and (p != y) + worst(W) == goal:
                        cand = ((2 if p == y else 0) + y, k, (i, p, y, W))
                        best = min(best, cand) if best else cand
            pick = best[2]
            rounds.append([str(X[pick[0]]), pick[1], pick[2]])
            V = pick[3]
        cert = {"consistent": len(names) - 1, "halving": math.floor(math.log2(len(names))), "soa": ldim(full)}[name]
        out[name] = {"worst": worst(full), "cert": cert, "attack": rounds}
    return out


def js():
    script = """
const M = require('./model.js'), out = {};
for (const [k, C] of Object.entries(M.CLASSES)) {
  out[k] = { n: C.n, ldim: M.ldim(C, C.full) };
  for (const l of ['consistent', 'halving', 'soa']) {
    out[k][l] = { worst: M.worst(C, l, C.full), cert: M.cert(C, l), attack: M.attack(C, l).map(r => [String(r.msg.value), r.p, r.y]) };
    const end = M.attack(C, l).reduce((V, r) => r.after, C.full), a = M.aftermath(C, l, end, 200, 7);
    if (a.mistakes) throw new Error(`aftermath mistakes ${k} ${l}`);
  }
}
console.log(JSON.stringify(out));
"""
    return json.loads(subprocess.run(["node", "-e", script], cwd=HERE, capture_output=True, text=True, check=True).stdout)


if __name__ == "__main__":
    J = js()
    ok = True
    for key, spec in classes().items():
        P = solve(*spec)
        same = P == J[key]
        ok &= same
        row = " ".join(f"{l} {P[l]['worst']}/{P[l]['cert']}" for l in ("consistent", "halving", "soa"))
        print(f"{key:6} |H| {P['n']:2} ldim {P['ldim']}  worst/cert: {row}  attack lengths "
              f"{[len(P[l]['attack']) for l in ('consistent', 'halving', 'soa')]}  python == js: {same}")
    print("all equal" if ok else "MISMATCH")
    raise SystemExit(0 if ok else 1)
