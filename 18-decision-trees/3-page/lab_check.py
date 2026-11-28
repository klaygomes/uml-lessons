import json
import random
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "data"))
import figures as F


def id3(S, A, name, depth):
    C = F.GAINS[name]
    if all(y == 1 for _, y in S):
        return 1
    if all(y == 0 for _, y in S):
        return 0
    if not A or depth <= 0:
        return int(2 * sum(y for _, y in S) >= len(S))
    g = {i: F.gain(S, i, C) for i in A}
    top = max(g.values())
    j = min(i for i in A if g[i] == top)
    rest = [i for i in A if i != j]
    yes = id3([z for z in S if z[0][j] == 1], rest, name, depth - 1)
    no = id3([z for z in S if z[0][j] == 0], rest, name, depth - 1)
    return (j, yes, no)


CASES = [(seed, m, g, depth, pruned)
         for seed in (0, 1, 1000)
         for m, g, depth, pruned in [(300, "info", 99, False), (300, "info", 99, True),
                                     (300, "err", 99, True), (300, "gini", 99, True),
                                     (300, "info", 3, False), (1000, "info", 2, False),
                                     (2000, "info", 2, False), (2000, "err", 3, False),
                                     (1293, "info", 3, True)]]


def python_row(seed, m, g, depth, pruned):
    S = F.draw(m, random.Random(seed))
    T = id3(S, list(range(F.D)), g, depth)
    if pruned:
        T = F.prune(T, S, F.D)
    return [F.nodes(T), F.leaves(T), round(F.risk(T, S), 6), round(F.bound(T, S, F.D), 6), round(F.true_risk(T), 6)]


JS = """
const M = require(process.argv[1]);
const cases = JSON.parse(process.argv[2]);
const r6 = v => Math.round(v * 1e6) / 1e6;
console.log(JSON.stringify(cases.map(([seed, m, g, depth, pruned]) => {
  const r = M.grow(M.draw(m, seed), m, { gname: g, depth, pruned });
  return [r.n, r.leaves, r6(r.LS), r6(r.bound), r6(r.LD)];
})));
"""


def main():
    js = json.loads(subprocess.run(["node", "-e", JS, str(HERE / "model.js"), json.dumps(CASES)],
                                   capture_output=True, text=True, check=True).stdout)
    bad = 0
    for case, j in zip(CASES, js):
        p = python_row(*case)
        same = p == j
        bad += not same
        print(*case, p, "same" if same else f"DIFFERENT js={j}")
    print("all equal" if not bad else f"{bad} different")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
