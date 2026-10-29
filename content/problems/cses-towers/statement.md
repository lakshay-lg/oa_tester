You get `n` cubes in a fixed order and build towers with them. A cube may only be placed on top of a **strictly
larger** cube. Process the cubes in the given order: each one either goes on top of an existing tower or starts a
new tower. What is the minimum number of towers?

## Input

- Line 1: the integer `n`.
- Line 2: `n` integers `k₁ … kₙ`, the cube sizes.

## Output

One integer: the minimum number of towers.

## Constraints

- `1 ≤ n ≤ 2·10⁵`
- `1 ≤ kᵢ ≤ 10⁹`
