A street has `n` buildings, numbered `1 … n`, each with a pizzeria and an apartment. A pizza from building
`a` costs `p_a`, and delivering it to building `b` adds `|a − b|`. Process `q` queries: change the pizza price
of one building, or say what the cheapest pizza delivered to building `k` costs (including the pizzeria in
building `k` itself).

## Input

- Line 1: integers `n` and `q`.
- Line 2: `n` integers `p₁ … pₙ`, the starting prices.
- Next `q` lines: either `1 k x` (building `k`'s price becomes `x`) or `2 k` (the cheapest pizza delivered
  to building `k`).

## Output

For each query of the second kind, one line with the lowest total price.

## Constraints

- `1 ≤ n, q ≤ 2·10⁵`
- `1 ≤ pᵢ, x ≤ 10⁹`
- `1 ≤ k ≤ n`
