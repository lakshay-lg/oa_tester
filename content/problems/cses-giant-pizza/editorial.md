## Approach

2-SAT. Make two nodes per topping: "`x` is on" and "`x` is off". A person's wishes `A or B` become two
implications, `not A → B` and `not B → A`, as arcs of a graph.

Find the strongly connected components (Kosaraju or Tarjan). If "`x` on" and "`x` off" share a component for some
`x`, they imply each other: no choice works. Otherwise, with the components numbered in topological order, put
topping `x` on exactly when the component of "`x` on" comes after the component of "`x` off". This always
satisfies every wish.

## Complexity

Time `O(n + m)`, space `O(n + m)`.

## Pitfalls

- Add both implications for every wish.
- A wish can name the same topping twice, like `+ 1 + 1` or `+ 1 - 1`; the implications handle it without special
  cases.
- With Kosaraju the components come out in topological order; with Tarjan they come out in reverse topological
  order, which flips the comparison.
