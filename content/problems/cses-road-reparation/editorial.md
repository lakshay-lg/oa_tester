## Approach

This is the minimum spanning tree. Kruskal's algorithm: sort the roads by cost and go through them from cheapest to
most expensive. Repair a road if its two cities are not connected yet (union-find tells you), and skip it
otherwise. A cheapest road between two parts that are not yet connected is always safe to take, which is why the
greedy order works.

If `n − 1` roads were repaired, print their total; otherwise some cities stay apart: `IMPOSSIBLE`.

## Complexity

Time `O(m log m)` for sorting, space `O(n + m)`. The memory limit is 128 MB here.

## Pitfalls

- The total reaches about 10¹⁴: 64-bit.
- Use union-find with path compression or union by size: plain parent chains can become `O(n)` deep.
- Prim's algorithm with a priority queue works too.
