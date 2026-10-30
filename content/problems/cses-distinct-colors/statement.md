You get a tree with `n` nodes rooted at node 1; every node has a color. For each node, count the different colors
in its subtree (the node and everything below it).

## Input

- Line 1: an integer `n`.
- Line 2: `n` integers `c₁ … cₙ`, the colors.

- Next `n − 1` lines: two integers `a` and `b`, an edge between nodes `a` and `b`.

## Output

One line with `n` integers: the number of distinct colors in the subtree of nodes `1 … n`.

## Constraints

- `1 ≤ n ≤ 2·10⁵`
- `1 ≤ a, b ≤ n`
- `1 ≤ cᵢ ≤ 10⁹`
