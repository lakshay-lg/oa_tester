A game has `n` planets, and each planet has one teleporter that sends you to a fixed planet (possibly the same
one). You start on some planet and keep teleporting until you arrive at a planet you have already visited.

For every starting planet, how many teleports does that take?

## Input

- Line 1: the integer `n`.
- Line 2: `n` integers `t₁ … tₙ`: the teleporter of planet `i` leads to planet `tᵢ`.

## Output

`n` integers: the number of teleports for each starting planet.

## Constraints

- `1 ≤ n ≤ 2·10⁵`
- `1 ≤ tᵢ ≤ n`
