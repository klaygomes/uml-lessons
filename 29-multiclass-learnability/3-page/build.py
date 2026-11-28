import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

ok = page.build(Path(__file__).resolve().parents[1], figures=False)
sys.exit(0 if ok else 1)
