"""Compare model.js with the same arithmetic in Python. Run: python3 -I lab_check.py"""
import json
import subprocess
from math import log
from pathlib import Path

HERE = Path(__file__).resolve().parent
JS = r"""
global.window = {};
require('./lab-data.js');
const M = require('./model.js'), H = window.HALF_WEEK;
const out = { weeks: [], norms: {} };
for (const [d, T] of [[10, 3000], [100, 2000], [500, 20000]]) {
  const eta = Math.sqrt(2 * Math.log(d) / T);
  out.weeks.push([M.cert(d, T, eta), M.run({ d, T, eta, adversary: 'punisher', keep: T }).regret[T]]);
}
for (let k = 10; k <= 200; k++) {
  const n = k / 10;
  out.norms[k] = M.pcert(M.shortfall(H.pool, H.u, n), n, H.R);
}
const run = M.perceptron(H.pool, 1, true);
out.mistakes = run.mistakes;
out.margin = Math.max(...H.pool.map(([a, b]) => Math.hypot(a, b)));
out.repeats = run.steps.length - new Set(run.steps.map(s => s.pick)).size;
console.log(JSON.stringify(out));
"""
out = json.loads(subprocess.run(["node", "-e", JS], cwd=HERE, capture_output=True, text=True, check=True).stdout)
data = json.loads((HERE / "lab-data.js").read_text().split("=", 1)[1].rstrip().rstrip(";"))
budgets = [125, 145, 520]
for (cert, real), (d, T), budget in zip(out["weeks"], [(10, 3000), (100, 2000), (500, 20000)], budgets):
    disc = (budget ** 2 - 2 * T * log(d)) ** 0.5
    print(f"d={d} T={T} best {cert:.1f} realized {real:.1f} budget {budget} "
          f"eta {(budget - disc) / T:.4f} to {(budget + disc) / T:.4f}")
    assert real <= cert <= budget
passing = [int(k) / 10 for k, c in out["norms"].items() if c <= data["budget"]]
print("passing norms", min(passing), "to", max(passing), "mistakes", out["mistakes"])
assert out["mistakes"] <= min(out["norms"].values())
assert out["repeats"] == 0 and out["margin"] <= data["R"] + 1e-9
