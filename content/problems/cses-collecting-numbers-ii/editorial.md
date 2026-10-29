## Approach

Keep `pos[v]` and the number of **breaks**: values `v ≥ 2` with `pos[v] < pos[v − 1]`. Rounds = 1 + breaks.

For a swap of positions `a` and `b` holding values `x` and `y`, only the pairs `(x − 1, x)`, `(x, x + 1)`,
`(y − 1, y)`, `(y, y + 1)` can change. Put the valid ones in a small set (so a pair shared by `x` and `y` is
handled once), subtract their current breaks, swap the values and their positions, then add their breaks
again.

## Complexity

`O(n)` to start, `O(1)` per operation. Space `O(n)`.

## Pitfalls

- Recomputing all breaks after each swap is `O(n·m)`.
- When `|x − y| = 1` the pair `(min, max)` appears twice in the list; deduplicate or it is counted twice.
- `a = b` is allowed and changes nothing.
