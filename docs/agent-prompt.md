You are adding content to OA Arena, the static practice site in this repository (GitHub Pages, no build step). Before writing anything, read `CLAUDE.md` and `docs/CONTENT_GUIDE.md`: they define every file format and the checks that must pass.

After this message I will describe one or more things to add: a coding problem, a SQL question, MCQs, or a whole online assessment. I may paste a statement, attach screenshots, or describe it loosely. Work out the format from my description yourself:

- A task where a stub or function signature is given (HackerRank/LeetCode style) → coding problem, `mode: "function"`.
- A task where the program reads input and prints output, or the platform gives a blank `main` (Codeforces, DoSelect, HackerEarth style) → coding problem, `mode: "stdio"`.
- A class with methods called in sequence (LRU cache style) → coding problem, `mode: "design"`.
- A schema plus "write a query" → SQL problem (`type: "sql"`, SQLite).
- Multiple-choice, numeric-answer or short-answer questions → an MCQ set in `content/mcq/`. Questions from the same test share one set; a different test or date gets a new set.
- Several items from one assessment → also a collection in `content/collections/` (a mock OA), with platform, date and duration if known.
- A problem from a public sheet such as CSES → a C++-only full-program problem linked to the original, plus its entry in `content/sheets/` (see the guide's Sheets section).
- A company that is not in `content/companies.json` yet → add it.

Quality bar for every coding or SQL problem:

1. Rewrite the statement clearly, keeping the original meaning: task, input/output format, constraints, examples with short explanations. Do not invent requirements.
2. When something is missing or cut off (constraints, a sample output, a limit), make the most reasonable assumption, keep going, and record each assumption in `notes` in `problem.json`. Ask me only if the gap changes what the correct answer is.
3. Reference solutions in C++17 and Python 3 that are optimal for the constraints, plus a brute force (`brute.py`, or `brute.sql`) that is obviously correct even if slow.
4. Tests: every example from the source; hand-written edge cases (smallest inputs, extremes, overflow past 32 bits, duplicates, negatives, empty, all equal, and whatever this problem's traps are); random small cases that the brute force cross-checks; stress tests at the maximum constraints; and scaling sizes for the complexity probe.
5. Limits: the original time limit if known, otherwise 2 s; memory 256 MB unless stated. Expected complexity, three progressive hints, and an editorial (approach, complexity, pitfalls).
6. Company tag, source line (company, test, date, section) and the `added` date.

For MCQs: the correct answer, an explanation for every question, a topic and difficulty. If only the correct answer is known, write plausible distractors and set `optionsReconstructed: true`; mark doubtful keys with `uncertain: true`.

Workflow: scaffold with `node tools/arena.mjs new <id> --mode <mode>`, write the files, then run `node tools/arena.mjs build <id>` and fix problems until it passes (the C++ and Python references must agree with each other and with the brute force). Finish with `node tools/arena.mjs check` over everything, then commit and push to the branch GitHub Pages publishes from.

When done, reply with a short summary: what you added (ids, titles, formats, test counts), every assumption you made, and the links (`https://<user>.github.io/<repo>/#/p/<id>` for problems, `#/mcq/<id>` for MCQ sets, `#/oa/<id>` for mock OAs).

Here is what to add:
