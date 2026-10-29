"""Runs a SQL query against per-test SQLite databases (build tools only; the browser uses sql.js).

stdin:  {"tables": {"name": [["col", "TYPE"], ...]}, "query": "...", "tests": [{"name": [[row...], ...]}, ...]}
stdout: [{"status": "ok", "columns": [...], "rows": [[...]]} | {"status": "error", "error": "..."}]
"""
import json
import sqlite3
import sys

job = json.load(sys.stdin)
query = job["query"].strip().rstrip(";").strip()
results = []
for data in job["tests"]:
    db = sqlite3.connect(":memory:")
    try:
        for name, cols in job["tables"].items():
            db.execute("CREATE TABLE %s (%s)" % (name, ", ".join("%s %s" % (c, t) for c, t in cols)))
            rows = data.get(name, [])
            if rows:
                db.executemany("INSERT INTO %s VALUES (%s)" % (name, ", ".join("?" * len(cols))), rows)
        cur = db.execute(query)
        columns = [d[0] for d in cur.description] if cur.description else []
        results.append({"status": "ok", "columns": columns, "rows": [list(r) for r in cur.fetchall()]})
    except Exception as e:
        results.append({"status": "error", "error": str(e)})
    finally:
        db.close()
json.dump(results, sys.stdout)
