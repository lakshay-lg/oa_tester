## Approach

Kingdoms are strongly connected components (SCCs). Kosaraju's algorithm:

1. DFS over all planets, recording each planet when it finishes.
2. Go through the planets in reverse finishing order. Each one not yet labelled starts a search on the
   **reversed** teleporters; everything it reaches that is unlabelled forms one kingdom.

The reversed graph has the same kingdoms, and the reverse finishing order makes each search start in a kingdom
that no unlabelled kingdom can be reached from (in the reversed graph), so the search cannot leak into another
kingdom.

## Complexity

Time `O(n + m)`, space `O(n + m)`.

## Pitfalls

- The second pass must use the reversed teleporters.
- Recursive DFS goes as deep as the longest route without repeats; the reference uses explicit stacks. This
  site's tests keep routes short enough for recursion too.
