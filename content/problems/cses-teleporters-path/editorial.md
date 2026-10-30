## Approach

This is a directed Euler path from 1 to `n`. It exists exactly when:

- level 1 has `out − in = 1`, level `n` has `in − out = 1`, and every other level has `in = out`;
- all teleporters can be reached from level 1.

Check the degrees, then run Hierholzer's algorithm from level 1: keep a stack; if the top level still has an
unused teleporter, take it and push its target, otherwise pop the level into the route. The route comes out
backwards: reverse it. If it has fewer than `m + 1` levels, some teleporters were unreachable: `IMPOSSIBLE`.

## Complexity

Time `O(n + m)`, space `O(n + m)`.

## Pitfalls

- Balanced degrees are not enough: the teleporters must also be connected.
- Keep a per-level pointer to the next unused teleporter to stay linear.
- The recursive version recurses as deep as the route is long; the reference uses a stack.
