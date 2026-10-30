A game has `n` rooms and `m` one-way teleporters. Every day you start in room `1` and must reach room `n`, and
each teleporter can be used **at most once** during the whole game. How many days can you play, and with which
routes?

## Input

- Line 1: integers `n` and `m`.
- Next `m` lines: two integers `a` and `b`: a teleporter from room `a` to room `b`. No two teleporters have the
  same pair `(a, b)`.

## Output

First the maximum number of days `k`. Then for every day the number of rooms on its route, and on the next line
the rooms in order, from `1` to `n`. Any valid set of routes is accepted.

## Constraints

- `2 ≤ n ≤ 500`
- `1 ≤ m ≤ 1000`
- `1 ≤ a, b ≤ n`
