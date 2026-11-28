import json
import math
from pathlib import Path

X = [(3, 2, 0), (2, 2, 1), (4, 3, 0), (0, 1, 3), (1, 0, 4), (0, 0, 2)]


def dot(a, b):
    return sum(p * q for p, q in zip(a, b))


def jacobi(A, sweeps=60):
    n = len(A)
    A = [row[:] for row in A]
    V = [[float(i == j) for j in range(n)] for i in range(n)]
    for _ in range(sweeps):
        for p in range(n):
            for q in range(p + 1, n):
                if abs(A[p][q]) < 1e-15:
                    continue
                theta = (A[q][q] - A[p][p]) / (2 * A[p][q])
                t = math.copysign(1, theta) / (abs(theta) + math.hypot(theta, 1))
                c = 1 / math.hypot(t, 1)
                s = t * c
                for k in range(n):
                    akp, akq = A[k][p], A[k][q]
                    A[k][p], A[k][q] = c * akp - s * akq, s * akp + c * akq
                for k in range(n):
                    apk, aqk = A[p][k], A[q][k]
                    A[p][k], A[q][k] = c * apk - s * aqk, s * apk + c * aqk
                for k in range(n):
                    vkp, vkq = V[k][p], V[k][q]
                    V[k][p], V[k][q] = c * vkp - s * vkq, s * vkp + c * vkq
    pairs = sorted(((A[i][i], [V[k][i] for k in range(n)]) for i in range(n)), reverse=True)
    out = []
    for lam, v in pairs:
        if sum(v) < 0:
            v = [-a for a in v]
        out.append((lam, v))
    return out


def pca():
    A = [[sum(x[i] * x[j] for x in X) for j in range(3)] for i in range(3)]
    eig = jacobi([[float(a) for a in row] for row in A])
    (l1, u1), (l2, u2), (l3, u3) = eig
    msgs = []
    for x in X:
        a, b = dot(u1, x), dot(u2, x)
        foot = [a * p + b * q for p, q in zip(u1, u2)]
        msgs.append({"x": x, "coords": [a, b], "foot": foot,
                     "line_foot": [a * p for p in u1],
                     "residual2": sum((s - t) ** 2 for s, t in zip(x, foot))})
    total = sum(dot(x, x) for x in X)
    return {"A": A, "eigenvalues": [l1, l2, l3], "u": [u1, u2, u3], "messages": msgs,
            "total": total, "line_error": l2 + l3, "plane_error": l3,
            "errors": {"free_axis": 48, "junk": 32, "best_line": round(l2 + l3, 2),
                       "hand_made": 2.0, "best_plane": round(l3, 2)}}


def log_chi2_pdf(z, k):
    h = k / 2
    return (h - 1) * math.log(z) - z / 2 - h * math.log(2) - math.lgamma(h)


def logsumexp(vals):
    m = max(vals)
    return m + math.log(sum(math.exp(v - m) for v in vals))


def chi2_upper(t, k):
    h = t / 2
    terms = [-h + j * math.log(h) - math.lgamma(j + 1) for j in range(k // 2)]
    return math.exp(logsumexp(terms))


def chi2_lower(t, k):
    h = t / 2
    terms = [-h + j * math.log(h) - math.lgamma(j + 1) for j in range(k // 2, k // 2 + 4000)]
    return math.exp(logsumexp(terms))


def distortion(eps=0.3):
    rows = []
    for n in (50, 200, 800):
        grid = [0.3 + i * 1.4 / 280 for i in range(281)]
        dens = [n * math.exp(log_chi2_pdf(n * r, n)) for r in grid]
        lo = chi2_lower((1 - eps) * n, n)
        hi = chi2_upper((1 + eps) * n, n)
        rows.append({"n": n, "grid": grid, "density": dens, "peak": max(dens),
                     "outside": lo + hi, "lower": lo, "upper": hi,
                     "bound": 2 * math.exp(-eps ** 2 * n / 6)})
    return {"eps": eps, "rows": rows}


def jl(eps=0.3, delta=0.05):
    def need(m):
        Q = m * (m - 1) // 2
        return 6 * math.log(2 * Q / delta) / eps ** 2
    ms = [round(10 ** (1 + i * 5 / 200)) for i in range(201)]
    pts = [[m, need(m)] for m in ms]
    marks = {str(m): math.ceil(need(m)) for m in (30, 200, 1000000)}
    return {"eps": eps, "delta": delta, "curve": pts, "marks": marks}


if __name__ == "__main__":
    data = {"pca": pca(), "distortion": distortion(), "jl": jl()}
    out = Path(__file__).with_name("figures.json")
    out.write_text(json.dumps(data, indent=1) + "\n")
    p = data["pca"]
    print("eigenvalues", [round(v, 2) for v in p["eigenvalues"]], "total", p["total"])
    print("u", [[round(a, 3) for a in u] for u in p["u"]])
    print("errors", p["errors"])
    print("residual2", [round(m["residual2"], 3) for m in p["messages"]])
    print("coords", [[round(c, 2) for c in m["coords"]] for m in p["messages"]])
    for r in data["distortion"]["rows"]:
        print("n", r["n"], "peak", round(r["peak"], 2), "outside", f"{r['outside']:.3g}",
              "bound", f"{r['bound']:.3g}")
    print("jl marks", data["jl"]["marks"])
