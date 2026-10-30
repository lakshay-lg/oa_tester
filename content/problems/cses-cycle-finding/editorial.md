## Approach

Bellman–Ford with every distance starting at 0 (as if a new node had a 0-length edge to every node), so cycles
anywhere in the graph are found. Relax all edges `n` times, recording for each node the node it was last improved
from. Without negative cycles, nothing changes in round `n`.

If some node `x` improves in round `n`, follow the recorded links back from `x` `n` times: the walk must have
entered a cycle of the link graph, and that cycle is negative. Collect it by following the links from that node
until it repeats, then print it in edge order (the links point backwards, so reverse them).

## Complexity

Time `O(n·m)`, about 1.25·10⁷ relaxations. Space `O(n + m)`.

## Pitfalls

- Starting only from node 1 misses cycles that node 1 cannot reach.
- The node improved in round `n` may lie after the cycle rather than on it: step back `n` times first.
- Print the cycle in edge direction, starting and ending with the same node.
