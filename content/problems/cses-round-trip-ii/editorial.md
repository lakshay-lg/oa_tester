## Approach

Depth-first search with three colours: white (not visited), grey (on the current DFS path), black (finished).
From city `v`, a flight to a white city continues the search; a flight to a grey city `u` closes a cycle, since
`u` is an ancestor of `v` on the current path; a flight to a black city is harmless, because everything reachable
from a finished city was already explored without finding a way back.

On finding `u`, follow parent links from `v` back to `u` and print `u, …, v, u`. If the search finishes without a
grey hit, the graph is acyclic: `IMPOSSIBLE`.

## Complexity

Time `O(n + m)`, space `O(n + m)`.

## Pitfalls

- Treating every visited city as a cycle is wrong in a directed graph: a black city is not on the current path.
- Start a search from every white city; the cycle may be anywhere.
- The reference uses an explicit stack. This site's tests keep paths short enough for a recursive DFS too.
