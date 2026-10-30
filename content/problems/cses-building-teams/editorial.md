## Approach

Friends need different teams, so this is 2-colouring the friendship graph. For every pupil not coloured yet, give
them team 1 and run a BFS: each friend of a pupil in team `t` goes to team `3 − t`. If a friendship ever joins two
pupils of the same team, their component contains an odd cycle, which cannot be 2-coloured: print `IMPOSSIBLE`.

Pupils with no friends can go to either team.

## Complexity

Time `O(n + m)`, space `O(n + m)`.

## Pitfalls

- Start a new search from every uncoloured pupil: the graph may have many components.
- A recursive DFS recurses as deep as a component is large. This site's tests keep components small enough for
  that; on CSES, prefer BFS or an explicit stack.
