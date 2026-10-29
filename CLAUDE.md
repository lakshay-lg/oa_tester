# OA Arena: notes for coding agents

A static practice site for online-assessment problems and MCQs, published with GitHub Pages straight from
this repository (no build step). The judge runs in the visitor's browser: C++ through clang 8 compiled to
WebAssembly, Python through Pyodide, SQL through sql.js.

## Adding content (the usual task)

The owner describes a problem, MCQs or a whole OA in chat, often pasting a statement or screenshots, and
expects you to do the rest. Follow `docs/CONTENT_GUIDE.md` exactly; `docs/agent-prompt.md` is the brief
they paste first. In short:

1. Decide the format from the description (function stub, full stdin/stdout program, class design, SQL,
   MCQ set, plus a collection when several items come from one assessment, plus a sheet entry for
   problems from a public list such as CSES). Add a company to `content/companies.json` if it is new.
2. `node tools/arena.mjs new <id> --mode function|stdio|design|sql` (assigns the next N°).
3. Write `statement.md`, `editorial.md`, `problem.json`, `solution.cpp`, `solution.py` (or `solution.sql`),
   `brute.py` (or `brute.sql`), `gen.js`, `tests.json`.
4. `node tools/arena.mjs build <id>` and fix every error and warning: the C++ reference, the Python
   reference and the brute force must agree on every test. Then `node tools/arena.mjs check` for the whole
   repository.
5. Commit `content/` (including the rebuilt `content/index.json`) and push to the branch Pages serves.
6. Reply with what you added, every assumption you made (also recorded in `notes`), and the links:
   `#/p/<id>`, `#/mcq/<id>`, `#/oa/<id>`.

Rules that keep the site consistent:

- When the source is incomplete, assume the most reasonable thing, write it in `notes`, and continue. Ask
  only when the gap changes the correct answer.
- Never hand-edit generated expected outputs (`expected`, `expectedHash`, `expectedPreview`) or
  `content/index.json`; `build` writes them.
- Never renumber problems or rename ids: progress and links depend on them.
- Every problem needs examples from the source, edge cases, brute-force-checked random cases, at least one
  maximum-size stress test, and scaling sizes (see the guide's checklist).
- Keep reference solutions within what the browser compiler supports: C++17 without exceptions, threads or
  `__gnu_pbds`. `__int128` is fine.
- CSES problems are C++-only full programs (`--cpp-only`, mode `stdio`, `"cses": {"task": N}`) with statements
  written in your own words; see the guide's section 6.
- Content work should not touch `app/`, `engines/` or `judge/` unless the owner asks.

## Repository map

| Path | What |
|---|---|
| `index.html` | page shell, import map, theme bootstrap |
| `app/` | the site (Preact + htm, no build): `app.js` routes, `pages/`, `workspace/` (problem page), `quiz/` (MCQ runner), `editor/` (CodeMirror), `lib/` (content loading, storage, router, theme), `css/` |
| `engines/` | browser judge: `judge.js` orchestrates; `cpp/` compiler and runner workers, `python/`, `sql/`, `gen.worker.js` |
| `judge/` | code shared by the browser and the tool: types, harnesses, checkers, limits, test expansion, seeded RNG, the fast cin/cout shim |
| `tools/arena.mjs` | content tool: `new`, `build`, `check`, `index`, `serve` (native g++, python3, sqlite3) |
| `content/` | problems, MCQ sets, collections, sheets, companies, generated index |
| `vendor/` | pinned third-party runtime files (see `vendor/README.md`) |
| `tests/e2e/` | Playwright checks of the engines and the UI |
| `docs/` | content guide and the agent brief |

## Checking changes to the site itself

```bash
node tools/arena.mjs serve --port 8090
```

```bash
node tests/e2e/ui-smoke.cjs http://127.0.0.1:8090
```

```bash
node tests/e2e/ui-flows.cjs http://127.0.0.1:8090
```

```bash
node tests/e2e/run-engine.cjs http://127.0.0.1:8090
```

```bash
node tests/e2e/run-fastio.cjs http://127.0.0.1:8090
```

`ui-smoke` opens every page and fails on console errors or sideways scrolling (`--themes` for all six
themes, `--phone` for a 390 px viewport, a directory argument saves screenshots). `run-engine` runs every
reference solution in every language inside Chromium and must stay all-pass. `run-fastio` compares the
browser's fast cin/cout against native g++ output.

## Things that are easy to get wrong

- Workers do not see the import map: engine code imports by relative path, never bare specifiers.
- In the browser, wasm32 `long` is 32-bit; `judge/lp64.js` rewrites `long` to `long long` in user code.
  Function harnesses read and write JSON; the C++ harness prints results on fd 3.
- For full programs, `judge/fastio-cpp.js` swaps `cin`/`cout` for faster equivalents (libc++ iostreams are
  about 30x slower than stdio in this sysroot). It turns itself off when the code also uses C stdio.
- Time limits: `limits.timeMs` is the original judge's C++ limit; `judge/limits.js` derives the browser
  limits (C++ ×1.5, Python ×5×2, stretched on slow devices, never tightened).
- Bump `ENGINE_VERSION` in `engines/assets.js` (or `HEADER_VERSION` in `engines/cpp/stdcxx.js`) when engine
  files or the precompiled header change, so browsers drop stale caches.
