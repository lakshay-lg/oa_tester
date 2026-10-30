## Approach

Following teleporters from any planet eventually loops on a cycle; each component of the graph is one cycle with
trees hanging into it. Precompute, by walking from every unvisited planet:

- which planets are on a cycle, each cycle's length, and every cycle planet's position on its cycle;
- for every planet, its cycle (component), its distance `depth` to the cycle, and the cycle planet `entry` where
  it arrives.

For a question `(a, b)` in the same component:

- `b` on the cycle: the answer is `depth[a] + (pos[b] − pos[entry[a]]) mod len`.
- `b` not on the cycle: `a` reaches `b` only on its way down, so `depth[a] ≥ depth[b]` and jumping
  `depth[a] − depth[b]` teleports from `a` (binary lifting) must land on `b`; then the answer is the difference.

Anything else is `-1`.

## Complexity

Time `O((n + q) log n)`, space `O(n log n)`.

## Pitfalls

- Planets in different components can never reach each other.
- A planet on the cycle can never reach a tree planet.
- `a = b` needs 0 teleports.
