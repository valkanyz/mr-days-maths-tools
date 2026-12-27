"""Run before publication, then repeat with SITE_URL set to the Pages URL."""

from pathlib import Path
import os
import subprocess
import sys

root = Path(__file__).resolve().parents[1]
os.chdir(root)
for js in sorted(Path("docs/studio").glob("*.js")):
    subprocess.run(["node", "--check", str(js)], check=True)
subprocess.run(
    ["node", "--test", *map(str, sorted(Path("tests").glob("*.cjs")))], check=True
)
for test in ("tests/classroom.py", "tests/studio.py"):
    subprocess.run([sys.executable, "-B", test], check=True)
print("Release checks passed for", os.getenv("SITE_URL", "local docs"))
