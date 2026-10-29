There are `N` defense towers arranged in a circle, one unit apart, so tower `0` and tower `N−1` are neighbours. Tower `i` has a power `P[i]` and a range `R[i]`.

An active tower neutralizes itself and every tower within distance `R[i]` of it, in both directions around the circle. Find the minimum number of towers to keep active so that every tower is neutralized.

## Input

- Line 1: `N`.
- Then `N` lines, each `P[i] R[i]`.

## Output

One integer: the minimum number of active towers.

## Constraints

- `1 ≤ N ≤ 10⁵` (assumed; the bound was cut off in the source)
- `1 ≤ P[i] ≤ 1000`
- `0 ≤ R[i] ≤ N`
