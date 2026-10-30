## Approach

Keep the elements where they are and track which slots are still present with a Fenwick tree holding 1 for
each present slot. The element at current position `p` is in the smallest slot `s` whose prefix count
reaches `p`.

Find `s` by descending the tree: start at 0 and, for each power of two from the largest down, step forward
by it if the tree cell there is still below the remaining `p` (subtracting the cell from `p`). The slot is
the position reached plus one. Print it, then add −1 at that slot.

## Complexity

Time `O(n log n)`, space `O(n)`.

## Pitfalls

- `vector::erase` or a Python `list.pop(i)` looks short but moves up to `n` elements each time: `O(n²)`.
- Positions refer to the list after the earlier removals, not to the original list.
