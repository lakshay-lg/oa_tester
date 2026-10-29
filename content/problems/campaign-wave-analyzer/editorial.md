## What it is really asking

It is a "maximum subarray sum" problem with a shape rule attached: the chosen days must go up, then down, then up, with each of the three parts having at least one step. The answer can be negative, because you must pick some wave even when every score is below zero. The trick is to track, for each day, the best wave-in-progress ending there in each of the three phases.

## Approach

1. Keep three values for the current day `i`, each the best sum of a valid partial wave ending exactly at `i`: `up1` (still in the first rise), `down` (in the fall), `up2` (in the second rise, so already a complete wave).
2. If `a[i−1] < a[i]` (a rising step): `up1 = a[i] + max(a[i−1], up1)`, meaning either a new rise starting at `i−1` or extending the old one; `up2 = a[i] + max(down, up2)`, meaning the first rise after the fall, or continuing the second rise.
3. If `a[i−1] > a[i]` (a falling step): `down = a[i] + max(up1, down)`.
4. Any state the step does not allow becomes "impossible". The answer is the largest `up2` seen on any day.

On the example, at day 5 the states give `up2 = −4`, which is the best.

## Complexity

Time `O(n)`, space `O(1)` beyond the input.

## Pitfalls

- You cannot start from 0 like Kadane's algorithm usually does. A wave always includes its full shape, so negative values inside it still count.
- Each phase needs at least one step, so a wave has at least 4 days.
- Two equal neighbouring days break every phase (strict rise and fall).
- Sums reach about 10¹⁴. Use `long long`, and a very negative sentinel for "no wave here" instead of 0.
