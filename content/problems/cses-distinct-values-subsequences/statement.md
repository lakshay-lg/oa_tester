Given an array of `n` integers, count its **subsequences** (any non-empty selection of elements, kept in their
original order) in which all chosen elements are **different**. Two subsequences are different if they use
different positions, even when the values are the same.

Print the count modulo `10⁹ + 7`.

## Input

- Line 1: the integer `n`.
- Line 2: `n` integers `x₁ … xₙ`.

## Output

One integer: the number of such subsequences, modulo `10⁹ + 7`.

## Constraints

- `1 ≤ n ≤ 2·10⁵`
- `1 ≤ xᵢ ≤ 10⁹`
