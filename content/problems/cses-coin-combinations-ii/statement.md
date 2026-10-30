You have coins of `n` different values and an unlimited number of each. Count the ways to pay exactly `x` when
the **order does not matter**: `2 + 3` and `3 + 2` are the same way. In other words, count how many different
choices of "how many coins of each value" add up to `x`.

Print the count modulo `10⁹ + 7`.

## Input

- Line 1: integers `n` and `x`.
- Line 2: `n` distinct integers `c₁ … cₙ`, the coin values.

## Output

One integer: the number of ways modulo `10⁹ + 7`.

## Constraints

- `1 ≤ n ≤ 100`
- `1 ≤ x ≤ 10⁶`
- `1 ≤ cᵢ ≤ 10⁶`
