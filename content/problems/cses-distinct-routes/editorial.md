## Approach

The days are paths from 1 to `n` that share no teleporter, and by Menger's theorem their maximum number is the
maximum flow with capacity 1 on every teleporter. Find it with augmenting paths: each search (DFS over arcs with
capacity left, reverse arcs included) adds one unit, and there are at most `m` units.

Then decompose the flow into routes: start at room 1 and repeatedly take a teleporter that carries flow and has not
been used in a printed route yet, until you reach `n`. Flow conservation guarantees you never get stuck before
`n`. Repeat once per day.

## Complexity

Time `O(m²)` for at most `m` augmentations of `O(m)` each. Space `O(n + m)`.

## Pitfalls

- The reverse arcs are needed: without them, an early greedy path can block a better set of routes.
- Only teleporters with flow 1 (capacity used) belong to routes; reverse arcs are bookkeeping.
- A route may pass through a room more than once; that is allowed as long as no teleporter repeats.
