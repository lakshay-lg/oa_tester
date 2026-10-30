## Approach

By the max-flow min-cut theorem, the fewest streets separating 1 from `n` equals the maximum flow when every street
has capacity 1. Model each street as capacity 1 in both directions and find the maximum flow with augmenting paths
(BFS): the flow is at most the number of streets at crossing 1, so at most `n − 1` rounds.

When no augmenting path is left, search from crossing 1 along arcs with remaining capacity. The reached crossings
form a set `S` with `1 ∈ S` and `n ∉ S`, and every street with exactly one end in `S` is saturated. Those streets
are a minimum cut: print them.

## Complexity

Time `O(n·m)`, space `O(n + m)`.

## Pitfalls

- Listing saturated streets is not enough: a saturated street need not cross the cut. Use the reachable set.
- Streets are two-way: both directions must be able to carry flow.
- If crossings 1 and `n` are already apart, the answer is 0.
