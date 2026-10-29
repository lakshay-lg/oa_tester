## Approach

Keep a `set` of boundaries, starting with `{0, x}`, and a `multiset` of gap lengths, starting with `{x}`.

For a new light at `p`:

1. `hi = *boundaries.upper_bound(p)` and `lo` is the element just before it.
2. Erase one copy of `hi − lo` from the gaps (by iterator from `find`).
3. Insert `p − lo` and `hi − p`, and insert `p` into the boundaries.
4. Print the largest gap, `*gaps.rbegin()`.

## Complexity

Time `O(n log n)`, space `O(n)`.

## Pitfalls

- `gaps.erase(value)` deletes every gap with that length; erase one element via `find`.
- Recomputing the maximum gap from scratch after each light is `O(n²)`.

## Faster: offline in reverse

Read all positions first. With every light in place, remove the lights in reverse order of addition: removing a
light merges its two neighbouring gaps, so the longest gap only grows and a single variable tracks it. Sort the
positions once, link each to its neighbours (a doubly linked list over the sorted order), and record the answer
before each removal. This is still `O(n log n)` because of the sort, but with a much smaller constant than the
set and multiset. The reference solution uses it.
