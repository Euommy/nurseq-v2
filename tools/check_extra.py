#!/usr/bin/env python3
"""Check data/extra-questions.json before you upload it, so a typo cannot break the site.
Usage (from the repo folder):  python tools/check_extra.py
Prints OK, or a list of problems with the question number to fix."""
import json, sys, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
try:
    extra = json.loads((root / "data/extra-questions.json").read_text(encoding="utf-8"))
except Exception as e:
    sys.exit(f"PROBLEM: extra-questions.json is not valid JSON ({e}). Look for a missing comma, quote or bracket near the line it names.")
base_ids = set()
bp = root / "data/questions.json"
if bp.exists():
    base_ids = {q["id"] for q in json.loads(bp.read_text(encoding="utf-8"))}
bad, seen = [], set()
if not isinstance(extra, list): sys.exit("PROBLEM: the file must be a list [ ... ] of questions.")
for n, q in enumerate(extra, 1):
    p = lambda m: bad.append(f"Question {n} ({str(q.get('q', ''))[:40]}...): {m}")
    for k in ("w", "q", "o", "a", "r", "n", "id"):
        if k not in q or q[k] in ("", [], None): p(f"missing or empty '{k}'")
    if not isinstance(q.get("o"), list) or not 2 <= len(q["o"]) <= 6: p("'o' needs 2 to 6 options")
    elif not (isinstance(q.get("a"), list) and q["a"] and all(isinstance(i, int) and 0 <= i < len(q["o"]) for i in q["a"])): p("'a' must be a list of valid option numbers starting at 0, e.g. [1]")
    if q.get("id") in seen or q.get("id") in base_ids: p(f"id {q.get('id')} is already used")
    seen.add(q.get("id"))
print("OK: %d extra questions are valid." % len(extra) if not bad else "\n".join(bad))
