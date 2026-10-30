A game has `n` rooms and `m` one-way tunnels, and room `i` holds `kᵢ` coins. You may start in any room, walk
through tunnels as long as you like, and stop in any room. Each room's coins can be collected once. What is the
largest number of coins you can collect?

## Input

- Line 1: integers `n` and `m`.
- Line 2: `n` integers `k₁ … kₙ`.
- Next `m` lines: two integers `a` and `b`: a tunnel from room `a` to room `b`.

## Output

One integer: the maximum number of coins.

## Constraints

- `1 ≤ n ≤ 10⁵`
- `1 ≤ m ≤ 2·10⁵`
- `1 ≤ kᵢ ≤ 10⁹`
- `1 ≤ a, b ≤ n`
