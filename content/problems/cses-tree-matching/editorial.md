## Approach

Greedy from the leaves. A leaf `ℓ` has one edge, to its parent `p`. In a maximum matching either that edge
is used, or `p` is matched to someone else (otherwise add the edge), and then swapping `p`'s edge for
`(ℓ, p)` keeps the size. So it is safe to match leaves to their parents first.

Root the tree at 1, list the nodes in BFS order, and walk the list backwards (children before parents):
whenever a node and its parent are both unmatched, match them.

A DP gives the same result: `free(v)` / `any(v)` = best matching in `v`'s subtree with `v` unmatched / with no
restriction.

## Complexity

Time `O(n)`, space `O(n)`.

## Pitfalls

- Matching from the top down can fail: on the path a–b–c–d, pairing b with c first leaves a and d without
  partners. Go bottom-up.
