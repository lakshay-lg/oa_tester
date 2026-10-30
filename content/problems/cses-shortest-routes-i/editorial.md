## Approach

Dijkstra's algorithm. Start with `dist[1] = 0` in a min-priority queue. Repeatedly pop the city `v` with the
smallest tentative distance `d`; if `d` is larger than `dist[v]`, the entry is outdated: skip it. Otherwise relax
every flight `v → u` of length `c`: if `d + c < dist[u]`, update `dist[u]` and push it.

Lengths are positive, so a city's distance is final when it is popped for the first time.

## Complexity

Time `O((n + m) log n)`, space `O(n + m)`.

## Pitfalls

- Distances reach 10¹⁴: 64-bit integers, and an "infinity" larger than any distance.
- Without skipping outdated queue entries, the same city is processed many times.
- Plain BFS ignores the lengths.
