## Approach

Sort the movies by end time and keep a multiset with the time each member is free again (`k` zeros at first).
For each movie `(a, b)`:

- find the member who became free **latest** among those free by time `a`: `upper_bound(a)`, then one step
  back;
- if there is one, they watch the movie: replace their free time with `b` and count it; otherwise skip it.

Taking movies by end time is the exchange argument from Movie Festival. Among the members who can take a
movie, the one free latest is the best choice: the members free earlier stay available for later movies,
which may start earlier.

## Complexity

Time `O(n log n)` for sorting and the multiset. Space `O(n)`.

## Pitfalls

- Giving the movie to any free member is wrong. With `k = 2` and movies `(1, 3)`, `(4, 5)`, `(2, 6)`: if
  `(4, 5)` goes to the member who has been free since time 0, nobody can watch `(2, 6)`. The answer is 3.
- A member may start at the time their previous movie ends: use `upper_bound(a)` (free time `≤ a`), not
  `lower_bound`.
- Scanning all members for every movie is `O(nk)`, up to 4·10¹⁰.
