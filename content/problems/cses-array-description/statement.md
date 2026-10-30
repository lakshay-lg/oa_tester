An array has `n` integers, each between `1` and `m`, and any two neighbours differ by at most `1`. You know some
of the values; the unknown ones are given as `0`. How many arrays match this description?

Print the count modulo `10⁹ + 7`.

## Input

- Line 1: integers `n` and `m`.
- Line 2: `n` integers `x₁ … xₙ`, where `0` means unknown.

## Output

One integer: the number of matching arrays modulo `10⁹ + 7`.

## Constraints

- `1 ≤ n ≤ 10⁵`
- `1 ≤ m ≤ 100`
- `0 ≤ xᵢ ≤ m`
