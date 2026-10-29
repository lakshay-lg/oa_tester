## What it is really asking

Two problems stacked together. First, a range-sum check: with prefix sums of `P·Q` and `Q`, any sub-window's VWAP is `O(1)`. Second, once you know which windows are defective, "fewest points that hit every interval" is the textbook interval stabbing problem, solved greedily by always placing the point at the earliest right endpoint that is still unhit.

## Approach

1. Build prefix sums of `Q` and of `P·Q` once. Each query gets `A` (sum of `P·Q`) and `B` (sum of `Q`) for `[L, R]` in `O(1)`.
2. Sweep start `i` from `L` to `R`, keeping `pending`: the smallest right end among defective windows seen so far that no alert covers yet.
3. When `i` moves past `pending`, those windows can only be hit at or before `pending`, so place an alert at `pending`, count it, and clear it.
4. For the current `i`, scan lengths from `Kmin` upward and stop at the first defective window, or as soon as the right end reaches `pending` (such a window already contains `pending`, so it will be covered).
5. After the sweep, add one more alert if anything is still pending.

The defect test without floating point: with `VWAP_main = A / B` and `VWAP_sub = Spq / Sq`, the condition `|Spq/Sq − A/B| ≤ A/(20B)` becomes `20 · |B·Spq − A·Sq| ≤ A·Sq`.

## Complexity

Per query `O(W · (Kmax − Kmin + 1))` in the worst case, where `W = R − L + 1`, and usually far less because of the early stops. Space `O(N)`.

## Pitfalls

- Do not compare VWAPs as floating point. The 5% boundary is inclusive, and a window sitting exactly on it can flip either way with doubles.
- The cross-multiplied products reach about 10³³, beyond 64-bit. Use `unsigned __int128` (or Python integers) and take the absolute difference by comparing first, so nothing goes negative.
- For each start `i`, only the **shortest** defective window matters. Any longer one starting at `i` contains it, so whatever stabs the short one stabs the long one too.
- A query with no defective windows needs 0 alerts.
