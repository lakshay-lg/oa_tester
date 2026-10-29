You are given daily engagement scores `engagementScores` of length `n` (values can be negative). A **campaign wave** is a stretch of consecutive days from day `l` to day `r` that can be split at two days `p` and `q` (`l < p < q < r`) such that:

1. from `l` to `p`, engagement keeps rising (each day strictly above the previous one);
2. from `p` to `q`, engagement keeps falling (strictly);
3. from `q` to `r`, engagement keeps rising again (strictly).

Print the maximum **sum** of scores over all possible waves.

## Input

- Line 1: `n`.
- Line 2: the `n` scores.

## Output

One integer: the largest total engagement of any wave. Every test contains at least one wave.

## Constraints

- `4 ≤ n ≤ 10⁵`
- `−10⁹ ≤ engagementScores[i] ≤ 10⁹`
- Time limit 1 second.
