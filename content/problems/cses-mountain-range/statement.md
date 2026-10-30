`n` mountains stand in a row, with heights `h₁ … hₙ`. A hang glider starts on any mountain and can glide from
mountain `a` to mountain `b`, in either direction, when `a` is **strictly taller** than `b` and than every
mountain between them. From each mountain reached, the glider may continue in the same way.

What is the largest number of mountains one route can visit, counting the starting mountain?

## Input

- Line 1: the integer `n`.
- Line 2: `n` integers `h₁ … hₙ`.

## Output

One integer: the maximum number of mountains on a route.

## Constraints

- `1 ≤ n ≤ 2·10⁵`
- `1 ≤ hᵢ ≤ 10⁹`
