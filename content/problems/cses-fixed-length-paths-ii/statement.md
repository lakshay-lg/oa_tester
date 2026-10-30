You get a tree with `n` nodes and two numbers `k₁ ≤ k₂`. Count the paths with at least `k₁` and at most `k₂`
edges. A path is determined by its two end nodes; `a`–`b` and `b`–`a` are the same path.

## Input

- Line 1: integers `n`, `k₁` and `k₂`.

- Next `n − 1` lines: two integers `a` and `b`, an edge between nodes `a` and `b`.

## Output

One integer: the number of such paths.

## Constraints

- `1 ≤ k₁ ≤ k₂ ≤ n ≤ 2·10⁵`
- `1 ≤ a, b ≤ n`
