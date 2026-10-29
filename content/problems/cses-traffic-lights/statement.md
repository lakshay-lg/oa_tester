A street has positions `0, 1, …, x`. Traffic lights are added at `n` distinct positions, one after another.
After each addition, report the length of the longest stretch of street between two consecutive lights
(the street's ends count as boundaries).

## Input

- Line 1: integers `x` and `n`.
- Line 2: `n` integers `p₁ … pₙ`, the positions in the order the lights are added.

## Output

`n` integers: the longest passage without lights after each addition.

## Constraints

- `1 ≤ x ≤ 10⁹`
- `1 ≤ n ≤ 2·10⁵`
- `0 < pᵢ < x`, all different
