"""Native batch driver used by the build tools: runs one Python solution over many inputs.

stdin: {"mode": "function"|"design", "src": "<path>", "spec": {...}, "inputs": ["<json>", ...], "memory": false}
stdout: one runner result (JSON) per input, in order.
"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from runner import run_design, run_function  # noqa: E402

job = json.load(sys.stdin)
with open(job["src"], encoding="utf-8") as f:
    src = f.read()
spec = json.dumps(job["spec"])
fn = run_design if job["mode"] == "design" else run_function
real_stdout = sys.stdout
for text in job["inputs"]:
    line = fn(src, spec, text, job.get("memory", False))
    real_stdout.write(line + "\n")
    real_stdout.flush()
