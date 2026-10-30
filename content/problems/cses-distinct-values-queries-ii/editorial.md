## Approach

For each position `i` let `next[i]` be the next position holding the same value (`n + 1` if there is none).
The range `a … b` repeats a value exactly when some `i` in it has `next[i] ≤ b`, so the answer is `YES` iff
`min(next[a … b]) > b`: a minimum segment tree over `next`.

For updates, keep for every value the sorted set of positions holding it (compress the values offline, or
use a map). Setting position `k` from value `v` to `w`:

1. In `v`'s set, `k`'s predecessor `p` (if any) now continues to `k`'s successor: `next[p] = succ`.
2. Insert `k` into `w`'s set; `next[k]` becomes its successor there, and its predecessor `p'` (if any) gets
   `next[p'] = k`.

Each update changes at most three entries of the tree.

## Complexity

Time `O((n + q) log(n + q))`, space `O(n + q)`.

## Pitfalls

- An update to the value a position already has must change nothing (or be handled carefully: removing and
  re-inserting works too).
- Forgetting to fix the predecessor in the old value's set leaves a stale `next` that still points at `k`.
