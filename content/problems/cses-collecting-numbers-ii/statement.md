An array contains each number from `1` to `n` exactly once. As in *Collecting Numbers*, you collect `1 … n` in
increasing order, and each round walks the array from left to right picking up as many of the next needed
numbers as possible.

You are given `m` operations. Each one swaps the numbers at two positions. After **every** operation, report how
many rounds collecting would take for the current array.

## Input

- Line 1: integers `n` and `m`.
- Line 2: `n` integers, a permutation of `1 … n`.
- Next `m` lines: two integers `a` and `b`. Swap the numbers at positions `a` and `b` (1-based).

## Output

`m` lines: the number of rounds after each swap.

## Constraints

- `1 ≤ n, m ≤ 2·10⁵`
- `1 ≤ a, b ≤ n` (positions may be equal)
