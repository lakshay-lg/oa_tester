# OA Arena

Practice coding and SQL problems in the browser, run your own test cases and see how execution time grows with input size. Browse the [problem index](content/index.json), work through a practice sheet or take a timed mock assessment.

[Run locally](#running-it-locally) · [Add a problem](#adding-problems) · [Inspect the validator](tools/arena.mjs)

## How the judge checks a problem

A fast solution can agree with a flawed example. OA Arena checks the reference answers before using them to grade submissions.

| Stage | What gets checked |
| --- | --- |
| Reference solutions | The validator runs C++ and Python implementations on the same inputs and reports disagreements by test ID. |
| Small cases | An independent brute-force implementation checks examples, edge cases and small random inputs. This catches errors shared by both optimized solutions. |
| Stress tests | Maximum-size inputs help expose solutions that pass small examples but exceed the time limit. |
| Scaling probe | After a submission passes, the judge measures runtime across increasing input sizes. The growth estimate is empirical and depends on the device. |

To see a complete example, open [Palindrome Transformation](content/problems/palindrome-transformation/). To check that problem from the repository root, run `node tools/arena.mjs check palindrome-transformation` with Node.js 20+, `g++` and Python 3 installed.

## Practice in the browser

C++17 runs through Clang compiled to WebAssembly, Python runs through Pyodide, and SQL runs in SQLite via sql.js. Submissions stay in the browser. The first C++ run downloads about 19 MB and the first Python run about 14 MB. The browser caches both runtimes.

- **Workspace.** CodeMirror editor with STL and standard-library suggestions, snippets, inline compile
  errors, optional vim keys; hints revealed one at a time; editorial and reference solutions behind a
  reveal; custom tests whose expected output comes from the reference; saved submissions.
- **Problem navigation.** Previous / next (or `[` / `]`), a random unsolved pick and a drawer with the whole
  list, all following the list you opened the problem from: a sheet in section order, the Problems page
  with its filters, a company or a mock OA. After an accepted submission the next problem is one click away.
- **MCQs.** Practice with instant feedback, timed tests with the paper's marking and a review flag, custom
  quizzes by topic, bookmarks, per-topic results.
- **Companies and mock OAs.** Everything grouped by company; a collection replays one real assessment on
  its original clock with hints hidden.
- **Sheets.** Curated problem lists, starting with ten sections of the CSES Problem Set. Every entry links
  to its original page and can be ticked off; the ones built here run on the judge and export as a `.cpp`
  file you can submit on CSES.
- **Three looks.** Workbench, Editorial and Midnight console, each in light and dark (or following the
  system), from the theme button.

Progress, drafts and submissions stay in your browser (export and import them in Settings).

## Adding problems

Open a Claude Code session on this repository, paste the prompt from the site's **Add content** page (the
same text is in [`docs/agent-prompt.md`](docs/agent-prompt.md)), then describe what to add: paste a
statement, attach screenshots, or describe it loosely. The workflow guides Claude Code through writing the statement, reference solutions, brute-force checker and tests, then running validation and publishing the changes. Details: [`CLAUDE.md`](CLAUDE.md) and
[`docs/CONTENT_GUIDE.md`](docs/CONTENT_GUIDE.md).

## Running it locally

Needs Node 20+; checking content also needs `g++` and `python3`.

```bash
node tools/arena.mjs serve --port 8080
```

```bash
node tools/arena.mjs check
```

Then open http://127.0.0.1:8080/. Browser tests in `tests/e2e/` use Playwright with Chromium.

## Publishing on GitHub Pages

In the repository's Settings → Pages, choose "Deploy from a branch", select `main` and `/ (root)`, and
save. The site appears at `https://<user>.github.io/<repo>/` a minute or two later; every push republishes
it. Note that a Pages site is public even when the repository is private.

## Limits of the in-browser C++

clang 8 targeting WebAssembly: C++17, no exceptions, no threads, no `__gnu_pbds`; recursion depth is
capped by the browser at roughly 30 000 frames. `long` is treated as 64-bit, as on Linux judges.

## Third-party code

Vendored runtime files and their licenses are listed in [`vendor/README.md`](vendor/README.md).
