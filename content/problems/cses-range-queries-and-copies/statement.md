You keep a list of arrays, all of length `n`; at the start the list holds one array. Process `q` queries
of three kinds: set one value in array `k`, report the sum of positions `a … b` in array `k`, or append a
copy of array `k` to the end of the list. Arrays are numbered from 1 in the order they were added.

## Input

- Line 1: integers `n` and `q`.
- Line 2: `n` integers `t₁ … tₙ`, the first array.
- Next `q` lines: `1 k a x` (in array `k`, position `a` becomes `x`), `2 k a b` (sum of positions `a … b` of
  array `k`) or `3 k` (append a copy of array `k`).

## Output

For each sum query, one line with the sum.

## Constraints

- `1 ≤ n, q ≤ 2·10⁵`
- `1 ≤ tᵢ, x ≤ 10⁹`
- `1 ≤ a ≤ b ≤ n`
- `k` names an array that exists at that moment.
