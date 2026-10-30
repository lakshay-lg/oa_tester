A game has `n` planets and `m` one-way teleporters. Two planets belong to the same **kingdom** when each can be
reached from the other. Find the kingdoms.

## Input

- Line 1: integers `n` and `m`.
- Next `m` lines: two integers `a` and `b`: a teleporter from planet `a` to planet `b`.

## Output

First the number `k` of kingdoms, then for each planet a label between `1` and `k` such that two planets get the
same label exactly when they are in the same kingdom. Any valid labelling is accepted.

## Constraints

- `1 ≤ n ≤ 10⁵`
- `1 ≤ m ≤ 2·10⁵`
- `1 ≤ a, b ≤ n`
