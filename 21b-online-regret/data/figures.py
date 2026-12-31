import json
from math import exp, log, sqrt
from pathlib import Path


def cover(T=10):
    labels, preds = [], []
    for _ in range(T):
        p = int(2 * sum(labels) > len(labels))
        preds.append(p)
        labels.append(1 - p)
    mistakes = sum(p != y for p, y in zip(preds, labels))
    keep, junk = sum(labels), T - sum(labels)
    return {"preds": preds, "labels": labels, "mistakes": mistakes,
            "always_keep": keep, "always_junk": junk,
            "regret": mistakes - min(keep, junk)}


def weights(d=10, T=2000, frames=(1, 2, 3, 1999, 2000)):
    eta = sqrt(2 * log(d) / T)
    w_tilde, paid, totals = [1.0] * d, 0.0, [0.0] * d
    out, regret = [], []
    for t in range(1, T + 1):
        Z = sum(w_tilde)
        w = [wi / Z for wi in w_tilde]
        trusted = sorted(range(d), key=lambda i: -w[i])[:d // 2]
        v = [1.0 if i in trusted else 0.0 for i in range(d)]
        if t in frames:
            out.append({"t": t, "w": [round(x, 4) for x in w],
                        "charged": sorted(trusted)})
        paid += sum(wi * vi for wi, vi in zip(w, v))
        totals = [s + vi for s, vi in zip(totals, v)]
        w_tilde = [wi * exp(-eta * vi) for wi, vi in zip(w_tilde, v)]
        regret.append(paid - min(totals))
    picks = [1] + list(range(50, T + 1, 50))
    return {"eta": round(eta, 3), "frames": out,
            "regret": [[t, round(regret[t - 1], 2)] for t in picks],
            "final": round(regret[-1], 1),
            "bound": round(sqrt(2 * log(d) * T), 1)}


def surrogate(score=-0.4):
    return {"score": score, "hinge": round(max(0.0, 1 - score), 2),
            "zero_one": int(score <= 0)}


def squeeze(beta=0.5, T=4):
    trust, rows = [1.0, 1.0], [{"trust": [1.0, 1.0]}]
    for _ in range(T):
        p = trust[1] / sum(trust)
        y = int(p < 0.5)
        before = sum(trust)
        trust = [t * (beta if i != y else 1) for i, t in enumerate(trust)]
        rows.append({"trust": trust[:], "paid": round(abs(p - y), 2),
                     "factor": round(sum(trust) / before, 2)})
    return rows


data = {"squeeze": squeeze(), "cover": cover(), "weights": weights(), "surrogate": surrogate()}
Path(__file__).with_name("figures.json").write_text(
    json.dumps(data, indent=1) + "\n")
c, w = data["cover"], data["weights"]
print(c["mistakes"], c["always_keep"], c["always_junk"], c["regret"])
print(w["eta"], w["final"], w["bound"])
for f in w["frames"]:
    print(f["t"], min(f["w"]), max(f["w"]), f["charged"])
print(w["regret"])
