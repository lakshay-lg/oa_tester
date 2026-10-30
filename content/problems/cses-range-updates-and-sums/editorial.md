## Approach

A segment tree with lazy propagation. Each node stores its range sum and a pending update for its children:
an optional assignment `s` and an addition `d` (meaning "assign `s` if set, then add `d`").

- Applying an assignment to a node: `sum = s · len`, record `s`, clear `d`.
- Applying an addition: `sum += d · len`; if an assignment is pending, add `d` to it, otherwise add `d` to
  the pending addition.

Before descending into a node's children, push its pending update to both children and clear it. Updates
and sums then visit `O(log n)` nodes.

## Complexity

Time `O(n + q log n)`, space `O(n)`.

## Pitfalls

- The order of pending updates matters: an assignment after an addition discards it.
- A value reaches `10⁶ + 2·10⁵ · 10⁶`, a sum about `4·10¹⁶`: 64-bit.
