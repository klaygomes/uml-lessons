import itertools
import json
import math
import random
from pathlib import Path

D = 29
FEATURES = {0: "F", 1: "L", 2: "U", 3: "N"}


def f(x):
    return int(x[2] == 1 and (x[0] == 1 or x[1] == 1))


def draw(m, rng, eta=0.1):
    S = []
    for _ in range(m):
        x = tuple(int(rng.random() < 0.5) for _ in range(D))
        y = f(x) if rng.random() >= eta else 1 - f(x)
        S.append((x, y))
    return S


def H(a):
    return sum(-p * math.log2(p) for p in (a, 1 - a) if p > 0)


GAINS = {"err": lambda a: min(a, 1 - a), "info": H,
         "gini": lambda a: 2 * a * (1 - a)}


def frac(S):
    return sum(y for _, y in S) / len(S)


def gain(S, i, C):
    parts = [[z for z in S if z[0][i] == v] for v in (1, 0)]
    after = sum(len(T) / len(S) * C(frac(T)) for T in parts if T)
    return C(frac(S)) - after


def id3(S, A, name, pick=min):
    C = GAINS[name]
    if all(y == 1 for _, y in S):
        return 1
    if all(y == 0 for _, y in S):
        return 0
    if not A:
        return int(2 * sum(y for _, y in S) >= len(S))
    g = {i: gain(S, i, C) for i in A}
    top = max(g.values())
    j = pick(i for i in A if g[i] == top)
    rest = [i for i in A if i != j]
    yes = id3([z for z in S if z[0][j] == 1], rest, name, pick)
    no = id3([z for z in S if z[0][j] == 0], rest, name, pick)
    return (j, yes, no)


def nodes(T):
    return 1 if isinstance(T, int) else 1 + nodes(T[1]) + nodes(T[2])


def leaves(T):
    return 1 if isinstance(T, int) else leaves(T[1]) + leaves(T[2])


def predict(T, x):
    while not isinstance(T, int):
        T = T[1] if x[T[0]] == 1 else T[2]
    return T


def risk(T, S):
    return sum(predict(T, x) != y for x, y in S) / len(S)


def bits(T, d):
    return (nodes(T) + 1) * math.ceil(math.log2(d + 3))


def bound(T, S, d, delta=0.05):
    pen = (bits(T, d) + math.log(2 / delta)) / (2 * len(S))
    return risk(T, S) + math.sqrt(pen)


def at(T, path):
    for k in path:
        T = T[k]
    return T


def put(T, path, sub):
    if not path:
        return sub
    k, rest = path[0], path[1:]
    parts = list(T)
    parts[k] = put(T[k], rest, sub)
    return tuple(parts)


def prune(T, S, d, delta=0.05, trace=None):
    def walk(T, path):
        node = at(T, path)
        if isinstance(node, int):
            return T
        T = walk(T, path + (1,))
        T = walk(T, path + (2,))
        node = at(T, path)
        options = [("unchanged", node), ("leaf 1", 1), ("leaf 0", 0),
                   ("yes subtree", node[1]), ("no subtree", node[2])]
        scored = [(bound(put(T, path, sub), S, d, delta), k, name, sub)
                  for k, (name, sub) in enumerate(options)]
        best = min(scored, key=lambda s: (s[0], s[1]))
        if trace is not None:
            trace.append({"path": path, "node": node, "T": T,
                          "scored": [(s[2], s[0], s[3]) for s in scored],
                          "winner": best[2]})
        return put(T, path, best[3])
    return walk(T, ())


def true_risk(T):
    def walk(T, fixed, depth):
        if isinstance(T, int):
            free = [i for i in (0, 1, 2) if i not in fixed]
            bad = 0
            for vals in itertools.product((0, 1), repeat=len(free)):
                x = [0] * D
                for i, v in fixed.items():
                    x[i] = v
                for i, v in zip(free, vals):
                    x[i] = v
                bad += f(x) != T
            return bad / 2 ** len(free) * 2.0 ** -depth
        j = T[0]
        return (walk(T[1], {**fixed, j: 1}, depth + 1)
                + walk(T[2], {**fixed, j: 0}, depth + 1))
    return 0.1 + 0.8 * walk(T, {}, 0)


def code_data():
    d = 4
    b = math.ceil(math.log2(d + 3))
    F, L, U, N, LEAF1, LEAF0, END = range(d + 3)
    names = ["F", "L", "U", "N", "leaf 1", "leaf 0", "end"]
    tree = [U, F, LEAF1, L, LEAF1, LEAF0, LEAF0]
    blocks = [format(s, f"0{b}b") for s in tree + [END]]
    counter, c = [], 1
    for s in tree:
        c += 1 if s < d else -1
        counter.append(c)
    legend = [[names[s], format(s, f"0{b}b")] for s in range(d + 3)]
    return {"b": b, "blocks": blocks, "symbols": [names[s] for s in tree] + ["end"],
            "counter": counter, "bits": len("".join(blocks)), "legend": legend}


def gain_data():
    q, p1, p0 = 0.5, 1.0, 0.5
    p = q * p1 + (1 - q) * p0
    out = {"q": q, "p1": p1, "p0": p0, "p": p}
    for name, C in GAINS.items():
        out[name] = {"at_p": round(C(p), 3), "chord": round(q * C(p1) + (1 - q) * C(p0), 3),
                     "gain": round(C(p) - q * C(p1) - (1 - q) * C(p0), 3)}
    return out


def tree_json(T):
    if isinstance(T, int):
        return T
    return [FEATURES.get(T[0], f"x{T[0] + 1}"), tree_json(T[1]), tree_json(T[2])]


def prune_data(seed=0, m=300):
    S = draw(m, random.Random(seed))
    T = id3(S, list(range(D)), "info")
    trace = []
    P = prune(T, S, D, 0.05, trace)
    full = {"nodes": nodes(T), "LS": risk(T, S), "bound": round(bound(T, S, D), 4),
            "LD": round(true_risk(T), 4)}
    done = {"nodes": nodes(P), "leaves": leaves(P), "LS": risk(P, S),
            "bound": round(bound(P, S, D), 4), "LD": round(true_risk(P), 4),
            "tree": tree_json(P)}
    return S, T, P, trace, full, done


def step_json(step, S):
    return {
        "path": ["yes" if k == 1 else "no" for k in step["path"]],
        "node": tree_json(step["node"]),
        "nodes_before": nodes(step["T"]),
        "candidates": [{"name": name, "sub": tree_json(sub),
                        "nodes": nodes(put(step["T"], step["path"], sub)),
                        "LS": round(risk(put(step["T"], step["path"], sub), S), 4),
                        "bound": round(b, 4)}
                       for name, b, sub in step["scored"]],
        "winner": step["winner"],
    }


def main():
    tiny = [(x, int(x[2] and (x[0] or x[1])))
            for x in itertools.product([0, 1], repeat=4)]
    auditor = id3([(x + (0,) * (D - 4), y) for x, y in tiny], list(range(4)), "info")
    S, T, P, trace, full, done = prune_data()
    out = {
        "tree": tree_json(auditor),
        "code": code_data(),
        "gain": gain_data(),
        "prune": {"seed": 0, "m": len(S), "delta": 0.05, "full": full, "pruned": done,
                  "grown_sides": [nodes(T[1]), nodes(T[2])],
                  "root": step_json(trace[-1], S)},
    }
    path = Path(__file__).resolve().parent / "figures.json"
    path.write_text(json.dumps(out, indent=1) + "\n")
    print(json.dumps(out["prune"]["full"]), json.dumps(out["prune"]["pruned"]))


if __name__ == "__main__":
    main()
