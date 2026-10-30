A game has `n` rooms and `m` one-way tunnels. Each tunnel changes your score by some amount, which may be
negative, and you may use a tunnel any number of times. You start in room `1` with score `0` and want to finish in
room `n`. What is the maximum score you can have when you finish?

## Input

- Line 1: integers `n` and `m`.
- Next `m` lines: three integers `a`, `b` and `x`: a tunnel from room `a` to room `b` that adds `x` to your score.

Room `n` can be reached from room `1`.

## Output

One integer: the maximum score, or `-1` if the score can be made arbitrarily large.

## Constraints

- `1 ≤ n ≤ 2500`
- `1 ≤ m ≤ 5000`
- `1 ≤ a, b ≤ n`
- `−10⁹ ≤ x ≤ 10⁹`
