## Approach

Run Bellman–Ford for the **maximum** score: `best[1] = 0`, all others `−∞`, and in each round relax every
tunnel: `best[b] = max(best[b], best[a] + x)`. Without positive cycles, `n − 1` rounds give the answer `best[n]`.

A positive cycle makes the score unbounded only if you can get to it from room 1 and from it to room `n`.
Precompute which rooms are reachable from 1 and which can reach `n` (a search on the reversed tunnels). In round
`n`, any tunnel that still improves `best[b]` means `b` lies on or after a positive cycle; if `b` is reachable
from 1 and can reach `n`, print `-1`.

## Complexity

Time `O(n·m)`, about 1.25·10⁷ relaxations. Space `O(n + m)`.

## Pitfalls

- A positive cycle that cannot reach room `n` (or cannot be reached from room 1) does not matter: the answer
  is still finite.
- Dijkstra does not work with negative scores.
- Scores reach about 2.5·10¹² in absolute value: 64-bit, and do not add to `−∞`.
