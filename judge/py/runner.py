"""Judge runner for Python submissions.

Shared by the browser (Pyodide worker) and the build tools (CPython 3.8+). The judge calls
run_function / run_design / run_stdio with the user's source and one test input and receives a
JSON string: {"status": "ok" | "error" | "syntax" | "exit", "ns": int, "result": any,
"stdout": str, "error": str, "peak": int | None}.
Every call executes the source in a fresh namespace, so globals never leak between tests.
"""
import builtins
import io
import json
import linecache
import re
import sys
import time
import traceback
import tracemalloc
import typing

STDOUT_CAP = 1 << 16
SOURCE_NAME = "solution.py"


class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

    def __repr__(self):
        return "ListNode(%r)" % (self.val,)


class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

    def __repr__(self):
        return "TreeNode(%r)" % (self.val,)


_TOKENS = re.compile(r"[A-Za-z_][A-Za-z0-9_]*|\[\]|[<>,]")
_SCALARS = {"int", "long", "double", "bool", "char", "string", "void"}


def parse_type(src):
    toks = _TOKENS.findall(src.replace(" ", ""))
    pos = [0]

    def one():
        name = toks[pos[0]]
        pos[0] += 1
        if name in _SCALARS:
            t = {"k": name}
        elif name == "ListNode":
            t = {"k": "listnode"}
        elif name == "TreeNode":
            t = {"k": "treenode"}
        elif name in ("map", "hashmap", "pair"):
            pos[0] += 1  # <
            a = one()
            pos[0] += 1  # ,
            b = one()
            pos[0] += 1  # >
            t = {"k": "pair", "a": a, "b": b} if name == "pair" else {"k": name, "key": a, "val": b}
        else:
            raise ValueError("unknown type " + name)
        while pos[0] < len(toks) and toks[pos[0]] == "[]":
            pos[0] += 1
            t = {"k": "list", "of": t}
        return t

    return one()


def to_py(t, v):
    k = t["k"]
    if v is None:
        return None
    if k in ("int", "long"):
        return int(v)
    if k == "double":
        return float(v)
    if k == "list":
        return [to_py(t["of"], x) for x in v]
    if k == "listnode":
        head = None
        for x in reversed(v):
            head = ListNode(int(x), head)
        return head
    if k == "treenode":
        if not v:
            return None
        nodes = [None if x is None else TreeNode(int(x)) for x in v]
        child = 1
        for node in nodes:
            if child >= len(nodes):
                break
            if node is None:
                continue
            node.left = nodes[child]
            child += 1
            if child < len(nodes):
                node.right = nodes[child]
                child += 1
        return nodes[0]
    if k in ("map", "hashmap"):
        return {to_py(t["key"], a): to_py(t["val"], b) for a, b in v}
    if k == "pair":
        return [to_py(t["a"], v[0]), to_py(t["b"], v[1])]
    return v


def _num(x):
    if isinstance(x, float) and (x != x or x in (float("inf"), float("-inf"))):
        return "NaN" if x != x else ("Infinity" if x > 0 else "-Infinity")
    return x


def from_py(t, v):
    k = t["k"]
    if k == "listnode":
        out = []
        while v is not None:
            out.append(from_py({"k": "int"}, v.val))
            if len(out) > 2000000:
                out.append("<list longer than 2e6 nodes: cycle?>")
                break
            v = v.next
        return out
    if k == "treenode":
        if v is None:
            return []
        out, queue, head = [v], [v], 0
        while head < len(queue) and len(out) < 4000000:
            node = queue[head]
            head += 1
            out.append(node.left)
            out.append(node.right)
            if node.left is not None:
                queue.append(node.left)
            if node.right is not None:
                queue.append(node.right)
        while out and out[-1] is None:
            out.pop()
        return [None if n is None else from_py({"k": "int"}, n.val) for n in out]
    if v is None:
        return None
    if k in ("int", "long"):
        return int(v) if isinstance(v, bool) else _num(v)
    if k == "double":
        return _num(float(v)) if isinstance(v, (int, float)) else v
    if k == "list":
        if isinstance(v, (str, bytes)):
            return v
        return [from_py(t["of"], x) for x in v]
    if k in ("map", "hashmap"):
        items = v.items() if isinstance(v, dict) else v
        return [[from_py(t["key"], a), from_py(t["val"], b)] for a, b in items]
    if k == "pair":
        a, b = v
        return [from_py(t["a"], a), from_py(t["b"], b)]
    return v


def _namespace():
    ns = {"__name__": "__main__", "__builtins__": builtins, "ListNode": ListNode, "TreeNode": TreeNode}
    for name in ("List", "Optional", "Dict", "Tuple", "Set", "Deque", "Any", "Union", "Callable"):
        ns[name] = getattr(typing, name)
    return ns


def _register(src):
    linecache.cache[SOURCE_NAME] = (len(src), None, src.splitlines(True), SOURCE_NAME)


def _user_traceback(exc):
    frames = [f for f in traceback.extract_tb(exc.__traceback__) if f.filename == SOURCE_NAME]
    lines = ["Traceback (most recent call last):"] if frames else []
    if len(frames) > 14:
        lines.append("  ... %d earlier frames hidden ..." % (len(frames) - 14))
        frames = frames[-14:]
    for f in frames:
        lines.append('  File "%s", line %d, in %s' % (SOURCE_NAME, f.lineno, f.name))
        if f.line:
            lines.append("    " + f.line.strip())
    lines.extend(x.rstrip("\n") for x in traceback.format_exception_only(type(exc), exc))
    return "\n".join(lines)


def _compile(src):
    _register(src)
    return compile(src, SOURCE_NAME, "exec")


def _result(status, **kw):
    out = {"status": status}
    out.update(kw)
    return json.dumps(out, separators=(",", ":"), ensure_ascii=False)


def _capture_text():
    return io.StringIO()


def run_function(src, spec_json, input_json, measure_memory=False):
    spec = json.loads(spec_json)
    params = [parse_type(p["type"]) for p in spec["params"]]
    ret = parse_type(spec.get("returns", "void"))
    try:
        code = _compile(src)
    except SyntaxError as e:
        return _result("syntax", error=_user_traceback(e))
    out = _capture_text()
    saved = sys.stdout
    sys.stdout = out
    peak = None
    try:
        ns = _namespace()
        exec(code, ns)
        if spec.get("style") == "class":
            if "Solution" not in ns:
                raise NameError("class Solution is not defined")
            fn = getattr(ns["Solution"](), spec["name"])
        else:
            if spec["name"] not in ns:
                raise NameError("function %s is not defined" % spec["name"])
            fn = ns[spec["name"]]
        args = [to_py(t, a) for t, a in zip(params, json.loads(input_json))]
        if measure_memory:
            tracemalloc.start()
            tracemalloc.reset_peak()
        t0 = time.perf_counter_ns()
        res = fn(*args)
        ns_used = time.perf_counter_ns() - t0
        if measure_memory:
            peak = tracemalloc.get_traced_memory()[1]
            tracemalloc.stop()
        if ret["k"] == "void":
            res = args[spec.get("outputParam", 0)]
            value = from_py(params[spec.get("outputParam", 0)], res)
        else:
            value = from_py(ret, res)
        return _result("ok", ns=ns_used, result=value, stdout=out.getvalue()[:STDOUT_CAP], peak=peak)
    except SystemExit as e:
        return _result("exit", error="exit() called with code %r" % (e.code,), stdout=out.getvalue()[:STDOUT_CAP])
    except MemoryError as e:
        return _result("memory", error="MemoryError", stdout=out.getvalue()[:STDOUT_CAP])
    except BaseException as e:
        return _result("error", error=_user_traceback(e), stdout=out.getvalue()[:STDOUT_CAP])
    finally:
        if tracemalloc.is_tracing():
            tracemalloc.stop()
        sys.stdout = saved


def run_design(src, spec_json, input_json, measure_memory=False):
    spec = json.loads(spec_json)
    ctor = [parse_type(p["type"]) for p in spec["ctor"]["params"]]
    methods = {
        name: ([parse_type(p["type"]) for p in m["params"]], parse_type(m.get("returns", "void")))
        for name, m in spec["methods"].items()
    }
    try:
        code = _compile(src)
    except SyntaxError as e:
        return _result("syntax", error=_user_traceback(e))
    out = _capture_text()
    saved = sys.stdout
    sys.stdout = out
    peak = None
    try:
        ns = _namespace()
        exec(code, ns)
        cls = ns.get(spec["className"])
        if cls is None:
            raise NameError("class %s is not defined" % spec["className"])
        ops, all_args = json.loads(input_json)
        results = []
        total = 0
        if measure_memory:
            tracemalloc.start()
            tracemalloc.reset_peak()
        t0 = time.perf_counter_ns()
        obj = cls(*[to_py(t, a) for t, a in zip(ctor, all_args[0])])
        total += time.perf_counter_ns() - t0
        results.append(None)
        for op, raw in zip(ops[1:], all_args[1:]):
            types, rt = methods[op]
            args = [to_py(t, a) for t, a in zip(types, raw)]
            t0 = time.perf_counter_ns()
            r = getattr(obj, op)(*args)
            total += time.perf_counter_ns() - t0
            results.append(None if rt["k"] == "void" else from_py(rt, r))
        if measure_memory:
            peak = tracemalloc.get_traced_memory()[1]
            tracemalloc.stop()
        return _result("ok", ns=total, result=results, stdout=out.getvalue()[:STDOUT_CAP], peak=peak)
    except SystemExit as e:
        return _result("exit", error="exit() called with code %r" % (e.code,), stdout=out.getvalue()[:STDOUT_CAP])
    except MemoryError:
        return _result("memory", error="MemoryError", stdout=out.getvalue()[:STDOUT_CAP])
    except BaseException as e:
        return _result("error", error=_user_traceback(e), stdout=out.getvalue()[:STDOUT_CAP])
    finally:
        if tracemalloc.is_tracing():
            tracemalloc.stop()
        sys.stdout = saved


class _Capture(io.BytesIO):
    """Output buffer that survives close(): the TextIOWrapper around it closes it when sys.stdout is
    restored (or the program closes sys.stdout), and a closed BytesIO would lose what was printed."""

    def close(self):
        pass


def run_stdio(src, stdin_text, measure_memory=False):
    """Runs a full program. sys.stdin/sys.stdout (including .buffer) are replaced for the run."""
    try:
        code = _compile(src)
    except SyntaxError as e:
        return _result("syntax", error=_user_traceback(e))
    raw_out = _Capture()
    saved_in, saved_out = sys.stdin, sys.stdout
    sys.stdin = io.TextIOWrapper(io.BytesIO(stdin_text.encode("utf-8")), encoding="utf-8")
    sys.stdout = io.TextIOWrapper(raw_out, encoding="utf-8", write_through=True)
    status, error, peak = "ok", None, None
    if measure_memory:
        tracemalloc.start()
    t0 = time.perf_counter_ns()
    try:
        exec(code, {"__name__": "__main__", "__builtins__": builtins})
    except SystemExit as e:
        if e.code not in (None, 0):
            status, error = "exit", "exit code %r" % (e.code,)
    except MemoryError:
        status, error = "memory", "MemoryError"
    except BaseException as e:
        status, error = "error", _user_traceback(e)
    elapsed = time.perf_counter_ns() - t0
    if tracemalloc.is_tracing():
        peak = tracemalloc.get_traced_memory()[1]
        tracemalloc.stop()
    try:
        sys.stdout.flush()
    except Exception:
        pass
    sys.stdin, sys.stdout = saved_in, saved_out
    text = raw_out.getvalue().decode("utf-8", "replace")
    return _result(status, ns=elapsed, stdout=text, error=error, peak=peak)
