## Approach

Maximum bipartite matching with Kuhn's algorithm. Keep `partner[girl]`. For each boy, search for an augmenting
path: go through the girls he can dance with; skip girls already visited in this search; if a girl is free, or her
current partner can find another girl by the same search, give her to this boy. Each boy that succeeds adds one
pair.

This is the same as a maximum flow from a source to every boy, boys to girls, and girls to a sink, with all
capacities 1.

## Complexity

Time `O(n·k)`, space `O(n + m + k)`.

## Pitfalls

- Reset the visited marks for every boy (a time stamp avoids clearing arrays).
- Greedily pairing each boy with his first free girl is not maximal.
