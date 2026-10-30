A game has `n` levels and `m` one-way teleporters, and the teleporters form **no cycles**. In how many different
ways can you get from level `1` to level `n`? Two ways are different if they use different sequences of
teleporters.

Print the count modulo `10⁹ + 7`.

## Input

- Line 1: integers `n` and `m`.
- Next `m` lines: two integers `a` and `b`: a teleporter from level `a` to level `b`.

## Output

One integer: the number of ways modulo `10⁹ + 7`.

## Constraints

- `1 ≤ n ≤ 10⁵`
- `1 ≤ m ≤ 2·10⁵`
- `1 ≤ a, b ≤ n`
